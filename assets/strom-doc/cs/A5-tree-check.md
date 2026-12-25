<a id="A5"></a>
# A5 Kontrola stromu

Co aplikace ve stromu hlídá, s jakými prahy a co s nálezem jde udělat: opravit, označit jako **Není chyba**, nebo
nechat posoudit výzkumem. Popisuje aplikaci Strom 3.21.2 (a výzkum 1.25.2); co přibylo později, má u sebe číslo
verze. **Kontrola stromu** se zprávou a AI kontrolami ([A5.1](#A5.1) až [A5.1.9](#A5.1.9)), kontroly domů
([A5.10](#A5.10)) a `strom health` se `strom audit` ([A5.9](#A5.9), [A5.9.1](#A5.9.1)) popisují aplikaci 3.33.0
a výzkum 1.38.0, stejně jako výklad jednotlivých kontrol ([A5.11](#A5.11) až [A5.13](#A5.13)).
Výzkum má vlastní kontrolu `strom check` ([R5](R5-conflicts.md)). Ta tu popsaná není, kromě míst, kde se obě shodují.

**Co se při Kontrole stromu děje:**

1. Volba **Kontrola stromu** určí rozsah: celý strom, linii, nebo osobu ([A5.1.2](#A5.1.2)). U stromu s běžícím
   výzkumem nabídne i AI kontroly ([A5.1.6](#A5.1.6)).
2. **Spustit kontrolu** (bez AI kontrol **Vytvořit zprávu**): aplikace hned spočítá kontrolu dat a zabudované
   kontroly ([A5.11](#A5.11)), v prohlížeči, bez AI a zdarma.
3. Zároveň se zeptá běžícího výzkumu na jeho řádky a kroky ([A5.12](#A5.12)). Výzkum je spočítá sám, bez agenta;
   aplikace čeká nejvýš 4 s.
4. Z obojího sestaví zprávu: souhrn, co brzdí růst stromu, doporučené kroky v pevném pořadí, chyby v datech a řádky
   kontrol ([A5.1](#A5.1)).
5. Se zaškrtnutými AI kontrolami pošle výzkumu jeden úkol na začátek fronty. Udělá ho agent výzkumu v příštím
   sezení a čerpá přitom předplatné AI ([A5.13](#A5.13)). Nálezy se ve zprávě ukazují, jak přibývají.

- **Co se ukládá:** zpráva v datech stromu: rozsah, počty, řádky kontrol a kroky. Strom drží novou zprávu a jednu
  předchozí ([A5.1.5](#A5.1.5)), od aplikace 3.39.0 dvě z každého rozsahu ([A5.1.10](#A5.1.10)). Seznam chyb v datech se neukládá; spočítá se při každém otevření zprávy znovu. AI
  kontrola, její nálezy a rozhodnutí o nich jsou ve výzkumu (zpráva C…); zpráva v aplikaci na ni jen odkazuje.
- **Co se nemění:** strom ani výzkum. Opravu dělá člověk, nebo agent až po přijetí nálezu jako úkol fronty
  ([A5.1.8](#A5.1.8)).

<a id="A5.1"></a>
## A5.1 Kontrola a její nálezy

**Kontrola stromu** projde strom a sestaví zprávu: co strom brzdí, jaké kroky doporučuje a jaké chyby v datech
našla. Strom sama nemění. Zprávu uloží do dat stromu ([A5.1.5](#A5.1.5)).

| Oddíl zprávy | Co ukazuje |
|---|---|
| **Souhrn** | jednu větu: „Kontrola nenašla nic, co by strom brzdilo.“, „Kontrola doporučuje 3 kroky.“, nebo „Strom nic nebrzdí; v chybách v datech jsou věci k ověření.“ |
| **Co brzdí růst stromu** | nepropojené rodiny („2 rodiny nejsou propojené se stromem“, **Struktura ›**) a kroky, kvůli kterým stojí výzkum ([A5.1.4](#A5.1.4)) |
| **Doporučené kroky** | co udělat a v jakém pořadí ([A5.1.3](#A5.1.3)) |
| **Chyby v datech** | nálezy kontroly dat ([A5.2](#A5.2) až [A5.6](#A5.6), [A5.10](#A5.10)) |
| **Nálezy AI** | běh AI kontroly výzkumu a její nálezy k přijetí nebo odmítnutí ([A5.1.7](#A5.1.7), [A5.1.8](#A5.1.8)) |
| **Zabudované kontroly** | řádek každé kontroly s výsledkem ([A5.1.3](#A5.1.3), [A5.1.4](#A5.1.4)) |
| **Proti minulé kontrole** | co se změnilo od minulé zprávy stejného rozsahu ([A5.1.5](#A5.1.5)) |

Každý nález v **Chyby v datech** má závažnost:

| Závažnost | Pododdíl | Význam |
|---|---|---|
| chyba | **Chyby** | data si odporují nebo jsou porušená ([A5.2](#A5.2), [A5.3](#A5.3), [A5.4](#A5.4)) |
| k ověření | **K ověření** | neobvyklá hodnota, nepravděpodobná, ale možná; stojí za ověření |
| info | **Stopy** | „Nejsou to chyby. Stopy, které mohou pomoct při pátrání.“ ([A5.5](#A5.5), [A5.6](#A5.6)) |

- **Hranice:**
  - Kontrola dat běží pokaždé, když se zpráva otevře. Nálezy v **Chyby v datech** jsou vždy z této chvíle.
  - Nad nálezy je souhrn („2 chyby, 1 k ověření, 3 stopy.“), **Opravit vše (n)** ([A5.1.1](#A5.1.1)) a volba
    **Vše** · **Chyby** · **K ověření** · **Stopy** s počty. Volba bez nálezů ukáže „Nic k ověření.“
  - Nálezy stejného druhu tvoří skupinu, řazenou podle závažnosti, velikosti a názvu. Otevřená je jen skupina s
    chybou.
    Nad 50 nálezů se další ukazují po 20. Na telefonu (do 640 px) jsou **Stopy** sbalené, jsou-li i chyby nebo nálezy
    k ověření.
  - Zástupné osoby se nehlásí. Nález označený **Není chyba** ([A5.7](#A5.7)) se nepočítá ani neukazuje.
  - Strom jen ke čtení nálezy jen ukazuje („Strom je jen ke čtení. Nálezy jde prohlížet, ne opravit ani označit.“).
    Zprávu jde přečíst, kroky spustit ne. U jiného než otevřeného stromu oprava nebo značka nejdřív strom otevře.
  - **Od aplikace 3.27.0:** závažnost, která se dřív jmenovala „varování“, se jmenuje **k ověření**, i v souhrnech
    a počtech. Pohled Tabulka ukazuje nálezy přímo v buňkách a nález označený **Není chyba** jako **neobvyklé**
    ([A6.7.5](A6-views.md#A6.7.5)).
  - **Od aplikace 3.27.0:** oddíl chyb a nálezů k ověření se jmenuje **K ověření** (dřív **Problémy**). Strom bez
    nich má „Nic k ověření“, se stopami „Nic k ověření. 3 stopy.“
  - **Od aplikace 3.28.0:** v **K ověření** je skupina **Společné události**: kopie jedné společné události, jejichž
    společné údaje se liší, s **Sjednotit…** a **Oddělit rozdílnou kopii** ([A10.3](A10-shared-events.md#A10.3)).
  - **Od aplikace 3.33.0:** chyby mají vlastní pododdíl **Chyby**. V **K ověření** zůstávají nálezy k ověření.
  - **Od aplikace 3.33.0:** v režimu prohlížení se **Kontrola stromu** neotevře, ani klávesou nebo odkazem;
    **Přehled stromu** je bez oddílu **Kvalita dat** ([A9.9](A9-using-the-app.md#A9.9)). Od aplikace 3.39.0 jde
    v režimu prohlížení uloženou zprávu přečíst ([A5.1.10](#A5.1.10)).
  - **Od aplikace 3.39.0:** **Akce** mají **Kontrola stromu** místo **Kvalita dat**; počty mají všude jedno znění
    („2 chyby, 7 k ověření · 11 stop“) a strom jen se stopami má souhrn „Kontrola nenašla nic, co by strom
    brzdilo.“ ([A5.1.10](#A5.1.10)).
- **Ovládání:** **Akce › Kontrola stromu** ([A5.1.10](#A5.1.10)); **Přehled stromu → Kvalita dat → Kontrola
  stromu** ([A5.8](#A5.8)): **Zkontrolovat strom…** (jen v otevřeném stromu) a **Zprávy ›**. Rovnou do **Chyby
  v datech** vedou **Ukázat ve zprávě ›** a „n stop ›“ (jen **Stopy**) v bloku **Chyby v datech** a karta s chybami
  v **Na co se zaměřit**. Osobu a linii kontroluje [A5.1.2](#A5.1.2).
  Od aplikace 3.27.0 i **Kvalita dat ›** v bublině nálezu v pohledu Tabulka: otevře **Chyby v datech** na skupině
  toho nálezu (u nálezu označeného **Není chyba** na seznamu označených).
  Po importu a po sloučení: [A5.4](#A5.4).
- **Platí od:** aplikace 1.0.0; oddíly **Problémy** a **Stopy** aplikace 3.17.0; název **k ověření** a odkaz z pohledu
  Tabulka aplikace 3.27.0; oddíl **K ověření** a „Nic k ověření“ aplikace 3.27.0; **Kontrola stromu** se zprávou
  a pododdíl **Chyby** aplikace 3.33.0 (dřív dialog **Validace stromu**)

<!-- zdroj: app:src/validation.ts:83 validateTreeData, :1370 groupValidationIssues · strings.ts treeManager.valProblems, valLeads, leadsIntro, valReadOnly, valShowMore · 3.27.0: app:59a8eed0 strings.ts treeManager.validationWarnings „k ověření“, summaryErrors, summaryNoErrors, treeOverview.countWarnings · src/ui/table-view/table-bubble.ts (Kvalita dat ›) · table.sev.* · commit e530019b · „K ověření“: strings.ts treeManager.valProblems, commit 79764eba; „Nic k ověření“: validationPassed, summaryLeadsOnly, commit b1cbe546 (T54 G15) · 3.33.0: app:988b0f86 src/tree-health.ts buildBuiltinReport, healthSummary · src/ui/tree-health-ui.ts openTreeHealthReport (validateTreeData při každém otevření, storeHealthReport), oddíly secSummary…secCompare, holdsParts · src/ui/tree-health-errors-ui.ts (LONG_GROUP 50, GROUP_STEP, isPhone 640 px, chipy filterAll/filterErrors/filterWarnings/filterLeads, pododdíly error/warning/trace, nothingToCheck) · src/ui/tree-overview.ts health, health-report, validation, validation-leads · strings.ts health.* · CHANGELOG.cs.md 3.33.0 „Kontrola stromu“ · commity 2ecf9e43, 1b446bf4 · režim prohlížení: app:ae207f3a src/ui/tree-health-dialog-ui.ts guardEdit('check'), tree-overview.ts BROWSE_HIDDEN quality -->

<a id="A5.1.1"></a>
### A5.1.1 Oprava jedním klikem

Některé nálezy mají tlačítko **Opravit**; souhrn nad nálezy má **Opravit vše (n)** pro všechny opravitelné nálezy.
Oprava je jeden krok zpět („oprava z Kontroly stromu“) a zapíše se do historie změn.

- Pod **Opravit vše (n)** stojí, co se opraví, s počty, jen u druhů, které strom má: „Opraví se: poškozené vazby mezi
  osobami a svazky (2); svazek osoby se sebou samou – smaže se (1); duplicitní svazek – sloučí se s prvním, děti
  zůstanou (1); místo zapsané víckrát jinak – sjednotí se na nejčastější zápis (3). Ostatní nálezy zůstanou beze
  změny.“ Ve stromu jen ke čtení tlačítko ani řádek nejsou.
- **Od aplikace 3.33.0:** **Opravit** a **Opravit vše (n)** jsou v oddílu **Chyby v datech** zprávy; krok zpět se
  jmenuje „oprava z Kontroly stromu“ (dřív „oprava z validace“).

| Nález | Co oprava udělá |
|---|---|
| Odkaz na neexistující záznam, účastník bez osoby | odstraní odkaz |
| Rodič nemá odkaz na dítě, dítě na rodiče, osoba na partnerství | doplní chybějící odkaz (rodiče jen dítěti s méně než 2 rodiči) |
| Partnerství sama se sebou | odstraní ho |
| Duplicitní partnerství | ponechá první, děti převede na něj |
| Jedno místo zapsané víckrát jinak | přepíše všechny zápisy na nejčastější |

- **Platí od:** aplikace 1.1.0; oprava míst 1.10.0; řádek pod **Opravit vše (n)** aplikace 3.27.0

<!-- zdroj: app:src/data.ts:4071 FIXABLE_TYPES, :4097 repairValidationIssue · strings.ts treeManager.valFix, valFixAll · řádek: src/ui/tree-stats.ts fixAllNoteText (orphaned*/missing* → links, selfPartnership, duplicatePartnership, placeSpelling), strings.ts treeManager.valFixAllNote, jen bez ro, commit 79764eba (T54 G15) · 3.33.0: app:988b0f86 src/ui/tree-health-errors-ui.ts validation-fix-all-btn, fixAllNoteText · strings.ts undo.repairedIssue „oprava z Kontroly stromu“ -->

<a id="A5.1.2"></a>
### A5.1.2 Rozsah a kde se kontrola spouští

**Zkontrolovat strom…** otevře volbu **Kontrola stromu**: název stromu, počet osob (u stromu z výzkumu „· výzkum
propojený“), **Rozsah**, seznam **Zabudované kontroly** („Vždy zapnuté, bez AI, zdarma, hned.“) a oddíl **AI
kontroly** ([A5.1.6](#A5.1.6)). **Vytvořit zprávu** kontrolu spustí a otevře zprávu; se zaškrtnutou AI kontrolou se
tlačítko jmenuje **Spustit kontrolu**.

| Rozsah | Co kontrola projde |
|---|---|
| **Celý strom** | celý strom (výchozí) |
| **Linie ▾** („Vybrat linii“) | osobu linie výzkumu a její předky, nebo její potomky; u linie jedné osoby osobu, její rodiče, děti a partnery |
| **Osoba ▾** („Vybrat osobu ke kontrole“) | jednu osobu |

- **Hranice:**
  - **Linie ▾** je jen u stromu z výzkumu, který má linie a právě běží. **Osoba ▾** jde jen v otevřeném stromu,
    ne v uloženém HTML ([A7.7](A7-book-pages-and-export.md#A7.7)).
  - V užším rozsahu se zúží **Chyby v datech**, **Úplnost a doklady** a počet osob. **Struktura**, **Bezpečí dat**,
    **Místa k určení** a **Domy** zůstávají za celý strom. Řádky výzkumu za celý strom mají „celý strom“
    ([A5.1.4](#A5.1.4)).
  - Linie, jejíž osobu strom nezná, se kontroluje jako celý strom.
  - Osoba bez čísla výzkumu (P…) nemá řádky výzkumu.
  - Seznam **Zabudované kontroly** má **Domy** jen ve stromu s čísly domů ([A5.10](#A5.10)).
  - Zpráva po importu nebo sloučení má ve volbě (**Zkontrolovat znovu…**) ještě rozsah **Co přibylo importem** nebo
    **Co přibylo sloučením** ([A5.4](#A5.4)).
- **Ovládání:**
  - **Přehled stromu → Kvalita dat → Kontrola stromu → Zkontrolovat strom…**;
  - v menu osoby **Zkontrolovat osobu…** (rozsah **Osoba**);
  - na stránce osoby v oddílu výzkumu **Kontrola osoby ›** s „naposledy 12. 3. 2025“, když osoba už zprávu má
    (rozsah **Osoba**);
  - v nabídce **⋯** linie **Zkontrolovat linii…** (rozsah **Linie**).
  - od aplikace 3.39.0 **Akce › Kontrola stromu** › **Zkontrolovat…**; na stránce osoby řádek **Kontrola osoby**
    s **Zkontrolovat…** ([A5.1.10](#A5.1.10)).
  - **Zkontrolovat osobu…** a **Kontrola osoby ›** jsou jen u stromu z výzkumu, ne v uloženém HTML a od aplikace
    3.33.0 ani v režimu prohlížení ([A9.9](A9-using-the-app.md#A9.9)).
    **Zkontrolovat osobu…** není u zástupné osoby. Uložená stránka osoby řádek nemá.
- **Platí od:** aplikace 3.33.0

<!-- zdroj: app:988b0f86 src/ui/tree-health-dialog-ui.ts openTreeHealthDialog, healthDialogHtml (seg tree/line/person, line jen meta.research && treeLines, person disabled !active, builtinsTitle, builtinsNote, dlgSub), healthCheckAgain · src/ui/tree-health-ui.ts scopePeople, healthFacts (people → errors, noSource, persons) · src/tree-health.ts healthSourcesFor (narrowing errors, evidence, ancestors; safety, places, houses celý strom) · app:63230199 src/ui/tree-health-dialog-ui.ts (srcHouses jen hasNumberedHouse) · app:33725830 strings.ts health.startCheck · ověřeno na app:c10e7295 · src/research-health.ts healthBuiltinScopeParam (person:P…, line:G…) · src/ui/research-directions-ui.ts directionPersonIds, directionHealthItem · src/ui/context-menu.ts menuPerson · src/ui/card-signals-ui.ts · src/ui/person-page-ui.ts health:person, pageRow, pageLast · strings.ts health.scopeLabel, segTree, segLine, segPerson, pickLine, pickPerson, menuPerson, menuLine, pageRow, createReport · commit 1b446bf4 -->

<a id="A5.1.3"></a>
### A5.1.3 Zabudované kontroly a doporučené kroky

Zabudované kontroly aplikace běží vždy. Každá má ve zprávě řádek; kde něco našla, dá doporučený krok.

| Kontrola | Řádek ve zprávě | Doporučený krok · tlačítko |
|---|---|---|
| **Chyby v datech** | počty („… (bez „není chyba“)“), **Chyby v datech ›** | „3 chyby v datech“ · **Ukázat chyby**; jen chyby, ne nálezy k ověření a stopy |
| **Úplnost a doklady** | „bez pramene 12 z 80 osob“, **Kvalita dat ›** | „12 osob bez pramene“ · **Ukázat ve stromu** |
| **Struktura** | „24 svazků · 2 nespojené části“, nebo „24 svazků. Všechny osoby jsou propojeny do jedné rodiny.“, **Kvalita dat ›** | „Nepropojené části: 2“ · **Rozdělit na rodiny** |
| **Bezpečí dat** | „záloha do souboru 4. 2. 2025“, „do souboru zatím neuložený“, nebo „na tomto zařízení neznámé“ | „Strom není uložený do souboru 40 dní“ · **Uložit zálohu** |
| **Pokrytí předků** | „od Jan Horák: praprarodiče známo 5 z 8“, „od Jan Horák: žádná známá generace bez mezery“, nebo „bez vybrané osoby“, **Předci ›** | „Prarodiče (Jan Horák): známo 3 z 4“ · **Ukázat předky** |
| **Místa k určení** | počet míst bez polohy, nebo „všechna místa mají polohu“, **Místa ›** | „4 místa bez polohy“ · **Určit místa** |
| **Domy** | „každý dům s historií má polohu“, nebo „2 k ověření, 1 stopa“, **Chyby v datech ›** ([A5.10](#A5.10)) | – |

- **Hranice:**
  - **Bezpečí dat** dá krok od 30 dní bez uložení do souboru, a jen když strom má neuložené změny. Dny se počítají
    od posledního uložení do souboru, jinak od založení stromu. V uloženém HTML je stav neznámý.
  - **Pokrytí předků** hledá první generaci, ve které předci chybí. V rozsahu **Osoba** počítá od kontrolované
    osoby, v rozsahu **Linie** od výchozí osoby linie, jinak od osoby v popředí otevřeného stromu, a bez ní od
    výchozí osoby. Krok je jen do praprarodičů (3. generace).
  - **Domy** má jen strom s čísly domů. Počítá nálezy kontrol domů tak, jak je ukazuje **Chyby v datech**, bez
    nálezů označených **Není chyba**.
  - Pořadí kroků: nejdřív bezpečí dat, pak co brzdí výzkum, pak spolehlivost, nakonec rozšíření stromu:
    záloha · linie stojí · staré žádosti · rozhodnutí · prázdná fronta · chyby v datech · opravy Stromu · ověření
    linie · konzistence výzkumu · osoby bez pramene · konce větví · materiály · předci · místa · nepropojené části.
    Kroky výzkumu popisuje [A5.1.4](#A5.1.4). Po dokončené AI kontrole může pořadí upravit AI ([A5.1.9](#A5.1.9)).
  - Ukáže se prvních 10 kroků, další za „a 4 další kroky ›“.
- **Ve volbě:** seznam **Zabudované kontroly** ve volbě **Kontrola stromu** ([A5.1.2](#A5.1.2)) jmenuje kontroly
  v tomto pořadí: **Chyby v datech**, **Úplnost a doklady**, u stromu z výzkumu, který své řádky posílá, 10 řádků
  výzkumu od **Jistota údajů z výzkumu** po **Růst stromu** ([A5.1.4](#A5.1.4)), pak **Struktura**, **Bezpečí dat**,
  **Pokrytí předků**, **Místa k určení** a ve stromu s čísly domů **Domy**. Se řádky výzkumu je to 16 položek
  (s domy 17), bez nich 6 (7). Od aplikace 3.37.0 jsou při vypnutém výzkumu řádky výzkumu v seznamu zašedlé.
- **Ovládání:** co která kontrola hledá a co s nálezem jde udělat: [A5.11](#A5.11).
- **Platí od:** aplikace 3.33.0

<!-- zdroj: ve volbě: app:c10e7295, a4d0487a src/ui/tree-health-dialog-ui.ts healthDialogHtml (app: secErrors, srcEvidence, srcStructure, srcSafety, srcAncestors, srcPlaces, srcHouses jen hasNumberedHouse; withResearch part ok|off: app[0..1] + RESEARCH_HEALTH_ROWS + app[2..]; off zašedlé bb85891d, v3.37.0; researchRows 1b446bf4, v3.33.0) · src/research-health.ts RESEARCH_HEALTH_ROWS (10) · strings.ts health.builtinsTitle, builtinsNote -->
<!-- zdroj: app:988b0f86 src/tree-health.ts HEALTH_BACKUP_DAYS 30, HEALTH_STEPS_SHOWN 10, ANCESTOR_STEP_MAX_GEN 3, STEP_ORDER, buildBuiltinReport, healthSteps (errors jen report.errors.errors) · src/ui/tree-health-ui.ts healthFacts (fileCopyAt ?? createdAt, hasUnsavedChanges, isViewMode → null, ancestorGenerations, collectPlaces), rootOf (focus, defaultPersonId) · strings.ts health.src*, step*, link*, moreSteps · commit 2ecf9e43 · app:44031fb6 src/tree-health.ts healthScopeRoot (osoba, linie personIds[0]), src/ui/tree-health-ui.ts rootOf · app:63230199 src/tree-health.ts HEALTH_SOURCES houses, healthSourcesFor (count overlap + noTown, traces noLocation), src/ui/tree-health-ui.ts healthFacts houses (hasNumberedHouse, shown.issues), case 'houses' (linkErrors), strings.ts health.srcHouses, srcHousesOk, srcHousesValue · ověřeno na app:c10e7295 -->

<a id="A5.1.4"></a>
### A5.1.4 Řádky a kroky výzkumu

U stromu z výzkumu, který běží a umí to, přidá výzkum do zprávy vlastní řádky a kroky. Aplikace se ho na ně zeptá
při každé kontrole a čeká nejvýš 4 s.

| Řádek | Co ukazuje |
|---|---|
| **Jistota údajů z výzkumu** | „8 údajů k potvrzení“ / „vše potvrzené“ |
| **Čeká na vyřízení a audit úkolů** | žádosti odeslané před víc než 30 dny a úkoly s nálezem auditu / „nic starého“ |
| **Linie a fronta** | linie, kolik jich stojí, otevřené a odložené úkoly fronty |
| **Opravy Stromu** | „čeká 2“ / „žádná nečeká“ |
| **Ověření proti originálům** | citace bez stránky a bez snímku / „každá citace má stránku i snímek“ |
| **Rozhodnutí** | „čeká 3“ / „nic nečeká“ |
| **Konce větví** | „neprohledáno 6“ / „vše prohledané“ |
| **Materiály a dávky** | neroztříděné v dávkách a bez osoby / „vše roztříděné“ |
| **Konzistence výzkumu** | chyby a upozornění `strom check` / „bez problémů“ |
| **Růst stromu** | „za 30 dní +12 osob, +40 údajů, +9 pramenů“ |

| Krok výzkumu | Proč | Tlačítko |
|---|---|---|
| „Linie Horákovi stojí“ | „Žádný úkol linie se nehýbe.“ | **Otevřít**: rozhovor s agentem linie; má-li linie úkoly, které čekají, **Čeká na vyřízení** linie |
| „2 žádosti odeslané před víc než 30 dny bez odpovědi“ | „Odpověď mohla přijít poštou nebo e-mailem.“ | **Zapsat odpověď** |
| „3 věci čekají na rozhodnutí“ | „Hypotézy, rozpory a importy, o kterých výzkum sám nerozhodne.“ | **Otevřít** |
| „Fronta výzkumu je prázdná“ | „Agent nemá na čem pracovat.“ | **Otevřít výzkum** |
| „Čekají opravy Stromu (2)“ | „Opravy dat stromu, které výzkum nabízí.“ | **Spustit opravu** |
| „5 údajů k ověření proti originálu · linie“ | „Údaje převzaté z indexů, ne z originálu záznamu.“ | **Ověřit linii** |
| „Konzistence výzkumu: 2 problémy“ | „Vlastní kontrola výzkumu našla záznamy, které k sobě nesedí.“ | **Otevřít výzkum** |
| „6 konců větví bez hledání“ | „Osoby na konci větve, jejichž záznamy se zatím nehledaly.“ | **Nová linie** |
| „4 materiály neroztříděno“ | „Soubory a dávky bez osoby.“ | **Otevřít Materiály** |

- **Hranice:**
  - Linie stojí, když je aktivní a nemá ve frontě žádný úkol. Prázdná fronta je krok jen při aktivní linii.
  - Výzkum pošle nejvýš 10 kroků. Linie, která stojí, staré žádosti, rozhodnutí a prázdná fronta jdou i do
    **Co brzdí růst stromu** (**Doporučené kroky ›**).
  - V užším rozsahu jsou **Opravy Stromu**, **Materiály a dávky**, **Konzistence výzkumu** a **Růst stromu** za celý
    strom (řádek má „celý strom“).
  - Archiv a ukázkový výzkum nemají linie, frontu, žádosti, ověření linií, konce větví ani čekání úkolů.
  - Bez řádků výzkumu řekne volba proč: „Vlastní kontroly výzkumu přinese novější Strom Výzkum.“ (výzkum to neumí),
    když výzkum neběží, značka **Výzkum vypnutý · Zapnout** s „Vlastní kontroly výzkumu doběhnou, až výzkum poběží.“
    (od aplikace 3.37.0; po zapnutí doběhnou jen kontroly výzkumu, [S1.11](S1-connecting-app-and-research.md#S1.11)), u stromu bez výzkumu „Další zabudované kontroly přidá
    propojený Strom Výzkum.“
  - Když výzkum neběží, má krok výzkumu tlačítko vypnuté („Výzkum teď neběží.“). Po importu se výzkumu kontrola
    neposílá.
- **Ovládání:** terminál `strom health` ([A5.9](#A5.9)); spojení s výzkumem [S1](S1-connecting-app-and-research.md);
  co který řádek hledá a co s nálezem jde udělat: [A5.12](#A5.12).
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: app:988b0f86 src/research-health.ts HEALTH_FEATURE 'health', researchHealthRows (wholeTree fixes, material, consistency, growth), healthBuiltinScopeParam (import → null), HEALTH_BUILTIN_TIMEOUT_MS 4000, fetchResearchHealthBuiltin GET /health/builtin, parseResearchHealthBuiltin steps.slice(0, 10) · src/ui/tree-health-ui.ts healthResearchPart (none/off/old/ok), researchStepRow (actWork/actOpen…), researchOff · src/ui/tree-health-dialog-ui.ts builtinsMore, builtinsWhyOld, builtinsWhyOff · strings.ts health.srcConfirm…srcGrowth, stepLineStuck…stepMaterial, act* · research:d8742230, 3f541f54, 818a015b src/core/health.ts builtin, stepsOf (stuck = active && queued 0, queue-empty jen s aktivní linií, archive), SENT_OLD_DAYS 30, STEPS_MAX 10 · src/core/live.ts GET /health/builtin, BRIDGE_FEATURES health · CHANGELOG.cs.md 1.38.0 „Kontrola stromu“ -->

<a id="A5.1.5"></a>
### A5.1.5 Starší zprávy, tisk a Uložit HTML

Zpráva se uloží do dat stromu, takže jde i do zálohy a JSON. Strom drží novou zprávu a jednu před ní.

- **Hranice:**
  - Ukládá se jen u otevřeného stromu, který není jen pro čtení. Jinak pata zprávy říká „Zpráva se neukládá: strom je
    jen pro čtení nebo není otevřený.“ Uložení nemá krok zpět.
  - **Proti minulé kontrole** porovná zprávu s minulou zprávou stejného rozsahu: „Minulá kontrola 4. 2. 2025: chyby
    3 → 1, k ověření 5 → 5, stopy 2 → 4, 1 nový krok, 2 kroky zmizely.“, „… beze změny.“, nebo „Toto je první
    kontrola.“
  - **Starší zprávy ▾** ukáže uložené zprávy („4. 2. 2025 · celý strom · zabudované · 3 doporučené kroky“), jinak
    „Žádná starší zpráva.“ Starší zpráva má kroky jen ke čtení („Starší zpráva z 4. 2. 2025; aktuální stav může být
    jiný.“) a chyby v datech neukazuje („Chyby v datech starší zprávy se neukládají; nová kontrola ukáže ty
    aktuální.“).
  - Data ve zprávě jsou bez roku, když jsou z letošního roku („12. 3.“).
  - **Od aplikace 3.39.0:** místo **Starší zprávy ▾** je seznam **Zprávy** se dvěma zprávami z každého rozsahu
    a starší zpráva má **Otevřít aktuální** ([A5.1.10](#A5.1.10)).
  - **Uložit HTML** uloží soubor „Kontrola stromu – Horákovi – 2026-03-12.html“ bez tlačítek a se všemi oddíly
    rozbalenými. Jména žijících osob nahradí „…“ a připíše „Žijící osoby jsou skryté podle nastavení výstupů.“
    Kdo je žijící osoba: [S11.1](S11-protecting-living-people.md#S11.1).
  - **Od aplikace 3.33.0:** zpráva s AI kontrolou se uloží i s ní: řádek ve **Starší zprávy ▾** má „zabudované + AI“
    a starší zpráva ukáže nálezy své AI kontroly bez akcí ([A5.1.8](#A5.1.8)). Dvě zprávy z jednoho dne mají v řádku
    i čas.
  - **Od aplikace 3.33.0:** **Uložit HTML** chrání žijící podle **Nastavení › Data a soukromí › Ochrana žijících
    ve výstupech** ([S11.3](S11-protecting-living-people.md#S11.3)) a jediného pravidla, kdo je žijící, i s rokem
    narození odhadnutým ze stromu. S **Plnými daty** nevynechá žádné jméno a věta chybí. Každý jiný režim nahradí
    celé jméno žijící osoby „…“.
  - **Od aplikace 3.36.0:** **Tisk** vytiskne tentýž chráněný dokument jako **Uložit HTML**, nikdy okno s plnými
    jmény. Žijící jsou v souboru i v tisku jmenovaní podle režimu z Nastavení jako v ostatních textových výstupech
    (**Vynechat žijící** jako **Skrýt jména**); „…“ zůstane jen tam, kde režim jméno nenechá. Místo věty o skrytých
    osobách má dokument řádek „Ve výstupu jsou 3 žijící osoby: Iniciály + rok narození“. Okno zprávy se žijícími
    má řádek „Tisk a uložení HTML: Ve výstupu jsou 3 žijící osoby: Iniciály + rok narození · výchozí z Nastavení“.
    Řádky zprávy jdou z chráněného stromu: pod **Skrýt jména** bez roku narození žijících, pod **Vynechat žijící**
    bez nálezu, který se týká jen žijících ([S11.4](S11-protecting-living-people.md#S11.4)).
- **Ovládání:** v hlavičce zprávy **Starší zprávy ▾** (od aplikace 3.39.0 seznam **Zprávy**), **Tisk**, **Uložit HTML**, **Zkontrolovat znovu…**; na
  telefonu v nabídce **…**. **Zkontrolovat znovu…** u zprávy po importu nechá rozsah **Co přibylo importem**
  a **Celý strom** je o klik vedle. Import, který vlastní osoby nemá (třeba soubor JSON do nového stromu), se
  kontroluje znovu jako celý strom.
- **Platí od:** aplikace 3.33.0; chráněný tisk a jména žijících podle režimu aplikace 3.36.0

<!-- zdroj: 3.36.0: app:de24f68d src/ui/tree-health-dialog-ui.ts healthReportFile (privacyCountText), printHealthReport (iframe srcdoc), healthPrivacyLineHtml (outputsLine, originSettings) · src/tree-health-file.ts healthLivingReplacements (namedAsLiving, textPrivacyMode; „…“ bez jména) · strings.ts health.outputsLine, privacy.outputCount, outputOmitted (livingHidden odstraněno) · 64a62a22 src/output-privacy.ts OUTPUT_STEPS treeHealth (textNames) · dirigent:spec/151 O2, N12; spec/166 K1.5 -->
<!-- zdroj: app:988b0f86 src/tree-health.ts keepHealthReports (nová + jedna před ní), sameScope, compareReports, sanitizeHealthReports · src/data.ts storeHealthReport (bez undo) · src/ui/tree-health-ui.ts healthDay (letos bez roku), stored, older (at > 0), olderNote, olderErrors, footStored, footNotStored · src/ui/tree-health-dialog-ui.ts openOlderHealthReports, saveHealthReportHtml (fileName, livingHidden, saved), moreActs · strings.ts health.olderReports, olderRow, olderNone, print, saveHtml, checkAgain, compareLine, compareSame, firstCheck · commit 1b446bf4 · app:4dbf982e src/tree-health-file.ts healthLivingNames (full → [], inferBirthUpperBounds, isLivingPerson), src/ui/tree-health-dialog-ui.ts healthLivingNames(SettingsManager.getOutputPrivacy()) · app:44031fb6 src/ui/tree-health-dialog-ui.ts healthCheckAgain (import s healthScopePeople, jinak tree) · app:33725830 src/ui/tree-health-findings-ui.ts healthAiSetReportRun (report.ai, aiRun, storeHealthReport), strings.ts health.olderRow (zabudované + AI), src/tree-health.ts healthReportDays · ověřeno na app:c10e7295 -->

<a id="A5.1.6"></a>
### A5.1.6 AI kontroly ve volbě

AI kontroly dělá agent výzkumu: přečte data a najde, co zabudované kontroly nevidí, ale sám nic neopraví; každý
nález je návrh, který se do práce dostane až přijetím, a práce agenta čerpá předplatné AI.

U stromu z výzkumu, který běží a umí to, má volba **Kontrola stromu** oddíl **AI kontroly**: „Agent výzkumu čte
data a navrhuje opravy. Nic nemění bez přijetí. Čerpá předplatné.“ Zaškrtnuté kontroly dostane výzkum jako jeden
úkol na začátek fronty ([A5.1.7](#A5.1.7)). Zabudované kontroly proběhnou vždy a hned.

| Kód | Kontrola | Co hledá | Výchozí |
|---|---|---|---|
| G | **Kde hledat dál** | u konců větví a stojících linií navrhne matriku, farnost, archiv, sčítání nebo pozemkovou knihu | doporučená |
| A | **Vyprávění a poznámky** | vyprávění bez údajů, text v rozporu s údaji, poznámku slibující, co chybí | doporučená |
| B | **Hypotézy a rozpory** | otevřenou hypotézu nebo rozpor, který data už rozhodla; úkol splněný jinde | doporučená |
| C | **Nedokončený převod** | záznamy „převzato“, nezpracované části vstupů, odkazy na neexistující záznamy | doporučená |
| D | **Místa** | totéž místo zapsané různě, místo v jiné farnosti než jeho záznamy | doporučená |
| H | **Prameny** | údaj bez pramene, citaci bez stránky nebo snímku, pramen z jiné farnosti | doporučená |
| I | **Jména v rodu** | totéž jméno zapsané nejednotně; jen návrh, hodnoty se nemění | doporučená |
| L | **Domy** | osobu v domě bez pramene, nemožné překrytí obyvatel | doporučená; jen ve stromu s čísly domů |
| E | **Možné duplicity** | varianty jmen a latinské či německé tvary, které zabudované kontroly nevidí | **náročné** |
| F | **Citace proti přepisu** | údaj, jehož citovaný záznam podle přepisu mluví o jiné osobě nebo roce | **náročné** |
| J | **Rodiny a mezery** | mezeru mezi křty dětí, sourozence stejného jména, svatbu po narození dětí | **náročné** |
| K | **Životopis a čas** | kmotra po úmrtí, bydliště v přepisu proti údajům | **náročné** |

Ukázky nálezů (smyšlené; skutečný nález jmenuje osoby a záznamy a má **Důkaz ▸** s doslovnými citacemi,
[A5.1.8](#A5.1.8)) a druh úkolu, který z přijatého nálezu vznikne ve **Frontě** ([S4.2.4](S4-research-from-the-app.md#S4.2.4)):

| Kód | Ukázka nálezu · návrh | Přijatý nález |
|---|---|---|
| G | „Otec osoby P… (konec větve) se narodil kolem 1835 ve Lhotě; matriku N 1830–1850 výzkum zná, ale neprohledal.“ · „Prohledat matriku N 1830–1850.“ | úkol **Matriky** |
| A | „Vyprávění osoby P… říká ‚narodil se ve Lhotě‘, údaj narození má Dolní Lhotu.“ · „Opravit vyprávění podle údaje.“ | úkol **Vyprávění** |
| B | „Hypotéza o otci osoby P… je otevřená, ale zápis sňatku S… otce jmenuje.“ · „Rozhodnout hypotézu podle zápisu sňatku.“ | úkol **Zdroje mimo matriky**; hypotézu pak rozhodne ten, komu to dává volba **Kdo rozhoduje hypotézy** ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)) |
| C | „V dávce fotek zůstaly 3 snímky, které nikdo neprošel.“ · „Projít zbylé snímky dávky.“ | úkol **Materiál** |
| D | „‚Lhota‘ a ‚Lhota u Dolní Lhoty‘ u křtů jedné rodiny jsou nejspíš jedno místo.“ · „Sjednotit místo.“ | úkol **Zdroje mimo matriky** |
| H | „Úmrtí osoby P… ve Lhotě cituje matriku jiné farnosti (S…).“ · „Najít zápis v matrice farnosti Lhoty.“ | úkol **Zdroje mimo matriky** |
| I | „Sestry z jedné rodiny mají příjmení ‚Horáková‘ (P…) a ‚Horák‘ (P…).“ · „Sjednotit tvar příjmení.“ | úkol **Zdroje mimo matriky**, podle metodiky jen návrh |
| L | „Osoba P… bydlí v Lhotě čp. 12 v letech 1850–1870 a žádný pramen to neříká.“ · „Doložit bydliště pramenem.“ | úkol **Zdroje mimo matriky** |
| E | „P… ‚Joannes Horak‘ a P… ‚Jan Horák‘ mají stejný rok narození i rodiče.“ · „Porovnat obě osoby; je-li to jedna, sloučit.“ | úkol **Matriky**; sloučení podle [R10.2](R10-people-and-hypotheses.md#R10.2) |
| F | „Narození osoby P… 1864 cituje zápis S…, jehož přepis zní na jinou osobu a rok 1846.“ · „Najít správný zápis a opravit citaci.“ | úkol **Matriky** |
| J | „Mezi křty dětí rodiny F… je mezera 1858–1866.“ · „Hledat dítě v matrice N 1858–1866.“ | úkol **Matriky** |
| K | „Osoba P… je podle přepisu S… kmotrem 1885, ale zemřela 1880.“ · „Ověřit, zda kmotr není jiná osoba stejného jména.“ | úkol **Zdroje mimo matriky** |

- **Přijetí** (u každé kontroly stejné): nález se stane úkolem fronty výzkumu. Úkolem je návrh nálezu, předmětem
  jeho záznamy; úkol patří linii zprávy, jinak aktivní linii, do které záznamy patří. Ve stromu se přijetím nic
  nezmění; opravu udělá agent při běžném běhu, s historií a vratně. Druh úkolu v tabulce je výchozí pro kontrolu;
  agent mu při zápisu nálezu smí dát jiný. U nálezu **jen návrh** (hodnota, kterou zapsal nebo potvrdil uživatel
  nebo která přišla z rodokmenu) úkol říká „– jen jako návrh (hodnoty uživatele a rodokmenu se nikdy nemění)“.
- **Odmítnutí** (u každé kontroly stejné): ve stromu ani ve frontě se nic nestane. Tentýž nález (stejná kontrola,
  stejné záznamy, stejný druh problému) agent v žádném dalším běhu znovu nezapíše. Odmítnutí přijatého nálezu
  zruší jeho úkol, pokud nezačal. **Vrátit** u přijatého i odmítnutého nálezu: [A5.1.8](#A5.1.8).

- **Hranice:**
  - **Vybrat doporučené** zaškrtne doporučené kontroly, **Žádnou** zruší všechny. Kontrola se značkou **náročné** se
    sama nezaškrtne nikdy. Volba se pamatuje pro každý strom na tomto zařízení; strom bez ní začne doporučenými.
  - **Od aplikace 3.39.0:** volba začíná bez zaškrtnuté AI kontroly, s **Doporučené (n)** a **Jako minule (n AI
    kontrol)**, a nad tlačítkem říká, co se stane ([A5.1.11](#A5.1.11)).
  - **Odhad:** nad tlačítky „Zabudované hned. AI: asi 20–45 min práce agenta, nejvýš 30 nálezů.“, u každé kontroly
    „asi 5–10 min“. Odhad dává výzkum podle počtu osob v rozsahu (do té doby „AI: odhad dá výzkum.“). Po každé
    změně volby se ptá znovu.
  - **Jen to, co se změnilo od 12. 3.** je jen tam, kde rozsah už má dokončenou AI kontrolu. Agent pak projde jen
    záznamy změněné od ní.
  - Celý strom s víc než 2000 osobami: „Celý strom je velký; rychlejší je jedna linie.“
  - AI kontrola osoby potřebuje osobu s číslem výzkumu (P…), AI kontrola linie linii výzkumu.
  - **Spustit kontrolu** otevře zprávu se zabudovanými kontrolami a výzkumu pošle AI kontrolu. Výzkum, který
    kontrolu nevezme, to řekne ve zprávě: „Výzkum AI kontrolu nepřijal: …“. Když AI kontrola stejného rozsahu už
    čeká nebo běží, zpráva ukáže tu.
  - **Po importu** AI kontrola neběží: „AI kontrola tentokrát neběžela: po importu se spouští jen zabudované
    kontroly.“ Odkaz **Zkontrolovat import s AI ›** v **Nálezy AI** zprávy po importu otevře volbu s rozsahem
    **Celý strom** a se zaškrtnutým **Jen to, co se změnilo od …** (je-li minulá AI kontrola).
- **Kdy oddíl AI nemá:**
  - strom bez výzkumu: „AI kontroly fungují u stromu propojeného se Strom Výzkumem.“ a **Co je Strom Výzkum ›**;
  - výzkum neběží: „AI kontroly potřebují běžící výzkum.“;
  - starší verze výzkumu (bez AI kontrol): „Tato verze výzkumu AI kontroly zatím neumí.“ a v otevřeném stromu
    **Aktualizovat výzkum** ([S1](S1-connecting-app-and-research.md)). Katalog ani zaškrtávátka nejsou, tlačítko je
    **Vytvořit zprávu**;
  - telefon, tablet nebo další počítač připojený k výzkumu přes síť: katalog je vidět zašedlý a nejde zaškrtnout,
    s větou „Spustit AI kontrolu a rozhodnout nálezy jde na počítači s výzkumem.“ ([S5.7](S5-phone.md#S5.7)).
- **Ovládání:** **Zkontrolovat strom…**, **Zkontrolovat osobu…**, **Zkontrolovat linii…** ([A5.1.2](#A5.1.2)) ›
  oddíl **AI kontroly** › **Spustit kontrolu** · terminál `strom health --ai` ([A5.9.1](#A5.9.1)). Co která AI
  kontrola hledá, kdo ji dělá a jak dlouho: [A5.13](#A5.13).
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: app:33725830, 19ca7c42, c10e7295 src/research-health-ai.ts AUDIT_TYPES (G, A, B, C, D, H, I, L, E, F, J, K), HEALTH_AI_CATALOG (heavy E, F, J, K; L houses), healthAiOffered, healthAiRecommended, healthAiPickOf, researchRunsHealthAi (health + health.ai), healthRunScopeOf (person P…, line G…, import null), lastDoneRun, postHealthRun, postHealthDry · src/ui/tree-health-dialog-ui.ts healthDialogAiGate (ready, gated: researchDeviceAllows health-run), healthDialogAiRead, healthDialogEstimate (250 ms), healthDialogAiHtml (importAiNote, is-off, ai-rec, ai-none, aiChanged jen s lastDone, aiBigTree HEALTH_BIG_TREE 2000 nebo est.large), healthDialogEstimateHtml, healthDialogHtml (aiNoResearch, aiWhatIs, aiOff, aiPhone, aiOld, aiUpdate jen active), healthDialogWithAi · src/ui/tree-health-findings-ui.ts healthAiStart (health.running → běžící), healthAiSectionHtml (import, data-kai import → scope tree, aiChanged) · src/research-link.ts health-run na zařízení ne · strings.ts health.aiTitle, aiNote, aiRecommended, aiNone, aiHeavy, aiTypes, aiChanged, aiMinutes, aiEstimate, aiEstimateWait, estBuiltin, aiBigTree, startCheck, aiAskFailed, importAiNote, importAi · research:d8742230 src/core/health.ts AUDIT_CATALOG, estimate (per100, LARGE_SCOPE 2000), changedOf (lastAiReport, changedSince) · src/core/live.ts POST /health {ai, scope, changed, dry}, 409 health.running · dirigent:ZADANI_UIX_091 Dotazy D1 · CHANGELOG.cs.md 3.33.0 „Kontrola stromu“ -->
<!-- zdroj: ukázky a přijetí/odmítnutí: research:cc83c7f4 (1.38.0), 6c6106e9 src/core/audit.ts LEVEL_OF (A narrate, B enrich, C intake, D enrich, E link, F link, G locate, H enrich, I enrich, J locate, K enrich, L enrich; strom audit add --level jiný), decide (accept: úkol level nálezu, what = fix, subject records, linie zprávy nebo directionOf; dismiss: ruší otevřený úkol, audit.started), findingId (typ, záznamy, code) · src/core/taskkind.ts taskKind (narrate → story, intake → material, enrich → enrich, locate/link → records) · src/commands/health.ts findingTaskWords (doneWhen audit.done.suggest u suggestOnly) · assets/lang/cs.json audit.done.suggest · assets/method/audit.md (I --suggest-only jen metodika; E strom person compare) · assets/method/core.md:93 a R10.3.2 hypotheses.decide · app: strings.ts názvy druhů (S4.2.4) -->

<a id="A5.1.7"></a>
### A5.1.7 Běh AI kontroly

AI kontrolu dělá agent výzkumu v příští relaci, jako úkol na začátku fronty. Jen čte a navrhuje; strom ani výzkum
nemění. Zpráva i **Přehled stromu** ukazují, jak daleko je.

| Stav | Řádek v **Nálezy AI** |
|---|---|
| ve frontě | „AI kontrola čeká ve frontě výzkumu (před ní 2 úkoly)“, **Zastavit** |
| běží | „Běží AI kontrola · hotovo 3 z 7 kontrol“ s pruhem, pod ním „zbývá asi 25 min · zatím 4 nálezy“, **Zastavit** |
| hotovo | „Hotovo 12. 3. 2026 10:42 · 6 nálezů“ |
| zastaveno | „Zastaveno 12. 3. 2026 10:42 · 2 nálezy z hotových kontrol“, **Zkontrolovat s AI…** |
| nedokončeno | „Nedokončeno: „…““ s důvodem výzkumu, **Zkusit znovu** |

- **Hranice:**
  - „Hotovo 3 z 7“ počítá kontroly, které agent už prošel. Celá AI kontrola je hotová, když agent dokončí její
    úkol. Jeden běh zapíše nejvýš 30 nálezů („Agent hlásí nejvýš 30 nálezů; další najde příští kontrola.“).
  - Druhou AI kontrolu stejného rozsahu výzkum nespustí, dokud první neskončí.
  - **Zastavit:** kontrola ve frontě se odloží a skončí jako zastavená. Rozpracovanou kontrolu výzkum označí jako
    zastavenou a požádá její relaci o dokončení; co už našla, zůstane.
  - Nedokončená je kontrola, jejíž úkol zmizel, byl zrušený, čeká na odpověď nebo je odložený bez data. **Zkusit znovu** pošle
    stejné kontroly znovu.
  - Zpráva bez AI kontroly má „U této zprávy AI kontrola neběžela.“ a **Zkontrolovat s AI…**.
  - **Hotovo:** když kontrola doběhne, ukáže aplikace oznámení „Kontrola stromu je hotová: 6 nálezů“ (10 s)
    s **Otevřít zprávu**, i nad otevřenou zprávou. V otevřené zprávě toho stromu **Otevřít zprávu** posune na
    **Nálezy AI**, jinak otevře uloženou zprávu té kontroly (bez ní nejnovější) na **Nálezy AI**.
  - Výzkum, který neběží: „Nálezy jsou ve výzkumu; ukážou se, když běží.“
  - **Zastavit** není u starší zprávy, ve stromu jen ke čtení a na telefonu, tabletu nebo dalším počítači.
  - **Od aplikace 3.39.0 (výzkum 1.44.0):** AI kontrola může začít hned vedle běžícího výzkumu, v jeho terminálu
    ([A5.1.11](#A5.1.11)).
- **Ovládání:** oddíl **Nálezy AI** zprávy; řádek **Kontrola stromu** v **Přehled stromu → Kvalita dat**
  ([A5.8](#A5.8)) · terminál `strom health list`, `strom health stop` ([A5.9.1](#A5.9.1)).
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: app:33725830 src/ui/tree-health-findings-ui.ts healthAiRunHtml (queued runQueued before, running runRunning done/total, runLeft status.left, runSoFar, canStop !older !readOnly health-stop, done runDone, stopped runStopped + aiCheckWith, failed runFailed + runRetry), healthAiSectionHtml (aiNotRun, aiCheckWith, fUnreachable), healthAiStop (health.none se nehlásí), healthAiStatusChanged (doneToast 10000, openReport: scrollTreeHealthTo findings, kept aiRun → reportId, section findings), healthAiFindingsHtml (fLimit AUDIT_MAX 30) · src/research-health-ai.ts postHealthStop, runInProgress · strings.ts health.runQueued…runStopFailed, doneToast, openReport, fLimit, fUnreachable · research:d8742230 src/core/audit.ts startRun (health.running, task enrich, queueAt next, origin health:C…), runState (built/queued/running/done/stopped/failed), stopRun (queued → park „the tree check stopped by the user“, running → stopped + askFinish), addFinding (audit.limit AUDIT_MAX 30), src/core/health.ts healthStatus (before, left) · src/commands/health.ts health stop · dirigent:ZADANI_UIX_091 Dotazy D5 -->

<a id="A5.1.8"></a>
### A5.1.8 Nálezy AI a rozhodnutí

Každý nález AI je návrh. Ve stromu se nic nezmění, dokud ho člověk nepřijme. Přijatý nález se stane úkolem ve frontě
výzkumu; opravu pak udělá agent při běžném běhu, s historií a vratně. Odmítnutý nález se znovu nehlásí.

- **Nálezy:** volba **Nerozhodnuté** (výchozí) · **Přijaté** · **Odmítnuté** · **Vše** s počty. Skupiny podle
  kontroly v pořadí katalogu ([A5.1.6](#A5.1.6)), s kódem a počtem. Nález ukazuje nejvýš 3 osoby (jméno jako
  odkaz, jinak číslo záznamu), co je špatně, „Návrh: …“, odhad „asi 5–10 min“, značku **jen návrh** u hodnot
  uživatele nebo rodokmenu a **Důkaz ▸** se záznamy a jejich doslovnými citacemi.
- **Jazyk:** text nálezu je v jazyce výzkumu, jak ho agent napsal; aplikace ho nepřekládá.
- **Rozhodnutí:**
  - **Přijmout** / **Odmítnout** u nálezu; **…** nabídne **Probrat s agentem** (rozhovor o úkolu nálezu nebo
    o osobě) a **Ukázat ve stromu**;
  - skupina s víc než jedním nerozhodnutým nálezem má **Přijmout vše (n)** a **Odmítnout vše**; na telefonu jsou
    v **…** skupiny. Hromadné rozhodnutí se nejdřív zeptá („Přijmout 4 nálezy ve skupině G Kde hledat dál?“ ·
    „Každý přijatý nález přidá úkol do fronty výzkumu. Nic se hned nemění.“, u odmítnutí „Odmítnuté nálezy se
    znovu nebudou hlásit.“), pak ukáže oznámení „Přijato: 4 nálezy“ nebo „Odmítnuto: 4 nálezy“ s **Vrátit** (6 s).
    Celá skupina jde do výzkumu jedním zápisem;
  - přijatý nález má čip **Přijato · úkol T0123 ve frontě ›**, „Oprava proběhne při běžném běhu agenta (historie,
    vratné).“ a **Vrátit**. Čip zavře zprávu a otevře **Přehled výzkumu** na **Fronta** s kurzorem v hledání
    ([S4.2.1](S4-research-from-the-app.md#S4.2.1));
  - odmítnutý nález má **Odmítnuto**, „Znovu se nebude hlásit.“ a **Vrátit**.
- **Co udělá výzkum:**
  - **přijetí:** úkol fronty s předmětem v záznamech nálezu; návrh opravy je jeho cílem. Úkol patří linii zprávy,
    jinak aktivní linii, do které záznamy patří. U nálezu **jen návrh** se hodnoty uživatele a rodokmenu nikdy
    nemění;
  - **odmítnutí:** nález se už nikdy nehlásí. Nález má stejné číslo v každém běhu (kontrola, záznamy a druh
    problému), takže ho agent znovu zapsat nemůže; přijatý také ne. Odmítnutí přijatého nálezu zruší jeho úkol,
    pokud nezačal;
  - **Vrátit:** nález je zase nerozhodnutý; úkol přijatého nálezu se zruší, pokud nezačal. Když úkol začal,
    **Vrátit** není a výzkum vrácení odmítne („Úkol tohoto nálezu už začal; vrátit ho jde jen zrušením úkolu ve
    frontě.“).
- **Hranice:**
  - Rozhoduje jen člověk, nikdy agent.
  - Rozhodnutí krátce po jiném počítá se stavem, který výzkum vrátil naposledy. Když se nálezy mezitím změnily,
    aplikace se zeptá ještě jednou s novým stavem. Zaneprázdněný výzkum zkusí aplikace ještě jednou po době, kterou
    výzkum řekne (1–10 s, jinak 5 s).
  - Rozhodnutí, které výzkum nevezme: „Rozhodnutí do výzkumu nedošlo: …“ s důvodem v jazyce aplikace, třeba
    „Výzkum v tu chvíli zapisoval něco jiného; za chvíli to jde zkusit znovu.“ nebo „Výzkum už tento nález nemá.“
  - Bez akcí: starší zpráva („Nálezy starší zprávy jsou bez akcí.“), strom jen ke čtení, telefon, tablet nebo další
    počítač („Spustit AI kontrolu a rozhodnout nálezy jde na počítači s výzkumem.“).
  - Bez výzkumu: „Nic. AI kontroly a doporučení z výzkumu jsou jen u stromu propojeného se Strom Výzkumem.“; se
    starší verzí výzkumu: „Nic. Tato verze výzkumu AI kontroly neumí.“
  - Nejnovější zpráva stromu ukáže poslední AI kontrolu svého rozsahu, starší zpráva jen svou.
- **Ovládání:** oddíl **Nálezy AI** zprávy; v **Přehled stromu → Kvalita dat** „3 nálezy AI čekají na rozhodnutí“
  ([A5.8](#A5.8)) · terminál `strom audit list`, `accept`, `dismiss`, `undo` ([A5.9.1](#A5.9.1)).
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: app:33725830, 19ca7c42 src/ui/tree-health-findings-ui.ts decideGate (older, off, device audit-decide, readOnly), healthAiSum, healthAiSectionHtml (findingsNoResearch, findingsOldResearch), healthAiFindingsHtml (FINDING_FILTERS, findingsByType, bulk open.length > 1, grp-more, fOlder, aiPhone, readOnly), healthAiFindingHtml (records.slice(0, 3), saidText, aiMinutes, fSuggestOnly, fProof, fAccepted / fAcceptedNoTask, undo ne při taskStarted, fFixLater, fDismissed, fDismissedNote), healthAiFindingMenu (fDiscuss task chat / chat person, fShowInTree), healthAiGroupMenu, healthAiClick task (closeTreeHealthReport, closeTreeOverview, openQueueSearch), healthAiDecide (fFailed), healthAiBulk (showConfirm fBulkAsk/fBulkNote, fBulkDismissAsk/fBulkDismissNote, toast 6000 fUndo), healthAiLoad (newestAiRun jen u nejnovější) · src/research-health-ai.ts saidText, postAuditDecide (POST /audit/<id>, POST /audit {ids}), auditExpectRev, decideAudit (health.rev znovu s novým rev, research.busy Retry-After 1–10 s, výchozí 5), healthRefusalText (busy, started, unknown, rev, body, archive, none, report, locked, appOnly, diskFull, sealForeign, notDownloaded, failed, other) · src/ui/research-overview-ui.ts openQueueSearch · strings.ts health.fFilter…fUnreachable, refused.* · research:d8742230 src/core/audit.ts decide (accept: úkol s úrovní nálezu, priorita 4 u chyby, jinak 3, původ audit:<id>, předmět records, linie zprávy nebo directionOf; dismiss ruší otevřený úkol, audit.started; undo), findingId (typ, seřazené záznamy, code), addFinding (audit.dismissed, audit.accepted) · src/commands/health.ts audit accept/dismiss/undo (person: PERSON, --expect) · src/core/live.ts POST /audit/<id>, POST /audit (jeden commit) · assets/lang/cs.json audit.done.suggest · dirigent:ZADANI_UIX_091 Dotazy D3, D4 -->

<a id="A5.1.9"></a>
### A5.1.9 Souhrn a pořadí kroků podle AI

Dokončená AI kontrola může zprávě dát vlastní souhrn a pořadí kroků. Kroky zůstávají kroky zabudovaných kontrol
a výzkumu ([A5.1.3](#A5.1.3), [A5.1.4](#A5.1.4)); AI je jen přeřadí a řekne proč.

- **Souhrn:** věta agenta nahradí větu **Souhrn** ([A5.1](#A5.1)), v jazyce výzkumu.
- **Pořadí:** krok, který agent jmenoval (druh, případně jeho linii nebo opravu), jde dopředu v pořadí agenta a má
  jeho zdůvodnění. Ostatní kroky zůstanou za ním ve svém pořadí. Agent jmenuje nejvýš 10 kroků.
- Pod kroky stojí „Pořadí upravila AI kontrola 12. 3.“, jen když AI kontrola umístila aspoň jeden krok zprávy.
- **Hranice:** platí jen pro dokončenou AI kontrolu té zprávy (u nejnovější zprávy poslední dokončenou kontrolu
  jejího rozsahu). Zastavená, nedokončená nebo běžící kontrola pořadí nemění.
- **Ovládání:** oddíl **Doporučené kroky** zprávy · terminál `strom health show C…` vypíše kroky agenta
  ([A5.9.1](#A5.9.1)).
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: app:33725830, c10e7295 src/ui/tree-health-findings-ui.ts healthAiOrder, healthAiOrderDay (aiOrderPlacesSteps), healthAiSummary (state done) · src/research-health-ai.ts orderedSteps, aiOrderPlacesSteps · src/ui/tree-health-ui.ts healthSummaryHtml (lead = healthAiSummary ?? …), healthStepsHtml (byAi orderByAi) · strings.ts health.orderByAi · research:d8742230 src/commands/health.ts audit order (nejvýš 10; line-stuck, sent-old, decide, queue-empty, fix, verify-line, edge, material, check), audit summary -->

<a id="A5.1.10"></a>
### A5.1.10 Zprávy na jednom místě a tečka nových nálezů

**Akce › Kontrola stromu** otevře okno se seznamem **Zprávy** vlevo a jednou zprávou vpravo. Strom bez zprávy má
v nabídce místo toho **Zkontrolovat strom…**.

| Kde | Co ukáže |
|---|---|
| **Zprávy** | každá uložená zpráva: rozsah (**Celý strom**, „Osoba Jan Horák“, „Linie …“, „Import …“), datum, „zabudované + 3 AI“, stav AI („AI běží · 2 z 7 kontrol“, „hotovo · 6 nálezů, 2 nové“, „AI kontrola zastavena“, „AI kontrola se nepovedla“), u starší zprávy téhož rozsahu „starší“; nahoře **Zkontrolovat…** a filtr **Vše** · **Strom** · **Osoby** · **Linie** · **Import** |
| **Akce › Kontrola stromu** | zprávu s nepřečtenými nálezy AI, jinak nejnovější zprávu celého stromu, jinak nejnovější zprávu jakéhokoli rozsahu |
| stránka osoby › **Pro badatele** | řádek **Kontrola osoby** se stavem („zatím žádná“, den a kroky poslední zprávy, „AI čeká“, „AI běží · 2 z 7“, „hotovo · 2 nové nálezy“), **Zpráva ›** a **Zkontrolovat…** |
| karta osoby, **⋯** linie | **Zpráva kontroly osoby ›**, **Zpráva kontroly linie ›**: poslední zpráva bez nové kontroly; řádek linie „AI běží“, dokud její AI kontrola čeká nebo běží |

- **Tečka:** hotová AI kontrola s novými nálezy dá tečku u **Kontrola stromu**, u **Akce** a u řádku stromu (s počtem
  takových zpráv, „Hotové AI kontroly s novými nálezy: 2“), u **⋯** linie a u řádku **Kontrola osoby**. Zmizí, když
  se zpráva otevře. Dokud AI kontrola čeká nebo běží, má **Kontrola stromu** v nabídce „běží“.
- **Kolik zpráv:** z každého rozsahu poslední dvě, nejvýš 20 ve stromu („Zprávy jsou uložené v datech stromu (záloha
  a JSON); z každého rozsahu poslední dvě.“). Zpráva s běžící, nepřečtenou nebo nerozhodnutou AI kontrolou se
  nevyřadí.
- **Zpráva:** začíná „Nejdřív:“ s prvním krokem a jeho tlačítkem. Pod tlačítkem, které mění jinde, stojí co:
  „Změní data stromu; jde vrátit.“ nebo „Přidá úkol do fronty výzkumu.“. Zašedlé tlačítko má vedle sebe důvod.
- **Zpráva osoby nebo linie** ukazuje jen své kroky a **Chyby v datech** jen svých osob; kroky celého stromu jen
  počítá („Kroky celého stromu: 4“, **Zpráva celého stromu ›**). Osoba nebo linie, která už ve stromu není: „Osoba
  (již není)“, „Linie (již není)“, „Osoba už ve stromu není.“.
- **Starší zpráva** je jen ke čtení: „Starší zpráva z 4. 2., jen ke čtení. Kroky a jejich akce jsou v aktuální
  zprávě.“ s **Otevřít aktuální**. Její nálezy AI jde dál rozhodnout.
- **Jedno znění počtů** v Přehledu stromu, na kartě v **Na co se zaměřit**, v souhrnu i v oddílu zprávy: „2 chyby,
  7 k ověření · 11 stop“, bez chyb „bez chyb“. Stopy se k chybám nepřičítají.
- Strom, ve kterém zbývají jen stopy, má souhrn „Kontrola nenašla nic, co by strom brzdilo.“.
- **Telefon:** okno ukáže nejdřív seznam zpráv, po klepnutí zprávu se **Zpět na Zprávy**. Na telefonu, tabletu
  nebo dalším počítači připojeném přes síť nálezy AI rozhodnout nejde („Nálezy jde rozhodnout na počítači
  s výzkumem.“).
- **Režim prohlížení:** uloženou zprávu jde přečíst, kontrolu spustit ne.
- **Ovládání:** **Akce › Kontrola stromu**; **Přehled stromu → Kvalita dat → Kontrola stromu → Zprávy ›**
  ([A5.8](#A5.8)); stránka osoby › **Kontrola osoby**; karta osoby; **⋯** linie.
- **Platí od:** aplikace 3.39.0

<!-- zdroj: app:44aadd70 src/tree-health.ts keepHealthReports (2 na rozsah, 20 celkem, běžící/nepřečtená/nerozhodnutá AI se nevyřadí), pickMenuReport (D2), healthCountsText · 2c226c60 src/ui/tree-health-dialog-ui.ts (seznam zpráv, firstStep, effectData, effectTask, olderReadOnly, openCurrent, telefon backToReports) · 3db05bd1 src/ui/tree-actions.ts healthRows (health.title/checkTree, healthMenuSignal unread → dot, menuUnread, menuRunning) · eed850ab src/ui/person-page-ui.ts (pageTitle, pageNone, pageOpen, pageCheck, pageNew, pageQueued, pageRunning), menuPersonReport · a71f3f7b menuLineReport, lineRunning · 412d19a3 · 2a7fe47c · strings.ts health.reportsTitle, checkDots, olderTag, repMeta, repDone, repRunning, repStopped, repFailed, repsFilter, footKept, treeSteps, treeReport, repPersonGone, repLineGone, personGone, deviceDecide · app:ee8531f4 · CHANGELOG.cs.md 3.39.0 „Kontrola stromu na jednom místě“ · dirigent:spec/184 -->

<a id="A5.1.11"></a>
### A5.1.11 AI kontrola hned, nebo po aktuálním úkolu

Volba **Zkontrolovat…** začíná bez zaškrtnuté AI kontroly. **Doporučené (n)** zaškrtne doporučené, **Jako minule
(n AI kontrol)** volbu minulé kontroly. Nad tlačítkem stojí, co se stane: „Jen zabudované kontroly: hned a zdarma.
Zpráva se otevře.“, nebo rozsah, počet AI kontrol, odhad a „čerpá předplatné“ („Celý strom · 3 AI kontroly · asi
20–45 min · čerpá předplatné. Nálezy přijdou do této zprávy; po doběhnutí je ukáže tečka u „Kontrola stromu“.“).

S AI kontrolou a výzkumem, který právě pracuje, nabídne volba **Začne**:

| Volba | Co se stane |
|---|---|
| **Hned (vedle běžícího výzkumu)** (výchozí) | otevře se terminál výzkumu a druhý agent začne hned; oba čerpají totéž předplatné |
| **Po aktuálním úkolu** | úkol jde ve frontě výzkumu na začátek: „Začne po aktuálním úkolu (před ní 2 úkoly, asi za 20 min).“ |

- **Hranice:**
  - Výzkum, který nic nedělá, volbu nemá: „Výzkum teď nic nedělá: kontrola začne hned v terminálu výzkumu.“
  - Když už běží nejvíc agentů najednou ([S4.4.12](S4-research-from-the-app.md#S4.4.12)), je **Hned** vypnuté:
    „Teď už běží 2 agenti (nejvíc 2). Kontrola začne po aktuálním úkolu (…).“
  - Velká kontrola na víc sezení u výzkumu, který ji v témže běhu nedokončí: „Velká kontrola: zbytek dokončí výzkum
    po aktuálním úkolu.“ Výzkum 1.44.0 a novější vezme kontrolu vrácenou nedokončenou na časovém limitu znovu v témže
    běhu, nejvýš do jejího odhadu a jednoho sezení navíc.
  - Telefon, tablet, další počítač a starší výzkum volbu nemají; kontrola jde do fronty jako dřív.
  - AI kontrola stejného rozsahu, která už čeká nebo běží, se otevře místo druhé („AI kontrola už běží · otevřít“,
    „AI kontrola už čeká · otevřít“). Dokud běží, jde hned přepočítat jen zabudované kontroly.
  - Po stisku zpráva ukáže „AI kontrola se zakládá…“. Výzkum, který neodpoví včas: „Výzkum neodpověděl včas. Jestli
    AI kontrolu založil, ukáže se tady.“ (ne chyba). Kontrola puštěná hned má v **Nálezy AI** „AI kontrola běží
    v terminálu výzkumu · hotovo 3 z 7 kontrol“.
- **Ovládání:** **Zkontrolovat…** › **AI kontroly** › **Začne**.
- **Platí od:** aplikace 3.39.0 (výzkum 1.44.0: běh vedle běžícího výzkumu a pokračování v témže běhu)

<!-- zdroj: app:d909fd5e, 2b94f7c0 src/research-health-ai.ts healthWhenOffer (choose/idle/after, limit, finishes = health.now), healthWhenDefault (now, kromě limitu), healthStartMark (now → work, after → health-run) · src/ui/tree-health-dialog-ui.ts healthDialogWhenHtml, healthDialogEstimateHtml, healthDialogAfterWait, aiLast, aiRecommended · src/ui/tree-health-findings-ui.ts runInTerminal, aiTimeout · strings.ts health.estBuiltinOnly, estWithAi, estBusy, whenLabel, now, after, nowTwoAgents, nowOpens, afterWait, idleNow, nowLimit, nowBigA, effectQueue, aiBusyOpen, aiWaitOpen, aiCreating, aiTimeout · research 1.44.0 CHANGELOG.cs.md „Kontrola stromu vedle výzkumu v práci“ (research:4bb83f65) -->

<a id="A5.2"></a>
## A5.2 Vazby v rodině

Kontrola hledá vazby, které nemohou platit. Všechny jsou chyby, kromě duplicitního partnerství (k ověření).

| Nález v aplikaci | Kdy |
|---|---|
| **Zjištěn cyklus předků** | osoba je svým vlastním předkem; hlásí se jen první cyklus |
| **Partnerství sama se sebou** / **Duplicitní partnerství** | partner je táž osoba / dvě partnerství téže dvojice |
| **Rodič nemá odkaz na dítě**, **Dítě nemá odkaz na rodiče**, **Neshoda dítěte v partnerství** | vazba je zapsaná jen z jedné strany |
| **Odkaz na neexistující záznam** | rodič, dítě, partner nebo partnerství chybí |
| **Účastník události odkazuje na osobu, která už neexistuje** | kmotr nebo svědek (i svědek sňatku) je smazaná osoba |
| **Více než 2 rodiče** | |
| **Osoba ve více generacích** | počítání generací narazí na rozpor; partner je ve stejné generaci |
| **Partner je také rodič / dítě**, **Sourozenec je také rodič / dítě** | |

- **Platí od:** aplikace 1.0.0; účastník události 1.16.0
- **Od aplikace 3.33.0:** **Ruční pořadí sňatků neodpovídá datům** (k ověření): osoba, jejíž sňatky dostaly pořadí
  ručně a to jde proti jejich datům. Nález je jeden na osobu („Jan Horák: ruční pořadí sňatků neodpovídá datům“).
  Pod ním je první dvojice mimo pořadí („3. Marie Vlková (⚭ 1885) až po 2. Anna Horáková (děti od 1888)“, u dalších
  „… a další 1“; místo roku sňatku rok prvního dítěte nebo „konec 1870“). Tlačítko **Vztahy…** u řádku otevře vztahy osoby, kde se pořadí přesune nebo vrátí podle dat; opravovat tu nic
  není. **Není chyba** platí pro to pořadí ([A5.7](#A5.7)). Ruční pořadí sňatků:
  [A6.1.7](A6-views.md#A6.1.7).

<!-- zdroj: app:35ac39dd, 1590aa10 src/validation.ts checkMarriageOrders (marriageOrderManual, marriageOrderClash, warning, jeden na osobu, marriageOrder jako předmět) · src/marriage-order-text.ts marriageClashText (marriageClashDetail, první dvojice, more) · strings.ts marriageOrder.clashDetail, endFrom, personPage.tree.kidsFrom · src/ui/tree-health-errors-ui.ts marriageOrderRowExtra (openRelationships), qualityMarkWhat (marriageOrderClash) · strings.ts validation.marriageOrderClash, treeManager.openRelationships · ověřeno na app:c10e7295 -->
<!-- zdroj: app:src/validation.ts:142 checkCycles, :200, :223, :255, :293, :346-464 orphaned*, :471 tooManyParents, :554 generationConflict, :621 · strings.ts treeManager.val* -->

<a id="A5.3"></a>
## A5.3 Data a věk

Kontrola hlásí jen to, co jistě neplatí. Neúplné nebo přibližné datum počítá v celém možném rozsahu:
bez měsíce leden až prosinec, „asi“ ± 2 roky, „před“ až 20 let dřív, „po“ až 20 let později, rozsah do svého konce.
Teprve když porušení platí v celém rozsahu, je to nález. Výjimkou jsou mírnější meze k ověření z aplikace 3.27.0
(níže): tam stačí, když mez překročí jeden konec možného věku.

| Nález v aplikaci | Závažnost | Kdy |
|---|---|---|
| **Datum úmrtí je před narozením** | chyba | |
| **Nepravděpodobně dlouhý život** | k ověření | víc než 115 let |
| **Rodič mladší než dítě** | chyba | podle data narození |
| **Rodič velmi mladý / velmi starý při narození** | k ověření | méně než 12 / víc než 80 let; jen data narození |
| **Matka při narození dítěte mladší 16 let** / **… starší 45 let** | k ověření | od aplikace 3.27.0, viz níže |
| **Otec při narození dítěte mladší 18 let** / **… starší 60 let** | k ověření | od aplikace 3.27.0, viz níže |
| **Událost datovaná před narozením** | k ověření | |
| **Událost datovaná po úmrtí** | k ověření | kromě: Pohřeb, Kremace, Exhumace (od aplikace 3.40.0), Závěť, Pozůstalostní řízení |
| **Dítě narozené po smrti matky** | chyba | víc než 1 měsíc po smrti; jen vlastní rodiče |
| **Dítě narozené dlouho po smrti otce** (… **rodiče**, pohlaví neznámé) | k ověření | víc než 10 měsíců |
| **Svatba datovaná před narozením partnera** | chyba | |
| **Svatba datovaná po úmrtí partnera** | k ověření | |
| **Sňatek v dětském věku** | k ověření | méně než 14 let |
| **Sňatek ve věku pod 16 let** | k ověření | od aplikace 3.27.0, viz níže |
| **Zapsaný věk se liší o víc než 2 roky** | k ověření | od aplikace 3.27.0, viz níže |
| **Extrémní věkový rozdíl partnerů** | info (**Stopy**) | 40 let a víc |
| **Narození/úmrtí zadané jako životní událost** | chyba | narození nebo úmrtí v seznamu událostí |
| **Vlastní událost nemá název** / **Událost má neplatné datum** | k ověření | |

- **Hranice:** stejné výjimky po úmrtí má `strom check` výzkumu. Rodič bez typu vztahu se počítá jako vlastní.
- **Od aplikace 3.27.0:** mírnější meze k ověření:
  - **matka** mladší 16 nebo starší 45 let a **otec** mladší 18 nebo starší 60 let při narození dítěte. Jen
    vlastní rodič se známým pohlavím, věk z obou dat narození;
  - **sňatek** ve věku pod 16 let;
  - stačí, když mez překročí jeden konec možného věku (věk „15–16“ je pod 16). Datum s **cca** se počítá jako
    odhad věku; datum s **před** nebo **po** se neporovnává;
  - hlásí se jen přísnější nález: kde už platí **Rodič mladší než dítě**, **Rodič velmi mladý / velmi starý** nebo
    **Sňatek v dětském věku**, mírnější nález není;
  - **zapsaný věk** (u sňatku věk každého z dvojice, u úmrtí, u narození) se porovná s věkem z data narození a data
    události. Nález je, když je mimo možný rozsah o víc než 2 roky. Věk zapsaný slovem nebo s cca, před, po se
    neporovnává, ani když je některé z dat jen odhad;
  - řádek nálezu ukazuje data a věk („* 1850 → * 1866: 15–16“, „⚭ 1872: 30 ≠ 26–27“).
- **Platí od:** aplikace 1.0.0 (věk rodičů); 1.4.0 (události); 1.7.0 (data a úmrtí); dítě po smrti rodiče
  neznámého pohlaví 3.10.0; čtyři výjimky po úmrtí 3.17.0 (dřív jen pohřeb); mírnější meze věku rodičů a sňatku
  a zapsaný věk 3.27.0
- **Od aplikace 3.40.0 (výzkum 1.45.0):**
  - **Exhumace** je typ události ([A2.7](A2-loading-a-family-tree.md#A2.7)). Po úmrtí nálezem není, ani když přišla
    ze souboru jiného programu bez typu. `strom check` výzkumu ji po úmrtí také nehlásí;
  - alternativní záznam narození a úmrtí ([A5.3.1](#A5.3.1)) a sourozenci ([A5.3.2](#A5.3.2)) mají vlastní nálezy.

<!-- zdroj 3.40.0: app:ed9c045b src/types.ts LifeEventType exhumation, src/validation.ts AFTER_DEATH_EVENT_TYPES (+exhumation), app:7fa27502 src/ged-parser.ts bareExhumation (1 EVEN Exhumace bez TYPE), strings.ts events.types.exhumation · research:dd13c277, cf04a686 src/core/labelkind.ts isExhumation, src/core/afterdeath.ts · CHANGELOG.cs.md 3.40.0 „Exhumace“, výzkum 1.45.0 „Exhumace“ · dirigent:spec/196 K5.1 -->
<!-- zdroj: app:src/validation.ts:493 checkAgePlausibility MIN_PARENT_AGE MAX_PARENT_AGE, :863 checkDateConsistency MAX_LIFESPAN_YEARS CHILD_MARRIAGE_YEARS PARTNER_AGE_GAP_YEARS POSTHUMOUS_FATHER_MONTHS AFTER_DEATH_EVENT_TYPES, :120 checkLifeEvents · monthRange, certainlyBefore · research:src/core/afterdeath.ts AFTER_BY_NATURE · strings.ts treeManager.val* · 3.27.0: app:59a8eed0 src/validation.ts MOTHER_MIN_AGE 16, MOTHER_MAX_AGE 45, FATHER_MIN_AGE 18, FATHER_MAX_AGE 60, checkParentAgeLimits (gender female/male, parentRelTypes biological, jen když není parentYoungerThanChild/parentTooYoung/parentTooOld), ageSpan (< > → null; ~ approxAgeBetween), spanText, MARRIAGE_MIN_YEARS 16 (else za childMarriage), checkRecordedAges SLACK_YEARS 2 (Partnership.ages, deathAge, birthAge), src/dates.ts recordedAgeGap, ageRangeBetween · strings.ts treeManager.valMotherTooYoung16, valMotherTooOld45, valFatherTooYoung18, valFatherTooOld60, valMarriageUnder16, valRecordedAgeMismatch, validationWarnings, countWarnings, summaryErrors · spec 073 §7.6 · CHANGELOG.cs.md 3.27.0 -->

<a id="A5.3.1"></a>
### A5.3.1 Alternativní záznam narození nebo úmrtí

Osoba může mít vedle narození nebo úmrtí ještě událost **Narození (alternativní záznam)** či **Úmrtí (alternativní
záznam)**: druhé narození nebo úmrtí ze souboru GEDCOM, nebo obě hodnoty ze sloučení. Když datum alternativního
záznamu nemůže být datem hlavního údaje, je to nález **Alternativní záznam narození s jiným datem** (…
**úmrtí** …), k ověření.

- **Hranice:**
  - data se porovnávají jako dny, které mohou znamenat, stejně volně jako v [A5.3](#A5.3) („asi“ ± 2 roky, „před“
    a „po“ 20 let, rozsah do svého konce). Nález je jen tam, kde se nepřekrývají: „1850“ a „12. 3. 1850“ nález
    nedají, „12. 3. 1850“ a „14. 3. 1850“ ano;
  - bez data hlavního údaje nebo alternativního záznamu nález není. Není ani tam, kde má výzkum k tomu údaji osoby
    otevřený rozpor: ten už rozdíl ukazuje ([R5.6](R5-conflicts.md#R5.6));
  - jeden nález na každý nejdřívější rok alternativních dat; řádek ukazuje obě data („* 1850 / 1852“);
  - alternativní záznam se nehlásí jako **Událost datovaná před narozením** ani **po úmrtí**;
  - popisek alternativního záznamu se pozná v kterémkoli jazyce aplikace.
- **Ve výzkumu:** `strom check` dává totéž varování; za alternativní záznam bere i druhé narození nebo úmrtí ve
  výzkumu.
- **Co s nálezem jde udělat:** opravit údaj, nebo **Není chyba** ([A5.7](#A5.7)). Pohled **Tabulka** označí datum
  narození nebo úmrtí.
- **Ovládání:** **Kontrola stromu** › **Chyby v datech** ([A5.11.1](#A5.11.1)).
- **Platí od:** aplikace 3.40.0 s výzkumem 1.45.0

<!-- zdroj: app:5a9d8a1e src/validation.ts checkAltRecords, altRecordOf, altRecordLabels (gedcomNotes.altBirth/altDeath en/cs/de/pl), dayRange, checkDateConsistency (alt !== 'birth' / 'death'), qualityFinding (rok), src/ui/table-view/table-checks.ts issueTargets (bDate, dDate) · strings.ts treeManager.valAltBirthDiffers, valAltDeathDiffers, gedcomNotes.altBirth, altDeath · research:7d220c3e, 8fa29bc0 src/core/treechecks.ts altRecords (e.kind === kind i altRecordOf), src/core/quality.ts ALT_BIRTH_DIFFERS · test/fixtures/quality/cases.json · dirigent:spec/196 K1.1, K1.3 -->

<a id="A5.3.2"></a>
### A5.3.2 Sourozenci stejného jména a sourozenci narození blízko sebe

Dva nálezy k ověření hledají mezi vlastními sourozenci, co bývá chybou zápisu nebo dvěma zápisy jednoho dítěte.

- **Sourozenci se stejným křestním jménem (starší bez úmrtí před narozením mladšího):** sourozenci se stejným celým
  křestním jménem, z nichž starší nemá úmrtí, nebo zemřel jistě až po narození mladšího. Příklad: Josef Horák *1801
  bez úmrtí a Josef Horák *1809 je nález; Josef *1801 †1802 a Josef *1803 ne.
- **Sourozenci narození méně než 9 měsíců od sebe (stejná matka):** dvě děti téže matky, jejichž data narození jsou
  jistě méně než 9 kalendářních měsíců od sebe. Rozdíl nejvýš 2 dny jsou dvojčata, nález není.
- **Hranice:**
  - sourozenci jsou děti aspoň jednoho společného vlastního rodiče (bez typu vztahu nebo vlastní). Adoptivní,
    nevlastní a pěstounský vztah sourozence nedělá; zástupná osoba není rodičem ani sourozencem;
  - jméno se porovnává bez velikosti písmen a diakritiky. Rok narození se bere jako u možné duplicity
    ([A5.6](#A5.6)): narození, bez něj křest, bez něj úmrtí s věkem. Starší musí být jistě starší; dvojice, která
    může být možnou duplicitou, tento nález nedá. Neslučitelné pohlaví nález nedá. Úmrtí je datum úmrtí, bez něj
    pohřeb nebo kremace s datem;
  - u matky se počítá jen datum narození s měsícem, bez „asi“, „před“, „po“ a bez rozsahu. Samotný rok nebo křest
    nález nedají. Posuzuje se každá dvojice dětí, ne jen sousední;
  - řádek nálezu ukazuje roky narození („* 1801 / * 1809“; z křtu „~“, z úmrtí „†“ s věkem) nebo data narození
    obou.
- **Ve výzkumu:** `strom check` dává obě varování; za vlastní dítě bere i dítě s neurčeným vztahem k rodiči.
- **Co s nálezem jde udělat:** opravit údaj, sloučit osoby ([A5.6.3](#A5.6.3)), nebo **Není chyba** ([A5.7](#A5.7)).
  Pohled **Tabulka** označí jména, nebo data narození obou.
- **Ovládání:** **Kontrola stromu** › **Chyby v datech** ([A5.11.1](#A5.11.1)).
- **Platí od:** aplikace 3.40.0 s výzkumem 1.45.0

<!-- zdroj: app:5a9d8a1e src/validation.ts ownChildrenByParent (rel bez typu nebo biological, bez zástupných), checkSameNameSiblings, sameNameSiblingPair (givenNameKey, gendersCompatible, birthYears, STAND_IN_YEARS_SLACK, deathRecord, bornDate, certainlyBefore), checkSiblingsTooClose (gender female, month, bez qualifier/end/period, SIBLING_MIN_MONTHS 9, TWIN_DAYS 2, addMonths, každá dvojice), src/ui/table-view/table-checks.ts issueTargets (name, bDate) · strings.ts treeManager.valSameNameSibling, valSiblingsTooClose · research:8fa29bc0 src/core/treechecks.ts sameNameSiblings, siblingsTooClose (relationTo birth|unknown) · dirigent:spec/196 K2.1, K2.2, K3.1; prace/1219-vyzkum-196-u3 Výsledek „Rozdíly proti aplikaci“ -->

<a id="A5.4"></a>
## A5.4 Prameny, přílohy a sloučení při importu

| Nález v aplikaci | Závažnost | Kdy |
|---|---|---|
| **Citace odkazuje na neexistující pramen** | k ověření | citace u osoby, události, partnerství nebo přílohy |
| **Příloha nemá použitelná data** | k ověření | data nejsou obrázek ani PDF (příloha jen s originálem se nehlásí) |
| **Fotka není podporovaný obrázek** | k ověření | jiný formát než JPEG, PNG, WebP, GIF |
| Nejspíš dvě osoby sloučené do jedné při importu souboru GEDCOM (Strom 3.8.1 a starší) … | chyba | viz níže |

Starší verze mohly při importu dát dvěma osobám stejné ID. Kontrola to hlásí při jasném znaku (víc než 2 rodiče,
osoba sama svým rodičem, dítětem nebo partnerem), nebo když je dítě narozené dřív než 12 let po rodiči a k tomu
rodiče nebo partner stejného pohlaví. Rodiče stejného pohlaví sami nález nedají. Řešení je v textu nálezu:
původní soubor importovat znovu jako nový strom.

- **Platí od:** aplikace 1.7.0 (prameny a přílohy); 3.0.0 (fotky); 3.9.0 (sloučení při importu)
- **Od aplikace 3.33.0:** kontrola po importu a po sloučení je zpráva **Kontrola stromu** (dřív otázka „Kontrola
  dat“):
  - soubor jiného programu s kartou **Co teď**: na kartě řádek **Kontrola stromu** („Našla 3 věci k prohlédnutí.
    Nic se samo neopravuje.“ nebo „Kontrola stromu nenašla v importu nic k ověření.“) s **Otevřít zprávu**
    ([S6.4](S6-tree-from-another-program.md#S6.4));
  - jiný import: zpráva **Co přibylo importem** se otevře rovnou na **Chyby v datech**. Když kontrola nic nenajde,
    ukáže se jen oznámení „Kontrola stromu nenašla v importu nic k ověření.“ s **Zpráva ›** (8 s). Po zavření
    zprávy se aplikace případně zeptá na rozdělení na rodiny;
  - zpráva po importu projde osoby, které soubor přinesl (podle záznamu importu). Soubor bez záznamu importu
    (třeba JSON) nebo import, jehož osoby už ve stromu nejsou, projde celý strom. Výzkumu se neposílá;
  - sloučení: **Zkontrolovat strom** v posledním kroku průvodce a v historii sloučení otevře zprávu **Co přibylo
    sloučením** s přidanými a spojenými osobami a **‹ Zpět ke sloučení** ([A8.11](A8-merging-trees.md#A8.11)).

<!-- zdroj: app:src/validation.ts:982 checkSourceIntegrity, checkPhotoData, :1199 checkImportMerges · strings.ts treeManager.valCitationMissingSource, valAttachmentNoData, valPhotoUnsafeData, valImportMerge · 3.33.0: app:988b0f86 src/ui/import-export.ts afterImport (offerImportNextCard, path merge, openTreeHealthReport section errors, quietWhenClean, scope import bez personIds, offerPostImportSplit) · src/ui/tree-health-ui.ts quietWhenClean → importClean 8000 ms, action report · src/ui/import-next-ui.ts řádek check (checkFound, checkClean, openReport) · src/research-health.ts healthBuiltinScopeParam (import → null) · app:44031fb6 src/tree-health.ts healthScopePeople (scope.importId → Person.importId bez zástupných, bez osob null = celý strom; personIds sloučení), src/ui/tree-health-ui.ts · src/merge/ui.ts:1786, src/ui/merge-history-ui.ts:173 scope import merge personIds added + joined, backToMerge · strings.ts health.scopeImport, scopeMerge, importClean, openReport, treeManager.postImportCheckTitle, importNext.checkFound, checkClean · commit ea094193 -->

<a id="A5.5"></a>
## A5.5 Stopy: kmotři a zápisy míst

**Stopy** nejsou chyby. Ukazují, kde může být příbuzenství nebo nejednotný zápis.

- **Kmotr, který se opakuje — bývá to příbuzný:** tentýž kmotr nebo svědek je u událostí aspoň 2 osob, které spolu
  nejsou příbuzné, a ty osoby patří aspoň do 2 sourozeneckých skupin. Řádek ukazuje, u kolika událostí a osob.
  Příklad: Marie Vlková je kmotrou dětí Horákových i dětí jejich sousedů.
- **Jedno místo zapsané víckrát jinak:** zápisy, které se liší jen velikostí písmen, diakritikou nebo tečkou či
  čárkou, např. „Brno“ a „brno.“. Řádek ukazuje každý zápis s počtem; oprava je v [A5.1.1](#A5.1.1).
- **Hranice:** příbuzní jsou osoby nejvýš 3 kroky přes rodiče, děti a partnery. Počítají se účastníci událostí
  osoby, svědci sňatku a účastníci společných událostí páru. Ve **Stopy** je i věkový rozdíl partnerů ([A5.3](#A5.3)).
- **Platí od:** aplikace 1.10.0 (místa); 1.16.0 (kmotři); sourozenecké skupiny a úřední osoby 3.17.0
- **Od aplikace 3.28.0:** ve **Stopy** jsou ještě:
  - stejná událost zapsaná zvlášť u více osob, s **Spojit do jedné události** nebo **Projít po jedné**
    ([A10.4](A10-shared-events.md#A10.4));
  - kmotři a svědci zapsaní jménem, kterým odpovídá osoba stromu, s **Projít po jednom**
    ([A10.5.2](A10-shared-events.md#A10.5.2)).

<!-- zdroj: app:src/godparents.ts:42 RECURRING_THRESHOLD, :188 recurringParticipants, :270 siblingGroupCount, :300 godparentLeads · src/validation.ts:1034 checkPlaceSpellings, checkRecurringGodparents · strings.ts treeManager.valRecurringGodparent, valRecurringGodparentDetail, valPlaceSpelling, leadsSkipped -->

<a id="A5.5.1"></a>
### A5.5.1 Jak se pozná tentýž kmotr

- Osoba propojená se stromem se pozná podle záznamu. Jen zapsané jméno se porovnává jako text, řádek pak má „shoda
  podle jména“.
- Ze zápisu se bere jméno do první čárky, malého písmene nebo číslice. Tituly a oslovení (kmotr, pan, Mgr. …) se
  vynechají, částice (von, de …) zůstanou, text v závorce je poznámka. Porovnává se bez diakritiky a velikosti písmen.
- Jméno musí mít aspoň 2 slova. Samotné křestní jméno se nikdy neshoduje.
- Nehlásí se ten, kdo je u události z úřadu: oddávající, porodní bába a duchovní (farář, kaplan, Pfarrer, parochus …).
  Duchovní zapsaný jako kmotr se hlásí.

<!-- zdroj: app:src/godparents.ts:48 NAME_PARTICLES, :54 NAME_PREFIXES, :80 participantName, :117 CLERGY_WORDS, :121 MIDWIFE_WORDS, :134 attendsByOffice · strings.ts treeManager.valRecurringGodparentByName -->

<a id="A5.5.2"></a>
### A5.5.2 Rodné příjmení po manželovi

Žena, jejíž rodné příjmení je stejné jako příjmení manžela, a která nemá ve stromu otce, dostane stopu **Rodné
příjmení může být příjmení po manželovi (otec není ve stromu)**. Je to vodítko, ne chyba: příjmení po sňatku mohlo
být zapsané jako rodné, a otec, podle kterého by se ověřilo, chybí.

- **Hranice:**
  - příjmení je stejné, nebo je ženským tvarem manželova podle pravidel tvarů stromu (Horák → Horáková)
    ([A4.5](A4-surnames-and-families.md#A4.5)). Porovnává se bez velikosti písmen a diakritiky;
  - svazek je nebo byl manželstvím (i rozvedeným); partneři bez sňatku stopu nedají;
  - otec je vlastní rodič, který je muž; zástupná osoba otcem není;
  - jedna stopa na každého takového manžela; řádek ukazuje obě příjmení („Horáková ~ Horák“);
  - stopa je ve **Stopy** (úroveň info): nepočítá se mezi chyby ani nálezy k ověření a nedává doporučený krok.
- **Ve výzkumu:** `strom check` ji ukáže zvlášť jako tip, nikdy jako varování. Ženské tvary výzkum bere podle svých
  pravidel tvarů jmen, ne podle pravidel stromu.
- **Co s nálezem jde udělat:** doplnit rodné příjmení ([A4.6](A4-surnames-and-families.md#A4.6)) nebo otce, nebo
  **Není chyba** ([A5.7](#A5.7)). Pohled **Tabulka** označí jméno a rodné příjmení.
- **Ovládání:** **Kontrola stromu** › **Chyby v datech** › **Stopy**.
- **Platí od:** aplikace 3.40.0 s výzkumem 1.45.0

<!-- zdroj: app:5a9d8a1e src/validation.ts checkSurnameAsHusband (married|divorced, female + male, surnameKey NFC, feminineFormIn, hasFather: rel bez typu nebo biological, male, ne isPlaceholder; 'info'; jen bez opts.summary), src/surnames.ts surnameKey, src/ui/table-view/table-checks.ts issueTargets (name, birthSurname) · strings.ts treeManager.valSurnameAsHusband · research:8fa29bc0 src/core/treechecks.ts surnameAsHusband (surnameForms, foldText; partners/separated ne), src/core/check.ts (info, tip zvlášť) · CHANGELOG výzkum 1.45.0 „Kontroly jako v aplikaci Strom“ · dirigent:spec/196 K4.1, rozhodnutí 19. 12.; prace/1219-vyzkum-196-u3 „Rozdíly proti aplikaci“ -->

<a id="A5.6"></a>
## A5.6 Možná duplicitní osoba

Dvě osoby jsou možná táž, když mají stejné příjmení a stejné křestní jméno a narodily se ve stejných letech.
Porovnává se bez velikosti písmen a diakritiky. Nález je ve **Stopy** ve skupině **Možná duplicitní osoba**.

- **Hranice:**
  - Rok narození: datum narození; bez něj křest (rok křtu nebo rok před ním); bez něj úmrtí nebo pohřeb
    s věkem při úmrtí. Jsou-li oba roky z narození, musí se překrývat. Jinak smějí být od sebe 2 roky.
  - Chybí-li křestní jméno u jedné osoby, stačí příjmení a roky.
  - Osoby bez data se párují jen při úplně stejném jménu. Osoba s datem se s osobou bez data nepáruje.
  - Nehlásí se: zástupné a nepojmenované osoby, neslučitelné pohlaví, rodič a dítě, a dvojice, kde jedna osoba
    jistě zemřela před narozením (nebo křtem) druhé.
- **Ovládání:** **Jsou to dvě osoby** ([A5.7](#A5.7)); u verdiktu výzkumu **Sloučit…** ([A5.6.1](#A5.6.1)).
- **Platí od:** aplikace 1.9.9; roky z křtu a úmrtí 3.17.0
- Sloučení dvou osob jednoho stromu je jiná věc než sloučení dvou stromů nebo import rodokmenu do stromu
  ([A8](A8-merging-trees.md)): to vede průvodce a jde odvolat ([A8.12](A8-merging-trees.md#A8.12)).
- **Od aplikace 3.38.0:** v okně **Sloučit osoby** se dřívější **Náhled** jmenuje **Porovnat okolí**: ukáže vedle
  sebe okolí obou osob ve stromu. Rozdílná data v okně stojí jako datum („10. 8. 1851“, „kolem 1850“), ne
  v uloženém tvaru. Co okno předvybere a co sloučení přenese: [A5.6.3](#A5.6.3).

<!-- zdroj 3.38.0: app:f012451c index.html person-merge-compare-btn, src/ui/merge-ui.ts previewPersonMerge (TreeCompare.showComparison), shownConflictValue (formatFlexDate) · strings.ts personMerge.compareSurroundings · dirigent:prace/1210-app-ux-opravy O5 -->
<!-- zdroj: app:src/validation.ts:1084 birthYears, :1127 checkPossibleDuplicates STAND_IN_YEARS_SLACK · strings.ts treeManager.valGroupPossibleDuplicate, twoPeople · odkaz na A8: spec 134 (dokumentace „A5.6 odkaz“) -->

<a id="A5.6.1"></a>
### A5.6.1 Verdikt výzkumu

U stromu z výzkumu se aplikace při otevření kontroly zeptá výzkumu na všechny dvojice. Kontrola na odpověď nečeká.
Výzkum posoudí jen osoby, které mají jeho číslo (P…). Rozhoduje první pravidlo, které platí:

| Pořadí | Výzkum zjistil | Verdikt v aplikaci |
|---|---|---|
| 1 | osobu nezná | žádný |
| 2 | osoby už sloučil | **Ve výzkumu sloučeno** |
| 3–9 | dvě osoby označené člověkem; jiné pohlaví; rodič a dítě; narození nebo křest víc než 3 roky od sebe; jeden zemřel dřív, než se druhý narodil; sourozenci (druhé dítě dostalo jméno zemřelého); jiní rodiče | **Dvě osoby** |
| 10 | jména se ve výzkumu liší | **Nejisté** |
| 11–12 | stejní rodiče a známé roky; tentýž zápis v prameni u obou | **Pravděpodobně táž osoba** |
| 13–14 | blízké roky a nic dalšího; u jedné osoby žádné datum | **Nejisté** |

- **Hranice:**
  - Dvojice s verdiktem **Pravděpodobně táž osoba** a **Ve výzkumu sloučeno** jdou nahoru, pak **Nejisté**, pak bez
    verdiktu.
  - Dvojice **Dvě osoby** jdou stranou do řádku **Výzkum je rozlišil: n** a nepočítají se.
  - Verdikt, který přijde do otevřené skupiny, jen přidá štítek. Přeřadí se až při dalším otevření.
  - Pod skupinou je **Výzkum posuzuje…** nebo **Posouzeno výzkumem**. Neběží-li výzkum, který posuzoval při
    posledním spojení: značka **Výzkum vypnutý · Zapnout** s „Posouzení dvojic výzkumem doplní výzkum, až poběží.“
    (od aplikace 3.37.0, [S1.11](S1-connecting-app-and-research.md#S1.11)). Výzkum, který posuzovat neumí, se nezmiňuje.
- **Ovládání:** u verdiktu **Sloučit…** (sloučení osob) nebo **Načíst novou verzi** · terminál:
  `strom person compare P… P…`, pro mnoho dvojic `--pairs-from`. Spojení s výzkumem:
  [S1](S1-connecting-app-and-research.md).
- **Platí od:** aplikace 3.17.0 (výzkum 1.22.0)

<!-- zdroj: app:src/duplicate-verdicts.ts:18 MAX_JUDGE_PAIRS, :54 issueResearchPair, :142 verdictRank, :154 verdictsMode, :192 verdictReasonText · src/quality-bridge.ts:172 postDuplicates · strings.ts treeManager.verdict*, reason* · research:src/core/duplicates.ts judge YEARS_CLOSE · src/core/live.ts:168-192 · src/commands/quality.ts person compare -->

<a id="A5.6.2"></a>
### A5.6.2 Upozornění při zadávání osoby

Při zadávání nové osoby ukáže aplikace nejvýš 3 podobné osoby („Podobné osoby už existují:“). Porovnává jinak než
[A5.6](#A5.6): skórem podobnosti jako při slučování, nikdy s neslučitelným pohlavím.
- **Ovládání:** **Přejít na osobu**, **Použít existující** · vypnutí **Nastavení → Upozornění → Našeptávání
  duplicit**.
- **Platí od:** aplikace 1.4.0
- **Od aplikace 3.38.0:** u **Přidat dítě** řekne upozornění i to, že podobná osoba už je dítětem osoby: „{jméno
  (*rok)} už je dítětem této dvojice.“, nebo „… už je dítětem osoby {rodič}.“ ([A9.11](A9-using-the-app.md#A9.11)).
- **Od aplikace 3.38.0:**
  - každá podobná osoba má i **Je to tatáž osoba – nepřidávat**: v dialogu **Přidat …** za **Použít existující**,
    v editoru nové osoby před **Přejít na osobu**. Zavře formulář bez uložení a bez dotazu na neuložené změny;
    strom ukáže existující osobu na středu a zvýrazní ji;
  - nová osoba uložená, i když upozornění ukazovalo podobnou osobu, dostane v oznámení s **Vrátit** i **Sloučit
    s Jan Horák…** (první osoba upozornění). Otevře **Sloučit osoby** s oběma osobami; kterou ponechat, předvybere
    okno ([A5.6.3](#A5.6.3)). Platí pro editor nové osoby a dialog **Přidat …**; po **Přidat a další dítě**
    a **Přidat a dalšího sourozence** (dialog zůstává otevřený) se nenabízí.

<!-- zdroj 3.38.0: app:445ac752 src/ui/duplicate-suggest.ts renderDuplicateSuggest (buttons: person notAdd + main, relation main + notAdd; shownCandidate = results[0]), notAddSuggestedPerson (forceCloseModal / closeRelationModal, setFocus, centerOnPerson, highlightPerson), offerDuplicateMerge (addUndoToastAction), src/ui/misc.ts addUndoToastAction, src/ui/person-modal.ts (createdFirstId), src/ui/relation-modal.ts (keepOpen return před offerDuplicateMerge; jen batchOpen = nová osoba) · strings.ts duplicates.notAdd, duplicates.mergeWith · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-178-p1 -->
<!-- zdroj 3.38.0: app:471774be src/ui/duplicate-suggest.ts alreadyChildNotes (druhý rodič z rel-other-parent-select) · strings.ts duplicates.alreadyChildOfCouple, alreadyChildOf · dirigent:prace/1210-app-ux-opravy Z12 -->
<!-- zdroj: app:src/ui/duplicate-suggest.ts:22 MAX_SUGGESTIONS, :75 runDuplicateCheck · findSimilarPersons SIMILAR_PERSON_THRESHOLD · strings.ts duplicateSuggest.settingLabel, useExisting -->

<a id="A5.6.3"></a>
### A5.6.3 Sloučit osoby

Okno **Sloučit osoby** spojí dvě osoby jednoho stromu do jedné. Předvybere, kterou osobu ponechat a který údaj ve
sporu platí; člověk to může změnit. Údaj, který má jen jedna osoba, se neztratí.

- **Kterou ponechat:** v **Ponechat** stojí osoba s víc údaji a vazbami (vyplněné údaje, příběh, tvary jména,
  e-maily, rodiče, partneři, děti, události, citované prameny, fotky a dokumenty); při shodě osoba, ze které se okno
  otevřelo. Když okno ponechá tu druhou, stojí pod **Ponechat** „víc údajů a vazeb · otevřeno z Jan Horak“. **Prohodit**
  (⇄) ponechá druhou osobu a předvolby sporů spočítá znovu. Jiná osoba vybraná v **Sloučit s** předvolby nastaví
  znovu: ponechá se osoba s víc údaji, při shodě ta v **Ponechat**.
- **Bez druhé osoby:** okno otevřené jen pro jednu osobu předvyplní v **Sloučit s** nejpodobnější osobu stromu
  s poznámkou „nejpodobnější osoba – jde vybrat jinou“. Nenabídne zástupnou osobu, rodiče ani děti osoby; bez
  dost podobné osoby zůstane pole prázdné.
- **Co se stane:** věta okna, např. „Jan Horak se sloučí do Jan Horák. Vazby, prameny a fotky se přenesou.“
- **Spory:** jen křestní jméno, příjmení, datum a místo narození a datum a místo úmrtí, když je mají obě osoby
  a liší se. U každého **Ponechat** nebo **Použít z druhé**; předvybraná volba nese důvod. Rozhoduje první, co
  platí:
  1. jméno, údaje narození a úmrtí: údaj jedné osoby je potvrzený (ručně, výzkumem, nebo stav prokázáno či
     pravděpodobné) nebo má citovaný pramen a údaj druhé nic z toho: ten údaj, „potvrzeno“ nebo „má pramen“;
  2. data: přesnější datum (den, pak měsíc, pak rok, pak odhad nebo rozmezí): „přesnější“;
  3. jméno a příjmení: osoby s víc údaji: „víc údajů“;
  4. jinak **Ponechat** bez důvodu.
- **Tvar, který se nepřevezme:** pod sporem o jméno stojí např. „Jan Horak se uloží jako další tvar jména.“ Tvar
  jde do jiných tvarů jména celý (nepřevzaté příjmení s výsledným křestním jménem a naopak) jako **Jiný zápis**
  ([A4.7.1](A4-surnames-and-families.md#A4.7.1)); neuloží se, když ho osoba už má nebo se rovná výslednému jménu.
- **Mezery se doplní:** prázdný údaj ponechané osoby převezme hodnotu druhé: křestní jméno (i místo „?“), příjmení,
  pohlaví místo neznámého, datum, místo, adresa a věk narození a úmrtí, příčina úmrtí, tituly, otázka, zemřel(a),
  číslo výzkumu (REFN) s typem, příběh (nespojuje se), portrét s výřezem a datem, stav údaje s převzatou hodnotou
  i ruční potvrzení takového údaje, tvar data ze souboru GEDCOM. Spojí se e-maily, jiné tvary jména s druhem, další
  rodiče a značky jiného programu, každé jednou. Na tom, kterou osobu okno ponechá, to nezáleží.
- **Ovládání:** aplikace: menu osoby › **Další** › **Sloučit s…**; editor osoby **Sloučit s…**; u verdiktu výzkumu
  **Sloučit…** ([A5.6.1](#A5.6.1)); po uložení nové osoby **Sloučit s Jan Horák…** ([A5.6.2](#A5.6.2)). V okně
  **Ponechat**, **Sloučit s**, ⇄ **Prohodit**, **Porovnat okolí** ([A5.6](#A5.6)), **Sloučit osoby**.
- **Platí od:** aplikace 3.38.0

<!-- zdroj 3.38.0: app:445ac752 src/person-merge-defaults.ts personRichness, defaultKeep, backing (factConfirmation, researchConfirmation, STRONG_STATUS proven/probable → confirmed; factIsCited → source), datePrecision, defaultConflictChoice, namesNotTaken, src/ui/merge-ui.ts showPersonMergeDialog (bestDuplicateOf), setPersonMergePair, swapPersonMerge, updatePersonMergeHints, updatePersonMergeVariantNotes, updatePersonMergePreview (personMerge.into, why jen u předvybrané volby), detectFieldConflicts, src/merge/matching.ts bestDuplicateOf (SIMILAR_PERSON_THRESHOLD, bez zástupných, rodičů a dětí) · app:35b79ab8 src/person-merge-fill.ts fillMergeGaps (TEXT_GAPS, STATUS_OF, gedcomDates, isDeceased, refn, emails, addNameForms, story, photo, alsoChildOf, gedcomExtra, potvrzení) · src/ui/context-menu.ts, person-modal.ts btn-merge, duplicate-verdicts-ui.ts, duplicate-suggest.ts offerDuplicateMerge · strings.ts personMerge.* · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-178-p1, 1210-app-178-p2, 1211-app-178-p3 -->

<a id="A5.7"></a>
## A5.7 Není chyba

Nález, který chybou není, se označí. Pak se už nehlásí, ani když se strom zkontroluje znovu.
Značka je změna stromu: má krok zpět a zápis v historii změn. U možné duplicity se tlačítko jmenuje **Jsou to dvě
osoby**.

- **Hranice:**
  - Tentýž nález pozná aplikace podle druhu, osob a předmětu. Předmět je rok u události či svatby po úmrtí,
    jméno u kmotra a nejčastější zápis u místa. Změní-li se něco z toho, nález se ukáže znovu.
  - U stromu z výzkumu se značka pošle výzkumu, když mají všechny osoby nálezu číslo výzkumu (nejvýš 20 osob).
    Soubor GEDCOM z výzkumu značky nenese; při načtení nové verze se převezmou ze staré verze stromu.
  - Výzkum značky u události a svatby po úmrtí respektuje: `strom check` je nehlásí a agent je nevyšetřuje.
  - Stav značky: **Odesláno výzkumu**, **Čeká na výzkum** (výzkum neběží, pošle se při dalším spojení),
    **Jen v aplikaci** (výzkum ji nevzal nebo osoby nemají číslo; znovu se neposílá), **Označeno ve výzkumu**.
  - Značka u místa nemá osoby, proto se výzkumu neposílá. Při oddělení části stromu zůstanou jen značky,
    jejichž osoby všechny zůstanou.
  - Značku zapsanou ve výzkumu zná aplikace jen u otevřeného stromu z výzkumu, když výzkum běží.
  - **Od aplikace 3.27.0:** předmět u **Sňatek ve věku pod 16 let** je rok sňatku, u **Zapsaný věk se liší o víc
    než 2 roky** údaj (narození, sňatek, úmrtí) a u sňatku jeho rok. Označený nález ukazuje pohled Tabulka jako
    **neobvyklé** a odtud jde označit i vrátit ([A6.7.5](A6-views.md#A6.7.5)).
  - **Od aplikace 3.33.0:** značka u domu (**Čísla domu se překrývají v čase**, **Dům s historií bez polohy**,
    [A5.10](#A5.10)) drží číslo domu, ne osoby, a v seznamu ukazuje dům tak, jak je zapsaný teď. Výzkumu se
    neposílá. Značka u **Ruční pořadí sňatků neodpovídá datům** platí pro to pořadí sňatků; jiné ruční pořadí
    nález ukáže znovu.
  - **Od aplikace 3.37.0 (výzkum 1.42.0):** značka u domu jde výzkumu podle čísla domu, bez osob. Značky domu,
    které dřív zůstaly **Jen v aplikaci**, se pošlou znovu. Zařízení, které strom otevře z výzkumu, má značky osob
    i domů jako počítač ([S5.18](S5-phone.md#S5.18)). Export **Ke sdílení s ostatními**
    s režimem **Plná data** a celým stromem nese značky a soubor načtený zpět do Stromu je vrátí
    ([S6.6](S6-tree-from-another-program.md#S6.6)); soubor z výzkumu je dál nenese.
  - **Od aplikace 3.40.0 (výzkum 1.45.0):** předmět u alternativního záznamu narození nebo úmrtí
    ([A5.3.1](#A5.3.1)) je nejdřívější rok jeho data; u sourozenců ([A5.3.2](#A5.3.2)) a rodného příjmení po
    manželovi ([A5.5.2](#A5.5.2)) jen osoby. Výzkum tyto značky respektuje stejně: `strom check` je nehlásí.
- **Ovládání:** v řádku nálezu **Není chyba** / **Jsou to dvě osoby**, 6 s nabídka **Vrátit**. Seznam
  **Označeno jako není chyba: n** pod nálezy (od aplikace 3.33.0 na konci **Chyby v datech** ve zprávě
  [A5.1](#A5.1)), u každé značky datum nebo **Označeno ve výzkumu**, tlačítko **Vrátit**
  · terminál: `strom quality list`, `strom quality dismiss possibleDuplicate P… P…`,
  `strom quality dismiss eventAfterDeath P… --subject 1861`, `strom quality dismiss sameNameSibling P… P…` (od
  výzkumu 1.45.0), `strom quality undo …`. Značku zapisuje jen člověk, nikdy
  agent.
- **Platí od:** aplikace 3.17.0 (výzkum 1.22.0)

<!-- zdroj: app:c34a8e7a src/quality-dismiss.ts QUALITY_HOUSE_FEATURE quality.house (persons [], subject = id domu), qualityReleaseHouseMarks · src/ged-lists.ts _STROM_NOTERR (noErrMarks, jen soubor) · src/ui/import-export.ts wholeFile · research:9e415881, 1d553cdc src/core/live.ts quality.house, src/core/apprecords.ts (_STROM_NOTERR projde, značky jen /quality) · dirigent:prace/1207-app-168-u4 (e2e e4562735: značka domu houseNoLocation až do dat zařízení) · spec/168 O1 -->
<!-- zdroj: app:src/validation.ts:1415 qualityFinding (3.27.0: marriageUnder16 rok, recordedAgeMismatch field + rok) · src/ui/table-view/table-bubble.ts · src/quality-dismiss.ts:47 sanitizeQualityDismissed, :152 dismissalFor, :186 dismissBody, mergeResearchMarks, carryOverTreeDecisions, dismissalsWithin · src/quality-bridge.ts:74 dismissReply · src/ui/quality-ui.ts:155 flushQuality, :257 readQualityMarks · src/data.ts:1674 dismissQualityFinding · src/ui/tree-stats.ts:104 DISMISS_TOAST_MS (3.33.0: app:988b0f86 src/ui/tree-health-errors-ui.ts DISMISS_TOAST_MS, qualityDismissedHtml) · 3.33.0: app:63230199 src/ui/tree-health-errors-ui.ts qualityMarkWhat (houseNumbersOverlap, houseNoLocation: id domu · čísla, houseTitle), app:35ac39dd qualityMarkWhat (marriageOrderClash: pořadí jako klíč) · strings.ts treeManager.notAnError, twoPeople, dismissedRow, sentToResearch, waitingForResearch, appOnly, markedInResearch · research:src/commands/quality.ts PERSON · src/core/afterdeath.ts -->
<!-- zdroj 3.40.0: app:5a9d8a1e src/validation.ts qualityFinding (altBirthDiffers/altDeathDiffers: rok), src/ui/tree-health-errors-ui.ts qualityMarkWhat (dated) · research:8fa29bc0 src/commands/quality.ts (altBirthDiffers / altDeathDiffers --subject, sameNameSibling, siblingsTooClose, surnameAsHusband), src/core/quality.ts · dirigent:spec/196 „Všechny nové nálezy jde označit“ -->

<a id="A5.8"></a>
## A5.8 Přehled stromu → Kvalita dat

Oddíl shrnuje kontrolu a úplnost stromu. Počítá stejně jako **Chyby v datech** ([A5.1](#A5.1)), bez označených
nálezů a bez dvojic, které výzkum rozlišil.

| Blok | Co ukazuje |
|---|---|
| **Kontrola stromu** | „Naposledy 12. 3. · celý strom · 3 doporučené kroky“ (od aplikace 3.39.0 zpráva, kterou otevře **Akce › Kontrola stromu**, s rozsahem) nebo „Zatím žádná zpráva“; **Zprávy ›**, **Zkontrolovat strom…** ([A5.1.2](#A5.1.2)); jen strom s osobami. Stav AI kontroly výzkumu: „AI kontrola čeká ve frontě“, „Běží AI kontrola · 3 z 7“ s pruhem, „AI kontrola hotová · 2 nové nálezy“ s tečkou, nebo „2 nálezy AI čekají na rozhodnutí“ ([A5.1.7](#A5.1.7)) |
| **Chyby v datech** (do aplikace 3.38.0 **Konzistence**) | od aplikace 3.39.0 jen počty („2 chyby, 7 k ověření · 11 stop“, jinak „bez chyb“), **Ukázat ve zprávě ›** a „11 stop ›“. Do aplikace 3.38.0 souhrn, 5 nejzávažnějších chyb a nálezů k ověření, „a dalších n…“, u nálezu domu „Dům: Lhota čp. 12“ ([A5.10](#A5.10), [S10.11](S10-houses.md#S10.11)) |
| **Úplnost dat** | podíl osob s **Datum narození**, **Datum úmrtí (u zemřelých)**, **Místo narození**, **Fotografie**; pod 50 % zvýrazněno; „Obsah stromu:“ (fotky, události, prameny, přílohy) |
| **Jistota údajů z výzkumu**, **Kde chybí doklady** | doložení, viz [R3.8](R3-verification-and-citation.md#R3.8) a [A3](A3-evidence-in-the-app.md) |
| **Struktura** | počet svazků; nespojené části, nebo „Všechny osoby jsou propojeny do jedné rodiny.“ |
| **Rychlé akce** | **Vyčistit osiřelá místa (n)**, **Rozdělit na rodiny**; do aplikace 3.38.0 i **Chyby v datech ›** |

- **Hranice:**
  - Nad 10 MB fotek a příloh přibude upozornění („Média mají přes 10 MB. Soubor stromu se pomaleji ukládá a sdílí.“). Osiřelé místo je místo, na které nic neodkazuje.
  - Nespojená část nemá cestu k hlavní rodině; jde ji oddělit (**Oddělit nespojené části**).
  - Karta v **Na co se zaměřit** ukazuje počet chyb a nejčastější druh. Má tlačítko **Opravit** (otevřený strom)
    nebo **Chyby v datech ›**; obě otevřou zprávu na **Chyby v datech**.
  - **Zkontrolovat strom…** jde jen v otevřeném stromu. **Zpráva ›** je, až když strom má zprávu celého stromu.
  - **Od aplikace 3.33.0:** blok **Kontrola stromu**; **Chyby v datech ›** a řádek „n stop ›“ otevřou zprávu
    (dřív **Detaily validace** a dialog **Validace stromu**).
  - **Od aplikace 3.33.0:** stav AI kontroly ukáže blok jen v otevřeném stromu, když běží výzkum téhož stromu.
    Jde o poslední AI kontrolu výzkumu; nerozhodnuté nálezy počítá, až skončí.
  - **Od aplikace 3.39.0:** **Ukázat ve zprávě ›** a „n stop ›“ nevytvoří novou zprávu: přepočítají zabudované
    kontroly poslední zprávy celého stromu na místě (stejná zpráva a datum, „zabudované přepočítány 14:05“) a její
    nálezy AI nechají. Novou zprávu vytvoří, jen když strom žádnou zprávu celého stromu nemá. Stejně karta v **Na co
    se zaměřit** a odkaz z pohledu Tabulka. Zpráva má **Přehled stromu ›** zpátky.
- **Ovládání:** **Přehled stromu → Kvalita dat**; v nabídce stromu do aplikace 3.38.0 i přímo **Kvalita dat**, od
  aplikace 3.39.0 na jejím místě **Kontrola stromu** ([A5.1.10](#A5.1.10)).
  Akce, které mění data, jdou jen v otevřeném stromu.
- **Platí od:** aplikace 3.13.0; stopy a značky 3.17.0; „k ověření“ místo „varování“ 3.27.0; blok **Kontrola stromu**
  3.33.0; blok **Chyby v datech** jen s počty a **Ukázat ve zprávě ›** 3.39.0

<!-- zdroj: app:src/ui/tree-overview.ts:101 TOP_ISSUES, :108 LOW_SHARE, :1882 treeOverviewQualityHtml, :925 selectFocusCards · src/ui/tree-actions.ts:191 overview-quality · strings.ts treeOverview.consistencyTitle, completenessTitle, field*, contentLabel, mediaWarning, structureTitle, allConnected, quickActions, actValidation, actCleanPlaces, actSplitFamilies, cardValidation · 3.33.0: app:988b0f86 src/ui/tree-overview.ts blok check (q.persons === 0 → bez bloku, last = healthReports scope tree, lastRun, stepsCount, notRun, report, checkTree jen st.active, disabledHint), akce health, health-report, validation, validation-leads · strings.ts health.title, lastRun, notRun, report, checkTree, treeOverview.actValidation „Chyby v datech ›“ · app:33725830 src/ui/tree-overview.ts aiRun (st.active, liveSession health.last, !ended, treeId), rowQueued, rowRunning, rowFindings (counts.new) · app:63230199 src/ui/tree-overview.ts consistencyFindingSubject (findingHouse, houseNumberNoTown subject) · ověřeno na app:c10e7295 · 3.39.0: app:44aadd70 src/ui/tree-overview.ts treeOverviewQualityHtml (errorsRow, healthCountsHtml, showInReport, overviewLeads), openTreeHealthErrors (rebuiltAt) · 3db05bd1 overviewLast, noReport, reports, rowDoneNew · strings.ts treeOverview.errorsRow, showInReport, health.linkQuality, rebuiltAt · app:ee8531f4 -->

<a id="A5.9"></a>
## A5.9 `strom health` v terminálu

`strom health` vypíše zabudovanou část kontroly stromu, jak ji zná výzkum. Je to stejná část, kterou výzkum posílá
do zprávy v aplikaci ([A5.1.4](#A5.1.4)). Nic nemění.

| Řádek výstupu | Co ukazuje |
|---|---|
| „Kontrola stromu · celý strom · …“ | rozsah a stav historie výzkumu |
| „Kontrola dat: v pořádku“ / „Kontrola dat: PROBLÉM“ | stav `strom check`: chyby, varování, osoby bez dokladu |
| „Přibylo za 30 dní: …“ | nové osoby, údaje a prameny |
| „Linie: …“, „Fronta: otevřené 4, odložené 1“ | linie (ve frontě, čeká, STOJÍ) a fronta („PRÁZDNÁ“) |
| „Odesláno a dlouho bez odpovědi: …“ | žádosti odeslané před víc než 30 dny |
| „Čeká na rozhodnutí: 3“, „Čekající opravy stromu: …“ | rozhodnutí a opravy Stromu |
| „Údaje k ověření: 5“ | údaje k ověření proti originálu, po liniích |
| „Konce větví, které se nikdy nehledaly: 6“ | konce větví; vypíše nejvýš 8 osob |
| „Materiál čekající na roztřídění: 4“ | materiál bez osoby a otevřené dávky |
| „Úkoly, které nečekají tak, jak strom potřebuje: 1“ | úkoly s nálezem auditu |
| „Citace originálů: bez strany 2, bez snímku 7“ | citace bez stránky a bez snímku |
| „Další kroky:“ | nejvýš 10 kroků, každý s příkazem („1. fronta je prázdná → strom run“) |
| „Kontroly AI: strom health --ai default --dry (co zaberou), potom strom health --ai default“ | jak spustit AI kontroly ([A5.9.1](#A5.9.1)); ne s `--save`, v archivu a v ukázkovém výzkumu |

| Krok | Příkaz |
|---|---|
| kontrola dat našla chyby | `strom check` |
| linie stojí, čekající úkoly / ve frontě nic nemá | `strom task list --research G… --state waiting` / `strom run --research G…` |
| žádosti dlouho bez odpovědi | `strom task list --state waiting` |
| čeká na rozhodnutí | `strom status` |
| fronta je prázdná | `strom run` |
| oprava stromu | `strom fixes show …` |
| údaje k ověření v linii | `strom verify bulk --scope line --of G… --dry-run` |
| konce větví, které se nikdy nehledaly | `strom edge` |
| materiál čekající na roztřídění | `strom input list` |

- **Hranice:**
  - Pořadí kroků: konzistence výzkumu, linie, které stojí, staré žádosti, rozhodnutí, prázdná fronta, opravy Stromu,
    ověření po liniích (nejvíc údajů první), konce větví, materiál.
  - Linie stojí, když je aktivní a nemá ve frontě úkol. Prázdná fronta je krok jen při aktivní linii.
  - Archiv a ukázkový výzkum vynechají linie, frontu, žádosti, ověření, konce větví a čekání úkolů.
  - Výstup je v jazyce výzkumu, s `--lang` v jiném.
- **Ovládání:** terminál:
  - `strom health` celý strom; `--scope line:G…` jedna linie, `--scope person:P…` jedna osoba;
  - `--json` výstup pro programy;
  - `--save` uloží výstup jako zprávu C… (stav „uloženo“);
  - `strom health list` uložené zprávy od nejnovější, 10 nejnovějších (`--all` všechny);
    bez zprávy „zatím žádná zpráva …“;
  - `strom health show C…` jedna zpráva.
- **Platí od:** výzkum 1.38.0

<!-- zdroj: research:d8742230, 3f541f54, 818a015b src/commands/health.ts (register health, health list, health show; builtinLines; stepWords → příkazy; „  1. {what} → {command}“; edges.people.slice(0, 8)) · src/core/health.ts builtin (archive), stepsOf (pořadí, stuck, queue-empty), SENT_OLD_DAYS 30, STEPS_MAX 10, EDGE_PEOPLE_MAX 50 · src/core/live.ts GET /health/builtin · assets/lang/cs.json ui.health.head, check.ok, check.problem, growth, lines, line.*, queue, queue.empty, sent, decide, fixes, verify, edges, material, batches, tasks, citations, steps, step.*, saved, list.none, run.state.built · help: strom help health, health list, health show · CHANGELOG.cs.md 1.38.0 „Kontrola stromu“ -->

<a id="A5.9.1"></a>
### A5.9.1 AI kontroly v terminálu: `strom health --ai` a `strom audit`

AI kontrolu jde spustit, sledovat, zastavit i rozhodnout v terminálu. Je to tatáž kontrola a tytéž nálezy jako
v aplikaci ([A5.1.6](#A5.1.6) až [A5.1.9](#A5.1.9)); co se rozhodne v terminálu, ukáže aplikace a naopak.

| Příkaz | Co udělá |
|---|---|
| `strom health --ai default --dry` | jen odhad: minuty práce agenta a počet relací; nic nezapíše |
| `strom health --ai default` | úkol AI kontrol na začátek fronty a zpráva C…; příští relace ho udělá |
| `strom health --ai G,A --scope person:P0001` | vybrané kontroly jedné osoby (`--scope line:G…` jedné linie) |
| `strom health --ai default --changed` | jen to, co se změnilo od poslední AI kontroly stejného rozsahu |
| `strom health list` | zprávy se stavem: uloženo, ve frontě, běží, hotovo, zastaveno, nedokončeno; u AI kontroly zkontrolované kontroly, nálezy a kolik je nových, přijatých a odmítnutých |
| `strom health show C0002` | jedna zpráva: stav, pořadí kroků agenta, nálezy s návrhem opravy a zabudovaná část z té doby |
| `strom health stop` | zastaví AI kontrolu, která čeká nebo běží (`strom health stop C0002` jednu) |
| `strom audit list` | nálezy AI; `--run C0002` jedné zprávy, `--state new\|accepted\|dismissed` jen takto rozhodnuté |
| `strom audit accept A-1a2b3c4d` | přijme nález: stane se úkolem ve frontě |
| `strom audit dismiss A-1a2b3c4d` | odmítne nález: už se neohlásí |
| `strom audit undo A-1a2b3c4d` | vezme rozhodnutí zpět: nález je zase nový, úkol přijatého se zruší, pokud nezačal |

- **Hranice:**
  - `--ai default` jsou G, A, B, C, D, H, I a L, když jsou zapnuté domy; `all` všechny A až L; `none` jen
    zabudovaná část. Kódy kontrol jsou v [A5.1.6](#A5.1.6).
  - `--changed` potřebuje `--ai`. Bez dřívější AI kontroly stejného rozsahu projde všechno.
  - Agent jen čte a navrhuje; strom ani výzkum nemění. Jeden běh zapíše nejvýš 30 nálezů.
  - AI kontrolu stejného rozsahu, která ještě neskončila, výzkum podruhé nespustí.
  - Archiv Stromu a ukázkový výzkum AI kontrolu nespustí.
  - `strom audit accept`, `dismiss` a `undo` smí jen člověk, nikdy agent. Víc nálezů najednou jde do výzkumu celé,
    nebo vůbec, jedním zápisem. `--expect` odmítne rozhodnutí, když se nálezy mezitím změnily.
  - Vzít zpět ani odmítnout přijatý nález nejde, když jeho úkol už začal.
- **Ovládání:** terminál; v aplikaci oddíly **AI kontroly** ve volbě a **Nálezy AI** ve zprávě.
- **Platí od:** výzkum 1.38.0

<!-- zdroj: research:d8742230, 3f541f54, 818a015b src/commands/health.ts (health --ai, --scope, --changed, --dry; health list, health show, health stop; audit list --run --state; audit accept, dismiss, undo --expect, person PERSON; audit add, checked, summary, order jen agent) · src/core/audit.ts AUDIT_MAX 30, startRun (health.running, health.archive), decide (vše nebo nic, audit.started), stopRun · src/core/health.ts estimate (sessions), changedOf · assets/lang/cs.json ui.health.ai, run.state.* · help: strom help health, health stop, audit list, audit accept, audit dismiss, audit undo (výzkum fc7eb632) · CHANGELOG.cs.md 1.38.0 -->

<a id="A5.10"></a>
## A5.10 Domy v kontrole

Ve stromu s čísly domů ([S10.1](S10-houses.md#S10.1)) hledá kontrola dat tři nálezy u domů. Ukazuje je
**Chyby v datech** ([A5.1](#A5.1)) a počítá řádek **Domy** zabudovaných kontrol ([A5.1.3](#A5.1.3)).

| Nález v aplikaci | Závažnost | Kdy | Tlačítka u řádku |
|---|---|---|---|
| **Čísla domu se překrývají v čase** | k ověření | dvě čísla jednoho domu (vlastní, spojená ručně nebo z výzkumu) platí současně déle než 1 rok; „čp. 9 (1820–1880) a čp. 16 (1872–1915)“ | **Dům ›** (čísla v čase), **Rozdělit dům…** |
| **Číslo domu bez obce** | k ověření | údaj s číslem domu a bez místa; „Bydliště 1851: čp. 27“, „chybí místo, dům nevznikne“ | **Upravit…** |
| **Dům s historií bez polohy** | info (**Stopy**) | dům s historií nemá ruční polohu a výzkum ho neumístil; „1872–1915 · 5 osob · ani ruční poloha, ani poloha výzkumu“ | **Dům ›** (mapa) |

- **Hranice:**
  - Strom bez jediného domu tyto nálezy nemá.
  - **Dům ›** otevře stránku domu nad zprávou; po zavření je zpráva zpět. Dům jiného stromu se otevře po přepnutí
    stromu.
  - **Rozdělit dům…** otevře okno **Domy** s rozdělením domu ([S10.2](S10-houses.md#S10.2)). Jen v otevřeném
    stromu, který jde upravovat, ne v uloženém HTML a ne s domy jen ke čtení.
  - **Upravit…** otevře úpravu toho údaje u osoby; ve stromu jen ke čtení není.
  - Polohu výzkumu zná kontrola jen u otevřeného stromu, když výzkum běží a seznam domů už načetl. Do té doby
    **Dům s historií bez polohy** nehlásí. Strom bez výzkumu, nebo výzkum bez domů, počítá jen ruční polohu.
  - Seznam domů výzkumu, který přijde po otevření zprávy, se ukáže až při dalším otevření.
  - **Není chyba** u domu drží číslo domu, ne osoby ([A5.7](#A5.7)).
- **Ovládání:** zpráva **Kontrola stromu** › **Chyby v datech**; **Přehled stromu → Kvalita dat** › **Konzistence**
  („Dům: Lhota čp. 12“, [A5.8](#A5.8)).
- **Platí od:** aplikace 3.33.0

<!-- zdroj: app:63230199 src/validation.ts checkHouses (collectHouses prázdné → nic, HOUSE_OVERLAP_YEARS 1, withResearchNumbers, overThreshold, data.houses location, research 'unknown' → nic, row.located !== false, houseNumberWithoutTown, placeFactLabel) · src/ui/house-state-ui.ts houseValidationResearch (null bez výzkumu nebo funkce house, 'unknown') · src/ui/tree-health-errors-ui.ts houseCheckRowExtra (openHouse numbers/map, canSplit !ro !isViewMode active !housesReadOnly, editHouseFact !ro), openHouseFromHealth, splitHouseFromHealth, qualityMarkWhat · src/__tests__/validation-houses.test.ts · strings.ts treeManager.valHouseNumbersOverlap, valHouseNumberNoTown, valHouseNoLocation, editHouseFact, houses.integration.overlapDetail, noTownSubject, noTownDetail, noLocationDetail, splitHouse, searchHouse · ověřeno na app:c10e7295 -->

<a id="A5.11"></a>
## A5.11 Co hledá která zabudovaná kontrola aplikace

Sedm zabudovaných kontrol počítá aplikace sama v prohlížeči: bez AI, bez sítě a zdarma („Vždy zapnuté, bez AI,
zdarma, hned.“). Běží při každé zprávě a vypnout nejdou. Každá má ve zprávě řádek ([A5.1.3](#A5.1.3)), a když něco
najde, dá doporučený krok. Strom nemění; každý krok jen otevře místo, kde se věc opraví.

| Kontrola | Rozsah | Krok | Výklad |
|---|---|---|---|
| **Chyby v datech** | osoby rozsahu | jen při chybě | [A5.11.1](#A5.11.1) |
| **Úplnost a doklady** | osoby rozsahu | při 1 osobě bez pramene | [A5.11.2](#A5.11.2) |
| **Struktura** | celý strom | při 2 částech a víc | [A5.11.3](#A5.11.3) |
| **Bezpečí dat** | celý strom | od 30 dní bez zálohy a se změnami | [A5.11.4](#A5.11.4) |
| **Pokrytí předků** | od jedné osoby | mezera do praprarodičů | [A5.11.5](#A5.11.5) |
| **Místa k určení** | celý strom | při 1 místě bez polohy | [A5.11.6](#A5.11.6) |
| **Domy** | celý strom | žádný | [A5.11.7](#A5.11.7) |

- **Hranice:** rozsah **Linie** nebo **Osoba** zúží jen **Chyby v datech**, **Úplnost a doklady** a **Pokrytí
  předků**. Ostatní kontroly počítají celý strom. Zástupné osoby nepočítá žádná z nich.
- **Ovládání:** zpráva **Kontrola stromu** › **Zabudované kontroly**; řádek a krok mají každý své tlačítko.
- **Platí od:** aplikace 3.33.0

<!-- zdroj: app:5591f0d7 src/tree-health.ts HEALTH_SOURCES, healthSourcesFor (narrowing errors, evidence, ancestors), buildBuiltinReport, healthSteps · src/ui/tree-health-ui.ts healthFacts · src/ui/tree-health-dialog-ui.ts builtinsNote · strings.ts health.builtinsNote -->

<a id="A5.11.1"></a>
### A5.11.1 Chyby v datech

Kontrola dat stromu: vazby, data a věk, prameny a import, stopy, duplicity a domy ([A5.2](#A5.2) až [A5.6](#A5.6),
[A5.10](#A5.10)). Řádek sečte všechny její nálezy, krok dá jen při chybě.

- **Co hledá:** pravidla a prahy v [A5.2](#A5.2) až [A5.6](#A5.6), například rodiče mladší 12 let nebo starší 80 let
  při narození dítěte, život delší než 115 let, svatbu před narozením partnera. Spočítá se nad celým stromem a ukáže
  se, co se týká osob rozsahu.
- **Příklad:** Josef Horák se narodil 1862, jeho matka Marie Vlková zemřela 1860. Řádek „1 chyba (bez „není chyba“)“,
  krok „1 chyba v datech“ se zdůvodněním **Dítě narozené po smrti matky**.
- **Co s nálezem jde udělat:** opravit údaj u osoby, u některých nálezů **Opravit** jedním klikem
  ([A5.1.1](#A5.1.1)), nebo nález označit **Není chyba** ([A5.7](#A5.7)). Označený nález se už nepočítá ani neukazuje,
  dokud se značka nezruší.
- **Hranice:**
  - krok jen při chybě; nálezy k ověření a stopy krok nedají, zůstanou v **Chyby v datech**;
  - zdůvodnění kroku jmenuje nejvýš 2 druhy prvních chyb;
  - **Ukázat chyby** i **Chyby v datech ›** sjedou na oddíl **Chyby v datech** zprávy.
- **Ve výzkumu:** výzkum má vlastní kontrolu `strom check` ([R5](R5-conflicts.md)); její výsledek je řádek
  **Konzistence výzkumu** ([A5.12.9](#A5.12.9)).
- **Ovládání:** zpráva › **Chyby v datech**; **Přehled stromu → Kvalita dat** ([A5.8](#A5.8)).
- **Platí od:** aplikace 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts openTreeHealthReport (validateTreeData(data) při každém otevření), healthFacts (healthErrorsShown s osobami rozsahu, validationCounts), healthStepParts case 'errors' (kinds.slice(0, 2)), runHealthStep case 'errors' scrollTreeHealthTo · src/tree-health.ts healthSteps (errors jen report.errors.errors > 0) · strings.ts health.srcErrorsValue, stepErrors, stepErrorsAct, linkErrors · src/validation.ts -->

<a id="A5.11.2"></a>
### A5.11.2 Úplnost a doklady

Počítá osoby, u kterých není žádný pramen.

- **Co hledá:** osobu, která nemá citovaný pramen u sebe, u žádné své události ani u žádného svého svazku. Pramen
  svatby tak dokládá oba partnery. Zástupné osoby se nepočítají.
- **Příklad:** Anna Horáková má datum narození z rodinné paměti a žádnou citaci. Řádek „bez pramene 12 z 80 osob“,
  krok „12 osob bez pramene“ („Osoby, u kterých není žádný pramen.“).
- **Co s nálezem jde udělat:** **Ukázat ve stromu** zavře zprávu a zvýrazní ve stromu osoby bez pramene („Osoby bez
  pramene: 12 osob“). Počet se přepočítá, jak prameny přibývají, a odtud se jde vrátit do zprávy. Pramen se přidá
  citací ([A3.2](A3-evidence-in-the-app.md#A3.2)). **Není chyba** tu není.
- **Hranice:** v rozsahu **Linie** nebo **Osoba** počítá jen osoby rozsahu. **Kvalita dat ›** otevře **Přehled
  stromu** na oddílu **Kvalita dat** ([A5.8](#A5.8)).
- **Ve výzkumu:** výzkum svoje osoby bez dokladu počítá v `strom check` a `strom health` („Kontrola dat“); AI kontrola
  **Prameny** hledá i citace bez stránky nebo snímku ([A5.13.6](#A5.13.6)).
- **Ovládání:** krok **Ukázat ve stromu**; řádek **Kvalita dat ›**.
- **Platí od:** aplikace 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts noSource (computeEvidenceGaps(data).noSource, osoby rozsahu, isPlaceholder), runHealthStep case 'noSource' (highlightGroup kind noSource, recount, returnTo openTreeHealthReport section steps), healthSourceRow case 'evidence' (link quality) · src/evidence.ts computeEvidenceGaps · strings.ts health.srcEvidenceValue, stepNoSource, stepNoSourceWhy, stepNoSourceAct, treeOverview.hlNoSource · research:1b3685e0 src/core/health.ts builtin check.unproven -->

<a id="A5.11.3"></a>
### A5.11.3 Struktura

Zjistí, zda jsou všechny osoby stromu propojené do jedné rodiny.

- **Co hledá:** skupiny osob, které spolu nejsou spojené rodiči, dětmi ani partnerstvím. Část je i jedna osoba bez
  jediné vazby. Počítají se jen skupiny se skutečnou osobou.
- **Aplikace novější než 3.41.0:** i pár vzniklý jen přidáním rodiče, který nemá děti
  ([A9.11](A9-using-the-app.md#A9.11)).
- **Příklad:** do stromu Horáků přibyla rodina sestry Marie Vlkové, ale nikdo ji nepřipojil. Řádek „24 svazků ·
  2 nespojené části“, krok „Nepropojené části: 2“ („1 rodina bez spojení se zbytkem stromu.“), v **Co brzdí růst
  stromu** „1 rodina není propojená se stromem“.
- **Co s nálezem jde udělat:** chybějící vazbu doplnit u osoby, nebo **Rozdělit na rodiny** otevře **Rozdělit**
  ([A14.4](A14-trees-and-structure.md#A14.4)) a samostatné rodiny jdou uložit jako samostatné stromy. **Není chyba**
  tu není.
- **Hranice:**
  - počet v řádku a v názvu kroku zahrnuje i hlavní rodinu; zdůvodnění a **Co brzdí růst stromu** ji nepočítají;
  - počítá vždy celý strom, i v rozsahu **Linie** nebo **Osoba**;
  - **Struktura ›** v **Co brzdí růst stromu** sjede na **Zabudované kontroly**; **Kvalita dat ›** u řádku otevře
    **Přehled stromu** na oddílu **Kvalita dat**.
- **Ovládání:** krok **Rozdělit na rodiny**; řádek **Kvalita dat ›**.
- **Platí od:** aplikace 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts parts (findComponents(data).filter(c => c.count > 0)), healthStepParts case 'parts' (stepParts(count), stepPartsWhy(count - 1)), healthHoldsLines (holdsParts(count - 1), linkStructure → builtins), healthSourceRow case 'structure' (unions · qualityParts, allConnected, link quality), runHealthStep case 'parts' showSplitDialog · src/components.ts findComponents, describe (count = skutečné osoby) · src/tree-health.ts buildBuiltinReport (structure found při parts > 1) · strings.ts health.stepParts, stepPartsWhy, stepPartsAct, holdsParts, linkStructure, treeOverview.unions, qualityParts, allConnected -->

<a id="A5.11.4"></a>
### A5.11.4 Bezpečí dat

Hlídá, kdy byl strom naposledy uložený celý do souboru. Strom v prohlížeči může zmizet s daty prohlížeče
([S8.1](S8-where-the-data-are.md#S8.1)); soubor je záloha mimo něj.

- **Co hledá:** dny od posledního uložení celého stromu do souboru, a když nikdy uložený nebyl, od jeho založení.
  Krok dá od 30 dní, a jen když se strom od uložení změnil.
- **Příklad:** strom Horáků byl naposledy uložený do souboru 4. 2. a od té doby v něm přibyly osoby. O 40 dní později
  řádek „záloha do souboru 4. 2.“ a krok „Strom není uložený do souboru 40 dní“ („Záloha do souboru chrání před
  ztrátou celého stromu.“).
- **Co s nálezem jde udělat:** **Uložit zálohu** uloží celý strom do souboru: do souboru, se kterým je strom spojený,
  se zapnutým šifrováním šifrovaně, jinak jako novou kopii. **Není chyba** tu není.
- **Hranice:**
  - strom bez změn od uložení krok nedá, ani po 30 dnech;
  - v režimu prohlížení a v uloženém HTML je stav „na tomto zařízení neznámé“; strom ještě nikdy neuložený má „do
    souboru zatím neuložený“;
  - řádek nemá odkaz; uložení jde jen v otevřeném stromu, jiný strom se nejdřív otevře.
- **Ovládání:** krok **Uložit zálohu**; ukazatel **Jen v prohlížeči** ([S8.4](S8-where-the-data-are.md#S8.4)).
- **Platí od:** aplikace 3.33.0

<!-- zdroj: app:5591f0d7 src/tree-health.ts HEALTH_BACKUP_DAYS 30, buildBuiltinReport safety (days >= 30 && unsaved) · src/ui/tree-health-ui.ts healthFacts backup (fileCopyAt ?? createdAt, hasUnsavedChanges, isViewMode → null), healthSourceRow case 'safety' (faint), runHealthStep case 'backup' (healthOpenTree, saveTreeCopy) · src/ui/file-copy-ui.ts saveTreeCopy (activeFileHandleName → saveActiveTreeToFile, isEncryptionEnabled → saveTreeCopyEncrypted, exportTreeJSON full ALL_CONTENT) · strings.ts health.stepBackup, stepBackupWhy, stepBackupAct, srcSafetySaved, srcSafetyNever, srcSafetyUnknown -->

<a id="A5.11.5"></a>
### A5.11.5 Pokrytí předků

Najde nejbližší generaci předků jedné osoby, ve které někdo chybí.

- **Co hledá:** po generacích (rodiče, prarodiče, praprarodiče, další) porovná známá místa předků s plným počtem 2, 4,
  8 … Počítají se jen biologičtí rodiče, ne zástupné osoby. Předek, ke kterému vede víc cest, zaplní víc míst. První
  generace, které místo chybí, je nález.
- **Od koho:** v rozsahu **Osoba** od kontrolované osoby, v rozsahu **Linie** od výchozí osoby linie, jinak od osoby
  v popředí otevřeného stromu a bez ní od výchozí osoby stromu.
- **Příklad:** Jan Horák zná rodiče a tři ze čtyř prarodičů; otec Marie Vlkové chybí. Řádek „od Jan Horák: prarodiče
  známo 3 z 4“, krok „Prarodiče (Jan Horák): známo 3 z 4“ („Nejbližší generace, ve které předci chybí.“).
- **Co s nálezem jde udělat:** **Ukázat předky** i **Předci ›** otevřou **Přehled stromu** na předcích té osoby.
  Chybějícího předka jde doplnit, nebo ho nechat hledat výzkum (konce větví, [A5.12.7](#A5.12.7)).
- **Hranice:**
  - krok jen do praprarodičů (3. generace); mezera dál jen v řádku;
  - když je každá generace až po nejstaršího známého předka plná: „od Jan Horák: žádná známá generace bez mezery“;
  - bez osoby „bez vybrané osoby“; osoba bez rodičů má „rodiče známo 0 z 2“.
- **Ovládání:** krok **Ukázat předky**; řádek **Předci ›**.
- **Platí od:** aplikace 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts ancestors (ancestorGenerations, první g.filled < g.expected, jinak poslední plná, bez generací n 1 0 z 2), rootOf, healthSourceRow case 'ancestors' (srcAncestorsNone, srcAncestorsFull, srcAncestorsValue), runHealthSource ancestors (showTreeOverview section ancestors) · src/tree-overview.ts ancestorGenerations (bioParents, expected 2 ** n, filled po cestách, deepest), ancestorGenerationLabel · src/tree-health.ts ANCESTOR_STEP_MAX_GEN 3, healthScopeRoot · strings.ts health.stepAncestors, stepAncestorsWhy, stepAncestorsAct, linkAncestors, treeOverview.ancestorGeneration -->

<a id="A5.11.6"></a>
### A5.11.6 Místa k určení

Počítá místa stromu, která ještě nemají polohu na mapě.

- **Co hledá:** každé místo zapsané u narození, úmrtí, událostí osob, svateb, rozvodů a událostí svazků, které ve
  stromu nemá polohu. Stejně zapsaná místa jsou jedno místo; velká a malá písmena, diakritika, tečky, čárky
  a mezery nerozhodují.
- **Příklad:** u křtů dětí Horákových je zapsaná „Dolní Lhota“, kterou mapa zatím nenašla. Řádek „4 místa bez polohy“,
  krok „4 místa bez polohy“ („Místa bez polohy chybí na mapě.“).
- **Co s nálezem jde udělat:** **Určit místa** i **Místa ›** otevřou okno **Místa** jen s místy bez polohy
  ([A6.5.10](A6-views.md#A6.5.10)). Polohu jde vybrat na mapě, nechat najít mapou, nebo dohledat ve výzkumu
  ([A6.5.2](A6-views.md#A6.5.2)). **Není chyba** tu není.
- **Hranice:** počítá vždy celý strom. Okno **Místa** jde otevřít jen v otevřeném stromu, který jde upravovat.
- **Ve výzkumu:** polohu, kterou výzkum zná, dostane místo z výzkumu ([R4.1](R4-places.md#R4.1)); AI kontrola
  **Místa** hledá různě zapsaná místa ([A5.13.5](#A5.13.5)).
- **Ovládání:** krok **Určit místa**; řádek **Místa ›**.
- **Platí od:** aplikace 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts placesUnplaced ([...collectPlaces(data).keys()].filter(k => !geos[k])), runHealthSource places (healthOpenTree, showPlacesManager unplaced), healthSourceRow case 'places' (r.active && found) · src/places.ts placeKey (NFD, lowercase, [.,;], mezery), forEachPlaceFact, collectPlaces · strings.ts health.stepPlaces, stepPlacesWhy, stepPlacesAct, srcPlacesOk, linkPlaces -->

<a id="A5.11.7"></a>
### A5.11.7 Domy

Ve stromu s čísly domů sečte nálezy kontrol domů ([A5.10](#A5.10)).

- **Co hledá:** **Čísla domu se překrývají v čase** a **Číslo domu bez obce** (k ověření), **Dům s historií bez
  polohy** (stopa). Nálezy označené **Není chyba** se nepočítají.
- **Příklad:** dům Horákových v Lhotě má čp. 9 (1820–1880) a čp. 16 (1872–1915). Řádek „1 k ověření“, nebo „každý
  dům s historií má polohu“, když nic nenajde.
- **Co s nálezem jde udělat:** **Chyby v datech ›** sjede na nálezy domů; u nich **Dům ›**, **Rozdělit dům…**,
  **Upravit…** a **Není chyba** ([A5.10](#A5.10)).
- **Hranice:** řádek má jen strom s aspoň jedním domem; krok nedává.
- **Ve výzkumu:** výzkum domy vede sám ([S10](S10-houses.md)); AI kontrola **Domy** hledá v domech, co kontrola dat
  nevidí ([A5.13.8](#A5.13.8)).
- **Ovládání:** řádek **Chyby v datech ›**.
- **Platí od:** aplikace 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts houses (hasNumberedHouse, shown.issues houseNumbersOverlap, houseNumberNoTown, houseNoLocation), healthSourceRow case 'houses' (linkErrors) · src/tree-health.ts buildBuiltinReport houses (count overlap + noTown, traces noLocation), healthSteps (houses žádný krok) · strings.ts health.srcHouses, srcHousesOk, srcHousesValue -->

<a id="A5.12"></a>
## A5.12 Co hledají řádky výzkumu

Řádky výzkumu ([A5.1.4](#A5.1.4)) počítá výzkum sám ze svých dat, bez agenta a bez AI, a nic přitom nemění. Jsou ve
zprávě u stromu z výzkumu, který běží a umí to; jinak chybějí a volba řekne proč. Stejné údaje vypíše `strom health`
([A5.9](#A5.9)).

| Řádek | Nález, když | Rozsah | Výklad |
|---|---|---|---|
| **Jistota údajů z výzkumu** | čeká aspoň 1 údaj na ověření | rozsahu | [A5.12.1](#A5.12.1) |
| **Čeká na vyřízení a audit úkolů** | stará žádost nebo úkol s nálezem auditu | rozsahu | [A5.12.2](#A5.12.2) |
| **Linie a fronta** | linie stojí nebo je fronta prázdná | rozsahu | [A5.12.3](#A5.12.3) |
| **Opravy Stromu** | čeká aspoň 1 oprava | celý strom | [A5.12.4](#A5.12.4) |
| **Ověření proti originálům** | citace originálu bez stránky nebo snímku | rozsahu | [A5.12.5](#A5.12.5) |
| **Rozhodnutí** | aspoň 1 věc čeká | rozsahu | [A5.12.6](#A5.12.6) |
| **Konce větví** | konec větve bez hledání | rozsahu | [A5.12.7](#A5.12.7) |
| **Materiály a dávky** | materiál nebo dávka bez osoby | celý strom | [A5.12.8](#A5.12.8) |
| **Konzistence výzkumu** | `strom check` našel chybu | celý strom | [A5.12.9](#A5.12.9) |
| **Růst stromu** | nikdy | celý strom | [A5.12.10](#A5.12.10) |

- **Hranice:**
  - Archiv Stromu a ukázkový výzkum nemají linie, frontu, žádosti, ověření, konce větví ani audit úkolů.
  - Kroky výzkumu mají tlačítko jen v otevřeném stromu, když výzkum běží; jiný strom se nejdřív otevře.
  - Výzkum pošle nejvýš 10 kroků v pořadí: konzistence výzkumu, linie, které stojí, staré žádosti, rozhodnutí,
    prázdná fronta, opravy Stromu, ověření linií, konce větví, materiály.
- **Ovládání:** zpráva › **Zabudované kontroly** a **Doporučené kroky**; terminál `strom health`.
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows (found/ok, wholeTree) · research:1b3685e0 src/core/health.ts builtin (archive, lineOk, inScope), stepsOf (pořadí, STEPS_MAX 10) · src/core/live.ts GET /health/builtin -->

<a id="A5.12.1"></a>
### A5.12.1 Jistota údajů z výzkumu

Počítá údaje, které výzkum převzal z indexu nebo opisu a které čekají na ověření proti originálu záznamu.

- **Co hledá:** údaje v úkolech ověření, které ve výzkumu ještě čekají ([S7.6](S7-reliability-and-verification.md#S7.6)).
  Ke každé linii s takovými údaji dá krok, linii s nejvíc údaji první.
- **Příklad:** u linie Horákovi čeká 5 narození převzatých z indexu. Řádek „5 údajů k potvrzení“, krok „5 údajů
  k ověření proti originálu · Horákovi“ („Údaje převzaté z indexů, ne z originálu záznamu.“).
- **Co s nálezem jde udělat:** **Ověřit linii** otevře hromadné ověření údajů ([S7.5](S7-reliability-and-verification.md#S7.5)).
  Ověření pak dělá agent ve frontě. **Není chyba** tu není.
- **Ve výzkumu:** `strom verify bulk --scope line --of G… --dry-run`.
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows confirm (verify.waiting) · src/ui/tree-health-ui.ts runHealthResearchStep verify → showVerifyBulkDialog · research:1b3685e0 src/core/health.ts builtin verify (verifyWaiting, byLine), stepsOf verify-line (facts sestupně) · src/commands/health.ts step verify-line → strom verify bulk · strings.ts health.srcConfirmValue, stepVerifyLine, stepVerifyLineWhy, actVerify -->

<a id="A5.12.2"></a>
### A5.12.2 Čeká na vyřízení a audit úkolů

Hlídá žádosti, na které už dlouho nepřišla odpověď, a úkoly, které nečekají tak, jak výzkum potřebuje.

- **Co hledá:** žádost do archivu nebo farnosti odeslanou před víc než 30 dny bez odpovědi, a úkoly s nálezem auditu
  čekání (`strom task audit`, [R6.9](R6-awaiting-action.md#R6.9)).
- **Příklad:** žádost o výpis z matriky Lhoty odešla před 45 dny. Řádek „1 žádost odeslaná před víc než 30 dny ·
  0 úkolů s nálezem auditu“, krok „1 žádost odeslaná před víc než 30 dny bez odpovědi“ („Odpověď mohla přijít poštou
  nebo e-mailem.“).
- **Co s nálezem jde udělat:** **Zapsat odpověď** otevře **Čeká na vyřízení** výzkumu ([S4.4](S4-research-from-the-app.md#S4.4)),
  kde se odpověď zapíše. Úkol s nálezem auditu jde opravit tamtéž ([S4.4.8](S4-research-from-the-app.md#S4.4.8)).
  Krok dávají jen staré žádosti.
- **Ve výzkumu:** `strom task list --state waiting`, `strom task audit`.
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows waiting (sentOld + tasksAudit) · research:1b3685e0 src/core/health.ts SENT_OLD_DAYS 30 (days > 30), sentOld, tasksAudit (auditTasks), stepsOf sent-old · app:5591f0d7 src/ui/tree-health-ui.ts researchStepTarget (waiting, decide → waiting), runHealthResearchStep (openWaitingScope, openResearchOverview showWaiting) · strings.ts health.srcWaitingValue, stepSentOld, stepSentOldWhy, actAnswer -->

<a id="A5.12.3"></a>
### A5.12.3 Linie a fronta

Ukazuje, zda agent má na čem pracovat.

- **Co hledá:** aktivní linii bez jediného úkolu ve frontě (linie stojí) a prázdnou frontu, když je aspoň jedna linie
  aktivní ([R2.2](R2-lines-and-queue.md#R2.2)). Vypíše i otevřené a odložené úkoly.
- **Příklad:** linie Horákovi je aktivní, ale všechny její úkoly čekají na odpověď. Krok „Linie Horákovi stojí“
  („Žádný úkol linie se nehýbe.“).
- **Co s nálezem jde udělat:** u linie, která stojí, **Otevřít**: má-li linie úkoly, které čekají, otevře **Čeká na
  vyřízení** té linie, jinak rozhovor s agentem linie. Agenta na linii jde pustit i z linie
  ([S4.3.3](S4-research-from-the-app.md#S4.3.3)). U prázdné fronty **Otevřít výzkum** otevře výzkum v terminálu.
- **Hranice:** v rozsahu **Linie** jen ta linie.
- **Ve výzkumu:** `strom run --research G…`, `strom task list --research G… --state waiting`, `strom run`.
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows lines · research:1b3685e0 src/core/health.ts builtin lines (stuck = active && queued 0, lineOk), queue (open, parked, empty), stepsOf line-stuck, queue-empty (jen s aktivní linií) · stepsOf line-stuck action (waiting?research= / work?research=) · app:5591f0d7 src/ui/tree-health-ui.ts researchStepTarget (work → chat, open → open), healthStepParts line-stuck (target.link === 'work' ? actWork : actOpen → vždy actOpen), queue-empty actResearch · strings.ts health.srcLinesValue, stepLineStuck, stepQueueEmpty, actOpen, actResearch -->

<a id="A5.12.4"></a>
### A5.12.4 Opravy Stromu

Hromadné opravy dat, které výzkum nabízí po nové verzi Stromu: co dřívější verze ve výzkumu nechala a nová už dělá
jinak.

- **Co hledá:** opravy, o kterých se ještě nerozhodlo a které ve výzkumu něco najdou. Kroky jdou nejdřív u oprav,
  které znovu nečtou skeny, pak podle počtu nalezeného.
- **Příklad:** řádek „čeká 2“, krok „Čekají opravy Stromu (2)“ („Opravy dat stromu, které výzkum nabízí.“).
- **Co s nálezem jde udělat:** **Spustit opravu** otevře okno **Opravy stromu**. Opravu jde provést, nechat beze změny,
  nebo rozhodnout později; potvrzení i vrácení proběhne ve výzkumu.
- **Hranice:** počítá vždy celý výzkum. Oprava, která čte znovu skeny, čerpá předplatné.
- **Ve výzkumu:** `strom fixes show …`, `strom fixes run …`, `strom fixes decline …`, `strom fixes undo …`.
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows fixes (wholeTree) · src/ui/tree-health-ui.ts runHealthResearchStep fixes → showResearchFixesDialog · src/ui/research-fixes-ui.ts · strings.ts research.fixes.title, intro · research:1b3685e0 src/core/health.ts builtin fixes (state pending && count > 0), stepsOf fix (paid až po zdarma, count sestupně) · src/commands/fixchecks.ts paid („readers read again“) · help: strom help fixes -->

<a id="A5.12.5"></a>
### A5.12.5 Ověření proti originálům

Hlídá citace originálních pramenů, podle kterých se záznam nedá znovu najít.

- **Co hledá:** citaci pramene ve formě originálu, která nemá stránku nebo snímek. Řádek počítá obojí zvlášť.
- **Příklad:** křest Josefa Horáka cituje matriku Lhoty bez stránky. Řádek „1 citace bez stránky · 3 bez snímku“.
- **Co s nálezem jde udělat:** doplnit stránku nebo snímek v citaci ([A3.2](A3-evidence-in-the-app.md#A3.2)). Krok
  nedává; ověření linie dává [A5.12.1](#A5.12.1).
- **Ve výzkumu:** `strom health` („Citace originálů: …“); AI kontrola **Prameny** ([A5.13.6](#A5.13.6)).
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows originals (citations.noPage + noImage) · research:1b3685e0 src/core/health.ts builtin citations (jen form original) · assets/lang/cs.json ui.health.citations · strings.ts health.srcOriginalsValue -->

<a id="A5.12.6"></a>
### A5.12.6 Rozhodnutí

Počítá, co ve výzkumu čeká na rozhodnutí člověka.

- **Co hledá:** položky oddílu rozhodnutí v **Čeká na vyřízení**: hypotézy, rozpory a importy, o kterých výzkum sám
  nerozhodne ([R6.3](R6-awaiting-action.md#R6.3)).
- **Příklad:** dvě hypotézy o otci Marie Vlkové a jeden rozpor v datu svatby. Řádek „čeká 3“, krok „3 věci čekají na
  rozhodnutí“.
- **Co s nálezem jde udělat:** **Otevřít** otevře **Čeká na vyřízení** výzkumu, kde se rozhoduje
  ([S4.4](S4-research-from-the-app.md#S4.4), [R10.3.1](R10-people-and-hypotheses.md#R10.3.1)).
- **Ve výzkumu:** `strom status`.
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows decide · research:1b3685e0 src/core/health.ts builtin decide (waitingFor section decide po druzích), stepsOf decide · strings.ts health.srcDecideValue, stepDecide, stepDecideWhy -->

<a id="A5.12.7"></a>
### A5.12.7 Konce větví

Hledá osoby na konci větve, u kterých se ještě nehledalo a výzkum nemá naplánovaný další krok.

- **Co hledá:** konec větve se stavem **Zatím nehledáno**, **Neznáme matriky místa** nebo **Neznámé místo narození**
  a bez dalšího kroku ([S3.3](S3-what-the-research-knows.md#S3.3)), u osob rozsahu.
- **Příklad:** otec Marie Vlkové chybí a jeho záznamy se nehledaly. Řádek „neprohledáno 6“, krok „6 konců větví bez
  hledání“ („Osoby na konci větve, jejichž záznamy se zatím nehledaly.“).
- **Co s nálezem jde udělat:** **Nová linie** otevře výzkum v terminálu ([S4.5](S4-research-from-the-app.md#S4.5)).
  Linii pro konec větve jde založit i v aplikaci ([S4.3.1](S4-research-from-the-app.md#S4.3.1)). Kde hledat,
  navrhne AI kontrola **Kde hledat dál** ([A5.13.1](#A5.13.1)).
- **Ve výzkumu:** `strom edge`; `strom health` vypíše nejvýš 8 osob.
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows edges · research:1b3685e0 src/core/health.ts builtin edgePeople (end unsearched, no-books, no-place, next none, inScope), EDGE_PEOPLE_MAX 50 · src/commands/health.ts edges.people.slice(0, 8) · stepsOf edge action open · app:5591f0d7 src/ui/tree-health-ui.ts researchStepTarget (open → odkaz open), healthStepParts edge actNewLine · strings.ts health.srcEdgesValue, stepEdge, stepEdgeWhy, actNewLine, tree end.unsearched, noBooks, noPlace -->

<a id="A5.12.8"></a>
### A5.12.8 Materiály a dávky

Počítá materiál z aplikace nebo z telefonu, který ještě nikdo nezařadil k osobě.

- **Co hledá:** soubory poslané z aplikace nebo telefonu ve stavu nový (ne vzaté zpět) a neroztříděné části dávek
  ([R11.4](R11-material-from-the-user.md#R11.4)). Krok bere větší z obou čísel.
- **Příklad:** čtyři fotky náhrobků Horákových poslané z telefonu. Řádek „0 neroztříděných v dávkách · 4 bez osoby“,
  krok „4 materiály neroztříděno“ („Soubory a dávky bez osoby.“).
- **Co s nálezem jde udělat:** **Otevřít Materiály** ([A3.5](A3-evidence-in-the-app.md#A3.5)) a zařadit, nebo nechat
  roztřídit agenta.
- **Hranice:** počítá vždy celý výzkum.
- **Ve výzkumu:** `strom input list`.
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows material (wholeTree) · research:1b3685e0 src/core/originals.ts materialWaiting (state new, ne retracted, from app/phone), src/core/health.ts batches, stepsOf material (max(unlinked, unsorted)) · strings.ts health.srcMaterialValue, stepMaterial, stepMaterialWhy, actMaterials -->

<a id="A5.12.9"></a>
### A5.12.9 Konzistence výzkumu

Výsledek vlastní kontroly výzkumu `strom check` ([R5](R5-conflicts.md)).

- **Co hledá:** záznamy výzkumu, které k sobě nesedí. Řádek vypíše chyby i upozornění; nálezem je jen při chybě.
- **Příklad:** událost odkazuje na pramen, který ve výzkumu není. Řádek „1 chyba, 2 upozornění“, krok „Konzistence
  výzkumu: 1 problém“ („Vlastní kontrola výzkumu našla záznamy, které k sobě nesedí.“).
- **Co s nálezem jde udělat:** **Otevřít výzkum** otevře výzkum v terminálu; `strom check` vypíše, co a kde.
- **Hranice:** počítá vždy celý výzkum. Krok je v pořadí výzkumu první.
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows consistency (found jen !ok nebo errors > 0, wholeTree) · research:1b3685e0 src/core/health.ts checkPart (errors level error, warnings warn), stepsOf check první · strings.ts health.srcConsistencyValue, stepCheck, stepCheckWhy -->

<a id="A5.12.10"></a>
### A5.12.10 Růst stromu

Ukazuje, co ve výzkumu přibylo za posledních 30 dní. Nikdy není nálezem a nedává krok.

- **Příklad:** „za 30 dní +12 osob, +40 údajů, +9 pramenů“.
- **Hranice:** počítá vždy celý výzkum.
- **Ve výzkumu:** `strom health` („Přibylo za 30 dní: …“).
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows growth (vždy ok, wholeTree) · research:1b3685e0 src/core/health.ts growthOf (days 30) · strings.ts health.srcGrowthValue -->

<a id="A5.13"></a>
## A5.13 Co dělá která AI kontrola

AI kontroly ([A5.1.6](#A5.1.6)) dělá agent výzkumu. Čte data výzkumu a zapisuje jen nálezy s důkazem; o každém
rozhoduje člověk ([A5.1.8](#A5.1.8)).

- **Kdo a kdy:** **Spustit kontrolu** dá výzkumu jeden úkol na začátek fronty. Agenta nespustí: úkol udělá příští
  sezení agenta, spuštěné v terminálu (`strom run`, [R7.1](R7-when-the-agent-works.md#R7.1)) nebo z aplikace přes
  **Pracovat na frontě…** ([S4.2.3](S4-research-from-the-app.md#S4.2.3)). Práce agenta čerpá předplatné AI
  ([R7.6](R7-when-the-agent-works.md#R7.6)).
- **Jak dlouho:** odhad na 100 osob rozsahu je u každé kontroly níže; jedna kontrola zabere aspoň 3–5 min. Odhad
  sezení dělí horní mez časem sezení (výchozí 60 min, [R7.2](R7-when-the-agent-works.md#R7.2)). Kontroly, které
  sezení nestihne, dodělá další sezení; prošlé kontroly se neopakují.
- **Po částech:** agent jde po kontrolách v pořadí G, A, B, C, D, H, I, L, E, F, J, K. Rozsah s víc než 200 osobami
  prochází po liniích a osobách, nejstarší generace první. S **Jen to, co se změnilo od …** dostane jen záznamy
  změněné od minulé AI kontroly stejného rozsahu.
- **Co agent smí:** číst výzkum příkazy `strom` (osoby, rodiny, prameny, vyprávění, místa, domy, `strom find`,
  `strom edge`, `strom check`). Zapsat smí jen nálezy, prošlé kontroly, souhrn a pořadí kroků.
- **Co agent nesmí:** v sezení kontroly nic přidat, změnit, odvolat ani sloučit. Co vypadá špatně, je nález, ne
  oprava. Hodnotu, kterou zapsal nebo potvrdil uživatel nebo která přišla z rodokmenu, jen navrhne (**jen návrh**).
- **Nález:** jeden problém se záznamy a doslovným důkazem, co je špatně a návrh opravy jednou větou v jazyce výzkumu,
  odhad 5–15 min. Za celý běh nejvýš 30 nálezů; G a A mají přednost. Odmítnutý nález agent znovu nezapíše.
- **Výsledek:** **Nálezy AI** zprávy, **Přehled stromu → Kvalita dat**, terminál `strom health show C…` a `strom audit
  list` ([A5.9.1](#A5.9.1)). Přijatý nález je úkol fronty; opravu pak dělá agent běžnými příkazy, s historií
  a vratně.
- **Hlídá kód:** nález jen v sezení úkolu kontroly, jen zadané kontroly, s důkazem; nejvýš 30; odmítnutý ani přijatý
  nález znovu nevznikne; rozhodnout smí jen člověk.
- **Jen metodika:** zákaz zapisovat do výzkumu v sezení kontroly, **jen návrh** u hodnot uživatele a rodokmenu, pořadí
  kontrol a přednost G a A.
- **Ovládání:** volba **Kontrola stromu** › **AI kontroly** · terminál `strom health --ai`, `strom audit`.
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md (Rules: Read only, proof, --suggest-only, at most 30, G a A first, one finding one problem, dismissed; Reading the tree) · src/core/audit.ts AUDIT_MAX 30, startRun (task enrich, queueAt next, origin health:C…), addFinding (audit.no-run, audit.type, proof, audit.dismissed, audit.accepted, audit.limit), checked, decide · src/brief/audit.ts PEOPLE_NAMED 200, checkText (gone through, --minutes 5-15, --severity), peopleText (changedSince), dismissed.slice(-100), closing · src/core/health.ts AUDIT_ORDER, AUDIT_CATALOG per100, LEAST [3, 5], estimate (sessions = ceil(hi / run.minutes), DEFAULT_RUN_MINUTES 60) · src/core/live.ts POST /health · assets/lang/cs.json ui.health.ai.queued · app:5591f0d7 strings.ts health.aiNote -->

<a id="A5.13.1"></a>
### A5.13.1 G · Kde hledat dál

U konců větví a linií, které stojí, navrhne konkrétní pramen pro místo a dobu.

- **Co hledá:** podle jurisdikcí míst, knih výzkumu (`strom recordset list`), lekcí, dřívějších hledání a archivů,
  které Strom zná, matriku, farnost, archiv, sčítání nebo pozemkovou knihu. Co výzkum neví (pro místo nezná matriku),
  řekne, a zjistit to je návrh opravy.
- **Příklad:** „Otec Marie Vlkové: narození kolem 1835 v Lhotě; Lhota patřila k farnosti Dolní Lhota, matrika N
  1830–1850 je v knihách výzkumu. Návrh: prohledat ji.“
- **Výchozí:** doporučená; asi 2–4 min na 100 osob.
- **Ve výzkumu:** konce větví `strom edge` ([A5.12.7](#A5.12.7)); přijatý nález je úkol hledání.
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md G · src/core/health.ts AUDIT_CATALOG G per100 [2, 4] · app:5591f0d7 src/research-health-ai.ts HEALTH_AI_CATALOG · strings.ts health.aiTypes.G -->

<a id="A5.13.2"></a>
### A5.13.2 A · Vyprávění a poznámky

Porovná vyprávění a poznámky s údaji.

- **Co hledá:** vyprávění, které nestojí na žádném údaji; vyprávění nebo poznámku, která říká něco jiného než údaje
  (jiný rok, místo, partner); poznámku, která slibuje, co ve výzkumu není.
- **Příklad:** vyprávění Jana Horáka říká „narodil se v Lhotě“, údaj narození má Dolní Lhotu.
- **Výchozí:** doporučená; asi 1–3 min na 100 osob.
- **Ve výzkumu:** `strom story show P…`; vyprávění drží své prameny ([R3.9](R3-verification-and-citation.md#R3.9)).
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md A · src/core/health.ts AUDIT_CATALOG A per100 [1, 3] -->

<a id="A5.13.3"></a>
### A5.13.3 B · Hypotézy a rozpory

Hledá otevřené otázky, které data už rozhodla.

- **Co hledá:** otevřenou hypotézu nebo rozpor, který záznamy už rozhodují (nález jmenuje které); úkol, který čeká,
  ač jeho cíl je splněný jinde.
- **Příklad:** hypotéza „Marie Vlková je dcera Josefa Vlka“ je otevřená, ale nový zápis sňatku ho jmenuje jako otce.
- **Výchozí:** doporučená; asi 1–2 min na 100 osob.
- **Ve výzkumu:** rozhodnutí ([R6.3](R6-awaiting-action.md#R6.3)), hypotézy ([R10.3](R10-people-and-hypotheses.md#R10.3)),
  rozpory ([R5](R5-conflicts.md)). Přijatý nález je úkol; hypotézu pak rozhodne ten, komu to dává volba **Kdo
  rozhoduje hypotézy** ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)).
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md B · src/core/health.ts AUDIT_CATALOG B per100 [1, 2] -->

<a id="A5.13.4"></a>
### A5.13.4 C · Nedokončený převod

Hledá, co zůstalo napůl po převodu nebo importu.

- **Co hledá:** záznamy převodu nebo importu, které jsou stále označené jako převzaté; soubory vstupů s částmi, které
  nikdo neprošel; poznámky s čísly záznamů, které neexistují.
- **Příklad:** v dávce fotek Horákových zůstaly 3 snímky neprojité.
- **Výchozí:** doporučená; asi 0,5–1,5 min na 100 osob.
- **Ve výzkumu:** `strom input list`; materiál a dávky ([R11.4](R11-material-from-the-user.md#R11.4)).
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md C · src/core/health.ts AUDIT_CATALOG C per100 [0.5, 1.5] -->

<a id="A5.13.5"></a>
### A5.13.5 D · Místa

Hledá místa, která nesedí.

- **Co hledá:** jedno místo zapsané různě; místo zapsané v jiné farnosti nebo panství, než ukazují jeho záznamy.
- **Příklad:** „Lhota“ a „Lhota u Dolní Lhoty“ u křtů téže rodiny jsou nejspíš jedno místo.
- **Výchozí:** doporučená; asi 1–2 min na 100 osob.
- **Ve výzkumu:** `strom place show`; místa výzkumu ([R4](R4-places.md)). Polohy na mapě počítá zabudovaná kontrola
  **Místa k určení** ([A5.11.6](#A5.11.6)).
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md D · src/core/health.ts AUDIT_CATALOG D per100 [1, 2] -->

<a id="A5.13.6"></a>
### A5.13.6 H · Prameny

Prověří, čím jsou údaje doložené.

- **Co hledá:** údaj bez pramene; citaci bez stránky nebo snímku; pramen z jiné farnosti, než je místo jeho události.
- **Příklad:** úmrtí Jana Horáka v Lhotě cituje matriku jiné farnosti.
- **Výchozí:** doporučená; asi 1–3 min na 100 osob.
- **Ve výzkumu:** `strom source show S…`; citace bez stránky a snímku počítá i řádek **Ověření proti originálům**
  ([A5.12.5](#A5.12.5)), osoby bez pramene kontrola **Úplnost a doklady** ([A5.11.2](#A5.11.2)).
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md H · src/core/health.ts AUDIT_CATALOG H per100 [1, 3] -->

<a id="A5.13.7"></a>
### A5.13.7 I · Jména v rodu

Hledá jména a příjmení zapsaná v rodu nejednotně.

- **Co hledá:** varianty jména, ženské tvary, popis místo jména. Každý nález je jen návrh; hodnoty se nemění.
- **Příklad:** „Horáková“ u jedné sestry a „Horák“ u druhé, z jedné rodiny.
- **Výchozí:** doporučená; asi 0,5–1,5 min na 100 osob.
- **Ve výzkumu:** jména osoby ([R10.5](R10-people-and-hypotheses.md#R10.5)); tvary příjmení stromu
  ([A4.7](A4-surnames-and-families.md#A4.7)).
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md I (--suggest-only) · src/core/health.ts AUDIT_CATALOG I per100 [0.5, 1.5] · app:5591f0d7 strings.ts health.aiTypes.I -->

<a id="A5.13.8"></a>
### A5.13.8 L · Domy

Prověří domy výzkumu.

- **Co hledá:** osobu v domě bez pramene; dům bez polohy; obyvatele domu, kteří se v něm překrývají v nemožné době.
- **Příklad:** Josef Horák bydlí v Lhotě čp. 12 v letech 1850–1870 a žádný pramen to neříká.
- **Výchozí:** doporučená, jen ve stromu s čísly domů; asi 1–2 min na 100 osob.
- **Ve výzkumu:** `strom house show`; domy ([S10](S10-houses.md)); kontroly domů v aplikaci [A5.10](#A5.10).
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)
- **Od výzkumu 1.45.0:** úkol z přijatého nálezu se počítá k domům a ve **Frontě** aplikace stojí pod **Domy**
  (aplikace 3.40.0). <!-- zdroj: research:54b8a35f (nález L → kind house) · app:5b27feee (skupina z taskKind) · CHANGELOG.cs.md 3.40.0, výzkum 1.45.0 -->

<!-- zdroj: research:1b3685e0 assets/method/audit.md L (i „a house with no position“) · src/core/health.ts AUDIT_CATALOG L per100 [1, 2], houses · app:5591f0d7 src/research-health-ai.ts HEALTH_AI_CATALOG L houses · strings.ts health.aiTypes.L (bez domu bez polohy) -->

<a id="A5.13.9"></a>
### A5.13.9 E · Možné duplicity

Hledá dvojice osob, které mohou být jedna osoba a které kontrola dat nevidí.

- **Co hledá:** varianty jmen a latinské či německé tvary. Každou dvojici agent porovná `strom person compare`, než
  zapíše nález.
- **Příklad:** „Joannes Horak“ a „Jan Horák“ se stejným rokem narození a rodiči.
- **Výchozí:** **náročné**, nezaškrtne se samo; asi 4–8 min na 100 osob.
- **Ve výzkumu:** možné duplicity v aplikaci [A5.6](#A5.6); ztotožnění osob [R10](R10-people-and-hypotheses.md).
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md E · src/core/health.ts AUDIT_CATALOG E heavy, per100 [4, 8] -->

<a id="A5.13.10"></a>
### A5.13.10 F · Citace proti přepisu

Porovná údaj s přepisem citovaného záznamu.

- **Co hledá:** údaj, jehož citovaný záznam podle přepisu mluví o jiné osobě nebo jiném roce. Se snímkem
  nesrovnává; to je ověření ([S7](S7-reliability-and-verification.md)).
- **Příklad:** narození Anny Horákové 1864 cituje zápis, jehož přepis zní na Annu Vlkovou 1846.
- **Výchozí:** **náročné**, nezaškrtne se samo; asi 4–8 min na 100 osob.
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md F · src/core/health.ts AUDIT_CATALOG F heavy, per100 [4, 8] -->

<a id="A5.13.11"></a>
### A5.13.11 J · Rodiny a mezery

Hledá v rodinách, co naznačuje chybějící dítě nebo chybný zápis.

- **Co hledá:** neobvyklou mezeru mezi křty dětí (dítě k dohledání); dva sourozence stejného jména bez úmrtí staršího;
  sňatek po narození dětí bez legitimace.
- **Příklad:** mezi křty dětí Jana Horáka a Marie Vlkové je mezera 1858–1866.
- **Výchozí:** **náročné**, nezaškrtne se samo; asi 3–6 min na 100 osob.
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md J · src/core/health.ts AUDIT_CATALOG J heavy, per100 [3, 6] -->

<a id="A5.13.12"></a>
### A5.13.12 K · Životopis a čas

Hledá v textech, co odporuje životu osoby.

- **Co hledá:** jen to, co říkají texty: svědka nebo kmotra zapsaného po jeho úmrtí, bydliště v přepisu proti údajům.
- **Příklad:** Jan Horák je kmotrem v roce 1885, ale zemřel 1880.
- **Výchozí:** **náročné**, nezaškrtne se samo; asi 3–6 min na 100 osob.
- **Platí od:** aplikace 3.33.0 (výzkum 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md K · src/core/health.ts AUDIT_CATALOG K heavy, per100 [3, 6] -->
