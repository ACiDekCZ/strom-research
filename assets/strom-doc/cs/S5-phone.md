<a id="S5"></a>
# S5 Výzkum z jiného zařízení

Jak se telefon, tablet nebo další počítač v domácí síti spojí s výzkumem na počítači, co na něm jde vidět a dělat a kdy spojení nejde. Popisuje aplikaci
Strom 3.21.2 a výzkum 1.25.2; změny z novější verze mají u sebe její číslo.
Od výzkumu 1.38.0 a aplikace 3.33.0 otevře zařízení výzkum v aplikaci Strom, kterou mu pošle počítač s výzkumem
([S5.8](#S5.8)–[S5.17](#S5.17)). Pravidla S5.1–S5.7 popisují propojení a stránku telefonu **Výzkum Strom**; ta
zůstává pro telefony spárované dřív a pro počítač s vypnutými zařízeními ([S5.9](#S5.9)).
Od výzkumu 1.40.0 telefon spárovaný stránkou na počítači se zapnutými zařízeními jen odešle fotky, které ještě drží,
a řekne, že se teď připojuje přes aplikaci Strom ([S5.3](#S5.3)).

<a id="S5.1"></a>
## S5.1 Propojení s telefonem patří počítači a zapíná ho jen člověk

Propojení s telefonem je jedno pro celý počítač, ne pro jeden strom. Zapnout ho smí jen člověk, a to potvrzením
v okně na počítači. Vypnout ho jde kdykoli; spárované telefony po vypnutí zůstanou spárované a po zapnutí se zase
připojí.

- **Hranice:** stránku pro telefon posílá výzkum, ne aplikace. Bez běžícího výzkumu
  ([S1](S1-connecting-app-and-research.md))
  telefon nic nevidí. Okno „Zapnout propojení s telefonem?“ se na počítači ukáže samo; bez odpovědi do 5 minut nebo
  po **Zrušit** zůstane propojení vypnuté. Agent propojení nezapne, smí ho jen vypnout. Kde výzkum okno ukázat nemůže
  (počítač bez grafického prostředí), zapíná se v terminálu.
- **Ovládání:** aplikace: **Výzkum → Další → Připojit telefon…** → **Zapnout propojení** → na počítači okno
  „Zapnout propojení s telefonem?“ → **Zapnout**; **Vypnout propojení** ve stejném dialogu · terminál: `strom phone
  on`
  (Enter znamená ne), `strom phone off`, `strom phone` (stav); menu **Nastavení → Propojení s telefonem**.
  Když je propojení zapnuté, má tlačítko **Výzkum** tečku a položka v menu se jmenuje **Telefon** se štítkem
  **zapnuto · 2** (počet spárovaných telefonů).
- **Platí od:** výzkum 1.18.0, aplikace 3.14.0
- **Od výzkumu 1.38.0 (aplikace 3.33.0):** propojení slouží i zařízením s aplikací Strom ([S5.9](#S5.9)); okno se ptá
  „Zapnout propojení se zařízeními?“ a položka v aplikaci je **Výzkum → Další → Připojit zařízení…**.

<!-- zdroj: research:src/core/phone.ts askPhoneOn, phoneOff, phoneState · src/core/dialog.ts WAIT_SECONDS · src/commands/phone.ts · src/cli/menu-settings.ts:79 · app:src/ui/phone-ui.ts:150 phoneAvailable, :731, :918 phoneMenuItem · src/ui/research-actions-ui.ts:365, :460 · strings.ts phone.menuConnect, phone.menuOn, phone.statusKeep -->

<a id="S5.2"></a>
## S5.2 Telefon se spáruje QR kódem z počítače

Telefon se připojí načtením QR kódu, který ukáže dialog **Připojit telefon** (nebo terminál). Kód platí 10 minut
a pro jeden telefon. Spárovaný telefon si pak výzkum pamatuje a stránka se otevírá bez nového kódu.

- **Hranice:** telefon musí být ve stejné místní síti jako počítač ([S5.5](#S5.5)). Kód se v adrese stránky na počítač
  neposílá a po spárování přestane platit; v dialogu je pak **Nový kód**. Spárování platí 400 dní. Jméno telefonu
  v seznamu se odvodí z prohlížeče, např. „iPhone (Safari)“. Po spárování se na telefonu otevře strom, ke kterému byl
  kód ukázaný naposledy. Stránka mluví jazykem, který měla aplikace při ukázání kódu.
  Počítač s více sítěmi (Wi-Fi i kabel) nabídne kód pro každou z nich (**Jiná síť: …**).
- **Ovládání:** aplikace: v dialogu **Připojit telefon** QR kód s textem **Kód platí ještě … a pro jeden telefon.**;
  po načtení **Spárováno: iPhone (Safari)** a **Připojit další telefon** · telefon: fotoaparát (iPhone) nebo
  fotoaparát či Google Lens (Android) · terminál: `strom phone qr` (jen v terminálu člověka, ne agentovi).
  Na stránce **Ikona na ploše** přidá ikonu, která stránku otevře bez párování; přidat ji jde do 10 minut od
  spárování.
- **Platí od:** výzkum 1.18.0, aplikace 3.14.0
- **Od výzkumu 1.38.0 (aplikace 3.33.0):** nový kód je vždy kód pro aplikaci Strom ([S5.10](#S5.10)); telefon spárovaný
  dřív se jím spáruje s aplikací. Dokud se nespáruje znovu, otevírá dál stránku **Výzkum Strom**.

<!-- zdroj: research:src/core/phone.ts PAIR_MS, PHONE_KEY_DAYS, HOME_MS, pairCode, pairPhone, pageLang, phoneName · src/commands/phone.ts qr · app:src/ui/phone-ui.ts · strings.ts phone.qrValid, phone.qrOther, phone.paired, phone.qrExpiredHint -->

<a id="S5.3"></a>
## S5.3 Stránka telefonu ukazuje výzkum jen ke čtení

Stránka **Výzkum Strom** ukazuje stav výzkumu jednoho stromu, ale nic v něm nerozhoduje ani nespouští.
Pořadí částí: **Teď** (zda a od kdy se pracuje), **Nálezy**, **Posledních 24 h** (osoby, prameny, uložení),
**Průběh** (poslední změny) a nakonec **Co čeká**.

- **Hranice:** odpovídat na položky v **Co čeká** jde jen na počítači („Rozhodnout jde na počítači v Přehledu
  výzkumu.“,
  [R6](R6-awaiting-action.md), [S4](S4-research-from-the-app.md)). Stránka neukazuje cesty k souborům,
  čísla záznamů, útratu ani model agenta. **Nálezy** jsou jen to, co o rodině zapsal agent (nová osoba, rodina, jméno,
  dítě, nalezený, opravený nebo nově doložený údaj, nový pramen, vyřešený rozpor, rozhodnutá otázka), ne úpravy
  člověka
  ([S2](S2-edits-from-the-app.md)); standardně za posledních 24 h, starší až 31 dní zpět. **Průběh** ukazuje nejvýš
  20 změn, **Co čeká** 20 položek s nabídkou dalších; zbytek je v **Přehledu výzkumu** na počítači.
  U Archivu Stromu (strom bez agenta) stránka práci agenta neukazuje.
- **Ovládání:** telefon: přepínač **Stromy výzkumu na tomto počítači** (všechny stromy s výzkumem na tomto počítači,
  archiv se značkou **archiv**); stránka se sama obnovuje každých 10 s, dokud je vidět.
- **Platí od:** výzkum 1.18.0; Archiv Stromu 1.20.0; stránka v polštině 1.25.0
- **Od výzkumu 1.38.0:** stránku dostanou telefony spárované dřív a s `devices.mode off` všechny telefony
  ([S5.9](#S5.9)); telefon spárovaný s aplikací Strom má místo ní obrazovku **Výzkum** ([S5.11](#S5.11)).
- **Od výzkumu 1.40.0:** na počítači se zapnutými zařízeními ukáže stránka telefonu spárovaného dřív jen kartu
  **Telefon se teď připojuje přes aplikaci Strom**. Fotky, které telefon ještě drží, odešle („Z telefonu se ještě
  odesílají 2 fotky. Nové fotky jdou po novém spárování přes aplikaci Strom.“), nové už nebere (tlačítka fotek
  zmizí). Když nic nečeká: „Nic tu už nečeká. Nové spárování: na počítači v aplikaci Strom Výzkum → Další → Připojit
  zařízení, pak QR kód načíst tímto telefonem.“ S vypnutými zařízeními (`devices.mode off`) je stránka jako dřív.

<!-- zdroj: research:fd3172b6 src/core/phone.ts phonePage (moved.* jen se zapnutými zařízeními, {item} = Připojit zařízení) · assets/phone/phone.js MOVED (movedCard, unsent, tlačítka fotek skrytá) · assets/lang/cs.json ui.phone.page.moved.title, moved.sending, moved.done · dirigent:spec/094 K3.10, U20, spec/157 -->
<!-- zdroj: research:src/core/phone-send.ts state, log LOG_PHONE, waiting WAITING_SHOWN · src/core/phone-finds.ts FINDS_BACK_DAYS · src/core/phone-watch.ts · assets/phone/phone.js (v1.25.2) · assets/lang/cs.json ui.phone.page.* -->

<a id="S5.3.1"></a>
### S5.3.1 Linie z telefonu

Ve výzkumu 1.26.0 má stránka kartu **Linie · v pořadí práce**. Z ní jde linii posunout výš nebo níž a pozastavit
či znovu spustit, stejně jako na počítači ([R2](R2-lines-and-queue.md)).

- **Hranice:** linie se po klepnutí rozbalí. U Archivu Stromu výzkum změnu linie odmítne. Odpovídat na **Co čeká**
  pořád jde jen na počítači.
- **Ovládání:** telefon: **Posunout výš**, **Posunout níž**, **Pozastavit**, **Znovu spustit**.
- **Platí od:** výzkum 1.26.0

<!-- zdroj: research:HEAD src/core/phone-send.ts POST /phone/line/<key> · assets/lang/cs.json ui.phone.page.lines.* · CHANGELOG 1.26.0 -->

<a id="S5.4"></a>
## S5.4 Fotky z telefonu jdou do výzkumu po dávkách

Fotky dokumentů z telefonu (vyfocené na stránce nebo vybrané z galerie) se posílají do výzkumu zvoleného stromu
jako jedna dávka. K dávce jde připsat poznámku a osobu. **Předat výzkumu** dávku uzavře a výzkum z ní udělá
úkoly k roztřídění, stejně jako u **Přidat materiály** ([S4](S4-research-from-the-app.md)).

- **Od výzkumu 1.36.0:** úkoly k roztřídění vzniknou jen se zapnutým nastavením výzkumu **Soubory poslané do výzkumu
  projde agent sám** ([R11.6](R11-material-from-the-user.md#R11.6)); jinak fotky čekají v Materiálech
  neroztříděné a roztřídit je jde v aplikaci na počítači (**Roztřídit agentem…**,
  [A3.5.8](A3-evidence-in-the-app.md#A3.5.8)).

- **Od výzkumu novějšího než 1.46.0 (aplikace novější než 3.41.0)** se nastavení jmenuje **Zpracování materiálů
  agentem** a volba **Samo po nahrání** ([S4.4.11](S4-research-from-the-app.md#S4.4.11)); počkané fotky zpracuje
  **Zpracovat agentem…**.

- **Hranice:** fotky se ukládají beze změny, v plném rozlišení a mimo historii stromu. Soubor, který výzkum už má,
  se znovu neposílá („už ve výzkumu je, neposílá se“). Jedna fotka smí mít nejvýš 500 MB. Kde počítač neumí převést
  formát HEIC, přijme stránka jen JPEG. Dávka, kterou nikdo nepředá, se předá sama hodinu po poslední fotce.
  Fotky vyfocené na stránce se do galerie telefonu neukládají. Neodeslané fotky čekají v telefonu a odešlou se samy
  po obnovení spojení; po týdnu bez otevření stránky je prohlížeč může smazat.
  U Archivu Stromu se fotky ukládají do archivu na počítači.
- **Ovládání:** telefon: **Vyfotit**, **Z galerie** → **Fotky k odeslání** → poznámka a osoba (od 2 písmen, nejvýš
  8 návrhů) → **Hotovo** → **Předat výzkumu** (u archivu **Uložit do Archivu Stromu**); **Zrušit předání**, **Další
  dávka**;
  u neodeslaných fotek **Uložit do telefonu**, **Zahodit**.
- **Platí od:** výzkum 1.18.0; **Uložit do Archivu Stromu** 1.20.0

<!-- zdroj: research:src/core/phone-send.ts media, batch/<id>/done, originalMax · src/core/batches.ts PHONE_BATCH_IDLE_MS, batch.why.phone · assets/phone/phone.js · assets/lang/cs.json ui.phone.page.commit*, keep.*, st.already, offline.queue -->

<a id="S5.5"></a>
## S5.5 Kdy se telefon nespojí

Telefon dosáhne na počítač jen ve stejné místní síti, přes soukromou adresu počítače na Wi-Fi nebo kabelu,
a jen když výzkum na počítači běží. Jiná zařízení ani sám počítač stránku nedostanou.

- **Hranice:**
  - jiná síť: hostovská Wi-Fi, mobilní data, VPN nebo virtuální síť nestačí; počítač bez místní sítě hlásí
    „Počítač teď není v žádné místní síti.“ a propojení naběhne samo po připojení k Wi-Fi;
  - firewall: Windows chce v okně pro `node.exe` zaškrtnout **Soukromé sítě** a **Povolit přístup**, síť musí mít typ
    Soukromá, ne Veřejná; Mac může chtít **Povolit**; v Linuxu musí firewall povolit port propojení;
  - port: výzkum zkouší porty 47800–47819; když jsou obsazené, hlásí „Port … používá jiný program.“;
  - změna adresy počítače: dřív spárované telefony a záložky přestanou platit, telefon se musí spárovat znovu
    (žlutý pruh **Adresa počítače se změnila na …** s tlačítkem **Nový QR**); pomůže adresu rezervovat v routeru;
  - výzkum neběží: dialog ukáže „Telefon se připojuje přes běžící výzkum.“ a propojení se obnoví samo s výzkumem;
  - výzkum starší než 1.18.0: „Tato verze výzkumu telefon nepřipojuje.“;
  - počítač spí nebo je vypnutý: po dvou neúspěšných obnoveních ukáže stránka „Počítač teď neodpovídá“ s posledními
    údaji a jejich časem; spojení se zkouší obnovit samo.
- **Ovládání:** aplikace: když se telefon do minuty po ukázání kódu neozve, dialog nabídne seznam
  **Telefon se zatím neozval. Zkontrolovat:** s odkazem **Jak na to**; při chybě se položka **Telefon** se štítkem
  **chyba propojení** ukáže přímo v menu **Výzkum**. Dialog nabízí telefon jen na počítači s myší, ne v Safari
  a jen u stromu s výzkumem. Sledování výzkumu ([S4](S4-research-from-the-app.md)) otevřené odkazem na telefonu
  ukáže „Výzkum běží na počítači“.
- **Platí od:** výzkum 1.18.0, aplikace 3.14.0; obnovení s výzkumem po restartu výzkum 1.19.0

<!-- zdroj: research:src/core/phone.ts lanAddresses, remoteAllowed, PHONE_PORT, PORT_TRIES, revivePhone · assets/phone/phone.js S.fails · app:src/phone.ts:235 PHONE_SILENT_MS, :286 phoneAddressChanged · src/ui/phone-ui.ts:150 · src/ui/research-ui.ts:1514 · strings.ts phone.err*, phone.check*, phone.down*, phone.older, phone.addr* -->

<a id="S5.6"></a>
## S5.6 Odpojený telefon už nic neuvidí

Odpojení vezme jednomu telefonu přístup. Vypnutí propojení zastaví stránku pro všechny telefony, ale spárování nechá.

- **Hranice:** **Odpojit** jde vrátit jen 15 s (**Vrátit**); pak se telefon musí spárovat znovu. Odpojený telefon
  na stránce uvidí „Telefon není spárovaný s tímto počítačem“; neodeslané fotky v něm zůstanou a odešlou se po novém
  spárování. Po změně adresy počítače nabídne dialog u nového spárování **Odpojit starý** záznam téhož telefonu.
- **Ovládání:** aplikace: **Připojit telefon** → **Spárované telefony · 2** → **Odpojit** / **Vrátit** · terminál:
  `strom phone list`, `strom phone remove …`; menu **Nastavení → Propojení s telefonem**.
- **Platí od:** výzkum 1.18.0, aplikace 3.14.0

<!-- zdroj: research:src/core/phone.ts phoneEntries stale, maybeReplaces · src/core/live.ts (v1.25.2):3755-3857 phone/remove, phone/restore PHONE_RESTORE_MS · src/commands/phone.ts · app:src/ui/phone-ui.ts UNDO_MS · strings.ts phone.rowUnpair, phone.rowUndo, phone.replacesBtn -->

<a id="S5.7"></a>
## S5.7 Aplikace Strom v telefonu výzkum neřídí

Aplikace Strom otevřená v telefonu nebo tabletu se k výzkumu na počítači nepřipojí. Posílat do výzkumu úpravy
a jeho další akce jdou jen na počítači, kde výzkum běží; na telefon patří stránka **Výzkum Strom** ([S5.3](#S5.3)).

- **Hranice:** u stromu, který už svůj výzkum má, ukáže **Výzkum předků** v telefonu jen vysvětlení: úpravy udělané
  v telefonu zůstávají v tomto prohlížeči a do výzkumu se dostanou otevřením stromu na počítači výzkumu (po exportu
  do souboru). Odkaz na sledování výzkumu otevřený v telefonu ukáže „Výzkum běží na počítači“
  ([S4](S4-research-from-the-app.md)).
  **Připojit telefon…** se v telefonu nenabízí.
- **Ovládání:** aplikace v telefonu: **Více → Strom → Výzkum předků**.
- **Platí od:** aplikace 3.9.0; odkaz na sledování v telefonu 3.12.0
- **Od aplikace 3.22.0:** linie ([R2](R2-lines-and-queue.md)) ukáže aplikace v telefonu jen ke čtení s větou
  „Linie jde měnit
  ve Stromu na počítači, kde běží výzkum.“; klepnutí ukáže linii ve stromu.
- **Od aplikace 3.33.0 (výzkum 1.38.0):** to platí pro aplikaci otevřenou z webu. Aplikace Strom, kterou telefonu
  nebo tabletu pošle počítač s výzkumem, výzkum toho počítače otevře ([S5.8](#S5.8)).

<!-- zdroj: app:src/ui/tree-actions.ts:257 treeResearchRow · src/ui/research-promo-ui.ts:272 showResearchInfoDialog · src/ui/research-ui.ts:1514 onPhone · src/ui/phone-ui.ts:150 phoneAvailable · strings.ts:9864 research.phoneHasResearch, :9423 connect.reasonPhoneLive · HEAD src/ui/research-directions-ui.ts dirPhoneOnly (fa73007) -->

<a id="S5.8"></a>
## S5.8 Telefon, tablet nebo další počítač otevře výzkum v aplikaci Strom

Zařízení ve stejné domácí síti jako počítač s výzkumem (telefon, tablet nebo další počítač) otevře výzkum toho
počítače v aplikaci Strom, kterou mu počítač pošle. Se stromem a výzkumem se na něm pracuje jako na počítači, kromě
souhlasů, nastavení výzkumu a několika dalších akcí ([S5.12](#S5.12)). Výzkum sám dál běží jen na počítači.

- **Hranice:**
  - zařízení nic neinstaluje: adresa z QR kódu ([S5.10](#S5.10)) otevře aplikaci Strom, kterou posílá výzkum
    ([S5.16](#S5.16)); bez běžícího výzkumu a bez zapnutého propojení ([S5.9](#S5.9)) zařízení nic nevidí;
  - druh zařízení v seznamu se odvodí z prohlížeče: iPad a tablet s Androidem jsou **tablet**, iPhone a telefon
    s Androidem **telefon**, ostatní (i počítač s Windows a dotykovou obrazovkou) **počítač**;
  - podobu aplikace určuje šířka okna, ne dotyk: okno široké nejvýš 640 px (nebo nízké okno na šířku, nejvýš
    1024 × 500 px) má podobu telefonu s obrazovkou **Výzkum** ([S5.11](#S5.11)); širší okno otevře rovnou strom;
  - víc stromů s výzkumem na počítači nabídne výběr **Stromy výzkumu**; zvolený strom si zařízení pamatuje;
  - nový strom, import, smazání stromu, propojený soubor a zálohy prohlížeče na zařízení nejsou, protože strom patří
    výzkumu na počítači; export do souboru jde.
- **Ovládání:** zařízení: přepínač stromů nahoře (druhý řádek se stavem spojení, např. **připojuje se k počítači …**);
  **Spojení…** (na telefonu list, jinde dialog): počítač, **připojeno · šifrováno · domácí síť**, od kdy a poslední
  synchronizace, **Toto zařízení** s **Přejmenovat**, **Ikona na ploše**, **Odpojit toto zařízení**.
- **Platí od:** výzkum 1.38.0, aplikace 3.33.0

<!-- zdroj: research:1.38.0 src/core/devices.ts kindOf · src/core/device-gateway.ts GET / a /pair · app:3.33.0 src/device/device-mode.ts · src/device/device-store.ts deviceKindOf, proposeDevice · src/breakpoints.ts MOBILE_MAX, MQ_PHONE_BAR · src/ui/device-mode-ui.ts phoneViewport, deviceSwitcherLine · src/ui/device-conn-ui.ts · src/ui/device-start-ui.ts · strings.ts device.treesTitle, device.treesNote, device.notHere, device.connState, device.connSince · CHANGELOG 3.33.0, 1.38.0 · dirigent:spec/094 K3.12 -->

<a id="S5.9"></a>
## S5.9 Zařízení zapíná jen člověk, vypnout je smí kdokoli

Zařízení fungují, jen když je zapnuté propojení ([S5.1](#S5.1)) i nastavení výzkumu `devices.mode`. Propojení
zapíná člověk v okně na počítači nebo ve svém terminálu; `devices.mode` je zapnuté samo. Obojí jde kdykoli vypnout
a spárovaná zařízení zůstanou spárovaná.

- **Hranice:**
  - okno na počítači „Zapnout propojení se zařízeními?“ říká, co zařízení smějí: „… uvidí ho a upraví jako tady
    a bude do něj posílat fotky; souhlasy zůstávají na tomto počítači. Vše mezi nimi je šifrované, jiná zařízení
    v síti nic neuvidí.“; bez odpovědi do 5 minut nebo po **Zrušit** zůstane propojení vypnuté a další minutu se
    okno znovu neukáže;
  - s vypnutým propojením spárovaná zařízení nic nevidí a hlásí nedostupný počítač ([S5.15](#S5.15)); po zapnutí se
    zase připojí;
  - `devices.mode off` nechá jen stránku telefonu ([S5.3](#S5.3)): počítač aplikaci pro zařízení nestahuje, nový
    kód pro zařízení ani okno zařízení nenabízí a spárovaná zařízení nic nevidí, ale zůstanou spárovaná; vypnout
    smí kdokoli, i agent;
  - znovu zapnout `devices.mode` (`on` i `unset`) jde jen v terminálu člověka; agent, skript, `--yes` ani `--json`
    to nezapnou a výzkum je odmítne jako věc souhlasu (kód 4); nastavení nemá proměnnou prostředí ani hodnotu
    u stromu a nečitelná konfigurace znamená vypnuto.
- **Ovládání:** aplikace: **Výzkum → Další → Připojit zařízení…** → **Zapnout propojení** → na počítači okno →
  **Zapnout**; **Vypnout propojení** ve stejném dialogu („Po vypnutí zůstanou zařízení spárovaná a po zapnutí se zase
  připojí.“) · terminál: `strom phone on` (Enter znamená ne), `strom phone off`, `strom phone` (stav, např.
  „propojení se zařízeními: zapnuto, v místní síti na …“ a „spárovaná zařízení: 2 (strom phone list)“);
  `strom config set devices.mode off`, zpět `strom config set devices.mode on`; menu **Nastavení → Zařízení**
  (stav **zapnuto, spárovaná zařízení: 2**; **Vypnout propojení se zařízeními**, **Připojit zařízení – telefon,
  tablet nebo další počítač (QR kód)**).
- **Platí od:** výzkum 1.38.0, aplikace 3.33.0

<!-- zdroj: research:1.38.0 src/core/devices.ts devicesOn · src/core/config.ts devices.mode · src/commands/setup.ts devicesDecision (NeedsConsentError, EXIT.needsConsent 4) · src/core/phone.ts askPhoneOn, phoneWindowText, DECLINED_MS · src/core/dialog.ts WAIT_SECONDS · src/commands/phone.ts sayState · src/cli/menu-settings.ts phoneStep · src/core/live.ts withDevices · assets/lang/cs.json ui.phone.window.devices*, ui.phone.*.devices, ui.settings.phone.devices* · app:3.33.0 src/ui/phone-ui.ts POST phone/on, phone/off · strings.ts phone.enable, phone.disable, phoneDevices.statusKeep, phoneDevices.offBody · CHANGELOG 1.38.0 -->

<a id="S5.10"></a>
## S5.10 Připojit zařízení: QR kód, jméno, seznam a odpárování

Zařízení se připojí načtením QR kódu z dialogu **Připojit zařízení** nebo z terminálu. Kód platí 10 minut a pro
jedno zařízení. Každé zařízení má v seznamu vlastní řádek a vlastní klíč; přejmenovat a odpárovat jde každé zvlášť.

- **Hranice:**
  - v jednu chvíli platí jen jeden kód: dialog i terminál ukazují tentýž a nový nahradí nepoužitý; použitý nebo
    prošlý kód zařízení odmítne („Tento kód už neplatí.“, „Kód platí 10 minut, jednou a jen ve stejné domácí
    síti.“ a cesta „Na počítači s výzkumem: Výzkum → Další → Připojit zařízení… (při zapnutém propojení Zařízení)
    → nový kód.“) a v dialogu je **Nový kód**;
  - nový kód je vždy kód pro aplikaci Strom; telefon spárovaný dřív se stránkou telefonu se jím spáruje s aplikací;
  - tajemství kódu se z adresy na zařízení hned odstraní a na počítač se neposílá; spárování nemá dobu platnosti
    (stránka telefonu 400 dní, [S5.2](#S5.2));
  - počítač s více sítěmi ukáže kód pro jednu z nich a nabídne **Jiná síť: …**;
  - když se zařízení do minuty neozve, dialog nabídne **Zařízení se zatím neozvalo. Zkontrolovat:** („stejná domácí
    síť, ne hostovská síť a ne mobilní data“);
  - jméno navrhne zařízení podle prohlížeče a systému (např. „iPhone · Safari“, „Počítač · Edge“), nejvýš 60 znaků;
  - **připojeno teď** znamená, že se zařízení ozvalo během poslední minuty a půl;
  - **Odpárovat** vezme zařízení klíč hned; vrátit to jde 15 s (**Zpět**), pak je potřeba zařízení spárovat znovu; fotky
    a úpravy čekající v zařízení zůstanou ([S5.15](#S5.15));
  - **Ikona na ploše** dostane od zařízení vlastní kód (platí 24 h) a v seznamu je jako samostatný řádek u svého
    zařízení;
  - ikona na ploše, která ještě spárovaná není, ukáže „Ikona na ploše ještě není spárovaná.“ a „Naskenovat QR kód
    na počítači s výzkumem: Výzkum → Další → Připojit zařízení… (při zapnutém propojení Zařízení).“;
  - položku nabízí jen aplikace na počítači s výzkumem, s myší a ne v Safari (jako u telefonu, [S5.5](#S5.5));
    v terminálu `strom phone remove` odebere jen telefon spárovaný se stránkou telefonu.
- **Ovládání:** aplikace na počítači: **Výzkum → Další → Připojit zařízení…** (se zapnutým propojením se položka
  jmenuje **Zařízení** se štítkem **zapnuto · 2 připojena**, s vypnutým a spárovanými zařízeními **vypnuto**, při
  chybě **problém se spojením** přímo v menu **Výzkum**) → QR kód s „Kód platí ještě …, pro jedno zařízení.“
  a **Kopírovat adresu** → **Spárováno: …**, **Připojit další zařízení**; seznam **Spárovaná zařízení · 2** s druhem,
  **připojeno teď** nebo **naposledy …**, **Přejmenovat** (Enter uloží, Esc vrátí), **Odpárovat** / **Zpět**; nové
  zařízení ohlásí „Připojeno nové zařízení: …“ s odkazem **Zařízení…** · zařízení: iPhone a iPad aplikace Fotoaparát,
  Android Fotoaparát nebo Google Lens, počítač adresu opíše do prohlížeče; **Spojení… → Přejmenovat**, **Odpojit toto
  zařízení** · terminál: `strom phone qr` (jen v terminálu člověka; `--address` pro jinou síť), `strom phone list`
  (telefony i zařízení s druhem).
- **Platí od:** výzkum 1.38.0, aplikace 3.33.0

<!-- zdroj 1129: app:00f4286a strings.ts phoneDevices.intro (agent ze zařízení v terminálu na počítači, souhlasy tady; spec 094 K3.15), device.codeBad, codeBadNote, codeBadHow, homeUnpaired, homeUnpairedHow, moved (Výzkum → Další → Připojit zařízení… / Zařízení) · src/ui/device-offline-ui.ts deviceDownKindOf otherAddress → moved · CHANGELOG.cs.md 3.33.0 -->

<!-- zdroj: research:1.38.0 src/core/devices.ts PAIR_MS, devicePairCode, devicePairShown, USED_MS, NAME_MAX, DEVICE_CONNECTED_MS, HOME_MS · src/core/live.ts POST phone/pair, PUT/DELETE phone/devices/<id>, PHONE_RESTORE_MS · src/commands/phone.ts qr, list, remove · assets/lang/cs.json ui.phone.qr.devices · app:3.33.0 src/ui/research-actions-ui.ts (phone v r.more, přesun při chybě) · src/ui/phone-ui.ts phoneMenuItem, phoneAvailable, loadDeviceQr, PHONE_SILENT_MS, UNDO_MS · src/device/device-mode.ts codePairs · src/device/device-store.ts proposeDevice · strings.ts phoneDevices.*, device.codeBad, device.newToast · CHANGELOG 3.33.0, 1.38.0 -->

<a id="S5.11"></a>
## S5.11 Na telefonu je nejdřív obrazovka Výzkum

Telefon (úzké okno, [S5.8](#S5.8)) otevře nejdřív obrazovku **Výzkum**: kdo a od kdy pracuje, co čeká na člověka,
nálezy a linie. Strom se do telefonu stáhne, až se otevře.

- **Hranice:**
  - oddíly v tomto pořadí: **Teď** (běhy, „pracuje od …“, za 24 h osoby · prameny · uložení), **Čeká · 3**,
    **Nálezy** (za posledních 24 h, **Zobrazit starší nálezy** nejvýš 31 dní zpět), **Linie · v pořadí práce**;
    na šířku jsou Teď a Čeká vlevo, Nálezy a Linie vpravo;
  - **Čeká** ukáže nejvýš 5 položek, zbytek je v **Přehledu výzkumu** na počítači; zodpovězená položka zůstane
    vidět 10 minut; na úlohu, větev a hypotézu jde odpovědět i z telefonu, hodnota konfliktu se volí na počítači
    („Rozhoduje se na počítači …“);
  - linii jde posunout, ukončit a znovu spustit; novou jde založit od aplikace 3.44.0 ([S5.12](#S5.12));
  - obrazovka se obnovuje sama podle změn ve výzkumu a neukazuje model agenta, cesty k souborům ani útratu;
  - strom (Rodina, Tabulka, **Ukázat ve stromu**) se stáhne, až se otevře („… · stáhne se po otevření“); **Zpět**
    vrací na obrazovku Výzkum;
  - osoba k fotkám se hledá ve výzkumu na počítači (nejvýš 8 osob) a strom se kvůli tomu nestahuje.
- **Ovládání:** telefon: spodní lišta **Výzkum | Rodina | (+) | Tabulka | Více** (**Potomci** pod **Více**);
  **Deník a fronta** (do aplikace 3.33.0 **Průběh a fronta**); linie **Přesunout výš**, **Přesunout níž**, **Na začátek**, **Ukončit linii**,
  **Pokračovat**; (+) **Vyfotit**, **Z galerie**, **Soubor** → **Osoba k fotkám**.
- **Platí od:** výzkum 1.38.0, aplikace 3.33.0

<!-- zdroj: research:1.38.0 src/core/glance.ts (GLANCE_WAITING) · app:3.33.0 src/ui/phone-research-ui.ts PHONE_WAITING_MAX, WAITING_ANSWERED_KEEP_MS, FINDS_OLDER_DAYS, PEOPLE_SEARCH_MAX, phoneComputerOnlyNote · src/device/device-research-data.ts watchDeviceResearch · strings.ts deviceResearch.* · dirigent:spec/094 K3.13 -->

<a id="S5.11.1"></a>
### S5.11.1 Kdy telefon bere změny výzkumu

Telefon propojený s výzkumem načítá změny sám, jen když je otevřená obrazovka **Výzkum** nebo přehled výzkumu. Jinde
ukáže jen jejich počet („3 nové“) a strom se pod rukama nemění.

- **Hranice:**
  - po otevření obrazovky **Výzkum** se všechny čekající změny načtou najednou. Kdo odejde dřív, než je načteno, má
    strom beze změny a změny čekají dál;
  - posouvání a zvětšování stromu má přednost před načítáním; fotky přijdou až po stromu;
  - úpravy z tohoto telefonu se načtou zpět na kterékoli obrazovce. Když úprava narazí na změnu z výzkumu, aplikace se
    zeptá a nic nepřepíše;
  - platí pro telefon (úzké okno, [S5.8](#S5.8)). Tablet a počítač berou změny průběžně.
- **Ovládání:** telefon: otevřít **Výzkum** ve spodní liště.
- **Platí od:** aplikace 3.44.0

<!-- zdroj: app:8677aa410, 27e261c8d, 96097fbb3, a5ebd1d2b, 657089de3 liveRests, liveOnPhone (body.device-phone) · dirigent:spec/160 U11 -->

<a id="S5.12"></a>
## S5.12 Co jde ze zařízení a co jen na počítači

Na zařízení jde číst vše, co výzkum v aplikaci ukazuje, a dělat úpravy člověka. Souhlasy a nastavení výzkumu
zůstávají na počítači. Agenta jde spustit i ze zařízení; pracuje v terminálu na počítači
([S5.13](#S5.13)). Co zařízení nesmí, výzkum odmítne a aplikace akci skryje („Jen na
počítači s výzkumem.“).

- **Hranice:**
  - ze zařízení jde: **Poslat do výzkumu**, materiál (přiřadit, skrýt, upravit, smazat, roztřídit), čtení záznamů
    a pramenů, odpovědi v **Co čeká**, potvrzení faktů, ponechání a rozhodnutí konfliktu, rozhodnutí hypotézy,
    pořadí a stav linií, fronta, zastavení běhu, ověření; u nastavení běhů jen snížení a dotaz před tříděním jen
    zapnout;
  - jen na počítači: souhlasy (pečeť, povolení archivů a další, [R14](R14-seal-and-integrity.md)), nastavení
    výzkumu („Souhlasy a nastavení výzkumu jsou na počítači …“), nový strom, import a správa stromů, propojení se
    zařízeními samo; do výzkumu 1.48.0 i nová linie, příběhy a knihy;
  - konflikt rozhodnutý na zařízení bez odůvodnění má odůvodnění „rozhodnuto na zařízení …“ (v jazyce výzkumu);
    co už je rozhodnuté jinde, výzkum odmítne.
- **Ovládání:** zařízení: akce výzkumu jako na počítači; odmítnutá akce ukáže „Jen na počítači s výzkumem.“
- **Platí od:** výzkum 1.38.0, aplikace 3.33.0
- **Od výzkumu 1.40.0 (aplikace 3.35.0)** jde ze zařízení i:
  - domy: seznam domů a stránka domu, žádost o historii domu, potvrzení nebo slovo člověka k domu, vzpomínka nebo
    soubory k domu, vyprávění domu ([S10](S10-houses.md)); hledání historie domu a rozhovor o něm spustí agenta
    v terminálu na počítači ([S5.13](#S5.13)). Zapnout nebo vypnout historii domů samu je nastavení, jen na počítači;
  - úkol odložit, vzdát a vrátit ([S4.2](S4-research-from-the-app.md#S4.2)); úkol odložený kvůli rozhodnutí
    o archivu vrátí jen to rozhodnutí na počítači;
  - běh ukončit hned (**Ukončit hned**, [S4.1.8](S4-research-from-the-app.md#S4.1.8)).

  Nastavení výzkumu a co rozhoduje jen počítač zařízení dál nemá a aplikace je na něm neukáže. Do výzkumu 1.48.0
  zůstává jen na počítači i: soubor nebo snímky knihy jako odpověď v **Co čeká**, převzetí souboru výzkumu nebo
  ponechání vlastního, oprava nálezu kontroly stromu z **Co čeká**, odložený soubor knihy, režim větve mimo linie,
  historie místa a čtení dokumentu agentem. Soubor stromu jde poslat do výzkumu přímo dál jen na počítači. Se starším
  výzkumem se nic z toho na zařízení neukáže.
- **Od výzkumu 1.42.0 (aplikace 3.37.0):** dějiny míst ze zařízení: skrýt, smazat a obnovit události, i víc najednou,
  a pořadí, odklad a zrušení úkolů dějin ve frontě ([S4.8](S4-research-from-the-app.md#S4.8)). Jen na počítači:
  **Hledání** a **Dějiny míst samy**, do výzkumu 1.48.0 i **Naplánovat** („Naplánovat jde jen na počítači
  s výzkumem.“, [S4.8.7](S4-research-from-the-app.md#S4.8.7)). Úkoly pro agenta jsou do výzkumu 1.48.0 jen ke čtení:
  štítky u materiálů, **Fronta**, **Hotové úkoly pro agenta** a **Co úkol změnil**; zadat úkol ani vrátit jeho změny
  ze zařízení nejde ([S4.9.5](S4-research-from-the-app.md#S4.9.5)). Značka **Výzkum vypnutý** řekne na zařízení, že
  výzkum na počítači neběží nebo počítač neodpovídá, a nic nenabízí
  ([S1.11.2](S1-connecting-app-and-research.md#S1.11.2)). Seznamy osob, pohledy tabulky a výřezy portrétů jdou ze
  zařízení i na počítač a značky **Není chyba** jsou na zařízení jako na počítači ([S5.18](#S5.18)).
- **Od aplikace 3.37.0 (výzkum 1.42.0):** rozpor a hypotéza se na zařízení rozhodují jako na počítači: volba,
  nepovinný **Důvod** a **Odeslat**, i rodiče dítěte, osoba smazaná v jedné kopii a víc položek najednou
  ([R5.6.3](R5-conflicts.md#R5.6.3), [R5.6.4](R5-conflicts.md#R5.6.4)). Bez důvodu se zapíše „rozhodnuto na zařízení
  …“. Vrátit hypotézu na otevřenou jde do výzkumu 1.48.0 jen na počítači s výzkumem. Obrazovka **Výzkum** na telefonu
  volbu hodnoty rozporu dál nemá ([S5.11](#S5.11)).
- **Od aplikace 3.37.0 (výzkum 1.42.0):** rozpor mezi prameny se na zařízení rozhoduje kartou jako na počítači:
  tvrzení nebo **Jiný závěr**, povinný **Důvod**, **Odeslat** ([R5.6.6](R5-conflicts.md#R5.6.6)). Jen když to brána
  výzkumu dovolí; záznam nese jméno zařízení. Se starší bránou karta řekne „Rozhoduje se na počítači s výzkumem nebo
  na spárovaném zařízení.“
- **Aplikace novější než 3.41.0, výzkum novější než 1.46.0:** ze zařízení jde zpřísnit cestu archivu
  ([R9.2.1](R9-archives.md#R9.2.1)) a přijmout výsledek předaného úkolu, vrátit přijetí a vzít úkol zpět; předat úkol
  jde jen na počítači ([R2.5.4](R2-lines-and-queue.md#R2.5.4)).
- **Od aplikace 3.37.0 (výzkum 1.42.0):** na ověření webu jde odpovědět i ze zařízení, když to brána výzkumu dovolí;
  odpověď nese jméno zařízení ([R6.2.2](R6-awaiting-action.md#R6.2.2)). Řádek spárování v panelu výzkumu
  ([R5.6.2](R5-conflicts.md#R5.6.2)) zařízení nemá: zařízení páruje propojení se zařízeními.
- **Od aplikace 3.44.0 (výzkum 1.49.0)** jde ze zařízení i:
  - **soubory:** soubor nebo snímky knihy jako odpověď v **Co čeká**, originály k osobě, páru a prameni, stránky
    dokumentu ke čtení agentem a **Přečíst znovu…** u pramene ([R8.8](R8-reading-scans.md#R8.8)). Když počítač spí,
    čekají v zařízení ([S5.15](#S5.15));
  - **otázky k odeslání stromu:** převzít soubor výzkumu, nebo nechat vlastní; osoby a údaje smazané v aplikaci
    a osoby, které v odeslání chybějí. Nejdřív se ukáže náhled;
  - oprava nálezu kontroly stromu u čekajícího úkolu a její vrácení, také s náhledem;
  - **příběhy:** schválení z celého textu (**Schválit příběh?**, **Nová verze příběhu**). Když se text mezitím změní,
    načte se znovu;
  - **hypotézy:** **Vrátit hypotézu na otevřenou?** s nepovinným důvodem a **Přidat argument nebo variantu…**;
  - **nová práce:** nová linie a návrhy linií, úkol pro agenta a vrácení jeho změn
    ([S4.9.5](S4-research-from-the-app.md#S4.9.5)), úkol k seznamu osob, dohledání míst, dějiny místa
    s **Naplánovat**, režim jedné větve mimo linie a odložený soubor knihy. Práce se jen zařadí do fronty, agenta
    nespustí;
  - terminál na počítači pro další kroky ([S5.13](#S5.13)).

  Jen na počítači zůstává:
  - pečeť, podpis a povolení archivu (ze zařízení jen přísnější cesta, [R9.2.1](R9-archives.md#R9.2.1));
  - párování aplikace a zařízení, převzetí výzkumu a předání úkolu;
  - hromadný průzkum domů, seznamy pramenů oblastí a historie domů sama;
  - režim celého stromu mimo síť, **Hledání** a **Dějiny míst samy**;
  - **Přehodnotit agentem** a AI kontroly stromu s rozhodnutím jejich nálezů;
  - instalace, aktualizace a nastavení výzkumu (výchozí agent, model, soukromé obrázky, opravy knih). Ze zařízení
    jde nastavení jen zpřísnit: méně běhů naráz, zapnout dotaz před tříděním, vypnout druhého čtenáře a víc otázek
    jedním čtením.

  Zařízení ukáže jen to, co výzkum na počítači ohlásí, že přijme. Požadavek poslaný po výpadku znovu se nezapíše
  dvakrát.

<!-- zdroj 1.49.0: research:5d3b09fe src/core/device-allow.ts (allowlist, 403 device.computer-only; odpověď držena 24 h) · app:c733ec9f src/research-link.ts DEVICE_ALLOWS (waiting-import, -deleted, -missing, -fix, book-aside, branch-mode, history-place, history-plan, story-approve, hypothesis-reopen, -argue, waiting-file, media-send, read-document, read-again, places-*, agent-task, agent-task-undo, list-task, direction-new, -suggest, review/research/finish; false: archives-sign, seal, archive, here-pair, handover, house-regions, house-sources, houses-auto, offline-tree, history-mode, history-places-self, review-run, health-run, audit-decide, setup, settings-pictures, books-fix) · dirigent:spec/157 U7 -->
<!-- zdroj 3.37.0 (ověření webu): research:5d187c35 src/core/device-gateway.ts (akce check, device.actions waiting.check), src/core/checkapp.ts (device jmenované) · app:5d40004f src/research-link.ts DEVICE_ALLOWS waiting-check: waiting.check · src/ui/here-pair-ui.ts herePairRowShown (inDeviceMode → ne) · dirigent:spec/175 K1.1 -->
<!-- zdroj 3.37.0: app:research-decide.ts decideMode device (brána dovolí), decide.bulk v device.actions (jinak po jedné) · src/ui/device-decide-ui.ts · src/ui/phone-research-ui.ts phoneComputerOnlyNote conflict (beze změny) · research:src/core/device-gateway.ts device/conflict, device/hypothesis, device/decide · src/core/phrases.ts device.decided · reopen 403 device.computer-only -->
<!-- zdroj 1.42.0: app:9ae66a9a, 90781add src/research-link.ts:324, :381 (history-plan, history-mode, history-places-self na zařízení false), :590 hide · strings.ts history.planOnComputer, searchSetDevice · dirigent:spec/171 K7, O-B -->
<!-- zdroj: research:fd3172b6 src/core/device-allow.ts (houses request/confirm/material/story, POST houses = houses.auto odmítnuto; queue; runs/stop {finish}) · src/core/live.ts device.houses, queue.state, run.finish · app:a85c48b3 src/research-link.ts DEVICE_ALLOWS (houses-read … house-story s device.houses, run-finish, queue-state; houses-auto, offline-tree, waiting-file, waiting-import, waiting-fix, book-aside, branch-mode, history-place, media-send, read-document false) · src/house-bridge.ts · CHANGELOG.cs.md 3.35.0 „Zařízení“ · dirigent:spec/157 K1.1–K1.4, K2.2, K2.3, K3.3 -->
<!-- zdroj: research:1.38.0 src/core/device-allow.ts (allowlist, 403 device.computer-only) · src/core/device-gateway.ts conflict.decide, hypothesis.decide · src/core/phrases.ts device.decided · app:3.33.0 src/research-link.ts DEVICE_ALLOWS · src/ui/device-mode-ui.ts · strings.ts device.onlyComputer, device.onlyComputerAll, device.notHere · dirigent:spec/094 K3.5 -->

<a id="S5.13"></a>
## S5.13 Agent spuštěný ze zařízení běží v terminálu na počítači

Ze zařízení jde spustit agenta: práci na frontě nebo linii, rozhovor, kroky míst, hledání v historii, rozhovor
u úkolu, agenta u konfliktu a placenou opravu, která čte znovu. Agent ale vždy běží v terminálu na počítači;
zařízení ho jen spustí a ukazuje, že běží. Úvod dialogu **Připojit zařízení** ([S5.10](#S5.10)): „Na zařízení jde vše
jako tady; agent spuštěný odtamtud pracuje v terminálu na tomto počítači a souhlasy zůstávají tady.“

- **Hranice:**
  - zařízení před startem ukáže otázku, kterou by položil terminál; jeho souhlas platí jednou, 10 minut, pro ten
    odkaz a to zařízení („Potvrzení už neplatí: zeptat se znovu.“);
  - odhad ceny v penězích a jiné souhlasy se potvrzují u počítače („Čeká na počítači …: terminál žádá
    potvrzení.“);
  - terminál na počítači napíše „▶ Spuštěno ze zařízení … (výzkum …): …“; když do 30 s nepřijde známka běhu,
    zařízení hlásí, že se nespustil;
  - odmítnutí: počítač bez možnosti otevřít terminál („Na počítači … nejde otevřít terminál. Nic se
    nespustilo.“), totéž otevřené před chvílí, výzkum zapsaný novější verzí výzkumu; jiné odkazy agenta
    „Jen na počítači.“;
  - jen u stromu s výzkumem, ne u Archivu Stromu.
- **Ovládání:** zařízení: **Spustit na počítači …** / **Otevřít na počítači …**, **Zpět**; zastavit jde v **Teď**
  (⋯ → **Zastavit běh**, **Nechat běžet**) nebo Ctrl-C v terminálu.
- **Platí od:** výzkum 1.38.0, aplikace 3.33.0
- **Od aplikace 3.44.0 (výzkum 1.49.0):** ze zařízení jde otevřít terminál na počítači i pro revizi, výzkum předků nebo
  potomků osoby, opravu a její vrácení a ukončení sezení.

<!-- zdroj 1.49.0: app:c733ec9f src/research-link.ts DEVICE_ALLOWS review: link.review, research: link.research, finish: link.finish, fixes · strings.ts terminalRow · dirigent:spec/157 K3.2 -->

<!-- zdroj 1129: app:00f4286a strings.ts phoneDevices.intro (agent ze zařízení v terminálu na počítači, souhlasy tady; spec 094 K3.15), device.codeBad, codeBadNote, codeBadHow, homeUnpaired, homeUnpairedHow, moved (Výzkum → Další → Připojit zařízení… / Zařízení) · src/ui/device-offline-ui.ts deviceDownKindOf otherAddress → moved · CHANGELOG.cs.md 3.33.0 -->

<!-- zdroj: research:1.38.0 src/commands/links.ts deviceLink, deviceMay · src/core/deviceagent.ts YES_MS, markAsking · src/core/device-gateway.ts agent.start (jen at.research) · assets/lang/cs.json ui.link.device.* · app:3.33.0 src/device/device-agent.ts DEVICE_AGENT_PROOF_MS · src/ui/device-agent-ui.ts · strings.ts deviceAgent.*, deviceResearch.stopText, live.stopRun · dirigent:spec/094 K3.15 -->

<a id="S5.14"></a>
## S5.14 Úpravy z více zařízení: kdo co poslal, rozpory a vracení

Každé poslání ze zařízení nese jméno toho zařízení. Výzkum ho určí sám podle klíče zařízení, ne podle toho, co
poslání tvrdí. Rozpor dvou poslání a vrácení poslání se řídí stejně jako u prohlížečů
([S2.2.1](S2-edits-from-the-app.md#S2.2.1), [R5.6.1](R5-conflicts.md#R5.6.1)).

- **Hranice:**
  - zařízení nikdy neposílá jako jiné; zápisy agenta jméno zařízení nenesou;
  - rozpor dvou poslání jmenuje obě zařízení („ze zařízení …“, **Ponechat z …**, jméno zkrácené na část před
    „ · “); poslání bez jména je „dřívějšího poslání“ / „pozdějšího poslání“;
  - vrácení jednoho poslání ponechá část údaje, kterou od té doby změnilo jiné zařízení nebo výzkum, a řekne to;
  - na obrazovce **Výzkum** telefonu se hodnota konfliktu volí na počítači ([S5.11](#S5.11)).
- **Ovládání:** aplikace: v rozporu **Ponechat z …** u každé strany · terminál: `strom input list` ukáže, odkud
  poslání přišlo.
- **Platí od:** výzkum 1.38.0, aplikace 3.33.0; jméno poslání a vracení výzkum 1.37.0, aplikace 3.32.0

<!-- zdroj: research:1.38.0 src/core/live.ts deviceOf (X-Strom-Device jen od brány) · src/core/devicevia.ts · src/core/sync.ts withSendClient · src/core/conflicts.ts sentDevices · assets/lang/cs.json ui.conflict.device.earlier, .later · app:3.33.0 src/conflict-devices.ts shortDeviceName · strings.ts device.fromDevice, device.keepFrom · CHANGELOG 1.37.0 Víc zařízení nad jedním výzkumem · dirigent:spec/094 P2 -->

<a id="S5.15"></a>
## S5.15 Když zařízení není v domácí síti nebo počítač neodpovídá

Zařízení bez spojení ukáže poslední známou podobu stromu a výzkumu jen ke čtení. Fotky a úpravy čekají v zařízení
a odešlou se, až bude počítač dostupný; bez potvrzení se nic nezahodí.

- **Hranice:**
  - mimo domácí síť počítače se výzkum neotevře („Výzkum je dostupný jen v domácí síti počítače …“); totéž po
    vypnutí propojení;
  - počítač, který 8 s neodpovídá, je nedostupný; spojení se zkouší obnovit samo (nejdřív po 2 s, pak déle,
    nejvýš po minutě) a hned po návratu zařízení do sítě;
  - řádka „Počítač … není dostupný. Zobrazený stav je poslední známý (…).“; strom je jen ke čtení, akce výzkumu
    jsou šedé a **Přidat materiály…** jde dál (fotky do fronty);
  - **Čeká v zařízení**: fotky se odešlou samy, úpravy samy nebo tlačítkem **Poslat do výzkumu**; po návratu
    „Znovu připojeno – odesílá se …“;
  - **Zahodit…** smaže fotky a úpravy z fronty až po potvrzení a vrátit to nejde;
  - velký soubor jde po šifrovaných blocích po 1 MiB a po přerušení pokračuje; nedokončený soubor drží počítač
    24 h, pak se posílá od začátku; ZIP smí mít necelé 4 GB; z jednoho zařízení jde naráz jeden soubor;
  - hodiny zařízení se od počítače smějí lišit nejvýš o 2 minuty;
  - odpárované zařízení („Toto zařízení už není spárované s počítačem …“) smaže klíč, poslední podobu stromu a stav
    výzkumu; fotky a úpravy ve frontě zůstanou a odešlou se po novém spárování; strom s neodeslanými úpravami
    zůstane jen ke čtení, dokud se úpravy neuloží nebo nezahodí;
  - po změně adresy počítače je zařízení spárované na staré adrese odpárované („adresa počítače se změnila –
    spárovat znovu“) a potřebuje nový QR kód. Zařízení, které počítač zastihne na jiné adrese, napíše „Počítač … je teď na jiné adrese.
    Na počítači: Výzkum → Další → Zařízení → nový QR kód.“
- **Ovládání:** zařízení: **Zkusit znovu**; **Čeká na odeslání: … ›** → **Čeká v zařízení** → **Zahodit…**;
  **Uložit fotky do zařízení**.
- **Platí od:** výzkum 1.38.0, aplikace 3.33.0
- **Od aplikace 3.44.0 (výzkum 1.49.0)** čeká v zařízení i to, co jde nově poslat ([S5.12](#S5.12)), když počítač
  spí nebo neodpovídá:
  - **odpověď se soubory:** „Odpověď čeká v zařízení a odešle se, až ji počítač přijme.“ Když úkol mezitím dostal
    jinou odpověď nebo už na ni nečeká, neodešle se a řádek to řekne. Odpověď, u které se neví, jestli se uložila,
    čeká na člověka;
  - **originály** se odešlou samy;
  - **stránky ke čtení:** „Stránky ke čtení čekají v zařízení.“ Čtení se samo nikdy nespustí, spouští ho vždy člověk
    z jeho okna (**Otevřít**).

<!-- zdroj 1.49.0: app:c733ec9f strings.ts answerKept, readWaits, readState · dirigent:spec/157 U7 -->

<!-- zdroj: research:1.38.0 src/core/device-uploads.ts, src/core/tidy.ts DEVICE_UPLOAD_KEEP_MS · src/core/device-gateway.ts ZIP_MAX, device.busy, CLOCK_MS · src/core/phone.ts (jen stejná podsíť) · src/core/devices.ts stale · app:3.33.0 src/device/device-connection.ts (GATEWAY_TIMEOUT_MS, backoff, device.disabled → unreachable, 401 → forgetPairing) · src/device/media-blocks.ts MEDIA_BLOCK · src/ui/device-offline-ui.ts refreshDeviceOffline, askDiscardDeviceWaiting, deviceForgetHeldTree · src/device/device-store.ts forgetPairing · strings.ts device.down, device.homeOnly, device.pending*, device.discardText, device.back, device.unpaired, phoneDevices.rowStale -->

<a id="S5.15.1"></a>
### S5.15.1 Fotky velkého stromu zůstávají ve výzkumu

Strom s mnoha fotkami drží v zařízení jen malé náhledy. Celá fotka se z výzkumu načte, až když je potřeba, třeba po
otevření.

| Zařízení | Fotky zůstávají ve výzkumu od |
|---|---|
| telefon | 500 fotek nebo 150 MB |
| počítač, tablet | 5 000 fotek nebo 2 GB |

- **Bez spojení s výzkumem** jsou vidět náhledy a celé fotky, které už v zařízení jsou. U ostatních stojí „Fotka je ve
  výzkumu, zobrazí se po připojení.“
- **Uložit všechny fotky do tohoto zařízení** v Nastavení stáhne všechny chybějící fotky. Po vypnutí stažené fotky
  v zařízení zůstanou.
- **Hranice:**
  - výstupy, exporty, kopie a sloučení si nejdřív vyžádají celé fotky z výzkumu. Když některé nejdou načíst, rozhodne
    člověk, jestli pokračovat bez nich; náhled místo fotky do souboru nikdy nejde;
  - zašifrovaný strom má fotky vždy celé v zařízení; se starším výzkumem, který náhledy nedává, také;
  - přepínač je vidět jen u stromu, jehož fotky zůstávají ve výzkumu, nebo když je zapnutý.
- **Ovládání:** aplikace: **Nastavení** › **Uložit všechny fotky do tohoto zařízení**.
- **Platí od:** aplikace 3.44.0, výzkum 1.49.0
- **První načtení velkého stromu:** když systém telefonu během něj stránku zavře kvůli paměti, načte se strom po návratu
  znovu sám, nejvýš dvakrát.

<!-- zdroj: app:5d45d45dc -->
<!-- zdroj: app:d335a4cf7, 6bc51bbce, 37f419549, f3a60023d src/remote-photos.ts · strings.ts keepAll, keepAllHint, inResearch, continueWithout · research:bcd1843c GET /image/<sha>?thumb=, POST /images · dirigent:spec/160 U10 -->

<a id="S5.16"></a>
## S5.16 Aplikace na zařízení je kopie z počítače s výzkumem

Aplikaci Strom pro zařízení stahuje počítač s výzkumem a posílá ji zařízením v domácí síti. Kopii obnoví nejvýš
jednou za 24 h a hned, když aplikace na počítači ohlásí novější verzi. Otevřená stránka na zařízení se sama
nepřenačte: novou verzi ukáže až po obnovení stránky nebo novém otevření.

- **Od výzkumu 1.40.0:** kopie se obnoví hned, jak vyjde nová aplikace Strom, ne až jednou za den:
  - novější verzi stačí, že je aplikace na počítači otevřená a připojená k výzkumu (není třeba otevřít
    **Zařízení**). Výzkum ji vezme jen od aplikace Strom a jen vyšší, než zná; starší otevřené okno nic nezmění;
  - kopii obnoví i hned po aktualizaci výzkumu (nový start mostu se webu zeptá hned, nejvýš jednou za 5 minut);
  - se zařízeními vypnutými se nic nestáhne; most se k ohlášené verzi vrátí za minutu, takže po zapnutí zařízení
    kopii obnoví.

- **Hranice:**
  - kopie je z webu, ze kterého běží aplikace na počítači (stromapp.info); po chybě se zkouší znovu za hodinu;
    dokud web dává starší verzi, než hlásí aplikace na počítači, nejvýš jednou za 5 minut;
  - počítač drží 2 verze; s `devices.mode off` nestahuje nic;
  - dokud kopii nemá, zařízení ukáže „Počítač připravuje aplikaci“ a samo to zkusí znovu za 3 s; když stažení
    selže, „Počítač teď aplikaci stáhnout nemůže – je připojený k internetu?“ a další pokus za 15 s
    (**Zkusit znovu**);
  - adresa v domácí síti není https: aplikace na zařízení nemá výzvu k nové verzi a bez domácí sítě se neotevře;
    ikona na ploše funguje jako záložka.
- **Ovládání:** zařízení: obnovit stránku v prohlížeči, nebo ji zavřít a znovu otevřít.
- **Platí od:** výzkum 1.38.0, aplikace 3.33.0

<!-- zdroj: research:1.40.0 45d1864a, 91ea7e4e src/core/deviceapp.ts noteDeviceAppVersion (origin aplikace, isAppVersion, jen vyšší; appSaid až po zápisu a se zapnutými zařízeními, jinak znovu za minutu), ensureDeviceApp start (ETag, DEVICE_APP_BEHIND_MS) · CHANGELOG.cs.md 1.40.0 Zařízení jako počítač · research:1.38.0 src/core/deviceapp.ts DEVICE_APP_EVERY_MS, DEVICE_APP_RETRY_MS, DEVICE_APP_BEHIND_MS, noteDeviceAppSource, serveApp (no-cache, ETag) · src/core/stromapp.ts APP_DEVICE_MODE · src/core/tidy.ts (2 verze) · src/core/device-gateway.ts PREPARING · app:3.33.0 src/pwa.ts appModeFor (embedded bez service workeru) · src/device/gateway-client.ts X-Strom-App-Version · strings.ts device.homeNote -->

<a id="S5.17"></a>
## S5.17 Vše zůstává v domácí síti a je šifrované

Zařízení a počítač spolu mluví jen v domácí síti, přes soukromou adresu počítače na Wi-Fi nebo kabelu; nic nejde přes
internet. Každé zařízení má vlastní klíč a vše mezi ním a počítačem je šifrované.

- **Hranice:**
  - jen soukromé adresy IPv4 (10.x.x.x, 172.16–31.x.x, 192.168.x.x) a jen zařízení ze stejné podsítě; nikdy VPN,
    virtuální stroj, kontejner, mobilní data ani IPv6; počítač sám sobě neodpovídá;
  - klíč vznikne z tajemství v QR kódu; tajemství ani klíč po síti nejdou a klíč drží počítač v souboru, který čte
    jen uživatel; šifrování ChaCha20-Poly1305;
  - bez klíče zařízení nedostane žádná data výzkumu, jen jméno počítače, port a verzi aplikace;
  - zařízení nedostane cesty ke složkám počítače ani odkazy, které otevírají terminál;
  - internet potřebuje jen počítač, ke stažení aplikace pro zařízení ([S5.16](#S5.16)).
- **Ovládání:** zařízení: **Spojení…** ukáže **připojeno · šifrováno · domácí síť**.
- **Platí od:** výzkum 1.38.0, aplikace 3.33.0

<!-- zdroj: research:1.38.0 src/core/phone.ts privateIPv4, virtualInterface, remoteAllowed · src/core/devices.ts (HKDF-SHA256, HMAC, ChaCha20-Poly1305, devices.json 0600) · src/core/device-gateway.ts statusForDevice, GET /device/hello, 401 device.unpaired · app:3.33.0 src/device/device-crypto.ts · strings.ts device.connState · CHANGELOG 3.33.0, 1.38.0 -->

<a id="S5.18"></a>
## S5.18 Seznamy, pohledy, výřezy portrétů a značky Není chyba na zařízení

Zařízení dostane strom od výzkumu, a s ním i to, co dřív zůstávalo jen v aplikaci na počítači. Po otevření stromu
je na zařízení jako na počítači:

- seznamy osob v **Více → Seznamy** ([A11](A11-lists-of-people.md));
- uložené pohledy tabulky v nabídce **Pohled** ([A6.7.7](A6-views.md#A6.7.7));
- portrét vyříznutý z fotky: **Celá fotka** ukáže originál a **Upravit výřez** výřez změní
  ([A12.3](A12-portrait-and-couple-photo.md#A12.3));
- značky **Není chyba** u osob i u domů: označené nálezy Kontrola stromu nehlásí ([A5.7](A5-tree-check.md#A5.7)).

Co se na zařízení změní (nový seznam, upravený výřez, smazaný pohled), jde s odesláním do výzkumu a počítač to má
po načtení další verze z výzkumu.

- **Hlídá kód:**
  - zařízení i počítač slučují seznamy, pohledy a výřezy po jednom: vyhraje novější změna, smazání platí i na
    druhé straně ([S2.2.4](S2-edits-from-the-app.md#S2.2.4));
  - verze stromu, která tyto záznamy nenese (ze staršího výzkumu nebo pro starší aplikaci), na zařízení ani na
    počítači nic nesmaže; zařízení si nechá, co mělo. Neodeslaná změna na zařízení vydrží i načtení další verze;
  - výřezy vrací výzkum až po prvním poslání stromu z aplikace, které výřezy neslo;
  - značky **Není chyba** nejdou v souboru stromu: zařízení je bere od výzkumu zvlášť, jako počítač.
- **Hranice:** jen s výzkumem, který tyto záznamy ukládá, a s aplikací, které je výzkum vrací. Jinak má zařízení
  seznamy, pohledy a výřezy jen ty, které samo vytvořilo.
- **Aplikace novější než 3.41.0 (výzkum novější než 1.46.0):** totéž platí pro seznamy domů a materiálů
  ([A11.13](A11-lists-of-people.md#A11.13)).
- **Platí od:** aplikace 3.37.0, výzkum 1.42.0

<!-- zdroj: app:0a1c0a22, c34a8e7a, 4017e647, e4562735 src/ged-lists.ts mergeAppItems (_UPD, _DEL, chybějící nic nesmaže, bez značky hlavičky dnešní keep*), src/research-link.ts carryOverMedia (_STROM_CROPS Y), APP_RECORDS_FEATURE · src/quality-dismiss.ts quality.house · e2e/app-records-real-bridge.spec.ts (zařízení 390×844: Whole photo, Crop, More → Lists of people, Table → pohled, Kontrola stromu bez nálezu, změna ze zařízení na počítač, starší tree.ged nic nesmaže) · strings.ts personPage.wholePhoto, labels.photoRecrop · research:9e415881 src/core/apprecords.ts, src/core/stromapp.ts appReadsAppRecords, 1d553cdc (_STROM_CROPS Y až po prvním odeslání) · CHANGELOG.cs.md 3.37.0 · dirigent:spec/168 K1.1, O1, O2 · prace/1207-app-168-u4 -->
