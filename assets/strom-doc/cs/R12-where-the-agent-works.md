<a id="R12"></a>
# R12 Kde agent pracuje a co strom hlídá

S agentem (Claude Code, Codex, Antigravity, Grok Build, OpenCode) se mluví v terminálu, nebo v desktopové aplikaci
agenta, když ji strom otevírá; samostatná práce běží bez rozhovoru. Podle toho
se liší, kde se mluví, jaký prohlížeč agent použije, co strom hlídá, co udělá člověk a co bez agenta v terminálu
nejde. Pravidla archivů jsou všude stejná ([R9](R9-archives.md)); liší se jen to, před čím strom stojí. Popisuje
výzkum 1.30.0. U pravidel je rozlišeno, co **hlídá kód** (příkaz `strom` nebo hook agenta to odmítne) a co je jen
**pravidlo metodiky**. Co na Macu živě ověřené není, říká [R12.6](#R12.6).

<!-- zdroj: dirigent:spec/062-hlidani-desktop-a-codex/spec.md K5.1, K5.2 · test/vysledek-desktop-chrome.md · test/vysledek-062-u4-desktop.md · test/vysledek-1106-vyzkum-062-desktop.md · research:CHANGELOG.cs.md 1.29.0 · src/core/which.ts AGENTS -->

<a id="R12.1"></a>
## R12.1 Způsoby práce: tabulka

| Způsob práce | Kde se mluví | Prohlížeč agenta | Co strom hlídá | Krok člověka | Bez agenta v terminálu |
|---|---|---|---|---|---|
| Claude Code v terminálu | terminál: Claude Code ve složce výzkumu (`strom chat --where terminal`) | Chrome s rozšířením Claude in Chrome ([R9.4.1](R9-archives.md#R9.4.1)) | prohlížeč v Chromu ([R9.4](R9-archives.md#R9.4)), stažení webu ([R9.3](R9-archives.md#R9.3)), příkazy v příkazové řádce agenta | svolení archivu ([R9.2](R9-archives.md#R9.2)) | – (Claude Code v terminálu je) |
| aplikace Claude (záložka Code) a Claude Code v terminálu | aplikace Claude, záložka Code (`strom chat`) | Chrome s Claude in Chrome, nebo vestavěný prohlížeč aplikace ([R12.2](#R12.2)) | prohlížeč v Chromu i vestavěný prohlížeč aplikace, stažení webu, příkazy v příkazové řádce agenta i v terminálu aplikace ([R12.3](#R12.3)) | potvrdit složku (Trust workspace) a odeslat připravenou zprávu; svolení archivu | nic nechybí: samostatná práce a čtení skenů běží přes Claude Code v terminálu |
| aplikace Claude bez Claude Code v terminálu | aplikace Claude, záložka Code (`strom chat`) | jako v řádku výš | jako v řádku výš | jako v řádku výš; instalace Claude Code, kterou strom nabídne a jde odmítnout ([R12.4](#R12.4)) | samostatná práce (`strom run`), čtení skenů čtenáři (`strom read`) a práce z aplikace Strom ([R12.4](#R12.4)) |
| Codex v terminálu | terminál: Codex ve složce výzkumu (`strom chat --where terminal`) | prohlížeč, Chrome a ovládání počítače Codexu, pokud je má jeho nastavení ([R12.5](#R12.5)) | příkazy `strom` podle pravidel stromu pro Codex; prohlížeč Codexu podle adres v jeho kódu, až člověk potvrdí hook stromu; ovládání počítače a hledání na webu Codexu ne ([R12.5](#R12.5)) | důvěřovat složce výzkumu (až pak platí pravidla stromu) a potvrdit hook stromu (**Review hooks**, `/hooks`); svolení archivu | – (Codex v terminálu je) |
| aplikace ChatGPT (Codex) | aplikace ChatGPT (`strom chat`) | prohlížeč aplikace ChatGPT ([R12.5.1](#R12.5.1)) | prohlížeč podle adres v jeho kódu jako u Codexu v terminálu, když aplikace pracuje ve složce výzkumu na tomto počítači a hooky stromu jsou potvrzené; konverzaci v cloudu ChatGPT ne ([R12.5.1](#R12.5.1)) | podle `strom chat` potvrdit složku a odeslat připravenou zprávu (není ověřeno, [R12.6](#R12.6)); potvrdit hooky stromu; u dialogu ChatGPT „cloudový prohlížeč“ k archivu s omezením zvolit **Zamítnout** ([R12.5.1](#R12.5.1)); svolení archivu | samostatná práce, čtení skenů čtenáři a práce z aplikace Strom ([R12.5](#R12.5)) |
| Antigravity v terminálu | terminál: Antigravity (`agy`) ve složce výzkumu (`strom chat`); aplikaci Antigravity strom neotevírá ([R12.7](#R12.7)) | prohlížeč Antigravity, pokud ho agent má; strom ho nehlídá ([R12.7](#R12.7)) | jen to, co odmítne `strom` sám: příkazy, které patří jen člověku; hook ani pravidla ve složce výzkumu Antigravity nemá ([R12.7](#R12.7)) | svolení archivu | – (Antigravity v terminálu je) |
| Grok Build v terminálu | terminál: Grok (`grok`) ve složce výzkumu (`strom chat`); aplikaci Groku strom neotevírá ([R12.8](#R12.8)) | žádný, který by strom hlídal ([R12.8](#R12.8)) | stažení webu ([R9.3](R9-archives.md#R9.3)) a příkazy v příkazové řádce agenta: hooky a pravidla stromu v `.grok/` ([R12.8](#R12.8)) | nic navíc: `strom chat` spustí Grok se složkou výzkumu jako důvěryhodnou; svolení archivu | – (Grok v terminálu je) |
| OpenCode v terminálu | terminál: OpenCode ve složce výzkumu (`strom chat --where terminal`) | žádný, který by strom hlídal ([R12.9](#R12.9)) | příkazy a soubory podle pravidel stromu v `opencode.json`; stažení webu ani prohlížeč ne ([R12.9](#R12.9)) | schválit příkazy mimo `strom`, na které se OpenCode zeptá (mimo úroveň `full`); svolení archivu | – (OpenCode v terminálu je) |
| aplikace OpenCode | aplikace OpenCode (`strom chat`) | jako u OpenCode v terminálu | jako u OpenCode v terminálu (není ověřeno, [R12.6](#R12.6)) | podle `strom chat` potvrdit složku a odeslat připravenou zprávu (není ověřeno, [R12.6](#R12.6)); svolení archivu | samostatná práce, čtení skenů čtenáři a práce z aplikace Strom ([R12.9](#R12.9)) |
| samostatný běh `strom run` | nikde: agent pracuje sám; průběh ukazuje terminál a aplikace Strom ([S1.4](S1-connecting-app-and-research.md#S1.4)) | Claude Code: Chrome podle úkolu ([R9.4.1](R9-archives.md#R9.4.1)); Codex: prohlížeč a ovládání počítače vypnuté ([R12.5](#R12.5)); Grok: bez MCP serverů Claude Code a Cursoru ([R12.8](#R12.8)); Antigravity a OpenCode: strom nic nemění | Claude Code a Grok: jako v terminálu; Codex: příkazy `strom`; Antigravity a OpenCode: co pravidla nedovolí, je odmítnuto, nikdo se neptá ([R12.7](#R12.7), [R12.9](#R12.9)) | spustit běh; svolení archivu předem, při běhu nikdo není u toho ([R9.7](R9-archives.md#R9.7)) | celý běh: skončí dřív, než padne otázka nebo odhad ceny ([R12.4](#R12.4)) |

- **Hlídá kód:**
  - hooky stromu v `.claude/settings.json` výzkumu spouští Claude Code v terminálu i aplikace Claude (záložka Code);
    Codex v terminálu i v aplikaci ChatGPT čte pravidla stromu v `.codex/rules/strom.rules` a hooky stromu
    v `.codex/hooks.json`, Grok Build v `.grok/config.toml` (a hooky stromu v `.grok/hooks/strom.json`), OpenCode
    v `opencode.json`; Antigravity čte jen pokyny `AGENTS.md`;
  - příkazy, které patří jen člověku (přihlášení, pečeť, svolení archivu a další), odmítne `strom` sám každému
    agentovi, kterého pozná, u všech pěti agentů;
  - z aplikací agentů se nic nevypíná. Jediná výjimka je samostatný běh s Codexem bez osobních doplňků agenta
    ([R12.5](#R12.5)).
- **Hranice:** ovládání počítače (computer use) strom nehlídá u žádného agenta: agent jím ovládá počítač jako
  člověk. Co ovládání počítače v aplikaci Strom a ve výzkumu umí a neumí, říká [R12.10](#R12.10).
- **Jen metodika:** agent ve všech způsobech práce spouští `strom` ve své příkazové řádce a z vlastní vůle nepoužije
  prohlížeč, který strom nedoporučuje ([R9.4.2](R9-archives.md#R9.4.2)).
- **Ovládání:** terminál: `strom chat` (kde, říká nastavení `agent.where`: `app` aplikace agenta, `terminal` terminál;
  bez nastavení aplikace, když je nainstalovaná), `strom chat --where app|terminal` jednou jinak, `strom agents use
  claude|codex|antigravity|grok|opencode`, `strom doctor` (řádky **kde se mluví s agentem**, **agent v terminálu**,
  **prohlížeč (Claude in Chrome)**, **prohlížeč desktopových aplikací**, **aplikace ChatGPT**, **hooky Codexu
  (prohlížeč)**).
- **Platí od:** výzkum 1.29.0
- **Od výzkumu 1.49.0:** řádek aplikace ChatGPT: její prohlížeč strom hlídá ([R12.5.1](#R12.5.1)).
- **Od výzkumu 1.43.0:** na Windows spouští agent strom z Git Bash, kde je, a text předává souborem
  (`strom --args-file`). Hook stromu u Claude Code, Grok Build a v terminálu aplikace Claude odmítne strom přes
  cmd.exe se znaky, které cmd.exe čte jako své ([R12.12](#R12.12)).

<!-- zdroj: research:src/core/apps.ts DESKTOP_APPS (claude://code/new, codex://new; mac Claude.app, Codex.app, ChatGPT.app) · src/commands/start.ts:156-217 strom chat (where app|terminal, ui.chat.app.open) · src/core/config.ts:311 agent.where, :316 agent.addons · src/agents/files.ts codexRules · src/core/agentcli.ts · src/cli/main.ts:290 (def.person && isAgent) · src/core/which.ts detectAgent · src/commands/setup.ts:556-558 doctor codexhooks (ui.doc.codexhooks; ui.doc.codexhooks.terminal jen při chatgptApp) · assets/lang/cs.json ui.doc.where, ui.doc.cli, ui.doc.browser, ui.doc.desktop · test/vysledek-desktop-chrome.md (Trust workspace, odkaz jen předvyplní zprávu) -->

<a id="R12.2"></a>
## R12.2 Prohlížeč v aplikaci Claude

Aplikace Claude má dva prohlížeče: Chrome s rozšířením Claude in Chrome a vlastní vestavěný prohlížeč. Strom oba
hlídá stejně.

- **Hlídá kód (hook před otevřením stránky):**
  - vestavěný prohlížeč dostane stejná pravidla jako prohlížeč v Chromu ([R9.4](R9-archives.md#R9.4)): archiv, který
    pouští jen prohlížeč člověka, je bez svolení **přes prohlížeč** odmítnut se stejnou radou; povolený se zapíše
    a drží své tempo spolu s Chromem a stažením webu;
  - nástroje na stránce (čtení stránky, hledání, skript) se kontrolují podle webu, který byl v té záložce otevřen
    naposledy. Záložky vestavěného prohlížeče a Chromu se nepletou;
  - místní stránky (localhost, soubor na počítači) nic neomezuje. Most do aplikace Strom je vždy odmítnut.
- **Hranice:** který prohlížeč agent použije, řídí aplikace Claude: její nastavení **Preferred browser** a to, zda
  je rozšíření v Chromu připojené. S Chromem jako preferovaným jdou weby přes Chrome. Ovládání počítače aplikace
  Claude strom nehlídá: agent jím ovládá počítač jako člověk.
- **Jen metodika:** strom vestavěný prohlížeč nedoporučuje: agent ho z vlastní vůle nepoužije
  ([R9.4.2](R9-archives.md#R9.4.2)).
- **Proč:** aplikace Claude spouští hooky výzkumu i před svým vestavěným prohlížečem, takže strom může každou adresu
  posoudit jako u Chromu.
- **Ovládání:** aplikace Claude: nastavení **Preferred browser**. Terminál: `strom doctor`, řádek **prohlížeč
  desktopových aplikací** a u prohlížeče v Chromu **v rozhovoru v aplikaci Claude ano; samostatná práce
  (strom run) jen s Claude Code v terminálu**.
- **Platí od:** výzkum 1.29.0

<!-- zdroj: research:src/core/browser.ts (matcher mcp__(remote-devices__)?Claude_Browser__*) · src/core/chromehook.ts · src/core/webgate.ts browserGate · assets/lang/cs.json ui.doc.desktop.unwatched, ui.doc.browser.apponly (1.37.0: research:91631d2e bez neexistujícího „--chrome“, K051) · CHANGELOG.cs.md 1.29.0 · test/vysledek-062-u4-desktop.md kroky 1–3 (preview_start, navigate: deny; example.com allow) · test/vysledek-1106-vyzkum-062-desktop.md bod 3 (localhost, most, záložky app:) · test/vysledek-desktop-chrome.md bod 4 (Preferred browser), bod 6 -->

<a id="R12.3"></a>
## R12.3 Terminál aplikace Claude

Aplikace Claude má i vlastní terminál. Příkazy v něm platí stejně jako v příkazové řádce agenta.

- **Hlídá kód (hook před příkazem v terminálu aplikace):**
  - co dělá jen člověk, je agentovi odmítnuto: přihlášení (`strom login`), pečeť (`strom seal`), instalace
    a odebrání konektoru, svolení archivu (`strom allow`), schválení vyprávění, rozhodnutí hypotézy, odpověď na
    místo a další příkazy člověka, i s plnou cestou ke `strom` nebo s proměnnou před ním;
  - git, který výzkum agentovi zakazuje, je odmítnut;
  - most do aplikace Strom je odmítnut (jeho adresa i soubor, ve kterém je).
- **Hranice:** strom terminál aplikace mezi dovolené příkazy nepřidává: každý příkaz v něm schvaluje člověk, jako
  dosud. Terminál aplikace je přihlašovací shell uživatele s jeho cestou k programům.
- **Jen metodika:** agent spouští `strom` ve své příkazové řádce, ne v terminálu aplikace.
- **Proč:** pravidla stromu pro příkazovou řádku agenta na terminál aplikace samy nedosáhnou; hook stromu je
  přenese.
- **Ovládání:** nic: platí samo ve výzkumu.
- **Platí od:** výzkum 1.29.0
- **Od výzkumu 1.43.0:** na Windows hook terminálu aplikace odmítne i strom se znaky, které cmd.exe čte jako své,
  a řekne cestu přes soubor ([R12.12](#R12.12)).

<!-- zdroj: research:src/core/desktopterminal.ts desktopTerminalRefusal · src/core/bridgeguard.ts · src/agents/files.ts (CLAUDE.md: use Bash for strom commands … never its terminal) · test/vysledek-1106-vyzkum-062-desktop.md bod 4 · test/vysledek-062-u4-desktop.md krok 4 (fish, PATH uživatele), kroky 5–6 · CHANGELOG.cs.md 1.29.0 -->

<a id="R12.4"></a>
## R12.4 Aplikace Claude bez Claude Code v terminálu

Aplikace Claude stačí na rozhovor. Co strom spouští sám, spouští Claude Code v terminálu.

- **Hlídá kód:**
  - samostatná práce (`strom run`), čtení skenů čtenáři (`strom read`), opravy a práce z aplikace Strom bez
    Claude Code v terminálu skončí kódem `agent.cli-missing`, dřív než padne otázka nebo odhad ceny. Hláška nabídne
    pokračovat v rozhovoru v aplikaci (`strom chat`) a instalaci Claude Code;
  - most aplikaci Strom řekne, že čtení není připravené, se stejným kódem;
  - `strom setup` ukáže řádek **Claude – aplikace (samostatná práce a čtení skenů potřebují Claude Code)**
    a nabídne instalaci Claude Code. Jde ji odmítnout; bez člověka se jen vypíše instalační řádek;
  - `strom doctor` varuje (není to chyba) v řádku **agent v terminálu**: **samostatná práce, čtení skenů a práce
    z aplikace Strom potřebují Claude Code v terminálu**; `strom doctor --fix` nabídne instalaci;
  - v rozhovoru bez Claude Code v terminálu čte skeny čtenář skenů stromu přímo v rozhovoru (místo `strom read`).
- **Hranice:** kopii Claude Code, kterou má aplikace Claude v sobě, strom nikdy nepoužije: spouští jen Claude Code
  nainstalovaný v terminálu.
- **Proč:** rozhovor vede aplikace, ale samostatnou práci a čtenáře spouští strom příkazem Claude Code. Říct to
  předem šetří souhlas i odhad ceny, které by k ničemu nevedly.
- **Ovládání:** terminál: `strom doctor`, `strom doctor --fix`, `strom setup`, `strom chat`.
- **Platí od:** výzkum 1.29.0

<!-- zdroj: research:src/core/agentcli.ts CLI_MISSING, appWithoutCli, claudeInstallLine, „The Claude Code a desktop app carries inside it is never used“ · src/commands/setup.ts:471 ui.doc.cli.missing · assets/lang/cs.json ui.setup.cli.apponly, ui.error.agent.cli-missing.app.hint · test/vysledek-1106-vyzkum-062-desktop.md bod 5 (doctor warn, run/read rc 1 ×4 jazyky, setup, most /status a 503, brief strom-scan-reader) · prace/1106-vyzkum-062-desktop/pruzkum.md B (přibalený Claude Code) · CHANGELOG.cs.md 1.29.0 -->

<a id="R12.5"></a>
## R12.5 Codex: v terminálu a v aplikaci ChatGPT

Codex se spouští v terminálu, nebo v aplikaci ChatGPT (starší samostatná aplikace Codex ji předchází). Prohlížeč,
Chrome a ovládání počítače jsou jeho zásuvné moduly v jednom nastavení Codexu (`~/.codex/config.toml`), které
sdílí terminál i aplikace. Prohlížeč Codex ovládá kódem v JavaScriptu (nástroj `js`), ne adresou stránky. Hooky
stromu platí pro Codex v terminálu i pro aplikaci ChatGPT, která pracuje ve složce výzkumu na tomto počítači
([R12.5.1](#R12.5.1)).

- **Hlídá kód:**
  - příkazy `strom` podle pravidel stromu pro Codex (`.codex/rules/strom.rules`): `strom` je dovolený, přihlášení,
    pečeť, instalace a odebrání konektoru a git jsou zakázané. Codex tato pravidla čte, až člověk složce výzkumu
    důvěřuje;
  - před každým voláním prohlížeče Codexu a od výzkumu 1.49.0 i po něm běží hook stromu (`.codex/hooks.json`). Codex
    ho spustí, až člověk složce výzkumu důvěřuje a hook **strom** v Codexu potvrdí (Trust). strom za člověka nic
    nepotvrzuje;
  - adresa stránky napsaná v kódu: stejné rozhodnutí jako u prohlížeče v Chromu ([R9.4](R9-archives.md#R9.4)).
    Archiv, který pouští jen prohlížeč člověka, je bez svolení **přes prohlížeč** odmítnut se stejnou radou; povolený
    se zapíše a drží své tempo spolu se stažením webu téhož webu. Dvě stránky archivů v jednom volání jsou odmítnuty:
    stránky jdou po jedné. Most do aplikace Strom je odmítnut vždy; místní adresy (localhost) hook neposuzuje;
  - kód, který pracuje se stránkou bez adresy: platí pro něj web, který hook v sezení pustil naposledy;
  - **po kliknutí** a jiném kroku (klávesa, vyplnění, zpět, adresa složená v kódu) je stránka neznámá. Další krok se
    odmítne, dokud ji samostatné volání nepřečte nebo se stránka neotevře celou adresou. Kam krok vedl, řekne stromu
    hook po volání (od výzkumu 1.49.0);
  - na stránce archivu je v jednom volání jedna otevřená stránka, jeden krok nebo jeden požadavek, nikdy ve smyčce (od
    výzkumu 1.49.0);
  - kód bez adresy, kterou by strom viděl, když v sezení ještě žádný web puštěný nebyl: neodmítne se. Zapíše se jako
    nehlídaný (`strom net web` ho počítá) a agent jednou za sezení dostane radu psát adresu každé stránky přímo do
    volání;
  - otázku člověku Codex z hooku nepřijme: kde by se strom ptal (víc požadavků na jeden web, než sezení smí), je
    volání odmítnuto;
  - samostatný běh (`strom run`) s Codexem bez osobních doplňků agenta (`agent.addons off`, výchozí) vypne jeho
    zásuvné moduly, prohlížeč a ovládání počítače. S `agent.addons on` a v rozhovoru zůstanou, jak je člověk má;
  - `strom doctor`, `strom setup` a `strom chat` u Codexu v terminálu řeknou, když hook stromu čeká na potvrzení, od potvrzení se
    změnil, je v Codexu vypnutý, hooky Codexu jsou vypnuté, Codex složce výzkumu nedůvěřuje, nebo soubor hooku
    chybí. Stav čtou jen z nastavení Codexu. Soubor hooku, který jen chybí nebo je zastaralý, není varování: zapíše
    se znovu sám, až strom příště spustí agenta (`strom chat`, `strom run`), a do té doby se nic neztrácí;
  - s potvrzeným hookem stromu u Codexu v terminálu (ne při zvolené aplikaci ChatGPT) řekne `strom doctor` řádkem
    **prohlížeč Codexu (terminál)**, že Codex prohlížeč nemá: varování, když jeho plugin prohlížeče (`chrome@…`,
    `browser@…`) je zapnutý, ale v terminálu nemá svůj skill (s odkazem `strom doc R12.5`); bez varování, když žádný
    plugin prohlížeče zapnutý není. Plugin se skillem tento řádek nemá. Stav čte jen z nastavení Codexu a z mezipaměti
    jeho zásuvných modulů (`~/.codex/plugins/cache/…/skills/…/SKILL.md`), Codex nespouští.
- **Hranice:**
  - dokud hook potvrzený není, a znovu po každé jeho změně, Codex ho přeskakuje: prohlížeč Codexu pak strom
    nehlídá;
  - ovládání počítače Codexu (kód, který ovládá jiné aplikace) hook nechá být: strom ho nehlídá ani nezapisuje
    ([R12.10](#R12.10));
  - hledání na webu Codexu žádný hook nevidí;
  - kontrola archivu (`strom net web --check --browser`), `strom doctor`, `strom media save` a aplikace Strom počítají
    s prohlížečem Codexu jen v terminálu, s potvrzeným hookem stromu a se zapnutým pluginem prohlížeče Codexu
    (`chrome@…`, případně `browser@…`), který má v terminálu svůj skill (návod pro agenta, jak prohlížeč spustit).
    Plugin nainstalovaný aplikací ChatGPT ho v terminálu nemá (zjištěno 30. 11. 2026, Codex 0.167.0). Bez potvrzeného
    hooku, bez skillu, s vypnutým pluginem, v aplikaci ChatGPT a v samostatném běhu bez osobních doplňků agenta
    (`agent.addons off`, výchozí) strom s prohlížečem Codexu nepočítá: úkol u archivu jen přes prohlížeč čeká na
    snímky od člověka ([R9.4.3](R9-archives.md#R9.4.3));
  - bez Codexu v terminálu (jen aplikace ChatGPT) strom samostatnou práci, čtení skenů čtenáři ani práci
    z aplikace Strom nespustí; skončí stejným kódem `agent.cli-missing` jako u Claude ([R12.4](#R12.4)).
- **Jen metodika:** prohlížeč Codexu v terminálu (nástroj `js`) s potvrzeným hookem stromu a se skillem pluginu
  prohlížeče je cesta stromu do archivu, kam smí jen prohlížeč člověka, stejně jako Claude in Chrome: se svolením **přes prohlížeč** uloží agent
  snímky, které úkol potřebuje, sám přes `strom media save` ([R9.5](R9-archives.md#R9.5)). Skript, který příkaz
  vypíše, spustí v kartě nástrojem `js`; to je práce přes strom, ne jeho obcházení. Adresu každé stránky píše přímo
  do volání (`tab.goto("https://…")`), po jedné stránce, a řadu stránek archivu neproklikává. Snímky uloží člověk,
  jen když prohlížeč k archivu nedosáhne, nebo když s ním strom nepočítá (hook nepotvrzený, plugin prohlížeče
  bez skillu nebo vypnutý, aplikace ChatGPT, samostatný běh bez osobních doplňků; [R9.6](R9-archives.md#R9.6)).
- **Proč:** prohlížeč Codexu se ovládá kódem, ne adresou stránky. strom posoudí jen adresu, kterou v kódu vidí nebo
  kterou mu Codex po volání řekne.
- **Ovládání:** Codex v terminálu ve složce výzkumu: **Review hooks** (`/hooks`) → hook **strom** → **Trust**; aplikace
  ChatGPT: Nastavení › Hooks (nebo **Review hooks** u pole pro zprávu) → hook **strom** → **Trust**.
  Terminál: `strom doctor` (řádky **prohlížeč desktopových aplikací**, **hooky Codexu (prohlížeč)** a **prohlížeč
  Codexu (terminál)**),
  `strom agents sync` (zapíše chybějící
  soubor hooku), `strom net web` (počet nehlídaných volání), `strom config set agent.addons on|off`.
- **Platí od:** výzkum 1.27.0 (vypnutí prohlížeče a ovládání počítače v samostatném běhu); `agent.addons` od 1.14.0;
  hook před prohlížečem Codexu, chybějící Codex v terminálu a prohlížeč Codexu s potvrzeným hookem jako cesta stromu
  k archivu jen přes prohlížeč (stav prohlížeče, rada agentovi, `strom media save`) od 1.29.0
- **Od výzkumu 1.30.0:** hook hlídá i prohlížeč, který Codex otevře přes `createBrowserTab`; adresa v tom volání se
  posoudí stejně. Hook se tím změnil, takže ho Codex přeskakuje, dokud ho člověk znovu nepotvrdí (**Trust**).
  `strom setup` a `strom chat` u aplikace ChatGPT o hookách Codexu nemluví.
- **Od výzkumu 1.39.0:** samostatný běh bez osobních doplňků agenta (prohlížeč Codexu vypnutý) strom za běh
  s prohlížečem nepočítá ani s potvrzeným hookem: úkol čeká na snímky od člověka. Pokyny stromu pro všechny
  výzkumy i brief Codexu jmenují jeho nástroj `js` jako cestu stromu do archivu jen přes prohlížeč; prohlížeč aplikace
  ChatGPT jako jiný, nehlídaný. Prohlížeč Codexu v terminálu je cesta stromu jen se zapnutým pluginem prohlížeče,
  který má v terminálu svůj skill; bez něj Codex prohlížeč nemá a snímky uloží člověk. `strom doctor` to řekne
  řádkem **prohlížeč Codexu (terminál)**. Brief agenta s rozšířením Claude in Chrome jmenuje prohlížeč Codexu v terminálu
  s potvrzeným hookem a skillem jako cestu stromu.
- **Od výzkumu 1.43.0:** na Windows vedou pokyny `AGENTS.md` Codex k textu přes soubor (`strom --args-file`); hook
  před příkazem Codex nemá ([R12.12](#R12.12)).
- **Od výzkumu 1.43.0:** pod úrovní `full` (v sandboxu Codexu) spustí čtenáře snímků strom mimo sandbox přes relé,
  které otevřou `strom run` a `strom chat` v terminálu ([R8.3](R8-reading-scans.md#R8.3)). Mimo sandbox běží jen
  příkazy čtenářů nad tímtéž výzkumem; úroveň Codexu se nemění. V aplikaci ChatGPT relé není: `strom read` vypíše
  příkaz pro terminál člověka.
- **Od výzkumu 1.49.0:** přibyl hook po volání prohlížeče a Codex ho chce potvrdit zvlášť: `strom agents sync`, pak
  `/hooks` → **Trust**. Do té doby platí hook před voláním dál, stránku po kliknutí ale strom nezná a agent pokračuje
  jen přes adresy. `strom doctor` to řekne v řádku **hooky Codexu (prohlížeč)**.

<!-- zdroj 1.49.0: research:c5cf1664 src/core/codexhook.ts (hlavička: K1.2 stránka po kroku neznámá, K1.3 jeden krok na volání archivu), src/core/codexcode.ts, src/commands/setup.ts codexhooks.after · assets/lang/cs.json ui.doc.codexhooks.after, .how · dirigent:spec/213 -->
<!-- zdroj: research:8e0271ca src/core/codexhook.ts codexBrowserSkill (CODEX_BROWSER_PLUGINS chrome, browser; [plugins."…"] enabled v config.toml; plugins/cache/<marketplace>/<plugin>/<verze>/skills/*/SKILL.md; skill|no-skill|off; Codex 0.167.0 z aplikace ChatGPT: prázdné skills/), src/core/browserhelp.ts browserKept (trusted && skill), src/commands/setup.ts codexbrowser (jen trusted, ne chatgptApp; codex.browser.no-skill warn s strom doc R12.5, codex.browser.off ok; ui.doc.codexbrowser.*), src/brief/brief.ts browserRules · research:src/core/browserhelp.ts browserKept (KEPT_WHEN_CONFIRMED codex, codexHookState trusted, od v1.29.0 53dba68d; codexInChatgptApp od v1.30.0; STROM_ADDONS off od bfe05b33), browserState, agentBrowserAdvice (Codex: nástroj js, skript media save v kartě = práce přes strom, e3a84892) · src/agents/global.ts bod 8 (e3a84892) · src/agents/files.ts AGENTS.md bod 10 · src/commands/archives.ts net web --check (browserAdviceFor, browserKept) · src/commands/media.ts saveGate browserKept · src/commands/setup.ts doctor browserState · src/commands/session.ts STROM_ADDONS · research:src/agents/files.ts codexRules (allow strom; forbidden login, seal, connector add/remove, git; „read once the folder is trusted“), CODEX_HOOKS v AGENT_FILES · src/core/codexhook.ts (CODEX_BROWSER_TOOL mcp__node_repl__js, CODEX_HOOK_MATCHER, answerCodexEvent: codeUrls → answerChromeEvent navigate, >1 archiv deny, ask → deny, reachesBridge, loopback, page tool = poslední puštěný host, UNWATCHED + UNWATCHED_HINT jednou za sezení, computerUseOnly sky.* → nic; codexHookState trusted|modified|untrusted|disabled|off|folder|missing jen z config.toml) · src/commands/web.ts (unwatched v strom net web) · src/runners/codex.ts CODEX_CLEAN, codexBrowserOff · src/core/browserhelp.ts GUARDED_BROWSER_AGENTS = claude, codex (codex jen s potvrzeným hookem) · src/core/agentcli.ts cliMissing · src/core/apps.ts codex (Codex.app, ChatGPT.app) · assets/lang/cs.json ui.doc.codexhooks.*, ui.doc.codexhooks.missing (bez varování od commitu 9bd14e84), ui.doc.desktop.codex · CHANGELOG.cs.md 1.27.0, 1.29.0 · dirigent:prace/1106-vyzkum-062-codex/karta.md Výsledek · research:v1.30.0 src/core/codexhook.ts CODEX_HOOK_MATCHER ^mcp__[a-z0-9_]+_repl__js$, createBrowserTab; src/core/browserhelp.ts KEPT_WHEN_CONFIRMED, codexInChatgptApp -->

<a id="R12.5.1"></a>
### R12.5.1 Prohlížeč aplikace ChatGPT

Prohlížeč aplikace ChatGPT (Codex) hlídá strom stejnými hooky jako u Codexu v terminálu ([R12.5](#R12.5)), i po
kliknutí, když aplikace pracuje ve složce výzkumu na tomto počítači a hooky stromu jsou v Codexu potvrzené. Potvrzení je
jedno pro aplikaci i terminál. U dialogu ChatGPT „cloudový prohlížeč“ k archivu s omezením ([R9.2](R9-archives.md#R9.2))
se volí **Zamítnout**; **Povolit přístup ke všem relevantním webům** se nevolí.

- **Hranice:**
  - konverzaci v cloudu ChatGPT nebo v jiné složce strom nehlídá ani nezapisuje;
  - snímky archivu se v aplikaci ChatGPT ukládají ručně ([R9.6](R9-archives.md#R9.6)); strom je přes její prohlížeč
    neukládá.
- **Proč:** strom posoudí jen volání, které mu agent ukáže hookem. Konverzace v cloudu ChatGPT žádný hook nevolá.
- **Ovládání:** potvrzení hooků: [R12.5](#R12.5). Terminál: `strom doctor` (řádek **aplikace ChatGPT**, varování, dokud
  hooky nejsou potvrzené, s radou k dialogu), `strom setup` (řekne to, když se zvolí aplikace ChatGPT).
- **Platí od:** výzkum 1.49.0; výzkum 1.30.0 až 1.48.0 uváděl prohlížeč aplikace ChatGPT jako nehlídaný

<!-- zdroj 1.49.0: research:c5cf1664 src/core/codexhook.ts (živě 30. 12. 2026), src/core/browserhelp.ts notKept, codexInChatgptApp, src/commands/setup.ts chatgptapp (ok jen s oběma hooky trusted) · assets/lang/cs.json ui.doc.chatgptapp.browser · dirigent:spec/213 K1.5, P2 -->

<!-- zdroj: research:v1.30.0 (33ac2e38) src/core/browserhelp.ts codexInChatgptApp, browserKept · assets/lang/cs.json ui.doc.chatgptapp, ui.doc.chatgptapp.browser, ui.doc.chatgptapp.advice, ui.setup.chatgpt, ui.doc.desktop.codex · test/cli/browser-advice.test.ts · CHANGELOG.cs.md 1.30.0 · dirigent:spec/062 P6 · dirigent:test/vysledek-062-u4-codex.md (ChatGPT.app 26.1021 a 26.1103: hook-calls.log prázdný) -->

<a id="R12.6"></a>
## R12.6 Co ověřené není

Tabulka [R12.1](#R12.1) popisuje kód výzkumu a to, co bylo ověřené na Macu v aplikaci Claude (záložka Code).
Živě ověřené zatím není:

- aplikace Claude s odpojeným rozšířením v Chromu, nebo s vestavěným prohlížečem jako preferovaným: který prohlížeč
  agent pak zvolí (plyne jen z pokynů aplikace agentovi);
- příkazová řádka agenta v aplikaci Claude a stažení webu v ní (hooky jsou tytéž jako v terminálu);
- hlídání v aplikaci Claude, když Claude Code v terminálu není (aplikace spouští hooky vlastní kopií Claude Code);
- Codex v terminálu živě (pravidla stromu, hook před prohlížečem a jeho potvrzení, odmítnutí a zápis nehlídaných
  volání, kroky člověka); hook před prohlížečem Codexu je popsaný z kódu;
- aplikace ChatGPT: otevření rozhovoru odkazem a kroky člověka;
- ovládání počítače Codexu: zda dává aplikacím úrovně jako aplikace Claude ([R12.10](#R12.10));
- Antigravity, Grok Build a OpenCode živě v žádném způsobu práce: pravidla a hooky stromu, kroky člověka, odmítnutí
  příkazů člověka;
- aplikace OpenCode: otevření rozhovoru odkazem a to, že čte pravidla `opencode.json` výzkumu;
- Grok otevřený ve složce výzkumu jinak než přes `strom chat` (ve složce, které nedůvěřuje): co z pravidel a hooků
  stromu pak platí;
- zda prohlížeč nebo ovládání počítače mají Antigravity, Grok Build a OpenCode a jak je agent použije (strom je
  nehlídá);
- aplikace Claude, ChatGPT a OpenCode na Windows.

- **Platí od:** výzkum 1.29.0

<!-- zdroj: test/vysledek-desktop-chrome.md Neověřeno · test/vysledek-062-u4-desktop.md Neověřeno · test/vysledek-1106-vyzkum-062-desktop.md Neověřeno · dirigent 6. 11. (ChatGPT.app × Codex.app) · spec 062 K5.1 (06. 11.: Antigravity, Grok, OpenCode jen z kódu) · spec 062 Mimo rozsah (Windows) -->

<a id="R12.7"></a>
## R12.7 Antigravity

Antigravity se spouští v terminálu příkazem `agy`. Antigravity má i aplikaci, ale strom v ní rozhovor neotevírá
(odkaz, který by rozhovor otevřel, strom nezná): `strom chat` s Antigravity je vždy v terminálu.

- **Hlídá kód:**
  - `strom setup` (a `strom agents install`) zapíše do nastavení Antigravity pravidlo, že `strom` smí bez ptaní
    (`command(strom)`);
  - příkazy, které patří jen člověku, odmítne `strom` sám ([R12.1](#R12.1));
  - samostatný běh (`strom run`): co nastavení Antigravity nedovoluje, je odmítnuto, nikdo se neptá. Když Antigravity
    u odmítnutého příkazu skončí, strom mu ve stejném rozhovoru řekne, ať pokračuje jen přes `strom`, nejvýš dvakrát.
    Na úrovni `full` se oprávnění přeskočí;
  - stažení webu a hledání Antigravity se v samostatném běhu zapíše do záznamu výzkumu až potom, co proběhlo.
- **Hranice:**
  - hook před stažením webu, prohlížečem ani příkazem Antigravity nemá: hranice webu ([R9.3](R9-archives.md#R9.3)),
    prohlížeč ani ovládání počítače Antigravity strom předem nekontroluje;
  - pravidla souborů a gitu pro Antigravity strom ve složce výzkumu nezapisuje;
  - most do aplikace Strom chrání jen jeho vlastní kontroly.
- **Jen metodika:** pokyny `AGENTS.md`: agent pracuje jen přes `strom`, web si předem ověří (`strom net web --check`),
  prohlížeč Antigravity z vlastní vůle nepoužije a do archivu jen přes prohlížeč člověka s ním nejde
  ([R9.4.2](R9-archives.md#R9.4.2)).
- **Ovládání:** terminál: `strom agents use antigravity`, `strom chat`, `strom setup`.
- **Platí od:** výzkum 1.0.0; pokračování po odmítnutém příkazu od 1.14.0
- **Od výzkumu 1.43.0:** na Windows vedou pokyny `AGENTS.md` Antigravity k textu přes soubor (`strom --args-file`);
  pravidlo `command(strom)` se nemění ([R12.12](#R12.12)).

<!-- zdroj: research:src/core/apps.ts (Antigravity: no known link, strom talks to it in the terminal) · src/core/apps.ts whereToTalk · src/agents/global.ts allowRules command(strom) · src/commands/setup.ts installGlobal · src/agents/launch.ts antigravity (--mode accept-edits, --dangerously-skip-permissions) · src/runners/antigravity.ts (headless: what would ask is refused; AGY_GO_ON = 2; ANTIGRAVITY_WEB) · src/core/metrics.ts webOpt (from: stream) · src/core/bridgeguard.ts (agent without hooks: Codex, OpenCode, Antigravity) · src/core/browserhelp.ts GUARDED_BROWSER_AGENTS · src/agents/files.ts AGENTS.md body 10, syncAgentFiles (žádný soubor Antigravity) · git tagy v1.0.0, v1.14.0 -->

<a id="R12.8"></a>
## R12.8 Grok Build

Grok Build se spouští v terminálu příkazem `grok`. Žádnou aplikaci Groku strom neotevírá: `strom chat` s Grokem je
vždy v terminálu.

- **Hlídá kód:**
  - pravidla stromu v `.grok/config.toml`: `strom` dovolený; přihlášení, pečeť, instalace a odebrání konektoru,
    git, důkazy výzkumu a nastavení člověka zakázané. Grok je čte jen ve složce, které důvěřuje: `strom chat`
    i `strom run` ho spouští se složkou výzkumu jako důvěryhodnou (zapíše se jednou za výzkum);
  - hooky stromu v `.grok/hooks/strom.json`: před stažením webu a hledáním stejná pravidla jako u Claude Code
    ([R9.3](R9-archives.md#R9.3)); před příkazem v příkazové řádce agenta odmítnutí mostu do aplikace Strom;
  - samostatný běh bez osobních doplňků (`agent.addons off`, výchozí): Grok nepřevezme dovednosti, MCP servery
    a hooky Claude Code a Cursoru a vypne svou paměť; hooky stromu v `.grok/hooks` platí dál. Co pravidla
    nedovolí, je odmítnuto, nikdo se neptá; na úrovni `full` platí jen zákazy.
- **Hranice:**
  - vlastní dovednosti, zásuvné moduly a MCP servery Groku zůstanou i v samostatném běhu: přepínač pro jeden běh
    Grok nemá;
  - neškodné příkazy pouští Grok i podle vlastního úsudku: drží zákazy, ne seznam dovoleného;
  - prohlížeč ani ovládání počítače Groku strom nehlídá: hlídá jen Claude in Chrome, vestavěný prohlížeč aplikace
    Claude ([R12.2](#R12.2)) a prohlížeč Codexu ([R12.5](#R12.5)).
- **Jen metodika:** pokyny `AGENTS.md` a `.grok/rules/strom.md`: skeny čte Grok sám, způsob delegování z `CLAUDE.md`
  mu nepatří.
- **Ovládání:** terminál: `strom agents use grok`, `strom chat`, `strom config set agent.addons on|off`.
- **Platí od:** výzkum 1.4.0; hooky webu a samostatný běh bez osobních doplňků od 1.14.0; hook před příkazem
  od 1.27.0
- **Od výzkumu 1.43.0:** na Windows hook před příkazem odmítne strom přes cmd.exe se znaky, které cmd.exe čte jako
  své, a řekne cestu přes soubor ([R12.12](#R12.12)).

<!-- zdroj: research:src/agents/files.ts treeRules(grok), grokConfig, GROK_RULES, grokHooks, GROK_HOOKS · src/core/web.ts grokWebHooks (web_fetch|web_search) · src/core/bridgeguard.ts grokShellHook (run_terminal_command|bash|shell) · src/runners/grok.ts grokTrust (--trust), GROK_CLEAN, dontAsk, --always-approve · src/agents/launch.ts grok · src/core/browserhelp.ts GUARDED_BROWSER_AGENTS · git tagy v1.4.0, v1.14.0, v1.27.0 -->

<a id="R12.9"></a>
## R12.9 OpenCode

OpenCode se spouští v terminálu, nebo v aplikaci OpenCode: `strom chat` ji otevře odkazem se složkou výzkumu
a připravenou zprávou. Model vezme aplikace z `opencode.json` výzkumu.

- **Hlídá kód:**
  - pravidla stromu v `opencode.json` ve složce výzkumu: `strom` dovolený; přihlášení, pečeť, instalace a odebrání
    konektoru a git zakázané; důkazy výzkumu a historie (`.git`) se nečtou ani nemění; bez ptaní se zapisuje jen do
    poznámek (`notes/`) a do konektorů, které agent staví; vlastní pravidla a pokyny (`opencode.json`, `AGENTS.md`, `CLAUDE.md`) agent
    nemění. Na ostatní příkazy a zápisy se OpenCode zeptá; na úrovni `full` udělá bez ptaní vše, co pravidla
    nezakazují;
  - samostatný běh: agent OpenCode `strom-run` se stejnými pravidly; co by se ptalo, je odmítnuto (OpenCode by jinak
    celý běh ukončil u první otázky);
  - bez OpenCode v terminálu (jen aplikace) skončí samostatná práce, čtení skenů čtenáři a práce z aplikace Strom
    kódem `agent.cli-missing`, jako u Claude ([R12.4](#R12.4));
  - stažení webu a hledání OpenCode se v samostatném běhu zapíše do záznamu výzkumu až potom, co proběhlo.
- **Hranice:**
  - hook OpenCode nemá: stažení webu a hledání pravidla dovolují a strom je předem nekontroluje
    ([R9.3](R9-archives.md#R9.3)); prohlížeč ani ovládání počítače, pokud je OpenCode má, strom nehlídá;
  - osobní doplňky OpenCode zůstanou i v samostatném běhu: přepínač pro ně strom nemá.
- **Jen metodika:** pokyny `AGENTS.md`: agent pracuje jen přes `strom`, web si předem ověří (`strom net web --check`)
  a do archivu jen přes prohlížeč člověka nejde ([R9.4.2](R9-archives.md#R9.4.2)).
- **Ovládání:** terminál: `strom agents use opencode`, `strom chat`, `strom chat --where app|terminal`.
- **Platí od:** výzkum 1.0.0; agent `strom-run` od 1.4.0
- **Od výzkumu 1.43.0:** na Windows vedou pokyny `AGENTS.md` OpenCode k textu přes soubor (`strom --args-file`);
  hook před příkazem OpenCode nemá ([R12.12](#R12.12)).

<!-- zdroj: research:src/agents/files.ts opencodeConfig (bash strom * allow, login/seal/connector add|remove deny, git deny; read data/.git deny; edit notes allow; webfetch/websearch allow), OPENCODE_RUN_AGENT, refused (ask → deny) · src/core/apps.ts opencode (OpenCode.app, opencode://new?cwd=…&q=…) · src/commands/start.ts strom chat (model z opencode.json) · src/agents/launch.ts opencode (--auto) · src/core/agentcli.ts agentCliMissing · src/runners/opencode.ts OPENCODE_WEB · src/runners/runner.ts clean (jen Claude Code, Codex; Grok GROK_CLEAN) · git tagy v1.0.0, v1.4.0 -->

<a id="R12.10"></a>
## R12.10 Ovládání počítače (computer use)

Ovládání počítače (computer use) ovládá počítač jako člověk: snímky obrazovky, klikání a psaní. strom ho nehlídá
u žádného agenta a nedoporučuje ho; nic v něm nevypíná ani nezapíná.

- **Hranice:**
  - aplikace Claude dává při ovládání počítače aplikacím úrovně: prohlížeč jen ke čtení (snímek obrazovky, bez
    kliknutí a psaní), terminál jen ke klikání (bez psaní a kláves), ostatní aplikace plně. Aplikaci Strom
    v prohlížeči ani výzkum v terminálu proto ovládáním počítače neovládne: aplikace Strom jde nástroji stránky
    v prohlížeči (vestavěný prohlížeč aplikace Claude, Claude in Chrome; [A9.4](A9-using-the-app.md#A9.4)), výzkum
    příkazem `strom` v příkazové řádce agenta;
  - rozhovor v aplikaci Claude bez složky výzkumu (záložka Chat) má příkazovou řádku mimo počítač: `strom` v něm
    spustit nejde;
  - ovládání počítače Codexu hook stromu nechá být ([R12.5](#R12.5)). Zda dává aplikacím úrovně jako aplikace
    Claude, ověřené není ([R12.6](#R12.6));
  - pravidla archivů platí stejně i tam, kde strom nehlídá: tempo, „jen ručně“ ([R9](R9-archives.md));
  - agent, kterého člověk pustí na ruční úkoly výzkumu v aplikaci nebo v prohlížeči: [S12](S12-an-agent-that-controls-the-screen.md).
- **Jen metodika:** agent ovládání počítače nikdy nedoporučí zapnout. Když ho má: aplikaci Strom ovládá nástroji
  stránky v prohlížeči, ne podle bodů obrazovky; výzkum příkazem `strom` ve své příkazové řádce, nikdy psaním do
  okna terminálu; souhlasy a nastavení člověka (podklad mapy z OpenStreetMap, jak se posílají úpravy do výzkumu)
  nechá člověku a řekne, co na něj čeká.
- **Ovládání:** nic: strom ovládání počítače nevypíná ani nezapíná. Terminál: `strom doctor`, řádek **prohlížeč
  desktopových aplikací**.
- **Platí od:** výzkum 1.29.0

<!-- zdroj: research:src/agents/files.ts AGENTS.md „## When you have computer use“ (Never suggest turning it on; page tools, not pixels; strom in own command line; consents left to the person; archives' rules) · src/core/codexhook.ts computerUseOnly (sky.*) · assets/lang/cs.json ui.doc.desktop.claude, ui.doc.desktop.codex · CHANGELOG.cs.md 1.29.0 · dirigent:test/vysledek-063-pruzkum.md kolo 1 (úrovně aplikací: prohlížeče read, terminály click, ostatní full; Chat bez složky má shell v cloudu) · spec/063-computer-use-usnadnit K1.3 -->

<a id="R12.11"></a>
## R12.11 Hloubka uvažování agenta: `model.effort`

Hloubka uvažování říká, jak dlouho model agenta přemýšlí, než odpoví. Člověk ji volí pro sezení, která strom spouští
(samostatná práce, rozhovor `strom chat`, čtení pramenů), každému agentovi zvlášť. Bez volby platí nastavení agenta.
Doporučená je **medium**.

- **Hlídá kód:**
  - strom předá hloubku agentovi jen pro to jedno sezení, jeho vlastním přepínačem (Codex, Claude Code, Antigravity,
    Grok Build). Nastavení agenta nikdy nemění; u Codexu ho jen přečte a řekne. OpenCode vlastní hloubku nemá:
    volí se s modelem;
  - `strom setup` a `strom config` nabízejí hloubky v pořadí **medium** (doporučeno: v testu se staré rukopisy četly
    stejně dobře jako na high, za zhruba tři čtvrtiny ceny a dvě třetiny času), **high**, **xhigh**, **low**
    a „Nechat na vlastním nastavení agenta …“. Už uložená hloubka zůstává, jak je, a průvodce ji nabídne jako
    předvolbu;
  - vyšší hloubka rychleji spotřebuje limity předplatného. Zvýšit ji smí jen člověk, i pro jeden běh samostatné
    práce přepínačem agenta; snížit ji smí kdokoli, i agent;
  - hodnota platí pro všechny výzkumy na tomto počítači, s `--for-tree` jen pro jeden strom; hodnota stromu vyhrává;
  - čtenář dokumentu bez volby čte agentem výzkumu s touto hloubkou; jiný agent bez nastavené hloubky čte
    s doporučenou ([R8.8.1](R8-reading-scans.md#R8.8.1)).
- **Ovládání:** terminál: `strom setup` (krok s modelem a hloubkou uvažování), `strom config set model.effort medium
  --agent claude`, `--for-tree`; `strom config unset model.effort` vrátí nastavení agenta.
- **Platí od:** výzkum 1.14.0; **medium** doporučené od výzkumu 1.42.0 (dřív **high**)
- **Od výzkumu 1.43.0:**
  - `strom run --effort <hloubka>` platí jen pro tento běh, nikam se neukládá (vyšší než nastavená jen člověk);
    `strom run --agent codex --model … --effort …` volí agenta, model a hloubku jednoho běhu;
  - `strom agents use <agent> --model … --effort …` zvolí výchozího agenta i s modelem (`model.lead`) a hloubkou
    (`model.effort`) na stejném místě: pro všechny stromy na tomto počítači, s `--for-tree` jen pro tento strom.
    `--clear-tree` vezme stromu vlastního agenta i jeho model a hloubku. Prázdná hodnota (`""`) = nastavení agenta;
    vynechaná zůstane. Běhy, které už pracují, pokračují se svým agentem;
  - totéž nastaví aplikace Strom v **Výzkumu u tohoto stromu** ([S4.4.17](S4-research-from-the-app.md#S4.4.17)), jen
    na počítači s výzkumem; jeden běh jinak v okně spuštění ([S4.2.3](S4-research-from-the-app.md#S4.2.3),
    [R7.1.2](R7-when-the-agent-works.md#R7.1.2)).

<!-- zdroj: research:ab2c7b2c src/agents/effort.ts (EFFORTS: codex, claude, antigravity, grok; RECOMMENDED_EFFORT medium, dřív high; offeredEfforts medium, high, xhigh, low; raisesEffort; effortArgs -c model_reasoning_effort / --effort / --reasoning-effort; OpenCode varianta s modelem), src/cli/model-choice.ts chooseEffort (předvolba současná hodnota, jinak první), src/commands/setup.ts effortDecision (zvýšení jen člověk, ui.consent.effort), src/commands/session.ts runEffort (zvýšení pro běh jen člověk), src/core/config.ts model.effort (tree: true), src/core/readchoice.ts readerDefault · assets/lang/cs.json ui.effort.medium, high, xhigh, low, own, ask, ui.consent.effort · CHANGELOG.cs.md 1.42.0 „Doporučená hloubka uvažování medium“, 1.14.0 (model.effort) · release 1.14.0 = b1637165 -->
<!-- zdroj: research:198013dc src/commands/session.ts agents use (--model, --effort, --for-tree, --clear-tree; zvýšení jen člověk; běžící běhy pokračují), src/commands/session.ts run --effort (nikdy neuloženo), src/core/live.ts POST <token>/settings/agent, src/core/runchoice.ts · strom help agents use, strom help run -->

<a id="R12.12"></a>
## R12.12 Strom z příkazové řádky agenta na Windows

Na Windows má výzkum dva příkazy: `strom` pro Git Bash a `strom.cmd` pro PowerShell a cmd. `strom.cmd` běží přes
cmd.exe, které znaky `% ! ^ & | < >` v příkazové řádce čte jako své (proměnná, konec příkazu, přesměrování). Text,
který agent předá jako argument (poznámka, důvod, citace z webu), by tak mohl spustit jiný program mimo pravidlo,
které agentovi dovoluje jen `strom`. Agent proto na Windows volá strom z Git Bash a text předává souborem.

- **Hlídá kód:**
  - pravidla Claude Code ve výzkumu i uživatelská (`strom agents install`): kde má Claude Code Git Bash, jen
    `Bash(strom:*)`, žádné pravidlo pro PowerShell ani pro `strom.cmd`; starší pravidla stromu pro PowerShell se
    nahradí. strom hledá Git Bash v pořadí Claude Code: `CLAUDE_CODE_GIT_BASH_PATH`, Git v Program Files, git na
    cestě (PATH). Bez Git Bash zůstává `PowerShell(strom:*)`: PowerShell je tam jediná příkazová řádka Claude Code
    a chrání ji hook;
  - výzkum, kterému verze 1.42.0 zapsala do `.claude/settings.json` pravidlo `PowerShell(strom:*)`, opraví první běh
    nové verze na počítači, kde má Claude Code Git Bash (commit „Agent hooks: .claude/settings.json“). Soubor,
    ve kterém člověk pravidlo přidal nebo ubral, nebo který má necommitnutou změnu, zůstane;
  - hook stromu před příkazem (Claude Code, Grok Build, terminál aplikace Claude) odmítne příkaz, který spouští
    strom přes cmd.exe (v PowerShellu nebo cmd; `strom.cmd` nebo `cmd /c` jménem i z Git Bash), když část
    se stromem obsahuje:
    - znak, který cmd.exe čte jako svůj (`% ! ^ & | < >`);
    - hodnotu, kterou příkazová řádka dosadí až při spuštění (`$x`, `$(…)`, `(…)`, `@x`, zpětný apostrof;
      v jednoduchých uvozovkách PowerShellu platí `$` a `@` doslova);
    - v PowerShellu nebo cmd `#` (komentář) nebo řídicí znak (samotný CR, tabulátor) kdekoli vedle slova strom.

    Příkaz se čte všemi způsoby, jak by ho mohl číst PowerShell, cmd i Git Bash; odmítne se, když ho tak najde
    kterýkoli. Odmítnutí agentovi řekne cestu přes soubor;
  - projde: `strom` z Git Bash, jiná část příkazu (`strom person list | Select-Object -First 5`) a přesměrování
    na konci příkazu (`strom person list 2>&1`, `> notes\out.txt`);
  - `strom --args-file <soubor>` (globální volba každého příkazu, `-` = standardní vstup) vezme příkazovou řádku
    ze souboru, bez příkazové řádky systému mezi tím. Soubor v UTF-8 (BOM se vynechá) nebo v UTF-16 s BOM (`Out-File`
    PowerShellu 5.1); jiné kódování odmítne („not UTF-8 text“) dřív, než by zkomolil písmena. Úvodní slovo `strom`
    se vynechá. Víc zapisujících příkazů najednou: `strom batch --file`.
- **Hranice:**
  - Codex, OpenCode a Antigravity hook před příkazem nemají a jejich příkazová řádka na Windows je PowerShell: vede
    je jen pokyn v `AGENTS.md`. Pravidla Codexu (`strom` i `strom.cmd`) zůstávají, jinak by Codex na Windows strom
    nespustil;
  - hook odmítne i neškodný příkaz s takovým znakem (`strom session note "fol. #12"`); agent ho pošle přes soubor;
  - macOS a Linux beze změny.
- **Jen metodika:** pokyny `AGENTS.md` a `strom guide` na Windows: strom z Git Bash, kde je; z PowerShellu nebo cmd
  zapsat příkazovou řádku (bez slova strom) vlastním nástrojem agenta do souboru v `notes/` a spustit
  `strom --args-file notes/<soubor>.txt`.
- **Proč:** cmd.exe přečte příkazovou řádku dřív, než `strom.cmd` začne; uvnitř `.cmd` to opravit nejde. Soubor
  zapsaný nástrojem agenta žádná příkazová řádka nečte, takže text dojde ke stromu, jak je.
- **Ovládání:** terminál: `strom --args-file <soubor|->`, `strom batch --file`, `strom agents install claude`.
  Claude Code: proměnná `CLAUDE_CODE_GIT_BASH_PATH`.
- **Platí od:** výzkum 1.43.0

<!-- zdroj: research:172ebf7a src/cli/argsfile.ts (UTF-8 bez BOM, UTF-16 s BOM, jinak „not UTF-8 text“; OWN_NAME vynechá úvodní strom; --args-file ne uvnitř), src/cli/main.ts, registry.ts (globální volba) · src/core/winshell.ts gitBash (CLAUDE_CODE_GIT_BASH_PATH, Program Files\Git\bin\bash.exe, git na PATH), CMD_READS, stromThroughCmd, shellRunsCmd (vše kromě Bash), cmdRefusal, windowsShellRule · src/core/bridgeguard.ts answerShellEvent (win32, ev.terminal || shellRunsCmd) · src/agents/global.ts allowRulesFor (Grok jen Bash; win32 s Git Bash jen Bash; .cmd nikdy pod Bash), staleStromRule · src/agents/files.ts (AGENTS.md winShell; .claude/settings.json Bash(strom:*) s Git Bash) · src/commands/guide.ts winShell · 0bce6e66 winshell.ts varianty výkladu PS/cmd/Git Bash, $ ` @ ( ) { }, přesměrování na konci · 6acc7833 # a řídicí znaky v PS a cmd · 00a11a91 settleAgentHooks (1.42 PowerShell(strom:*) → Bash s Git Bash, normalizované porovnání, cizí pravidlo nechá) · CHANGELOG.cs.md 1.43.0 · dirigent:prace/1208-vyzkum-b079-win, -n1, -n2, -n3 -->
