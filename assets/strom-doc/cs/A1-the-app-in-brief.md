<a id="A1"></a>
# A1 Aplikace v kostce

Jak aplikace Strom pracuje jako celek, na jedné stránce. Každý oddíl vede na kapitolu s přesnými pravidly. Popisuje
aplikaci Strom 3.21.2 a výzkum 1.25.2; změny z novější verze mají u sebe její číslo.

<a id="A1.1"></a>
## A1.1 Rodokmen v prohlížeči, data na zařízení

Aplikace Strom je rodokmen v prohlížeči (stromapp.info) nebo v jednom souboru HTML. Stromy se ukládají do úložiště
prohlížeče na tomto zařízení. Účet ani server s daty není.

- **Hranice:**
  - úložiště prohlížeče patří jednomu prohlížeči na jednom zařízení. Na jiné zařízení se strom přenese
    souborem (záloha JSON, GEDCOM, samostatný HTML, [A7](A7-book-pages-and-export.md));
  - šifrování heslem (**Šifrovat data**, **Odemknout data**, export **Zašifrovat heslem**, šifrovaný soubor) funguje
    jen na zabezpečené adrese: přes https, na `localhost` nebo `127.0.0.1` a v souboru otevřeném z disku. Na adrese
    `http://` v síti (např. aplikace na vlastním serveru v domácí síti) ho prohlížeč nedovolí. Dialog hesla to řekne
    hned po otevření: „Šifrování funguje jen přes https nebo na tomto počítači (localhost). Tato adresa není
    zabezpečená.“ Uložení stromu s fotkami šifrování nepotřebuje.
- **Platí od:** aplikace 1.0.0; 3.27.0: hláška o nezabezpečené adrese (dřív tam heslo hlásilo „Nesprávné heslo“)

<!-- zdroj: app:strings.ts about.description, embeddedMode.infoText1, embeddedMode.infoText2 · šifrování: app:src/crypto.ts isCryptoAvailable (isSecureContext, crypto.subtle), classifyCryptoError (jen OperationError = špatné heslo) · src/crypto-errors.ts cryptoFailureText, resetPasswordError (hláška při otevření dialogu), requireCrypto · src/ui/encryption-ui.ts, src/ui/import-export.ts · strings.ts encryption.enable, unlockData, encryptToggle, wrongPassword, insecureContext · commity 266d6a76, cceadca6 (SHA-256 obrázků bez crypto.subtle) · GitHub #13 · dirigent:prace/1110-app-github-11-13 (https, localhost/127.0.0.1, soubor z disku) -->

<a id="A1.2"></a>
## A1.2 Osoby, vztahy a rody

Strom tvoří osoby a vztahy mezi nimi: rodiče a děti, partneři a jejich svazky. Ze stromu skládá aplikace **rody**:
rod je linie po meči od nejstaršího známého nositele jména, s členy a s těmi, kdo se do rodu přivdali nebo
přiženili. Příjmení zná v ženském i mužském tvaru (Horák a Horáková, Jaworski a Jaworska).

- Podrobně: [A4](A4-surnames-and-families.md).

<a id="A1.3"></a>
## A1.3 Pohledy: okolí jedné osoby

Aplikace ukazuje vždy okolí jedné **ústřední osoby**, ne celý strom najednou. Pohledy **Rodina**, **Potomci**,
**Časová osa**, **Vějíř** a **Mapa** čtou totéž okolí různě. Pohled může zvýraznit jeden rod. Od aplikace 3.27.0
ukazuje pohled **Tabulka** celý strom po řádcích osob, svazků, událostí nebo pramenů, s dopočty, úplností a nálezy
kontroly.

- Podrobně: [A6](A6-views.md).

<a id="A1.4"></a>
## A1.4 Načtení a výstupy

Rodokmen z jiného programu se načte ze souboru GEDCOM. Aplikace řekne, co převzala a co přeskočila. Ven dává
zálohu, GEDCOM, knihu rodu, stránky rodu a stromu, stránku osoby, plakát a samostatný soubor HTML. Žijící osoby
přitom ve výchozím stavu chrání.

- Načtení: [A2](A2-loading-a-family-tree.md). Sloučení stromů: [A8](A8-merging-trees.md). Výstupy a ochrana
  žijících: [A7](A7-book-pages-and-export.md).

<a id="A1.5"></a>
## A1.5 Prameny, doložení a kontrola

K údajům se zapisují prameny, citace, výřezy zápisů a přílohy. Aplikace ukazuje, kde chybí doklady, a kontrola
stromu hledá chyby a nesrovnalosti v datech.

- Doložení: [A3](A3-evidence-in-the-app.md), stupně jistoty [R3.8](R3-verification-and-citation.md#R3.8).
  Kontrola stromu: [A5](A5-tree-check.md).

<a id="A1.6"></a>
## A1.6 Aplikace a výzkum

Aplikace funguje i bez výzkumu. S výzkumem Strom Research na stejném počítači ukazuje strom výzkumu, jeho práci
a to, co výzkum o osobách ví, a úpravy posílá zpět do výzkumu ([R1.6](R1-research-in-brief.md#R1.6)).

- Propojení: [S1](S1-connecting-app-and-research.md). Úpravy z aplikace: [S2](S2-edits-from-the-app.md).
  Co ví výzkum: [S3](S3-what-the-research-knows.md). Výzkum řízený z aplikace:
  [S4](S4-research-from-the-app.md). Telefon a další zařízení: [S5](S5-phone.md).

<a id="A1.7"></a>
## A1.7 Jak Strom funguje v aplikaci

Tato dokumentace je přibalená v aplikaci a čte se i bez internetu. Okno **Jak Strom funguje** má obsah částí A, R
a S, **Rejstřík pojmů** a hledání podle slova nebo čísla pravidla.

- **Hranice:**
  - otevření okna nic neposílá a nic nenačítá ze sítě;
  - číslo pravidla a Enter skočí přímo na pravidlo (`R4.3`); neznámé číslo ukáže obsah;
  - odkazy mezi pravidly mají **Zpět**; **Na webu** otevře stejné pravidlo na stromapp.info;
  - pravidlo novější než připojený výzkum to řekne („Výzkum připojený k tomuto stromu má verzi …, tohle platí od …“).
- **Ovládání:** aplikace: **Akce → Jak Strom funguje**, na telefonu **Další → Jak Strom funguje**, nebo **O aplikaci
  → Jak Strom funguje**. Kroužek **?** v záhlaví otevře nápovědu přímo u pravidla: v Přehledu výzkumu a malém panelu
  u oddílů **Fronta** ([R2.4](R2-lines-and-queue.md#R2.4)), **Čeká na vyřízení** ([R6.4](R6-awaiting-action.md#R6.4))
  a **Teď** ([R7](R7-when-the-agent-works.md), při pozastavení [R7.6](R7-when-the-agent-works.md#R7.6)), v okně **Místa** ([R4.5](R4-places.md#R4.5)), ve správci míst
  ([R4.4](R4-places.md#R4.4)), v panelu rozporů ([R5.3](R5-conflicts.md#R5.3)) a v **Co ví výzkum → Rozpory**
  ([R5.6](R5-conflicts.md#R5.6)). Ve výzkumu: `strom doc`
  ([R1.8](R1-research-in-brief.md#R1.8)).
- **Od aplikace 3.35.0:** konec obsahu okna má za **Instalace a příkazy výzkumu** odkaz **Základy bádání – průvodce
  rodopisem na webu ↗** a prázdný strom pod ukázkami odkaz **Základy bádání: jak začít s rodopisem ↗**. Oba otevřou
  v novém okně průvodce rodopisem pro začátečníky na stromapp.info v jazyce aplikace (`/cs/learn/`, `/de/learn/`,
  `/pl/learn/`, jinak anglický `/learn/`); na rozdíl od tohoto okna potřebují internet.
- **Aplikace novější než 3.41.0:** s připojeným výzkumem jde otázku předat jeho agentovi: **Zeptat se agenta na
  Strom** pod **Rejstříkem pojmů**, nebo „Zeptat se agenta na „…““, když hledání nic nenajde. Otevře se terminál
  výzkumu s agentem (agent, který je jen desktopová aplikace, se otevře v ní). U odkazu stojí, co se předává.
  - Agent jen radí, data stromu nemění. Čerpá předplatné nebo kredit.
  - Jen s výzkumem 1.40.0 a novějším, který má agenta.
- **Platí od:** aplikace 3.24.0

<!-- zdroj: app:src/help/help-data.ts, src/help/topics.ts HELP_TOPICS · src/ui/help-mark.ts · strings.ts help.title, index, search, searchPh, web, back, unknown, verRes, topics · vendor/strom-doc/PIN · prace/1105-app-napoveda-impl (§1–§11, e2e help.spec: otevření okna bez síťového požadavku) · 3.35.0: app:6b1067e5 src/about-links.ts learnGuideUrl (cs, de, pl pod předponou, jinak /learn/), src/ui/help-ui.ts help-learn za help.install, index.html empty-state-learn, src/ui/misc.ts · strings.ts help.learn, emptyState.learn · CHANGELOG.cs.md 3.35.0 · dirigent:spec/101 U6 · app:abfaf2ea src/ui/help-ask-ui.ts -->
