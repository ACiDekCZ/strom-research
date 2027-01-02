<a id="R6"></a>
# R6 Čeká na vyřízení

Co výzkum potřebuje od člověka, kde se to ukazuje a jak se úkol po vyřízení vrátí do fronty. Popisuje výzkum 1.25.2 a aplikaci Strom 3.21.2. Změny z novější verze mají u sebe její číslo.

<a id="R6.1"></a>
## R6.1 Co čeká je jeden seznam

Všechno, na co výzkum čeká od člověka, tvoří jeden seřazený seznam: úkoly nastavené na čekání, otázky archivů,
nové verze schválených vyprávění a otázky k místům. Terminál ukazuje navíc to, co se vyřizuje jen v něm.
Seznam se pokaždé spočítá z výzkumu, nic se do něj nezapisuje.

- **Hranice:** úkol, který čeká jen na svolení archivu a nemá snímky, patří k otázce archivu. Výzkum, který slouží
  jako archiv, nemá v seznamu úkoly ani místa.
- **Ovládání:** aplikace: oddíl **Čeká na vyřízení** · terminál: menu **Co čeká (n)**, stavový řádek **Čeká: N** ·
  stránka pro telefon: **Co čeká · N**.
- **Platí od:** výzkum 1.3.0. Seznam po místech vyřízení a v aplikaci od 1.14.0 (aplikace 3.11.0).
- **Od výzkumu 1.37.0:** snímky, které ukládá prohlížeč agenta ([R9.5](R9-archives.md#R9.5)), jsou práce agenta.
  Dokud je sezení agenta ukládá, úkol v seznamu není, ani v počtech, štítcích a oznámeních; aplikace Strom ho ukáže
  jako práci („agent ukládá snímky (k z n)“, [S4.1](S4-research-from-the-app.md#S4.1)). Na člověka čeká jen snímek,
  který prohlížeč zadržel, a ukládání, jehož sezení skončilo uprostřed ([R6.2.1](#R6.2.1)). Dřív zapsaná čekání se tak
  ukážou samy.

<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 src/ui/waiting-deleted-ui.ts, strings.ts deletedAsk · src/commands/sync.ts sync deleted · research:src/core/waiting.ts:1-12, waitingFor :303-460 (filtr :321), actsAsArchive (v1.15.0) · src/cli/menu.ts:234, :379 · CHANGELOG.cs.md 1.14.0 · app:src/ui/research-overview-ui.ts research.waiting · 1.37.0: research:81de7cdb src/core/waiting.ts savedByAgentNow (ne ve waitingFor ani v počtech; zadržený snímek a sezení, které už úkol nedrží, čekají na člověka), src/core/ownsave.ts agentSaveWait · aae8f1aa src/cli/menu-waiting.ts (terminál Co čeká bez snímků, které ukládá agent) · 1c8a4380 (vlastní čekání agenta na snímek je hned člověka) -->
- **Výzkum novější než 1.45.0 (aplikace novější než 3.40.0):** co se v aplikaci smazalo dřív, výzkum to jen poznamenal
  a dosud to má, čeká v jedné položce **Smazáno v aplikaci, ve výzkumu zůstává: N** (v terminálu „N údajů smazaných
  dříve v aplikaci Strom a dosud ve výzkumu – odvolat, nebo ponechat?“):
  - seznam uvádí osoby, údaje, děti, partnery, jména, poznámky a vyprávění, u každého den odeslání a zda to dokládá
    záznam. Je úplný; aplikace ukáže prvních 50 a **Ukázat všech N**. Pod ním je počet dalších nezapsaných změn ze
    stejných odeslání, u kterých už nejde dohledat, o co šlo;
  - předem není vybráno nic. **Odvolat vybrané** odvolá vybrané, ostatní ve výzkumu zůstanou a výzkum se na ně znovu
    nezeptá. **Ponechat vše** nechá všechno. Obojí vrátí **Zpět**;
  - co se mezitím odvolalo, v aplikaci vrátilo nebo už rozhodlo, v seznamu není. Archiv Stromu položku nemá;
  - terminál: **Co čeká** → položka, nebo `strom sync deleted`, `--take <klíč>`, `--keep`, `--undo`. Rozhoduje člověk,
    nikdy agent.
- **Výzkum novější než 1.46.0 (aplikace novější než 3.41.0):** chybí-li v odeslaném souboru víc než 10 osob a zároveň
  víc než desetina osob výzkumu, čeká jedna položka **V odeslaném souboru chybí N z M osob** (v terminálu „V souboru
  chybí N osob z M“) místo otázky na každou osobu:
  - obvykle jde o neúplnou kopii, ne o mazání. Do rozhodnutí se z výzkumu nic neodebere;
  - **Nechat všechny** ponechá všechny osoby a výzkum se na ně znovu nezeptá. **Projít jednotlivě** položí otázku na
    každou z nich. Odebrat všechny najednou nejde. **Zpět** odpověď vrátí, dokud se o žádné z těch otázek nerozhodlo;
  - další odeslání položku nahradí svou; jsou-li osoby v souboru zpátky, položka zmizí sama;
  - menší úbytek i odeslání ze starší aplikace se ptá po osobách jako dřív. Položku má i Archiv Stromu;
  - terminál: **Co čeká** → položka, nebo `strom sync missing`, `--keep`, `--each`, `--undo`. Rozhoduje člověk, nikdy
    agent.

<!-- zdroj: research:94e3711c src/core/missing.ts (MISSING_LIMIT 10, zároveň > 1/10), src/core/sync.ts people.missing, src/core/waiting.ts missingAskedItems, src/commands/sync.ts sync missing, src/cli/menu-waiting.ts decideMissing · app:78bdac63 src/ui/waiting-missing-ui.ts, strings.ts missingAsk -->

- **Výzkum novější než 1.47.0:** do položky **Smazáno v aplikaci, ve výzkumu zůstává** přijde jednou i to, co
  bylo v aplikaci přidané a zase zrušené dřív, než to výzkum do 1.46.0 stihl zapsat: údaj, osoba, dítě rodičů, další jméno, poznámka. Co dokládá pramen, co už
  člověk rozhodl a co je nejisté, se nenabízí. Po **Ponechat** se výzkum znovu neptá.

<!-- zdroj: research:b76a3f3a src/core/sync.ts (přidané a zrušené v aplikaci, než to výzkum do 1.46.0 zapsal; jednou) -->

<a id="R6.1.1"></a>
### R6.1.1 Počet a co je jen v terminálu

- Řádek **Čeká: N (z toho X jen tady v terminálu, Y čeká na odpověď)** dělí počet jako aplikace. Číslo aplikace je
  N bez položek jen pro terminál a bez odeslaných dotazů.
- Jen v terminálu jsou stromy poslané z aplikace (**Aplikace Strom**), otázky ke čtení snímků (**Čtení snímků**),
  rozpory (**K rozhodnutí – rozpory**, viz [R5](R5-conflicts.md)), hypotézy k rozhodnutí (od výzkumu 1.28.0; od 1.31.0
  je dostane i aplikace Strom, která je umí rozhodnout, [R6.3.4](#R6.3.4)) a mírnější podmínky archivu. V přehledu **Co čeká** jdou napřed pod
  nadpisem **Jen tady v terminálu (v aplikaci Strom nejsou)**, za nimi **I v aplikaci Strom**.
- Stránka pro telefon jen čte: bez položek jen pro terminál, s vyprávěním, napřed 20 položek, nejvýš 200 najednou.
  Píše **Rozhodnout jde na počítači v Přehledu výzkumu.**
- **Platí od:** výzkum 1.21.0. Stránka pro telefon od 1.18.0, zapamatovaný počet v menu od 1.22.0.
- **Od výzkumu 1.42.0 (aplikace 3.37.0):** rozpory z úprav dostane i aplikace Strom, která je umí rozhodnout
  (spárovaná s výzkumem, [R5.6.4](R5-conflicts.md#R5.6.4)); v terminálu jsou pak pod **I v aplikaci Strom**. Výzkum je
  posílá jen té verzi aplikace, kterou zná. V Archivu Stromu a ve výzkumu, který čeká na agenta, dostane aplikace,
  která to umí, i rozpory mezi prameny; rozhodují se po jednom ([R5.6.7](R5-conflicts.md#R5.6.7)).
- **Od výzkumu 1.42.0:** odložené soubory knihy ([R9.5.1](R9-archives.md#R9.5.1)) se do čísla **jen tady v terminálu**
  nepočítají; aplikace Strom je vyřizuje u knihy.

<!-- zdroj 1.42.0 (odložené soubory): research:5d187c35 src/core/waiting.ts TERMINAL_ONLY bez aside, waitingFor aside bez terminalOnly (aplikace: /status books.aside) · dirigent:spec/175 K3.1 -->
<!-- zdroj 1.42.0: research:c8e74f30, 11208e18 src/core/live.ts conflictsApp (rozpory v /status.waiting jen aplikaci, kterou zná: stromapp.ts APP_DECIDES_HERE) · src/core/waiting.ts:757 · app:6f4029cf src/research-waiting.ts waitingSection (conflict → decide) -->
<!-- zdroj: research:src/core/waiting.ts:127 TERMINAL_ONLY, :139 waitingSplit, :149 waitingLine · src/cli/menu-waiting.ts:215-232 · src/core/waitkept.ts · src/core/phone-watch.ts WAITING_SHOWN, WAITING_ASKED · assets/lang/cs.json ui.waiting.split*, ui.wait.only.head, ui.phone.page.waiting.where -->

<a id="R6.2"></a>
## R6.2 Úkol čeká na člověka

Když agent nemůže pokračovat bez člověka, nastaví úkol na čekání a neosobně napíše, co je potřeba. Druh čekání
určuje oddíl, skupinu a možné akce: **snímky**, **ověřit web**, **svolení archivu**, **dopis**, **rodina**,
**web**, **jiné**.

- **Hranice:** `--kind` bere jen `letter`, `family`, `web`, `other`; snímky a ověření webu mají vlastní volby, které
  spolu nejdou. Bez `--kind` se druh odvodí ze slov: otázka na člověka je **rodina**, jinak rozhodne první věta,
  potom celý text, když jmenuje právě jeden druh; jinak **jiné**. Text oslovující člověka výzkum odmítne. Nové
  nastavení čekání smaže předchozí i značku odeslání.
- **Ovládání:** terminál: `strom task wait T… --on "<co>" --kind <druh> --to "<komu>" --request notes/<soubor>
  --url <adresa>`, dodatečně `strom task edit T… --kind --to --request`.
- **Od výzkumu 1.26.0:** `--kind images` u `--images` a `--kind check` u `--check` se bere jako opakování, ne chyba.
- **Platí od:** výzkum 1.0.0. Druhy, `--to` a `--request` od 1.14.0.
- **Od výzkumu 1.39.0 (prohlížeč agenta napřed):** agent nezapíše čekání u adresy nebo knihy archivu, kam jeho
  prohlížeč smí (svolení **přes prohlížeč**) a je připravený, dokud tam jeho prohlížeč v tomto sezení neotevřel
  žádnou stránku. Příkaz se odmítne, nic se nezapíše a agent slyší cestu přes svůj prohlížeč: uložit nebo přečíst
  snímky, najít svazek a jeho odkaz. Čekání se zapíše, když tam prohlížeč byl a nešlo to (kontrola, zda je u počítače
  člověk, přihlášení, archiv ho zastavil), nebo když prohlížeč připravený není. Dopisu a rodiny se to netýká, ani
  čekání na prohlížeč (`--browser`, [R6.2.3](#R6.2.3)).
- **Od výzkumu 1.49.0:** neuložené snímky, nepřipojený prohlížeč agenta a archiv, který neodpovídá, na člověka hned
  nečekají: strom úkol odloží a zkusí ho znovu sám. Zeptá se, až když se to nepovede ani naposledy
  ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:c1e80a1b, b3ee2b79, d45b142a src/core/putoff.ts, src/core/putaside.ts -->
<!-- zdroj: research:src/commands/tasks.ts:975-1050 task wait, :497-520 waitOptions, :392-417 stateChange · src/core/model.ts:540 WAIT_KINDS · src/core/waitkind.ts:150 waitKindOf (ASK_USER, firstClause) · assets/method/waiting.md · 1.39.0: research:165dd211 src/commands/tasks.ts refuseOwnBrowserWait (isAgent; ne letter/family; bookBrowserArchive permitted; browserState ready; currentSession; siteAskedSince, lastTabOn; task.wait-own-browser), src/core/metrics.ts siteAskedSince · CHANGELOG.cs.md 1.39.0 (agent už takové snímky či stránky nenechá na člověku dřív, než tam zkusí svůj prohlížeč) -->

<a id="R6.2.1"></a>
### R6.2.1 Snímky uložené ručně

- Výzkum připraví složku v `inbox/` sdílené složky. Soubor nese číslo snímku (`9.jpg`, `9a.jpg`).
- Po uložení snímků do výzkumu se úkol probudí s poznámkou, které snímky chybí ([R6.7.2](#R6.7.2)).
- **Ovládání:** terminál: `strom task wait T… --images B…:<od>-<do>`, potom `strom media add --inbox`; v **Co čeká**
  **Otevřít složku (uloženo M/N)**. Aplikace: **Otevřít složku** (od aplikace 3.23.0; dřív **Složka**).
- **Seznam v terminálu** (výzkum novější než 1.46.0): `strom task manual` vypíše úkoly, které čekají na soubory uložené
  ručně do složky: co udělat, odkaz, knihu, čísla snímků, složku, název souboru a stav (co ve složce leží, co chybí, co
  už výzkum má). `--short` dá jeden řádek na úkol: číslo, web, chybějící snímky a co udělat. S čísly úkolů
  (`strom task manual T0001`) přidá proč, kde, cíl a poznámky. Úkoly s webem, ale bez složky jen spočítá. Jen čte.
  S `--all` přidá i ostatní čekající úkoly podle toho, na co čekají (web bez složky, dopis nebo e-mail, rodina, jiné):
  co zjistit, odkaz, osoby a knihy, co je známo a jak se zapíše odpověď. Úkol, který udělá jen člověk, je označen;
  odeslané žádosti, weby k ověření a svolení archivů jen spočítá.
- Archivy jen přes prohlížeč, snímky z aplikace a co udělá člověk: [R9.6](R9-archives.md#R9.6), [R9.9](R9-archives.md#R9.9).
- **Od aplikace 3.30.0:** otevřená položka v aplikaci začíná blokem **Dodat** (které snímky a do které složky) s kroky
  **Web archivu ↗** → **Otevřít složku knihy** nebo **Otevřít složku** → **Mám snímky**
  ([S4.4.7](S4-research-from-the-app.md#S4.4.7)).
- **Od výzkumu 1.35.0:** čekání na snímky zapsané jinak (snímky jen ve slovech, víc knih, kniha, kterou výzkum
  nemá) `strom task wait` nezapíše a `strom task audit` takové úkoly najde a opraví ([R6.9](#R6.9)).
- **Od výzkumu 1.37.0:** soubor, ze kterého nejde poznat číslo snímku (`000.jpg`), ostatní snímky nezdrží: zůstane
  ležet a ohlásí se jednou. Soubory pojmenované jinak (podle aktů, `001-004.jpg`) se převezmou v pořadí složky, když se
  20 minut nic dalšího neuloží; úkol, ke kterému přišla jen část snímků, se po stejné době vrátí s tím, co přišlo a co
  chybí ([R9.6](R9-archives.md#R9.6)).
- **Od výzkumu 1.37.0:** čekání na snímky, které ukládá prohlížeč agenta, říká člověku jen dvě věci: snímek zadržený
  prohlížečem („v prohlížeči povolit stahování více souborů z webu …“) a ukládání zastavené koncem sezení („ukládání
  přes prohlížeč agenta zastaveno na snímku 12 knihy B0003 …: sezení agenta skončilo – pokračuje v něm příští sezení;
  nebo snímky 12-15 uložit ručně z … do složky úkolu“). Platí to i pro čekání zapsaná starším výzkumem. Když
  překážka pominula, vrátí člověk úkol agentovi ([R6.7.3](#R6.7.3)).
- **Od výzkumu 1.39.0:** ukládání zastavené koncem sezení se vrátí agentovi samo na začátku jeho příštího sezení
  ([R6.7.3](#R6.7.3)); v **Co čeká** zůstane, až když se úkol za 24 hodin vrátil už 3×. Snímek, z jehož uložení nic
  nebylo, uloží znovu agent; na povolení stahování se nečeká ([R9.5](R9-archives.md#R9.5)).
- **Od výzkumu 1.40.0:** když by snímky z archivu jen přes prohlížeč uložil agent sám po jednom kroku (rozšíření
  Claude in Chrome, svolení „přes prohlížeč“, nebo Claude Code místo agenta, jehož prohlížeč strom nehlídá), řekne
  ten krok **Co čeká**, `strom status` i `strom doctor` ([R9.4.3](R9-archives.md#R9.4.3)). U Codexu jen to, že se
  snímky ukládají ručně.
- **Platí od:** výzkum 1.0.0. Probuzení po uložení od 1.15.0.
- **Od výzkumu 1.49.0:** ani snímek zadržený prohlížečem nečeká na člověka hned. Úkol se odloží a zkusí znovu; do **Co
  čeká** přijde až po posledním pokusu, s volbou povolit stahování, nebo uložit snímky ručně
  ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:43ad920c, c1e80a1b src/core/saveagain.ts -->
<!-- zdroj: research:src/core/manualtasks.ts manualTask, manualTasks (noFolder) · strom help task manual -->
<!-- zdroj: research:fd3172b6 src/core/browserfix.ts browserFix, browserFixWords · src/commands/tasks.ts fixOf · src/cli/menu-waiting.ts browserFixHere · dirigent:spec/156 -->
<!-- zdroj: research:62e335eb, 6fee0f71 src/core/inboxwait.ts (000.jpg jednou, pořadí složky po 20 min, částečný příchod) · 81de7cdb src/core/waiting.ts waitOnNow, ownSaveSaid (browser.wait.held, browser.wait.stopped) · 1.39.0: research:9cdc7b7e src/core/retry.ts resumeStoppedSaves (retryLimit), src/commands/session.ts resumeStopped · 48d079a1, 476f065d src/commands/media.ts heldSaves (savedNothing), src/core/waiting.ts ownWaitNow · src/commands/tasks.ts:1000-1025 (--images, inbox) · src/commands/media.ts:135-170 wakeWaiting · assets/method/waiting.md · app:src/research-waiting.ts:251 waitingActions (folder) · src/ui/research-overview-ui.ts:1023, src/ui/waiting-task-ui.ts:231 · src/strings.ts waitingTask.openFolder -->

<a id="R6.2.2"></a>
### R6.2.2 Ověřit web

Úkol čeká, až se člověk podívá na stránku, kterou agent sám neotevře. Odpověď je **Jde to – kniha i snímky jsou
vidět**, **Jen prohlížet** nebo **Nejde to**, s nepovinnou poznámkou.

- **Hranice:** `--check` vyžaduje hledání zapsané v tomto sezení nebo u úkolu, které jmenuje stejný web. Odpovídá
  jen člověk ([R6.6](#R6.6)). Položka patří mezi **rozhodnutí**, ne mezi **web**.
- **Ovládání:** terminál: `strom task wait T… --check <adresa> --on "<co>"`; v **Co čeká** **Co tam je?**,
  `strom task wake T… --check=works|view|no`.
- **Platí od:** výzkum 1.14.0
- **Od výzkumu 1.42.0 (aplikace 3.37.0):** odpověď jde dát i v aplikaci Strom spárované s výzkumem
  ([R5.6.2](R5-conflicts.md#R5.6.2)), na počítači i na zařízení domácí sítě ([S5.12](S5-phone.md#S5.12)), bez
  terminálu:
  - v položce **Co tam je?** tři volby výzkumu, pole **Poznámka pro výzkum (nepovinná)** a **Odeslat odpověď**;
    nespárovaná aplikace má **Spárovat a odeslat** a nejdřív se spáruje kódem z okna **Strom**. Odkaz na ověřovanou
    stránku zůstává;
  - výzkum odpověď zapíše jako `strom task wake T… --check=… --answer "…"` v terminálu člověka: odpověď je u úkolu
    s tím, že přišla z aplikace Strom (ze zařízení i s jeho jménem), a úkol se vrátí do fronty („Kontrola uložena,
    úkol je zpět ve frontě.“);
  - položka, která se mezitím změnila jinde, se nezapíše: „T… se mezitím změnil jinde. Nic se nezapsalo.“ Úkol, který
    už nečeká: „T… teď na žádnou odpověď nečeká. Nic se nezapsalo.“;
  - **Hlídá kód:** odpověď jde jen přes spárování. Žádost na most jen s jeho adresou (může ji mít i agent) výzkum
    odmítne: „T… se vyřizuje v terminálu přes svůj odkaz, nebo v aplikaci Strom spárované na tomto počítači. Nic se
    nezapsalo.“;
  - se starším výzkumem má položka dál odkaz do terminálu.

<!-- zdroj 1.42.0: research:5d187c35 src/core/checkapp.ts checkAsk (check works|view|no, text ≤ ANSWER_MAX, expect; 404 waiting.none, 409 waiting.changed, 409 waiting.no-check → argv task wake --check --answer --expect), src/core/live-here.ts device/check/<T>, src/core/device-gateway.ts (akce check, device.actions waiting.check), src/core/live.ts POST /waiting/T {do:check} → 403 check.link, features waiting.check · assets/lang/cs.json ui.check.refused.* · app:5d40004f src/ui/waiting-answer-form.ts (check: checkPick, checkNoteLabel, answerSend), src/ui/waiting-task-ui.ts waitingAnswerTexts (pairSend bez spárování), src/research-link.ts waiting-check (DEVICE_ALLOWS waiting.check) · strings.ts live.waitingTask.check*, conflict.pairSend · dirigent:spec/175 K1.1–K1.4 -->

<!-- zdroj: research:src/commands/tasks.ts:439-470 checkUrl (task.check-search) · src/core/model.ts:510 CHECK_ANSWERS · src/core/waiting.ts:51-65 SECTION · src/cli/menu-waiting.ts:637 checkSite -->

<a id="R6.2.3"></a>
### R6.2.3 Čeká na prohlížeč agenta

Úkol potřebuje prohlížeč agenta k archivu jen přes prohlížeč člověka ([R9.5](R9-archives.md#R9.5)), ale žádný
prohlížeč není připojený, nebo je jich připojeno víc a žádný není na tomto počítači. Úkol pak čeká na prohlížeč, ne
na ruční uložení snímků.

- **Hlídá kód:**
  - `strom task wait T… --browser none` (žádný připojený): text čekání napíše strom sám, „prohlížeč agenta – teď žádný
    připojený; úkol se vrátí sám, jakmile prohlížeč v tomto výzkumu otevře stránku“. Úkol se vrátí do fronty sám po
    první stránce, kterou prohlížeč agenta (Claude in Chrome) v tomto výzkumu otevře, v kterémkoli sezení; nebo ho
    vrátí člověk z Co čeká (**Vrátit agentovi**, [R6.7.3](#R6.7.3)). Od člověka nic potřeba není;
  - `strom task wait T… --browser "A|B"` (víc připojených, žádný na tomto počítači): úkol čeká na odpověď člověka,
    „Který prohlížeč má agent používat: A / B? (žádný z nich není na tomto počítači; odpověď se pro tento počítač
    zapamatuje)“. Názvy jsou ty, které uvádí seznam připojených prohlížečů, nejméně dva, každý nejvýš 200 znaků;
  - odpověď musí jmenovat jeden z nabízených prohlížečů: stejný název bez ohledu na velikost písmen a diakritiku,
    nebo jednoznačnou část názvu. Jinak se odmítne a nic se nezapíše. Volba se uloží jako nastavení tohoto počítače
    `browser.name` a vrátí do fronty i ostatní úkoly výzkumu, které na volbu čekaly. Brief agenta pak tento prohlížeč
    vybere, když je připojený;
  - `--browser` nejde spolu s `--images` ani `--check` a nepotřebuje `--on`. Druh čekání je **jiné**. Nové čekání
    úkolu čekání na prohlížeč smaže.
- **Jen metodika:** prohlížeč jiného počítače agent sám nevybere, může u něj někdo pracovat. V automatickém sezení:
  víc připojených, vybere `browser.name`, jinak prohlížeč na tomto počítači, jinak místní; žádný z nich, čeká
  `--browser "A|B"`; žádný připojený, čeká `--browser none`; pak sezení skončí. V chatu se agent zeptá člověka.
- **Ovládání:** terminál: `strom task wait T… --browser none|"<název>|<název>"`, odpověď v **Co čeká** nebo
  `strom task wake T… --answer "<název>"`; `strom config set browser.name "<název>"` a `strom config unset
  browser.name` (agent se zeptá znovu), obojí jen člověk. Aplikace: odpověď u položky v Čeká na vyřízení.
- **Platí od:** výzkum 1.39.0
- **Od výzkumu 1.49.0:** úkol s `--browser none` se odloží a strom ho zkusí znovu sám, i když prohlížeč mezitím žádnou
  stránku neotevřel. Jakmile ji v tomto výzkumu otevře, vrátí se hned všechny takové úkoly. Po posledním pokusu přijde do
  **Co čeká** jediná otázka za celý výzkum: připojit prohlížeč agenta ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:b3ee2b79, d45b142a src/core/putaside.ts · cs.json browser.none.later -->
<!-- zdroj: research:e8050986 src/commands/tasks.ts task wait --browser (awaitsBrowser, none|"A|B", ≥ 2 názvy, ≤ 200 znaků, ne s --images/--check, wait.kind other, browserWaitSaid), task wake --answer (chosenBrowser, task.browser-name, saveUserConfig browserName, ostatní waitsForBrowser(true) zpět), stateChange (awaitsBrowser smazáno) · src/core/browserwait.ts waitsForBrowser, chosenBrowser (foldText, jednoznačná část), wakeBrowserWaits · src/core/chromehook.ts answerChromeEvent (post, ne app ani codex → wakeBrowserWaits) · src/core/retry.ts retryOf (awaitsBrowser bez názvů → retry.browser; s názvy ne) · src/core/config.ts browser.name (kind text) · src/commands/setup.ts requireHuman browser.name · src/brief/brief.ts browserRules (chosen, --browser) · assets/lang/cs.json browser.none, browser.which, retry.browser · test/cli/browser-wait.test.ts -->

<a id="R6.3"></a>
## R6.3 Rozhodnutí

Oddíl **rozhodnutí** sbírá otázky, které zdržují agenta: svolení archivu, stahovače k potvrzení, mírnější
podmínky, ověřit web, vyprávění, místo (viz [R4](R4-places.md)), rozpor (viz [R5](R5-conflicts.md)), hypotézu (viz [R6.3.4](#R6.3.4)), stromy
z aplikace, čtení snímků a návrh znění přepisu (skupina **K rozhodnutí – přepisy**, viz
[R3.4.1](R3-verification-and-citation.md#R3.4.1)). Rozhodnutí jdou v seznamu první.

- **Ovládání:** terminál: **Co čeká** → položka; `strom allow archive --way`, `strom place answer`,
  `strom conflict resolve`, `strom media calibrate --answer`.
- **Platí od:** výzkum 1.14.0. Rozpory od 1.20.0, místa od 1.25.0, hypotézy od 1.28.0, přepisy od 1.29.0.

<!-- zdroj: research:src/core/waiting.ts:51-65 SECTION, :75 DECIDE_RANK · src/cli/menu-waiting.ts:486 decideConflictHere, :518 decidePlace, :712 decideTune · CHANGELOG.cs.md 1.20.0, 1.25.0 · 1.29.0: src/core/waiting.ts:375-390 (kind transcript, section decide, wait.group.transcripts) -->

<a id="R6.3.1"></a>
### R6.3.1 Svolení archivu

- Na archiv, o kterém nikdo nerozhodl, se strom předem neptá: jde výchozí cestou
  ([R9.2](R9-archives.md#R9.2)). Otázka vznikne, až když pokračovat jde jen s pomocí člověka: připojit prohlížeč,
  přihlásit se, projít kontrolou webu nebo v prohlížeči povolit stahování více souborů.
- Je to jedna otázka za celý archiv. Úkoly pod ní čekají bez vlastní položky a po odpovědi se vrátí samy; po
  připojení prohlížeče při dalším začátku práce. Odpovědi: pomoc je hotová a pokračuje se, jen ručně, nebo nechat
  být.
- Stahovače ke schválení jsou ve skupině **Stahovače**.
- Rozhodnutí probudí úkoly čekající na tento archiv ve všech výzkumech na počítači. Při volbě **Jen ručně – snímky
  se uloží do připravené složky** čekají dál úkoly na ručně uložené snímky. Úkol **ověřit web** se neprobudí nikdy.
- **Ovládání:** terminál: Co čeká, `strom allow archive <web> --done` (pomoc je hotová) nebo `--way`, menu archivů.
  Aplikace: odkaz do terminálu.
- **Platí od:** výzkum 1.14.0; bez otázky předem a jedna otázka za archiv ve výzkumu novějším než 1.46.0. Do verze
  1.46.0, a s nastavením `archive.way ask` dál, čeká úkol na rozhodnutí hned, když stahování na takový archiv narazí
- **Od výzkumu 1.49.0:** otázka stojí pod webem, na kterém kniha je, ne pod archivem knihy. Web, který knihy jen
  eviduje a snímky nemá, se neotevírá: **Co čeká** místo toho nabídne **Nechat najít adresy knih v jejich archivu
  (úkol pro agenta)**. Nic se tím nepovolí. Terminál: `strom recordset catalog <web>` (jeden úkol, nejvýš 20 knih)
- **Od výzkumu 1.49.0:** když agentovi chybí rozšíření prohlížeče, otázka se ukáže až po době, za kterou strom vyčerpá
  své pokusy (bez jiného nastavení po víc než dni). U agenta, jehož prohlížeč strom nehlídá, se ukáže hned. Přihlášení,
  kontrola, zda je u počítače člověk, a souhlas archivu se neodkládají ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:src/core/archivewait.ts quietUntil (trouble browser, saveAgainMinutes; agent-without-browser hned) -->
<!-- zdroj 1.49.0: research:789b49d0 src/core/catalogs.ts ADDRESS_BOOKS 20 · assets/lang/cs.json ui.archive.floor.catalog.* · strom help recordset catalog -->

<!-- zdroj (novější než 1.46.0): research:c48ac36d src/core/terms.ts autoWay, src/core/archivetrouble.ts, browsernext.ts · cs.json ui.archive.trouble.* · dirigent:spec/205 -->
<!-- zdroj: research:src/core/archivewait.ts:188-215 wakeForArchive (way "manual", check :205), waitingForDecision · src/core/waiting.ts:303-340 · assets/lang/cs.json wait.group.takeover -->

<a id="R6.3.2"></a>
### R6.3.2 Vyprávění ke schválení

- V seznamu je jen nová verze už schváleného vyprávění, ve skupině **Příběhy**. Volba: **novou verzi, místo
  staré** nebo **nechat staré (nová verze se zahodí)**.
- **Ovládání:** aplikace: **Nová verze vyprávění**, **Porovnat**, rozhodnutí odkazem do terminálu. Terminál:
  **Které vyprávění má mít rodinná kniha?**, `strom story approve|discard`.
- **Platí od:** výzkum 1.14.0
- **Od výzkumu 1.26.0:** rozhoduje jen člověk; agentovi výzkum `strom story approve|discard` odmítne ([R6.6](#R6.6)).
- **Od výzkumu 1.38.0:** stejně i nová verze vyprávění o domě: „Nová verze vyprávění o domě <dům> – schválené zůstává
  až do rozhodnutí“, v aplikaci 3.33.0 „Vyprávění o domě <číslo> čeká na schválení“ s odkazem na stránku domu
  ([S10.14](S10-houses.md#S10.14)). První koncept vyprávění o domě v seznamu není; schvaluje se na stránce domu.

<!-- zdroj: research:src/core/stories.ts:169 storiesToApprove · src/core/waiting.ts:369-390 · src/cli/menu-waiting.ts:686 decideStory · src/commands/story.ts:102-134 · app:src/ui/story-compare-ui.ts · 1.38.0: research:100aee43 src/core/waiting.ts (story s house, skupina stories, jen nová verze; APP_SHOWS_HOUSE_STORY), assets/lang/cs.json ui.waiting.story.house · app:3473602e strings.ts houses.storyWaiting -->

<a id="R6.3.3"></a>
### R6.3.3 Větve mimo linie

- Rostoucí větev mimo linie dostane otázku ve skupině **Větve mimo linie** ([R2.3.2](R2-lines-and-queue.md#R2.3.2)):
  **Přidat k linii**, **Založit linii**, **Nechat, jak je**, **Nezkoumat**.
- **Hranice:** odpovídá jen člověk ([R6.6](#R6.6)).
- **Ovládání:** terminál: **Co čeká** → položka, `strom offline answer`.
- **Platí od:** výzkum 1.26.0

<!-- zdroj: research:HEAD src/core/waiting.ts:428-451 (group branches) · src/cli/menu-waiting.ts decideBranch · assets/lang/cs.json:2359 wait.group.branches -->

<a id="R6.3.4"></a>
### R6.3.4 Hypotézy k rozhodnutí

- Hypotéza, jejíž rozhodnutí agent navrhl ([R10.3.1](R10-people-and-hypotheses.md#R10.3.1)), čeká ve skupině
  **Hypotézy k rozhodnutí**: otázka, verze a návrh („Návrh: varianta B – …“). Volba: **Rozhodnout podle návrhu**,
  **Rozhodnout jinak** (jiná verze, nebo žádná, s důvodem), **Nechat, jak je (návrh nepřijat)**.
- Za návrhy čekají otevřené hypotézy bez návrhu. Volba: **Rozhodnout** (verze, nebo žádná, s textem rozhodnutí),
  **Nechat otevřenou**. Ponechaná hypotéza se v Co čeká znovu ukáže, až agent navrhne, jak ji rozhodnout.
- Rozhodnutá nebo zrušená hypotéza otevřená z menu nabízí **Změnit rozhodnutí**: nový text rozhodnutí je povinný
  a je zároveň důvodem změny. Rozhodl-li ji agent, stojí u ní **Rozhodl agent (den).**
- **Hranice:** platí, když hypotézy rozhoduje člověk (uložená volba **Rozhoduje člověk**; bez uložené volby rozhoduje
  AI, [R10.3.2](R10-people-and-hypotheses.md#R10.3.2)); rozhoduje jen člověk ([R6.6](#R6.6)). Čeká-li 10 a více
  otevřených hypotéz, aplikace v **Co ví výzkum** nabídne přepnutí na **Rozhoduje AI** (potvrdí se v aplikaci, se
  starším výzkumem v terminálu). Při **Rozhoduje AI** agent rozhodne sám, co citovaný záznam dokládá, a čekají jen
  jeho návrhy (rozhodnutí, které sám udělat nesmí). Aplikace Strom, která hypotézy umí rozhodnout, skupinu ukáže taky
  ([S3.5.2](S3-what-the-research-knows.md#S3.5.2)); starší aplikace ji nedostane ([R6.1.1](#R6.1.1)). V Archivu Stromu
  skupina není.
- **Ovládání:** terminál: **Co čeká** → položka, `strom hypothesis decide H… --proposed | --keep-open`. Tytéž volby
  jsou v revizi osoby: **Rozšířit výzkum** → **Revize osoby** → **Hypotézy o osobě (n)**.
- **Aplikace novější než 3.42.0 s výzkumem novějším než 1.47.0:** **Rozhodl agent** ukáže skutečný počet a všechna
  rozhodnutí, po 20 až k nejstaršímu; **Zpět** jde i u nejstaršího.
  - hledání jde přes všechna: znění (i předchozí), důvod, jména osob, číslo úkolu a osoby; bez shody „Žádné rozhodnutí
    neodpovídá.“;
  - **Co agent udělal** výběr zúží: **Ponecháno**, **Znění upraveno**, **Vzdáno**, **Sloučeno**, **Obnoveno**;
  - když výzkum neběží, „Starší rozhodnutí se ukážou, až výzkum poběží.“
- **Platí od:** výzkum 1.28.0
- **Od výzkumu 1.29.0:** i otevřené hypotézy bez návrhu (**Rozhodnout**, **Nechat otevřenou**), **Změnit
  rozhodnutí** a volba **Kdo rozhoduje hypotézy**.
- **Od výzkumu 1.42.0 (aplikace 3.37.0):** spárovaná aplikace rozhodne hypotézu bez terminálu, s nepovinným důvodem,
  i víc najednou ([R10.3.3](R10-people-and-hypotheses.md#R10.3.3), [R5.6.4](R5-conflicts.md#R5.6.4)).

<!-- zdroj: research:src/core/waiting.ts (kind hypothesis, section decide, DECIDE_RANK 0, open: priority -1 a hypothesesOpen jen při person, leftOpen, TERMINAL_ONLY hypotheses, actsAsArchive) · src/cli/menu-waiting.ts decideHypothesis (proposed / open / decided) · src/cli/menu-research.ts:532 · assets/lang/cs.json wait.group.hypotheses, ui.wait.hypothesis.proposed/accept/other/keep/decide/keepOpen/change/byAgent · CHANGELOG.cs.md 1.29.0 · src/cli/wizard.ts 5c (doporučení) · app:src/ui/person-research-ui.ts HYPOTHESES_OFFER_MIN -->

<!-- zdroj: app:9bb579fc, 77536d53, b5a331ed src/strings.ts reconsider.decided (filter, po 20, hledání) · research:da917b8b, 271617c8 -->

<a id="R6.3.5"></a>
### R6.3.5 Přišlo to z rodokmenu?

- Odeslání z aplikace Strom, které přidalo hodně lidí zapsaných jako úpravy člověka, čeká ve skupině **Aplikace
  Strom** s otázkou, zda přišlo z rodokmenu (import, sloučení). Volba: **Ano, z rodokmenu** (údaje přejdou z ✓ na ○○,
  hodnoty zůstanou), **Ne, zapsáno ručně** (nic se nemění, otázka už nepřijde). Kdy se ptá a co přesně se změní, je
  v [S6.10.1](S6-tree-from-another-program.md#S6.10.1).
- **Hranice:** odpovídá jen člověk ([R6.6](#R6.6)); ptá se i výzkum, který slouží jako archiv.
- **Ovládání:** aplikace: **Čeká na vyřízení**; terminál: **Co čeká** → položka, `strom sync as-import I… --apply |
  --own`.
- **Platí od:** výzkum 1.38.0

<!-- zdroj: research:dec54543 src/core/waiting.ts (kind import, group app, section decide), src/cli/menu-waiting.ts (sync as-import --apply|--own) · assets/lang/cs.json ui.waiting.import, ui.wait.kind.import · app:strings.ts live.importAsk -->

<a id="R6.3.6"></a>
### R6.3.6 Úkoly k přehodnocení

Úkoly, které změna ve stromu označila k přehodnocení ([R2.2.5](R2-lines-and-queue.md#R2.2.5)), čekají ve skupině
**Úkoly k přehodnocení**. Terminál ji ukáže jako jednu položku s počtem a příkazem („3 úkoly k přehodnocení po změně
ve stromu: strom task list --review“), aplikace Strom úkol po úkolu.

- **V aplikaci:** **K vyřízení** → **Úkoly k přehodnocení** („5 úkolů · 3 s návrhem agenta“). U každého úkolu jeho
  znění, kdy byl založen, co se od té doby změnilo (**Od založení:** „Hypotéza H… rozhodnuta: …“, „Rozpor X…
  vyřešen“, „Osoby sloučeny: …“, „Osoba odpojena: …“, „Stejný úkol: T…“, „Údaj doložen: …“, „Kniha prohledána bez
  nálezu: …“) a návrh agenta s důvodem (ponechat, vzdát, upravit znění s **Nové znění:**, sloučit s T…, obnovit).
  - **Volby:** první je návrh agenta, pak ostatní: **Ponechat**, **Vzdát**, **Upravit znění**, **Sloučit s T…**;
    u vzdaného úkolu **Obnovit** a **Nechat vzdaný**. Úkol bez návrhu: „Bez návrhu – Přehodnotit agentem, nebo
    rozhodnout rovnou.“;
  - **víc naráz:** vybrané úkoly (**Co s vybranými**) a **Vše podle návrhu** s potvrzením „Provést návrhy u 5 úkolů?
    … · Přeskočí se 1.“ Úkol člověka a úkol bez návrhu se přeskočí. Výběr jde jen v jedné skupině (rozpory,
    hypotézy, nebo úkoly k přehodnocení);
  - **úkol člověka** má štítek „úkol člověka – zůstává ve frontě“; jeho vzdání se ptá: „Vzdát úkol člověka T…?
    Zmizí i z fronty.“;
  - každé rozhodnutí jde vrátit (**Zpět**); když se úkoly mezitím změnily: „Vrátit už nejde: úkoly se mezitím
    změnily.“ Na úkolu, na kterém agent právě pracuje, se rozhoduje, až skončí.
- **Přehodnotit agentem** s odhadem („asi 3–7 min“) založí běh agenta. Když v terminálu výzkumu nic neběží, spustí
  ho rovnou tam („Přehodnocení se spouští v terminálu výzkumu…“); jinak běh čeká („Přehodnocení čeká na spuštění…“)
  a **Spustit teď** ho pustí v terminálu výzkumu. Během běhu „Přehodnocuje se 2 z 5“ (u úkolu „Agent ho teď
  přehodnocuje…“) a **Zastavit**; přehodnocení, které výzkum spustil sám, „Výzkum přehodnocuje sám před další
  prací: 2 z 5“. Na konci „Návrhy k 5 úkolům jsou hotové.“ Výzkum bez agenta: „tento výzkum teď agenta nemá“.
- **Rozhoduje-li agent** (aplikace novější než 3.41.0 s výzkumem novějším než 1.46.0; kdo rozhoduje a co zůstává
  vždy na člověku: [R2.2.5](R2-lines-and-queue.md#R2.2.5)):
  - do čekajících, i na telefonu, se počítají jen úkoly, které čekají na člověka; u ostatních stojí „2 rozhodne agent“
    a „Rozhodne agent při dalším běhu; rozhodnout jde i hned.“;
  - návrh, u kterého si agent není jistý, má „Agent si není jistý:“ a důvod;
  - **Rozhodl agent** je sbalený seznam hned za skupinou, od nejnovějšího, nejvýš 100 úkolů. Nic z něj nečeká. U každého
    úkolu je, jak dopadl (**ponecháno**, **znění upraveno**, **vzdáno**, **sloučeno s T…**, **obnoveno**), důvod
    agenta a den; u upraveného znění i změna slov;
  - **Zpět** vrátí úkol mezi **Úkoly k přehodnocení** s návrhem agenta a štítkem „rozhodnutí agenta vráceno – rozhoduje
    člověk“. Když se úkol od té doby změnil: „Vrátit už nejde: úkol se od té doby změnil.“
- **Jinde v aplikaci:**
  - **Fronta** řekne „Mimo frontu do přehodnocení: 5“ s **Ukázat ›**; úkol člověka, který ve frontě zůstává, má
    štítek **k přehodnocení**;
  - **Tabulka:** bublina osoby vypíše její úkoly k přehodnocení se štítkem **k přehodnocení** a **Přehodnotit ›**;
  - karta rozhodnuté hypotézy: „Rozhodnutí označilo 3 úkoly k přehodnocení ›“ otevře skupinu;
  - **telefon a další zařízení:** skupina **K přehodnocení** v **Čeká** s **Vše podle návrhu** a volbami u úkolů;
    běh agenta jen na počítači („Přehodnotit agentem jde na počítači s výzkumem.“).
- **Hranice:** s výzkumem do 1.46.0 rozhoduje jen člověk a agent jen navrhuje. Aplikace starší než 3.39.0 dostane jen položku s příkazem do
  terminálu. Výzkum starší než 1.44.0 úkoly neoznačuje a skupina není. V Archivu Stromu skupina není.
- **Ovládání:** aplikace: **K vyřízení** → **Úkoly k přehodnocení**; terminál: **Co čeká**, `strom task review`
  ([R2.2.5](R2-lines-and-queue.md#R2.2.5)).
- **Platí od:** výzkum 1.44.0 s aplikací 3.39.0; **Rozhodl agent** výzkum novější než 1.46.0 s aplikací novější než
  3.41.0

<!-- zdroj (rozhodl agent): app:b2a8e554 src/ui/review-waiting-ui.ts (reviewTodoCount, reviewDecidedOf, reviewDecidedRow, reviewDecidedUndo), strings.ts research.reconsider.sumAgent, byAgentNext, unsure, returned, decided.* · research:6a3a7d2f src/core/taskreview.ts DECIDED_MAX 100, forPerson · dirigent:spec/194 K6.6 -->
<!-- zdroj: research:14b7bc31 src/core/waiting.ts (W-review, wait.group.review, section decide; ne v archivu; APP_READS_REVIEW) · assets/lang/cs.json review.waiting · app:af618ee2, 3399dcde, a7bedeb3, 7231e600, 3a4d8971, fc5d2c76, 1dfba24f src/ui/review-waiting-ui.ts (volby podle návrhu :1070–1088, Vše podle návrhu, askHuman), src/ui/table-view/table-research-bubble.ts (reconsider), src/ui/person-research-ui.ts cardLine, src/ui/phone-research-ui.ts, src/ui/phone-review.ts · strings.ts research.reconsider.*, decideOneGroup · CHANGELOG.cs.md 3.39.0 „Odpověď na úkol a úkoly k přehodnocení v aplikaci“ -->

<a id="R6.4"></a>
## R6.4 Skupiny a pořadí

Každá položka patří do skupiny podle místa, kde se vyřizuje: archiv, úřad, rodina, web nebo ostatní. Položky jedné
skupiny drží pohromadě na místě své první položky, aby šly vyřídit jednou zprávou.

- **Hranice:** pořadí určují tyto klíče, každý další jen při shodě předchozích:
  1. **K vyřízení** před **Čeká na odpověď**; odeslané od nejdéle odeslaného;
  2. oddíl: rozhodnutí → snímky a web → archivy a úřady, rodina → jiné;
  3. v rozhodnutích: stromy z aplikace a rozpory → svolení archivu → stahovače → mírnější podmínky → ověřit web →
     vyprávění a místa (a větve) → čtení snímků;
  4. priorita úkolu, vyšší napřed;
  5. stáří, starší napřed.
- Skupina úkolu: adresát `--to` (úřad nebo archiv výzkumu) → **Rodina** → úřad z dopisu → archiv nebo server
  z adresy webu → archiv knihy úkolu → archiv podle adresy → úřad → server → **Ostatní**. Pevné skupiny:
  **Příběhy**, **Stahovače**, **Aplikace Strom**, **Čtení snímků**, **K rozhodnutí – rozpory**,
  **Místa ke ztotožnění**, **Větve mimo linie**.
- **Ovládání:** aplikace: **K vyřízení** / **Čeká na odpověď**, filtr **Ukázat podle druhu** (**Rozhodnutí**,
  **Snímky**, **Dopisy** (do aplikace 3.38.0 **Archivy a úřady**), **Rodina**, **Web**, **Jiné**; od aplikace 3.38.0
  po více a s místem a fází, [S4.4.16](S4-research-from-the-app.md#S4.4.16)) · terminál: v **Co čeká** písmeno oddílu,
  `?` přepne na **Čeká na odpověď**.
- **Proč ručně** (aplikace novější než 3.42.0 s výzkumem novějším než 1.47.0): u úkolu, který dělá člověk, stojí v **K
  vyřízení** důvod „Ručně: …“, např. přihlášení, placený přístup nebo podmínky webu
  ([S10.5.2](S10-houses.md#S10.5.2)).
- **Platí od:** výzkum 1.14.0
- **Od výzkumu 1.35.0:** výzkum u položky posílá i její knihu. Aplikace 3.30.0 umí položky seskupit podle knihy
  ([S4.4.4](S4-research-from-the-app.md#S4.4.4)); v **Co čeká** je přehled knih s nejvíc úkoly ([R6.8](#R6.8)).
- **Od výzkumu 1.37.0:** u položky, za kterou stojí úkoly, posílá i to, kolik její vyřízení pomůže ([R6.4.1](#R6.4.1)).
- **Od výzkumu 1.38.0:** **Co čeká** v terminálu má tvar ostatních obrazovek menu ([R1.10](R1-research-in-brief.md#R1.10)):
  nahoře **Strom › Co čeká** a počty („k vyřízení 3 · čeká na odpověď 1“), pod nimi řádek **Druh:** s klávesami
  oddílů a počty (`[a] archivy a úřady 2  [o] rodina 1`), skupiny jako volby s počtem ve sloupci, **[?]  čeká na
  odpověď N** (nebo **[?]  k vyřízení N**) a **[k]  knihy s nejvíc úkoly N** na vlastních řádcích a **[0]  Zpět**
  poslední; s filtrem **[0]  Zrušit filtr**. Skupina ukáže cestu k sobě (**Strom › Co čeká › Matriční úřad …**,
  dlouhý název zkrácený „…“) i po každé akci. Obsah a pořadí se nezměnily.
- **Výzkum novější než 1.46.0:** u výzkumu se dvěma a více liniemi stojí úkoly mimo linie, které žádné linii
  nepomáhají, v **Co čeká** až za prací na liniích, s důvodem jako ve frontě ([R2.3](R2-lines-and-queue.md#R2.3)).
  Počítají se zvlášť („Čeká: 5 + 2 mimo linie“). Aplikace: [S4.4](S4-research-from-the-app.md#S4.4).

<!-- zdroj: research:aa7b5630 src/core/signedwait.ts BY_HAND · app:2e7b08de strings „Ručně: …“ · dirigent:spec/211 -->

<!-- zdroj: research:94e3711c src/core/waiting.ts offLines, waitingCounts, ordered, src/core/offline.ts waitStanding, ui.waiting.split.offline -->
<!-- zdroj: research:src/core/waiting.ts:73 SECTION_RANK, :75 DECIDE_RANK, :468 together, :478-492 ordered · src/core/waitkind.ts:238 waitGroupOf · assets/lang/cs.json:2313-2320 wait.group.* (:2359) · src/cli/menu-waiting.ts:205-232 · app:strings.ts:11958 waitingFilterLabel · 1.38.0: research:0a1e3780, ccb2942f, 99d46a56 src/cli/menu-waiting.ts, src/cli/screen.ts listLines, crumbLine · cs.json ui.wait.kinds, ui.wait.f.sent, ui.wait.f.todo, ui.wait.f.back, ui.wait.f.unfilter, ui.wait.c.books, ui.wait.prompt · test/fixtures/screens/waiting-cs-80.txt · dirigent:spec/144 K5 -->

<a id="R6.4.1"></a>
### R6.4.1 Co nejvíc pomůže

Ke každé položce, za kterou stojí úkoly, výzkum spočítá, jak moc její vyřízení rozšíří rodokmen, a pár slovy řekne
proč. Cena stažení se nevažuje; počítá se jen, o kolik strom vyroste. Nic se nečte, neposílá ani nezapisuje.

- **Skóre:** součet částí:
  - **nová generace** (+50): osoba, které se položka týká, stojí na okraji stromu bez obou rodičů nebo jednoho z nich
    a výzkum k ní míří (v rozsahu linie, ne za její mezí, ne u pozastavené, hotové nebo pravděpodobně žijící osoby,
    ne u rodiče, který jen není doložený). Část jmenuje jednu takovou osobu: nejvyšší generaci v linii, pak nejnižší ID;
  - **přímá linie** (+30): osoba, které se položka týká, je předek lidí, pro které výzkum je;
  - **úkoly** (+10 za každý, nejvýš 10): úkoly, které vyřízení uvolní – vlastní a každý otevřený nebo odložený úkol,
    který potřebuje knihu některého z nich. Jiné čekající úkoly téže knihy se nepočítají; každý je svou položkou.
    Řekne se až od dvou úkolů.
- **Důvod:** části v jazyce výzkumu spojené „ · “: „nová generace: rodiče osoby Jan Horák“ (nebo „otec osoby …“,
  „matka osoby …“), „přímá linie“, „odblokuje 3 úkoly“. Položka s jedním úkolem a nic dalšího má skóre bez důvodu.
- **Hranice:** položky bez úkolů (příběhy, odeslání, rozpory, místa, větve, hypotézy, nová znění přepisu) a položky se
  skóre 0 skóre nemají. Počítá se jednou za celé **Co čeká**.
- **Ovládání:** aplikace: pořadí **Nejvíc pomůže** v **Čeká na vyřízení** ([S4.4.3](S4-research-from-the-app.md#S4.4.3)).
  Terminál: `strom task list --state waiting --order gain` (jen se `--state waiting`, bez `--book` a `--off-tree`).
- **Platí od:** výzkum 1.37.0 (aplikace 3.32.0)

<!-- zdroj: research:44d3f750 src/core/waitgain.ts GAIN_POINTS (generation 50, line 30, task 10), UNBLOCKS_MAX 10, waitGains (edgeReach scope in, ne proof; kinship 0; bookOfTask, bookTasks open + parked; část unblocks od n ≥ 2; bez skóre 0), gainSays · src/core/waiting.ts (gain), src/core/live.ts waiting[].gain, feature waiting.gain · src/commands/tasks.ts task list --order gain (task.order) · assets/lang/cs.json wait.gain.* · CHANGELOG.cs.md 1.37.0 „Co nejvíc pomůže“ · dirigent:spec/105 K4.1 -->

<a id="R6.5"></a>
## R6.5 Co jde vyřídit kde

Aplikace sama zapíše jen fakt: dotaz odešel, vrací se mezi k vyřízení, přišel soubor s odpovědí. Rozhodnutí a
souhlasy bere jen terminál; tlačítka, která je potřebují, otevřou terminál výzkumu na počítači.

- **Hranice:**
  - Aplikace vyřídí sama: **Odesláno** (i za skupinu), **Vrátit mezi k vyřízení**, **Přidat soubor** (jen obrázky
    a PDF), **Text všech dotazů** a odpověď na otázku k místu (okno **Čeká na vyřízení · Místa**).
  - Odkazem do terminálu: **Odpovědět**, **Chat**, **Text dotazu**, **Složka**, vyprávění, svolení archivu.
  - Na úzké obrazovce aplikace odkazy nemá a píše **odpovídá se ve výzkumu na počítači**; na otázky k místům jde
    odpovědět i tam.
- **Ovládání:** terminál: **Co čeká** → skupina (**Text všech dotazů najednou**, **Odesláno za celou skupinu**,
  **Rozhovor s agentem k celé skupině**) nebo položka.
- **Platí od:** výzkum 1.14.0 (aplikace 3.11.0). Místa od 1.25.0.
- **Od výzkumu 1.37.0 (aplikace 3.32.0):** aplikace sama vrátí agentovi úkol čekající na snímky, které agent
  zvládne sám (**Zkusit znovu přes agenta**, i za celou skupinu archivu; [R6.7.3](#R6.7.3),
  [S4.4.14](S4-research-from-the-app.md#S4.4.14)).
- **Od výzkumu 1.38.0 (aplikace 3.33.0):** **Odesláno** se zeptá na den odeslání a u odeslané položky jde den
  opravit: v aplikaci **Změnit datum odeslání**, v terminálu **Opravit datum odeslání** ([R6.7](#R6.7)). V aplikaci
  jde seznam zúžit na jednu linii nebo jednu osobu ([S4.4](S4-research-from-the-app.md#S4.4)).
- **Od výzkumu 1.42.0 (aplikace 3.37.0):** rozpory z úprav a hypotézy rozhodne aplikace spárovaná s výzkumem sama,
  bez terminálu, jednotlivě i víc najednou ([R5.6.2](R5-conflicts.md#R5.6.2)–[R5.6.4](R5-conflicts.md#R5.6.4)).
  Vrátit hypotézu na otevřenou jde dál jen v terminálu.
- **Od výzkumu 1.42.0 (aplikace 3.37.0):** spárovaná aplikace odpoví i na ověření webu ([R6.2.2](#R6.2.2)). Návrh
  znění přepisu otevře z řádku tlačítko **Rozhodnout u zdroje**: prohlížeč pramene s návrhem v aplikaci
  ([R3.4.1](R3-verification-and-citation.md#R3.4.1)), ne terminál.

<!-- zdroj 1.42.0 (ověření webu, přepis): app:5d40004f src/ui/waiting-task-ui.ts waitingProposalButton (proposal.source → showSourceViewer), src/research-link.ts waitingProposalSource · strings.ts live.waitingTask.proposalOpen · research:5d187c35 · dirigent:spec/175 K1, K2.1 -->
<!-- zdroj: research:src/core/live.ts:60-80 (POST /waiting, /group, PUT /media X-Strom-Task, POST /places/answer, /conflict 403), :2761 · src/core/waiting.ts:78-88 actionsOf · app:src/ui/research-overview-ui.ts · strings.ts:9972, :10078, :11953 · 1.38.0: research:fdfc1f26 src/core/live.ts POST /waiting {"do":"sent","at"}, /group (waiting.sentDay), src/cli/menu-waiting.ts ui.wait.a.redate · 1bc0d87c src/core/waiting.ts personsOf (waiting.persons) · app:6112d1eb src/research-waiting-write.ts waitingWrites (sentDay) · e4360924 src/research-waiting.ts WaitingScope, scopedWaiting -->

<a id="R6.6"></a>
## R6.6 Co smí jen člověk

Odpověď za člověka agent nenapíše. Když příkaz vyhrazený člověku spustí agent, výzkum se zeptá člověka
v systémovém okně, nebo příkaz odmítne.

- **Hranice:**
  - jen člověk: odpověď na čekající úkol, odpověď na ověření webu, svolení archivu, odpověď na otázku ke čtení
    snímků a na otázku k místu; úkol čekající na ověření webu agent bez odpovědi neprobudí;
  - schválení vyprávění a **Odesláno** dává agent jen na slovo člověka; tak to říká metodika.
- **Ovládání:** terminál: **Odpovědět textem** (nejvýš 300 znaků), `strom task wake T… --answer "<text>"`.
- **Platí od:** výzkum 1.14.0. Místa od 1.25.0.
- **Od výzkumu 1.26.0:** jen člověk také: schválení a zahození vyprávění (`strom story approve|discard`; agentovi
  výzkum odmítne i `strom story set --final`), odpověď na rostoucí větev (`strom offline answer`), nechání rozporu
  z úpravy agentovi (`strom conflict leave`), vrácení a zahození poslání z aplikace (`strom sync undo|discard`)
  a opravy `strom fixes … edit-decisions|woken-waits`.
- **Od výzkumu 1.28.0:** jen člověk také rozhoduje hypotézu (`strom hypothesis decide`, i uvnitř `strom batch`);
  agent ji jen navrhne ([R10.3.1](R10-people-and-hypotheses.md#R10.3.1)).
- **Od výzkumu 1.29.0:** to platí při **Rozhoduje člověk**; bez uložené volby rozhoduje AI
  ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)). Uložit **Rozhoduje AI** tam, kde je uložené **Rozhoduje člověk**,
  nebo tu volbu smazat, smí jen člověk. Jen člověk také rozhodne, co dál s pramenem přečteným znovu
  (`strom source reading`, [R8.8.3](R8-reading-scans.md#R8.8.3)), a návrh znění přepisu, který napsal nebo
  potvrdil (`strom source proposal`, i jeho vrácení, [R3.4.1](R3-verification-and-citation.md#R3.4.1)).
- **Od výzkumu 1.35.0:** jen člověk také rozhodne, zda převzít kratší poznámku účastníka z aplikace
  (`strom sync note`, [S2.3.2](S2-edits-from-the-app.md#S2.3.2)); agent provede jen odpověď člověka na ten úkol.
- **Od výzkumu 1.37.0:** jen člověk také vrací čekající úkol agentovi (`strom task wake --retry`,
  [R6.7.3](#R6.7.3)): v menu **Co čeká** nebo v aplikaci Strom přes most. Agentovi i stromu uvnitř sezení agenta
  výzkum příkaz odmítne.
- **Od výzkumu 1.38.0:** jen člověk také odpoví, zda odeslání z aplikace přišlo z rodokmenu (`strom sync as-import`,
  [S6.10.2](S6-tree-from-another-program.md#S6.10.2)), a vyžádá vyprávění o domě (`strom house story`,
  [S10.14.1](S10-houses.md#S10.14.1)).
- **Od výzkumu 1.42.0:** odpověď na ověření webu dá člověk i v aplikaci Strom spárované s výzkumem
  ([R6.2.2](#R6.2.2)); spárování potvrdil kódem z okna výzkumu. Agent ji přes most nedá: žádost jen s adresou mostu
  výzkum odmítne.

<!-- zdroj: research:src/commands/tasks.ts:897-970 (requireHuman :941, task.check-person :932) · src/commands/archives.ts:586-645 · src/commands/calibrate.ts:320 · src/commands/placeid.ts:343 person · assets/method/waiting.md, narrate.md:26-31 · src/cli/menu-waiting.ts:45 ANSWER_MAX · 1.26.0: userOnly u story approve/discard, offline answer, conflict leave, sync undo/discard (commity 4683a22d, 1189532f, 942c56f9), fixes.ts edit-decisions/woken-waits (person at the terminal) · 1.28.0: analysis.ts hypothesis decide (person), batch.ts def.person (commit 9b12256a) · 1.29.0: setup.ts syncDecisions hypotheses.decide (requireHuman), config.ts hypothesesDecide výchozí agent; strom help source reading („The person's alone … an agent never decides it“), strom help source proposal („Only the person decides it“) · 1.35.0: research:fb94435f src/commands/sync.ts sync note (person, agentMay s odpovědí), src/core/shorternote.ts decideShorterNote (shorter.person) · 1.38.0: research:src/cli/help.ts HUMAN_COMMANDS „sync as-import“, src/commands/sync.ts sync as-import person („never an agent“), src/commands/house.ts house story person, src/cli/main.ts:310 requireHuman -->

<a id="R6.7"></a>
## R6.7 Odesláno, odpověď a návrat do fronty

Dopis, dotaz na rodinu nebo jiný dotaz se po odeslání přesune do **Čeká na odpověď**. Odpověď vrátí úkol do
fronty a agent ji zpracuje při další práci.

- **Hranice:** **Odesláno** jde jen u čekajícího úkolu druhu dopis, rodina nebo jiné. Po 30 dnech bez odpovědi
  píše terminál **bez odpovědi přes 30 dní**.
- **Ovládání:** aplikace: **Odesláno**, **Vrátit mezi k vyřízení** · terminál: **Odesláno**, `strom task sent T…`,
  zpět `--undo`.
- **Platí od:** výzkum 1.14.0
- **Od výzkumu 1.38.0:** den, kdy žádost odešla:
  - `strom task sent T… --date 2026-11-24` zapíše zadaný den. Den musí být v kalendáři a nesmí teprve přijít; den
    před začátkem čekání projde. `--date` spolu s `--undo` výzkum odmítne;
  - u úkolu už odeslaného `--date` den opraví a úkol čeká dál. Výpis řekne den předtím a příkaz zpět, např.
    „T0003 sent on 2026-11-24 (was 2026-11-28) — back: strom task sent T0003 --date 2026-11-28“. Tentýž den znovu
    nic nezmění;
  - zadaný den je na každých hodinách týž. Odeslání zapsané bez zadaného dne platí za den podle kalendáře tohoto
    počítače;
  - jak dlouho úkol čeká, se počítá po dnech kalendáře tohoto počítače, ne po 24 hodinách. **bez odpovědi přes 30
    dní** přibude 31. den po dni odeslání;
  - menu **Co čeká**: po **Odesláno** a potvrzení se zeptá „Den odeslání (Enter = dnes; např. 24. 11. 2026 nebo
    2026-11-24)“. Bere den s tečkami (bez roku je to letošní rok) i tvar 2026-11-24; 0 vrátí zpět a nic nezapíše.
    Den, který v kalendáři není nebo teprve přijde, menu řekne a zeptá se znovu. **Odesláno za celou skupinu** se
    ptá jednou a dá všem položkám skupiny týž den;
  - odeslaná položka má v menu volbu **Opravit datum odeslání** („Skutečný den odeslání …“; Enter nebo 0 vrátí
    zpět);
  - odkaz z aplikace do terminálu se na den neptá a zapíše dnešek jako dřív.
- **Od aplikace 3.33.0 s výzkumem 1.38.0:** **Odesláno** v aplikaci otevře pod tlačítkem okénko **Den odeslání**
  s dnešním dnem. Den v budoucnu nejde („Ten den teprve přijde.“). **Zapsat** (nebo Enter) zapíše; **Zrušit**,
  Escape nebo klik mimo okénko ho zavřou. U skupiny okénko řekne, kolika položkám den platí („Jeden den pro
  3 položky“). Bublina řekne den, který zapsal výzkum („Zapsáno jako odeslané 24. 11.“, s **Vrátit**):
  - odeslaná položka má za **Vrátit mezi k vyřízení** akci **Změnit datum odeslání**: totéž okénko s dosavadním
    dnem. Bublina „Datum odeslání změněno na 24. 11.“ má **Vrátit**, který zapíše zpět den předtím;
  - den letošního roku se píše bez roku, den jiného roku celý;
  - den, který výzkum nevezme: „Nezapsáno: takový den výzkum nebere (v kalendáři není, nebo teprve přijde).“;
  - na telefonu stejně;
  - s výzkumem, který den nebere, zapíše **Odesláno** dnešek jako dřív a **Změnit datum odeslání** není.

<!-- zdroj: research:src/commands/tasks.ts:1053-1118 task sent (task.not-waiting, task.not-sendable) · src/core/waitkind.ts:23 SENDABLE · src/cli/menu-waiting.ts:49 NO_REPLY_DAYS, :126 · 1.38.0: research:fdfc1f26 src/core/waitkind.ts sentOn (poledne UTC), sentDay, localDay, daysFrom, givenSentDay · src/commands/tasks.ts task sent --date (--undo s --date odmítnuto; op task.sent.date, „(was …) — back: strom task sent T… --date …“, „already — nothing changed“) · src/cli/menu-links.ts typedDay, askSentDay (Enter dnes, 0 zpět, ui.wait.day.bad), waitingDo (odkaz bez dotazu) · src/cli/menu-waiting.ts sentWords (days > NO_REPLY_DAYS), skupina (ui.wait.group.sent.on.done), ui.wait.a.redate, ui.wait.redate.day, ui.wait.redate.done · assets/lang/cs.json ui.wait.sent.day, ui.wait.sent.on.done · 79b5e917 test/cli menu Co čeká na pevných hodinách · strom help task sent · app:6112d1eb, 0c9d69b8 src/research-waiting-write.ts waitingWrites (waiting.sent + waiting.sentDay), src/ui/waiting-sent-day.ts (dnešek, max dnes, Enter, Escape, klik mimo), src/ui/research-waiting-write-ui.ts askWaitingSentDay, markWaitingSent (sentToast, undo), changeWaitingSentDay (sentDayChangedToast, undo s předchozím dnem), markWaitingGroupSent (groupSentToast), waitingDayShown · src/ui/phone-research-ui.ts · strings.ts live.waitingWrite.sentDayTitle, sentDayGroup, sentDaySave, sentDayCancel, sentDayFuture, changeSentDay, sentDayChangedToast, sentToast, groupSentToast, badDate -->

<a id="R6.7.1"></a>
### R6.7.1 Odpověď souborem nebo slovy

- **Souborem:** soubory se stanou podklady lidí úkolu a úkol se vrátí do fronty. Úkol pro příjem podkladů nevznikne.
  Soubor nejde k úkolu, který nečeká, čeká na ověření webu nebo na svolení archivu.
- **Slovy:** odpověď se uloží k úkolu i s otázkou a úkol se vrátí do fronty. `intake --text` s `--answers` výzkum
  odmítne: odpověď slovy je jen člověka.
- **Ovládání:** aplikace: **Přidat soubor** · terminál: **Přidat soubor**, **Odpovědět textem**;
  `strom intake <soubor> --answers T…`, `strom task wake T… --answer "<text>"`.
- **Platí od:** výzkum 1.3.0 (slovy). Souborem od 1.14.0.
- **Od výzkumu 1.44.0 (aplikace 3.39.0):** odpověď slovy jde i z aplikace, se soubory: soubory odejdou před textem
  a úkol čeká dál, dokud nepřijde text. Zodpovězený úkol jde ve frontě první a odpověď jde do převzetí agentem
  opravit nebo vzít zpět ([R6.7.4](#R6.7.4), [S4.4.18](S4-research-from-the-app.md#S4.4.18)).

<!-- zdroj: research:src/commands/intake.ts:164-205 (--answers) · src/core/taskfiles.ts fileRefused · src/commands/tasks.ts:969 answers · src/core/live.ts PUT /media X-Strom-Task -->

<a id="R6.7.2"></a>
### R6.7.2 Kdy se úkol vrátí sám a odložení

- Úkol se vrátí sám, když se do výzkumu uloží snímky knihy, na kterou čeká nebo kterou jmenuje, nebo když archiv
  dostane rozhodnutí ([R6.3.1](#R6.3.1)).
- Odložený úkol není v seznamu ani ve frontě. S datem `--until` se vrátí sám, otevřený je už v ten den. Bez data
  čeká, až ho někdo probudí. Odložení vyžaduje důvod.
- **Ovládání:** terminál: `strom task park T… --reason "<proč>" --until RRRR-MM-DD`, zpět `strom task wake T…`.
  Aplikace: oddíl **Fronta**, **Odložit** (odkaz do terminálu, bez data); od aplikace 3.35.0 s výzkumem 1.40.0
  **Odložit**, **Vzdát** a **Vrátit** přímo, bez terminálu, i ze zařízení ([S4.2](S4-research-from-the-app.md#S4.2)).
  Bez důvodu ho výzkum napíše sám, v jazyce výzkumu. Úkol odložený kvůli rozhodnutí o archivu vrátí jen to
  rozhodnutí na počítači.
- **Platí od:** výzkum 1.0.0. Návrat po snímcích od 1.15.0, po rozhodnutí archivu od 1.14.0.
- **Od výzkumu 1.26.0:**
  - snímky vrátí jen úkol, který čeká na snímky právě té knihy. Úkol čekající na ověření webu člověkem nevrátí
    nikdy. Dopis, dotaz na rodinu nebo web vrátí jen kniha, na kterou úkol čeká, ne kniha, ve které jen pracuje;
  - od výzkumu 1.27.0 vrátí úkol čekající na web (`--kind web`) i jediná kniha, ve které pracuje: snímky tam uložené
    jsou to, na co čekal. Dopis a dotaz na rodinu dál jen kniha, na kterou čekají;
  - od výzkumu 1.35.0 vrátí úkol čekající na web místo jediné knihy, ve které pracuje, kniha, pod kterou čeká
    ([R6.8.4](#R6.8.4)). Úkol, který čeká bez knihy, vrátí jen kniha, kterou jmenuje;
  - úkoly, které snímky vrátily dřív neprávem, vrátí do čekání oprava `strom fixes show|run|undo woken-waits`:
    úkol čeká jako předtím, i s odesláním. Úkol, na kterém se mezitím pracovalo, zůstane. Opravu spustí jen člověk
    v terminálu, v Archivu Stromu není. Dokud neproběhne, `strom check` na takové úkoly upozorní.
- **Od výzkumu 1.49.0:** co zrovna nejde, odkládá strom sám a sám to i vrátí; datum se nezadává
  ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:d45b142a src/core/putoff.ts -->
<!-- zdroj: research:src/commands/media.ts:135-170 wakeWaiting (1.26.0: awaits jen ta kniha, check nikdy, letter/family/web jen waitingOn; 1.27.0: web i singleBook) · src/commands/fixes.ts:835 woken-waits (commit 740e1893) · src/core/archivewait.ts:188 wakeForArchive · src/commands/tasks.ts:880-895 task park · src/core/queue.ts:112 effectiveState · app:src/ui/research-ui.ts:3473-3500 -->

<a id="R6.7.3"></a>
### R6.7.3 Vrátit agentovi

Úkol, který čeká na snímky archivu jen přes prohlížeč, vrátí člověk agentovi, když překážka prohlížeče pominula
(například povolil stahování nebo připojil rozšíření). Nic se nezapíše jako odpověď člověka a úkol jde hned na řadu.

- **Kterých úkolů se týká:** jen čekání na snímky, které agent zvládne sám:
  - prohlížeč agenta zadržel stahování z webu archivu (v profilu, ve kterém agent pracuje, chybí povolení stahovat
    více souborů);
  - ukládání přes prohlížeč agenta se zastavilo, protože sezení agenta skončilo uprostřed;
  - snímky k uložení ručně z knihy, kam prohlížeč agenta smí: archiv jen přes prohlížeč se svolením **přes
    prohlížeč** ([R9.2](R9-archives.md#R9.2)), nebo konektor, jehož snímky jdou přes prohlížeč;
  - stránka v prohlížeči archivu, který `strom media save` neumí (dnes ARON Moravského zemského archivu,
    `www.mza.cz/aron/…`), jen se svolením **přes prohlížeč**: agent snímky jen přečte z obrazovky, žádný se neuloží;
  - od výzkumu 1.39.0 úkol, který čeká na prohlížeč agenta, protože žádný nebyl připojený (`--browser none`,
    [R6.2.3](#R6.2.3)); důvod „prohlížeč agenta – po připojení se pokračuje“. Úkol, který čeká na volbu prohlížeče,
    vrátí jen odpověď člověka;
  - od výzkumu 1.39.0 web k prohlédnutí, ověření webu (`--check`) a čekání **jiné** u archivu, kam prohlížeč agenta
    smí (svolení **přes prohlížeč**), i zapsané dřív: co by tam dělal člověk, udělá prohlížeč agenta (uloží nebo
    přečte snímky, najde svazek a jeho odkaz). Čekání **jiné** jen podle adresy, kterou samo uvádí, ne podle archivu
    své knihy. Vrácené ověření webu nezapíše odpověď člověka;
  - od výzkumu 1.39.0 čekání **jiné** u knihy s odloženými soubory jiného skenu: o nich rozhodne agent sám
    ([R9.5.1](R9-archives.md#R9.5.1)).
- **Nikdy:** dopis, dotaz na rodinu, svolení archivu, odeslaný dotaz, návrh přepisu, archiv jen ručně, snímky či
  stránky, kam prohlížeč agenta nesmí (přihlášení, archiv bez svolení **přes prohlížeč**, cesta, kam seznam stromu
  nepouští žádné automatické nástroje), a nic ve výzkumu, který slouží jako archiv. Ověření webu patřilo sem do
  výzkumu 1.38.0.
- **Proč čeká teď:** u takového úkolu výzkum říká důvod současného čekání, ne text zapsaný dřív: zadržené stahování
  (s webem archivu), zastavené ukládání, prohlížeč agenta teď k archivu dosáhne, rozšíření Claude in Chrome není
  připojené v žádném prohlížeči, od výzkumu 1.39.0 „prohlížeč agenta k … teď dosáhne – podívá se tam sám“ (web,
  ověření webu, jiné) a „odložené soubory knihy B… (n) – který je snímkem, teď rozhodne agent sám“, nebo prohlížeč
  agenta výzkumu strom nehlídá (jiný agent než Claude Code, Codex bez
  potvrzeného hooku stromu nebo bez skillu pluginu prohlížeče; [R9.4.3](R9-archives.md#R9.4.3)). Úkol už
  jednou vrácený, který čeká znovu, má na konci „zkoušeno znovu 18:40, zase zadrženo“ (nebo „zase čeká“); starší
  čas než dnešní je s dnem. Výzkum řekne i počet snímků, které úkolu chybí, když ho zná.
- **Co vrácení udělá:**
  - úkol je zase otevřený a ve frontě jde na řadu hned, jako volba **hned** ([R2.2](R2-lines-and-queue.md#R2.2));
    víc úkolů vrácených najednou mezi sebou v pořadí fronty. Dřívější sezení na úkolu se mu ve frontě nepočítají
    (počítají se jen sezení od vrácení) a nečeká za prací, kterou jde udělat hned, kvůli snímkům, které by stahoval
    člověk;
  - k úkolu přibude poznámka „vráceno agentovi z Co čeká; čekalo na: …“ (z aplikace „… z Co čeká v aplikaci
    Strom; …“), aby agent věděl, co chybělo. Odpověď člověka se nezapíše;
  - co měl prohlížeč agenta pro úkol uložit a neuložil, se zahodí; příští sezení to uloží znovu;
  - nic se nespouští ani neplatí: úkol si vezme běžící výzkum (`strom run`), jinak čeká první ve frontě na příští
    spuštění;
  - od výzkumu 1.39.0 vrátí úkol, jehož ukládání přes prohlížeč agenta se zastavilo koncem sezení, výzkum sám, bez
    člověka: na začátku příštího sezení agenta (`strom session start`, `strom run`), když nic není zadržené a úkol
    nedrží žádné otevřené sezení. Úkol jde na řadu hned, s poznámkou „zpět k agentovi: sezení, které ukládalo jeho
    snímky přes prohlížeč, skončilo uprostřed – uloží je další“, a počítá se do limitu 3× za 24 hodin.
- **Hranice:**
  - jeden úkol nejvýš 3× za 24 hodin. Pak výzkum řekne, od kdy to jde znovu; trvá-li příčina, úkol skončí znovu
    v **Co čeká** a necyklí;
  - víc úkolů se vrátí všechny, nebo žádný: jeden, který vrátit nejde, zastaví celé vrácení a nic se nezapíše;
  - vrátit smí jen člověk: v terminálu (menu **Co čeká**) nebo v aplikaci Strom přes most. Agentovi a stromu
    uvnitř sezení agenta výzkum příkaz odmítne ([R6.6](#R6.6));
  - úkol, jehož čekání se mezitím změnilo, se z aplikace nevrátí (výzkum to odmítne a nic nezapíše).
- **Ovládání:** terminál: **Co čeká** → položka: řádek **teď: …** a poslední volba **Vrátit agentovi (N snímků)**
  (bez známého počtu **Vrátit agentovi**); po vrácení „✓ Vráceno agentovi, na řadě hned: vezme si ho běžící výzkum,
  jinak příští spuštění.“ Po limitu místo volby „Za den vráceno agentovi už 3× – znovu až od …“. Ve skupině archivu
  s nejméně dvěma takovými úkoly **Vrátit agentovi vše (N úkolů, M snímků)**. Příkaz:
  `strom task wake T… [T…] --retry`. Aplikace: **Zkusit znovu přes agenta**
  ([S4.4.14](S4-research-from-the-app.md#S4.4.14)).
- **Platí od:** výzkum 1.37.0 (aplikace 3.32.0)
- **Od výzkumu 1.49.0:** zadržené stahování a nepřipojený prohlížeč zkusí strom nejdřív několikrát sám
  ([R6.7.5](#R6.7.5)); člověk úkol vrací, když nechce čekat. Vrátí-li jeden z úkolů, které čekají na totéž (prohlížeč
  nebo tentýž archiv), vrátí se všechny a pokusy se počítají od začátku.

<!-- zdroj 1.49.0: research:26546d8e, e5c059de src/core/putaside.ts, src/commands/tasks.ts -->
<!-- zdroj: research:9d626062 src/core/retry.ts retryOf (held, stopped, screen jen se svolením permitted, ruční awaits jen bookBrowserArchive permitted nebo viaConnector; ne letter/family/check/permission, proposal, awaitsCheck, waitPhaseOf ≠ todo, actsAsArchive), RETRY_MAX 3, RETRY_WINDOW_MS 24 h, when (HH:MM dnes, jinak humanWhen) · src/commands/tasks.ts retryWake (task.retry-answer, task.retry-person: isAgent nebo STROM_SESSION bez STROM_FOR_APP, task.not-waiting, task.changed --expect, task.retry-not, task.retry-limit; vše nebo nic pod zámkem; stateChange open, queueAt {do: next, at} stejný čas, retried {at, by, givenIn app, times}, poznámka retry.note/retry.note.app, saves bez taken zahozené) · src/core/queue.ts rankTasks (tried jen sezení po retried.at; returned → ne lacksImages/blocked) · src/cli/menu-waiting.ts (ui.wait.d.retry, ui.wait.a.retry, ui.wait.retry.until, ui.wait.retry.done, skupina back.length ≥ 2 ui.wait.group.retry) · assets/lang/cs.json retry.* · assets/archives.json mza.cz screenOnly /aron/ · src/core/live.ts POST /waiting/<T…> a /group/<key> {"do":"retry"}, feature waiting.retry · strom help task wake · CHANGELOG.cs.md 1.37.0 · dirigent:spec/089 K1.1–K1.5, K1.2b, K2.1, K3.1 · 1.39.0: research:c696ed2e src/core/retry.ts retryOf (kind letter/family/permission → nic; web/check/other bez awaits u bookBrowserArchive permitted → retry.web, jinak stav prohlížeče; other jen ownUrlOf; aside → retry.aside), resumeStoppedSaves (stopped bez held, heldTasks, retryLimit; open, queueAt next, retried, retry.note.resumed; neuložené SaveRecord zahozeny) · src/commands/session.ts resumeStopped (session start, strom run) · src/core/browserhelp.ts bookBrowserArchive (cesta z knownDisallow) · src/commands/tasks.ts retryWake (task.retry-not: „a letter, the family, an archive's permission, a request sent, a site or images its browser may not go to“), help task wake --retry · assets/lang/cs.json retry.web, retry.aside, retry.note.resumed · commits 165dd211, 9cdc7b7e · CHANGELOG.cs.md 1.39.0 (Zpět agentovi i víc z „Co čeká“) · dirigent:spec/089 K1.6–K1.9 -->

<a id="R6.7.4"></a>
### R6.7.4 Odpověď první ve frontě, úprava a vzetí zpět: `strom task answer`

Odpověď člověka čeká na příští sezení agenta u úkolu. Do té doby ji člověk může opravit nebo vzít zpět.

- **První ve frontě:** `strom task wake T… --answer "…" --first` dá zodpovězený úkol na začátek fronty jako
  „udělat jako další“ člověka (za úkoly, které dal dopředu dřív). Odpověď z aplikace jde tak vždy.
- **Odpovězeno:** `strom task show` píše „answered“, `strom task list` úkol označí.
- **Úprava:** `strom task answer T… --edit "<text>"` napíše odpověď znovu (nejvýš 4000 znaků); úkol zůstane ve frontě
  na svém místě.
- **Vzít zpět:** `--undo` vrátí úkol do čekání, jak čekal před odpovědí (na co čekal, odeslaná žádost a její den);
  místo vpředu ve frontě, které dala odpověď, zmizí.
- **Hranice:**
  - jakmile úkol převezme sezení (i když ho pak vrátí), výzkum úpravu i vzetí zpět odmítne;
  - odpověď z doby, kdy výzkum čekání neuchovával, a volbu prohlížeče agenta jde jen opravit, ne vzít zpět;
  - `--expect <at>`: jen když je odpověď pořád ta, která byla dána tehdy; jinak odmítnuto;
  - jen člověk: jeho terminál nebo most aplikace Strom, nikdy agent.
- **Ovládání:** terminál: `strom task answer T… --edit "…"`, `strom task answer T… --undo`; aplikace: **Fronta**
  › **Upravit odpověď**, **Vzít zpět** ([S4.4.18](S4-research-from-the-app.md#S4.4.18)).
- **Platí od:** výzkum 1.44.0
- **Od výzkumu 1.45.0:** aplikace Strom i telefon si před úpravou načtou celé znění odpovědi, ne jen začátek ukázaný
  ve frontě ([S4.4.18](S4-research-from-the-app.md#S4.4.18)).

<!-- zdroj 1.45.0: research:1df9c09a GET tasks/<T…>/answer, feature waiting.answer.whole, c6ca1109 i brána zařízení · CHANGELOG.cs.md 1.45.0 „Celá odpověď“ -->
<!-- zdroj: strom help task answer, strom help task wake (--first) · research 1.44.0 CHANGELOG.cs.md „Odpovědi z aplikace Strom“ (research:4bb83f65) · dirigent:spec/185 -->

<a id="R6.7.5"></a>
### R6.7.5 Co zrovna nejde, zkusí se znovu samo

Když úkolu brání něco, co se může spravit samo, strom ho odloží a později ho sám zkusí znovu. Člověka se zeptá, až když se
to nepovedlo ani při posledním pokusu.

| Co zrovna nejde | Kdy se úkol odloží | Co ho vrátí dřív | Otázka po posledním pokusu |
|---|---|---|---|
| snímky se přes prohlížeč agenta neuložily | hned, když prohlížeč soubory zadržel; když se ukládání vůbec nespustilo, jde úkol poprvé znovu na řadu hned a odloží se až podruhé | ruční uložení snímků | povolit stahování, nebo uložit snímky ručně |
| žádný prohlížeč agenta není připojený | po `strom task wait T… --browser none` | prohlížeč agenta otevře v tomto výzkumu stránku | připojit prohlížeč |
| archiv nebo katalog neodpovídá | po dvou sezeních, která nic nezapsala, nebo když to agent u úkolu zapíše | archiv zase odpoví | jak s archivem dál |

- **Hlídá kód:**
  - znovu se zkouší po 1 hodině, pak po 6 a pak po 24 hodinách; každý čas se počítá od předchozího pokusu. Otázka tedy
    přijde nejdřív po čtvrtém pokusu a víc než po dni. Časy mění nastavení `browser.again`, které platí pro všechny tři
    řádky tabulky;
  - jeden úkol zkouší za všechny: nepřipojený prohlížeč má jedny hodiny pro celý výzkum, archiv jedny pro všechny své
    úkoly. Když to jednomu jde, vrátí se hned všechny;
  - i otázka je pak jen jedna. U prohlížeče zůstanou ostatní úkoly odložené a jeden z nich to dál zkouší, bez jiného
    nastavení jednou denně;
  - jediný uložený snímek nebo sezení, které něco zapsalo, začne počítání znovu.
- **Na co se strom ptá hned:** přihlášení, kontrola, zda je u počítače člověk, placený přístup, odmítnutí, souhlas
  archivu, dopis a výběr z více připojených prohlížečů. To čekání nespraví.
- **Mezitím ručně:** neuložené snímky jde uložit i dřív. `strom task show` řekne stránku a složku, aplikace má u času
  dalšího pokusu **Uložit ručně**. Po uložení je úkol zase ve frontě.
- **Hranice:** odložený úkol není ve frontě ani v **Co čeká**. Důvod a čas dalšího pokusu jsou u něj v terminálu
  i v aplikaci. Když čas uplyne a výzkum neběží, zkusí se to při dalším běhu.
- **Ovládání:** terminál: `strom config set browser.again "1h 6h 24h"` (1 až 10 časů, každý od 5 minut do 30 dní), `auto`
  vrátí výchozí; `strom task show T…`; `strom task park T… --down <adresa> --reason "<proč>"` (archiv neodpovídá, zapisuje
  agent). Aplikace: **Uložit ručně** u odloženého úkolu ve frontě, ve větvi a u materiálu
  ([S4.2](S4-research-from-the-app.md#S4.2)).
- **Platí od:** výzkum 1.49.0; **Uložit ručně** aplikace 3.44.0

<!-- zdroj: research:43ad920c, c1e80a1b, b3ee2b79, d45b142a, 26546d8e, e5c059de, 2c16c1b1 src/core/putoff.ts, src/core/putaside.ts, src/core/saveagain.ts, src/core/config.ts DEFAULT_SAVE_AGAIN, parseSaveAgain · src/commands/tasks.ts park --down · cs.json browser.later*, browser.none.later, archive.silent.later · app:ee3dfac70, 5c16e678a, 79e621d18 strings.ts live.laterByHand, laterAt, laterNextRun -->

<a id="R6.8"></a>
## R6.8 Knihy s nejvíc úkoly

Výzkum spočítá, které knihy potřebuje nejvíc jeho úkolů. Jedno ruční stažení knihy pak poslouží všem jejím úkolům
najednou. Je to nabídka, ne položka, která čeká: do počtu **Čeká: N** se nepočítá a bez stažení agent čte knihu dál
online.

- **Hlídá kód:**
  - počítají se úkoly otevřené (i rozdělané), odložené a čekající. Kniha úkolu je kniha (B…), kterou úkol jmenuje
    v tom, kde pracuje, kniha, na jejíž snímky čeká, a u čekajícího úkolu kniha, kterou mu dal agent (`--book`,
    [R6.8.4](#R6.8.4)). Úkol, který knihu nejmenuje, se nepočítá a kniha se mu nedomýšlí: počty jsou dolní mez, ne
    odhad;
  - kniha sloučená do jiné se počítá za tu druhou, kniha vzatá zpět za žádnou;
  - pořadí: nejvíc úkolů, při shodě nejvíc čekajících, pak číslo knihy;
  - u knihy: archiv, roky, přístup, kolik úkolů ji potřebuje (z toho čekají a odloženo), snímky celkem, na disku
    a chybí (celkem a chybí jen tam, kde katalog počet snímků zná), potřebné snímky, které ještě nejsou na disku
    (čísla, na která čekají její čekající úkoly), složka ve sdílené schránce a adresa knihy;
  - kniha se **nabídne** ke stažení, když ji potřebuje aspoň `books.minTasks` úkolů (výchozí 5, [R6.8.3](#R6.8.3)),
    přístup je volný nebo s přihlášením (`online-free`, `online-login`), není celá na disku a je co nabídnout: celá
    kniha tam, kde to podmínky archivu dovolují, jinak potřebné snímky, které ještě nejsou na disku
    ([R6.8.1](#R6.8.1)). Kniha, ze které podmínky nedovolují stáhnout nic, se nenabídne nikdy;
  - Archiv Stromu knihy nenabízí ([R7.8](R7-when-the-agent-works.md#R7.8)).
- **Agent u úkolu:** na začátku úkolu se agent dozví, které další úkoly potřebují stejnou knihu, aby je udělal
  spolu: v briefu u knihy a v `strom task show` řádek „the same book is needed by N more tasks: …“. Napřed otevřené,
  pak čekající a odložené, nejvýš 10 čísel úkolů, zbytek počtem.
- **Ovládání:** terminál:
  - `strom task books`: nabízené knihy; `--min <n>` jiná hranice jen pro tento výpis (1–999), `--all` každá kniha,
    kterou nějaký úkol potřebuje, `--json`;
  - `strom task list --book B…`: úkoly jedné knihy, otevřené napřed, pak odložené a čekající; s `--state` jen
    úkoly toho stavu;
  - menu **Co čeká**: klávesa **k** „knihy s nejvíc úkoly N“; když nic nečeká, knihy se ukážou pod **Nic nečeká.**
    Obrazovka ukáže nejvýš 9 knih, ostatní `strom task books`.

  Aplikace: Čeká na vyřízení, skupiny podle knihy a **Urychlit stažením**
  ([S4.4.4](S4-research-from-the-app.md#S4.4.4), [S4.4.5](S4-research-from-the-app.md#S4.4.5)).
- **Proč:** snímky patří knize, ne úkolu: jedna složka a jedno stažení slouží všem úkolům knihy.
- **Platí od:** výzkum 1.35.0

<!-- zdroj: research:c533bc0e, 198eed31, b1749433 src/core/books.ts needsBooks (open, doing, parked, waiting; ne proposal ani shorterNote), liveBook (mergedInto, retracted), booksOfTask (where B…, awaits.recordset), bookRows (registered, missing jen s images, need = awaits.images bez registrovaných, řazení tasks ↓, waiting ↓, id), offerable (minTasks, DOWNLOADABLE online-free/online-login, missing !== 0, whole nebo range/selected s needCount), tasksOfBook (open, parked, waiting), sameBookLine (SAME_BOOK_IDS_MAX 10) · src/brief/brief.ts sameBookLine u knihy (ne u odhadnutého místa) · src/commands/tasks.ts task books (--min 1–999, --all, --json), task list --book (task.book), taskDetail řádek book · src/cli/menu-waiting.ts booksHere (actsAsArchive → žádné), showBooks (BOOKS_SHOWN 9), ui.wait.c.books · src/cli/menu.ts (Nic nečeká → showBooks) · assets/lang/cs.json ui.wait.c.books, ui.books.* · CHANGELOG.cs.md 1.35.0 „Knihy s nejvíc úkoly“ · dirigent:spec/105-co-nejvic-pomuze K1.1–K1.3 -->

<a id="R6.8.1"></a>
### R6.8.1 Co z knihy jde stáhnout: podmínky archivu

Co výzkum z knihy nabídne, říkají podmínky archivu. Seznam archivů, který strom má u sebe, u archivu uvádí, co smí
člověk z knihy stáhnout ručně, s doslovnou citací podmínek, jejich stránky nebo písemné odpovědi archivu.

- **Hlídá kód:**

  | Podmínky archivu | Co se nabídne |
  |---|---|
  | archiv celou knihu nabízí (tlačítko, ZIP) nebo ji podmínky dovolují stáhnout | celá kniha |
  | jen vybrané snímky, nikdy celá kniha ani její podstatná část | jen potřebné snímky, které nejsou na disku |
  | nic | nic, kniha se nenabídne |
  | seznam archiv nezná | potřebné snímky, které nejsou na disku |

  - rozhoduje adresa knihy, jinak adresa jejího archivu;
  - potřebné snímky znají jen úkoly, které na snímky čekají. Kniha bez čekajícího úkolu se tak mimo archivy, které
    dovolují celou knihu, nenabídne.
- **Příklady ze seznamu:** celá kniha: eBadatelna SOA Praha (stahovat mohou registrovaní) a další archivy, jejichž
  podmínky to dovolují; jen vybrané snímky: DigiArchiv SOA Třeboň (písemná odpověď archivu); nic: FamilySearch,
  Archion. Moravský zemský archiv v seznamu údaj nemá
  (doslovná citace chybí): nabízejí se potřebné snímky ([R9.10.1](R9-archives.md#R9.10.1)).
- **Hranice:** podmínky archivu mají přednost před nabídkou. Celou knihu aplikace i terminál nabídnou, jen když to
  podmínky říkají.
- **Od výzkumu 1.40.0** řekne kniha i to, jak ji získat ručně (pole `get`): **celá kniha najednou**, u archivu, který
  ji tak dává, „jako jeden soubor ZIP po přihlášení do archivu“ (eBadatelna SOA Praha), jinak **po snímcích**.
  Celou knihu najednou dá archiv jen účtu, který schválil; zda ji člověk má, říká jeho přepínač
  ([R6.8.5](#R6.8.5)). Bez něj: „stažení: po snímcích – celá kniha najednou s tímto účtem není k dispozici
  (strom task books whole {archiv} yes, až bude)“. Stejně mluví položka **Co čeká** úkolu, který čeká na snímky
  knihy: „Stáhnout celou knihu … najednou jako jeden soubor ZIP, po přihlášení do archivu do složky … ve schránce
  – obsahuje snímky …, které úkol potřebuje.“, nebo „Ukládat po snímcích (knihu najednou teď z tohoto archivu
  stáhnout nejde): …“.
- **Ovládání:** terminál: `strom task books --json` (pole `download`: `whole`, `range`, `selected`, `none`, a citace
  `downloadTerms`; od výzkumu 1.40.0 `get`: `whole` nebo `images`). Aplikace: „Ke stažení celá kniha“, „Ke stažení snímky …“, „Ke stažení vybrané snímky …“
  ([S4.4.4](S4-research-from-the-app.md#S4.4.4)).
- **Platí od:** výzkum 1.35.0; jak knihu získat výzkum 1.40.0

<!-- zdroj: research:fd3172b6 assets/archives.json (ebadatelna.soapraha.cz wholeBook zip, login) · src/core/books.ts get (whole | images podle přepínače) · src/core/wholestate.ts · assets/lang/cs.json ui.books.get.*, wait.get.whole*, wait.get.images · strom help task books (97f24e5a) -->
<!-- zdroj: research:b1749433 assets/archives.json wholeBook {how offered|allowed|selected|never, says, from terms|termsPage|reply} (ebadatelna.soapraha.cz offered termsPage; digi.ceskearchivy.cz, www.ceskearchivy.cz selected reply; aron./imgx.vychodoceskearchivy.cz, vychodoceskearchivy.cz, www.landesarchiv-nrw.de, apertus.rlp.de allowed terms; agad.gov.pl, agadd*.home.net.pl allowed reply; familysearch.org, www.archion.de never; mza.cz bez wholeBook) · src/core/terms.ts wholeBookFor · src/core/books.ts downloadOf (b.url, jinak repo.url; bez údaje range), offerable · karta prace/1116-vyzkum-105-knihy-a (V4: čísla snímků znají jen čekající úkoly), -b (MZA bez citace, range) · spec 105 rozhodnutí U1 -->

<a id="R6.8.2"></a>
### R6.8.2 Snímky uložené do složky knihy

Snímky, které člověk uloží do složky knihy ve sdílené schránce, si strom vezme sám, i když na knihu žádný úkol
nečeká. Patří knize a všechny její úkoly je pak čtou z disku.

- **Hlídá kód:**
  - složka je stejná jako u čekání na snímky, `inbox/<B… název knihy>` ([R9.6](R9-archives.md#R9.6)). Vytvoří ji
    odkaz **Otevřít složku** z aplikace, bez terminálu; most hlídá jen složky, které už jsou;
  - převzetí: hned, když běží most do aplikace Strom (soubor až po 3 s beze změny); jinak při startu dalšího sezení;
    nebo příkazem `strom media add --inbox --waiting`. Napřed složky čekajících úkolů, pak složky knih;
  - číslo snímku se bere **jen z názvu souboru** (`40.jpg`), nikdy z pořadí. Soubor bez čísla zůstane ve složce
    ležet a výpis řekne, kolik jich zůstalo; ostatní se převezmou. Když číslo nemá žádný soubor, nepřevezme se nic
    a výzkum řekne, jak soubory pojmenovat;
  - soubory JPEG 2000 (`.jp2`) z portálu Moravského zemského archivu mají v názvu snímek × 10: strom je přepočte
    zpět. Číslo, které není násobkem 10, není číslo snímku a soubor zůstane ležet;
  - kniha, která je celá na disku, z nabídky zmizí. Soubory, které ve složce leží a ještě se nepřevzaly, aplikace
    ukáže jako „převezme se N souborů“;
  - kopie od správce souborů („33 2.jpg“, „33 kopie.jpg“) je snímek 33 a soubor, který je tentýž sken jako snímek
    pod jiným číslem, se odloží vedle jako `<soubor>.same-as-M…` a ohlásí, nikdy se potichu nesmaže; stejně jako
    ve složce čekajícího úkolu ([R9.6](R9-archives.md#R9.6)).
  - **od výzkumu 1.40.0** se soubor ZIP celé knihy, uložený do složky knihy nebo čekajícího úkolu, napřed rozbalí
    do téže složky a jeho snímky se pak vezmou podle čísel ve svých jménech jako ostatní (jméno, jehož číslo strom
    nezná, zůstane ležet a řekne se). Rozbalí se jen bezpečně, jinak vůbec: jméno mimo složku, víc než 20 000
    souborů, snímek nad 512 MB nebo všechny nad 32 GB, soubor stlačený daleko víc, než jde u skenu (ZIP bomba),
    dvě stejná jména, soubor téhož jména už ve složce, málo místa na disku nebo ZIP, který strom nepřečte (ZIP64,
    poškozený), nechá celý ZIP ležet a řekne proč. Z rozbaleného jen snímky (složky ZIPu zploštělé, ostatní
    vynechané), nic se nepřepíše; ZIP pak jde do koše systému (jinak do skryté složky `.strom-unpacked/` vedle),
    nikdy se nesmaže natrvalo. ZIP, který se ještě zapisuje, počká.
- **Hranice:** složky čekajících úkolů se řídí [R9.6](R9-archives.md#R9.6) (tam se jinak pojmenované soubory
  očíslují i podle pořadí).
- **Ovládání:** terminál: `strom media add --inbox --waiting`, složka v `strom task books`. Aplikace: **Otevřít
  složku** u knihy ([S4.4.4](S4-research-from-the-app.md#S4.4.4)).
- **Platí od:** výzkum 1.35.0; ZIP celé knihy výzkum 1.40.0

<!-- zdroj: research:fd3172b6 src/core/inboxzip.ts (ZIP_IN_MAX_FILES 20 000, ZIP_IN_MAX_FILE 512 MB, ZIP_IN_MAX_TOTAL 32 GB, ZIP_IN_MAX_RATIO 50, ZIP_IN_SPARE, UNPACKED_DIR .strom-unpacked, ZIP_REFUSED, moveToTrash, unsettled) · src/commands/media.ts unpackZips (složky čekajících úkolů i knih), zipLines · src/core/inboxwatch.ts -->
<!-- zdroj: research:b1749433 src/core/inboxwait.ts bookFolders (knihy, které úkoly potřebují, bez čekající složky; nic se nevytváří), imageFileTimesOf (assets/archives.json mza.cz imageFileTimes 10) · edfd2b88 numberBookFiles (jen čísla ze jmen, .jp2 ÷ times, nenásobek → bez čísla, left; žádné číslo → inbox.unnamed), src/commands/media.ts (po čekajících složky knih, book: true, „N file(s) left lying“), src/core/live.ts (live.log) · src/core/inboxwatch.ts (most hlídá i složky knih) · src/commands/links.ts book?tree=&id=&do=folder (mkdir, openForUser, bez terminálu) · src/core/live.ts booksStatus pending · CHANGELOG.cs.md 1.35.0 „Snímky uložené do složky knihy“ · karta prace/1116-vyzkum-105-knihy-c · research:dddeb8a6 numberBookFiles stem = copyless(f), takeFiles same-as (i u knih: asideLine(b, …)) · 18fd10ec -->

<a id="R6.8.3"></a>
### R6.8.3 Nastavení knih

Od kolika úkolů se kniha nabízí a zda fronta pokračuje v téže knize, má každý výzkum svoje.

- **Hlídá kód:**
  - `books.minTasks`: od kolika úkolů se kniha nabídne ([R6.8](#R6.8)). Celé číslo od 1 do 999, výchozí 5;
  - `queue.sameBook`: `no` (výchozí: agent jen dostane větu o dalších úkolech knihy) nebo `yes` (fronta po sezení
    v knize se snímky na disku vezme napřed další úkol téže knihy, [R2.2.4](R2-lines-and-queue.md#R2.2.4));
  - změna v terminálu se ukáže v aplikaci a obráceně (aplikace zapisuje přes most týmiž příkazy).
- **Ovládání:** terminál: `strom config set books.minTasks <1–999> --for-tree`,
  `strom config set queue.sameBook yes|no --for-tree`, výchozí hodnota `strom config unset … --for-tree`; menu
  **Nastavení › Archivy › Knihy s nejvíc úkoly** (**Kniha nabízená ke stažení ručně od N úkolů**, **Další sezení
  v téže knize**). Aplikace: **Výzkum u stromu › Knihy** ([S4.4.6](S4-research-from-the-app.md#S4.4.6)).
- **Platí od:** výzkum 1.35.0

<!-- zdroj: research:b1749433 src/core/config.ts BOOKS_MIN_TASKS 5, BOOKS_MIN_TASKS_MAX 999, SETTINGS books.minTasks, queue.sameBook (tree, no|yes), validace „whole number from 1 to 999“ · src/cli/menu-settings.ts booksSettings (1 ui.books.min, 2 ui.books.same), položka Archivy ui.archives.books (poslední) · src/core/live.ts POST /books (config set/unset --for-tree), booksSettings · assets/lang/cs.json ui.books.settings.title, ui.books.min, ui.books.same · CHANGELOG.cs.md 1.35.0 „Knihy v aplikaci Strom a jejich nastavení“ -->

<a id="R6.8.4"></a>
### R6.8.4 Pod kterou knihou úkol čeká

Čekající úkol patří pod knihu, kterou je třeba prohledat, ne pod knihu, ve které agent našel stopu (poznámka
v matrice narozených, která vede k oddacím jiné farnosti). Pod tou knihou ho ukazuje aplikace Strom ve skupinách
podle knihy ([S4.4.4](S4-research-from-the-app.md#S4.4.4)) a do její složky se ukládají snímky pro úkol čekající na
web.

- **Hlídá kód:** kniha čekajícího úkolu, v tomto pořadí:
  1. úkol čeká na snímky s čísly (`--images`): kniha těch snímků;
  2. kniha, kterou úkolu dal agent (`strom task wait|edit --book B…`);
  3. jediná kniha, jejíž číslo (B…) stojí v textu toho, na co úkol čeká, a která není mezi knihami, ve kterých úkol
     pracuje. Čísel víc: platí další body;
  4. úkol čeká na web nebo na ověření webu (`--kind web`, `--check`), pracuje v jedné knize a vedle ní jmenuje
     volným textem místo nebo knihu, která se teprve hledá: **bez knihy** (v aplikaci pod **Bez knihy**). Čísla
     záznamů (B…, R…) se za volný text nepočítají;
  5. jinak jediná kniha, ve které úkol pracuje; žádná nebo víc: bez knihy.
- **Co se tím řídí:**
  - kniha položky v aplikaci Strom a počty knih ([R6.8](#R6.8); kniha z `--book` se počítá vedle knihy, ve které
    úkol pracuje);
  - úkol čekající na web: jeho složka ve sdílené schránce (v **Co čeká** **Otevřít složku**, v aplikaci blok **Dodat**,
    [S4.4.7](S4-research-from-the-app.md#S4.4.7)) a návrat úkolu po uložení snímků do ní ([R6.7.2](#R6.7.2)). Úkol bez knihy složku nemá a složka knihy, ve které se našla
    stopa, se mu nenabízí.
- **Hranice:**
  - jen pro čekající úkoly. Fronta, otevřené a odložené úkoly zůstávají u knihy, ve které úkol pracuje;
  - nic se nepřepisuje: body 3–5 se počítají při čtení, text čekání ani odpovědi lidí se nemění;
  - `--book` jen u čekajícího úkolu a jen se živou knihou (neznámá nebo vzatá zpět je chyba). S `--images` jen táž
    kniha jako u snímků, jiná je chyba. Nové nastavení čekání `--book` smaže ([R6.2](#R6.2)). Starší strom pole
    nechá být.
- **Agent u úkolu:** `strom task show` ukáže řádek `book B… — the book to be searched`. Když úkol čekající na web
  nebo na ověření webu knihu nemá, výstup `strom task wait` agentovi řekne, jak ji dát, až bude založená
  (`strom recordset add`, pak `strom task edit T… --book B…`).
- **Jen metodika:** průvodce agenta: kniha k prohledání, ne ta, ve které se našla stopa: `--book B…`.
- **Proč:** lepší žádná kniha než cizí.
- **Ovládání:** terminál: `strom task wait T… --kind web --book B… --on "<co>"`, `strom task edit T… --book B…`,
  `strom task show T…`. Aplikace: **Čeká na vyřízení**, skupiny podle knihy
  ([S4.4.4](S4-research-from-the-app.md#S4.4.4)).
- **Platí od:** výzkum 1.35.0

<!-- zdroj: research:8d19d4f6 src/core/books.ts waitTarget (jen waiting bez awaits: wait.book → jediné živé B… ve waitingOn mimo where (BOOK_ID_IN) → null pro web/check s jednou knihou ve where a volným textem (RECORD_ID) → undefined), bookOfTask (awaits → waitTarget → jediná kniha where), booksOfTask (+ wait.book u waiting) · src/core/inboxwait.ts webWaitBook, inboxWaitOf (web) · src/commands/media.ts wakeWaiting (web: named || webWaitBook) · src/core/waiting.ts:441 book · src/core/live.ts:2180 · src/commands/tasks.ts waitOptions --book (requireRecord recordset, liveBook → chyba vzatá zpět, s --images jen táž kniha), task edit (jen waiting, task.not-waiting), taskDetail řádek book, task wait řádek pro web/check bez knihy · src/core/model.ts wait.book · assets/method/core.md (locate, request) „The book to search, not the one the trail was found in: `--book B…`.“ · CHANGELOG.cs.md 1.35.0 „Čekající úkol pod knihou, kterou je třeba prohledat“ · dirigent:prace/1117-vyzkum-kniha-cile (Návrh A–F, „lepší žádná kniha než cizí“), 1117-research-kniha-cile -->

<a id="R6.8.5"></a>
### R6.8.5 Celá kniha ke stažení: přepínač člověka a oprava úkolů

Archiv, jehož podmínky celou knihu najednou nabízejí nebo dovolují (jeden ZIP po přihlášení), ji dá jen účtu, který
schválil. Zda ji člověk má, říká jeho přepínač pro archiv: platí pro všechny knihy archivu na tomto počítači.

- **Hlídá kód:**
  - `strom task books whole <archiv> yes|no|default`: `no` (není ke stažení) – knihy archivu po snímcích; `yes`
    (je) – zase celá kniha najednou; `default` – podle podmínek archivu (je). Bez hodnoty vypíše, co je nastavené.
    Archiv je kniha (`B…`), archiv výzkumu (`R…`), jeho adresa nebo host. Archiv, jehož podmínky celou knihu
    nenabízejí, nemá co nastavit;
  - přepínač je jen člověka (jeho terminál, menu stromu, aplikace Strom), nikdy agenta: agent ho jen přečte a řekne,
    jak ho nastavit. Ukládá se ve složce nastavení uživatele vedle svolení archivu, kam agent nic nezapisuje;
  - **oprava úkolů** po přepnutí, `strom task books fix <archiv>`: čekající úkoly knih archivu, jejichž slova říkají
    opačný způsob stažení, než má člověk teď. Kniha je ke stažení: úkol, který čeká na snímky podle čísel, dostane
    napřed způsob celé knihy (ZIP knihy je obsahuje; dál čeká na tytéž snímky). Kniha ke stažení není: úkol, jehož
    slova říkají celou knihu (ZIP), dostane napřed způsob po snímcích. Úkol, který čeká na stránky knihy bez čísel
    snímků, zůstane, jak je, a řekne se (které snímky to jsou, strom neví);
  - bez `--apply` se oprava jen ukáže (zdarma, nic se nezapíše) i s razítkem; `--apply` ji zapíše jednou operací,
    s `--expect <razítko>` jen tehdy, když se od náhledu nic nezměnilo. `--undo` vrátí každému opravenému úkolu
    jeho vlastní slova, pokud je mezitím nikdo nezměnil. `--task` omezí opravu na vybrané úkoly. Zapsat i vrátit
    smí jen člověk;
  - z úkolu se nemění nic jiného: na co čeká, jeho kniha ani složka.
- **Ovládání:** terminál: `strom task books whole ebadatelna.soapraha.cz no`, `strom task books fix
  ebadatelna.soapraha.cz`, `--apply`, `--undo`. Aplikace: **Výzkum u tohoto stromu… › Knihy › Celá kniha ke
  stažení** ([S4.4.6](S4-research-from-the-app.md#S4.4.6)).
- **Platí od:** výzkum 1.40.0

<!-- zdroj: research:fd3172b6 src/core/wholebook.ts (záhlaví: K6.1–K6.4, wholeOfArg B…/R…/adresa/host, WHOLE_WORDS), src/core/wholestate.ts setWhole (core/terms.ts ArchiveRecord.wholeBook, složka nastavení uživatele), src/commands/tasks.ts strom task books whole (yes|no|default, jen člověk) a fix (--apply, --undo, --task, --expect, --dry-run) · src/core/live.ts POST /books/whole, POST /books/fix · strom help task books whole, task books fix (97f24e5a) · CHANGELOG.cs.md výzkumu 1.40.0 „Celá kniha archivu“ · dirigent:spec/105 U7 -->

<a id="R6.9"></a>
## R6.9 Kontrola zápisu čekání: `strom task audit`

Úkol čekající na snímky, které člověk uloží ručně, se vrátí do fronty sám jen tehdy, když je jeho čekání zapsané
tak, jak ho strom potřebuje: snímky jedné knihy výzkumu podle čísel (`--images B…:<čísla>`), nebo podle knihy
(`--kind web --book B…`). Jedna kniha na úkol, kniha je ve výzkumu (B…) a má složku ve sdílené schránce.
`strom task audit` najde čekající úkoly zapsané jinak a ke každému řekne opravu.

- **Hlídá kód:**
  - kontrolují se čekající úkoly, které nejsou vzaté zpět, nečekají na prověření ani na povolení a nečekají na
    dopis, rodinu ani na jiné;
  - nálezy:

    | Kód | Co je špatně |
    |---|---|
    | `images-as-text` | snímky knihy jsou jen ve slovech, bez knihy a čísel; i čekání podle knihy, jehož text jmenuje přesná čísla snímků té knihy |
    | `several-books` | jedno čekání chce snímky dvou nebo více knih |
    | `book-unknown` | kniha, kterou výzkum nemá (B…) |
    | `folder-missing` | úkolu chybí jeho složka ve sdílené schránce; jen když se čekání jinak nemění |

  - odhad („≈ sn. 160“, „asi“, „cca“) není číslo snímku. Slova pro snímky se poznají česky, německy, anglicky
    a polsky;
  - u každého nálezu je oprava, kterou strom navrhne: celá (`whole`), zčásti (`part`) nebo žádná (`none`, opravu
    napíše agent), a přesné příkazy ([R6.9.1](#R6.9.1));
  - jen čte, zdarma, bez sítě. Úkol, u kterého člověk čekání nechal, jak je, se nevypíše ([R6.9.1](#R6.9.1)).
- **Agent u úkolu:** nález se agentovi řekne, když čekání zapisuje, a strom takové čekání nezapíše
  ([R6.9.2](#R6.9.2)).
- **Ovládání:** terminál:
  - `strom task audit`: všechny čekající úkoly s nálezem; na konci kontrolní seznam čekání (`each wait: …`).
    Bez nálezu „every waiting task's wait is as strom needs it“;
  - `strom task audit T…`: jeden úkol; `--all` i úkoly, které člověk nechal, jak jsou; `--json`.

  Aplikace: značka a oprava v **Čeká na vyřízení** ([S4.4.8](S4-research-from-the-app.md#S4.4.8)).
- **Platí od:** výzkum 1.35.0

<!-- zdroj: research:61c95c53, 1fe47bf3, 15312d00, 6775c199 src/core/taskaudit.ts audited (waiting, ne retracted, awaitsCheck, awaitsPermission, ne letter/family/other), findingsOf (images-as-text, several-books, book-unknown, folder-missing jen se sdílenou schránkou a bez jiného přepisu), fixOf (can whole/part/none), odhad ≈/asi/cca není číslo, slova snímků cs/de/en/pl, WAIT_CHECKLIST · src/commands/tasks.ts task audit (--all, --json, „every waiting task's wait is as strom needs it“, each wait: checklist) · strom help task audit („Reads only, free, no network.“) · CHANGELOG.cs.md 1.35.0 · app:docs/ZADANI_VYZKUM_kontrola-ukolu.md „Odpověď výzkumu (U2)“ · dirigent:spec/109 K1.3 -->

<a id="R6.9.1"></a>
### R6.9.1 Oprava v jednom kroku a cesta zpět

Oprava se zapíše jednou operací a jde vzít zpět, dokud se nic z ní nezměnilo. Co člověk chce nechat, jak je, může
nechat.

- **Hlídá kód:**
  - `--fix` (operace `task.audit-fix`, jeden commit): úkol čeká na snímky jedné knihy, podle čísel, jinak podle
    knihy. Každá další kniha dostane vlastní úkol se stejným co, proč a hotovo, když, oddělený od původního. Text
    čekání se rozdělí tak, aby se žádné slovo neztratilo: nadpis seznamu jde s každým úkolem, závěr a části bez
    knihy zůstanou u původního, položka knihy zůstane celá;
  - kniha, kterou výzkum nemá, zůstane čekáním ve slovech ve vlastním úkolu: napřed kniha
    (`strom recordset add`), pak `--images`. Když jsou všechny knihy neznámé, strom nic nemění a opravu napíše agent;
  - oprava založí složky a vezme snímky, které v nich už leží: úkol, který má všechny snímky, se vrátí do fronty;
  - `--expect <stamp>`: zapíše jen úkol, který je stejný jako při návrhu opravy, jinak odmítne (`audit.changed`).
    Úkol, který už nečeká, nebo oprava bez změny se odmítne (`audit.none`);
  - `--unfix` (operace `task.audit-unfix`) vrátí opravu, dokud se žádný z jejích úkolů nezměnil, jinak
    `audit.changed`. Oddělené úkoly se vezmou zpět (nikdy se nesmažou), původní úkol čeká přesně jako dřív. Uložené
    snímky zůstanou zaregistrované;
  - `--keep` (operace `task.audit-keep`): člověk nechá čekání, jak je. Jen člověk, agentovi strom `--keep`
    i `--unkeep` odmítne (`audit.person-only`). Platí, dokud se čekání nezmění a nové nálezy jsou mezi těmi, které
    člověk nechal. Zapíše se, kdo a kde to dal (terminál nebo aplikace). `--unkeep` (operace `task.audit-unkeep`) to
    vezme zpět.
- **Historie úkolu:** `strom task show T…` ukáže řádek „audit  kept as it is …“ nebo „fixed by the audit … (T…
  split off) — undone by strom task audit T… --unfix“. Od výzkumu 1.42.0 je čas opravy místním časem počítače.
- **Aplikace:** most dává u čekající položky nález (`audit`: druhy, oprava, razítko), náhled opravy
  (`GET <token>/waiting/<T…>/fix`) a zápis (`POST <token>/waiting/<T…>` s `do: fix|unfix|keep|unkeep`
  a `expect`), funkce `tasks.audit`. Platí i v Archivu Stromu
  ([S4.4.8](S4-research-from-the-app.md#S4.4.8), [S4.4.9](S4-research-from-the-app.md#S4.4.9)).
- **Ovládání:** terminál: `strom task audit T… --fix`, `--unfix`, `--keep`, `--unkeep`, `--expect <stamp>`,
  `--dry-run`. Aplikace: **Opravit**, **Vrátit** v oznámení, **Nechat, jak je**.
- **Platí od:** výzkum 1.35.0

<!-- zdroj: research:9c8ed4ae src/commands/tasks.ts task show localAt (fixed by the audit místním časem) -->
<!-- zdroj: research:61c95c53, 15312d00, 6775c199 src/core/taskaudit.ts fixOf (wait-images / wait-book, split, left book-unknown, jen neznámé → nic), applyAuditFix (atomicky, expect → audit.changed, bez změn audit.none, before, rozdělení textu, splitFrom, op task.audit-fix), takeWaiting, sealAuditFix, undoAuditFix (audit.changed, dropped + retracted, original přesně, snímky zůstanou, op task.audit-unfix), keepAudit (auditKept at, by, givenIn, kinds, wait; podmnožina druhů; op task.audit-keep / task.audit-unkeep) · src/commands/tasks.ts task audit (--fix, --unfix, --keep, --unkeep, --expect jen s fix/keep, audit.person-only, STROM_FOR_APP → by app), task show řádky audit · strom help task audit · app:docs/ZADANI_VYZKUM_kontrola-ukolu.md „Odpověď výzkumu (U2)“ (most, kódy 409/404/503/423/507, i v archivu) · dirigent:spec/109 K1.5 -->

<a id="R6.9.2"></a>
### R6.9.2 Čekání se nezapíše špatně a agent se to dozví

Strom čekání s nálezem nezapíše a agentovi řekne, co u úkolu ještě není, jak má být.

- **Hlídá kód:**
  - `strom task wait` a `strom task edit` s `--on`, `--kind`, `--url` nebo `--book` čekání s nálezem odmítnou
    (`task.wait-images`) a dají přesné příkazy. Chybějící složka se neodmítá;
  - po `strom task wait` dostane agent řádek „check the task's wait: …“ s kontrolním seznamem, když čekání ještě
    není, jak má být. `strom task park`, jehož důvod jmenuje snímky knihy výzkumu, agentovi řekne, že ručně
    ukládané snímky jsou čekání, ne odložení, s přesným příkazem;
  - `strom session close` řekne totéž za úkoly sezení (`--json`: `audit`); `strom session finish` ne;
  - `strom chat --task T…` u úkolu s nálezem začne pro agenta větou „Jeho čekání není zapsané tak, jak ho strom
    potřebuje (…). Spusť `strom task audit T…`, navrhni mi opravu a zapiš ji, až s ní tady budu souhlasit.“
- **Hranice:** agent opravu zapíše až po souhlasu člověka v rozhovoru. Nechat čekání, jak je, smí jen člověk
  ([R6.9.1](#R6.9.1)).
- **Ovládání:** terminál: `strom task wait`, `strom task edit`, `strom task park`, `strom session close`,
  `strom chat --task T…`. Aplikace: **Probrat s agentem** u nálezu ([S4.4.8](S4-research-from-the-app.md#S4.4.8)).
- **Platí od:** výzkum 1.35.0

<!-- zdroj: research:61c95c53, 15312d00 src/core/taskaudit.ts refuseWait (task.wait-images, kromě folder-missing, waitCommands), WAIT_CHECKLIST · src/commands/tasks.ts checkWaitLine, parkedForImages · src/commands/session.ts:373 session close (check of each wait, --json audit) · assets/lang/cs.json ui.chat.task.audit.say, ui.chat.task.audit.images/books/unknown/folder.say · CHANGELOG.cs.md 1.35.0 · app:docs/ZADANI_VYZKUM_kontrola-ukolu.md „Odpověď výzkumu (U2)“ K1.1, K1.2, V11 · dirigent:spec/109 K1.1, K1.2 -->
