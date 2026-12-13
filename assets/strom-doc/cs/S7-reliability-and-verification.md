<a id="S7"></a>
# S7 Spolehlivost údajů a ověření podle originálů

U každého údaje aplikace ukazuje, jak spolehlivý je, a kartička ve stromu má jednu značku za celou osobu. Výzkum umí
údaj ověřit podle originálu záznamu: na pozadí, u jednoho údaje, u osoby nebo ve velké části stromu. Jistota ale
vzniká až tím, že **člověk** sám porovná údaj se skenem záznamu a potvrdí ho (**Potvrdit podle skenu**, [S7.8](#S7.8)).
Ověření agentem dá nejvýš **Doloženo**; potvrzení člověkem je silnější a agent ho nikdy nezmění. Kapitola popisuje
aplikaci Strom 3.26.0 a výzkum 1.30.0; změny z novější verze mají u sebe její číslo. Co jde jen s mostem výzkumu
a co i bez něj, shrnuje [S7.9](#S7.9). Jméno osoby jako údaj popisuje [S7.10](#S7.10). Značky na stránce osoby,
v knize, na rodinných stránkách, v uloženém HTML a v Dárku popisuje [S7.11](#S7.11).

<!-- zdroj: dirigent:spec/065-spolehlivost-a-znovu-overeni/spec.md · app:7b0471f8 CHANGELOG.cs.md 3.26.0 (Ověřit údaje, Jedna značka na kartičce) · research:6c6e7c3b CHANGELOG.cs.md 1.30.0 (ověření podle originálů) -->

<a id="S7.1"></a>
## S7.1 Značka u údaje v kartě osoby

V kartě osoby má každý údaj značku: kdo ho potvrdil nebo doložil, jak jistý je výzkum, nebo že přišel z rodokmenu
jiného programu a nikdo ho neověřil. Stupně se liší fajfkou, tečkami a rámečkem, nikdy jen barvou.

| Značka | Význam (popisek po najetí) |
|---|---|
| **Potvrzeno** (✓) | **Potvrdil člověk**: údaj potvrdil podle skenu, zapsal nebo vrátil člověk, nebo přijal návrh výzkumu |
| **Doloženo** (●●) | **Doloženo AI: dva čtenáři záznamu shodně** |
| **Doloženo** (●○) | **Doloženo AI: jeden čtenář záznamu** |
| Pravděpodobné, Možné, Vodítko | stupeň jistoty výzkumu ([R3.1](R3-verification-and-citation.md#R3.1)) |
| **Z rodokmenu** (○○) | převzato z rodokmenu jiného programu, nebo z rodokmenu z aplikace Strom, který převzal výzkum; neověřeno ([S6.2](S6-tree-from-another-program.md#S6.2)) |

- **Bublina u značky** (po kliknutí): prameny údaje; u dvou čtenářů **dva čtenáři shodně**; u údaje, který po
  ověření zůstal pravděpodobný nebo možný, řádek „Zůstává {stupeň} · výzkum ověřil {datum}“ a důvod, proč se doložit
  nedal; u potvrzeného „✓ Potvrzeno podle skenu {datum}“; u údaje z rodokmenu, který rodokmen cituje,
  **citováno v rodokmenu, ve Stromu neověřeno**. V bublině jsou i akce **Ověřit** ([S7.3](#S7.3)), **Potvrdit podle
  skenu** a **Vzít zpět** ([S7.8](#S7.8)), kde platí.
  Od aplikace 3.27.0 je u každého pramene v bublině spolehlivost citace u tohoto údaje (**Originál**, **Opis /
  index**, **Nejisté**), ne výchozí spolehlivost pramene ([A2.6.1](A2-loading-a-family-tree.md#A2.6.1)).
- **Hlídá kód:**
  - dvě tečky dostane jen údaj, u kterého se při ověření výzkumem shodli dva čtenáři záznamu
    ([R8.8.1](R8-reading-scans.md#R8.8.1)); doložený jinak má jednu;
  - ✓ dává jen člověk: potvrzením podle skenu, nebo tím, že hodnotu sám zapsal, změnil, vrátil, nebo přijal návrh
    výzkumu. Údaj, který výzkum převzal z rodokmenu z aplikace Strom a nikdo ho od té doby nezměnil, má značku podle
    stupně jistoty, bez stupně **Z rodokmenu** (○○); ✓ nikdy ([S6.3](S6-tree-from-another-program.md#S6.3));
  - značky stromu výzkumu jsou stejné s mostem i bez něj, i hned po načtení stránky: aplikace je bere z uloženého
    stromu, ne z běžícího mostu;
  - potvrzení člověkem platí, jen dokud má údaj potvrzenou hodnotu ([S7.8](#S7.8)).
- **Hranice:** značku **Bez pramene** u údaje aplikace zatím neukazuje: údaj bez pramene je bez značky. Osobu bez
  pramene ukáže značka na kartičce ([S7.2](#S7.2)).
- **Ovládání:** karta osoby → značka u údaje; nápověda **Co značky znamenají**. **Nastavení → Karta osoby →
  Spolehlivost u údajů v kartě osoby** (výchozí zapnuto).
- **Platí od:** aplikace 3.26.0, výzkum 1.30.0
- **Od aplikace 3.37.0:** strom, který nezná původ svých údajů (strom bez výzkumu, který původ přenáší, a bez
  načteného souboru jiného programu), a má aspoň jeden pramen, ukáže u údaje bez stupně značku: **Doloženo prameny**
  (●●, „Doloženo prameny: údaj má citaci pramene“), když údaj cituje pramen stromu, jinak **Bez pramene**. Strom,
  který původ zná, nechá údaj bez stupně bez značky. Stejné značky má stránka osoby a výstupy
  ([S7.11](#S7.11)); chráněná žijící osoba žádnou ([S7.11.2](#S7.11.2)).

<!-- zdroj 3.37.0: app:5c3df607 src/reliability.ts outputFactMark (krok, jinak cited/none jen při treeHasSources a !treeKnowsOrigin), factIsCited, treeKnowsOrigin (originFeature nebo imports) · src/ui/fact-status.ts reliabilityLabel (cited = card.evTitle.full), glyphsHtml (cited dvě tečky) · strings.ts reliability.titleCited, none · dirigent:spec/167 §1 -->
<!-- zdroj: app:7b0471f8 src/reliability.ts (RELIABILITY_ORDER, reliabilityStep: readers ≥ 2 → dvě tečky; noSource se z aplikace nekrmí, verifyLocalEvidence dává jen confirmedByHuman) · src/verify.ts factVerifyReaders (_STROM_CHECKED proven, readers) · src/ui/fact-status.ts titleProven2/titleProven1 · src/ui/status-tip.ts readersAgree · 3.27.0: app:dde0151a src/ui/status-tip.ts factSourcesModel, sourceSub(quality citace) · src/settings.ts display.reliabilityCard (ON) · index.html settings-group-card · strings.ts reliability.*, verify.reasonHead, verify.confirmedAt · app:669c08f0 src/reliability.ts userTreeOrigin (_STROM_ORIGIN tree → import, nikdy human), treeOriginWords, reliabilityOptionsOf (původ z dat stromu, ne z mostu) · research:94d75934 src/core/model.ts ValueOrigin.tree, src/core/import.ts (soubor aplikace Strom → user + tree) -->

<a id="S7.2"></a>
## S7.2 Jedna značka na kartičce ve stromu

Kartička osoby ve stromu má vpravo dole jednu značku: jak je osoba doložená a kdo za jejími údaji stojí. Bere
nejslabší ze tří údajů kartičky: jméno, narození a úmrtí.

| Značka | Kdy |
|---|---|
| ✓ | údaj potvrdil člověk |
| ●● | doloženo, bez ohledu na počet čtenářů |
| ●○ | pravděpodobné nebo možné s citací originálu nebo opisu s primární informací (kvalita 2 nebo 3) |
| ○ | jen stopa: vodítko, nebo pravděpodobné či možné bez takové citace |
| ○○ (čárkovaně) | z rodokmenu (jiného programu, nebo z aplikace Strom, který převzal výzkum), neověřeno |
| tečkovaný rámeček | bez pramene |

- **Hlídá kód:**
  - počítají se jen údaje, které mají stupeň; když ho nemá ani jméno, ani narození, ani úmrtí, rozhodnou ostatní údaje
    osoby a jejích rodin (bydliště, povolání, sňatek): stačí jeden potvrzený nebo doložený údaj, nebo citace kvality
    2 nebo 3, a značka je ●○ (osoba je známá ze záznamu, třeba jako otec v křtu dítěte);
  - od aplikace 3.27.0 je kvalita citace její vlastní spolehlivost, jinak výchozí spolehlivost pramene
    ([A2.6.1](A2-loading-a-family-tree.md#A2.6.1)): tentýž pramen může být u povolání citací kvality 3 a u narození
    kvality 2. Záznam změny od výzkumu, který u údaje citovaný není, se počítá podle pramene;
  - strom výzkumu, jehož uložená data nesou původ údajů od výzkumu, má značku podle stupňů hned po načtení stránky,
    stejnou s mostem i bez něj; platí i pro stromy uložené dřív;
  - strom, který původ údajů nezná (bez výzkumu a bez importu z jiného programu), ukáže značku podle citací osoby:
    ●● doloženo, ●○ doloženo zčásti, tečkovaný rámeček bez pramene. Strom bez pramenů i bez původu značku nemá;
  - zástupná osoba („?“) značku nemá.
- **Bublina u značky:** „Nejslabší údaj kartičky: …“ a slovy, co značka znamená.
  - **Od aplikace 3.31.0:** u značky **Z rodokmenu** stojí nadpis „Citováno v rodokmenu, ve Stromu neověřeno“ jen
    nad prameny, které jsou citované jen u údajů z rodokmenu (třeba u jména). Pramen citovaný u doloženého narození
    nebo úmrtí (matrika, i když ji cituje zároveň jméno) stojí pod vlastním nadpisem **Prameny (N)**. Dřív stál pod
    nadpisem z rodokmenu každý pramen kartičky. Když značku drží jméno, vede bublina odkazem **Jméno v kartě osoby ›**
    ke značce jména v kartě osoby ([S7.10](#S7.10)).
- **Ovládání:** **Nastavení → Karta osoby → Na kartě ukázat → Doložení a spolehlivost** (výchozí zapnuto).
- **Platí od:** aplikace 3.26.0
- **Od aplikace 3.28.0:** při oddálení stromu pod 0,55 je značka větší (asi 10 px na obrazovce), pod 0,3 se
  nekreslí. Řádek kartičky (jméno, data) končí před zvětšenou značkou s „…“ jen tam, kam značka při daném
  přiblížení dosáhne; řádky nad ní zůstanou celé a pod 0,3 jsou celé všechny. Jména se rozvrhují jako při 100 %,
  takže po přiblížení zpět nezůstanou zúžená.

<!-- zdroj: app:7b0471f8 src/reliability.ts CARD_STATUS_FACTS, CardStatusClass, cardStatusClassOfFact, otherFactsClass, card status bez původu (full/partial/none) · src/ui/card-signals-ui.ts (signál status, CARD_SIGNAL_DEFAULTS vše zapnuto) · 3.27.0: app:dde0151a src/reliability.ts citesSourceRead (FactCitationRef, citationQuality; holé id = záznam změny výzkumu podle pramene), cardFactCitations, withChangeRecord · strings.ts cardDensity.cardShow, cardStatus, cardStatusSub, cardShowHint, reliability.cardFacts, cardMark.* · CHANGELOG.cs.md 3.26.0 (Jedna značka na kartičce) · app:669c08f0 src/reliability.ts reliabilityOptionsOf, treeOriginWords (strom výzkumu s původem v datech: stejně s mostem i bez) · 3.28.0: app c0bc007f src/zoom.ts ZOOM_FAR 0.55, ZOOM_TINY 0.3 · index.html #tree-canvas.zoom-far .card-status-mark (scale 0.85 / zoom), .zoom-tiny skrytá, --mark-gap, --far-step (okraj jen u řádků, kam značka dosáhne), text-overflow ellipsis · src/renderer.ts fitCardNames (jako při 100 %), markGapRows · dirigent:prace/1113-app-drobnosti-1112 §5 -->

<a id="S7.3"></a>
## S7.3 Ověřit u údaje

U narození, křtu, sňatku, úmrtí a pohřbu, který není doložený ani potvrzený, nabídne bublina značky **Ověřit**.
Výzkum pak údaj ověří podle originálu záznamu: na pozadí, mimo práci na liniích.

- **Náhled před spuštěním** (**Ověřit {údaj}**):
  - **Co** se ověřuje;
  - **Jak**: „AI přečte záznam {záznam}“ (záznam je známý, levné · jeden známý záznam), nebo „AI hledá záznam podle
    citace v rodokmenu ({citace}) a přečte ho“, případně „AI hledá záznam v matrikách a přečte ho“ (dražší · záznam se
    teprve hledá);
  - **Odhad**: asi kolik sezení agenta to vezme;
  - „Běží na pozadí výzkumu. Výsledek se ukáže u údaje.“ U hledání navíc „Když se záznam nenajde, údaj zůstane
    z rodokmenu a bublina řekne proč.“
- **Po spuštění** (**Spustit ověření**) má údaj značku s hodinami „Čeká na ověření · ve frontě výzkumu, {pořadí}. na
  řadě“ a **Ověřit** se u něj znovu nenabídne.
- **Ověřit přednostně:** údaj, který výzkum zařadil k ověření sám ([S7.6](#S7.6)) a který není první na řadě, má
  v bublině **Ověřit přednostně**. Následuje stejný náhled s odhadem jako u **Ověřit**; po **Spustit ověření** dá
  výzkum úkol s tímto údajem na začátek fronty a bublina ukáže pořadí, které výzkum odpoví („1. na řadě“).
  - **Od výzkumu 1.31.0:** úkol, který člověk takto přeřadil, je v souboru pro aplikaci, ve stavu mostu (`/status`)
    i v počtech `strom verify status` vedený jako vyžádaný člověkem (`asked`), dokud neskončí sezení na něm. Aplikace
    pak **Ověřit přednostně** u údaje po obnovení znovu nenabídne; dřív ho nabízela znovu. Platí i pro celou osobu
    ([S7.4](#S7.4)).
- **Hlídá kód:**
  - ověření vyžádané člověkem jde ve frontě výzkumu první ([R2](R2-lines-and-queue.md));
  - **Ověřit** se nabízí jen u stromu napojeného na výzkum, když most běží a výzkum ověřování umí ([S7.9](#S7.9));
  - jméno, pohlaví, rozvod a ostatní události se neověřují. **Od aplikace 3.31.0 s výzkumem 1.36.0** se ověřuje
    i jméno ([S7.10](#S7.10));
  - **Ověřit přednostně** se nenabízí u údaje, o jehož ověření už požádal člověk (je první ve frontě), u údaje, který
    čeká na snímky nebo na svolení archivu, u prvního na řadě a když výzkum pořadí údaje neuvádí. Úkol, na kterém
    agent právě pracuje, výzkum nepřeřadí.
- **Hranice:** strom bez výzkumu má v bublině místo akce řádek „S výzkumem předků AI agent údaj ověří v matrikách
  sám.“ Když výzkum neodpoví: „Ověření se nepodařilo spustit, výzkum neodpovídá.“; když není co ověřit: „Výzkum tu
  teď nemá co ověřit.“ Když výzkum ověření odmítne, řekne bublina proč, například že výzkum je archiv, že údaj už
  nemá, nebo že je teď zaneprázdněný.
- **Ovládání:** aplikace: karta osoby → značka údaje → **Ověřit** (nebo **Ověřit přednostně**) → **Spustit
  ověření**. Terminál: `strom verify facts P…|F…|E… [--fact …] [--dry-run]`.
- **Platí od:** výzkum 1.30.0, aplikace 3.26.0
- **Od aplikace 3.31.0:** náhled místo „Běží na pozadí výzkumu. Výsledek se ukáže u údaje.“ říká „Ověří se při práci
  výzkumu. Výsledek se ukáže u údaje.“ Ověření nečeká na pozadí, vezme ho sezení výzkumu.

<!-- zdroj: app:f19d34cb strings.ts verify.previewNote (065 K7.3) · app:7cf409bd src/verify-offer.ts verifyOffer (prioritize: pending wait, position > 1, step, researchVerifies) · src/verify-ui-model.ts factOffer (čekání spuštěné tady: position null) · src/ui/verify-ui.ts (tlačítko prioritize → verifyOpenPreview; verifyStart: pozice z odpovědi) · strings.ts verify.prioritize, verify.pending · research:a4a2f6c0 src/core/verify.ts verifyAsk (držený úkol → queueAt next; doing nebo už next beze změny), verifyWait (wait / asked / images / permission, position) · app:7b0471f8 src/verify-offer.ts verifyOffer (Verify jen u nedoložených, s feature verify, ne archiv, ne čekající; cost low/high) · src/verify-ui-model.ts verifyFactKind (BIRT, BAPM, MARR, DEAT, BURI) · strings.ts verify.btn, previewHead, what, how, estimate1, howRead, howSearch, costLow, costHigh, sessions, previewNote, previewNoteSearch, start, pending, failed, nothing, noResearch · app:669c08f0 strings.ts verify.busy, locked, whyArchive, whyRetracted, whyGone, whyMerged, whyOld, whyRefused (odmítnutí podle kódu) · research:6c6e7c3b strom help verify facts (první ve frontě; bez přečteného originálu se záznam hledá) · research:4ac323ef src/core/verify.ts askedFor (úkol přeřazený člověkem, queueAt next, do konce sezení na něm → asked v souboru, /status, verify status) · app:src/verify-offer.ts (asked: Verify first se nenabízí) · CHANGELOG.cs.md 1.31.0 -->

<a id="S7.4"></a>
## S7.4 Ověřit údaje u osoby

Všechny neověřené údaje jedné osoby se dají poslat k ověření najednou: tlačítkem **Ověřit údaje (N)** v kartě osoby
a v bublině značky na kartičce, nebo položkou **Ověřit údaje · N** v nabídce osoby.

- **Kde:**
  - karta osoby: tlačítko **Ověřit údaje (N)** nad oddílem **Události**. Když osoba nemá co nabídnout k ověření, ale
    její údaje čekají na ověření, je tam místo tlačítka „N údajů čeká na ověření“; jinak tam není nic;
  - bublina značky na kartičce ve stromu ([S7.2](#S7.2)): **Ověřit údaje (N)**, stejně jako v kartě osoby;
  - nabídka osoby: **Ověřit údaje · N**, při ověřování **Ověřuje se · N**.
- **Okno Ověřit údaje osoby:** „{jméno} · N neověřených údajů“, seznam údajů k zaškrtnutí, u každého **levné** nebo
  **dražší**, „Odhad: {n} levné, {n} dražší“ („Levné = přečíst známý záznam. Dražší = záznam se teprve hledá.“)
  a tlačítko **Ověřit (N)** podle zaškrtnutých. Po spuštění „N údajů je zařazeno k ověření.“ a položka v nabídce
  ukazuje **Ověřuje se · N**.
- **Ověřit přednostně pro celou osobu:** když osoba nemá co nabídnout k ověření a některý její údaj čeká dál ve
  frontě tak, jak ho výzkum zařadil sám, je v nabídce osoby pod **Ověřuje se · N** položka **Ověřit přednostně**
  a v bublině značky na kartičce pod „N údajů čeká na ověření“ tlačítko **Ověřit přednostně**. Otevře náhled osoby
  s tímto titulkem; po spuštění dá výzkum úkoly s čekajícími údaji osoby na začátek fronty ([S7.3](#S7.3)). Karta
  osoby má dál jen řádek „N údajů čeká na ověření“.
- **Hlídá kód:** N je přesně to, co výzkum vezme: údaje osoby a jejích rodin, které výzkum zná (i údaje už doložené
  jiným čtenářem), kromě potvrzených člověkem, čekajících na ověření, jména a pohlaví. Počet v nabídce, v okně a ve
  zprávě po spuštění je stejný.
  - **Od aplikace 3.31.0 s výzkumem 1.36.0:** N počítá i jméno ([S7.10](#S7.10)).
  - **Od aplikace 3.30.0:** jen narození, křest, sňatek, úmrtí a pohřeb. Bydliště, povolání a jiné údaje se ověřují
    přes **Ověřit** u údaje. Když by výzkum pro celou osobu vzal i jiné údaje, pošle aplikace k ověření každý
    zaškrtnutý údaj jmenovitě. Do 3.29.0 i bydliště a povolání.
- **Hranice:** tlačítko i položka se ukážou jen s běžícím mostem výzkumu ([S7.9](#S7.9)) a jen tehdy, když aspoň
  jeden údaj osoby nabízí **Ověřit**.
- **Ovládání:** aplikace: karta osoby → **Ověřit údaje (N)** nad **Událostmi**; bublina značky na kartičce →
  **Ověřit údaje (N)** nebo **Ověřit přednostně**; nabídka osoby → **Ověřit údaje · N**, nebo **Ověřit přednostně**
  pod **Ověřuje se · N**; pak v okně **Ověřit (N)**. Terminál: `strom verify facts P…`.
- **Platí od:** výzkum 1.30.0, aplikace 3.26.0
- **Od aplikace 3.31.0:** pod odhadem v okně stojí „Levné = přečíst známý záznam. Dražší = záznam se teprve hledá.
  Ověří se při práci výzkumu, výsledek se ukáže u údajů.“ (dřív „Běží na pozadí výzkumu“).
- **Od aplikace 3.35.0 s výzkumem 1.40.0:**
  - **Ověřit údaje (N)** v kartě osoby a v bublině, **Ověřit údaje · N** v nabídce i počet v okně počítají totéž:
    neověřené údaje osoby včetně jména, bez doložených a potvrzených člověkem;
  - doložený údaj je v okně nezaškrtnutý s „už doloženo · znovu přečíst“. Údaj, který výzkum už ověřil podle týchž
    záznamů a od té doby se nezměnil, je nezaškrtnutý s „ověřeno {datum}: zůstává“ nebo „ověřeno {datum}: doloženo“,
    důvodem a „znovu přečíst“. Zaškrtnutý řádek se přečte znovu;
  - když už není co ověřit, okno říká „Vše je už ověřené; zaškrtnutý řádek se přečte znovu.“ a **Ověřit** jde až po
    zaškrtnutí. Žádost, ze které se nic nezařadí, nic nezaloží („Vše je už ověřené, nic se nezařadilo.“);
  - údaj z rodokmenu, který výzkum ověřil a nechal, má v bublině „Zůstává z rodokmenu · výzkum ověřil {datum}“
    a důvod;
  - výzkum u osoby bere i jméno, když není potvrzené ani doložené. Doložené a už ověřené údaje vynechá; přečte je jen
    s `--again` (aplikace ho pošle, když jsou zaškrtnuté všechny řádky). Stejná žádost znovu bez nových pramenů nic
    nezaloží. Jeden jmenovaný údaj se přečte vždy;
  - se starším výzkumem, který jméno v odpovědi nevrací, je v okně řádek „Jméno: ověřit u jména ›“: otevře **Ověřit**
    u jména v kartě osoby ([S7.10](#S7.10)).
- **Ovládání (terminál) od výzkumu 1.40.0:** `strom verify facts P… --dry-run` vypíše i vynechané údaje (doložené,
  ověřené s datem, výsledkem a důvodem); `strom verify facts P… --again` je přečte znovu.

<!-- zdroj: app:f19d34cb strings.ts verify.estimateNote (065 K7.3) · app:7cf409bd src/ui/verify-person-ui.ts personVerifyMenu (pending + prioritize), verifyCardTipActions (st-verify-first), renderPersonVerifyRow (jen pending řádek), showVerifyPersonDialog prioritize (titulek verify.prioritize) · src/ui/card-signals-ui.ts signal-verify-first · src/ui/context-menu.ts · research:a4a2f6c0 src/core/verify.ts verifyAsk (osoba: držené úkoly na začátek) · app:7b0471f8 src/verify-ui-model.ts personVerifyAskCount · strings.ts verify.menu, menuPending, personTitle, estimate, startN, bulkStarted · app:7eb903a3 src/ui/verify-person-ui.ts renderPersonVerifyRow, personVerifyMenu (karta osoby nad #events-section; jinak personPending), verifyCardTipActions · strings.ts verify.personBtn, personPending, events.title · dirigent:prace/1109-app-jeden-rodic/karta.md Výsledek (6f58068a: menu = náhled = toast; i bydliště, i doložené) · app:0fbda127 src/verify-ui-model.ts PERSON_VERIFY_KINDS, personVerifyAskCount, src/ui/verify-person-ui.ts others (start po údajích) -->
<!-- zdroj: 3.35.0: app:e86314e1 src/verify-ui-model.ts personVerifyAskFacts (jméno ano, proven ne), src/research-verify.ts VerifyLeft, VerifySeen, verifyRequestBody again (jen s verify.seen), src/ui/verify-person-ui.ts (řádky name, proven, seen; vfy-all-done; again při všech zaškrtnutých) · strings.ts verify.provenAgain, seenAt, readAgain, nameRow, allDone, allDoneToast, reasonHead · e2e/verify-k062.spec.ts · 1.40.0: research:1.40.0 src/commands/verify.ts verify facts --again, left (proven|seen), verify.seen, verified.mark · strom help verify facts · CHANGELOG.cs.md 1.40.0 · dirigent:spec/066 K7.3–K7.5 · prace/1202-app-k062-overit-udaje, 1202-vyzkum-k062-overit-jmeno · K062 -->

<a id="S7.5"></a>
## S7.5 Ověřit údaje ve stromu

Ověření podle originálů jde spustit pro celou linii, rod, nebo celý strom. Okno **Ověřit údaje ve stromu** ukáže
rozsah, pořadí a odhad ceny předem a ověřuje jen neověřené údaje (pravděpodobné, možné, vodítko, z rodokmenu).

- **Kde:** **Ověřit údaje ve stromu…** v oddílu **Ověřování** v Co ví výzkum ([S3](S3-what-the-research-knows.md)),
  v nabídce výzkumu a na kartě **Co teď** po importu jako **Ověřit údaje v pramenech**
  ([S6.4](S6-tree-from-another-program.md#S6.4)).
- **Volby:**
  - **Rozsah**: **Linie: {jméno}**, **Rod {příjmení}**, **Celý strom**;
  - **Pořadí**: **Nejbližší předci první**, **Nejdřív nejslabší doložení**, **Nejdřív nejdéle neověřené**;
  - **Nejdřív vyzkoušet na 5 osobách**: „Po 5 osobách se ověřování zastaví a ukáže výsledek.“ Tlačítko je pak
    **Vyzkoušet na 5**, jinak **Ověřit (N)**.
- **Hlídá kód:**
  - bere narození, křest, sňatek, úmrtí a pohřeb s citací originálu, které člověk nepotvrdil; i doložené (přečte je
    další čtenář), kromě těch, které už ověřil současný model; a vodítka z rodokmenu jiného programu i z rodokmenu
    z aplikace Strom, která nikdo nezměnil (záznam se hledá);
  - nikdy žijící osoby (narozené před méně než 100 lety bez zapsaného úmrtí);
  - jeden úkol na osobu (sňatek na rodinu), s nízkou prioritou, po práci na liniích;
  - spustit smí jen člověk: v aplikaci, nebo u svého terminálu. Agent smí jen `--dry-run` (kolik a za kolik).
- **Zastavit:** oddíl **Ověřování** ukazuje „Čeká na ověření: N údajů · ověřují se postupně, nejbližší předci
  první“ a **Zastavit** („Ověřování zastaveno.“). Zastavení zahodí úkoly, které ještě nikdo nezačal; začaté doběhnou.
  Zahozené údaje se samy znovu nezařadí, jen s novou citací originálu nebo na nové vyžádání.
- **Ovládání:** aplikace: viz výše. Terminál: `strom verify bulk --scope line|lineage|tree [--of G…|P…]
  [--order ancestors|weakest|oldest] [--try N] [--budget …] [--dry-run]`, `strom verify status`,
  `strom verify stop [--bulk]`.
- **Platí od:** výzkum 1.30.0, aplikace 3.26.0
- **Od aplikace 3.31.0 s výzkumem 1.36.0:** zkouška jde na začátek fronty a hláška po spuštění nabídne **Zpracovat
  hned** ([S7.5.1](#S7.5.1)). Okno pod odhadem říká „Ověří se při práci výzkumu; průběh a zastavení v „Co ví výzkum ›
  Ověřování“.“ Řádek „Čeká na ověření“ má **Ukázat ve frontě** ([S4.2.4](S4-research-from-the-app.md#S4.2.4)).

<!-- zdroj: app:f19d34cb, 53ef9cbe (065 K7.1–K7.4) · app:7b0471f8 src/ui/verify-person-ui.ts verifyRowsHtml, treeVerifyBlock, showVerifyBulkDialog · src/ui/research-actions-ui.ts:371 (nabídka výzkumu) · src/import-next.ts IMPORT_NEXT_VERIFY_FEATURES ['verify.bulk'] · src/verify-ui-model.ts VERIFY_TRY_PEOPLE 5 · strings.ts verify.bulkRow, bulkRowSub, bulkTitle, bulkSub, scope, order, scopeLine, scopeSurname, scopeTree, orderAncestors, orderWeakest, orderOldest, tryFirst, tryFirstSub, tryN, startN, bulkNote, section, pendingRow, pendingRowSub, stop, stopped · research:6c6e7c3b strom help verify bulk, verify stop, verify status · src/core/verify.ts (žijící) · research:94d75934 src/core/verify.ts verifyBulk (origin import nebo tree → search) -->

<a id="S7.5.1"></a>
### S7.5.1 Zkouška na začátku fronty a Zpracovat hned

Zkouška **Nejdřív vyzkoušet na 5 osobách** jde ve frontě výzkumu na začátek, jako **Ověřit** u osoby. Když výzkum
zrovna nepracuje, aplikace nabídne zpracovat ji hned.

- **V okně:** pod volbou zkoušky stojí „Úkoly jdou na začátek fronty výzkumu. Po 5 osobách se ověřování zastaví
  a ukáže výsledek.“ a pod odhadem „Ověří se při práci výzkumu; průběh a zastavení v „Co ví výzkum › Ověřování“.“
- **Po spuštění** řekne hláška, kdy se zkouška zpracuje:
  - výzkum pracuje: „12 údajů k ověření je další na řadě ve frontě výzkumu.“;
  - výzkum nepracuje: „12 údajů k ověření je na začátku fronty. Výzkum teď nepracuje.“ s **Zpracovat hned**
    (značka AI a terminálu, [S4.5.1](S4-research-from-the-app.md#S4.5.1)); hláška stojí 15 s a jde zavřít;
  - jinak (výzkum neumí práci na vybraných úkolech, nemá nastaveného agenta, nebo neřekl, zda pracuje): „12 údajů
    k ověření je na začátku fronty; ověří se při příští práci výzkumu.“
- **Zpracovat hned** otevře terminál výzkumu jako **Pracovat na frontě…** ([S4.2.3](S4-research-from-the-app.md#S4.2.3)):
  „Tyto úkoly, v tomto pořadí:“, pak „Každý úkol jedno sezení (N sezení), pak konec; co se nedokončí, vrátí se do
  fronty.“ Spustí se až na **ano** ([R7.1.2](R7-when-the-agent-works.md#R7.1.2)).
- **Hlídá kód:**
  - úkoly zkoušky dostanou ve frontě místo jako ruční **hned** ([R2.3.1](R2-lines-and-queue.md#R2.3.1)); vezme je
    příští sezení. Zbytek rozsahu bez zkoušky jde dál až po práci na liniích ([S7.5](#S7.5));
  - dvě zkoušky po sobě jdou v pořadí zadání, starší první;
  - terminál vezme jen úkoly, které ještě čekají a nikdo na nich nepracuje; ostatní vynechá („Úkoly z odkazu, které
    už nečekají (hotové, vzaté zpět nebo je má jiný), vynechány: N.“). Když nečeká žádný, nic se nespustí.
- **Kde je průběh:** Co ví výzkum › **Ověřování** („Čeká na ověření: N údajů“, **Zastavit**, **Ukázat ve frontě**),
  ve **Frontě** druh **Ověřování** ([S4.2.4](S4-research-from-the-app.md#S4.2.4)); terminál `strom verify status`.
- **Hranice:** se starším výzkumem jde zkouška po práci na liniích jako ostatní úkoly ověřování a hláška říká
  „N údajů je zařazeno k ověření.“
- **Ovládání:** aplikace: **Ověřit údaje ve stromu…** → **Nejdřív vyzkoušet na 5 osobách** → **Vyzkoušet na 5** →
  hláška → **Zpracovat hned**. Terminál: `strom verify bulk --scope … --try N` („zkouška, na začátku fronty: vezme
  ji příští sezení“).
- **Platí od:** aplikace 3.31.0, výzkum 1.36.0
- **Od aplikace 3.38.0 (výzkum 1.43.0):** **Zpracovat hned** otevře okno spuštění zúžené na úkoly zkoušky: nadpis
  s jejich počtem, bez **Automaticky** a **Jen 5 úkolů**, **Jako první přijde** s jejich prvním úkolem a **Další (n)**, blok
  **Agent** s volbou agenta, modelu a důkladnosti pro tento běh ([S4.2.3](S4-research-from-the-app.md#S4.2.3))
  a **Spustit** (značka AI a terminálu). Teprve to otevře terminál jako dřív. Se starším výzkumem otevře terminál
  jedno kliknutí jako dřív. Na zařízení je blok **Agent** v listu, pole pod sebou.

<!-- zdroj: app:fb6f4fff src/ui/verify-person-ui.ts processNow → okno spuštění s tasks (nadpis s počtem, bez Automaticky a Jen N, Jako první přijde + Další, do=tasks&task= jen se změněnými poli), src/ui/research-ui.ts (bez run.choose jedno kliknutí), list zařízení (blok Agent, 3 pole 44 px pod sebou), Zkusit znovu stejný odkaz, okno Přehledu předá volbu hlavnímu · dirigent:spec/181 -->
<!-- zdroj: dirigent:spec/065-spolehlivost-a-znovu-overeni K7.1–K7.3 · prace/1119-app-065-p7, 1119-research-065-p7-drobnosti · app:f19d34cb src/ui/verify-person-ui.ts (tryHead: verify.tryFirst → tryFirstSubHead; bulkNote(knowsTitle › section); showVerifyBulkStarted: BULK_PROCESS_MS 15 s, closable, activeResearchNoAgent, work do=tasks workTasks, researchLinkFlags) · src/research-verify.ts verifyBulkStartedKind (plain / next / head / process: working false, work.tasks, workTaskIds) · src/verify-ui-model.ts VERIFY_TRY_PEOPLE 5 · strings.ts verify.tryFirstSubHead, bulkNote, bulkStartedIdle, bulkStartedNext, bulkStartedHead, processNow, bulkStarted · research:7116bb60 src/core/verify.ts verifyBulk (try → priority 3, queueAt next, first), src/commands/verify.ts (working), src/cli/menu-links.ts workOn (jen open a nedržené, asks výchozí ne, run --task), src/core/links.ts (task= jen s do=tasks, 1–100) · cs.json ui.verify.bulk.first, ui.link.work.picked.head, ui.link.work.picked, ui.link.work.picked.gone, ui.link.work.picked.none · CHANGELOG.cs.md 1.36.0 (dvě zkoušky v pořadí zadání) -->

<a id="S7.6"></a>
## S7.6 Ověřování samo ve frontě výzkumu

Údaj, který cituje originál záznamu a zůstal pravděpodobný nebo možný, se ověří podle něj sám: výzkum ho zařadí do
fronty, aniž by o to kdo žádal.

- **Hlídá kód:**
  - fronta se doplňuje po plánování každého sezení a po `strom sync`;
  - bere narození, křest, sňatek, úmrtí a pohřeb osob napojených na strom, mimo vedlejší větve, ne žijících; v Archivu
    Stromu nikdy;
  - jeden úkol na osobu (sňatek na rodinu), po práci na liniích; po každých 5 sezeních jde jeden úkol ověření
    dopředu (nejbližší předek první);
  - údaj ověřený, ponechaný s důvodem, potvrzený nebo snížený se znovu nezařadí, jen s novou citací originálu nebo na
    vyžádání člověka;
  - úkol, který čeká na snímky nebo na svolení archivu, čeká jako každý jiný
    ([R6.2.1](R6-awaiting-action.md#R6.2.1), [R6.3.1](R6-awaiting-action.md#R6.3.1)).
- **Kde je vidět počet:** `strom check` („pozn.: N údajů s citací originálu čeká na ověření podle něj → strom verify
  status“), řádek `strom doctor` **ověření podle originálů** („N údajů s citací originálu čeká na ověření, ověřují se
  postupně“), `strom stats`, `strom verify status` (**Ověření podle originálů**: čeká, z toho vyžádáno, čeká na
  stažení skenů, čeká na povolení archivu; ověřeno a ponecháno s důvodem; potvrzeno podle skenu; a proč který údaj
  vypadl z výběru) a v aplikaci oddíl **Ověřování** ([S7.5](#S7.5)).
- **Platí od:** výzkum 1.30.0

<!-- zdroj: research:6c6e7c3b src/core/verify.ts (záhlaví: sweep po plánování, po strom sync, VERIFY_EVERY 5, jen napojené, mimo vedlejší větve, ne žijící, ne archiv, bez znovuzařazení) · cs.json ui.check.verify, ui.doc.verify, ui.stats.verify, ui.verify.status.* -->

<a id="S7.6.1"></a>
### S7.6.1 Jednorázová oprava starších výzkumů

Výzkum založený před verzí 1.30.0 má údaje s citací originálu, které nikdo podle originálu neověřil. Oprava **Údaje
k ověření podle originálů** je jednou zařadí k ověření.

- **Hlídá kód:**
  - oprava proběhne sama jednou, při prvním spuštění nové verze po záloze výzkumu; pak se podobné údaje zařazují
    průběžně ([S7.6](#S7.6));
  - jen úkoly: na údajích se nic nemění. „Nic se nedoloží bez pohledu na originál; žádná hodnota se nepřepíše.“;
  - `strom fixes undo verify-originals` zahodí úkoly, které nikdo nezačal; začaté nebo hotové zůstanou;
  - v Archivu Stromu se jen poznamená, že proběhla.
- **V aplikaci:** po aktualizaci výzkumu jednou zpráva „N údajů s originálem čeká na ověření, ověřují se postupně.“
- **Ovládání:** terminál: `strom fixes` (seznam oprav a co udělaly), `strom fixes undo verify-originals`.
- **Platí od:** výzkum 1.30.0, aplikace 3.26.0

<!-- zdroj: research:6c6e7c3b src/commands/fixchecks.ts VERIFY_ORIGINALS (Applied by itself once, at the first start of this strom after its backup; agentWork) · src/commands/fixes.ts "verify-originals" (undo: nobody started) · cs.json ui.fixes.verify-originals.name, .does, .not · app:7b0471f8 strings.ts verify.queuedToast -->

<a id="S7.7"></a>
## S7.7 Výsledek ověření

Sezení, které údaj ověřuje, si otevře snímek záznamu a přečte ho. Výsledek je jeden ze dvou: údaj je podle snímku
doložený, nebo zůstal, jak byl, s důvodem.

- **Hlídá kód:**
  - doložit jde jen s přečteným snímkem; bez pohledu na originál se nic nedoloží;
  - ponechaný údaj má důvod, který aplikace ukáže v bublině („Zůstává {stupeň} · výzkum ověřil {datum}“);
  - ověření žádnou hodnotu nepřepíše. Když záznam říká něco jiného, vznikne návrh nebo rozpor k rozhodnutí člověka
    ([S6.3](S6-tree-from-another-program.md#S6.3), [R5](R5-conflicts.md)); údaj zapsaný nebo potvrzený člověkem
    agent nikdy nezmění;
  - výsledek zapíše jen sezení, které úkol ověření dělá (`strom verify done`).
- **Proč:** agent dokládá, člověk potvrzuje. I shoda dvou čtenářů je čtení AI; jistotu dá až člověk se skenem
  ([S7.8](#S7.8)).
- **Platí od:** výzkum 1.30.0, aplikace 3.26.0

<!-- zdroj: research:6c6e7c3b strom help verify done (--proven --image | --kept --reason, jen uvnitř sezení) · cs.json ui.fixes.verify-originals.not · app:7b0471f8 strings.ts verify.reasonHead -->

<a id="S7.8"></a>
## S7.8 Potvrdit podle skenu: potvrzení člověkem

Nejsilnější značku dá člověk: podívá se na sken záznamu, porovná ho s údajem a v bublině značky klikne **Potvrdit
podle skenu**. Údaj je pak **Potvrzeno** (✓) a bublina místo akce ukazuje stav „✓ Potvrzeno podle skenu {datum}“
a **Vzít zpět**.

- **Hlídá kód:**
  - **Potvrdit podle skenu** se nabízí jen u údaje s pramenem: s citací, nebo se záznamem, ze kterého výzkum hodnotu
    přečetl. Údaj bez pramene ho nemá: není podle čeho potvrdit;
  - potvrzuje se hodnota, kterou člověk vidí. Když ji výzkum mezitím změnil, nic se nepotvrdí: bublina se zavře,
    aplikace řekne „Údaj se mezitím změnil, nic se nepotvrdilo. Potvrdit jde jen aktuální hodnotu z výzkumu.“ a načte
    aktuální verzi výzkumu (strom se změnami, které výzkum ještě nemá, se nejdřív zeptá **Načíst verzi výzkumu?**).
    Hodnota změněná v aplikaci a ještě neposlaná se k potvrzení nepošle; bublina řekne totéž;
  - **Vzít zpět** potvrzení zruší („Potvrzení vzato zpět“); údaj má pak zase stupeň, který měl;
  - potvrzení platí jen pro potvrzenou hodnotu: změna údaje ho ukončí, a když se hodnota vrátí, platí zase;
  - potvrzený údaj agent nikdy nezmění, jen navrhne ([S6.3](S6-tree-from-another-program.md#S6.3));
  - strom bez výzkumu: potvrzení drží aplikace sama, u údaje, který cituje pramen, když strom jde upravovat.
    Potvrzení i jeho vzetí zpět přejde se stromem do výzkumu, i přes soubor GEDCOM;
  - potvrzení, které drží aplikace, je změna stromu: má krok zpět („potvrzení údaje u {jméno} podle skenu“, „vzetí
    zpět potvrzení u {jméno}“) a zápis v historii změn („Údaj u {jméno} potvrzen podle skenu“, „Potvrzení podle skenu
    vzato zpět: {jméno}“);
  - strom napojený na výzkum: potvrzení zapíše výzkum přes most, jen když most běží a výzkum to umí; jméno a pohlaví
    se tu nepotvrzují. **Od aplikace 3.31.0 s výzkumem 1.36.0** se potvrzuje i jméno ([S7.10](#S7.10));
  - **od aplikace 3.31.0:** potvrzený údaj, který má dál hodnotu z rodokmenu jiného programu, má pod potvrzením
    řádek „Převzato z rodokmenu {program}, soubor {datum}“: odkud hodnota přišla, zůstává vidět;
  - v terminálu potvrzuje jen člověk u svého terminálu: `strom verify confirm E… [--undo]`. Agentovi `strom`
    potvrzení odmítne.
- **Hranice:** strom napojený na výzkum, jehož most neběží: od aplikace 3.30.0 nabídne **Potvrdit podle skenu**
  a **Vzít zpět** u údaje, který výzkum zná pod svým číslem. Potvrzení i jeho vzetí zpět drží aplikace a do
  výzkumu dojdou s nejbližším předáním stromu. U údaje bez čísla výzkumu jde bez mostu jen vzít zpět potvrzení,
  které drží aplikace. Do 3.29.0 bez mostu ani jedno. Když výzkum potvrzení odmítne, řekne bublina proč, například
  že výzkum je archiv, nebo že ho drží jiná relace; „Nezměněno, výzkum neodpovídá.“ jen tehdy, když neodpoví.
- **Proč:** jistota o údaji vzniká tím, že člověk sám vidí záznam. Ověření agentem je čtení AI; ✓ říká, že záznam
  viděl člověk. Potvrzený přepis ([A3.1.1](A3-evidence-in-the-app.md#A3.1.1),
  [R3.4.1](R3-verification-and-citation.md#R3.4.1)) potvrzuje text záznamu, **Potvrdit podle skenu** údaj osoby.
- **Ovládání:** aplikace: karta osoby → značka údaje → **Potvrdit podle skenu** / **Vzít zpět**. Terminál:
  `strom verify confirm E…`, `strom verify confirm E… --undo`.
- **Platí od:** výzkum 1.30.0, aplikace 3.26.0

<!-- zdroj: app:7b0471f8 src/verify-offer.ts (human → Vzít zpět; bez výzkumu scan u citovaného; ve stromu výzkumu scan jen s researchConfirms) · src/verify.ts factConfirmation/researchConfirmation (platí jen s nezměněnou hodnotou) · src/verify-ui-model.ts (jméno, pohlaví bez scan ve stromu výzkumu) · strings.ts verify.scan, undo, undone, confirmedAt · app:7eb903a3 src/ui/verify-ui.ts (✓ jen u stavu, akce bez ✓; verifyConfirm: bez mostu DataManager.confirmFact) · src/data.ts confirmFact/unconfirmFact (undo.confirmFact, unconfirmFact, auditLog.confirmedFact, unconfirmedFact) · strings.ts verify.scan, confirmedAt · CHANGELOG.cs.md 3.26.0 · dirigent:test/vysledek-1109-zaver-c-potvrzeni.md (N2: bez mostu ✓ ani Vzít zpět ve stromu výzkumu) · prace/1109-app-potvrzeni-zmena · research:6c6e7c3b strom help verify confirm (jen uživatel, most; mimo něj requireHuman) · app:669c08f0 src/verify-offer.ts verifyOffer (scan jen se source: citace nebo záznam, ze kterého výzkum četl), src/verify.ts factConfirmMark (3 _TXT; changed), src/ui/verify-ui.ts verifyConfirm (409 confirm.changed → zavřít bublinu, toast, researchLoadNewer; změněno tady → jen důvod), strings.ts verify.confirmChanged, confirmLocked, confirmBusy, confirmFailed, sync.loadTitle · research:94d75934 POST /facts/confirm {txt} → 409 confirm.changed, feature facts.confirm.value · app:0fbda127 src/verify-offer.ts researchConfirms (offline), verifyOffer (offline bez eid: scan ne, undo jen confirmedBy app; scanViaBridge/undoViaBridge ne offline), src/verify-ui-model.ts PERSON_VERIFY_KINDS (BIRT, CHR, BAPM, MARR, DEAT, BURI), personVerifyAskCount, src/ui/verify-person-ui.ts others (start po údajích), CHANGELOG.cs.md 3.30.0 „Spolehlivost údajů“ -->

<a id="S7.9"></a>
## S7.9 Co jde s mostem a co bez něj

| | Strom napojený na výzkum, most běží | Strom napojený na výzkum, most neběží | Strom bez výzkumu |
|---|---|---|---|
| Značky u údajů a na kartičce | ano | ano, stejné jako s mostem (podle posledního stavu ze souboru) | ano, z importu a z citací |
| **Ověřit**, **Ověřit přednostně**, **Ověřit údaje · N**, **Ověřit údaje ve stromu…** | ano | ne | ne (řádek o výzkumu předků) |
| **Potvrdit podle skenu**, **Vzít zpět** | ano, zapíše výzkum | od aplikace 3.30.0 ano u údaje s číslem výzkumu, drží aplikace do předání stromu ([S7.8](#S7.8)) | ano, drží aplikace |
| **Zastavit** ověřování | ano | ne; `strom verify stop` v terminálu | – |
| Ověřování ve frontě výzkumu | běží | běží (výzkum na aplikaci nečeká) | – |

- **Hlídá kód:** výzkum ověřuje i bez aplikace: v terminálu jdou `strom verify facts`, `strom verify bulk`,
  `strom verify status`, `strom verify stop` a (jen člověk) `strom verify confirm`. Most výzkumu:
  [S1.1](S1-connecting-app-and-research.md#S1.1).
- **Platí od:** výzkum 1.30.0, aplikace 3.26.0

<!-- zdroj: app:7b0471f8 src/verify-offer.ts (feature verify a facts.confirm jen ze stavu výzkumu přes most) · dirigent:test/vysledek-1109-zaver-c-potvrzeni.md (N2) · research:6c6e7c3b strom help verify · app:0fbda127 researchConfirms offline -->

<a id="S7.10"></a>
## S7.10 Jméno jako údaj

Jméno osoby má značku jako narození nebo úmrtí: jak jisté je podle zápisů, které ho dokládají, a zda ho potvrdil
člověk. Jde ho ověřit i potvrdit podle skenu. Stupeň jména určuje výzkum ([R10.5.2](R10-people-and-hypotheses.md#R10.5.2)).

- **Kde:**
  - karta osoby: značka u **Jméno** a **Příjmení** (jméno z rodokmenu změněné jen zčásti má značku jen u části, která
    je z rodokmenu); bublina značky jako u údaje ([S7.1](#S7.1));
  - kartička ve stromu: jméno je jedním ze tří údajů, ze kterých je jedna značka ([S7.2](#S7.2)). Po potvrzení nebo
    jeho vzetí zpět přes most se značka kartičky změní hned;
  - jméno po sňatku má tichou značku u **Příjmení po sňatku**: bez bubliny a bez akcí a do značky kartičky
    nevstupuje.
- **Akce u jména** (strom napojený na výzkum, který jméno umí):
  - **Ověřit** s náhledem jako u údaje ([S7.3](#S7.3)). Když výzkum jméno ověří spolu se zápisem narození nebo křtu,
    náhled to řekne: „Ověří se spolu s narozením.“, „Ověří se spolu se křtem.“, u narození nebo křtu „Ověří se spolu
    se jménem.“;
  - **Potvrdit podle skenu** a **Vzít zpět** jako u údaje ([S7.8](#S7.8)); jméno změněné od načtení stromu se
    nepotvrdí;
  - **Ověřit údaje (N)** u osoby jméno počítá ([S7.4](#S7.4));
  - když značku kartičky drží jméno, nabídne bublina značky odkaz **Jméno v kartě osoby ›**: otevře kartu osoby
    s bublinou jména.
- **Hlídá kód:**
  - stupeň jména bere aplikace jen ze souboru výzkumu; sama nic nedopočítává ani nepřevádí
    ([R10.5.3](R10-people-and-hypotheses.md#R10.5.3));
  - do značky kartičky se počítá jen jméno totožnosti osoby ([R10.5.2](R10-people-and-hypotheses.md#R10.5.2));
  - strom napojený na výzkum, jehož most neběží: jméno s číslem výzkumu jde potvrdit podle skenu; potvrzení drží
    aplikace a do výzkumu dojde s nejbližším předáním stromu ([S7.8](#S7.8));
  - strom bez výzkumu: jméno s pramenem potvrdí aplikace sama, jako ostatní údaje;
  - jméno po sňatku napsané v aplikaci jinak, nebo smazané, svůj stupeň ztratí;
  - když už žádný údaj osoby není jen z rodokmenu (každý je doložený nebo potvrzený), řádek o původu v kartě osoby
    říká „Údaje osoby přišly z {program} (soubor {datum}, načteno {datum}); žádný už není jen z rodokmenu.“
    ([S6.2](S6-tree-from-another-program.md#S6.2)).
- **Hranice:** se starším výzkumem, který jméno neumí, se nic nemění: jméno ve stromu výzkumu nemá **Ověřit** ani
  **Potvrdit podle skenu** a značka jména zůstává podle původu (třeba **Z rodokmenu**). Pohlaví se dál neověřuje
  ani nepotvrzuje.
- **Ovládání:** aplikace: karta osoby → značka u **Jméno** nebo **Příjmení** → **Ověřit** / **Potvrdit podle
  skenu** / **Vzít zpět**; bublina značky na kartičce → **Jméno v kartě osoby ›**. Terminál: `strom verify facts
  --fact P….N`, `strom verify confirm P….N [--undo]`.
- **Platí od:** aplikace 3.31.0, výzkum 1.36.0

<!-- zdroj: app:58e76958 src/ged-parser.ts (_STROM_STATUS, _STROM_EID P….N, _STROM_CONFIRMED pod NAME), src/reliability.ts factStatusOf (name → nameStatus), src/ui/person-reliability-ui.ts:126-145 (marriedNameStatus inert, fact name:married; jméno u input-firstname a lastname-label, fromParts GIVN/SURN), src/ui/fact-status.ts:200-203 personMarksLayout originHistory · app:bb1c6f0a src/verify-ui-model.ts verifyFactKind NAME, factOffer (nameOk: features name-status, nebo offline s eid; jinak ve stromu výzkumu nic), PERSON_VERIFY_KINDS NAME, verifyTogetherKind (NAME ↔ BIRT/BAPM/CHR), src/verify.ts NAME_STATUS_FEATURE, researchNameRef · strings.ts verify.kinds.NAME, verify.together · app:837ca7a4 src/ui/verify-person-ui.ts:293-310 verifyCardTipActions nameAtPerson, src/renderer.ts refreshCardStatus, src/data.ts (married name přepsaný → bez stavu) · CHANGELOG.cs.md 3.31.0 „Stav jména“ · research:8b92b3ae features name-status, POST /facts/confirm a /verify s P….N · research:0bbd1d22 src/core/stromapp.ts APP_READS_NAME_STATUS · dirigent:spec/066 K6.3, K6.5 · app:docs/ZADANI_VYZKUM_stav-jmena.md Odpověď aplikace -->

<a id="S7.11"></a>
## S7.11 Značky spolehlivosti ve výstupech

Stejnou značku jako v kartě osoby ([S7.1](#S7.1)) má údaj na stránce osoby, v knize rodu, na rodinných stránkách,
v uloženém HTML a v Dárku. Značka říká, kdo za hodnotou stojí. Pravidlo je pro všechna místa jedno: stupeň údaje;
ve stromu, který nezná původ údajů a má prameny, **Doloženo prameny** nebo **Bez pramene**; jinak žádná značka.

- **Legenda** **Co značky znamenají** („Značka u údaje říká, kdo za hodnotou stojí.“) ukazuje jen značky, které
  výstup má:

  | Značka | V legendě |
  |---|---|
  | **Potvrzeno** (✓) | potvrdil člověk |
  | **Doloženo** (●●) | doloženo AI ze záznamu, dva čtenáři shodně |
  | **Doloženo** (●○) | doloženo AI ze záznamu, jeden čtenář |
  | **Pravděpodobné**, **Možné**, **Vodítko** | výzkum zatím nedoložil (jeden řádek) |
  | **Z rodokmenu** (○○) | z rodokmenu, neověřeno |
  | **Bez pramene** | bez pramene |
  | **Doloženo prameny** (●●) | doloženo prameny |

  Výstup s otevřeným rozporem má navíc řádek „Rozpor: prameny se neshodují; u údaje stojí druhá hodnota a její
  pramen.“
- **Kde značka stojí:**
  - **stránka osoby** (okno i uložený soubor): u jména, narození, úmrtí, sňatku a událostí časové osy, přilepená
    k hodnotě; řádek původu osoby a legenda. V okně aplikace je značka tlačítko s bublinou (v režimu prohlížení
    bez akcí), ve výstupu text s celou větou v popisku. Okno se řídí **Nastavení → Karta osoby → Spolehlivost
    u údajů v kartě osoby**. Oddíl **Pro badatele** má skupinu **Doložení údajů** („Doloženo prameny: 12 z 20
    údajů“), počítanou jako ve výstupech;
  - **kniha rodu:** u jmen, u každého řádku údaje a u sňatku; list **Jak číst knihu** ([S7.11.1](#S7.11.1));
  - **rodinné stránky:** na stránkách osob; legenda na úvodu, patička každé stránky osoby na ni odkazuje;
  - **uložené HTML** (**Aplikace i s daty**): soubor nese značky s sebou a ukáže je podle sebe, ne podle Nastavení
    toho, kdo ho otevře ([A7.7](A7-book-pages-and-export.md#A7.7));
  - **Dárek:** aplikace, stránky a kniha balíčku; **Začít zde** má oddíl s legendou
    ([A7.9.4](A7-book-pages-and-export.md#A7.9.4)).
- **Přepínač Spolehlivost údajů** má každý výstup:

  | Výstup | Kde | Odkud začíná |
  |---|---|---|
  | Uložit stránku osoby | řádek **Spolehlivost údajů** | naposledy pro tento strom, jinak z Nastavení |
  | Kniha rodu | řádek **Spolehlivost, poznámky a údaje pro badatele** | **Pro rodinu** z Nastavení, **Pro badatele** zapnuto; pamatuje se pro strom |
  | Stránky rodu a stránky stromu | **Stránky osob** → **Spolehlivost údajů** | naposledy, jinak z Nastavení |
  | **Export… › Aplikace i s daty (HTML)** | **Spolehlivost údajů** za **Zdroje a citace** (jen HTML, ne rychlé uložení) | vždy z Nastavení |
  | **Darovat rodokmen** | krok **Co v balíčku bude**, platí pro celý balíček | naposledy pro tohoto příjemce, jinak z Nastavení; dávka má jednu hodnotu |

- **Nastavení:** **Nastavení → Data a soukromí → Spolehlivost údajů ve výstupech** (výchozí zapnuto): „Kniha, rodinné
  stránky, uložené HTML a Dárek ukazují u údajů, kdo za nimi stojí. Ve výstupu se to dá vypnout.“ Volba ve výstupu
  Nastavení nemění.
- **Vypnuto:** výstup značky ani legendu nemá. Uložené HTML a aplikace v Dárku pak do souboru nezapíšou stavy,
  původ, potvrzení, ověření ani importy údajů; hodnoty a citace zůstanou.
- **Hranice:** plakát, GEDCOM, kartička ve stromu, **Přehled stromu** a vějíř se nemění. Kartičku řídí
  **Doložení a spolehlivost** ([S7.2](#S7.2)).
- **Ovládání:** aplikace: **Nastavení → Data a soukromí → Spolehlivost údajů ve výstupech**; přepínač
  **Spolehlivost údajů** ve výstupu; **Nastavení → Karta osoby → Spolehlivost u údajů v kartě osoby** pro okno
  stránky osoby.
- **Platí od:** aplikace 3.37.0

<!-- zdroj: app:5c3df607 src/reliability.ts outputFactMark, personFactMarks, partnershipFactMarks · src/ui/fact-status.ts factMarkHtml (okno: button se status tip, out: span s title), outputLegendHtml (jen přítomné klíče, probable/possible/lead jeden řádek, conflict), FACT_MARK_KEYS · src/settings.ts isOutputReliability (!== false) · index.html output-reliability-setting (settings-group-data) · app:df3582fe src/person-page.ts (značka u jména, narození, úmrtí, sňatku, událostí; řádek původu, legenda), src/ui/person-page-ui.ts:1541 (saved?.reliability ?? Nastavení, getPersonPageExport) · app:141fe900 src/book-blocks.ts, src/book-options.ts:114–141 (Pro rodinu reliabilityDefault, Pro badatele true), src/book-memory.ts · app:3ccfe6ca src/family-pages.ts groups.reliability, src/family-pages-html.ts (legenda na úvodu, odkaz v patičce), src/ui/encryption-ui.ts exportReliabilityOn, setupExportReliability (jen html, ne quick), index.html export-content-reliability-row, privacy.ts applyReliability, DataManager.fileReliability · app:001ec1a6 src/ui/gift-tree-ui.ts (krok 4, giftTree.pkg.reliability), src/gift-memory.ts reliability, src/gift-cover.ts (#znacky), e2e browse-mode (bublina bez akcí) · strings.ts reliability.legend.*, legendIntro, help, outputReliability.setting, settingHint, label, book.dlg.reliability, notesRow, familyPages.groups.reliability, giftTree.pkg.reliability, personPage.research.certainty, sourced · SPEC.md 167 · dirigent:spec/167 §1–§4 -->

<a id="S7.11.1"></a>
### S7.11.1 Kniha: Jak číst knihu

Kniha se zapnutou spolehlivostí má za **Obsahem** list **Jak číst knihu**: „U údajů stojí malá značka. Říká, kdo za
hodnotou stojí: člověk, který ji ověřil, výzkum, který ji přečetl ze záznamu, nebo rodokmen, ze kterého byla
převzata.“, legendu, větu „Odkazy P1, P2… vedou do seznamu Prameny na konci knihy.“ a tabulku **Jak doložený je
strom**.

- **Tabulka** má sloupce **Značka**, **Kdo za údajem stojí**, **Údajů**, **Podíl** a nad sebou větu „Ze 120 údajů
  v knize má pramen 84 (70 %), 12 potvrdil člověk.“ Údaj bez značky má řádek „bez značky“.
- **Co se počítá:** každý údaj s hodnotou u osob knihy: jméno, narození, úmrtí a jejich události (ne pohlaví);
  sňatek, rozvod a události páru, každý pár jednou. Zástupné osoby se nepočítají. „Má pramen“ znamená, že údaj
  cituje pramen stromu. Stejná čísla dává téma **Doložení údajů** ve Statistikách
  ([A13.7](A13-tree-statistics.md#A13.7)).
- **Rozpor:** otevřený rozpor výzkumu stojí za údajem jako „◐ rozpor: {druhá hodnota} v P3“, se značkami nebo
  s **Údaji pro badatele**.
- **Hranice:** list zabere v knize jednu stranu navíc; bez spolehlivosti v knize není.
- **Ovládání:** **Kniha a stránky** → řádek **Spolehlivost, poznámky a údaje pro badatele** → **Spolehlivost údajů**.
- **Platí od:** aplikace 3.37.0

<!-- zdroj: app:141fe900 src/book-blocks.ts (howto za obsahem, outputLegendHtml form dl, conflictMark: ctx.marks || ctx.research, bookConflictDot), src/book-options.ts:446 (+1 strana), :500 outline howto · src/reliability.ts reliabilityCounts (all: factsOf bez sex, páry jednou, zástupné ne, sourced = factIsCited, unmarked) · strings.ts book.howto, howtoIntro, howtoSources, proofH, proofSum, proofCols, evidence.conflict, reliability.legend.unmarked · dirigent:spec/167 §3, §6 -->

<a id="S7.11.2"></a>
### S7.11.2 Chránění žijící a lidé bez pramenů ve výstupu

Chráněná žijící osoba značku nemá, ani **Bez pramene**: ochrana jí vzala to, z čeho by značka byla. Totéž platí pro
pár s ní.

- **Kde:** kniha, rodinné stránky, stránka osoby (okno i soubor), uložené HTML, Dárek a otevřený soubor, který žijící
  chrání (kartička, bublina, stránka osoby v okně) ([S11.4](S11-protecting-living-people.md#S11.4)).
- **Co výstup nenese:** každý výstup, který žijící chrání (export HTML, JSON a GEDCOM, rodinné stránky, stránka
  osoby, **Poslat rodině**, Dárek), vynechá u chráněné osoby a jejího páru stavy, původ, potvrzení, ověření a importy
  údajů.
- **Dárek:** značku nemá nikdo, komu balíček vzal prameny: ostatní žijící s **Plnými daty** (jejich sada prameny ve
  výchozím stavu nenese), výjimka nebo domácnost, jejichž sada prameny nenese, a zemřelý, když žádný jeho pramen
  nezůstal ([A7.9.2](A7-book-pages-and-export.md#A7.9.2)). Kdo je ukázaný plně i s prameny, značky má. Aplikace
  v balíčku nese seznam takových osob s sebou.
- **Počty** v knize, ve Statistikách a v jejich CSV chráněné osoby ani jejich páry nepočítají.
- **Hranice:** export HTML s **Plnými daty** se nemění: žijící v něm značky mají.
- **Platí od:** aplikace 3.37.0

<!-- zdroj: app:464ff0e5 src/privacy.ts applyLivingPrivacy (namedAsLiving: forgetReliability), CardSignalContext.shielded, src/reliability.ts reliabilityScope · app:c87c1c87 src/reliability.ts OutputMarkOptions.shielded, markShielded (osoba i pár), DataManager.fileShielded, EmbeddedReliability.shielded · app:b13eda85 src/gift-tree.ts giftSourcesTakenIds, src/gift-package.ts · test gift-protected-living-marks-167, protected-living-reliability-167 · dirigent:spec/167 §4 · prace/1205-app-167-opravy, 1205-app-167-darek -->
