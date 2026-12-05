<a id="R1"></a>
# R1 Výzkum v kostce

Jak výzkum pracuje jako celek, na jedné stránce. Každý oddíl vede na kapitolu s přesnými pravidly. Popisuje
výzkum 1.25.2 a aplikaci Strom 3.21.2; změny z novější verze mají u sebe její číslo.

<a id="R1.1"></a>
## R1.1 Výzkum je záznam, ne rozhovor

Výzkum je složka na počítači. Agent AI (například Claude Code nebo Codex) do ní zapisuje jen příkazem `strom`:
osoby, události, prameny, provedená hledání, hypotézy a rozpory. Co není zapsané ve výzkumu, se ztratí s koncem
sezení, proto agent zapisuje průběžně.

- **Hranice:** nic se nemaže. Chybný údaj se stáhne s důvodem, změněný údaj se opraví s důvodem a v historii zůstane
  i původní podoba.
- **Platí od:** výzkum 1.0.0

<!-- zdroj: research:assets/method/core.md „Nothing is deleted“, „Write as you go“ -->

<a id="R1.2"></a>
## R1.2 Na čem agent pracuje

Co výzkum zkoumá, určují **linie**: předkové osoby, potomci osoby, nebo jedna otázka. Z linií vznikají úkoly
a otevřené úkoly tvoří jednu **frontu**. Agent bere vždy první úkol fronty. Práce na lidech, kam žádná linie
nesahá, jde až po práci na liniích.

- Úkoly mají druhy v pořadí, v jakém jdou při jinak stejném místě ve frontě: podklady od uživatele, kde jsou
  záznamy, doložení vazby, ověření, obohacení osoby, žádost do archivu, vyprávění.
- **Nejdřív strom, pak nad ním:** rodina nalezená v záznamech, kterou se stromem nespojuje žádná doložená vazba, se
  dál nezkoumá, dokud se vazba nedoloží ([R10.4](R10-people-and-hypotheses.md#R10.4)).
- Co výzkum udělá s podklady od uživatele: [R11](R11-material-from-the-user.md).
- Podrobně: [R2](R2-lines-and-queue.md).

<!-- zdroj: research:src/core/queue.ts LEVEL_ORDER · assets/method/core.md „The tree first, then above it“ -->

<a id="R1.3"></a>
## R1.3 Jak agent pracuje: sezení

Agent pracuje po **sezeních**. Jedno sezení je jeden úkol s časovým limitem. Na konci agent zapíše, co je hotovo
a co má přijít dál, a sezení zavře. Při samostatné práci jde sezení za sezením, dokud je práce a dovolí to
podmínka, kterou nastavil člověk (například tempo týdenního limitu předplatného).

- Výzkum může být i jen **Archiv Stromu**, na kterém agent nepracuje: [R7.8](R7-when-the-agent-works.md#R7.8).
- Podrobně: [R7](R7-when-the-agent-works.md).
- Kde se s agentem mluví (terminál, aplikace Claude nebo ChatGPT) a co strom kde hlídá: [R12](R12-where-the-agent-works.md).
- Co sezení den po dni našla a co zůstává otevřené: `strom diary` ([R1.11](#R1.11)).

<!-- zdroj: research:src/commands/run.ts · assets/method/core.md „The time is strom's to say“ -->

<a id="R1.4"></a>
## R1.4 Jak výzkum váží důkazy

Agent pracuje podle **Genealogical Proof Standard** (GPS): důkladné hledání, citace každého údaje, rozbor
a srovnání důkazů, řešení rozporů a sepsaný závěr, kterému další badatel porozumí.

- Každý údaj má stupeň jistoty: **Vodítko**, **Možné**, **Pravděpodobné**, **Doložené**. Rodokmen, rodinná paměť
  a rejstřík jsou vždy jen vodítko: rejstřík vede k zápisu, doloží až zápis sám (rejstřík hlídá kód od výzkumu
  1.28.0). Podrobně: [R3](R3-verification-and-citation.md).
- Jmenovec není hledaná osoba. Osobu určuje rok, místo, dům, povolání, manžel nebo manželka a rodiče. Dva záznamy se
  stejným jménem a jinými rodiči jsou dvě osoby. Ztotožnění osob, jejich jména a soupeřící hypotézy:
  [R10](R10-people-and-hypotheses.md).
- Neúspěšné hledání je výsledek. Zapíše se, co přesně se prohledalo, aby se stejná kniha neprohledávala dvakrát.
- Když se záznamy liší, agent nevybírá potichu: zapíše **rozpor**. Podrobně: [R5](R5-conflicts.md).
- Místo dostane polohu na mapě, jen když je jisté, které místo to je. Podrobně: [R4](R4-places.md).

<!-- zdroj: research:assets/method/core.md (úvod, „Certainty is explicit“, „A namesake is not your person“, „Negative results are results“) · src/core/evidence.ts isWeak (rejstřík od 1.28.0) -->

<a id="R1.5"></a>
## R1.5 Co rozhoduje člověk

Některá rozhodnutí patří jen člověku. Výzkum se na ně ptá v **Čeká na vyřízení** a agent za člověka neodpoví.

- Co čeká na člověka (dopisy, snímky k stažení, otázky k místům, rozpory, hypotézy, vyprávění ke schválení) a kde se
  to vyřizuje: [R6](R6-awaiting-action.md).
- Hypotézu rozhoduje člověk a agent rozhodnutí navrhne (od výzkumu 1.28.0):
  [R10.3.1](R10-people-and-hypotheses.md#R10.3.1). Od výzkumu 1.29.0 je to volba výzkumu: bez uložené volby
  rozhoduje agent (**Rozhoduje AI**), **Rozhoduje člověk** si člověk zvolí: [R10.3.2](R10-people-and-hypotheses.md#R10.3.2).
- Rozhodnutí člověka platí. Agent ho změní jen na základě nového pramene: [R5.4](R5-conflicts.md#R5.4).
- Poloha místa zadaná člověkem se nemění: [R4.3](R4-places.md#R4.3).
- Nastavení, která mění, co smí agent, potvrzuje člověk (například podmínka samostatné práce, [R7](R7-when-the-agent-works.md)).

<!-- zdroj: research:assets/method/waiting.md · src/core/conflicts.ts againAllowed · src/core/placeid.ts personsHand · src/core/config.ts run.gate · src/commands/analysis.ts hypothesis decide (person, od 1.28.0) -->

<a id="R1.6"></a>
## R1.6 Výzkum a aplikace Strom

Aplikace Strom ukazuje výzkum jako rodokmen: osoby, údaje s jejich stupněm jistoty, prameny a rozpory, a když agent
pracuje, i běžící práci. Úpravy v aplikaci se posílají zpět do výzkumu. Úprava údaje, který doložil záznam, ho
nepřepíše, ale stane se rozporem ([R5](R5-conflicts.md)). Spolupráci aplikace a výzkumu popíše část S.

<!-- zdroj: research:src/core/sync.ts:1-19 · app:strings.ts research.knows -->

<a id="R1.7"></a>
## R1.7 Jak výzkum čte skeny

Většina údajů pochází ze skenů matrik a jiných knih. Výzkum nejdřív určí knihu, snímky stahuje jen přes stahovač
archivu a jen ty potřebné. Knihou listují **čtenáři** (`strom read`): samostatní agenti, každý s dávkou snímků.
Zápis, který se bude citovat, si hlavní agent přečte sám z výřezu v plném rozlišení a zapíše ho s výřezem
a přepisem. Čtení modelem AI není stoprocentní; důležité údaje má ideálně ověřit ještě člověk.

- Podrobně, s postupem krok za krokem: [R8](R8-reading-scans.md).
- **Platí od:** výzkum 1.0.0

<!-- zdroj: research:assets/method/reading.md · assets/method/locate.md · assets/method/recording.md · src/commands/read.ts:183-200 -->

<a id="R1.8"></a>
## R1.8 Jak Strom funguje: `strom doc`

Tato dokumentace je přibalená ve výzkumu a čte se i bez internetu. `strom doc` vypíše obsah, `strom doc R10.1`
jedno pravidlo i s pravidly pod ním a `strom doc <slova>` hledá v nadpisech, rejstříku pojmů a textu.

- **Hranice:**
  - číslo jde napsat i malými písmeny nebo s pomlčkou (`r4.3`, `R4-3`). Neznámé číslo skončí chybou, která řekne
    nejbližší čísla;
  - hledání nedbá na diakritiku ani velikost písmen. Ukáže nejvýš 10 pravidel, nejlepší první, a kolik jich je
    dalších (`--limit` jiný počet);
  - text je v jazyce výzkumu (`--lang` jiný). Jazyk, do kterého dokumentace přeložená není, dostane angličtinu
    s poznámkou;
  - u pravidla je odkaz na stejné pravidlo na stromapp.info;
  - funguje i mimo výzkum a v Archivu Stromu a nic nezapisuje.
- **Jen metodika:** na otázku člověka, jak nebo proč Strom něco dělá, agent odpoví podle `strom doc`: s číslem
  pravidla a s odkazem, který `strom doc` vypíše.
- **Od výzkumu 1.40.0:** `strom doc <kód>` vysvětlí hlášku stromu podle jejího kódu (tak, jak ho říká `--json`
  v poli `code`): co hláška říká, co dělat, a její pravidla v této dokumentaci
  („Její pravidla v Jak Strom funguje:“). Pravidla jsou ta, která strom k hlášce přiřadil (například
  hláškám o stromu změněném mimo strom a o pečeti jiným klíčem [R14.1](R14-seal-and-integrity.md#R14.1)), a ta, jejichž text kód
  jmenuje. `--json` dá kód, hlášku, radu a pravidla.
- **Ovládání:** terminál: `strom doc`, `strom doc R2.3`, `strom doc hypotéza --lang en`,
  `strom doc <kód>`, `--json`. Nápověda pro
  člověka (`strom help --human`) končí odkazem na `strom doc`. Aplikace má stejnou dokumentaci v **Jak Strom
  funguje** ([A1.7](A1-the-app-in-brief.md#A1.7)).
- **Platí od:** výzkum 1.28.0; hláška podle kódu výzkum 1.40.0

<!-- zdroj: research:402a0af7, a7318b03 src/core/doc.ts CODE_RULES (tree.changed-outside→R14.1, tree.git-damaged→R14.1, tree.index-leftovers→R14, seal.other-key→R14.1, tree.history-reverted→R14.1.1; pravidla, jejichž text kód jmenuje) · src/commands/doc.ts (kód: message, hint, rules; --json) · assets/lang/cs.json ui.docs.code, ui.docs.code.rules · strom help doc (97f24e5a) · CHANGELOG.cs.md výzkumu 1.40.0 „Nápověda Stromu v rozhovoru“ -->
<!-- zdroj: research:src/commands/doc.ts (SEARCH_ROWS=10, --limit, ui.docs.fallback, docUrl) · src/core/doc.ts · assets/strom-doc/ (PIN) · src/agents/files.ts:188 "answer from `strom doc`" · src/cli/help.ts (help --human, poslední řádek) · CHANGELOG.cs.md 1.28.0 · commity 314ab218, 4acfb170 -->

<a id="R1.9"></a>
## R1.9 Otázky nad daty stromu: `strom query`

Na otázku nad daty stromu (kolik mlynářů je v rodu, kdo žil v čísle 12, kdo se narodil v jednom místě v jednom
století) odpoví jedno volání `strom query`. Vypíše řádek za každý údaj osoby: kdo to je a jak je příbuzný výchozí
osobě, co údaj říká, kde, kdy, jak je jistý a z jakého pramene. Příkaz jen čte: nic neověřuje a nic nezapisuje.

- **Hranice:**
  - údaj rodiny (sňatek) má řádek za každého partnera. Odvolané osoby a údaje nikdy, vyvrácené údaje jen
    s `--status disproven`;
  - vztah k výchozí osobě (nastavení `main.person`, jinak `--of P…`) je slovy v jazyce výzkumu, se stranou
    a generací, například **děd, z otcovy strany (G3)**. G1 je výchozí osoba, G2 její rodiče. Bez výchozí osoby, nebo když je odvolaná,
    `strom query` odmítne a řekne, jak dál (`strom config set main.person P…`, nebo `--of P…`);
  - čí údaje (`--kin`): `ancestors` výchozí osoba a přímá linie; `blood` (výchozí) předkové a všichni jejich
    potomci, i boční větve; `family` pokrevní příbuzní a jejich partneři; `all` celý strom;
  - filtry platí všechny zároveň: `--kind` (druh údaje: OCCU, RESI, BIRT …; neznámý druh se odmítne se seznamem
    platných), `--occupation`, `--value` (opakovaný: kterékoli ze slov), `--place`, `--house` (12 najde i č. 12
    a Nr. 12), `--years` (1750-1850 nebo jeden rok), `--surname` (i další tvary příjmení: Horáková), `--source`
    (S… nebo slova názvu), `--status`;
  - slovo se hledá na začátku slova v hodnotě, popisu nebo příčině údaje, ne v poznámce, bez ohledu na diakritiku.
    Povolání se hledá i v českých, německých, latinských a polských tvarech (mlynar najde i Müller a molitor)
    a ve vlastních tvarech výzkumu ([R1.9.2](#R1.9.2)); hlavička výpisu tvary vyjmenuje. Povolání, které žádný
    seznam nezná, se hledá jen v napsaném tvaru a výpis to řekne. `--exact` hledá jen slovo samo;
  - `--count` vypíše jen počty osob a údajů; `--by generation|kin|place|decade|surname` je rozdělí do skupin (podle
    generace mají boční větve vlastní skupinu), bez `--count` řádky po skupinách. Řádky jdou po stránkách
    (`--limit`, nejvýš 100, `--page`); `--json` dává u osoby i odkaz, který ji otevře v aplikaci Strom;
  - osoby, které mají hledané slovo jen jinde (jméno, poznámka), se počítají zvlášť, s příkazem `strom find`, který
    je najde. Když se nic nenajde, výpis nabídne `strom find` a širší okruh `--kin`.
- **Jen metodika:** na otázku nad daty agent odpoví jedním voláním `strom query`, ne hledáním osobu po osobě. Osobu
  jmenuje jménem s ID v závorce (Jan Horák (P0012)), vztah celý, jak ho dal `strom query`, nikdy zkrácený, a pramen
  názvem s S… v závorce. U každého údaje řekne, jak je jistý: jako fakt jen doložený; pravděpodobný a možný údaj ani
  vodítko doložené nejsou. Řádek `strom query` nestačí k tomu, čí je zápis a kdo je kdo, ani k ověření a zápisu
  údaje: to jde dál z pramenů a podle metodiky ([R3](R3-verification-and-citation.md),
  [R10](R10-people-and-hypotheses.md)).
- **Ovládání:** terminál: `strom query`, například `strom query --occupation mlynar --count --by generation`;
  `strom app --person P…` otevře aplikaci Strom na osobě (aplikace před 3.21 otevře strom). `strom find` dál hledá
  slovo v jakémkoli textu výzkumu ([R1.13](#R1.13)) a jeho nápověda vede na `strom query`. `strom facts …` nic neprovede: řekne
  **„strom facts“ je teď „strom query“ (stejné přepínače)** a celé volání s `strom query`.
- **Platí od:** výzkum 1.32.0

<!-- zdroj: research:src/commands/query.ts (popis, volby, KIN_SETS, FACT_GROUPS, LIST_PAGE_MAX=100, elsewhereOf, tries) · src/core/query.ts (hlavička, kinSet, SHOWN_STATUSES, ASKED_STATUSES) · src/core/occupations.ts · src/commands/analysis.ts help find („the facts recorded of people … strom query“) · src/cli/execute.ts RENAMED, renamedCommand · src/agents/files.ts AGENTS.md „Questions over the data“ · src/commands/start.ts app --person · cs.json ui.query.*, ui.error.command.renamed · test/cli/query.test.ts · CHANGELOG.cs.md 1.32.0 · spec 081 K1–K7 · query bez hlavní osoby / odvolaná: src/commands/query.ts ofPerson (query.no-main, query.retracted), cs.json ui.error.query.*, commit 6cdab11b -->

<a id="R1.9.1"></a>
### R1.9.1 Vyprávění: `strom query --story`

- `--story <slovo>` vypíše osoby a páry, v jejichž vyprávění slovo je: řádek za vyprávění, s větou, ve které slovo
  je, a s prameny, o které se věta opírá.
- **Hranice:**
  - slovo se hledá jako u `--value` (bez ohledu na diakritiku, s tvary povolání, `--exact`); opakované: kterékoli;
  - dlouhá věta je zkrácená kolem slova. Vyprávění, které čeká na schválení (i nová verze u schváleného), má
    **koncept**;
  - prameny věty jsou ty, které věta jmenuje, jinak prameny údajů vyprávění z let, která věta zmiňuje. Když je
    určit nejde, řádek ukáže **prameny celého vyprávění**;
  - vyprávění páru má řádek za každého partnera. Ostatní filtry vybírají osoby (ty, které mají odpovídající údaj);
    `--by` jen `generation`, `kin`, `surname`.
- **Jen metodika:** vyprávění převypráví údaje. Agent odpovídá z údajů a pramenů; vyprávění jen ukazuje, kde hledat.
- **Platí od:** výzkum 1.32.0

<!-- zdroj: research:src/commands/query.ts (--story, --by place|decade odmítnuto, storyText, storyData) · src/core/query.ts findStories (hlavička: sourcesNamed, storySources, basis sentence|story) · cs.json ui.query.story.* · src/agents/files.ts „A story retells the facts“ · CHANGELOG.cs.md 1.32.0 -->

<a id="R1.9.2"></a>
### R1.9.2 Vlastní tvary povolání: `strom occupation`

Vestavěný seznam povolání (83 povolání, každé v českých, německých, latinských a polských tvarech) jde doplnit
o vlastní tvary výzkumu: jiný jazyk, starý pravopis nebo povolání, které seznam nezná. `strom query --occupation`
([R1.9](#R1.9)) pak najde všechny tvary jako jedno povolání, i s `--exact`, `--count` a `--story` ([R1.9.1](#R1.9.1)).

- **Hranice:**
  - `strom occupation add` bere aspoň dva tvary jednoho povolání. Tvar, který seznam zná, k sobě připojí ostatní
    (další tvar mlynáře); tvary, které seznam nezná, jsou nové povolání. Tvar je v jazyce výzkumu, jiný jazyk se
    píše kódem před tvarem: `de:Ölschläger`. Když už tvary jedno povolání jsou, nic se nezapíše;
  - každá skupina nese, kdo ji přidal (člověk ručně, nebo agent při výzkumu), den a s `--source` pramen, ve kterém
    se tvar našel;
  - člověk přidává a odebírá ve svém terminálu, bez agenta, a odebrat smí kterýkoli vlastní tvar. Agent odebere jen
    tvar, který přidal agent; co přidal člověk, nikdy nemění ani neodebere. Vestavěný seznam zůstává, jak je;
  - `strom query` řekne, když hledané povolání není v žádném seznamu (hledá se jen napsaný tvar), a vypíše příkaz,
    který jeho tvary přidá: „{slovo}: povolání není v seznamu, hledá se jen tento tvar; další tvary přidá: strom
    occupation add {slovo} <tvar> [la:<tvar> …]“;
  - vlastní seznam je soubor výzkumu `quality/occupations.json` pod pečetí ([R14](R14-seal-and-integrity.md)).
    Když ho nejde přečíst, `strom query` a `strom occupation list` hledají jen ve vestavěném seznamu a řeknou to
    jedním řádkem se `strom repair`; `add` a `remove` přes něj nic nezapíšou.
- **Jen metodika:** povolání, které `strom query` v žádném seznamu nenajde, nebo tvar z pramene, který seznam nemá,
  agent přidá se `strom occupation add … --source S…` s dalšími tvary a řekne to uživateli.
- **Ovládání:** terminál: `strom occupation add olejník de:Ölschläger`; `strom occupation list` (skupiny výzkumu:
  kdo, kdy, prameny), `strom occupation list mlynar` (tvary jednoho povolání, vlastní s `*`), `strom occupation list
  --all` (všechna povolání); `strom occupation remove de:Ölschläger`.
- **Platí od:** výzkum 1.32.0

<!-- zdroj: research:src/commands/occupation.ts (add: aspoň dva tvary, --source ověřený pramen, by human | agent podle tree.personWrites; list: bez slova skupiny s by/at/sources, se slovem tvary s * u vlastních, --all; remove: agent jen své, persons, builtin, unknown) · src/core/occupations.ts (OCCUPATIONS_FILE quality/occupations.json, parseForm kód jazyka, addOccupation: nic se nezapíše, když už jedno povolání; mergeOccupations, ownOrRefuse: nečitelný soubor → UsageError strom repair; writeOwn putFile zapečetěná operace) · src/commands/query.ts:254–265 (ui.query.occupation.unknown, ui.occupation.unreadable) · assets/terms/occupations.json (83 skupin) · src/agents/files.ts AGENTS.md „An occupation strom query says is in no list“ · cs.json ui.occupation.*, ui.query.occupation.unknown · commity 84e7fc0e, 0abe8793 · CHANGELOG.cs.md 1.32.0 -->

<a id="R1.10"></a>
## R1.10 Menu výzkumu v terminálu

Příkaz `strom` bez dalšího otevře menu výzkumu. Každá obrazovka menu má stejný tvar, aby bylo vidět, co je volba,
co je text a co je příkaz k opsání. Smysl nese tvar, ne barva.

- **Tvar obrazovky:**
  - nahoře cesta k obrazovce: **Strom › Nastavení › Údržba**; dlouhý název se v cestě zkrátí „…“;
  - pod ní krátké shrnutí a oddíly s nadpisem;
  - volby jako `[1]  Popisek   hodnota  doplněk`: klávesa v hranatých závorkách, popisek, ve sloupci stav nebo počet
    (**vypnuto**, **60 min**, **4**) a tlumeně, co volba obsahuje. Dlouhý popisek se zalomí pod sebe, hodnota zůstane
    ve sloupci. Přepínač říká, jak je teď, a za šipkou, na co přepne (**vypnuto  → zapnout**);
  - **[0]** je vždy poslední, za prázdným řádkem: **Zpět**, v hlavním menu **Konec**;
  - výzva říká, co udělá Enter: **Volba (Enter = 0 Zpět):**. V hlavním menu je Enter první volba
    (**Volba (Enter = 1 Pokračovat):**);
  - příkaz k opsání stojí na vlastním řádku: `$ strom …`, nikdy uprostřed věty;
  - kde je vysvětlení delší, schová se za **[?]  Podrobnosti**.
- **Hranice:**
  - šířka obrazovky je šířka terminálu, nejméně 60 a nejvýš 100 znaků; mimo terminál se nic nezalamuje;
  - barvy jen doplňují tvar: klávesy a nadpisy tučně, cesta a doplňky tlumeně, příkaz azurově, ✓ zeleně, ✗ červeně.
    Jsou jen v terminálu člověka: nikdy s proměnnou `NO_COLOR`, s `FORCE_COLOR=0`, s `TERM=dumb`, pro agenta ani
    mimo terminál;
  - ve starém okně konzole Windows (ne Windows Terminal) bez tlumeného písma a se značkami `+` a `x` místo ✓ a ✗;
  - výstupy pro agenta a skripty (`--json`, `strom fixes list`, nápověda) mají tvar jako dřív.
- **Ovládání:** terminál: `strom`; vypnout barvy: proměnná `NO_COLOR`.
- **Platí od:** výzkum 1.38.0

<!-- zdroj: research:0a1e3780, a9b88a54, ccb2942f, 99d46a56 src/cli/screen.ts (Role, SGR key 1, crumb 2, crumbLast 1, heading 1, dim 2, command 36, ok 32, err 31; MAX_WIDTH 100, MIN_WIDTH 60, widthOf; oldConsole, asciiMarks ✓→+ ✗→x; terminalStyle: tty, NO_COLOR, FORCE_COLOR 0/false, TERM dumb, agent; commandLine „$ “; optionLines LABEL_MAX 40; crumbLine CRUMB_MAX 32) · src/cli/context.ts choose (ui.choose.enter, details → [?] ui.details) · cs.json ui.choose.enter, ui.details · test/fixtures/screens/menu-cs-80.txt, waiting-cs-80.txt · CHANGELOG.cs.md 1.38.0 „Přehlednější menu v terminálu“ · dirigent:spec/144 K1–K4, K7 -->

<a id="R1.11"></a>
## R1.11 Deník výzkumu: `strom diary`

`strom diary` ukáže den po dni, nejnovější nahoře, na čem výzkum pracoval: kde se hledalo, co se našlo a co zůstává
otevřené. Skládá se jen z toho, co výzkum už má zapsané (sezení, jejich hledání a záznam změn): bez AI, nic
nezapisuje a nic nestojí.

- **Den:**
  - první řádek: datum, počet sezení, hotové a odložené úkoly, nové osoby a nové údaje; když sezení uvedla cenu, i
    cena dne („+“, když ji některé sezení neuvedlo);
  - pod ním dvě až čtyři věty: koho se práce týkala (u sezení bez úkolu osoba jeho linie; když nikdo, „Sezení bez
    úkolu o konkrétní osobě: n.“), co se našlo (nové osoby a první tři nové údaje) nebo „Nic nového se nenašlo.“,
    co se marně hledalo a co zůstává otevřené (další krok posledního sezení každé linie, jejíž úkol není hotový,
    nejvýš dva, a kolik sezení čeká na snímky). Jmen je ve větě nejvýš tři, zbytek počtem („a další (n)“).
- **Sezení:** pod dnem každé zvlášť, podle linie a pak podle času:
  - čas začátku a konce, linie (u sezení bez linie, třeba ve starším výzkumu, „bez linie“), cena sezení, když ji
    uvedlo;
  - úkol lidskými slovy, ne jen jeho číslo, a jak dopadl: **hotovo**, **odloženo**, **čeká**, **pokračuje příště**,
    **zrušeno**, **probíhá**;
  - každé hledání: otázka, kniha s archivem, snímky a jak dopadlo (**nalezeno**, **nic nenalezeno**, **nalezeno
    zčásti**, **nerozhodnuto**);
  - osoby, které sezení přidalo do stromu, se svými roky („Přidáno do stromu: …“) a nové údaje s datem, místem
    a stupněm jistoty; údajů nejvýš pět, zbytek počtem;
  - výsledek: **nalezeno**, **čeká na snímek** (úkol čeká na snímky) nebo **nenalezeno**; u sezení bez hledání
    a bez nálezu žádný. Sezení, které hledalo, má **nalezeno**, jen když aspoň jedno hledání skončilo nálezem i
    částečným (nebo zapsalo nález u domu); jinak **nenalezeno**, i když přidalo osoby (třeba sezení, které
    pokračovalo později). Sezení bez hledání má **nalezeno** s novou osobou nebo novým údajem. **Od výzkumu
    1.40.0**; dřív stačila k výsledku **nalezeno** každá nová osoba nebo údaj a řádek osob zněl „Nové osoby: …“;
  - souhrn sezení celý, ne zkrácený; sezení, které skončilo bez souhrnu, má „Přerušeno, bez zápisu.“, běžící
    „Stále probíhá.“;
  - další krok.
- **Jen v `--json` a pro aplikaci** (výpis v terminálu je nemá):
  - u nového údaje, kde se našel: pramen, kniha, archiv, folio a snímek. Údaj rodiny jmenuje oba partnery. Údaj
    osoby, která se potom sloučila s jinou, stojí u té, do níž se sloučila;
  - u úkolu, který ještě čeká, na co čeká: snímky (kniha a které snímky), odpověď na dopis (komu), odpověď
    z rodiny, web, kontrola, povolení, prohlížeč agenta nebo jiné;
  - prameny a příběhy, které sezení přidalo (u příběhu název, rozepsaný nebo hotový a o kom), a jejich počty
    u dne.
- **Období:** `--from <YYYY-MM-DD>` je první den období, které končí dnem `--day`; místo `--days`, obojí najednou
  nejde. Období má nejvýš 366 dní. `--brief` dá jen počty dnů, osoby, údaje a hledání, bez vět dne, souhrnů,
  dalších kroků a nálezů hledání: pro dlouhé období.
- **Hledání v celém výzkumu:** `strom diary --search <text>` hledá bez ohledu na den a linii:
  - najde jen osoby, údaje, hledání a úkoly, které sezení agenta přidalo nebo na nich pracovalo; import a ruční
    úpravy ne;
  - osobu podle jména; údaj podle druhu, data, hodnoty, místa, čísla domu, popisu, příčiny, citovaného pramene,
    knihy a archivu (jméno osoby jen spolu se slovem údaje, samotné jméno najde osobu); hledání podle otázky,
    knihy, míst a příjmení; úkol podle textu a knih;
  - musí sedět každé slovo, bez ohledu na velká písmena a diakritiku. Text má 1–200 znaků a aspoň jedno písmeno
    nebo číslici;
  - řádek shody: den · druh (**osoba**, **údaj**, **hledalo se**, **úkol**): text, u osoby její číslo. Nejnovější
    nahoře, nejvýš 50 („Jen nejnovějších 50: další slova hledání zúží.“); nic: „V sezeních výzkumu nic
    nenalezeno.“
- **Most pro aplikaci:** deník dne nebo nejvýš 31 dní zpět, období od–do nejvýš 92 dní najednou a stručný tvar
  jako `--brief`; hledání v celém výzkumu jako `--search`. Záznam změn za zvolené období (pohled **Změny**,
  [S4.1.9](S4-research-from-the-app.md#S4.1.9)) dá nejvýš 500 nejnovějších změn a řekne, když jich období má víc.
  Výzkum bez agenta deník ani hledání nenabízí.
- **Hranice:**
  - den je den podle hodin tohoto počítače. Sezení přes půlnoc patří ke dni, kdy začalo; jeho zápisy z dalších dnů
    se počítají nejvýš 2 dny;
  - čtou se jen záznamy dnů, na které se příkaz ptá, takže výzkum s tisíci sezení odpoví na jeden den stejně rychle
    jako malý;
  - dny bez sezení výpis vynechá. Když nemá sezení žádný ze dnů, řekne to („Dne … žádné sezení.“) a ukáže poslední
    den s prací i s příkazem, který ho vypíše (`strom diary --day 2026-11-18`);
  - Archiv Stromu ([R7.8](R7-when-the-agent-works.md#R7.8)) deník nevede: příkaz řekne, že data přicházejí z
    aplikace Strom;
  - texty jsou v jazyce výzkumu (`--lang` jiný); `--json` dává totéž s čísly záznamů pro program a aplikaci Strom.
- **Ovládání:** terminál: `strom diary` (dnešek); `--day <YYYY-MM-DD|today|yesterday>` poslední ukázaný den
  (výchozí dnes); `--days <n>` kolik dní zpět od něj (výchozí 1, nejvýš 366); `--line <G…>` jen sezení jedné linie;
  `--from <YYYY-MM-DD>`; `--brief`; `--search <text>`; `--json`. Příkaz je v nápovědě pro člověka
  (`strom help --human`). V menu výzkumu je poslední položkou „Prohlížet rodokmen: …“: „Deník výzkumu (na čem se
  pracovalo, den po dni)“ ukáže dnešek jako `strom diary`; v Archivu Stromu tam není. Aplikace: oddíl **Deník**
  v **Přehledu výzkumu** ([S4.1.9](S4-research-from-the-app.md#S4.1.9)).
- **Platí od:** výzkum 1.39.0
- **Od výzkumu 1.40.0 (domy, [S10](S10-houses.md)):**
  - u sezení řádek „Domy: …“: domy jeho úkolu (i kostra obce) a domy, do kterých zapsalo, se jménem domu (vlastní
    jméno, jinak obec a číslo) a číslem záznamu `A…`;
  - pod ním „U domů:“ položky domu, které sezení zapsalo, s druhem: **číslo domu**, **na mapě**, **držitel**,
    **obyvatel**, **událost**, **podoba**, **mapa**, **jen v badatelně**, **nevíme**, **prošlo se**, **k ručnímu
    otevření**, u obce **obrázek** a **pomístní jméno**; u události datum, u položky s pramenem kniha a folio.
    Položek nejvýš pět, zbytek počtem;
  - položka domu je nález, kromě **prošlo se**, **nevíme** a **k ručnímu otevření**: sezení s takovým nálezem má
    výsledek **nalezeno**, sezení jen s ostatními položkami **nenalezeno**;
  - první řádek dne má „domy: n“; věta o nálezech jmenuje domy s nálezem („u domů (n): …“), po osobách;
  - `--search` najde i dům: podle jména, obce, čísel (i dřívějších) a slov jeho položek, jen dům, do kterého sezení
    agenta zapsalo nebo na jehož úkolu pracovalo. Řádek shody **dům**: jméno domu a jeho číslo `A…`;
  - `--json` a most dávají totéž aplikaci Strom (u položky i webovou adresu, kterou cituje).

<!-- zdroj: research:6d54d6b5, 90cd53ea src/commands/diary.ts (MAX_DAYS 366, FACTS 5, --day today|yesterday|YYYY-MM-DD, --days, --line resolveResearch, actsAsArchive → ui.diary.archive, ui.diary.none.day/none.days, ui.diary.last; cost „+“ costPartial) · src/core/diary.ts (localDay, session.start ve dni = jeho den, AFTER_MS 2 dny, OpsReader jen složky dnů, lineOf: vlastní linie nebo linie úkolu, OUTCOME_OPS, result found|waiting-images|not-found|none, interrupted, about: úkol nebo focus linie, daySummary NAMES 3, vain cut 80, next cut 140 nejvýš 2, images; lastWorkDay; diaryAsked DIARY_DAYS_MAX 31) · src/cli/help.ts HUMAN_COMMANDS diary · cs.json ui.diary.*, ui.help.cmd.diary · CHANGELOG.cs.md 1.39.0 „Deník výzkumu“ · dirigent:spec/142 K1.1–K1.5 · research:04be7cd0, 163bab5b, 9a619ca4 src/core/diary.ts (DiaryWhere source, book, archive, folio, image; DiaryFact partners; liveOwner sloučení; task.awaits kind images|letter|family|web|check|permission|other|browser, book, pages, to; sources, stories title status about; briefDay; daysBetween; diaryAsked DIARY_DAYS_MAX 31, DIARY_RANGE_MAX 92 ?from ?to ?brief) · src/commands/diary.ts (--from s --days ne, MAX_DAYS 366; --brief; --search DIARY_SEARCH_LONGEST 200; entryText bez where, awaits, sources, stories) · src/core/diarysearch.ts (DIARY_SEARCH_MAX 50, searchWords foldText, jen sezení agenta, hits newest first) · src/core/live.ts GET diary/search, logPeriodAsked ?since ?until LOG_MAX 500 cut, BRIDGE_FEATURES diary.range, diary.search, log.since, AGENT_FEATURES diary, diary.range, diary.search · cs.json ui.diary.search.* · research:43899c4a src/cli/menu.ts browse (ui.browse.diary, ne v archivu) · cs.json ui.menu.browse, ui.browse.diary · CHANGELOG.cs.md 1.39.0 „Víc v deníku a hledání v něm“ · 1.40.0: research:18e7b12f src/core/diaryhouses.ts (DiaryHouse id, name diaryHouseName: vlastní jméno, jinak obec a číslo; town; DIARY_HOUSE_KINDS; housesOfTaskRecords: subject A…, housesOfTask, townRecord; houseWrites; houseFound bez passed, unknown, manual) · src/core/diary.ts entryOf (houses, houseFacts, result found s houseFound), dayOf (houses, houseFacts počty, about), daySummary ui.diary.sum.houses · src/commands/diary.ts (ui.diary.houses, ui.diary.houseFacts, FACTS 5, ui.diary.day.houses; --search dům [A…]) · src/core/diarysearch.ts (kind house: jméno, obec, čísla bez notSame, slova položek; jen sezení, které do domu zapsalo nebo pracovalo na jeho úkolu) · src/core/live.ts BRIDGE_FEATURES, AGENT_FEATURES diary.houses · cs.json ui.diary.house.kind.*, ui.diary.search.house · test/cli/diary-houses.test.ts · CHANGELOG.cs.md 1.40.0 „Domy v deníku“ · dirigent:spec/145 T11 · research:26dce6c4 src/core/diary.ts entryOf (searched: hledání found|partial; bez hledání found/persons; houseFound), cs.json ui.diary.persons · CHANGELOG.cs.md 1.40.0 „Domy a deník“ -->

<a id="R1.12"></a>
## R1.12 Nápověda Stromu v rozhovoru: `strom ask`

`strom ask` otevře rozhovor s vlastním agentem člověka (na jeho předplatné nebo kredit AI, jako `strom chat`), který
odpovídá jako nápověda ke Stromu: jak něco ve výzkumu nebo v aplikaci Strom udělat, proč strom něco odmítl, co
znamená hláška. Nic nemění: vysvětlí a dá přesný příkaz, který spustí člověk.

- **Z čeho agent odpovídá:** z dokumentace, kterou strom nese (`strom doc`, [R1.8](#R1.8)), z nápovědy příkazů, ze
  stavu tohoto stromu a z kódu přesně nainstalované verze (veřejná repozitáře v její značce verze, nikdy rozpracovaný
  vývoj). Když odpověď nezná, řekne to a nabídne hlášení pro autora (`strom error`,
  [R13](R13-reporting-a-problem.md)). Návod pro agenta: `strom guide ask`.
- **Nic nemění:**
  - strom v rozhovoru odmítne každý příkaz, který zapisuje nebo spouští práci; `--dry-run` jen čte, `strom doctor
    --fix` odmítne;
  - Claude Code běží bez nástrojů pro úpravy souborů, Codex jen pro čtení;
  - otevře se i nad stromem, do kterého strom zapisovat odmítá, a nic do něj nezapíše;
  - v desktopové aplikaci agenta (`--where app` nebo nastavení `agent.where app`) zákaz zápisu strom nevynutí;
    platí jen pokyn agentovi.
- **Hláška bez vlastní cesty dál:** u chyb, které samy neříkají, co dělat (strom změněný mimo strom, poškozená
  historie, zbytky v indexu, pečeť jiným klíčem, vrácená historie; [R14](R14-seal-and-integrity.md)), strom pod
  hláškou nabídne: „Vysvětlí i agent jako nápověda ke Stromu (jen čte, nic nemění): strom ask --error <kód>“.
  Nenabídne to agentovi, s `--json`, v Archivu Stromu ani po chybách systému.
- **Hranice:** aplikace Strom odkaz na `strom ask` zatím nemá; volby `--app` a `--from` jsou pro ni připravené.
- **Ovládání:** terminál: `strom ask`, `strom ask "Proč aplikace neukazuje celý strom?"`, `strom ask --error <kód>`,
  `--where app|terminal`, `--print` (vypíše příkaz agenta místo spuštění).
- **Platí od:** výzkum 1.40.0

<!-- zdroj: research:402a0af7, a7318b03, f2180fff, afcbbc2a, 7246cd9b src/commands/start.ts ask, src/core/helpmode.ts, src/commands/delegate.ts (STROM_HELP: zápis a spuštění práce odmítnuto, --dry-run čte, doctor --fix odmítnuto; Claude Code bez nástrojů úprav, Codex read-only; agent.where app jen pokyn; strom ve stavu odmítnutí zápisu) · src/core/doc.ts UNCLEAR_ERRORS (tree.changed-outside, tree.git-damaged, tree.index-leftovers, seal.other-key, tree.history-reverted; ne agent, --json, archiv, systémové chyby) · assets/lang/cs.json ui.ask.* (ui.ask.offer) · strom help ask (97f24e5a) · strom guide ask · CHANGELOG.cs.md výzkumu 1.40.0 „Nápověda Stromu v rozhovoru“ · app:a85c48b3 bez odkazu ask (grep) -->

<a id="R1.13"></a>
## R1.13 Hledání ve výzkumu: `strom find`

`strom find <text…>` najde slova v jakémkoli textu záznamů výzkumu (jména, poznámky, vyprávění, přepisy, povolání,
úkoly…) a ukáže nalezené ve skupinách podle typu. Na údaje osob (kolik mlynářů, kdo žil v domě č. 12) je
`strom query` ([R1.9](#R1.9)).

- **Dotaz:**
  - slova jednoho argumentu musí být všechna v jednom záznamu, v jakýchkoli polích; diakritika nerozhoduje;
  - text v uvozovkách uvnitř argumentu ("…", „…“) se najde, jak je napsaný, v jednom poli
    (`strom find '"mlýn vyhořel"' olsinky`);
  - víc argumentů je víc hledání najednou (třeba staré kódy převedeného výzkumu): každé má vlastní nadpis a skupiny,
    co nenajde nic, vyjmenuje řádek „nothing found for: …“.
- **Skupiny** v pevném pořadí: `person`, `family`, `house`, `source`, `media`, `input`, `hypothesis`, `conflict`,
  `search`, `task`, `place`, `lesson`, `research`, `recordset`, `repository`, `session`. Nadpis skupiny
  „person · 12“.
  - řádek: číslo záznamu, název, pole, ve kterém text stojí (`name`, `note`, `story`, `transcript`, `occupation`,
    `what`…), a úryvek kolem první shody (nejvýš 100 znaků);
  - pořadí ve skupině: záznam, jehož číslo je dotaz, pak záznamy s dotazem v názvu (jméně), pak ostatní v pořadí
    souborů. Osoby s dotazem v kterémkoli svém jménu (i ve variantě jména) jdou před osobami, které ho mají jen
    v textu (vyprávění, poznámka); hledání z aplikace ([S4.7](S4-research-from-the-app.md#S4.7)) toto pořadí osob
    nemá;
  - dům se najde i podle své obce; jeho držitelé, obyvatelé a události jsou pole `holder`, `resident`
    a `timeline` (historie domu), vyprávění pole `story`.
- **Ořez:** skupina ukáže 5 řádků a pod nimi „… 7 more: strom find mlynar --type person“. S jedním typem
  (`--type person`) jsou řádky všechny, po stránkách (`--limit`, `--page`).
- **Typy:** `--type person,house` nebo `--type` víckrát (i `--kind`); neznámý typ je chyba se seznamem typů.
- **Soubory výzkumu:** konec řekne, když text mají i soubory výzkumu (`inputs/`, `notes/`):
  „12 found in 3 types · also in 2 files: strom grep mlynar“; bez nálezu v záznamech „nothing found in the
  records · in 2 files: strom grep …“. `strom grep` ukáže ty řádky; `--no-files` soubory neprohledá.
- **`--json`:** `total`, `hits` (číslo, typ, název, úryvek, pole), `groups` (typ a počet) a `files` (soubory
  a řádky, jen když nějaké jsou); s víc argumenty i `missing` (co nenašlo nic) a `queries` (každé hledání zvlášť).
- **Hranice:**
  - nehledá v textech, které výzkum odvolal nebo nahradil (odvolaná jména a poznámky, starší znění), ani v titulech
    osob (Ing., ml.); záznam odvolaný celý `strom find` najde, hledání z aplikace ne
    ([S4.7](S4-research-from-the-app.md#S4.7));
  - výpis je anglicky (nadpisy, řádky ořezu a souhrnu).
- **Ovládání:** terminál: `strom find "čp. 12"`, `strom find mlynar --type person,house`,
  `strom find "č. 12" "č. 15" mlynar`, `--no-files`, `--json`. Aplikace: pole **Hledat ve stromu…**
  ([A9.10](A9-using-the-app.md#A9.10), [S4.7](S4-research-from-the-app.md#S4.7)).
- **Platí od:** výzkum 1.41.0 (hledání `strom find` bez skupin je starší)

<!-- zdroj: research:f8f65d02, b38a5073 src/commands/analysis.ts find (FIND_SHOWN 5, row: id, label 34, field, snippet; „… N more: … --type“, jeden typ: paginate, souhrn „N found in M types · also in …“, „nothing found in the records · in …“, „nothing found for: …“, --type/--kind, unknown type, --no-files, data total/hits/groups/files, missing/queries) · src/core/find.ts FIND_ORDER, parseQuery (OPEN/CLOSE uvozovky), snippetOf (100), fieldsOf (obec domu), matchQuery (rank: ID, název, ostatní; opts.live jen most), findInFiles · research:912d0525 peopleNamedFirst, namedSo (osoby s dotazem v kterémkoli jménu před textem; most GET /find drží pořadí matchQuery), test/cli/find-people-named.test.ts, CHANGELOG.cs.md 1.41.0 „Nejdřív lidé toho jména“ · src/core/searchtext.ts searchFields (NOT_SEARCHED retractedNames, retractedNotes, edits, noteEdits; tituly osob ne; fieldOf story, timeline, holder, resident) · strom help find · CHANGELOG.cs.md výzkumu 1.41.0 „Hledání seskupené podle typu“ · dirigent:spec/165 U3 · prace/1204-vyzkum-165-find, -n1 -->
