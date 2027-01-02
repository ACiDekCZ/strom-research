<a id="S6"></a>
# S6 Strom z jiného programu

Rodokmen z jiného programu (MyHeritage, Gramps, FamilySearch, programy pro Windows a další) přijde do aplikace
i do výzkumu jako soubor GEDCOM. Kapitola vede celou cestou: co se načte a co se ztratí, jak je vidět, odkud údaj je,
proč jsou údaje z rodokmenu jen vodítka, jak se k údaji z rodokmenu vrátit, co nabídne karta **Co teď**, jak se vrátit
v čase, jak strom poslat zpět, co udělá rodokmen načtený znovu a jak údaje z rodokmenu zůstanou ○○ i po odeslání
do výzkumu ([S6.10](#S6.10)). Popisuje aplikaci Strom 3.26.0 a výzkum 1.30.0, s doplňky novějších verzí.
Podrobnosti čtení souboru jsou v [A2](A2-loading-a-family-tree.md), export v [A7](A7-book-pages-and-export.md),
slučování v [A8](A8-merging-trees.md) a převzetí rodokmenu výzkumem v [R11.3](R11-material-from-the-user.md#R11.3).

Soubor, který napsal sám Strom (hlavička `1 SOUR STROM`), ani soubor JSON aplikace není rodokmen z jiného programu:
nemá značku původu, kartu **Co teď** ani ochranu údajů z rodokmenu. Výzkum, který takový soubor převezme, má jeho
hodnoty za rodokmen uživatele ([S6.3](#S6.3)).

<!-- zdroj: dirigent:spec/066-import-ged-a-ai/spec.md (rozhodnutí: GED s 1 SOUR STROM není import) · app:1c9b2392 src/ui/import-next-ui.ts, src/reliability.ts · research:v1.30.0 CHANGELOG.cs.md 1.30.0 -->

<a id="S6.1"></a>
## S6.1 Co se z rodokmenu načte a co se ztratí

Aplikace převezme osoby, rodiny, prameny, poznámky, události a média, které zná, a navíc ID, která program dal lidem
a rodinám. Co nepřevezme, spočítá a ukáže v souhrnu importu; nic se tiše neztratí.

| Program nebo soubor | Co se načte | Co se nepřenese nebo jen spočítá |
|---|---|---|
| MyHeritage | osoby a rodiny s ID programu (`_UID`, `RIN`) a původním označením záznamu (`@I12@`); fotky ze samostatných záznamů médií (`0 @O1@ OBJE`) přes odkazy na ně; vlastní značky programu (`_XXX`) přímo u osoby, rodiny a pramene se uchovají pro export zpět | výřezy fotek (`_POSITION`, `_CUTOUT`) jsou evidenční a nepočítají se; hlubší vlastní značky se spočítají; fotka rodiny přes samostatný záznam médií se jen spočítá |
| FamilySearch | osoby s ID FamilySearch (`_FSFTID`, nebo `EXID` s adresou familysearch.org) | jako výše |
| Gramps | osoby s původním označením záznamu (`@I0001@`) a `RIN`, když je soubor má | ID, podle kterého by šla osoba poznat jistě, Gramps nedává (`_UID` chybí): znovu načtený soubor se páruje hlavně podle jmen a dat ([S6.7](#S6.7)) |
| programy pro Windows | text v kódování Windows-1250 (střední Evropa) i Windows-1252 (západní Evropa) se správnými písmeny; u odhadnutého nebo jednobajtového kódování a textu s diakritikou řádek **Kódování textu** s ukázkou jmen a volbou jiného kódování ([A2.2](A2-loading-a-family-tree.md#A2.2)) | – |
| GEDCOM 7 | `UID`, `EXID` jako ID osoby | balík GEDZIP se nenačte |

- **Hlídá kód:**
  - ID osoby a rodiny (`_UID`, `UID`, `RIN`, `EXID`, `_FSFTID`, `AFN`) a původní označení záznamu se uchovají a vrátí
    se v exportu ([S6.6](#S6.6)) i do výzkumu;
  - souhrn importu má řádek „Uchováno pro export „Zpět do {program}“: N značek (…)“, když soubor má vlastní značky
    programu.
- **Hranice:** fotky, které soubor jen odkazuje cestou nebo adresou, v souboru nejsou: souhrn nabídne
  **Napojit soubory médií…** ([A2.1.1](A2-loading-a-family-tree.md#A2.1.1)).
- **Ovládání:** **Import → Import GEDCOM**; souhrn importu (okno **Konverze GEDCOM**).
- **Platí od:** aplikace 3.26.0 (ID, záznamy médií, vlastní značky, kódování Windows-1250), výzkum 1.30.0
- **Od aplikace 3.30.0:** fotka rodiny se nejen spočítá: první obrázek rodiny obsažený v souboru je ve stromu fotka
  svazku a fotka rodiny odkázaná cestou se nabídne k napojení mezi svazky
  ([A12.7](A12-portrait-and-couple-photo.md#A12.7)).
- **Od aplikace 3.38.0:**
  - další jména osoby se načtou jako jiné tvary jména s druhem ([A4.7.1](A4-surnames-and-families.md#A4.7.1)):
    `NAME` se značkou Stromu `_STROM_NAME_KIND` (`nickname`, `house`, `latin`) dostane ten druh, `NAME` s `TYPE
    nickname` jiného programu je přezdívka, ostatní tvary jsou **Jiný zápis**;
  - `NICK` (pod kterýmkoli `NAME` i přímo u osoby) se čte jako seznam přezdívek oddělený čárkou: „Pepa, Pepík“ jsou
    dvě přezdívky. `NICK`, který jen vypisuje přezdívky zapsané i jako `NAME`, ani `NICK`, který je celý jedním
    takovým tvarem (přezdívka s čárkou), se nedělí. Přezdívka zapsaná v `NICK` i jako `NAME` je jeden tvar,
    přezdívka;
  - datum s otazníkem („1850?“) import GEDCOM dál jako datum nečte: zůstane zapsaný text v poznámce „Datum
    v záznamu: 1850?“ ([A2.4.1](A2-loading-a-family-tree.md#A2.4.1)). Jen pole data v aplikaci čte „1850?“ jako
    „kolem 1850“.
- **Od aplikace 3.44.0 (výzkum 1.49.0):** z citací jiného programu se převezmou i poznámky a snímky:
  - v aplikaci je poznámka u citace na konci poznámky pramene a snímek se nabídne k napojení
    ([A2.1.1](A2-loading-a-family-tree.md#A2.1.1)). Tentýž pramen citovaný s jinou poznámkou, přepisem nebo snímkem je
    samostatný pramen;
  - přepisy u citací aplikace jen spočítá a vrátí je v exportu **Zpět do {program}**; do výzkumu se z ní nedostanou;
  - výzkum, který rodokmen převezme sám, bere poznámky, přepisy i snímky ([R11.3](R11-material-from-the-user.md#R11.3)).

<!-- zdroj 3.44.0: app:fc9a1655 docs/GEDCOM-IMPORT.md, src/ged-parser.ts · research:3dcfabf6 · app:docs/ZADANI_VYZKUM_214-ged-citace.md · dirigent:spec/214 -->

<!-- zdroj 3.38.0: app:b199ef10, 7acdf0a5 src/ged-parser.ts (KNOWN_INDI_TAGS NICK, 1 NICK a 2 NICK → indi.nicks, TYPE nickname|nick → variantNameKinds, NAME_KIND_TAG → nameKindFromGedcom, convertToStromSteps: setNameForms, přezdívka z NICK i NAME jeden tvar), src/gedcom-names.ts NAME_KIND_TAG, nameKindFromGedcom, src/name-forms.ts nicknamesOfNick · app:edc722e4 src/dates.ts questionMarkDate (jen normalizeDateInput), src/__tests__/dates-written-forms.test.ts (parseGedcomDate('1850?') '' , gedcomDatePhrase '1850?') · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1211-app-178-p3, 1211-app-178-p3-opravy, 1210-app-178-p2 -->
<!-- zdroj: app:1c9b2392 src/ged-parser.ts (původní ID, OBJE přes odkazy, _XXX úrovně 1, výřezy MyHeritage evidenční), docs/GEDCOM-IMPORT.md (kódování) · strings.ts gedcom.keptTags, encodingLabel, encodingSample, attachMedia · dirigent:prace/1108-app-066-u8/karta.md Výsledek (f9735c6a, d2551dbc, 281e19e1; FAM se podle ID nepárují; fotka rodiny přes OBJE jen spočítaná) · prace/1108-app-066-u1u2 · research:v1.30.0 src/core/import.ts candidates, notTaken · 3.30.0: app:68c232ad ged-parser.ts první obrázek rodiny → Partnership.photo, ExternalMediaRef.partnershipId -->

<a id="S6.2"></a>
## S6.2 Značky spolehlivosti: odkud údaj je

U každého údaje osoby je značka, jak spolehlivý je: kdo ho potvrdil nebo doložil, nebo že přišel z rodokmenu jiného
programu a nikdo ho zatím neověřil. Stupně se liší tečkami, fajfkou a rámečkem, nikdy jen barvou.

| Značka | Význam (popisek po najetí) |
|---|---|
| **Potvrzeno** (✓) | **Potvrdil člověk**: údaj potvrdil, zapsal nebo vrátil člověk, nebo přijal návrh výzkumu |
| **Doloženo** (plné tečky) | údaj je doložený ([R3.1](R3-verification-and-citation.md#R3.1)); dvě plné tečky jen u dvou čtenářů záznamu shodně ([S7.1](S7-reliability-and-verification.md#S7.1)) |
| **Z rodokmenu** (prázdné tečky) | „Z rodokmenu (neověřeno): převzato z rodokmenu {program}, soubor {datum}“ |

Ostatní údaje ukazují stupeň jistoty výzkumu ([R3.1](R3-verification-and-citation.md#R3.1)). Všechny značky, značku
na kartičce ve stromu a ověření údajů podle originálů popisuje [S7](S7-reliability-and-verification.md).

- **Hlídá kód:**
  - značka **Z rodokmenu** platí, dokud má údaj hodnotu ze souboru. Úprava značku ukončí; u údaje se částečně
    změněného řekne, která část je z rodokmenu a kterou změnil člověk;
  - u stromu napojeného na výzkum ([S1](S1-connecting-app-and-research.md)) bere aplikace původ údaje z výzkumu;
    jinak ze záznamu o importu v aplikaci;
  - strom bez záznamu o importu (starší import, soubor Stromu) značku **Z rodokmenu** neukáže: nic se nehádá;
  - ve stromu výzkumu má údaj, který výzkum převzal z rodokmenu z aplikace Strom a nikdo ho od té doby nezměnil,
    značku podle stupně jistoty, bez stupně **Z rodokmenu**; ✓ nikdy ([S7.1](S7-reliability-and-verification.md#S7.1));
  - řádek u osoby říká, odkud údaje jsou: „Všechny údaje osoby jsou z {program} (soubor {datum}, načteno {datum}).“,
    nebo „Údaje se značkou z rodokmenu jsou z …“.
- **Hranice:** že údaj nemá pramen, aplikace u údaje zatím neukazuje: značka **Bez pramene** u údaje není
  ([S7.1](S7-reliability-and-verification.md#S7.1)).
- **Ovládání:** karta osoby (u údaje značka, **Co značky znamenají**); **Nastavení → Karta osoby → Spolehlivost
  u údajů v kartě osoby** (výchozí zapnuto) a **Na kartě ukázat → Doložení a spolehlivost** (výchozí zapnuto;
  kartička ukáže nejslabší z údajů jméno, narození, úmrtí, [S7.2](S7-reliability-and-verification.md#S7.2)).
- **Od aplikace 3.26.0:** dvě plné tečky u **Doloženo** dostane údaj, u kterého se při ověření výzkumem shodli dva
  čtenáři záznamu; kartička ve stromu má jednu značku místo dřívějších dvou voleb.
- **Od aplikace 3.31.0 s výzkumem 1.36.0:** jméno z rodokmenu už nezůstává **Z rodokmenu** napořád: výzkum mu dá
  stupeň podle zápisů, které ho dokládají, a jde ho ověřit i potvrdit podle skenu
  ([S7.10](S7-reliability-and-verification.md#S7.10), [R10.5.2](R10-people-and-hypotheses.md#R10.5.2)). Když už
  žádný údaj osoby není jen z rodokmenu, řádek u osoby říká „Údaje osoby přišly z {program} (soubor {datum}, načteno
  {datum}); žádný už není jen z rodokmenu.“
- **Od aplikace 3.33.0 s výzkumem 1.38.0:** údaj z rodokmenu zůstane **Z rodokmenu** i po odeslání do výzkumu
  a i po sloučení stromů; ✓ nedostane. Údaje, které starší aplikace poslala jako úpravy člověka, jde jedním
  rozhodnutím převést z ✓ na ○○ ([S6.10](#S6.10)).
- **Platí od:** aplikace 3.26.0, výzkum 1.30.0

<!-- zdroj: app:7b0471f8 src/reliability.ts (pořadí human, proven, probable, possible, import, lead, none; tečky, ✓ a rámeček, ne barva; feature origin; bez záznamu o importu žádné Z rodokmenu; readers z _STROM_CHECKED, noSource nekrmeno) · src/ui/fact-status.ts · src/ui/person-reliability-ui.ts · src/settings.ts display.reliabilityCard (ON) · src/ui/card-signals-ui.ts (signál status, výchozí zapnuto) · index.html settings-group-card · strings.ts reliability.settingCard, cardDensity.cardStatus, settings.groupCard · app:669c08f0 src/reliability.ts userTreeOrigin (_STROM_ORIGIN tree) -->

<a id="S6.3"></a>
## S6.3 Údaje z rodokmenu jsou vodítka: agent navrhuje, člověk rozhoduje

Rodokmen jiného programu jsou závěry někoho jiného. Výzkum jeho údaje bere jako vodítka: změní je jen podle záznamu,
který cituje, jinak změnu jen navrhne. Co zapsal nebo změnil člověk, v aplikaci Strom nebo ve výzkumu, agent nikdy
nezmění: jen navrhne.

- **Hlídá kód:**
  - každý údaj ve výzkumu má původ: z rodokmenu, od člověka, nebo z výzkumu;
  - hodnota z rodokmenu z aplikace Strom (soubor nebo strom aplikace, který výzkum převzal), kterou nikdo od převzetí
    nezměnil, je z rodokmenu uživatele: agent ji nezmění, jen navrhne, jako údaj člověka, ale za potvrzenou člověkem
    neplatí. Úprava, vrácení, přijatý návrh a úprava poslaná z aplikace jsou údaj člověka;
  - údaj z rodokmenu agent změní jen s citovaným záznamem; bez něj, a vždy když o hypotézách rozhoduje člověk
    ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)), vznikne návrh jako rozpor k rozhodnutí člověka;
  - údaj člověka agent nezmění nikdy, ani souborem načteným přes `strom sync`; vždy jen návrh;
  - návrh, jehož navržená hodnota už platí, se uzavře sám. Návrh, jehož hodnota se od vzniku změnila, je zastaralý:
    přijmout nejde, jen uzavřít s ponechanou hodnotou;
  - hodnota z rodokmenu zůstane uložená vedle změněné ([S6.3.1](#S6.3.1)).
- **Výsledek v aplikaci:** u údaje se návrhem řádek **Výzkum navrhuje změnit údaj z rodokmenu** (nebo **Výzkum
  navrhuje změnit údaj zapsaný člověkem**) a **Rozpor ›**. V rozporu stojí proti sobě **Dnes · z rodokmenu** (nebo
  **Dnes · zapsal člověk**) a **Návrh výzkumu**; volby **Ponechat z rodokmenu** a **Přijmout návrh**. Po přijetí je
  údaj potvrzený člověkem a u údaje zůstane **Původně z rodokmenu: …** s **Vrátit**.
- **Proč:** rodokmen dává směr hledání, ne doklad. Co člověk zapsal, je jeho rozhodnutí; agent ho může jen podložit
  návrhem.
- **Ovládání:** aplikace: **Rozpor ›** u údaje. Terminál: `strom conflict list`, `strom conflict show X…` (návrh
  agenta a odkud je dnešní hodnota), `strom conflict resolve X… --take research|user`.
- **Platí od:** výzkum 1.30.0, aplikace 3.26.0

<!-- zdroj: research:v1.30.0 CHANGELOG.cs.md 1.30.0 (údaje z převzatého rodokmenu jsou chráněné) · dirigent:prace/1108-vyzkum-066-u3/karta.md, u3-nalezy, u3-nalezy2 Výsledek (původ import/user/research; --cite/--locator; conflict proposal; event edit/retract, person edit, name primary, place rewrite, source edit --transcript, sync; conflict.stale) · strom help conflict resolve (--take user|research) · app:1c9b2392 strings.ts origin.proposeImport, proposeUser, conflictOpen, sideImport, sideUser, sideProposal, keepImport, accept, acceptNote · research:94d75934 src/core/model.ts ValueOrigin.tree, src/core/origin.ts (user i tree: agent jen navrhuje), src/core/import.ts importGedcom/importStromJson (soubor aplikace → user + tree) -->

<a id="S6.3.1"></a>
### S6.3.1 Původně z rodokmenu a Vrátit

Údaj z rodokmenu, který výzkum nebo člověk změnil, si drží původní hodnotu. Aplikace ji ukáže u údaje jako
**Původně z rodokmenu:** s tím, podle čeho se změnil, a s tlačítkem **Vrátit**.

- **Hlídá kód:**
  - **Vrátit** zapíše hodnotu z rodokmenu znovu (s citací rodokmenu). Vrácený údaj je pak údaj člověka a výzkum ho
    už sám nezmění; záznam, podle kterého se měnil, zůstane u pramene;
  - vrátit smí jen člověk: v aplikaci, nebo u svého terminálu. Agentovi `strom` vrácení odmítne;
  - vrátit jde datum, místo nebo hodnotu události (každou část zvlášť) a jméno nebo pohlaví osoby.
- **Hranice:**
  - **Vrátit** jde jen na počítači, kde běží výzkum (**Vrátit jde, když na tomto počítači běží výzkum.**); na
    telefonu ne;
  - řádek **Původně z rodokmenu** a **Vrátit** má jen strom napojený na výzkum; společné údaje páru (sňatek, rozvod)
    ho nemají.
- **Ovládání:** aplikace: karta osoby → u údaje **Vrátit** → **Vrátit údaj z rodokmenu?**. Terminál:
  `strom event revert E… [--part date|place|value]`, `strom person revert P… --name N [--part given|surname]`,
  `strom person revert P… --sex`.
- **Platí od:** výzkum 1.30.0, aplikace 3.26.0

<!-- zdroj: research:v1.30.0 strom help event revert, person revert („Only the user: in the Strom app or at their own terminal“) · most /facts/revert · app:1c9b2392 strings.ts origin.was, by, accepted, revert, confirmTitle, confirmNote, noBridge, phone · src/ui (Původně/Vrátit jen s feature origin; vztahy páru bez řádku) -->

<a id="S6.4"></a>
## S6.4 Karta Co teď

Po načtení rodokmenu z jiného programu ukáže aplikace kartu **Co teď**: odkud strom je a co s ním jde udělat dál.
Ukáže se jednou po každém importu, ať se strom založil nový, vložil, nebo sloučil.

- **Obsah:**
  - původ: „Strom z {program} (soubor {datum}) · N osob“ (u vložení a sloučení do kterého stromu a kolik osob);
  - řádek kontroly dat: „Našla N věcí k prohlédnutí. Nic se samo neopravuje.“ a **Prohlédnout**
    ([A5](A5-tree-check.md)), nebo „Kontrola stromu nenašla v importu nic k ověření.“;
  - když soubor obsahuje víc rodin, které nic nespojuje: **Oddělit nespojené části…**;
  - výzkum: bez výzkumu na tomto počítači **Výzkum předků s tímto stromem** a **Výzkum předků**; s výzkumem **Začít
    výzkum s tímto stromem**; strom napojený na výzkum **Výzkum s tímto stromem** (místa bez polohy a osoby s údaji
    z rodokmenu), **Dohledat místa** a, když výzkum umí hromadné ověření, **Ověřit údaje v pramenech** (otevře
    **Ověřit údaje ve stromu**, [S7.5](S7-reliability-and-verification.md#S7.5));
  - věta „Údaje z rodokmenu bere výzkum jako vodítka: bez dokladu z pramene je nepřepíše a změněné jde vrátit.“;
  - odkazy **Zpět do {program}: export s prameny…** ([S6.6](#S6.6)) a nápověda **Strom z jiného programu**.
- **Hranice:** karta je jen u souboru jiného programu. Nahrazuje dřívější otázky po importu (kontrola, oddělení
  rodin).
- **Platí od:** aplikace 3.26.0
- **Od aplikace 3.32.0:** karta se ukáže po importu do nového stromu a po **Vložit do stromu**. Po sloučení souboru
  do stávajícího stromu se neukáže: kontrola dat je v posledním kroku průvodce (**Zkontrolovat strom**,
  [A8.11](A8-merging-trees.md#A8.11)).

<!-- zdroj: app:7b0471f8 src/ui/import-next-ui.ts (IMPORT_NEXT_HELP_TOPIC = 'A2', nextCardClosed, :302 verify → showVerifyBulkDialog) · src/import-next.ts IMPORT_NEXT_VERIFY_FEATURES ['verify.bulk'] · strings.ts importNext.* · dirigent:prace/1108-app-066-u5 · 3.32.0: app:debf50cc src/merge/ui.ts finishDone (afterImport jen u w.newTree s importId), step6Env noNextCard · strings.ts mergeWizard.noNextCard -->

<a id="S6.5"></a>
## S6.5 Zálohy a návrat v čase

Před každým importem do stromu a před sloučením si aplikace uloží zálohu stromu. Ke stavu před importem se tak jde
vrátit.

- **Hlídá kód:**
  - automatické zálohy stromu vznikají denně a před importem nebo sloučením; **Vložit do stromu** si zálohu
    vezme také;
  - zálohy žijí v tomto prohlížeči, ne v souboru se stromem: zmizí s vymazáním dat prohlížeče a na jiném počítači
    nejsou. Trvalou kopii dá export stromu do souboru;
  - strom má nejvýš 20 záloh a vyhrazené místo; co se nevejde, se maže, tři nejnovější zůstávají vždy. Aplikace novější
    než 3.41.0 maže nejdřív nejstarší automatické zálohy (i před importem a sloučením), pak zálohy zavřeného nebo jiného
    okna a ručně vytvořené až poslední; do 3.41.0 šly od nejstarší bez ohledu na druh;
  - automatické ubývají bez hlášky: kolik jich ustoupilo a kdy naposledy, stojí v okně **Historie záloh** pod počtem
    záloh. Smazání ručně vytvořené zálohy nebo zálohy okna aplikace ohlásí s jejím datem. Když je téměř plné celé
    úložiště prohlížeče, zůstanou jen tři nejnovější a aplikace to řekne jednou; nejdřív ale ustoupí obrazy načtené
    z výzkumu ([A3.8](A3-evidence-in-the-app.md#A3.8)).
- **Ovládání:** aplikace: nabídka stromu → **Zálohy** → okno **Historie záloh**: **Vytvořit zálohu teď**,
  **Obnovit**, **Stáhnout**; přepínač **Automatické zálohy tohoto stromu**.
- **Platí od:** aplikace 3.26.0 (záloha před **Vložit do stromu**)
- **Od aplikace 3.27.0:** záloha **Před úpravou dat pro novou verzi** vznikne, než aplikace při otevření upraví strom
  uložený starší verzí; dnes jen kvůli sloučení pramenů, které se lišily jen spolehlivostí
  ([A2.6.1](A2-loading-a-family-tree.md#A2.6.1)).
- **Od aplikace 3.32.0:**
  - zálohy **Před importem** a **Před sloučením** vznikají vždy, i s vypnutým přepínačem **Automatické zálohy tohoto
    stromu** („Denně; před importem a sloučením vždy.“); zálohu **Před sloučením** si vezme každé sloučení do
    stromu, ze kteréhokoli vstupu;
  - záloha **Před sloučením** zůstane, dokud jde sloučení vrátit: rotace záloh ji nesmaže. Když by kvůli ní
    musela odejít jiná, průvodce se zeptá ([A8.10](A8-merging-trees.md#A8.10));
  - bez zálohy se sloučení nezapíše;
  - vrácení sloučení si vezme vlastní zálohu **Před vrácením sloučení**, také vždy; rotace ji nesmaže, dokud jde
    sloučení provést znovu;
  - odpojení kopie od sdíleného výzkumu si vezme zálohu **Před úpravou dat pro novou verzi**
    ([S1.10.2](S1-connecting-app-and-research.md#S1.10.2));
  - jedno sloučení jde vzít zpět i bez obnovení celé zálohy: **Vrátit sloučení…**
    ([A8.12](A8-merging-trees.md#A8.12)). Záloha vrátí celý strom, i se vším, co se od sloučení stalo.
- **Od aplikace 3.33.0:** zálohy jsou výstup pro sebe: plná data všech osob. Okno **Historie záloh** stromu
  s žijícími to řekne: „Obsahuje všechny údaje žijících osob – pro vlastní zálohu nebo přenos, ne ke sdílení.“
  ([S11.5](S11-protecting-living-people.md#S11.5)).
- **Od aplikace 3.37.0:** velký strom (nad 20 000 osob nebo 40 MB) se v prohlížeči ukládá po částech; pod 15 000
  osob a 30 MB zase vcelku. Než ho aplikace poprvé rozdělí, uloží zálohu **Před úpravou dat pro novou verzi**; když
  zálohu uložit nejde, strom zůstane uložený vcelku. Strom uložený po částech starší verze aplikace nepřepíše
  ([S1.6](S1-connecting-app-and-research.md#S1.6)).
  **Správa stromů** › ⋯ › **Uložit jako jeden záznam…** („Pro starší verzi aplikace v tomto zařízení“), jen u stromu
  uloženého po částech, ho uloží zase vcelku, aby ho otevřela i starší verze v tomto zařízení. Potvrzení řekne
  velikost; nejdřív se uloží záloha a bez ní se nic nezapíše („… Zůstává po částech.“). Další změna v této verzi strom
  uloží zase po částech.
- **Aplikace novější než 3.41.0 – Stavy uložené pro doplnění od příbuzných:** kopie stromu z chvíle dárku nebo sdílení
  jsou v okně **Historie záloh** ve vlastní rozbalovací části, když strom nějakou má. U každé stojí, zda je z dárku,
  ze sdílení, nebo ze stromu přijatého od příbuzného, komu patří, datum a velikost.
  - Koš u řádku smaže jednu. **Smazat všechny z dárků (N)** je tam, když jsou z dárků aspoň dvě.
  - U kopií ze starší verze není známo, zda jde o dárek, nebo sdílení; mažou se jen po jedné.
  - Smazání nejde vrátit. Strom i vytvořené soubory zůstanou. Odpověď příbuzného půjde dál otevřít a sloučit, ale ne
    porovnat s tím, co dostal ([A8.5.2](A8-merging-trees.md#A8.5.2)); do smazaného sdílení už nepůjde poslat jen
    změny, pouze celý strom.

<!-- zdroj: app:eb3a44b6 src/snapshots.ts (MAX_SNAPSHOTS_PER_TREE 20, MIN_SNAPSHOTS_KEPT 3, backupRank, planRetention, enforceRetention), src/backup-trims.ts · strings.ts snapshots.trimmedNote, trimmedOwn, trimmedWhyFull -->
<!-- zdroj: app:79039ce6 src/ui/snapshots-ui.ts (deleteKeptBaselines: gifts aspoň dva, legacy po jednom, deleteChanges), src/snapshots.ts · strings.ts snapshots.baselines -->
<!-- zdroj 3.37.0: app:d238a71b src/tree-manager.ts (joinParts: záloha, jinak nic), strings.ts treeManager.joinParts, joinPartsHint, joinPartsTitle, joinPartsMessage, joinPartsFailed · dirigent:spec/160 U3a, 337 -->
<!-- zdroj 3.37.0: app:6c3399f0, 7a9dece3 src/tree-parts.ts (persons 20 000, bytes 40 MB, zpět pod 15 000 a 30 MB, partSize 2000), src/tree-manager.ts backupBeforeParts (createSnapshot 'pre-migration'; selže → jeden záznam), PARTS_DATA_VERSION 29 · strings.ts snapshots pre-migration · dirigent:spec/160 U3a -->
<!-- zdroj: app:1c9b2392 src/snapshots.ts SnapshotReason pre-import, pre-merge · src/ui/import-export.ts:818, :940 snapshotNow('pre-import') · src/data.ts:892 · src/ui/merge-ui.ts:769 · src/ui/tree-actions.ts:196 · strings.ts snapshots.menu, title, autoLabel, autoHint, inBrowser, budgetNote, createNow, restore, download · 3.27.0: app:5721b016 src/snapshots.ts SnapshotReason pre-migration, src/tree-manager.ts joinQualityOnlySourcesOf, strings.ts pre-migration · 3.32.0: app:debf50cc src/data.ts:2047 backupBeforeMerge (bez ohledu na automatické zálohy, keepFor), snapshotNow pre-import/pre-merge vždy · src/snapshots.ts planRetention (keepFor se nesmaže), retention · src/merge/write.ts:231 · strings.ts snapshots.autoHint, mergeWizard.backupLine, retentionAsk, backupFailed, vsBackup · spec 134 K0.4 · app:e2a6d712 pre-merge-undo „Před odvoláním sloučení“ (134 N5) · e4e3eeea pre-migration před odpojením kopie · 3.33.0: app:11d35186 index.html:40323 snapshots-self, src/ui/snapshots-ui.ts:76 (jen se žijícími), strings.ts privacy.selfOnly -->

<a id="S6.6"></a>
## S6.6 Export zpět do programu, nebo ke sdílení

Export GEDCOM se nejdřív ptá, **K čemu soubor je**: **Zpět do {program}** (nebo **Zpět do jiného programu**), nebo
**Ke sdílení s ostatními**. Podle toho chrání žijící osoby a vrací ID programu.

- **Zpět do {program}:** „Celý strom i s prameny a citacemi, pro vlastní rodopisný program.“ Plná data všech osob,
  i žijících; prameny a citace. Osoby a rodiny z rodokmenu toho programu dostanou zpět své původní označení záznamu,
  kde je to bezpečné, a řádky svých ID (`_UID`, `RIN`, `EXID` …); označení, které použít nejde, jde jako `REFN`
  s `TYPE {program} xref`. Vlastní značky programu (`_XXX`) z importů téhož programu se vrátí.
- **Ke sdílení s ostatními:** „Chrání žijící osoby, obsah jde upravit.“ (výchozí ochrana z Nastavení,
  [S11.3](S11-protecting-living-people.md#S11.3)). Zemřelým prameny zůstanou; u žijících osob se citace vynechají a okno
  to řekne („U N žijících osob se vynechá K citací. Zemřelým prameny zůstanou.“).
- **Hlídá kód:**
  - export GEDCOM drží prameny a citace zemřelých v každé volbě ([S11.2](S11-protecting-living-people.md#S11.2));
  - fotky a přílohy soubor nemá: cizí programy je ze souboru nečtou;
  - u **Zpět do {program}** počítá řádek souhrnu **Prameny a citace (N pramenů, M citací)** záznamy pramenů, které
    soubor zapíše. Prameny, které import udělal z jednoho záznamu pramene pro každou citovanou stranu
    ([A2.6](A2-loading-a-family-tree.md#A2.6)), jdou zpět jako ten jeden záznam: dvě matriky citované u 81 údajů dají
    „2 prameny, 81 citací“. Ve stromu zůstává pramen pro každou citovanou stranu;
  - **Označit údaje z výzkumu poznámkou** (výchozí zapnuto, jen když strom má údaje z výzkumu): údaj, který doplnil
    nebo opravil výzkum, dostane poznámku „Odvodil výzkum Strom (podle: …)“;
  - jinak se ID programu zapíší pod vlastní značky Stromu (`_STROM_IMPORT`), ať se při dalším načtení do Stromu
    vrátí.
- **Ovládání:** **Export → Export GEDCOM → K čemu soubor je**; z karty **Co teď** odkaz **Zpět do {program}: export
  s prameny…** (otevře export s volbou zpět).
- **Platí od:** aplikace 3.26.0
- **Od aplikace 3.27.0:** fotka rodiny ze souboru jiného programu se ve **Zpět do {program}** vrátí u rodiny tak, jak
  ji soubor zapsal; odkaz na záznam média jde zpět jako fotka zapsaná přímo u rodiny
  ([A2.2](A2-loading-a-family-tree.md#A2.2)).
- **Od aplikace 3.30.0:** obrázek rodiny, který se při importu stal fotkou svazku, a fotka rodiny napojená ze
  souboru se ve **Zpět do {program}** nevracejí: ten export fotky nemá. Ostatní obrázky rodiny se vrátí jako
  v 3.27.0. **Ke sdílení s ostatními** zapíše fotku svazku u rodiny jako `OBJE`, když obsah exportu fotky má
  ([A12.7](A12-portrait-and-couple-photo.md#A12.7)).
- **Od aplikace 3.33.0:**
  - **Ke sdílení s ostatními** je výstup ven: blok **Ochrana žijících osob** začne výchozím režimem z Nastavení
    a chráněný soubor nese v hlavičce značku `_STROM_PRIVACY` ([S11.4](S11-protecting-living-people.md#S11.4),
    [S11.6](S11-protecting-living-people.md#S11.6)). Prameny zemřelých drží i JSON, HTML a CSV;
  - **Zpět do {program}** je výstup pro sebe: blok ochrany nemá, plná data zůstávají a okno to řekne větou
    „Obsahuje všechny údaje žijících osob – pro vlastní zálohu nebo přenos, ne ke sdílení. Soubor obsahuje údaje
    N žijících osob. Patří jen do vlastního programu.“ ([S11.5](S11-protecting-living-people.md#S11.5)).
- **Od aplikace 3.37.0:** **Ke sdílení s ostatními** s režimem **Plná data** a celým stromem nese i záznamy, které
  má jen aplikace: seznamy osob, uložené pohledy tabulky, výřez portrétu z celé fotky a značky **Není chyba**
  ([S2.2.4](S2-edits-from-the-app.md#S2.2.4)). Takový soubor načtený zpět do Stromu je vrátí. Nenese je **Zpět do
  {program}**, soubor s chráněnými žijícími osobami, export jen části stromu nebo seznamu ani Dárek
  ([A9.9.3](A9-using-the-app.md#A9.9.3)); cizí programy tyto značky Stromu nečtou.
- **Od aplikace 3.38.0:** jiné tvary jména ([A4.7.1](A4-surnames-and-families.md#A4.7.1)) jdou do GEDCOM
  s druhem:
  - každý tvar je další `1 NAME` s `2 TYPE aka`; přezdívka, jméno po chalupě a latinský tvar navíc s
    `2 _STROM_NAME_KIND nickname`, `house` nebo `latin`, jiný zápis bez značky;
  - všechny přezdívky stojí ještě v jednom `2 NICK` pod hlavním jménem, oddělené čárkou („Pepa, Pepík“);
  - přezdívka a jméno po chalupě jdou, jak jsou zapsané. U latinského tvaru a jiného zápisu se příjmení dá mezi
    lomítka, když tvar končí příjmením osoby (rodným nebo po sňatku), nebo když začíná křestním jménem osoby:
    „Joannes Horák“ → `Joannes /Horák/`, „Jan Horak“ (tvar nepřevzatý při sloučení) → `Jan /Horak/`. Tvar, který
    lomítko už má nebo nic z toho nesplní, jde beze změny;
  - výzkum tvary drží, druh ne. Když strom přijde z výzkumu zpět, tvar bez druhu dostane druh, který měl
    v aplikaci (tatáž osoba podle čísla výzkumu, týž tvar). Druh, který dá tvaru výzkum, platí; tvar, který výzkum
    odebral, odejde.

<!-- zdroj 3.38.0: app:b199ef10, 7acdf0a5 src/ged-exporter.ts (nameFormsOf: 2 NICK nicks.join(', ') pod hlavním NAME; každý tvar 1 NAME + 2 TYPE aka + 2 _STROM_NAME_KIND mimo other; houseName a nickname asWritten, jinak gedcomFormName: příjmení osoby (lastName, marriedSurname) na konci, křestní (firstName, marriedFirstName) na začátku, s lomítkem beze změny), src/gedcom-names.ts nameKindToGedcom, src/research-link.ts keepNameFormKinds (uniqueRefns, { ...was, ...p }, tidyNameFormKinds), src/ui/research-ui.ts, src/ui/conflict-decide-ui.ts keepNameFormKinds · research:00a11a91 src/core/model.ts NAME_KINDS (birth, married, religious, alias: druh přezdívka, chalupa, latina není) · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1211-app-178-p3, 1211-app-178-p3-opravy (N1: výzkum NICK ani druh nedrží) -->
<!-- zdroj: app:42743a55 src/ui/import-export.ts wholeFile (privacy full, bez privacyMark, scoped, backTo, traceOf) → appRecords, noErrMarks · src/ged-exporter.ts appRecords && !privacy && !backTo, _STROM_CROP jen s photoSource · src/ged-lists.ts · dirigent:spec/168 O1, O2 -->
<!-- zdroj: app:7cf409bd src/ged-exporter.ts backSourceRecordCount (sourceGroups: jeden záznam za skupinu) · src/ui/export-gedcom-ui.ts backSources → exportGed.sumSources · e2e/export-gedcom-back.spec.ts · app:1c9b2392 src/ged-exporter.ts backToXrefs (původní xref, ID řádky úrovně 1, REFN + TYPE {prog} xref, _XXX téhož programu, jinak _STROM_IMPORT / _STROM_XID) · src/ui/import-export.ts:267 keepDeceasedSources: true (jen GEDCOM) · strings.ts exportGed.* · 3.33.0: app:11d35186 src/ui/export-gedcom-ui.ts:196 export-back-living (privacy.selfOnly + exportGed.livingNote), fe52bfb2 src/privacy.ts applyOutputPrivacy, src/ui/encryption-ui.ts exportPresetPrivacy -->

<a id="S6.7"></a>
## S6.7 Rodokmen načtený znovu a sloučení

Rodokmen téhož programu načtený znovu a sloučený se stromem najde své lidi podle ID programu. Osoba, která má stejné
ID, ale jinak se neshoduje, se jen nabídne.

- **Hlídá kód:**
  - shoda podle ID platí jako jistá jen tehdy, když se jméno podobá, pohlaví není muž proti ženě, roky narození
    (jinak křtu) se liší nejvýš o 3 a žádné jiné globální ID (například FamilySearch) se neliší. Jinak je to jen
    návrh shody se skóre nejvýš 79. Důvod shody je **Stejné ID v souboru**;
  - `_UID` se páruje s `UID`, `_FSFTID` s `EXID` s adresou familysearch.org;
  - označení záznamu a `RIN` přidají ke shodě jmen 25 bodů, jen u souborů téhož programu; samy shodu nezaloží;
  - nerozhodnutá shoda se při sloučení potvrdí sama až od skóre 80; shoda 50–79 se jen nabídne (?) a bez rozhodnutí
    člověka se nespojí ([A8.3](A8-merging-trees.md#A8.3));
  - poznámka osoby, vztahu i pramene se při sloučení nezdvojí;
  - sourozenci známí jen příjmením při opakovaném sloučení téhož souboru nepřibudou podruhé.
- **Strom načtený starší verzí aplikace:** sloučení téhož souboru dá stejný strom a stejné **Zpět do {program}** jako
  nový import: rodiny (ani rodina s jedním pojmenovaným rodičem) se nezdvojí a nepřibude sňatek, který soubor nemá.
  Osoba jen s křestním jménem a bez dat se spáruje se stejnojmennou osobou stromu přes spárovaného příbuzného (důvod
  například **Dítě spárované osoby**, **Sourozenec spárované osoby**, **Tchán, tchyně, zeť nebo snacha spárované
  osoby**); skóre 50, vždy jen ke kontrole. Nespáruje se, když má příbuzný dvě stejnojmenné osoby, liší se pohlaví
  nebo data narození či úmrtí.
- **Hranice:**
  - rodiny se podle ID nepárují;
  - ID, které ve stromu nese víc osob, shodu samo nezaloží, jen ji nabídne
    ([A8.2](A8-merging-trees.md#A8.2));
  - značky **Z rodokmenu** sloučení stromu ze starší verze nedoplní: jeho hodnoty zůstanou údaji člověka. Značky dá
    nový import souboru;
  - dvojníky z dřívějšího sloučení sloučení neodstraní; mažou se ručně.
- **Ruční sloučení dvou osob** (okno **Sloučit osoby**) spojí poznámky obou osob i obou spojených rodin, každou
  část jednou.
- **Ovládání:** **Import → Import GEDCOM → Sloučit s existujícím** ([A8](A8-merging-trees.md)).
- **Platí od:** aplikace 3.26.0; 3.27.0: ID u víc osob stromu jen nabídne; ruční sloučení osob spojí poznámky
  (dřív je nespojovalo)
- **Od aplikace 3.32.0:** **Import → Import GEDCOM** otevře průvodce **Import rodokmenu** s volbou **Přidat do
  stromu** ([A8.6](A8-merging-trees.md#A8.6)). Tentýž soubor sloučený znovu průvodce pozná: přidá jen osoby, které se
  minule vynechaly, a spojené osoby nezdvojí. Shoda 50–79 se bez rozhodnutí člověka nespojí; zbylé dvojice jde
  naráz přidat jako nové, nebo vynechat ([A8.7](A8-merging-trees.md#A8.7)).

<!-- zdroj: app:7b0471f8 CHANGELOG.cs.md 3.26.0 (Slučování) · src/merge matchSameNamedRelatives, standInsOfKnownFamilies (b3c3ce00) · strings.ts merge reasons partner_of_matched, child_of_matched, parent_of_matched, sibling_of_matched, in_law_of_matched · dirigent:prace/1109-app-slouceni-325, 1109-app-gedy-opravy (N6: značky importu se starému stromu nedoplní), 1109-app-jeden-rodic Výsledek · 3.32.0: app:debf50cc src/ui/import-export.ts openGedcomGuide, src/merge/ui.ts repeatLine (otisk souboru) · strings.ts mergeWizard.repeat, restAdd, restSkip · CHANGELOG.cs.md 3.32.0 -->
<!-- zdroj: app:1c9b2392 src/merge/matching.ts ID_MATCH_SCORE 100, ID_CANDIDATE_SCORE 60, ID_MAX_YEAR_GAP 3, WEAK_ID_BONUS 25, offerOnlyCap · src/merge/executor.ts:82 AUTO_CONFIRM_SCORE = 80 · src/merge/notes.ts · strings.ts merge reason id „Stejné ID v souboru“ · dirigent:prace/1108-app-066-u8/karta.md Výsledek (FAM se podle ID nepárují; mergePersons neslučuje poznámky) -->
<!-- zdroj: 3.27.0: app:ffe1da9f src/data.ts mergePersons (notes: mergeNoteText keep+remove; partnership note: mergeNoteText) · app:b5595ca1 src/merge/matching.ts idNamesSeveral, findDirectMatches · app:a5fc9656 src/ged-parser.ts keptMedia, extras OBJE (export zpět jako ostatní _XXX rodiny) · strings.ts personMerge.title „Sloučit osoby“ · CHANGELOG.cs.md 3.27.0 · dirigent:test/vysledek-1109-app-drobnosti-ged.md P1 (dialog poznámku jako konflikt nenabízí: detectFieldConflicts jen jméno, příjmení, narození, úmrtí) -->

<a id="S6.8"></a>
## S6.8 Rodokmen ve výzkumu

Výzkum převezme rodokmen z jiného programu příkazem `strom intake` jako vodítka ([R11.3](R11-material-from-the-user.md#R11.3))
a drží si původ každého údaje ([S6.3](#S6.3)).

- **Hlídá kód:**
  - ID programu se uchovají: tentýž rodokmen převzatý podruhé (nebo rodokmen jiného programu) najde lidi podle nich,
    nikoho nepřidá dvakrát a nové údaje přibudou jako vodítka;
  - osoba jen možná tatáž (jiné jméno, jiné ID FamilySearch, nebo jen ID bez `_UID` jako u Gramps) se nespojí:
    výsledek řekne „Možná tatáž osoba jako ve výzkumu podle ID programu (nespojeno, k rozhodnutí): …“ (v `--json`
    `candidates`);
  - co soubor má a nepřevezme se (záznamy médií, odkazy na média, vlastní značky programu), výsledek spočítá: „Ze
    souboru nepřevzato: …“ (v `--json` `notTaken`);
  - soubor v kódování Windows-1250 nebo Windows-1252 („ANSI“) se čte se správnými písmeny; znak, který přečíst nejde,
    se ohlásí, nikdy se tiše nenahradí;
  - ID se s výzkumem vracejí do aplikace Strom;
  - výzkum založený dřív se po aktualizaci jednou sám označí (které údaje přišly z rodokmenu a které jsou člověka);
    žádná hodnota se nemění. Kde to jisté není, platí údaj za údaj člověka. Hodnotu z rodokmenu z aplikace Strom pozná
    podle historie výzkumu: hned po převzetí rodokmenu byla, předtím ne, a je stejná i dnes; jen ta je z rodokmenu
    uživatele ([S6.3](#S6.3)). `strom fixes undo origins` značky vezme zpět, `strom fixes run origins` je pak dá znovu. I před označením najde znovu převzatý rodokmen lidi podle ID
    dřívějších importů.
- **Ovládání:** terminál: `strom intake rodokmen.ged`, `strom conflict list`, `strom event revert`,
  `strom person revert`, `strom fixes show origins` (co oprava je a co tu našla), `strom fixes undo origins`,
  `strom fixes run origins`.
- **Platí od:** výzkum 1.30.0

<!-- zdroj: research:v1.30.0 CHANGELOG.cs.md 1.30.0 · src/core/import.ts ImportResult.candidates, notTaken · src/commands/intake.ts:300-313 · assets/lang/cs.json ui.intake.candidates, ui.intake.notTaken* · strom help fixes run („readers, proven-originals and origins are set right by themselves once, run again only after strom fixes undo“) · dirigent:prace/1108-vyzkum-066-u3, 1108-vyzkum-066-u8 Výsledek (origins-1, nejisté → user; Gramps bez _UID kandidáti) · research:94d75934 src/core/originfix.ts ORIGINS_TREE_SETTLED origins-tree-1 (podle historie: stejná hodnota hned po převzetí, ne před ním, stejná dnes), settleOrigins · cs.json ui.fixes.origins.example.tree · strom help fixes show -->

<a id="S6.9"></a>
## S6.9 E-mail osoby: kontakt, ne bydliště

E-mailová adresa osoby je její **kontakt**, ne událost ani místo, kde osoba žila. GEDCOM ji drží v adrese pod
událostí: MyHeritage zapisuje e-mail jako bydliště (`1 RESI` / `2 EMAIL`), jiné programy jako `1 EMAIL` přímo
u osoby. Aplikace i výzkum z toho dělají kontakt osoby.

- **Hlídá kód (aplikace):**
  - bydliště, které nese jen kontakt (e-mail, telefon, web, fax, prázdnou adresu nebo adresu jen se štítkem
    „Email“; bez data, místa, skutečné adresy, poznámky, pramene a souboru), se načte jako kontakt osoby, ne jako
    událost. Bydliště s něčím vlastním zůstane bydlištěm a jeho e-mail přejde do kontaktu (už ne jako řádek
    poznámky). `1 EMAIL` u osoby je také kontakt;
  - strom uložený starší verzí aplikace převede při každém načtení řádky e-mailu, které tam zapsal import, do
    kontaktu. Nic, co napsal člověk, se nemění; prázdné bydliště zůstane v datech, jen se v seznamu událostí
    neukazuje;
  - každá adresa je v kontaktu jednou (bez ohledu na velká a malá písmena), nejvýš 254 znaků, bez mezer;
  - export GEDCOM zapíše každou adresu jako `1 RESI` / `2 EMAIL`; **Zpět do {program}** zapíše `1 EMAIL`, který
    soubor měl u osoby, stejně jako on ([S6.6](#S6.6));
  - ochrana žijících ([S11.2](S11-protecting-living-people.md#S11.2)): žijící osoba kontakt do exportu nedá;
  - stránka osoby ukáže adresy jako odkaz na e-mail jen v okně aplikace; stránka uložená do souboru kontakt nemá;
  - do výzkumu jde kontakt jen s výzkumem, který kontakty drží; staršímu výzkumu, který by ho přečetl jako
    bydliště bez místa, se nepošle a aplikace si ho drží sama.
- **Hlídá kód (výzkum):**
  - e-maily z rodokmenu (bydliště jen s e-mailem, starší poznámka aplikace „E-mail: …“) se stanou kontaktem osoby;
    `strom person show` a karta osoby ho ukážou zvlášť od údajů. Nikdy z něj není událost ani bydliště a agent ho
    nedostane;
  - synchronizace s aplikací e-maily přidává a odebírá jako jiné úpravy;
  - kontrola `strom fixes contact-residences` („Kontakty zapsané jako bydliště“) najde bydliště, která z e-mailů
    udělal starší výzkum. Oprava přesune e-maily do kontaktu (každý jednou), bydliště jen s kontaktem stáhne
    s důvodem a štítek „Email“ odebere z domu; nic nesmaže. Bydliště s citovaným záznamem, s lidmi nebo s vlastní
    poznámkou zůstane, jak je. Opravu spustí jen člověk, je zdarma a `strom fixes undo contact-residences` ji vrátí.
- **Data:** kontakt nese strom od verze dat 26; starší verze aplikace takový strom otevře jen ke čtení.
- **Ovládání:** aplikace: úprava osoby, oddíl **Fotografie a poznámky**, pole **E-mail** (víc adres oddělených
  čárkou); pole je vidět se zapnutým **Nastavení → Karta osoby → Pokročilá pole**, nebo když osoba adresu má.
  Terminál: `strom person show`, `strom fixes show contact-residences`, `strom fixes run contact-residences`,
  `strom fixes undo contact-residences`.
- **Platí od:** aplikace 3.32.0, výzkum 1.37.0

<!-- zdroj: app:972e73d7 src/person-contact.ts (hlavička: pravidlo RESI jen s kontaktem, 1 EMAIL; cleanEmail EMAIL_MAX 254, bez mezer; sameEmail bez velikosti písmen; isContactResidence, isEmptyResidence, moveContactsIntoPeople při každém načtení), src/ged-exporter.ts contacts (výchozí ano, do výzkumu jen s person.contact; 1 RESI / 2 EMAIL; Zpět do: 1 EMAIL jak byl), src/privacy.ts (žijící bez emails) · app:0603165b index.html #emails-group v Fotografie a poznámky, src/ui/person-modal.ts applyAdvancedFieldVisibility emails-group, emailsFromInput (čárky, středníky, mezery), src/person-page.ts jen c.app, mailto, src/ui/person-events.ts shownEvents (prázdné bydliště skryté) · src/version.ts STROM_DATA_VERSION 26 · strings.ts labels.emails, placeholders.emails, personModal.sectionPhotoNotes · research:ce89202a src/core/live.ts person.contact (1 RESI / 2 EMAIL, nejvýš tři na RESI), src/commands/fixchecks.ts CONTACT_RESIDENCES, src/commands/fixes.ts contact-residences · cs.json ui.fixes.contact-residences.* · CHANGELOG.cs.md 1.37.0 „E-maily osoby jsou kontakt“, app CHANGELOG.cs.md 3.32.0 Data · dirigent:spec/134 K0.10, U11 -->

<a id="S6.10"></a>
## S6.10 Údaje z rodokmenu zůstanou ○○ i ve výzkumu

Značka ✓ **Potvrdil člověk** znamená, že údaj zapsal, upravil nebo potvrdil člověk. Údaj převzatý z rodokmenu
(import souboru, sloučení stromů) nikdo neověřil, a proto má mít ○○ **Z rodokmenu**, i když ho do výzkumu poslala
aplikace. Starší aplikace posílala všechno, co ve stromu bylo, jako úpravy člověka; výzkum takový údaj držel jako
zapsaný člověkem a aplikace ho pak ukazovala s ✓. Aplikace Strom 3.33.0 a výzkum 1.38.0 to řeší ve třech krocích:

1. **Aplikace u každého odeslání řekne, co je z rodokmenu.** Údaj, který má pořád hodnotu ze souboru, jde do výzkumu
   se značkou importu, při prvním odeslání i při každém dalším a i po načtení verze z výzkumu. Údaj, který člověk
   změnil nebo potvrdil, značku nemá a jde jako úprava člověka.
2. **Sloučení stromu je import.** Strom aplikace sloučený do jiného stromu (ze **Správy stromů**, ze souboru JSON
   nebo HTML, ze sdíleného stromu, z GEDCOM, který napsal Strom), do stromu výzkumu i jinam, dostane vlastní záznam
   o importu: program **Strom**, název sloučeného stromu nebo souboru a den sloučení. Popisek značky pak říká
   „převzato z rodokmenu Strom „Horákovi“, soubor …“. Značku nedostane, co sloučený strom měl z vlastního importu
   (zůstane mu jeho záznam), co v něm člověk změnil nebo potvrdil, ani údaje cílového stromu. **Zpět** po sloučení
   vezme záznam i značky zpět.
3. **Výzkum si to při synchronizaci opraví sám.** Údaj se značkou importu, který výzkum má jako zapsaný člověkem
   z dřívějšího odeslání, přepíše na údaj z rodokmenu: hodnota i stav jistoty zůstanou, jen původ se změní a pramen
   importu se cituje první. Plán synchronizace to řekne řádkem „{kdo}: {údaj} — z rodokmenu, ne úprava člověka“.

Lidé, které starší aplikace už poslala, zůstávají ve výzkumu s ✓: aplikace importovaný soubor nemá a zpětně je
neoznačí. Na ně se výzkum zeptá ([S6.10.1](#S6.10.1)).

- **Hlídá kód:**
  - výzkum přepíše původ jen u údaje, který je stejný jako v souboru, má původ přesně „člověk“ bez dřívější hodnoty
    (žádný přijatý návrh ani vrácení), cituje odeslání aplikace („Úpravy v aplikaci Strom (den)“) a není potvrzený;
  - přepisuje jen zápis člověka (z aplikace nebo z terminálu), nikdy synchronizace agenta;
  - hodnota, stav jistoty ani citace odeslání se nemění.
- **Hranice:** potvrzený údaj zůstane ✓ vždy. Údaj, který člověk po importu změnil, je úprava člověka.
- **Ovládání:** nic se nenastavuje. Terminál: plán `strom sync`, vrácení `strom sync undo I…`.
- **Proč:** ✓ má znamenat jen to, co člověk opravdu potvrdil; údaj z cizího rodokmenu je vodítko ([S6.3](#S6.3)).
- **Platí od:** aplikace 3.33.0, výzkum 1.38.0

<!-- zdroj: app:35a7d513 (keepImports: značky _STROM_IMPORT po každém odeslání i po načtení verze výzkumu) · app:46973902 src/merge/merged-import.ts (záznam importu sloučeného stromu: 2 SOUR Strom, _AT den sloučení, FILE název; neznačí vlastní import, změněné, potvrzené, cílové; Zpět bere záznam i značky), src/import-origin.ts · app:3d070997 strings.ts reliability.titleImport (název stromu) · research:f19661bb (feature origin.import: user → import při shodě se souborem, origin user bez was, citace odeslání, nepotvrzeno, zápis člověka; citace importu první) · assets/lang/cs.json ui.sync.origin.import, ui.sync.do.origin.import · zadání aplikace ↔ výzkum ZADANI_VYZKUM_fajfka-import.md · dirigent:analyza/2026-11-27-fajfka-z-importu/README.md -->

<a id="S6.10.1"></a>
### S6.10.1 Otázka „Přišlo to z rodokmenu?“

Když jedno odeslání z aplikace přidalo do výzkumu hodně lidí a jejich údaje výzkum drží jako zapsané člověkem, nejspíš
to byl rodokmen (import nebo sloučení), ne ruční zápis. Výzkum se proto jednou zeptá v **Čeká na vyřízení**.

- **Kdy se zeptá:** odeslání z aplikace, které nebylo vráceno, přidalo aspoň **20 nových lidí**
  (`strom config set sync.importAsk <n>`, 0 = nikdy), aspoň jeden z nich má pořád jméno zapsané člověkem z tohoto
  odeslání a na odeslání ještě nikdo neodpověděl. Ptá se i ve výzkumu, který slouží jako archiv; agent ani síť
  nejsou potřeba.
- **Aplikace:** **Přehled výzkumu → Čeká na vyřízení**: „Přišlo to z rodokmenu (import, sloučení)?“ a pod tím den
  odeslání, počet lidí a tři jména („25. 11. 2026 · 142 lidí: …“). Otevřená položka spočítá, co se změní: „N údajů u M lidí
  přejde z ✓ na ○○.“ a „K údajů zůstane ✓: upraveno od odeslání a, potvrzeno b, dřívější hodnota c (přijatý návrh,
  vrácení), jiný původ d.“, s vysvětlením „✓ potvrdil člověk – ○○ z rodokmenu, neověřeno podle záznamu.“ Tlačítka
  **Ano, z rodokmenu** a **Ne, zapsáno ručně**.
- **Terminál:** **Co čeká**, skupina **Aplikace Strom**, druh „rodokmen?“: „Odeslání z aplikace <den> přidalo N lidí –
  přišli z rodokmenu (import, sloučení)?“, proč („Teď se to všechno počítá jako zapsané člověkem (✓ potvrdil
  člověk). Z rodokmenu se to označí ○○ …“), příklady jmen, co se změní a stejné dvě volby.
- **Ano, z rodokmenu:** výzkum se nejdřív zálohuje; pak se údaje toho odeslání, které jsou pořád takové, jak přišly,
  a nikdo je nepotvrdil, označí jako z rodokmenu ([S6.10.2](#S6.10.2)). Výsledek: „N údajů je teď ○○ z rodokmenu
  (M lidí).“
- **Ne, zapsáno ručně:** nic se nemění; „Ponecháno jako zapsané ručně. Otázka už nepřijde.“
- **Hranice:**
  - hodnoty ani jejich jistota se nemění; mění se jen značka ✓ na ○○;
  - odpověď **Ano** jde vrátit jen v terminálu (`strom sync as-import I… --undo`), ne vrácením odeslání z aplikace;
  - když se mezitím odpovědělo jinde: „Na otázku se už odpovědělo jinde, nebo už nečeká.“; zaneprázdněný výzkum:
    „Výzkum je zaneprázdněný, znovu to půjde za N s.“
- **Ovládání:** aplikace: **Čeká na vyřízení** → **Ano, z rodokmenu** / **Ne, zapsáno ručně**; terminál: **Co čeká**,
  `strom sync as-import`, `strom config set sync.importAsk <n>`.
- **Platí od:** výzkum 1.38.0, aplikace 3.33.0

<!-- zdroj: research:dec54543 src/core/waiting.ts (kind import, feature waiting.import; nevrácené odeslání, aspoň sync.importAsk nových lidí, jméno s původem user citující odeslání, bez odpovědi; i v archivu), src/core/config.ts IMPORT_ASK 20, sync.importAsk (0 nikdy), src/cli/menu-waiting.ts · assets/lang/cs.json ui.waiting.import, ui.wait.kind.import, ui.wait.import.why, samples, change, cmd, yes, no · src/core/live.ts GET/POST <token>/waiting/W-S-I… (do: import|own) · app:7ad968e4 src/ui/research-overview-ui.ts importAskRowWho, src/research-import-ask.ts importAskWho (3 jména) · strings.ts live.importAsk (question, change, stay, stayPart, meaning, yes, no, doneImport, doneOwn, gone, busy) -->

<a id="S6.10.2"></a>
### S6.10.2 Příkaz `strom sync as-import`

Totéž rozhodnutí v terminálu, pro jedno odeslání z aplikace (`I…`, `strom input list`). Smí ho jen člověk; agentovi
výzkum příkaz odmítne ([R6.6](R6-awaiting-action.md#R6.6)).

| Příkaz | Co udělá |
|---|---|
| `strom sync as-import I…` | jen ukáže, co se změní: „Odeslání I… z <den>: přidáno N lidí.“, které údaje se označí jako z rodokmenu a které zůstanou, jak jsou (upraveno od odeslání, potvrzeno, s dřívější hodnotou, jiného původu) |
| `--apply` | nejdřív výzkum zálohuje, pak údaje označí jako z rodokmenu: odeslání dostane jeden pramen „Rodokmen převzatý v aplikaci Strom (posláno <den>)“, který se u údaje cituje první; citace odeslání zůstane; jeden zápis do historie výzkumu |
| `--undo` | vrátí údaje, které jsou pořád tak, jak je `--apply` označil; ostatní: „Upraveno mezitím, ponecháno, jak je: N údajů.“ |
| `--own` | odpověď „zapsáno ručně“: nic se nemění a otázka se znovu nenabídne |

- **Hlídá kód:** označí se jen údaj, který zapsalo právě toto odeslání, je dnes stejný, má původ přesně „člověk“ bez
  dřívější hodnoty, není potvrzený ani odvolaný. Odpověď se pamatuje u výzkumu; otázka i příkaz ji poznají („Už
  zodpovězeno: převzatý rodokmen.“).
- **Ovládání:** terminál: `strom sync as-import I…`, `--apply`, `--undo`, `--own`; aplikace: tlačítka v **Čeká na
  vyřízení** ([S6.10.1](#S6.10.1)).
- **Platí od:** výzkum 1.38.0

<!-- zdroj: research:dec54543 src/commands/sync.ts sync as-import (náhled; --apply záloha, pramen kind family-tree, citace první, jeden commit; --undo; --own), src/core/sendimport.ts (hodnoty podle historie git: zapsané tímto odesláním, stejné, origin user bez was, nepotvrzené, neodvolané; quality/send-imports.json), src/cli/help.ts HUMAN_COMMANDS, sync.ts person („never an agent“) · assets/lang/cs.json ui.sync.asimport.*, ui.help.cmd.sync.as-import, ui.backup.readme.asimport -->
