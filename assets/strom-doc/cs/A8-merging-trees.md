<a id="A8"></a>
# A8 Sloučení stromů

Jak aplikace Strom slučuje dva rodokmeny: soubor GEDCOM se stromem, dva stromy, nebo pohled se stromem. Popisuje
aplikaci 3.21.2; změny z novější verze mají u sebe její číslo. Od aplikace 3.32.0 vede každé sloučení průvodce
**Sloučení stromů** ([A8.5](#A8.5) až [A8.13](#A8.13)) a spojení stromů nabízí **Změnit strukturu…**
([A14.5](A14-trees-and-structure.md#A14.5)). Sloučení duplicitní osoby uvnitř jednoho
stromu je jiná věc ([A5.6](A5-tree-check.md#A5.6)).

<a id="A8.1"></a>
## A8.1 Sloučení vždy založí nový strom

Neplatí od aplikace 3.32.0, nahrazuje ho [A8.5](#A8.5): průvodce zapíše do vybraného stromu, nebo založí nový.

Výsledek sloučení se uloží jako **nový strom**. Oba původní stromy i soubor zůstávají beze změny.

| Odkud | Ovládání |
|---|---|
| soubor GEDCOM | **Import → Import GEDCOM → Sloučit s existujícím** |
| jiný strom | správa stromů, u stromu **Sloučit strom** → **Vybrat cílový strom** → **Zahájit sloučení** |
| osoby právě zobrazené v pohledu | **Sloučit tento pohled do…** a výběr jiného stromu |

- Před uložením se aplikace zeptá na **Název sloučeného stromu:** (výchozí „cíl + zdroj“). Po sloučení ukáže
  počet sloučených a přidaných osob a nabídne přepnutí na nový strom.
- **Hranice:** prázdný pohled se sloučit nedá; pohled se slučuje jen do jiného stromu.
- **Platí od:** aplikace 1.0.0; Sloučit tento pohled do… aplikace 1.19.0

<!-- zdroj: app:src/merge/ui.ts:1421 newTreeNamePrompt, :1447 TreeManager.createTree · src/ui/merge-ui.ts:595 mergeViewInto · strings.ts merge.newTreeNamePrompt, merge.switchToNewTree, merge.mergeViewInto, merge.mergeViewEmpty, merge.mergeViewNoTarget, treeManager.mergeSourceTree, treeManager.selectTargetTree, treeManager.startMerge, importDialog.mergeExisting · git v1.19.0 (cf43bde) -->

<a id="A8.2"></a>
## A8.2 Párování osob

Aplikace ke každé osobě ze slučovaného zdroje hledá osobu v cílovém stromu a dvojici dá skóre shody.

- Skóre se počítá z podobnosti jména, data a místa narození, data úmrtí a ze shody rodičů a partnerů. Pohlaví nesmí
  odporovat.
- **Vysoká** je shoda 85 a víc, **Střední** 55 a víc, jinak **Nízká**. Osoba bez shody je **Nová**.
- Průvodce u shody uvádí důvod (například „Jméno a rok narození“, „Dítě spárované osoby“).
- **Hranice:** zástupné osoby (prázdné místo pro neznámého rodiče) se nepárují. Osoba bez křestního jména spárovaná přes
  příbuzného jde vždy ke kontrole.
- **Platí od:** aplikace 1.0.0
- **Od aplikace 3.26.0:** osoby se párují i podle ID programu (`_UID` = `UID`, `_FSFTID` = `EXID` s adresou
  familysearch.org), s důvodem **Stejné ID v souboru**. Jistá je taková shoda jen s podobným jménem, pohlavím ne muž
  proti ženě, roky narození nejvýš 3 od sebe a bez rozdílného globálního ID; jinak je to návrh se skóre nejvýš 79.
  Označení záznamu a `RIN` přidají ke shodě jmen 25 bodů jen u souborů téhož programu. Rodiny se podle ID nepárují
  ([S6.7](S6-tree-from-another-program.md#S6.7)).
- **Od aplikace 3.27.0:** ID programu (`_UID`, `UID`, `_FSFTID`, `AFN`, `EXID`), které ve stromu nese víc osob,
  neříká, která z nich to je: shodu samo nezaloží, jen ji nabídne.
- **Od aplikace 3.32.0:** dvojice se skóre 80 a víc je spojená předem, u nižšího skóre rozhodne člověk; osoba bez
  shody je nová ([A8.7](#A8.7)). Označení **Vysoká**, **Střední** a **Nízká** se už neukazuje. V aplikaci novější než
  3.41.0 průvodce neukazuje ani skóre, jen co se shoduje a co se liší.
- **Aplikace novější než 3.41.0:** osoba se stejným jménem a daty, ale s jiným pohlavím se nabídne jako dvojice. Sama
  se nikdy nespojí ([A8.7](#A8.7)).

<!-- zdroj: app:src/merge/matching.ts:318 findMatches, :781 (85 high, 55 medium), :790 calculateMatchScore, :618 UNKNOWN_NAME_MATCH_SCORE · strings.ts merge.highConfidence, merge.mediumConfidence, merge.lowConfidence, merge.matchReasons · 3.27.0: app:b5595ca1 src/merge/matching.ts idNamesSeveral (víc osob stromu se stejným silným ID → jen idCandidate), findDirectMatches · src/merge/id-match.ts STRONG_TAGS · CHANGELOG.cs.md 3.27.0 · spec 066 K3.2 -->

<a id="A8.3"></a>
## A8.3 Co rozhoduje člověk

Průvodce **Sloučení dat** ukáže shody, konflikty a nové osoby. Každou shodu jde rozhodnout.

| Volba | Co se stane s osobou ze zdroje |
|---|---|
| **Potvrdit** | sloučí se s osobou stromu |
| **Odmítnout** | přidá se jako nová osoba |
| **Přeskočit** | nepřenese se vůbec |
| **Přiřadit k existující** | sloučí se s ručně vybranou osobou |

- Nerozhodnutá shoda se skóre 50 a víc se při sloučení potvrdí sama; nerozhodnutá pod 50 se přidá jako nová osoba.
  Zbývají-li nerozhodnuté nejisté shody, aplikace se před sloučením zeptá.
- **Jen doplnit existující osoby (nepřidávat nové)** doplní spárované osoby a žádnou novou osobu nepřidá.
- Údaj, který mají obě strany jinak, je konflikt: **Ponechat stávající** nebo **Použít z importu**; přesnější datum
  nebo úplnější hodnota je **navrženo**. U páru se tak řeší stav vztahu, datum a místo sňatku a datum konce.
  Údaj jen na jedné straně se doplní.
- Rozpracované sloučení jde při zavření **Uložit na později**; vrátí se jako **Nedokončená sloučení**.
- **Platí od:** aplikace 1.0.0; konflikty páru aplikace 3.0.0; Přeskočit a Jen doplnit existující osoby aplikace
  1.19.0
- **Od aplikace 3.26.0:** nerozhodnutá shoda se potvrdí sama až od skóre 80 (v průvodci předem potvrzená, ✓). Shoda
  50–79 se jen nabídne (?) a bez rozhodnutí člověka se přidá jako nová osoba: zdvojenou osobu jde sloučit později,
  chybné sloučení vrátit nejde.
- **Od aplikace 3.32.0:** rozhoduje se v průvodci: dvojice v kroku **Stejné osoby** ([A8.7](#A8.7)), rozdílné údaje
  v kroku **Co platí** ([A8.9](#A8.9)). Volby **Potvrdit**, **Odmítnout**, **Přeskočit** a **Jen doplnit
  existující osoby** nahrazují **Ano, tatáž osoba**, **Ne, jiná osoba**, **Nepřidávat** a rozsah **Jen doplnit
  stávající osoby**. Navíc platí:
  - dvojice se skóre pod 80 se bez rozhodnutí člověka nespojí; zbylé nerozhodnuté jde naráz přidat jako nové, nebo
    vynechat ([A8.7](#A8.7)). Každá osoba importu skončí právě jednou: spojená, přidaná, nebo vynechaná výslovnou
    volbou;
  - návrh importu je jen rada: rozdílný údaj bez volby člověka nechá hodnotu stromu;
  - sloučení, při kterém by se něco ztratilo, se neuloží: před zápisem se kontrolují součty osob, párů, vazeb,
    pramenů, fotek a souborů a odkazy; když nesedí, řekne „Součty nesedí: nic se neuložilo.“ a co nesedí;
  - pramen importu s ID, které strom už má pro jiný pramen, přijde jako nový pramen;
  - úspěch se ohlásí až po skutečném zápisu do úložiště.

<!-- zdroj: app:src/merge/executor.ts:78 AUTO_CONFIRM_SCORE, :110 detectPartnershipConflicts, :302 toAdd (updateOnly, skip, reject), :792 mergePersonData · src/merge/ui.ts:1408 pendingGate · strings.ts merge.confirm, merge.reject, merge.skip, merge.manualMatch, merge.updateOnlyLabel, merge.keepExisting, merge.useImport, merge.suggestedPrecise, merge.partnershipFields, merge.closeSave, merge.pendingMerges · git v3.0.0 (2218cea), v1.19.0 (cf43bde) -->

<a id="A8.4"></a>
## A8.4 Co se přenese se stromem

Kromě osob a vztahů se sloučí i seznamy, které patří celému stromu.

- **Prameny:** stejný pramen (stejná signatura, jinak stejný popis) se nezdvojí; citace se převedou na ponechaný
  pramen a chybějící přepis a datum se doplní.
- **Od aplikace 3.27.0:** pramen, který se od ponechaného liší jen výchozí spolehlivostí, je týž pramen a nezdvojí se;
  převedené citace si nechají svou spolehlivost ([A2.6.1](A2-loading-a-family-tree.md#A2.6.1)). Jiné datum zápisu
  nebo jiné řádky citace dál dávají samostatný pramen.
- **Místa:** souřadnice, záznamy míst a jiné názvy míst se sjednotí; kde oba stromy znají totéž místo, platí cílový
  strom.
- **Tvary příjmení** ([A4.5](A4-surnames-and-families.md#A4.5)) se sjednotí; skupiny, které se překrývají, se spojí.
- Nový strom začíná bez výchozí osoby a pohledu ([A6.1.1](A6-views.md#A6.1.1)).
- Aplikace před sloučením řekne, kolik problémů kontroly mají oba stromy, a po sloučení nabídne kontrolu, když
  sloučení přineslo nové ([A5](A5-tree-check.md)).
- **Hranice:** opakovaný import souboru výzkumu do stromu výzkumu řeší [S1](S1-connecting-app-and-research.md).
- **Platí od:** aplikace 1.0.0; hlášení problémů kontroly aplikace 1.19.0
- **Od aplikace 3.26.0:** poznámky osoby, vztahu i pramene se při sloučení nezdvojí. Před sloučením se uloží záloha
  stromu ([S6.5](S6-tree-from-another-program.md#S6.5)). Po sloučení souboru jiného programu ukáže aplikace kartu
  **Co teď** ([S6.4](S6-tree-from-another-program.md#S6.4)). Ruční sloučení dvou osob
  ([A5.6](A5-tree-check.md#A5.6)) poznámky nespojuje.
- **Od aplikace 3.28.0:** společné události ([A10.1](A10-shared-events.md#A10.1)) se nezdvojí: spárují se s událostmi
  cílového stromu a převezmou jeho společnou událost; vlastní událost „Census“ se páruje se sčítáním lidu. Souhrn
  „Sdílené události: n spojeno“ ([A10.6](A10-shared-events.md#A10.6)).
- **Od aplikace 3.32.0:**
  - zálohu **Před sloučením** si průvodce vezme ze všech vstupů a vždy, i s vypnutými automatickými zálohami
    ([A8.10](#A8.10), [S6.5](S6-tree-from-another-program.md#S6.5));
  - rozpracované sloučení uložené na později pozná, že se strom mezitím změnil: návrhy se přepočítají, rozhodnuté
    dvojice zůstanou ([A8.5](#A8.5));
  - karta **Co teď** se ukáže jen po sloučení, které založí nový strom; po sloučení do stávajícího stromu je
    kontrola dat v kroku **Hotovo** (**Zkontrolovat strom**, [A8.11](#A8.11));
  - strom si pamatuje záznam svých sloučení (datová verze 26); starší verze aplikace takový strom otevřou jen ke
    čtení.
- **Od aplikace 3.33.0:** sloučený strom aplikace je import: dostane vlastní záznam o importu (program **Strom**,
  název stromu nebo souboru, den sloučení) a jeho údaje mají značku **Z rodokmenu**, ne ✓. Údaje z vlastního importu
  sloučeného stromu si nechají svůj záznam; změněné a potvrzené údaje ani údaje cílového stromu značku nedostanou.
  **Zpět** vezme záznam i značky zpět ([S6.10](S6-tree-from-another-program.md#S6.10)).

<!-- zdroj: app:src/merge/executor.ts:211 executeMerge (mergeSourceCatalogs, places, mergePlaceRecords, mergePlaceAliases, addSurnameGroup, delete defaultPersonId/defaultView) · src/merge/ui.ts countNewMergeIssues · strings.ts merge.preValidationWarning, merge.newIssues · git v1.19.0 (00e5d38) · 3.27.0: app:dde0151a src/merge/executor.ts sourceKey bez quality, takeCitationQuality, remapCitations; app:5721b016 unionCitations · 3.28.0: app:80c2ffb9 src/merge/* (shareId, Census ↔ census), strings.ts merge.sharedJoined · 3.33.0: app:46973902 src/merge/merged-import.ts, src/import-origin.ts · research:f19661bb (origin.import) -->

<a id="A8.5"></a>
## A8.5 Průvodce Sloučení stromů

Každý import rodokmenu do stromu a každé sloučení dvou stromů vede jeden průvodce. Ukazuje jen kroky, kde je co
udělat. Do stromu se nic nezapíše, dokud se zápis nepotvrdí v kroku **Shrnutí**.

| Odkud | Průvodce | Ovládání |
|---|---|---|
| soubor GEDCOM | **Import rodokmenu** | **Import → Import GEDCOM**; ze Správy stromů začíná volbou **Nový strom** |
| jiný strom | **Sloučení stromů** | **Změnit strukturu…** › **Přidat osoby z tohoto stromu do jiného…** › **Celý strom** ([A14.5](A14-trees-and-structure.md#A14.5)); cíl je otevřený strom, u otevřeného stromu jiný |
| výběr osob stromu (rod, seznam, linie, pohled, ručně) | **Sloučení stromů** | **Změnit strukturu…** › **Přidat osoby z tohoto stromu do jiného…** › **Výběr…** |
| soubor GEDCOM nebo Strom (JSON) do otevřeného stromu | **Import rodokmenu** | **Změnit strukturu…** › **Přidat ze souboru do tohoto stromu…** |
| jiný strom do otevřeného stromu | **Sloučení stromů** | **Změnit strukturu…** › **Přidat osoby z jiného stromu sem…** ([A14.5](A14-trees-and-structure.md#A14.5)) |
| soubor GEDCOM nebo strom Strom (`.json`) puštěný na okno aplikace | **Import rodokmenu** | přetáhnout soubor na okno; cílem je otevřený strom ([A8.5.1](#A8.5.1)) |
| soubor puštěný na řádek stromu ve Správě stromů, řádek stromu přetažený na jiný řádek | **Import rodokmenu** / **Sloučení stromů** | Správa stromů; cílem je strom řádku, na který se pustilo ([A8.5.1](#A8.5.1)) |
| změny poslané z jiného Stromu, odpověď na sdílený strom | **Přijaté změny** | náhled přijatých změn → **Prohlédnout podrobně**; okno odpovědi → **Prohlédnout a sloučit** ([A8.5.2](#A8.5.2)) |

- **Kroky:** **Odkud a kam** ([A8.6](#A8.6)), **Stejné osoby** ([A8.7](#A8.7)), **Koho přidat** ([A8.8](#A8.8)),
  **Co platí** ([A8.9](#A8.9)), **Shrnutí** ([A8.10](#A8.10)) a po zápisu **Hotovo** ([A8.11](#A8.11)). První krok
  a **Shrnutí** jsou vždy, ostatní jen když je v nich co rozhodnout:
  - **Stejné osoby**, když se našla aspoň jedna dvojice;
  - **Koho přidat**, když nová skupina osob nemá vazbu na strom, nebo když se vybírají jen některé osoby;
  - **Co platí**, když si stromy odporují v rodičích, partnerovi nebo sňatku, a při rozsahu **Rozhodnout údaj po
    údaji**, když se údaje liší.

  Vynechaný krok jde otevřít ze shrnutí. Rozhodnutí může krok přidat; krok, který už na cestě je, z ní nezmizí.
- Nahoře stojí úkol kroku jednou větou, kolik zbývá rozhodnout a „Krok 2 ze 3 · Stejné osoby“; klepnutím se ukážou
  všechny kroky. Hlavní tlačítko vede na další nerozhodnuté („Další k rozhodnutí (4)“), pak na další krok nebo
  **Pokračovat ke shrnutí** a nakonec zapíše.
- Porovnání velkého stromu ukazuje průběh a odhad času. **Přerušit** nic neztratí: volby z prvního kroku zůstanou
  a porovnání jde spustit znovu.
- Průvodce zavřený před zápisem řekne „Nic se nezapsalo. Rozhodnuto 12 z 40 dvojic; jde to uložit a dokončit
  později.“ a rozhodnutí jde **Uložit na později**. Uložené
  sloučení čeká ve Správě stromů pod svým cílovým stromem jako **Rozpracované sloučení** ([A14.1](A14-trees-and-structure.md#A14.1)). Když se cílový strom mezitím změnil, průvodce to při
  pokračování řekne; návrhy se přepočítají, rozhodnuté dvojice zůstanou.
- Sloučení, které se minule nedokončilo (zavřené okno, pád), aplikace při dalším otevření ohlásí: strom i soubor
  jsou beze změny.
- **Hranice:** soubor GEDCOM do prázdného stromu se dál vkládá přes **Vložit do stromu** bez průvodce
  ([A2](A2-loading-a-family-tree.md)). Sloučení dvou osob jednoho stromu je jiná věc ([A5.6](A5-tree-check.md#A5.6)).
- **Platí od:** aplikace 3.32.0; jen potřebné kroky a jejich dnešní názvy v aplikaci novější než 3.41.0 (dřív vždy
  šest kroků). Před 3.32.0 sloučení vždy zakládalo nový strom ([A8.1](#A8.1)). Dřívější **Sloučit do jiného
  stromu…** v ⋯ Správy stromů a **Sloučit pohled do…** nahradilo v téže verzi **Změnit strukturu…**.

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/wizard-steps.ts (cesta), wizard-task.ts (úkol a zbytek), wizard-ui.ts (hlavní tlačítko, zavření) · strings.ts mergeWizard.steps, stepOf, stepsAll, btnNextPending, btnToSummary, closeMsg, structure.optInto, optFrom · dirigent:spec/204 -->
<!-- zdroj: app:debf50cc (3.32.0) src/merge/ui.ts startMerge, repeatLine, resume, step6Env · src/merge/wizard-steps.ts stepInfo (přeskočené kroky) · src/merge/wizard-ui.ts title (titleImport, titleTrees, titleShare, titleCompare) · src/ui/import-export.ts openGedcomGuide (prázdný strom → showGedcomResultDialog), src/ui/merge-ui.ts (crashed, pendingMergeFound) · src/ui/share-ui.ts reviewChangePacketInMerge · strings.ts mergeWizard.steps, cntJoined, cntNew, cntSkipped, cntPending, cntTotal, comparing, comparingNote, stop, closeMsg, savedLater, resumeChanged, crashed, treeManager.mergeInto, menu.mergeViewInto, shareDiff.reviewDetail, merge.pendingMerges · CHANGELOG.cs.md 3.32.0 · dirigent:spec/134-bezpecne-slouceni-stromu §1–§13 · dirigent:test/vysledek-1123-scenare-app.md · app:52171573 (dotaz 10: větší okno, lišta kroků s počty, pod 1100 px číslem) · 6e36ad08 (V-N4: cílový strom v nadpisu, stavovém řádku, Porovnat, řádku rozpracovaného) · a9bc0b6b, f0c5a3fb (139: Sloučit do jiného stromu a Sloučit pohled do… nahrazené Změnit strukturu; mergeViewInto bez volajícího) · strings.ts structure.pendingRow -->

<a id="A8.5.1"></a>
### A8.5.1 Soubor nebo strom puštěný myší

Soubor GEDCOM i strom Strom (`.json`) jde do průvodce dostat přetažením: na okno aplikace, nebo na řádek stromu ve
Správě stromů. Co se stane, určuje soubor a místo, kam se pustí.

- **Na okno aplikace:**
  - jeden soubor `.ged` otevře průvodce **Import rodokmenu** s cílem v otevřeném stromu (**Nový strom**, **Přidat do
    stromu**, **Jen porovnat**);
  - jeden soubor `.json` se nejdřív přečte. Strom otevře týž průvodce; zašifrovaný strom se napřed zeptá na heslo.
    Záloha **Exportovat vše** a balíček změn z jiného Stromu jdou cestou importu JSON. Jiný soubor `.json` je pro
    výzkum, který přijímá dávky, materiál ([R11.4](R11-material-from-the-user.md#R11.4)); jinak aplikace řekne
    „{soubor} není čitelný soubor rodokmenu (.json). Nic se nezměnilo.“;
  - víc souborů najednou jde u výzkumu, který přijímá dávky, do dávky; jinak rozhodne první soubor;
  - během tažení se jeden soubor typu JSON bere jako strom: nápis nad oknem řekne, že se otevře průvodce, ne dávka;
  - jiný soubor okno odmítne: „Sem lze přetáhnout jen soubory GEDCOM (.ged) a stromy Strom (.json).“ Prázdná
    obrazovka nabízí „Stačí pustit soubor .ged nebo .json a otevře se“.
- **Na řádek stromu ve Správě stromů:**
  - soubor `.ged` nebo `.json` puštěný na řádek otevře průvodce s volbou **Přidat do stromu** a stromem toho řádku
    jako cílem. Otevřený strom zůstane otevřený; zavření průvodce vrátí do Správy stromů;
  - řádek stromu přetažený myší na jiný řádek otevře průvodce **Sloučení stromů**: přetažený strom je import, strom
    pod ním cíl;
  - řádek pod taženým souborem je čárkovaně orámovaný a říká, co puštění udělá: „Pustit: přidat {soubor} do stromu
    {strom}“;
  - strom, do kterého teď zapsat nejde (zamčený, sledovaný živě, z novější verze aplikace), se cílem nestane:
    průvodce zůstane u volby **Přidat do stromu** bez vybraného cíle a dlaždice toho stromu v prvním kroku řekne proč.
    Jiný strom se sám nevybere;
  - řádek puštěný sám na sebe, dotykem nebo v aplikaci jen ke čtení neudělá nic. Nabídka ⋯ řádku zůstává.
- **Hranice:** nic se nezapíše bez průvodce; zápis platí jako každé sloučení a jde vrátit ([A8.12](#A8.12)).
- **Ovládání:** přetažení souboru na okno nebo na řádek Správy stromů; přetažení řádku stromu na jiný řádek.
- **Platí od:** aplikace 3.32.0

<!-- zdroj: app:b907d506 src/drop-route.ts dropRoute (guide-ged, json, batch, refuse), jsonDropKind (tree / šifrovaný, app-file: záloha Exportovat vše a balíček změn, other), dragLooksLikeJson · strings.ts onlyGedcom, dropHint, unreadableJson · app:73ee4625 src/tree-drop.ts treeRowDrop (sám na sebe, jen ke čtení nic), treeRowFileRoute, počáteční cíl (blokovaný strom nevybrán, důvod na dlaždici kroku 1, keepAdd) · src/ui/tree-management.ts (čárkovaný řádek, dotyk nic, ⋯ zůstává) · strings.ts mergeWizard.dropOnTree · dirigent:spec/134 K10.2, K10.3 -->

<a id="A8.5.2"></a>
### A8.5.2 Odpověď na sdílený strom

Soubor, který příbuzný vrátí na **Poslat rodině** ([S11.4](S11-protecting-living-people.md#S11.4)), aplikace pozná
a nabídne ho sloučit do stromu, ze kterého se sdílelo. Pozná celý vrácený soubor i balíček změn (**Jen změny od
posledního sdílení**).

- **Celý soubor:** okno „{odesílatel} vrací sdílený strom“ se zprávou odesílatele: „Tento soubor odpovídá na sdílený
  strom „{strom}“. Sloučit doplněné údaje?“ **Prohlédnout a sloučit** přepne na ten strom a otevře průvodce
  **Přijaté změny** ([A8.5](#A8.5)); **Importovat jako nový strom** založí ze souboru nový strom; **Nejdřív se
  podívat** okno zavře. Bez jména odesílatele stojí „Někdo z rodiny“.
- **Balíček změn:** náhled „{odesílatel} posílá změny“ nad stromem, ze kterého se sdílelo. **Přijmout změny** je
  zapíše jako jeden krok zpět, **Prohlédnout podrobně** je vede průvodcem. Bez toho stromu nebo bez uloženého obsahu
  sdílení aplikace řekne, že je potřeba vyžádat si celý soubor. Balíček otevřený znovu: „Tyto změny už ve stromu
  jsou — není co přijmout.“
- **Od aplikace 3.38.0:**
  - **i po dalším sdílení:** strom si pamatuje každý svůj soubor (posledních 50), ne jen poslední. Odpověď na
    dřívější sdílení i balíček změn k němu se pozná, i když se strom mezitím sdílel znovu. Ze sdílení starší verzí
    aplikace zná strom jen poslední soubor;
  - **tatáž osoba:** osoba odpovědi se v průvodci spojí s osobou stromu, ze které vznikla, jako první a sama,
    s důvodem „tatáž osoba sdíleného stromu“ ([A8.7](#A8.7)). Jen když obě jsou zástupné „?“,
    nebo žádná, a pohlaví si neodporuje. Osoba, kterou přidal příbuzný, je nová a páruje se jako každá jiná;
  - **chránění žijící:** když sdílení chránilo žijící (jiný režim než **Plná data**,
    [S11.2](S11-protecting-living-people.md#S11.2)), žijící osoby stromu jsou v odpovědi chráněné jako v chráněném
    souboru ([S11.6](S11-protecting-living-people.md#S11.6)): spojené nepřepíší ve stromu jména ani data, iniciály
    se nezapíší jako jiný tvar jména a rok narození nenahradí datum. Platí pro celý soubor i balíček změn. Po sdílení
    s **Plnými daty** se nechrání nikdo;
  - **neznámá ochrana** (sdílení ze starší verze aplikace, které si režim ochrany nepamatuje): chrání se žijící
    osoby stromu, které v odpovědi vypadají jako chráněné: křestní jméno jen z iniciál, prázdné nebo „Žijící osoba“,
    datum narození nejvýš rok a žádné místo narození ani úmrtí. Okno odpovědi a první krok to řeknou: „Ochrana původního
    sdílení není známá (starší verze); jména z iniciál a zkrácená data nepřepíšou údaje stromu.“;
  - **nepřevzaté úpravy:** co příbuzný změnil u chráněných žijících, v souboru není (sdílení to nemělo). Balíček
    změn nese, u koho a které údaje se změnily, nikdy hodnoty; vznikne, i když jiné změny nemá. Náhled balíčku je
    ukáže v části „Nepřevezme se: chránění žijící“ („Sdílení chránilo žijící, proto tyto změny v souboru nejsou.“)
    po řádcích „{jméno} — změněno: {údaje}“ a takový balíček nehlásí, že změny už ve stromu jsou. V průvodci je ukáže
    podrobný výčet ve skupině **Strom nepřevezme** ([A8.10](#A8.10)); u celého souboru podle porovnání se sdíleným obsahem.
    Starší aplikace tuto část balíčku přejde;
  - **chráněné domy:** stejně se nepřevezmou změny domů, které sdílení chránilo s jejich žijícími obyvateli (název,
    poloha). Náhled balíčku je pak má v části „Nepřevezme se: chránění žijící a domy“ („Sdílení chránilo žijící
    a jejich domy, proto tyto změny v souboru nejsou.“) s řádkem domu „chráněný dům, změněno: Poloha“.
    Celý vrácený soubor nese tentýž výčet. Poloha domu, kterou příbuzný skryl, polohu ve stromu nesmaže; převezme se
    jen to, že je skrytá;
  - **okno odpovědi** spočítá, co soubor proti sdílení přináší: „Soubor odpovídá na sdílení „Horákovi“ (Marie, 3. 12.)
    a přináší 2 nové osoby a změny u 3 osob (datum, místo); 1 údaj je k rozhodnutí.“ Do průvodce vede **Prohlédnout
    a sloučit**; **Importovat jako nový strom** je odkaz pod ním;
  - **opravy u stávajících osob:** průvodce začne rozsahem **Změny ze sdílení: nové osoby a opravy**
    ([A8.5.3](#A8.5.3)). Náhled balíčku má část „K rozhodnutí: N“ ([A8.5.3](#A8.5.3));
  - **soubor jiného sdílení:** balíček změn, který navazuje na jiné sdílení téhož stromu, se nepoužije
    ([A7.10.1](A7-book-pages-and-export.md#A7.10.1)).
- **Aplikace novější než 3.41.0 – odpověď bez uloženého stavu** (dárek s vypnutým **Počítat s doplněním od
  příbuzných**, [A7.9.3](A7-book-pages-and-export.md#A7.9.3), nebo smazaný stav,
  [S6.5](S6-tree-from-another-program.md#S6.5)):
  - celý soubor jde otevřít a sloučit jako jiný strom, jen bez porovnání s tím, co bylo posláno. Okno to řekne; jména
    z iniciál a zkrácená data ani tak nepřepíšou údaje stromu;
  - balíček změn otevřít nejde: místo něj jde sloučit celý zaslaný strom.
- **Hranice:** odpověď pozná aplikace v zařízení, kde sdílení vzniklo: tam je strom i uložený obsah sdílení.
- **Ovládání:** otevřít vrácený soubor, nebo ho importovat do aplikace; okno odpovědi, náhled balíčku změn.
- **Platí od:** aplikace 1.6.0; balíček změn aplikace 1.8.0

<!-- zdroj: app:79039ce6 src/ui/share-ui.ts · strings.ts share.replyNoBaseline, share.baselineMissing -->
<!-- zdroj 3.38.0: app:24a07080 src/share.ts replyProtectedIds (privacy null → looksProtected), looksProtected · src/ui/share-ui.ts replyProtection (balíček i celý soubor, replyUnknownPrivacy: privacy === null), replyCountsText, replyHeldHouses, importChangePacket (otherShare) · src/share-diff.ts heldBack domů, keepBackedDetails · strings.ts share.replyCounts, replyUnknownPrivacy, shareDiff.sectionHeldBackHouses, heldBackNoteHouses, heldHouse, sectionToDecide · CHANGELOG.cs.md 3.38.0 · dirigent:spec/179 K5.1–K5.3 · dirigent:prace/1210-app-179-poslat-rodine-2, 1210-app-179-opravy -->
<!-- zdroj: app:a1418f4b (1.6.0), 60e374bc (1.8.0) · src/share.ts classifyShareFile, replyProtectedIds · src/ui/share-ui.ts maybeShowShareSurface, handleImportedShareEnvelope, showShareReplyDialog, shareReplyMerge (MergerUI.startMerge kind share, replyProtection), shareReplyImport, importChangePacket (treeNotFound, baselineMissing, alreadyApplied jen bez účinku a bez heldBack) · index.html share-reply-modal · strings.ts share.replyTitle, replyIntro, replyMerge, replyView, replyImport, unknownSender, shareDiff.previewTitle, accept, reviewDetail, treeNotFound, baselineMissing, alreadyApplied · 3.38.0: app:9096145a src/tree-manager.ts setLastExportId (sharedExportIds, SHARED_EXPORT_IDS_KEPT 50), findTreeBySharedExportId · 84c91a83 src/merge/matching.ts matchSharedTree (isPlaceholder, gendersCompatible, MERGED_BEFORE_SCORE), strings.ts merge.matchReasons.shared_tree · 0001db69 src/share.ts replyProtectedIds (privacy ≠ full, livingPersonIds), share-baselines getBaselinePrivacy · 7aeea9b2, 51dce35c src/share-diff.ts heldBack, src/ui/share-ui.ts replyProtection, strings.ts shareDiff.sectionHeldBack, heldBackNote, changedFields, mergeWizard.heldBackLabel, heldBackItem · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-ux-opravy C4, C5, C8, C9 -->

<a id="A8.5.3"></a>
### A8.5.3 Opravy příbuzného u stávajících osob

U odpovědi na sdílený strom ([A8.5.2](#A8.5.2)), ke které je uložený stav sdílení, rozhoduje průvodce podle toho, co
příbuzný proti sdílení změnil. Co příbuzný nechal, jak dostal, se nepočítá; úpravy vlastníka od sdílení zůstanou.

- **Odkud a kam:** výchozí rozsah je **Změny ze sdílení: nové osoby a opravy**: „Převezme, co nezhorší údaje stromu;
  rozdílné hodnoty se rozhodnou v kroku Co platí.“ Pod ním počty: „Proti sdílení 3. 12. soubor
  přináší: 2 nové osoby · opravy u stávajících osob 3 (datum, místo) · k rozhodnutí 1 · strom nepřevezme 2 (chránění
  žijící a domy).“ Ostatní rozsahy jsou pod **Další možnosti**.
- **Jiný rozsah:** u **Jen chybějící osoby** a **Jen doplnit stávající osoby** průvodce upozorní „Soubor mění 4 údaje
  u stávajících osob; volba „Jen chybějící osoby“ je nepřevezme.“, u **Chybějící osoby a prázdné údaje** „… převezme
  jen prázdné údaje.“

| Údaj, který příbuzný změnil a strom má jinak | Výchozí |
|---|---|
| údaj, pro který má strom důvod: označený „doloženo“, „potvrzeno“ nebo „z výzkumu“, fakt ve stavu doloženo či pravděpodobné, citovaný pramen u narození nebo úmrtí | k rozhodnutí v kroku **Co platí**, do té doby platí strom |
| jméno, příjmení, příjmení po sňatku, tituly, pohlaví | převezme se jen zpřesnění; jiná hodnota k rozhodnutí v kroku **Co platí** |
| datum, místo a ostatní údaje | převezme se oprava příbuzného |
| portrét | přidá se vedle portrétu stromu |
| prázdný údaj stromu | doplní se |

- **Co platí** má výchozí pravidlo **Přesnější, když neodporuje** a poznámku „U odpovědi na sdílení je výchozí
  „Přesnější, když neodporuje“: převezme se, co nezhorší údaj stromu. Údaj, který má ve stromu pramen nebo
  potvrzení a liší se, čeká tady.“ ([A8.9](#A8.9)).
- **Podrobný výčet** ve shrnutí má skupiny **Opravy u stávajících osob** (každá převzatá oprava jedním řádkem „Datum narození: 1950 →
  12. 3. 1950“; u žijící osoby jen název údaje) a **Rozhodnuto v kroku Co platí** (rozdíly rozhodnuté užším pravidlem,
  volbou hodnoty nebo důvodem stromu, se souhrnem „platí strom 1 · platí soubor 2“) ([A8.10](#A8.10)).
- **Balíček změn:** **Přijmout změny** zapíše opravy podle stejného pravidla. Údaj jména, pohlaví nebo narození
  a úmrtí (data a místa), pro který má strom důvod a balíček ho mění, zůstane podle stromu. Náhled ho ukáže v části
  „K rozhodnutí: 1“: „Strom má jiný údaj s pramenem. Přijmout změny ho nechá, jak je ve stromu; vybrat jde
  v Prohlédnout podrobně.“ po řádcích „Datum narození: strom 12. 3. 1950, změna 1950“; po přijetí „1 údaj ponechán
  podle stromu“.
- **Zmenšená fotka:** zmenšená kopie fotky stromu ([A7.10.2](A7-book-pages-and-export.md#A7.10.2)) není změna.
- **Hranice:** bez uloženého stavu sdílení (sdílení ze starší verze aplikace, smazaný záznam sdílení) rozsah
  **Změny ze sdílení** není a průvodce začne jako u jiného souboru. Chránění žijící a chráněné domy se nepřevezmou
  ([A8.5.2](#A8.5.2)).
- **Ovládání:** průvodce **Přijaté změny**: kroky **Odkud a kam**, **Co platí** a **Shrnutí**; náhled balíčku změn.
- **Platí od:** aplikace 3.38.0
- **Od aplikace 3.44.0:** změna místa, kterou nejde s jistotou přiřadit k místu stromu (ve sdílení byla dvě místa
  zapsaná stejně), se nehádá a strom si nechá své. Balíček změn ji ukáže v části „K rozhodnutí: N“: údaj osoby jde
  vybrat v **Prohlédnout podrobně**, místo zůstane. U celého souboru je ve shrnutí ve skupině **Strom nepřevezme**
  jako „místa ve sdílení zapsaná stejně“ nebo „místa a domy, které strom nechává“.

<!-- zdroj 3.44.0: app:ad926be69, a79c8c270 · strings.ts (K rozhodnutí, Strom nepřevezme) -->
<!-- zdroj 3.38.0: app:24a07080 src/merge/plan-rules.ts SHARE_ASKED, treeBacks (protectionOf, factStatusOf proven/probable, factSourceIds narození/úmrtí), resolveShareField (photo both, walk, isRefinement), changedSinceShare (zmenšená kopie není změna), shareDifferences · src/merge/plan.ts keepUnchangedSinceShare · src/merge/wizard-ui.ts freshChoices (scope s, pravidlo all precise při baseline) · src/merge/steps/step1-what.ts scopeHtml (dlaždice s, shareCounts, scopeLoses, scopeBFills, moreOptions) · index.html .merge-s1-scopes.has-share (Další možnosti jen na úzké obrazovce) · src/merge/steps/step5-plan.ts shareGroups (gFixes, gDecided, decidedSum, living jen název) · src/share-diff.ts keepBackedDetails · src/ui/share-ui.ts toDecide (sectionToDecide, toDecideNote, toDecideRow), appliedKept · strings.ts mergeWizard.scopeS, scopeSDesc, shareCounts, shareHeldWhat, scopeLoses, scopeBFills, shareRuleNote, gFixes, gDecided, decidedSum, moreOptions · dirigent:spec/179 K5.1, K5.2 · dirigent:prace/1210-app-179-poslat-rodine-2, 1210-app-179-opravy -->

<a id="A8.6"></a>
## A8.6 Krok Odkud a kam

První krok řekne, který strom se změní a který zůstane, a volí se v něm, co s importem a co se stane s osobou, která
už ve stromu je.

- **Směr:** „Osoby ze stromu Vlkovi se přidají do stromu Horákovi.“ U každé strany stojí, co se s ní stane: „změní se“,
  „zůstane beze změny“, u souboru „soubor se nezmění“. **Prohodit směr** u dvou stromů obrátí, co se do čeho přidává;
  každý směr si drží svá rozhodnutí. Jiný cíl nabídne **Jiný strom…**.

| Volba | Co se stane |
|---|---|
| **Přidat do stromu** | osoby importu se přidají do vybraného stromu |
| **Vytvořit z toho nový strom** | vznikne nový strom s osobami importu; na výzkum napojený nebude; stávající stromy zůstanou beze změny |
| **Jen porovnat (nic se nezapíše)** | projdou se stejné kroky, ale nic se nezapíše (strom, zálohy ani soubory); výčet jde na konci uložit |
| **Uložit jako JSON** | **Stáhnout JSON** stáhne převedená data jako soubor `.json`; do stromu se nic nezapíše |

- **Co se stane s osobami, které ve stromu už jsou:** průvodce začne rozsahem **Jen chybějící osoby**. Ostatní rozsahy
  i volby z tabulky jsou pod **Další možnosti**.

  | Rozsah | U spojených osob | Nové osoby |
  |---|---|---|
  | **Jen chybějící osoby** (doporučeno) | údaje se nepřepíšou, pokud se to výslovně nezvolí | přidají se |
  | **Chybějící osoby a prázdné údaje** | doplní se jen prázdné údaje | přidají se |
  | **Rozhodnout údaj po údaji** | rozdíly se vyberou v kroku **Co platí** ([A8.9](#A8.9)) | přidají se |
  | **Jen doplnit stávající osoby** | údaje podle kroku **Co platí** | nikdo nový nepřibude |

- **Strom nepřevezme:** co aplikace ze souboru nepřevezme, je vyjmenované s počtem a příkladem; **Uložit seznam…**
  seznam uloží. Nic z toho se neztratí tiše.
- **Kopie stromu:** když cílový strom všechny osoby už má a sloučení by nic nepřineslo, průvodce řekne „Všech 45 osob
  už ve stromu Horákovi je. Sloučení nic nepřinese; nic se nezapíše.“
- Tentýž soubor sloučený do stromu znovu průvodce pozná a řekne, kolik osob je nových; osoby spojené minule se
  nezdvojí. Přidají se tak jen osoby, které se minule vynechaly. Totéž platí pro strom: „Ze stromu Horákovi už se
  sem slučovalo (12. 11. 2026). Nových je jen 5 osob; 40 je spojeno s tím dřívějším sloučením a nezdvojí se.“
- **Pravidla podle programu:** soubor GEDCOM z programu, pro který je uložené pravidlo, má rozsah a volby kroku
  **Co platí** předvyplněné: „Předvyplněno podle pravidla uloženého pro soubory z {program} (jde změnit).“
  ([A8.6.1](#A8.6.1))
- Kopie stromu a strom bez výzkumu mají v prvním kroku popis „kopie stromu „{název}“ · bez výzkumu“; u cíle bez
  výzkumu stojí „{strom} nemá výzkum: po sloučení se nic neposílá.“
  ([S1.10](S1-connecting-app-and-research.md#S1.10)).
- **Hranice:** cílem nemůže být zamčený strom (odemknout jde ve Správě stromů) ani strom z novější verze aplikace.
  Strom, na kterém právě běží živé sledování výzkumu (◎ **Sledovat agenta ve stromu**), je jen pro čtení; průvodce
  u něj nabídne **Vypnout sledování a sloučit sem**: před zápisem se uloží záloha, posílání do výzkumu se pozastaví
  a změny se tam pošlou až po volbě v posledním kroku. Kopie stromu výzkumu a strom bez výzkumu jdou cílem být, i když
  se jinde sleduje živě. Ze stromu otevřeného jen ke čtení jde import jen jako nový strom.
- **Ovládání:** tlačítko „Porovnat 45 osob se stromem Horákovi“; **Další možnosti**, **Prohodit směr**.
- **Platí od:** aplikace 3.32.0; směr v jedné větě, rozsahy pod **Další možnosti** a názvy bez písmen a)–d) v aplikaci
  novější než 3.41.0
- **Od aplikace 3.33.0:** soubor s ochranou žijících ([S11.6](S11-protecting-living-people.md#S11.6)) začne volbou
  nového stromu, i z JSON; soubor puštěný na řádek stromu ve Správě stromů má cílem ten strom. První krok řekne „Soubor
  je chráněný ({režim}): údaje N žijících osob v něm chybí.“, s **Přidat do stromu** i „Žijící se přidají jako
  chránění (bez údajů).“ Chráněná osoba spojená s osobou stromu nepřepíše její jména ani data. Nový strom se jmenuje
  „{soubor} (chráněná kopie)“.
- **Od aplikace 3.38.0:** odpověď na sdílený strom, při jehož sdílení byli žijící chránění, má žijící osoby stromu
  chráněné stejně, i bez značky chráněného souboru ([A8.5.2](#A8.5.2)). Odpověď s uloženým stavem sdílení začne
  rozsahem **Změny ze sdílení: nové osoby a opravy** s počty proti sdílení ([A8.5.3](#A8.5.3)).

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step1-what.ts (routeOf, scopeHtml: defaultScope a, Další možnosti, ways), src/merge/direction.ts (každý směr svá rozhodnutí) · strings.ts mergeWizard.taskRoute, route*, swap, otherTree, optNewTree, optCompare, scopeA–scopeD, taskCopy, stateCopy, btnCompare · dirigent:spec/204 -->
<!-- zdroj 3.38.0: app:0001db69 src/share.ts replyProtectedIds, src/ui/share-ui.ts replyProtection → startMerge protectedIds · dirigent:prace/1210-app-ux-opravy C9 -->
<!-- zdroj: app:debf50cc src/merge/steps/step1-what.ts (mode, scope, notTaken, swap, repeat), src/merge/ui.ts repeatLine (isRepeatOf podle otisku souboru, importedBefore), src/merge/plan.ts:715–717 (d: updateOnly, a: joinedDetails none, b: empty) · strings.ts mergeWizard.modeNew, modeNewDesc, modeAdd, modeAddDesc, modeCompare, modeCompareDesc, modeJson, modeJsonDesc, btnJson, whichTree, existingWhat, scopeA–scopeD, scopeADesc–scopeDDesc, notTaken, notTakenNote, saveList, swap, repeat, blockLive, blockLiveAction, blockLocked, blockReadOnly, blockNewer · app:166fbffd, 5c4bcc0c (1123-134 bod 10: blokuje jen strom s běžícím sledováním, kopie stromu výzkumu jde; nabídka Vypnout sledování a sloučit sem) src/live-follow-block.ts · CHANGELOG.cs.md 3.32.0 („tentýž soubor sloučený znovu přidá jen osoby, které se minule vynechaly“) · spec 134 K0.7 · app:7b967fd8 strings.ts mergeWizard.repeatTree (134 N1 doplněk) · bcb2a0fa strings.ts research.copyOf, structure.mergeNoResearch · app:02165311 strings.ts mergeWizard.repeat, repeatTree (datum dřívějšího sloučení v závorce) · app:fcddfcab (Jen porovnat: otisk všech stromů, záloh a souborů před a po; writePlan/applyPlan plán porovnání odmítnou) src/merge/write.ts · app:ad0ea45a strings.ts mergeWizard.prefilledFrom · 3.33.0: app:47500acc, 0ad8f5e9 src/merge/ui.ts:233 (initialMode new bez cíle), :726 protectedIds, src/merge/plan.ts:306, :496, src/merge/write.ts:106 newTreeName, src/merge/steps/step1-what.ts merge-s1-protected, merge-s1-protected-merge, strings.ts privacy.importProtected, importProtectedMerge, protectedCopyName -->

<a id="A8.6.1"></a>
### A8.6.1 Pravidla pro soubory jednoho programu

Rozsah z prvního kroku a pravidla kroku **Co platí** jde zapamatovat pro soubory GEDCOM z téhož programu. Další soubor z toho
programu začne průvodce s nimi; jde je změnit.

- **Uložit:** v kroku **Shrnutí** pod **Podrobný výčet…** stojí zaškrtávací políčko „Zapamatovat pro soubory
  z {program}: Rozhodnout údaj po údaji, Platí můj strom“ (s pravidly podle druhu údaje „…, s výjimkami podle druhu
  údaje“). Pod ním: „Příště se v prvním kroku předvyplní (jde změnit). Uložená pravidla jsou v Nastavení → Data
  a soukromí.“ Políčko je ve výchozím stavu nezaškrtnuté, i u předvyplněného prvního kroku.
- **Kdy se uloží:** až po zápisu; u **Jen porovnat** po **Uložit výčet…**. Zavřený průvodce nic neuloží.
- **Co se uloží:** rozsah a pravidla pro celé sloučení a podle druhu údaje. Pravidla pro jednu osobu nebo jednu
  hodnotu se neukládají: patří lidem jednoho stromu. Pro jeden program platí jedno pravidlo; novější nahradí starší.
- **Kde:** v nastavení tohoto zařízení, ne ve stromu. **Nastavení** → **Data a soukromí** → **Uložená pravidla
  importu** („Předvyplní první krok průvodce importem pro soubory ze stejného programu.“) má řádek pro každý program
  (rozsah · pravidla) s **Odebrat**. Bez uloženého pravidla se skupina neukazuje.
- **Předvyplnění:** první krok dalšího souboru z téhož programu má rozsah a pravidla z uloženého pravidla a pod rozsahem
  větu „Předvyplněno podle pravidla uloženého pro soubory z {program} (jde změnit).“ Rozpracované sloučení si nechá
  své volby.
- **Hranice:** jen soubor GEDCOM, který uvádí program, jenž ho vytvořil (hlavička souboru, `HEAD.SOUR`), a jen
  u **Přidat do stromu** a **Jen porovnat**. Strom, výběr a soubor `.json` program neuvádějí; **Nový strom** rozsah ani
  pravidla nemá.
- **Ovládání:** krok **Shrnutí** › **Podrobný výčet…**; **Nastavení** → **Data a soukromí** → **Uložená pravidla importu**.
- **Platí od:** aplikace 3.32.0

<!-- zdroj: app:ad0ea45a src/merge/saved-rules.ts sourceProgram (jen ged s program), canRemember (add | compare, ne json), ruleFromChoices (scope, rules.all, rules.kind; ne osoba ani hodnota), applySavedRule, rememberLabel, savedRuleDetail · src/merge/steps/step5-plan.ts:549 (políčko nad tlačítkem, rememberNote) · strings.ts mergeWizard.rememberRules, rememberNote, rememberKinds, prefilledFrom, settings.rulesSetting, rulesSettingHint, rulesRowDetail, rulesRemove, groupData · dirigent:spec/134 K10.4 -->

<a id="A8.7"></a>
## A8.7 Krok Stejné osoby

Krok se ptá na jednu dvojici po druhé: „Je to tatáž osoba?“ Spojení, které se zapíše, je vždy vidět a jde zrušit.

| Odpověď (klávesa) | Co se stane s osobou importu |
|---|---|
| **Ano, tatáž osoba** (S) | spojí se s osobou stromu |
| **Ne, jiná osoba** (N) | přidá se jako nová |
| **Vybrat jinou osobu…** (J) | spojí se s jinou osobou stromu |
| **Nepřidávat** (X) | nepřenese se |

- **Dvojice:** oba zápisy stojí vedle sebe, každý se svým stromem nebo souborem, a pod nimi **Shoduje se:** a **Liší
  se:**. Šipky ↑ ↓ přejdou na další dvojici. Rozhodnutou dvojici vrátí k otázce **Změnit**. Jak se dvojice hledají,
  popisuje [A8.2](#A8.2).
- **Spojeno samo:** dvojice se skóre 80 a víc je spojená předem a průvodce se na ni neptá: „8 osob se poznalo samo.“
  Změnit ji jde v přehledu.
- **Přehled:** **Ukázat všech N osob** otevře seznam po skupinách **Čeká na rozhodnutí**, **Rozhodnuto**, **Spojeno
  samo** a **Nové**, s hledáním a **Zrušit spojení vybraných**; zpět vede **Zpět na dvojice**. Když žádná dvojice
  nečeká, krok se otevře rovnou v přehledu.
- **Jiné pohlaví:** dvojice se stejným jménem a daty, ale s jiným pohlavím se nabídne, nikdy se však nespojí sama ani
  hromadně. Po „Ano, tatáž osoba“ se průvodce zeptá „Jaké pohlaví platí?“ (klávesy 1 a 2). Dokud se nezvolí, dvojice
  není rozhodnutá; **Zrušit „Ano“** odpověď vezme zpět. Zvolené pohlaví se zapíše s celým sloučením při každém rozsahu
  a vrácení sloučení ho vrátí. Bez této volby se pohlaví osoby stromu nezmění.
- Rozhodnutí přepočítá návrhy u příbuzných; rozhodnuté dvojice se nemění.
- **Opakované sloučení:** sloučení téhož zdroje podruhé pozná osoby, které přineslo nebo spojilo dřívější nevrácené
  sloučení. Jsou spojené samy s důvodem „už dřív spojeno z tohoto zdroje“ a nic se nezdvojí.
- **Naráz:** od 10 čekajících dvojic jde zbytek vyřídit jednou volbou: **Přidat všechny jako nové (N)** (průvodce
  upozorní, že to může zdvojit osoby, které už ve stromu jsou), nebo **Nepřidávat žádnou (N)**; obojí jde vzít zpět.
  Dvojice se stejnými rodiči, dítětem nebo partnerem a dvojice s jiným pohlavím hromadná volba vynechá: ty je potřeba
  rozhodnout jednotlivě.
- Dokud zbývá nerozhodnutá dvojice, sloučení nejde zapsat.
- **Partner spojené osoby:** když je osoba importu spojená a jejich společné děti také, nabídne se její partner
  z importu ve dvojici s druhým rodičem těch dětí ve stromu, s důvodem „manžel/ka i děti jsou tytéž osoby“, i při
  jiném příjmení (rodném × po sňatku). Podmínky: pohlaví se neliší a jedno křestní jméno je stejné (iniciála nebo
  zkrácený tvar jména jen při podobném příjmení, nebo když je to příjmení partnera po sňatku). Skóre je pod hranicí 80,
  rozhodne tedy člověk. Slabší dvojice jiné osoby bez takového dokladu (jmenovkyně, švagrová) ustoupí. Potvrzený nebo
  ručně vybraný manžel takto přivede i manželku.
- Dvojice spojená v kroku **Co platí** volbou **Stejná osoba** ([A8.9](#A8.9)) má tady důvod „stejná osoba, zvoleno
  v kroku Co platí“.
- **Hranice:** krok není u nového stromu a když se nikdo nepoznal: všechny osoby jsou nové.
- **Ovládání:** krok **Stejné osoby**; přehled **Ukázat všech N osob**.
- **Platí od:** aplikace 3.32.0; jedna otázka na dvojici, přehled a dvojice s jiným pohlavím v aplikaci novější než
  3.41.0
- **Od aplikace 3.38.0:** v odpovědi na sdílený strom se osoba, která vznikla z osoby stromu, spojí s ní jako první
  a sama, s důvodem „tatáž osoba sdíleného stromu“ ([A8.5.2](#A8.5.2)).

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step2-who.ts (dvojice, přehled, hromadně od 10), src/merge/matching.ts findSexDiffering, sameButSex, GENDER_DIFF_SCORE · strings.ts mergeWizard.taskPairsQ, decSame, decNew, decOther, decSkip, decKeys, whySame, whyDiff, showAllPeople, backToPairs, grpWaiting, grpDecided, grpAuto, grpNew, unjoinSel, genderAsk, genderUndo, genderWait, restAdd, restSkip, whyReasons · dirigent:spec/204 -->
<!-- zdroj 3.38.0: app:84c91a83 src/merge/matching.ts matchSharedTree (MERGED_BEFORE_SCORE 100) · strings.ts merge.matchReasons.shared_tree · dirigent:prace/1210-app-ux-opravy C5 -->
<!-- zdroj: app:debf50cc src/merge/steps/step2-who.ts pairRows (AUTO_CONFIRM_SCORE → same, jinak maybe), decisions, recalc, rest · src/merge/executor.ts AUTO_CONFIRM_SCORE = 80 · src/merge/wizard-steps.ts stepInfo (step2 skip newTree, person-pending blokuje) · strings.ts mergeWizard.grpMaybe, grpSame, grpNew, rows, whyYes, whyNo, decSame, decNew, decOther, decSkip, decKeys, keysHint, recalc, restLabel, restAdd, restSkip, restAddWarn, sameNote · spec 134 §4 · app:1046e99b (1123-134 N1, N3) strings.ts merge.matchReasons.merged_before, exact_name, exact_name_gender_birthdate, name_gender_birthyear · app:878f29b7, f6dc2c4f strings.ts mergeWizard.restOneByOne (134 N2: stejní rodiče, dítě, partner) · 0af3e450, 642b2d05 (dotaz 10: řádek ovládání, candidatesIn, importCol, recordsMore, recordsLess, pairsHide, pairsShow, zbytek v patě) · app:e1c98f45 (K10.5: otevření na první nerozhodnuté dvojici Možná stejní, jinak skupina naposled; K rozhodnutí N a · N k rozhodnutí jako tlačítka, jen nenapojené → krok 3, při 0 a po zápisu nic) strings.ts mergeWizard.cntPending, subPending · app:fd66ae63 (K10.6: partner spojené osoby se společnými spojenými dětmi, pod AUTO_CONFIRM_SCORE, pohlaví, jedno křestní jméno, iniciála či zkrácený tvar jen při podobném příjmení nebo příjmení po sňatku; slabší dvojice ustoupí; manžel potvrzený v kroku 2 přivede manželku) strings.ts merge.matchReasons.partner_shared_children · app:d6333eab strings.ts mergeWizard.joinedInStep4 · dirigent:spec/134 K10.5, K10.6 -->

<a id="A8.8"></a>
## A8.8 Krok Koho přidat

Nové osoby napojené na strom se přidají všechny. Průvodce se ptá jen na skupiny osob, které se stromem nic nespojuje,
a výběr jen některých osob je na přání.

- **Skupina bez vazby na strom:** na každou se ptá jedna otázka: „12 osob s příjmením Vlkovi nemá žádnou vazbu na osoby
  stromu Horákovi.“ Bez odpovědi se sloučení nezapíše; hotovou odpověď vrátí **Změnit**.

  | Odpověď | Co se stane se skupinou |
  |---|---|
  | **Přidat i tak** | přidá se bez vazby na strom |
  | **Napojit na osobu…** | vybere se osoba stromu, jejímž rodičem, dítětem nebo partnerem osoba skupiny je |
  | **Samostatný strom** | po zápisu z ní vznikne vlastní strom |
  | **Nepřidávat** | nepřenese se |

- **Vybrat jen některé…** otevře výběr: **Všichni noví**, **Jen napojení, do N kroků** (jen osoby spojené se stromem
  nejvýš přes N příbuzných), **Předci osoby…**, **Potomci osoby…** (s počtem generací), **Rod / příjmení…**
  a **Ručně**. Výběr předků, potomků nebo rodu ostatní nové odškrtne.
- **Noví napojení:** seznam nových osob s cestou ke stromu („napojí se přes osobu …“), hledáním, **Filtry**
  (**Příjmení**, **Roky**, **Místo**, **S pramenem**, **Napojení**, **Žijící**), **Vynechat žijící (N)**
  a **Náhledem** větve.
- Odškrtnutí osoby, přes kterou se ke stromu napojují další, se zeptá: **Vynechat i je**, **Nechat je jako
  nenapojené**, **Ponechat osobu …** nebo **Nechat jako „?“** (na jejím místě zůstane spojovací „?“ bez údajů
  a příbuzní zůstanou napojení).
- **Hranice:** napojení, které by dítěti dalo třetího rodiče, se nezapíše. Rozsah **Jen doplnit stávající osoby** nikoho
  nového nepřidá a krok nemá; nový strom vezme všechny osoby.
- **Ovládání:** krok **Koho přidat**; když na cestě není, vede do něj ze shrnutí **Vybrat jen některé…**.
- **Platí od:** aplikace 3.32.0; otázka po skupinách a výběr na přání v aplikaci novější než 3.41.0

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step3-whom.ts (otázka na skupinu, pickSome) · strings.ts mergeWizard.groupLine, groupLabel, gLoose, gLooseSub, gConnect, gOwn, gOwnSub, gSkip, pickSome · dirigent:spec/204 §6 -->
<!-- zdroj: app:debf50cc src/merge/steps/step3-whom.ts, step3-model.ts, src/merge/plan-select.ts (scope d → 'scope', :392), src/merge/wizard-steps.ts (step3 skip allNew, group-pending) · strings.ts mergeWizard.vAll, vLinked, vAnc, vDesc, vRod, vManual, variants, pickAnc, pickDesc, pickRod, generations, tabLinked, tabGroups, linksVia, skipLiving, s3Tools, fSurname, fYears, fPlace, fSource, fLinking, fLiving, previewBtn, branchPreview, unlinkTitle, unlinkAll, unlinkLoose, unlinkKeep, unlinkQ, unlinkQDesc, groupsLead, gConnect, gLoose, gOwn, gSkip, relParent, relChild, relPartner, connectThird, groupsWhy · spec 134 §5, §6 -->

<a id="A8.9"></a>
## A8.9 Krok Co platí

Krok rozhodne, co platí, když se spojené osoby liší. Bez volby člověka platí strom.

- **Rodiče, partner, sňatek:** každý rozpor je otázka se jmény z obou stromů: „Kdo jsou rodiče osoby Marie Horáková?“,
  „Kdo je partner osoby …?“, „Které údaje o sňatku osoby … platí?“ Odpovědi jmenují lidi a odkud jsou: „Jan a Anna
  Horákovi (strom Horákovi)“, „Josef a Anna Horákovi (strom Vlkovi)“, případně **Obojí**. Předvybraný je cílový strom.
- **Pro všechny stejně:** od dvou rozporů stejného druhu jde odpovědět jednou, podle jednoho nebo druhého stromu;
  výjimky jdou změnit u jednotlivých osob. **Obojí** se volí jen jednotlivě. Od čtyř rozporů se ukáže první z nich
  a výjimky, ostatní rozbalí „a 5 dalších rozdílů se stejnou otázkou“.
- **Děti jednoho páru**, jejichž rodiče mají tentýž rozpor, jsou jedna otázka a rozhodnou se jednou za všechny.
- **Smyčka** předek–potomek se jen oznámí a nikdy se nezapíše.
- **Neznámí rodiče „? + ?“:** kde má strom místo rodičů prázdné „?“ a import skutečné rodiče, nahradí je skuteční
  rodiče bez otázky, i u sourozenců. Shrnutí to řekne větou „Neznámí rodiče „? + ?“ se nahradí skutečnými: …“
  a **Nechat „? + ?“** to zruší; vrácení sloučení „?“ vrátí. Otázkou zůstane „?“, které nese vlastní údaj nebo jiný
  vztah, a případ, kdy import dává sourozencům jiné rodiče.
- **Stejná osoba:** u třetího rodiče nebo druhého partnera, který je pro strom nový, když na druhé straně stojí jedna
  osoba stromu, kterou import nezná, je navíc volba „Stejná osoba: A = B“. Spojí obě osoby jako rozhodnutí kroku
  **Stejné osoby** (ručně vybraná dvojice). Rozpory, které tím odpadnou, zmizí. Pod otázkami stojí „Spojeno jako stejná
  osoba: {osoba importu} = {osoba stromu}“ se **Zpět** (vrátí rozhodnutí, které platilo předtím). Nenabízí se u jiného
  pohlaví, u osoby stromu spojené už s někým jiným, u spojení, které by udělalo smyčku, ani u spojovacího „?“.
- **Ostatní údaje** řekne jedna věta s příkladem: „Platí strom Horákovi: rozdílné údaje spojených osob zůstanou – např.
  …“ **Pravidla podle druhu údaje…** ji rozbalí na pravidla: **Platí můj strom** (výchozí), **Platí import**, **Nechat
  obojí** (hodnota importu se uloží vedle, „Import uvádí: …“), **Přesnější, když neodporuje** a **Rozhodnout
  jednotlivě**.
- Pravidlo jde dát celému sloučení, druhu údaje (**Jméno**, **Narození**, **Úmrtí**, **Místa**, **Události**,
  **Poznámky**, **Fotky**, **Pohlaví**, **Sňatek**), osobě i jedné hodnotě. Užší pravidlo má přednost: celé → druh
  údaje → osoba → hodnota. U každého pravidla je vidět, kolik rozdílů zůstane, změní se nebo se uloží vedle.
- **Chráněné údaje:** údaj ve stromu označený „doloženo“, „potvrzeno“ nebo „z výzkumu“ hromadná volba nezmění; jde
  změnit jen jednotlivě. Přepis doloženého údaje se zeptá **Přepsat doložený údaj?**; po zápisu je údaj „Z rodokmenu“
  a doklad zůstane u osoby jako pramen.
- **Hranice:** u rozsahů **Jen chybějící osoby** a **Chybějící osoby a prázdné údaje** krok ukáže jen rozpory rodičů,
  partnerů a sňatků; bez nich na cestě není. Nový strom ho nemá nikdy.
- **Ovládání:** krok **Co platí**; když na cestě není, jde otevřít ze shrnutí.
- **Platí od:** aplikace 3.32.0; otázky se jmény, jedna odpověď pro všechny a náhrada „? + ?“ v aplikaci novější než
  3.41.0 (dřív se každý rozpor volil zvlášť jako **Nechat moje**, **Z importu** nebo **Obojí**)
- **Od aplikace 3.38.0:** u odpovědi na sdílený strom s rozsahem **Změny ze sdílení** je výchozí pravidlo
  **Přesnější, když neodporuje** a krok ukazuje jen to, co příbuzný proti sdílení změnil. Údaj, pro který má strom
  důvod (pramen, potvrzení, stav faktu), a jiné jméno nebo pohlaví čekají tady na rozhodnutí; do té doby platí strom
  ([A8.5.3](#A8.5.3)).

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step4-rules.ts relRowHtml, relationsHtml (REL_SHOWN, hromadně jen strom nebo import), src/merge/real-parents.ts (FamilyFill, BLANK_PERSON_KEYS, namedElsewhere) · strings.ts mergeWizard.relQParents, relQPartner, relQMarriage, relOption, relBoth, relSame, relAsk, relAllSame, relExceptions, relMoreSame, relKeepUnknown, sumPlaceholders, ruleDefaultLine, rulesMore · dirigent:spec/204 §7 -->
<!-- zdroj: app:debf50cc src/merge/steps/step4-rules.ts (relOnly, s4SkippedTitle, protected), src/merge/plan.ts:438 relationConflicts, :534 (scope a), :542 (scope b jen prázdné) · src/merge/wizard-steps.ts step4 (newTree, scope a/b skip) · strings.ts mergeWizard.ruleAll, ruleOrder, rMine, rImport, rBoth, rPrecise, rEach, rDefault, importSays, kinds, protectedLine, protKinds, protTitle, protText, protAfter, relConf, relKinds, relAlways, keepMine, fromImport, both, loopNever, step4Skipped, s4SkippedTitle, relOnly · spec 134 §7, K0.3 · app:d6333eab (K10.7, K10.8: děti jednoho páru se stejným rozporem jeden řádek, počet řádků; Stejná osoba u třetího rodiče či druhého partnera, spojení jako rozhodnutí kroku 2, Zpět; ne jiné pohlaví, osoba spojená s jiným, smyčka, „?“) strings.ts mergeWizard.relChildren, samePerson, samePersonTitle, joinedSame, undoSame · dirigent:spec/134 K10.7, K10.8 -->

<a id="A8.10"></a>
## A8.10 Shrnutí a zápis

Krok **Shrnutí** řekne v několika větách, co se po zápisu stane. Zapíše se až jeho tlačítkem a jen to, co ukazuje.

- **Věty:** „Do stromu Horákovi přibudou 3 osoby.“, „8 osob se spojí s osobami, které tam už jsou (6 samo, 2 rozhodnuto).“,
  u kolika osob a párů se doplní nebo změní údaje, kolik přibude vazeb, kolik osob se nepřidá a který strom nebo soubor
  se nezmění. Každá věta se rozbalí na seznam osob; **Změnit** vede do kroku, kde se o ní rozhodlo.
- **Podrobný výčet…** ukáže všechny změny po skupinách (**Zpět na shrnutí** ho zavře): **Noví**, **Spojení**, **Změny údajů**, **Doplněné údaje**, **Doplněné údaje párů**, **Spojené prameny**, **Páry a vazby**,
  **Prameny**, **Místa**, **Fotky a soubory**, **Nepřidaní** (u každé osoby proč: krok a volba) a **Strom
  nepřevezme**. Položku jde odškrtnout. **Uložit výčet…** ho uloží jako text (`.txt`) a jako data (`.json`); text
  končí počty slovy („Spojení 40 · Noví 5 · Nepřidaní 0 · K rozhodnutí 0 · = 45 osob importu“). Údaje zapsané u žijících osob v uloženém
  výčtu nejsou: u nich stojí jen název údaje.
- **Doplněné údaje** (jen když nějaké jsou): prázdné údaje spojených osob, které zápis doplní, po řádcích osoba ·
  údaj (e-mail, další tvary jména, události, prameny, otevřená otázka…).
- **Spojené prameny:** pramen zdroje se spojí jen se stejným pramenem cílového stromu (stejné číslo výzkumu, citace,
  nebo název, archiv a místo): „1 pramen spojen se stávajícím“. Skupina **Prameny** uvádí jen nové. Prameny zdroje se
  mezi sebou nespojují: dva záznamy jedné matriky, které se liší jen číslem pramenu výzkumu, zůstanou dva. Výsledek
  má tak stejné prameny bez ohledu na směr (**Prohodit směr**).
- **Počty sedí všude:** nové páry a změny údajů jsou ve shrnutí, v kroku **Hotovo**, v záznamu sloučení i v dialogu
  vrácení stejné číslo jako to, co se zapíše. Spojovací „?“ bez dětí ani rozsah **Jen doplnit stávající osoby** pár nepřidají ani nehlásí; dvě osoby
  importu spojené s jednou osobou mění údaj jednou (i v kroku **Co platí**).
- Jiná fotka se stejným názvem a velikostí je ve **Změny údajů** jako „Fotka: photo (3222) → jiná fotka se stejným
  názvem a velikostí“ (i v kroku **Co platí**, v Historii sloučení, při vrácení a v uloženém výčtu).
- **Kam zapsat** (v podrobném výčtu): **Zapsat do stromu …**, nebo **Zapsat do nového stromu** (kopie cílového stromu s importem; cílový
  strom zůstane beze změny).
- **Záloha:** před zápisem do stromu se vytvoří záloha **Před sloučením**, vždy, i s vypnutými automatickými
  zálohami. Zůstane, dokud jde sloučení vrátit; rotace záloh ji nesmaže. Když by se na ni nevešlo místo, průvodce
  se zeptá (**Ponechat obě (nad limit)** nebo **Smazat nejstarší jinou zálohu**). Bez zálohy se nic nezapíše:
  „Záloha se nepovedla, proto se nic nezapsalo.“
- **Pojistky:** když se cílový strom mezitím změnil, výčet se přepočítá a nic se nezapíše naslepo. Před uložením se
  kontrolují součty a odkazy; když nesedí: „Součty nesedí: nic se neuložilo.“ Zavřít okno během zápisu nic
  nerozbije: zápis se dokončí, nebo se nezapíše nic.
- Zápis je jeden krok **Zpět**.
- **Zapamatovat pravidla:** u souboru GEDCOM, který uvádí svůj program, stojí v podrobném výčtu „Zapamatovat pro
  soubory z {program}: …“ ([A8.6.1](#A8.6.1)).
- **Hranice:** u **Jen porovnat** je hlavní tlačítko **Uložit výčet…**: uloží výčet a průvodce zavře. Nezapíše se nic:
  strom, zálohy ani soubory zůstanou, jak byly, a plán porovnání aplikace k zápisu nepustí. Kontrola nepočítá do
  **Změny údajů** prázdné údaje doplněné rozsahem **Chybějící osoby a prázdné údaje**.
- **Ovládání:** tlačítko „Přidat 3 osoby a spojit 8“ (bez nových osob „Spojit 8 osob“), u nového stromu „Vytvořit
  strom s N osobami“.
- **Platí od:** aplikace 3.32.0; věty shrnutí, **Podrobný výčet…** a uložený výčet bez údajů žijících v aplikaci
  novější než 3.41.0
- **Od aplikace 3.38.0:** u odpovědi na sdílený strom, při jehož sdílení byli žijící chránění, jmenuje **Strom
  nepřevezme** i úpravy chráněných žijících: řádek osoby „chráněná žijící osoba, v odpovědi změněno: {údaje}“,
  v souhrnu „chránění žijící N“. Hodnoty nejsou v souboru, takže se nezapíše nic z nich ([A8.5.2](#A8.5.2)). Stejně
  jmenuje chráněné domy: „chráněný dům, v odpovědi změněno: Poloha“, v souhrnu „chráněné domy N“. S rozsahem **Změny
  ze sdílení** má výčet i skupiny **Opravy u stávajících osob** a **Rozhodnuto v kroku Co platí** ([A8.5.3](#A8.5.3)).

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/summary.ts (věty), src/merge/steps/step5-plan.ts, src/merge/plan-export.ts protectedPlan (údaje žijících, příklady nepřevzatých řádků) · strings.ts mergeWizard.sum*, sumDetail, sumBack, gCoupleFills, btnWriteSum · dirigent:spec/204 §8 -->
<!-- zdroj 3.38.0: app:7aeea9b2, 51dce35c src/merge/steps/step5-plan.ts (held, heldBackItem, heldBackLabel) · src/ui/share-ui.ts replyProtection · strings.ts mergeWizard.heldBackLabel, heldBackItem · dirigent:prace/1210-app-ux-opravy C8 -->
<!-- zdroj: app:debf50cc src/merge/steps/step5-plan.ts (skupiny, retentionAsk, targetChanged), src/merge/write.ts (backupBeforeMerge keepFor, storageFull, badTotals, one undo step strings.undo.mergeTrees) · src/data.ts:2047 backupBeforeMerge (bez ohledu na automatické zálohy, keepFor mimo rotaci) · src/snapshots.ts planRetention (keepFor se nesmaže) · strings.ts mergeWizard.gNew, gJoined, gFields, gLinks, gSources, gPlaces, gMedia, gSkipped, gNotTaken, skipWhy, whereTo, writeInto, writeNew, writeNewDesc, backupLine, savePlan, btnWrite, btnNewTree, backupFailed, retentionAsk, keepBoth, dropOldest, targetChanged, replanned, writingSafe, badTotals · dirigent:test/vysledek-1123-scenare-app.md N1 (doplněná prázdná pole se v kroku 5 nepočítají) · spec 134 §8, K0.2, K0.4, K0.5 · app:235afcd5 (134 N4, S-N2, S-N1: gFills, btnWrite …, doplnit F, jeden počet párů a údajů) · 834ceab8 (134 S-N3: gSourcesJoined, sourcesJoinedSum, prameny zdroje se mezi sebou nespojují) · a2567f81 strings.ts mergeWizard.otherPhoto · app:fcddfcab (K10.1) src/merge/write.ts (plán compare se nezapíše), src/merge/plan-export.ts exportPlan (počty slovy cntTotal), src/merge/ui.ts savePlan (.txt a .json), src/merge/wizard-ui.ts primary (compare: savePlan, finishCompare) · app:ad0ea45a step5-plan.ts merge-s5-remember -->

<a id="A8.11"></a>
## A8.11 Krok Hotovo a Historie sloučení

Po zápisu krok **Hotovo** řekne, co se stalo, a sloučení zůstane ve stromu jako záznam, ke kterému jde později se vrátit.

- **Co se stalo:** „Sloučeno do stromu …“, věty shrnutí v minulém čase a „Součty sedí: N osob importu = spojené + nové + nepřidané“; záloha
  **Před sloučením** je v Zálohách.
- **Akce:** **Ukázat ve stromu**, **Uložit jako seznam osob** ([A11](A11-lists-of-people.md)), **Zkontrolovat strom**
  ([A5](A5-tree-check.md)), **Vrátit sloučení…** ([A8.12](#A8.12)) a **Podrobný výčet…**.
- Po sloučení souboru jiného programu do stávajícího stromu se karta **Co teď** neukáže; kontrola dat je tady.
  Nový strom ze souboru jiného programu kartu dostane ([S6.4](S6-tree-from-another-program.md#S6.4)).
- Podrobný výčet i Historie sloučení uvádějí také **Doplněné údaje** a počet spojených pramenů, se stejnými čísly jako
  před zápisem.
- **Historie sloučení:** každé sloučení do stromu s datem, zdrojem, počty (nové, spojené, údaje) a stavem **platí**,
  **zčásti vrácené** nebo **vrácené**. U sloučení **Otevřít výčet** a **Vrátit…**; v okně i **Zálohy…**
  a **Historie změn…**. Celý strom vrátí Zálohy; tady jde vrátit jen to, co přineslo jedno sloučení.
- **Hranice:** záznam sloučení nese strom od datové verze 26; starší verze aplikace takový strom otevřou jen ke čtení.
  Sloučení z doby před aplikací 3.32.0 v historii nejsou.
- **Ovládání:** akce stromu → **Historie sloučení…** (jen u stromu, který sloučení má); Správa stromů, ⋯ u stromu
  → **Historie sloučení…**.
- **Platí od:** aplikace 3.32.0; věty v minulém čase a slovo **Vrátit** v aplikaci novější než 3.41.0 (dřív **Odvolat**)

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step6-done.ts · strings.ts mergeWizard.doneTitle, sum*Past, undoMerge, stPartial, stUndone, undoEllipsis -->
<!-- zdroj: app:debf50cc src/merge/steps/step6-done.ts (notes inHistory, noNextCard), src/merge/ui.ts step6Env (noNextCard = !newTree && gedcom) · src/ui/tree-actions.ts:199 menuHistory (jen se záznamy) · src/ui/merge-history-ui.ts · strings.ts mergeWizard.doneTitle, doneTotals, doneBackup, showInTree, saveAsList, checkTree, undoMerge, inHistory, noNextCard, menuHistory, histTitle, histLead, stValid, stPartial, stUndone, histCounts, openList, undoEllipsis, histBackups, histChanges · CHANGELOG.cs.md 3.32.0 (datová verze 26) · spec 134 §9 · app:235afcd5, 834ceab8 (doplněné údaje a spojené prameny v kroku 6 a historii) -->

<a id="A8.12"></a>
## A8.12 Vrácení sloučení

**Vrátit sloučení** vezme zpět jen to, co přineslo jedno sloučení. Práce udělaná po sloučení nezmizí.

- **Co se vrácením změní:** **Odeberou se** nové osoby sloučení s jeho páry, prameny, místy a soubory; **Vrátí se** změněné
  údaje na hodnotu před sloučením; **Vrátí se ve stromu** páry, osoby, prameny a soubory stromu, na které sloučení
  navázalo, jak byly před ním; **Spojení se zruší**: osoby stromu zůstanou, jen bez údajů ze sloučení.
- **Zůstane, protože se od té doby změnilo:** osoba nebo údaj upravený po sloučení, údaj potvrzený, osoba s novým
  příbuzným, věc, na které staví pozdější sloučení, a věc, kterou cituje něco, co zůstává. U každé položky jde zvolit
  **Ponechat** nebo **Vrátit**.
- Obrázek, který sloučení nahradilo, vrátí jen záloha **Před sloučením**. Průvodce ukáže i rozdíl proti obnovení
  zálohy: záloha by vrátila i všechno ostatní, co se od sloučení ve stromu stalo.
- **Vrátit vše**, nebo **Vybrat jen některé…** (vrátí se jen zaškrtnuté). Zčásti vrácené sloučení jde vracet dál.
  Vrácení si vezme zálohu **Před vrácením sloučení**, vždy, i s vypnutými automatickými zálohami; rotace ji
  nesmaže, dokud jde sloučení provést znovu. Vrácení je v historii změn a jde ho vzít zpět (**Provést sloučení znovu**).
- Samostatný strom, který při sloučení vznikl ze skupiny bez vazby ([A8.8](#A8.8)), zůstane; dialog ho jmenuje.
- **Hranice:** v zamčeném stromu jde sloučení vrátit po odemknutí ve Správě stromů; ve stromu jen ke čtení, až půjde upravovat.
  Když na sloučení staví pozdější sloučení, průvodce to řekne. Vrácení sloučení, které už je ve výzkumu, popisuje
  [A8.13](#A8.13).
- **Ovládání:** krok **Hotovo** → **Vrátit sloučení…**; **Historie sloučení…** → **Vrátit…**; tlačítko „Odebrat N osob“.
- **Platí od:** aplikace 3.32.0; v aplikaci do 3.41.0 se totéž jmenuje **Odvolat sloučení**

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d strings.ts mergeWizard.undoTitle, uWhat, undoLead, undoOwnTrees, segUndo, pickAll, pickLead, redo, backups pre-merge-undo -->
<!-- zdroj: app:debf50cc src/merge/undo-plan.ts, src/merge/undo-view.ts, src/ui/merge-history-ui.ts (zápis se zálohou write.ts writeUndo, AuditLogManager, toast s redo) · strings.ts mergeWizard.undoTitle, undoLead, uRemove, uRestore, uUnjoin, uRemoveDesc, uRestoreDesc, uUnjoinDesc, uKeepHead, uEdited, uProven, uRelative, uLaterMerge, uUsed, uPicture, segKeep, segUndo, vsBackup, pickSome, pickAll, pickLead, btnUndo, builtOn, partlyDone, lockedUndo, undoReadOnly, undoNothing, undone, redo · spec 134 §10 · app:235afcd5 strings.ts mergeWizard.uTree, uTreeDesc · e2a6d712 strings.ts backups pre-merge-undo „Před odvoláním sloučení“ (134 N5, keepFor) -->

<a id="A8.13"></a>
## A8.13 Sloučení do stromu s výzkumem

Do stromu napojeného na výzkum se sloučení zapíše v aplikaci a do výzkumu nejde nic samo. O odeslání rozhodne člověk
v kroku **Hotovo**.

- Napojení stromu na výzkum zůstane. Nové osoby a vazby čekají v aplikaci („neodesláno do výzkumu · N osob“), dokud se
  nevybere **Poslat do výzkumu…**; bez toho zůstanou jen v aplikaci.
- Do výzkumu jdou údaje jako „Z rodokmenu (neověřeno)“, nikdy doložené. Osoby výzkumu si nechají čísla, stav údajů
  i citace. Výzkum dostane změny přes most; agent se nespouští. Když agent právě pracuje, odeslání počká na konec
  jeho kroku.
- Výzkum starší verze posílání po sloučení nezná: pošle se celý strom přes **Co se pošle**
  ([S1](S1-connecting-app-and-research.md)).
- **Co se pošle:** úvodní věta má stejná čísla jako seznam pod ní: „Do výzkumu Horákovi: 5 nových osob, 2 další
  změněné osoby, 3 páry, 4 prameny.“ Spojovací „?“ není nová osoba; nový pár se počítá u svých partnerů a **Páry**
  jsou jen vlastní změny páru. Bez přesného seznamu zůstane věta s tím, co sloučení přineslo.
- **Vrácení před odesláním:** výzkum nedostane nic. **Po odeslání:** v aplikaci se vrátí hned a co vrácení odebere,
  přejde do výzkumu s dalším odesláním jako jiné smazání ([S2.6](S2-edits-from-the-app.md#S2.6)). Vrácení
  v aplikaci odebere i osoby, kterým odeslání dalo číslo výzkumu (číslo není úprava).
  - Dialog řekne „Sloučení bylo {datum} odesláno do výzkumu, takže výzkum jeho osoby už má. Co vrácení v aplikaci
    odebere, přejde do výzkumu s dalším odesláním: výzkum to odebere také, nebo se nejdřív zeptá – když to dokládá
    záznam, když se to tam mezitím změnilo, nebo když chybí hodně osob najednou.“
  - Krok v terminálu je jen další možnost: „V aplikaci se vrácení provede hned. Celé odeslání lze vzít zpět i jedním
    krokem v terminálu výzkumu:“ s příkazem `strom sync undo I0042` a **Kopírovat**; se známým číslem vstupu
    i **Vzít zpět ve výzkumu**, které nabídne i hlášení „Sloučení vráceno…“. Bez známého čísla ukáže `I…`, kde číslo
    najít (`strom input list`), a odkaz na nápovědu **Osoba odebraná v aplikaci**
    ([S2.6](S2-edits-from-the-app.md#S2.6)).
  - Výzkum 1.45.0 a starší osoby sám neodebere. Dialog to řekne („Vrácení v aplikaci je odtamtud neodebere.“) a krok
    v terminálu je potřeba; do té doby výzkum při příští verzi osoby vrátí a aplikace je nabídne k odebrání.
- **Hranice:**
  - **Nový strom** z importu na výzkum napojený nebude; zápis do nového stromu (kopie cíle s importem) je kopie bez
    výzkumu ([S1.10](S1-connecting-app-and-research.md#S1.10));
  - kopie stromu z výzkumu a strom bez výzkumu po sloučení nic neposílají;
  - když je na výzkum napojený zdroj a cíl ne, napojení se do cíle nepřenese; průvodce nabídne směr prohodit;
  - když jsou napojené oba stromy, vazba ani čísla zdroje se nepřenesou a osoby zdroje jsou ve výzkumu cíle nové;
  - když jsou stejní lidé i v jiném stromu napojeném na výzkum, průvodce na to upozorní.
- **Platí od:** aplikace 3.32.0
- **Od aplikace 3.33.0 s výzkumem 1.38.0:** „Z rodokmenu“ platí i pro strom, který sám záznam o importu neměl
  (starší strom, strom psaný ručně, soubor Stromu): sloučení mu ho založí. Výzkum takové údaje drží jako
  z rodokmenu, ne jako potvrzené člověkem ([S6.10](S6-tree-from-another-program.md#S6.10)).

<!-- zdroj: app:debf50cc src/merge/ui.ts step6Research (mergeHold, unsentMerges), src/merge/research-hold.ts, research-marks.ts, same-people.ts · strings.ts mergeWizard.researchKept, resStep5, resPending, sendRes, keepLocal, notSent, resSendLead, resSendNote, resSent, resUndoStep, resUndoHelp, resUndoHelpLink, resComesBack, copy, resAgent, resOld, resNewTree, resSwap, resSwapBtn, resTwo, resSamePeople, modeNewDesc · src/help/topics.ts:38 HELP_LINKS.mergeUndoResearch = 'S2.6' · undoResearchStep (jen záznam I\d+) · research:src/commands/sync.ts:627 sync undo · spec 134 K9.1–K9.6 · app:7a317a1e resSendLeadList (134 V-N5) · 20fb4782 (134 V-N3: číslo výzkumu není úprava, resSent, resUndoStep) · fd794063, 023879dd src/ui/research-undo-step.ts (Kopírovat, undoStepInput, undoStepRun, hlášení odvolání) · f3c66503 (zápis do nového stromu = kopie bez výzkumu) · 3.33.0: app:46973902 src/merge/merged-import.ts, src/import-origin.ts · research:f19661bb (origin.import) · app:7508fd23 src/merge/undo-view.ts undoResearchView (deletionsGo: resSentGoes, resUndoStepChoice; jinak resSent, resUndoStep, resComesBack), src/ui/deleted-things-ui.ts deletionsTakenByResearch (sync.deleted) -->
