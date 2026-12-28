<a id="A7"></a>
# A7 Kniha, stránky a export

Co aplikace Strom dává ze stromu ven (kniha rodu, stránky, soubory pro rodinu i pro jiné programy). Ochranu
žijících osob ve všech výstupech popisuje [S11](S11-protecting-living-people.md). Popisuje aplikaci 3.21.2; změny
z novější verze mají u sebe její číslo.

| Výstup | Co to je |
|---|---|
| **Kniha rodu** | kniha ke čtení od začátku, k tisku na A4 nebo uložení jako HTML ([A7.4](#A7.4)) |
| **Stránky rodu**, **Stránky stromu** | propojený soubor stránek rodů, rodin a osob ([A7.5](#A7.5)) |
| **Stránka osoby** | celý život jedné osoby, k prohlížení, tisku a uložení jako HTML ([A7.6](#A7.6)) |
| **Aplikace i s daty (HTML)** | samostatný soubor s aplikací a stromem ([A7.7](#A7.7)) |
| **Poslat rodině** | jeden soubor e-mailem k otevření, doplnění a poslání zpět ([A7.10](#A7.10), ochrana [S11.4](S11-protecting-living-people.md#S11.4)) |
| **Plakát** | aktuální pohled jako SVG, PNG nebo vícestránkové PDF ([S11.4](S11-protecting-living-people.md#S11.4)) |
| **Darovat rodokmen** | balíček ZIP s rodokmenem jedné osoby nebo páru: průvodní list, aplikace, stránky, kniha, vějíř, GEDCOM ([A7.9](#A7.9)) |
| **Záloha dat (JSON)**, **GEDCOM**, **Tabulka osob (CSV)** | data pro obnovení a pro jiné programy ([A2](A2-loading-a-family-tree.md)); záloha je výstup pro sebe ([S11.5](S11-protecting-living-people.md#S11.5)); vlastní sloupce, filtr a řazení: export z pohledu Tabulka ([A6.7.9](A6-views.md#A6.7.9)) |

- Zálohu a aplikaci s daty jde zašifrovat heslem (**Zašifrovat heslem**); GEDCOM ne. Šifrování funguje jen na zabezpečené
  adrese: přes https, na `localhost` nebo `127.0.0.1` a v souboru otevřeném z disku; na adrese `http://` v síti ne a dialog
  hesla to řekne ([A1.1](A1-the-app-in-brief.md#A1.1)).

<!-- zdroj: app:strings.ts importExport.app, importExport.share, importExport.poster, importExport.book, importExport.backup, importExport.gedcom, importExport.csv · src/ui/import-export.ts (exportTargetTreeJSON, exportTargetTreeApp s heslem; GEDCOM bez hesla) · šifrování jen na zabezpečené adrese: src/crypto.ts isCryptoAvailable, src/crypto-errors.ts resetPasswordError, strings.ts encryptToggle, insecureContext, commit 266d6a76, dirigent:prace/1110-app-github-11-13 -->

<a id="A7.1"></a>
## A7.1 Kdo je žijící osoba

Neplatí od aplikace 3.33.0, nahrazuje ho [S11.1](S11-protecting-living-people.md#S11.1): jedno pravidlo pro všechny
výstupy aplikace i výzkumu.

<!-- zdroj: app:61f9b492 src/privacy.ts isLivingPerson · dirigent:spec/151 K1.1 -->

<a id="A7.2"></a>
## A7.2 Ochrana žijících

Neplatí od aplikace 3.33.0, nahrazuje ho [S11.2](S11-protecting-living-people.md#S11.2) (režimy ochrany)
a [S11.4](S11-protecting-living-people.md#S11.4) (výstupy ven).

<!-- zdroj: app:61f9b492, fe52bfb2 src/privacy.ts PRIVACY_ORDER, applyOutputPrivacy · dirigent:spec/151 K1.2, K1.4 -->

<a id="A7.2.1"></a>
### A7.2.1 Výchozí ochrana podle výstupu

Neplatí od aplikace 3.33.0, nahrazuje ho [S11.3](S11-protecting-living-people.md#S11.3): jeden výchozí režim
z Nastavení pro všechny výstupy ven.

<!-- zdroj: app:61f9b492 src/settings.ts getOutputPrivacy · dirigent:spec/151 K1.3 -->

<a id="A7.3"></a>
## A7.3 Obsah souboru

Při exportu se vedle ochrany volí **Obsah**: co se uloží do souboru.

| Předvolba | Fotky | Přílohy a výřezy pramenů | Poznámky | Zdroje a citace |
|---|---|---|---|---|
| **Kompletní archiv** | ano | ano | ano | ano |
| **Malý soubor k odeslání** | ne | ne | ano | ano |
| **Jen kostra** | ne | ne | ne | ne |

- **Hranice:** struktura stromu a jména zůstávají vždy. Pracovní dílna výzkumu (fronta, úkoly, koncepty
  vyprávění) se do exportu nedává nikdy. Volba ochrany může zdroje a přílohy vynechat i při Kompletním archivu
  ([S11.2](S11-protecting-living-people.md#S11.2)).
- **Od aplikace 3.30.0:** volba **Co exportovat** má vedle **Celý strom** a **Jen aktuální pohled** i **Seznam osob**:
  záloha JSON a GEDCOM jen s osobami seznamu ([A11.9](A11-lists-of-people.md#A11.9)).
- **Od aplikace 3.33.0:** **Co exportovat** má i **Rodokmen osoby…** ([A7.9.6](#A7.9.6)). **Jen aktuální pohled**
  a Rodokmen osoby jdou ve všech formátech exportu: **Poslat rodině**, **Aplikace i s daty (HTML)**, **Záloha dat
  (JSON)**, **Plakát**, **Kniha rodu**, **Propojené stránky**, **GEDCOM** a **Tabulka osob (CSV)**; dřív jen záloha
  JSON a plakát. Výstup pohledu se otevře na zaměřené osobě. Celý strom zůstává jen **Propojit se souborem…**.
- **Od aplikace 3.30.0:** **Fotky** jsou i originály portrétů a fotky svazků. Bez fotek zmizí i ty, také když se
  přílohy exportují; bez příloh zůstanou portréty bez propojení na originál
  ([A12.7](A12-portrait-and-couple-photo.md#A12.7)).
- **Od aplikace 3.33.0:** ochrana vynechá jen prameny citované jen žijícími a přílohy žijících a jejich svazků;
  prameny, citace a přílohy zemřelých zůstávají ve všech formátech ([S11.2](S11-protecting-living-people.md#S11.2)).
  Blok **Ochrana žijících osob** začíná výchozím režimem z Nastavení, záloha JSON Plnými daty
  ([S11.3](S11-protecting-living-people.md#S11.3), [S11.5](S11-protecting-living-people.md#S11.5)).
- **Aplikace novější než 3.41.0:** soubor nese i obrazy pramenů, které jsou jen ve výzkumu, když výzkum běží; stejně
  kniha ([A7.4](#A7.4)), stránky rodu ([A7.5](#A7.5)), uložená stránka osoby ([A7.6](#A7.6)) a uložené HTML
  ([A7.7](#A7.7)). Kolik jich chybí, řekne okno ([A3.8](A3-evidence-in-the-app.md#A3.8)).
- **Od aplikace 3.36.0:** **Seznam osob** v **Co exportovat** jde i do **Poslat rodině**, **Aplikace i s daty
  (HTML)**, **Plakát**, **Kniha rodu**, **Propojené stránky** a **Tabulka osob (CSV)**, jako **Jen aktuální pohled**:
  výstup má osoby seznamu a žijící chrání stejně ([S11.2](S11-protecting-living-people.md#S11.2)).
- **Platí od:** aplikace 2.4.0

<!-- zdroj: app:src/privacy.ts CONTENT_PRESETS, stripResearchWork · strings.ts privacy.contentLabel, privacy.presetComplete, privacy.presetSmall, privacy.presetSkeleton, privacy.dropsSourcesContent · 3.33.0: app:fe52bfb2 src/privacy.ts applyOutputPrivacy (keepDeceasedSources), src/ui/encryption-ui.ts exportPresetPrivacy · 3.30.0: app:33fa6cd4 src/ui/import-export.ts scope 'list', strings.ts exportMenu.scopeLabel, scopeWhole, scopeView, scopeList · 3.33.0: app:index.html data-view-ok, data-person-ok (všechny volby kromě Propojit se souborem), src/ui/import-export.ts exportScoped (pohled: defaultPersonId = fokus), commit 6408f8f9, strings.ts exportMenu.scopePerson, familyPages.exportPages -->

<!-- zdroj 3.36.0: app:8b732804 src/ui/encryption-ui.ts (rozsah list pro send, app, poster, book, pages, csv) · strings.ts export scope list · dirigent:spec/166 N10 -->

<a id="A7.4"></a>
## A7.4 Kniha rodu

Kniha rodu je kniha ke čtení od začátku: rodokmen, rodiny po generacích, vyprávění a prameny.

- **Co do knihy:** **Celý strom** · **Rody** (jeden nebo víc) · **Předci osoby** · **Potomci osoby** (výběr osob
  [A7.4.1](#A7.4.1)).
- **Části knihy** v tomto pořadí: **Obsah**, **Rodokmen rodu**, **Rodiny** (vždy), **Vyprávění**, **Graf a časová
  osa života**, **Doba (dějiny)**, **Prameny**, **Výřezy zápisů a fotky**, **Další rodiny (malé rody)**,
  **Rejstřík osob**.
- Část bez obsahu se vynechá a dialog řekne proč: Vyprávění potřebuje vyprávění, graf jinou podrobnost než
  stručnou, Doba dějiny, Prameny citované prameny, Výřezy fotku nebo výřez. Další rodiny jsou jen v knize celého
  stromu.
- **Předvolba:** **Pro rodinu** (všechny části, běžná podrobnost, bez poznámek a údajů pro badatele) ·
  **Pro badatele** (plná podrobnost, poznámky, údaje pro badatele: stav doložení a rozpory,
  [R3.8](R3-verification-and-citation.md#R3.8)) · **Vlastní**. Výchozí je Celý strom, Pro rodinu, ochrana z Nastavení
  ([S11.3](S11-protecting-living-people.md#S11.3)) a jazyk aplikace.
- **Název** se tvoří podle výběru (název stromu, Rod X, Předci: jméno, Potomci: jméno) a jde přepsat.
- **Jazyk knihy** mění nadpisy a popisky; údaje ze stromu se nepřekládají.
- Volby se pamatují pro každý strom.
- **Ovládání:** export **Kniha rodu**; okno knihy: tisk na A4 a **Uložit jako HTML**.
- **Platí od:** aplikace 3.19.0; předvolba Vlastní aplikace 3.21.0
- **Od aplikace 3.30.0:** část **Výřezy zápisů a fotky** dává do kapitoly rodiny i fotku svazku nad události páru;
  strom, jehož jediné obrázky jsou fotky svazků, tu část nabídne ([A12.6](A12-portrait-and-couple-photo.md#A12.6)).
- **Od aplikace 3.33.0:** výběr **Dům** (kniha o jednom domě), část **Domy** a **Rejstřík domů**
  ([S10.10](S10-houses.md#S10.10)); v části **Domy** vyprávění o domě (i koncept, bez štítku), fotky domu a obce a s
  přepínačem **Poloha a mapa domů** výřez mapy ([S10.14.2](S10-houses.md#S10.14.2), [S10.7.1](S10-houses.md#S10.7.1),
  [S10.3.4](S10-houses.md#S10.3.4)). V **Části knihy** je u části **Domy** přepínač **Vyprávění o domech se žijícími
  osobami** (výchozí zapnutý); vypnutý vynechá vyprávění, ve kterém vystupuje žijící osoba. Nabídne se, jen když takové
  vyprávění v knize je.
- **Od aplikace 3.33.0:** ochrana žijících je blok **Ochrana žijících osob**
  ([S11.2](S11-protecting-living-people.md#S11.2)). Strom bez zapamatované volby začne výchozím režimem z Nastavení,
  jinak „naposledy pro tento strom“; volbu sdílí kniha s propojenými stránkami
  ([S11.3](S11-protecting-living-people.md#S11.3)). Žijící se počítají v celém stromu; obálka chráněné knihy řekne
  „Údaje žijících osob jsou zkrácené.“ Přepínač **Poloha a mapa domů** předvyplní Nastavení
  ([S10.3.4](S10-houses.md#S10.3.4)).
- **Od aplikace 3.36.0:**
  - **Co do knihy** nabízí i **Rodina osoby** a **Seznam osob** ([A7.4.1](#A7.4.1));
  - za **Výřezy zápisů a fotky** je část **Materiály**, ve výchozím stavu zapnutá: vlastní obrázky osoby v mřížce
    po třech (druh, popisek, rok; dlaždice se nikdy nerozdělí na dvě strany) a dokumenty PDF jménem, v kapitole osoby
    při každé podrobnosti. Jsou to tytéž soubory jako v galerii stránky osoby; chráněná žijící osoba je nemá. Bez
    obrázků a dokumentů se část nenabídne: „Lidé ve výběru nemají obrázky ani dokumenty.“;
  - osoba v knize má dějiny za života ([A6.3.8](A6-views.md#A6.3.8)) a stejné údaje jako na stránce osoby
    ([A7.4.2](#A7.4.2)).
- **Od aplikace 3.37.0:** přepínač **Spolehlivost údajů** („U údajů značka, kdo za nimi stojí; legenda v úvodu.
  Výchozí podle Nastavení.“) stojí s **Poznámkami osob** a **Údaji pro badatele** v řádku **Spolehlivost, poznámky
  a údaje pro badatele**. **Pro rodinu** ho bere z Nastavení, **Pro badatele** ho zapne; stav doložení u údaje je
  teď značka. **Údaje pro badatele** jsou rozpory a oddíl **Pro badatele** ze stránky osoby. Kniha se spolehlivostí
  má za **Obsahem** list **Jak číst knihu** ([S7.11](S7-reliability-and-verification.md#S7.11),
  [S7.11.1](S7-reliability-and-verification.md#S7.11.1)).
- **Od aplikace 3.37.0:** část **Vějíř předků** hned za **Rodokmenem rodu**: stránka s polovinou vějíře předků jedné
  osoby, ve výchozím stavu vypnutá ([A7.4.3](#A7.4.3)).

<!-- zdroj 3.37.0: app:141fe900 src/book-options.ts reliability, applyBookPreset, bookPresetOf, src/book-memory.ts, src/ui/book-ui.ts · strings.ts book.dlg.reliability, reliabilityHint, research, researchHint, notesRow, notesSummary · dirigent:spec/167 §3 -->

<!-- zdroj 3.36.0: app:5e23f5d3 src/book-options.ts (část materials, výchozí zapnutá), src/book-blocks.ts (mřížka po třech, PDF jménem, každá podrobnost, ne chráněná žijící) · strings.ts book.parts.materials, book.unavailable.materials · app:59891c98 · dirigent:spec/166 C33 -->
<!-- zdroj: app:src/book-options.ts (části, předvolby, výchozí :55) · strings.ts book.dlg.kind, book.dlg.parts, book.dlg.preset, book.dlg.lang, book.parts, book.unavailable · CHANGELOG.cs.md 3.19.0, 3.21.0 · 3.33.0 vyprávění o domě: app:28099151 src/book.ts houseStoryForOutput, src/book-houses.ts (bez štítku), src/book-options.ts housesStoryWithLiving, bookHouseStoriesLiving, src/ui/book-ui.ts book-house-stories, strings.ts book.dlg.houseStoriesLiving, houseStoriesLivingHint · ochrana: app:355a550d src/ui/book-ui.ts:1262 (strom.book.{treeId}, jinak Nastavení), strings.ts book.coverProtected · přepínač: app:51223455 src/ui/book-ui.ts:485, :1264 houseMaps, strings.ts outputHouseLocation.housesSwitch -->

<a id="A7.4.1"></a>
### A7.4.1 Výběr osob do knihy a stránek

| Výběr | Osoby | Pořadí |
|---|---|---|
| Celý strom | všechny osoby | podle narození |
| Rody | členové rodů s rodinami a manželky a manželé členů | kapitola na každý rod |
| Předci osoby | předci do zvoleného počtu generací a svazky, ze kterých členové pocházejí | generace po generaci, otec před matkou |
| Potomci osoby | potomci do zvoleného počtu generací přes syny i dcery, s partnery a všemi svazky | podle narození |
| Vybrané osoby (jen stránky) | jen vybrané osoby; rodina jen tehdy, když jsou vybraní oba partneři | – |
| Rodina osoby (od aplikace 3.36.0) | osoba a příbuzní jejího kruhu příbuznosti | rodiny podle sňatků, ostatní v **Další osoby** |
| Seznam osob (od aplikace 3.36.0) | osoby uloženého seznamu | rodiny podle sňatků, ostatní v **Další osoby** |

- **Hranice:** linii předků a potomků nesou rodiče biologičtí a osvojitelé. Nevlastní rodič a pěstoun linii
  nenesou. Otcem se rozumí rodič muž, biologický před osvojitelem.
- **Platí od:** aplikace 3.19.0; Vybrané osoby aplikace 3.21.0
- **Od aplikace 3.33.0:** výběr **Rodokmen osoby** (předci a jejich rodiny) v knize i ve stránkách: osoby výřezu
  daru zvolené osoby s volbou **Rodiny předků po** ([A7.9.1](#A7.9.1)); kapitoly rodin jdou po generacích od
  nejstarších předků. Název knihy je „Rodokmen: jméno“. V rodině kapitoly může být jmenované i dítě mimo výřez.
- **Od aplikace 3.36.0:** výběr **Rodina osoby** (nejbližší příbuzní po kruzích) a **Seznam osob** (lidé uloženého
  seznamu) v knize i ve stránkách:
  - **Rodina osoby** má osobu a kruh − / + jako výběr okna ([A6.6.5](A6-views.md#A6.6.5)); vlastní osy z výběru okna
    krok změní na nejbližší kruh. Název knihy je „Rodina osoby: jméno“;
  - **Seznam osob** nabízí seznamy stromu, které mají někoho, s počtem osob; jen ve stromu se seznamem osob.
    Smazaný nebo vyprázdněný seznam vrátí výběr na celý strom. Název knihy je název seznamu;
  - název nejmenuje osobu, kterou kniha chrání;
  - v knize seznamu, rodiny osoby nebo vybraných osob má místo každá vybraná osoba: koho nepopíše žádná kapitola
    rodiny (ani jako partnera, ani jako dítě), je v kapitole **Další osoby** za kapitolami (obsah, boční obsah,
    rejstřík, odhad i stránky). Titulní strana a odhad počítají vybrané osoby, jako dialog;
  - stránky ze seznamu, výběru nebo rodiny osoby nedají stránku chráněné žijící osobě a úvod to řekne
    ([S11.2](S11-protecting-living-people.md#S11.2)).

<!-- zdroj: app:src/lineage.ts selection, :279 isDescentLink · strings.ts book.dlg.kind, book.dlg.kindHint · 3.33.0: app:src/book-model.ts kind 'gift' (giftCutIds, giftLevels: generace od nejstarších), src/book-options.ts titleGift, src/ui/book-ui.ts giftDepth, commity 6408f8f9, 040aaaaf · dirigent:prace/1126-app-093-darovat-rodokmen (B5: kniha jmenuje i dítě mimo výřez) -->

<!-- zdroj 3.36.0: app:59891c98 src/book-options.ts KINDS (family, list), src/book-model.ts, src/ui/book-ui.ts (kruh − / +, vlastní osy → nejbližší kruh, seznamy s osobami, prázdný seznam → celý strom, název), src/family-pages.ts · app:3a173213 src/book.ts (Další osoby, počty) · app:dd03f315 src/family-pages.ts (selLivingNote) · strings.ts book.dlg.kind.family, book.dlg.kind.list, book.dlg.kindHint, book.titleFamily, book.otherPersons, familyPages.selLivingNote · dirigent:spec/166 O7, C29, A1 -->

<a id="A7.4.2"></a>
### A7.4.2 Osoba a rodina v knize, na stránkách a v dárku

Kniha rodu, rodinné stránky a stránky a kniha dárku říkají o osobě a rodině totéž co stránka osoby
([A7.6](#A7.6)). Rodina na stránkách je jako kapitola rodiny v knize.

- **Jiné tvary jména** (jiný pravopis, přezdívka, jméno po statku) stojí pod jménem: „též Jan, Johann“.
- **Dějiny za života** osoby ([A6.3.8](A6-views.md#A6.3.8)): v knize část **Doba (dějiny)**, na každé stránce osoby
  rodinných stránek a v dárku skupina **Dějiny**; osoba ani rodiče bez místa s rokem mají jen větu pod časovou osou.
- **Časová osa osoby** v knize má i účast na cizí události (kmotr, svědek, [A10.5](A10-shared-events.md#A10.5)), jako
  stránka osoby, i mezi hlavními řádky. Při podrobnosti **Běžně** zůstávají sčítání lidu, vojenská služba,
  naturalizace a každá událost sdílená s jinými; sčítání, služba a naturalizace jsou i mezi údaji osoby jako
  bydliště (místo a rok), kromě toho, co řekne řádek **Rodina spolu**.
- **Rodina:**
  - dítě, které není vlastní dítě páru, řekne jak: „adoptované dítě“, „nevlastní dítě (Jan Horák)“, „v pěstounské
    péči“;
  - sňatek ukáže poznámku svazku, úmrtí partnera jeho příčinu;
  - fotka svazku stojí pod partnery s druhem a datem;
  - řádek **Rodina spolu** nese poznámku události. Sčítání lidu domácnosti je pod **Rodina spolu** v rodině, která
    tvoří většinu domácnosti, i když v ní nejsou všichni; osoba mimo rodinu je jmenovaná celým jménem. Časové osy
    partnerů ho nemají;
  - rodiny rodu, výběru i člena a partneři jdou v pořadí sňatků ([A6.1.7](A6-views.md#A6.1.7));
  - svazek bez sňatku je vztah: sňatky v knize a **Další rodiny** mají u něj ⚯, ne prstýnky. Od aplikace 3.37.0
    začíná vztah na rodinných stránkách a v knize slovy („začátek vztahu 1852“), ne znakem ⚯, který se v drobném
    písmu četl jako „oo“.
- **Prameny:** hlavní citace údaje má ★ a spolehlivost jako na stránce osoby ([A3.2.2](A3-evidence-in-the-app.md#A3.2.2));
  rodinné stránky i stránky dárku ★ převezmou.
- **Data:** rok, který není jistý, zůstává zapsaný se svou nejistotou: „~1798“, „<1798“, „>1919“, rozpětí „1850–1855“
  (roky života, sňatky, povolání, bydliště, záhlaví stromu, generace rodu „narozeni ~1798“, pruhy grafů, řádky
  časové osy rodu, **Další rodiny**, rejstřík a mapa obcí, obálka dárku). Celé datum je slovy v jazyce výstupu
  („12. 3. 1860“, „kolem 1880“). Věk u úmrtí s nejistým datem je „asi 62“, nebo žádný.
- **Od aplikace 3.37.0:** povolání a bydliště osoby v knize jdou podle data, ne podle pořadí zápisu: „čeledín (1778),
  tkadlec (1790), domkář (1797)“; bez data na konci.
- **Jména** podle **Zobrazení příjmení** a **Zobrazovat tituly** ([A4.6](A4-surnames-and-families.md#A4.6)).
- **Hranice:** chráněná žijící osoba nic z toho nemá (tvary jména, vztah dítěte, poznámky, fotku svazku, materiály,
  dějiny) ([S11.2](S11-protecting-living-people.md#S11.2)).
- **Ovládání:** dialog knihy (**Části knihy**, podrobnost **Stručně** · **Běžně** · **Vše**); dialog stránek, řádek **Stránky osob**; dárek
  **Nastavení knihy…** a **Nastavení stránek…** ([A7.9.3](#A7.9.3)).
- **Platí od:** aplikace 3.36.0

<!-- zdroj: app:cc5dbd22 src/book-blocks.ts:608–611 (book-aka), src/family-pages-html.ts:1100, src/person-page.ts:1500 · strings.ts personPage.alsoKnown · app:3b9f2791, d45046d1 (dějiny, historyNoPlace) · app:4bc0a758 src/book-blocks.ts (kmotr, svědek v ose osoby) · app:592ef990 (Běžně: sčítání, vojsko, naturalizace, sdílené) · app:fe968c07 (vztah dítěte, poznámka sňatku, příčina úmrtí, fotka svazku, Rodina spolu s poznámkou) · app:ceab1338 (sčítání pod Rodina spolu v rodině většiny) · app:f08db634 · app:ca7b442f (⚯ ve sňatcích a Další rodiny) · 3.37.0: app:8ce89328 strings.ts unionStart „začátek vztahu“ · app:57f056f5, 9d1067f8 (★ hlavní citace) · app:94e9ca05, b69a0ca9, c638b6a2 src/dates.ts shownYear, lifeYears, formatFlexDate · strings.ts familyPages.familyTogether, card.ageAbout · dirigent:spec/166 C19, C21, C25, C26, B-N1–B-N5, N1, O3, X2 -->
<!-- zdroj 3.37.0 (pořadí): app:e1f7574b src/book-blocks.ts (povolání a bydliště podle data, bez data na konci), src/person-page.ts (povolání) · src/__tests__/book-occupations-order.test.ts, person-page.test.ts · dirigent:tiket K068 (b), spec/176 -->

<a id="A7.4.3"></a>
### A7.4.3 Vějíř předků v knize a na rodinných stránkách

Kniha rodu může mít stránku s polovinou vějíře předků jedné osoby. Rodinné stránky mají vějíř nad tabulkou stránky
**Předci osoby**.

- **Kniha:**
  - část **Vějíř předků** je v **Částech knihy** hned za **Rodokmenem rodu**; ve výchozím stavu je vypnutá a předvolby
    ji nemění. **Generací:** 4–6, výchozích 5 („Polovina vějíře na stránce A4 na šířku.“); při 6 má vnější prstenec
    jen jména;
  - osoba ve středu: hlavní osoba knihy (**Předci osoby**, **Potomci osoby**, **Rodokmen osoby**, **Rodina osoby**);
    ostatní knihy mají volbu **Osoba ve středu:**, výchozí je osoba ve fokusu. Kniha domu vějíř nemá („Kniha domu
    vějíř nemá: dům nemá jednu osobu ve středu.“). Osoba bez známých rodičů: „… nemá známé rodiče; vějíř se
    nevytiskne.“;
  - stránka **Vějíř předků – jméno** stojí za **Obsahem** a listem **Jak číst knihu**, před první kapitolou, s vlastní
    položkou v obsahu; tiskne se na vlastní stránku A4 na šířku, písmo nejméně 6 bodů. Odhad stran ji počítá;
  - barvy vždy podle rodu s legendou rodů, styl a čísla předků z výchozího vzhledu vějíře v Nastavení
    ([A6.4.3](A6-views.md#A6.4.3)); jméno a roky, bez portrétů;
  - vějíř ukazuje všechny známé předky stromu, i ty bez kapitoly v knize. V okně knihy výseč s kapitolou otevře
    kapitolu („Klepnutí na předka otevře jeho kapitolu.“), rámeček má lupu ＋ − ⛶; v tisku odkazy nejsou.
- **Rodinné stránky:** stránka **Předci osoby** má vějíř nad tabulkou od 3 generací. Prstenců je tolik, kolik generací
  stránky a známých předků, nejvýš 10; u volby všech generací ve stromu hlubším než 10 věta „Vějíř ukazuje nejvýš 10
  generací, další jsou v tabulce pod ním.“ (i v tisku). Výseč vede na stránku předka; lupa ＋ − ⛶.
- **Hranice:** ochrana žijících jako ve zbytku výstupu ([S11.2](S11-protecting-living-people.md#S11.2)): chráněná žijící
  osoba má ve výseči totéž jméno jako v textu (**Iniciály + rok narození** iniciály, **Jen příjmení** a **Skrýt jména**
  „Žijící osoba“); **Vynechat žijící** nechá jejich výseče prázdné (žijící osoba ve středu bez jména v nadpisu); řádek
  s počty počítá jen to, co je vidět.
- **Ovládání:** dialog knihy: **Části knihy** → **Vějíř předků**, **Generací:**, **Osoba ve středu:**; dárek:
  **Nastavení knihy…** ([A7.9.3](#A7.9.3)); rodinné stránky: stránka **Předci osoby**
- **Platí od:** aplikace 3.37.0

<!-- zdroj: app:45b976a7, 3a879886, 10a33a96, ce887c72, 567256c0, 27fa5d5c, 009b2ab8, c126625a src/book-options.ts:36 BOOK_PART_KEYS (fan za tree), :45 OPTIONAL_PARTS, :51 fan vždy vypnutý, :54 generace 4–6 výchozí 5, :304 bookFanCenter (hlavní osoba, fanCenter, focusId), :332 dům bez vějíře · src/book.ts (stránka za Obsahem a Jak číst knihu, #book-fan, @page fan, písmo ≥ 6 pt, odhad +1) · src/family-pages-html.ts:558–640 ancestorsFanFor (FAN_MIN_GENERATIONS 3, FAN_MAX_GENERATIONS 10, rings = min(hloubka, 10, nejhlubší), capped, omitFanData, Žijící osoba), src/fan-chart.ts:54–55 · strings.ts book.parts.fan, book.fanTitle, fanTap, fanNoParents, fanNoParentsTree, book.unavailable.fanHouse, book.dlg.fanCenter, fanGens, fanHint, fanHint6, familyPages.ancFanCap · CHANGELOG.cs.md 3.37.0 „Vějíř předků v rodinné knize“ · dirigent:spec/169 §1–§7, ZADANI_DEV_vejir-v-knize -->

<a id="A7.5"></a>
## A7.5 Stránky rodu a stránky stromu

Stránky jsou propojený soubor stránek: rod, rodiny a osoby s odkazy mezi sebou a s rejstříky osob, rodin,
příjmení a obcí.

- **Stránky rodu:** jeden nebo víc rodů ([A4](A4-surnames-and-families.md)).
- **Stránky stromu:** **Stránky celého stromu** (všechny rody a Další rodiny), **Vybrané osoby**, předci osoby
  se zvoleným počtem generací.
- Ochrana žijících a prameny podle [S11.2](S11-protecting-living-people.md#S11.2); výchozí z Nastavení
  ([S11.3](S11-protecting-living-people.md#S11.3)).
- Chráněná žijící osoba nemá vlastní stránku ani odkaz; v rejstříku je pod chráněným jménem.
- **Platí od:** Stránky rodu aplikace 3.20.0; Stránky stromu aplikace 3.21.0
- **Od aplikace 3.33.0:** volba **Domy**: domy s historií, rejstřík domů a stránka každého domu
  ([S10.10](S10-houses.md#S10.10)), u domu i vyprávění (i koncept, bez štítku), fotky domu a obce a výřez mapy
  s polohou ([S10.14.2](S10-houses.md#S10.14.2), [S10.7.1](S10-houses.md#S10.7.1),
  [S10.3.4](S10-houses.md#S10.3.4)). U volby **Domy** je přepínač **Vyprávění o domech se žijícími osobami** (výchozí
  zapnutý); vypnutý vynechá vyprávění, ve kterém vystupuje žijící osoba. Nabídne se, jen když stránky domů takové
  vyprávění mají. Koncept vyprávění osoby a páru je ve stránkách bez štítku **Návrh** ([A7.8](#A7.8)).
- **Od aplikace 3.33.0:** ochrana žijících jako v knize ([A7.4](#A7.4)): blok **Ochrana žijících osob**, volba
  společná s knihou, jinak výchozí z Nastavení; s Plnými daty dialog upozorní, že stránky ponesou údaje žijících.
  Okno **Stránky rodu** v aplikaci má volbu v liště **Ochrana: {režim} ▾**; okno i jeho tisk se řídí jí a zpět se
  nezapisuje ([S11.4](S11-protecting-living-people.md#S11.4)). Přepínač **Poloha a mapa domů** předvyplní
  Nastavení ([S10.3.4](S10-houses.md#S10.3.4)).
- **Od aplikace 3.36.0:** stránky jdou udělat i z **Rodiny osoby** a ze **Seznamu osob** ([A7.4.1](#A7.4.1)). Každá
  stránka osoby má dějiny za života ([A6.3.8](A6-views.md#A6.3.8)), když je v řádku **Stránky osob** zapnutá skupina
  **Dějiny**; dřív patřily k oddílu pro badatele. Osoba a rodina mají stejné údaje jako v knize ([A7.4.2](#A7.4.2)).
- **Od aplikace 3.37.0:** **Stránky osob** mají skupinu **Spolehlivost údajů** (pamatuje se, výchozí z Nastavení):
  u údajů na stránkách osob značka, legenda **Co značky znamenají** na úvodu („U údajů na stránkách osob stojí
  značka. Říká, kdo za hodnotou stojí.“) a odkaz na ni v patičce stránek osob. Okno **Stránky rodu** v aplikaci se
  řídí nastavením karty osoby ([S7.11](S7-reliability-and-verification.md#S7.11)).
- **Od aplikace 3.37.0:** stránka **Předci osoby** má nad tabulkou vějíř předků ([A7.4.3](#A7.4.3)).

- **Aplikace novější než 3.41.0:** volba **I soukromé obrázky** se u stromu pamatuje.

<!-- zdroj 3.36.0: app:3b9f2791 src/family-pages.ts (výzkumné dějiny ke každé stránce osoby, skupina history, ne vázané na research) · app:59891c98 src/ui/family-pages-ui.ts · strings.ts familyPages.groupsRow, familyPages.groups.history · dirigent:spec/166 N1, O7 -->

<!-- zdroj: app:src/family-pages.ts · strings.ts familyPages.menuItem, familyPages.treePages, familyPages.treePagesAction, familyPages.indexTitle · spec 026 · CHANGELOG.cs.md 3.20.0, 3.21.0 · 3.33.0 vyprávění: app:28099151 src/family-pages.ts houseStoriesLiving, src/family-pages-html.ts setStoryHouses, coupleChapterHtml bez draftTag, src/house-page.ts storyLiving, src/ui/book-ui.ts syncPages book-house-stories, src/book-memory.ts PagesChoices.houseStoriesLiving · chráněná osoba bez stránky: src/family-pages.ts isProtectedPerson · 3.33.0 ochrana: app:355a550d src/ui/book-ui.ts, src/ui/family-pages-ui.ts windowPagesPrivacyPreset, setWindowPagesMode, strings.ts familyPages.privacyWarn, privacy.compactPrefix · 0ad8f5e9 windowPrintFooterCss · přepínač: app:51223455 -->

<a id="A7.5.1"></a>
### A7.5.1 Dějiny na časové ose rodu

Časová osa rodu (**Časová osa rodu →** na stránce rodu) ukazuje dějiny v obcích rodu se symbolem jejich druhu.

- **Dějiny země nebo kraje** jsou svislé pruhy přes graf. Jejich symboly mají nahoře vlastní řádek **Dějiny**.
- **Symboly blízko sebe** se spojí do jedné kulaté značky s počtem; po najetí myší vypíše události.
- **Místní dějiny** (**Dějiny místa**, **Z pramenů výzkumu**) obce, která má v grafu vlastní řádek, jsou symbol na
  řádku obce v barvě původu. Obec bez řádku má svislý pruh jako dějiny země.
- **Seznam:** řádek dějin má symbol druhu v barvě původu. Za textem je obec, u dějin země nebo kraje jejich název,
  jen když jsou dějiny rodu aspoň ze dvou zemí nebo krajů.
- **Druhy dějin:** druhá řada čipů pod **Druhy událostí**: **Vše** a druhy dějin na stránce, každý se symbolem.
  Zvolené druhy nechají jen své řádky, pruhy a symboly. Řada je jen při aspoň dvou druzích a jen se skriptem
  stránky; s vypnutým čipem **Dějiny** zmizí.
- Čip **Dějiny** v **Druhy událostí** má symbol druhu „jiné“.
- **Ovládání:** stránky rodu: **Časová osa rodu →**, čipy **Druhy událostí** a **Druhy dějin**
- **Platí od:** aplikace 3.31.0
- **Od aplikace 3.36.0:** dějiny jsou z míst a let, kdy tam členové rodu a jejich manželky a manželé žili, podle
  pravidla dějin osoby ([A6.3.8](A6-views.md#A6.3.8)), bez míst rodičů; každá událost jednou. Dřív dějiny každé obce
  rodu za celé období rodu. Chráněná osoba se nepočítá. Událost země nebo kraje druhu „jiné“ na ose rodu není.

<!-- zdroj 3.36.0: app:1a84d85b src/rod-timeline.ts buildRodTimeline (členové a manželé bez ochrany přes computeTimelineHistory, livedSpan; region kind other vynechán) · dirigent:spec/166 N8 -->

<!-- zdroj: app:6caa471e src/family-pages-html.ts tlSymHtml, tlScopeClass, onRow (scope ≠ region a obec s řádkem → symbol na řádku, jinak pruh se symbolem sp-tl-bandsym), histChips (rodTimelineHistKinds > 1, js-only, Vše + druhy), řádek seznamu (symbol, place ?? region), čip hist se symbolem other, skript data-hk-off · src/rod-timeline.ts RodTimelineHistory scope, region (jen při ≥ 2 regionech), rodTimelineHistKinds · src/family-pages-css.ts (skrytí s vypnutými Dějinami) · strings.ts familyPages.tlLink, tlKindsLabel, tlKinds.hist, tlHistNote, tlHistKindsLabel, history.filterAll · dirigent:spec/121 „Časová osa rodu stejně jako hlavní osa“, Rozhodnutí 20. 11. (místní na řádku obce) -->

<a id="A7.6"></a>
## A7.6 Stránka osoby

**Stránka osoby** ukazuje celý život jedné osoby: data slovy, rodinu jako malý rodokmen, vyprávění, místa života
na mapě, osu života s dějinami, výřezy z matrik a prameny a oddíl **Pro badatele**.

- **Uložit jako HTML** vytvoří jeden samonosný soubor, který se otevře offline v každém prohlížeči. Skupiny
  obsahu a ochrana žijících jdou zvolit ([S11.3](S11-protecting-living-people.md#S11.3)); volba se pamatuje.
- **Od aplikace 3.28.0:** v okně aplikace vede **◎ Cesta předků na mapě ›** na cestu předků osoby v Migraci
  v čase ([A6.5.4](A6-views.md#A6.5.4)). Uložená stránka ho nemá. Stojí v oddílu **Místa života**; osoba s nejvýš
  jedním vlastním místem, která má předky na mapě, ho má na vlastním řádku tam, kde by oddíl byl.
- **Od aplikace 3.30.0:** galerie **Obrázky a dokumenty** začíná fotkou každého svazku osoby („{A} a {B} · fotka
  svazku“). Zvětšení portrétu s originálem má přepínač **Portrét** | **Celá fotka**, uložená stránka odkaz **Celá
  fotka**, když soubor tu fotku nese. ⋯ **Další akce** nabízí **Upravit výřez portrétu**
  ([A12.3](A12-portrait-and-couple-photo.md#A12.3), [A12.6](A12-portrait-and-couple-photo.md#A12.6)).
- **Od aplikace 3.33.0:** vyprávění od výzkumu, které ještě není schválené, má štítek **Návrh** jen ve stránce osoby
  v okně aplikace. Uložená stránka ho dá stejně jako schválené vyprávění, bez štítku; totéž vyprávění páru a jeho
  odkaz ([A7.8](#A7.8)).
- **Od aplikace 3.33.0:** okno stránky osoby má v liště před **Tisk** volbu **Ochrana: {režim} ▾** (na telefonu
  první položka **⋯**), jen když jsou na stránce žijící. Začne volbou uložení stránky osoby, jinak výchozím
  z Nastavení; okno i tisk se řídí jí. Tisk chráněné stránky má v patičce „chráněno: {režim}“. **Uložit jako HTML**
  má blok **Ochrana žijících osob** za názvem souboru a řádek „Týká se jen žijících: …“; bez žijících začne Plnými
  daty ([S11.4](S11-protecting-living-people.md#S11.4)).
- **Od aplikace 3.36.0:** ochranu stránky osoby si pamatuje strom, jen když stránka měla žijící; okno i uložení
  začnou příště touto volbou. Režim z Nastavení se nepamatuje a přísnější režim nastavený v Nastavení po volbě
  vyhraje; Iniciály, které zapsala aplikace 3.35.0 bez volby, přísnější Nastavení nepřebijí
  ([S11.3](S11-protecting-living-people.md#S11.3)). Texty hypotéz výzkumu na stránce (název, poznámka) jmenují
  žijící jako stránka, kromě Plných dat.
- **Od aplikace 3.33.0:** v režimu prohlížení se stránka otevře tlačítkem **Stránka osoby** ve čtecím detailu osoby
  a je bez úprav, akcí výzkumu a kontroly osoby; uložení a tisk zůstávají ([A9.9.1](A9-using-the-app.md#A9.9.1)).
- **Od aplikace 3.35.0:** osoba s dětmi má na stránce osoby oboustranný vějíř s nejvýš 3 generacemi potomků, oddíl
  **Předci a potomci** („5 generací předků · 3 generace potomků · 63 osob“). Výchozí barvy jsou po liniích, když vějíř
  ukazuje aspoň dvě linie, jinak podle pohlaví; legenda linií stojí pod ním. Přepínače **Tvar vějíře** (**Předci** ·
  **Oboustranný**) a barev (**Rody**, jen při aspoň dvou rodech · **Pohlaví** · **Linie**) si pamatuje zařízení;
  uložená stránka a tisk kreslí zvolený vějíř bez přepínačů. Stejné výchozí barvy má uložená stránka a vějíř v daru.
  Klepnutí na osobu ve vějíři ukáže nabídku s její stránkou ([A6.4](A6-views.md#A6.4)).
- **Od aplikace 3.36.0:** řádky oddílu **Časová osa života** o jiných osobách říkají jejich vztah k osobě („Narodil
  se syn …“, „Sňatek — manželka …“) a stejná jména rozliší rokem narození; totéž uložená stránka, rodinné stránky
  a kniha ([A6.3.7](A6-views.md#A6.3.7)). V okně aplikace je nahoře v **⋯** **Rodina osoby**: stránka se zavře
  a rodina osoby se vybere v pohledu pod ní ([A6.6.5](A6-views.md#A6.6.5)).
- **Od aplikace 3.36.0:**
  - **Prameny:** u pramene, který dokládá údaje, je u hlavní citace údaje ★ a spolehlivost citace (**Originál**,
    **Opis / index**, **Nejisté**), i v režimu prohlížení a v uloženém souboru ([A3.2.2](A3-evidence-in-the-app.md#A3.2.2)).
    V okně aplikace je u údaje se 2 a víc citacemi za **Otevřít pramen ›** tlačítko **☆ Označit jako hlavní**; označení
    je jeden krok **Zpět** se zprávou jako v prohlížeči pramene. Rodinné stránky ★ převezmou;
  - **Dějiny za života** jsou dějiny osoby ([A6.3.8](A6-views.md#A6.3.8)): dějiny podle míst rodičů mají „podle míst
    rodičů“, osoba ani rodiče bez místa s rokem mají pod časovou osou jen větu; vypínač dějin skryje i ji;
  - data slovy v jazyce stránky („12. 3. 1860“, „kolem 1880“), jako rodinné stránky; roky s nejistotou „~1880“;
  - jména podle **Zobrazení příjmení** ([A4.6](A4-surnames-and-families.md#A4.6)), i iniciály portrétu a jména na mapě;
  - svazek, který nikdy nebyl sňatkem, je vztah: graf života má značku „⚯ začátek vztahu – Anna Vlková“, v legendě
    „vztah“ a „partnerky“ / „partneři“, mapa říká začátek vztahu, úseky chronologie jsou „Před vztahem“ a „Od začátku
    vztahu“;
  - graf života má po konci svazku bez sňatku „po rozchodu“, po rozvodu „po rozvodu“; obojí bez šrafy. Šrafa
    a „vdovství“ v legendě jsou jen pro ovdovění.
- **Od aplikace 3.37.0:**
  - karty, štítky a popisky svazků rodokmenu na stránce osoby a vějíř předků píšou rok jako ostatní výstupy
    („~1775–1840“, „1802–1804 – <1850“, „⚭ ~1888“), ne slovy („kolem 1775 – 1840“); vějíř v aplikaci slova
    ponechává;
  - vdovství je jen po sňatku: po smrti partnera, se kterým osoba sezdaná nebyla, má graf života „po smrti partnera“
    („po smrti partnerky“), bez šrafy;
  - povolání jdou podle data, ne podle pořadí zápisu; bez data na konci. Totéž kniha, i u bydliště
    ([A7.4.2](#A7.4.2)).
- **Od aplikace 3.37.0:** u jména, narození, úmrtí, sňatku a událostí časové osy stojí značka spolehlivosti,
  s řádkem původu osoby a legendou **Co značky znamenají**; okno se řídí **Nastavení → Karta osoby → Spolehlivost
  u údajů v kartě osoby**. **Uložit jako HTML** má řádek **Spolehlivost údajů** (pamatuje se pro strom, jinak
  z Nastavení). Oddíl **Pro badatele** má místo jistoty údajů skupinu **Doložení údajů** („Doloženo prameny: 12
  z 20 údajů“) ([S7.11](S7-reliability-and-verification.md#S7.11)).
- **Od aplikace 3.38.0:** mapa **Míst života** seskupí blízká místa do shluků podle polí mřížky: shluk je pilulka
  s počtem, popsaná největším místem „a okolí“ (na počítači s roky); dlouhý název se zkrátí na konci slova a popisky
  se vejdou do výřezu mapy. Klik na značku nebo shluk vypíše jeho místa v panelu pod mapou (**Zrušit výběr**,
  **Ukázat v seznamu**), druhý klik výběr zruší. Pro tisk a bez JavaScriptu stojí pod mapou **Shluky na mapě**
  („Dolní Lhota a okolí (3): 1, 2, 5“). Stejně ve stránkách rodu a v uložených souborech.
- **Ovládání:** nabídka karty osoby, **Stránka osoby**; také z vějíře; od aplikace 3.35.0 i z editoru osoby, první
  položka nabídky ⋯ u řádku **Rod** ([A4.2](A4-surnames-and-families.md#A4.2)).
- **Platí od:** aplikace 3.18.0

<!-- zdroj: app:0984be37 src/person-page-map.ts (shluky po polích mřížky, pilulka s počtem, areaMore, panel výběru pickClear/pickShow, klíč keyTitle/keyItem), src/map-label-fit.ts, src/family-pages-html.ts · strings.ts personPage.map.* -->
<!-- zdroj 3.37.0: app:59769ebc, ffcd00aa src/person-page.ts (karty, čipy a štítky svazků, vějíř předků: krátký tvar roku), d28f9c9d (bereaved „po smrti partnera“, bez šrafy) · strings.ts personPage.chart.bereaved · CHANGELOG.cs.md 3.37.0 „Jednotné výstupy“ -->
<!-- zdroj 3.37.0: app:df3582fe src/person-page.ts (značky, řádek původu, legenda, research.certainty), src/ui/person-page-ui.ts:1541 reliability (getPersonPageExport, isOutputReliability) · strings.ts personPage.research.certainty, sourced, reliability.help · dirigent:spec/167 §2 -->

<!-- zdroj: app:5cdc90b1, d57576c1 src/person-page.ts (vějíř: linie při ≥ 2 liniích, jinak pohlaví; oboustranný s ≤ 3 generacemi potomků u osoby s dětmi; přepínač tvaru a barev pamatovaný zařízením, uložená stránka bez přepínače) · strings.ts personPage.ancestors.titleTwo, metaTwo, shapeLabel, tapHintTwo · CHANGELOG.cs.md 3.35.0 „Vějíř“ · dirigent:spec/158 -->
<!-- zdroj: 3.36.0: app:61e88f95 src/ui/person-page-ui.ts:1658 (rememberOutputPrivacy jen s living), :1552 defaultOutputPrivacy('personPage') · src/output-privacy.ts rememberedOutputPrivacy (IMPLICIT_DEFAULT, chosen) · 8073b997 src/output-privacy-default.ts · 4f704057 src/person-page.ts (protectResearchRefs hypotéz) · dirigent:spec/151 N11, C2; spec/166 K1.4 -->
<!-- zdroj 3.36.0 B: app:57f056f5 src/person-page.ts (pp-src-main ★, qualityTag i v režimu prohlížení, cite-main jen v okně s ≥ 2 citacemi faktu), src/ui/person-page-ui.ts (cite-main, citeMainToast, jeden krok) · app:d45046d1 historyNoPlace · app:c638b6a2 formatFlexDate · app:8acad4e9 shownInitials, shownNameOrEmpty · app:ca7b442f src/person-page.ts (mk.partnership, legend.partnership, partners, segRel), src/person-page-map.ts · app:b0c1f4db (chart.separated, šrafa jen vdovství) · strings.ts sources.setMain, personPage.sources.open, personPage.chart.*, personPage.segRel, history.byParents · dirigent:spec/166 B-N5, C11, D7, C18, C20, X2 -->
<!-- zdroj 3.36.0: app:bec70eaa, 043aa3cf src/chronology-kin.ts (stránka osoby, rodinné stránky, kniha) · src/ui/person-page-ui.ts personPageFamilyItem (familySel, familySelNote) · dirigent:spec/164 §8, §12 -->
<!-- zdroj: app:src/person-page.ts · strings.ts personPage.save, fan.personPage · CHANGELOG.cs.md 3.18.0 · 3.28.0: app:src/person-page-map.ts pp-map-path (jen mode app), src/ui/person-page-ui.ts personPageMapPath, commit 34e82d43 · mapPathRowHtml (bez oddílu Místa života), commit caea192a · 3.33.0: app:28099151 src/person-page.ts storyDraftTagged (c.app a links app), draftTag, coupleChapterHtml draftTag, coupleChapterLinkTip · app:43794e42 src/__tests__/couple-story-chapter.test.ts · app:d3e9cdfd e2e/person-page.spec.ts · ochrana: app:355a550d src/ui/person-page-ui.ts:718 (getPersonPageExport, jinak Nastavení), pv-compact, src/person-page.ts personPageExportPrivacy, strings.ts privacy.windowLine, personPage.privacyWho · 0ad8f5e9 windowPrintFooterCss · režim prohlížení: app:73ab67d1 src/person-page.ts ctx.browse, src/ui/person-read-ui.ts (Stránka osoby) -->

<a id="A7.7"></a>
## A7.7 Uložené HTML (samostatný soubor)

**Aplikace i s daty (HTML)** uloží aplikaci a strom do jednoho souboru, který se otevře v každém prohlížeči bez
instalace. **Exportovat jako aplikaci** v **Exportovat všechny stromy** dá všechny stromy do jednoho souboru.

- Takový soubor má vlastní úložiště v prohlížeči. S aplikací na stromapp.info se **nesynchronizuje**; změny
  zachová **Uložit soubor** (stáhne kopii) a do webové aplikace se přenesou importem (**Ze Strom HTML**).
- **Hranice:** soubor ve výchozím stavu chrání žijící (Iniciály, [S11.3](S11-protecting-living-people.md#S11.3)).
- **Platí od:** aplikace 1.0.0
- **Od aplikace 3.33.0:** výchozí režim je z Nastavení, i u **Exportovat jako aplikaci** pro všechny stromy (dřív
  Plná data). Chráněný soubor nese značku ([S11.6](S11-protecting-living-people.md#S11.6)). Strom s domem s polohou má
  přepínač **Poloha a mapa domů**, předvyplněný z Nastavení ([S10.3.4](S10-houses.md#S10.3.4)).
- **Od aplikace 3.33.0:** přepínač **Otevřít v režimu prohlížení** („Soubor se otevře bez úprav a kontrol; úpravy jdou
  zapnout tlačítkem Upravovat.“), u stromu, pohledu, osoby i všech stromů. Výchozí je vypnutý a nepamatuje se.
  Zapnutý: soubor se otevře v režimu prohlížení ([A9.9.3](A9-using-the-app.md#A9.9.3)); vypnutý: jako dřív, jen ke
  čtení s lištou **Soubor zatím jen ke čtení**.
- **Od aplikace 3.36.0:** soubor nese **Zobrazení příjmení** a **Zobrazovat tituly** autora
  ([A4.6](A4-surnames-and-families.md#A4.6)), stromu, pohledu, větve i aplikace v dárku. Otevřený soubor ukazuje jména
  tak, jak je viděl autor; strom uložený ze souboru (nový strom, kopie, každý strom z **Exportovat jako aplikaci**)
  to zachová. Nastavení ukazují platné hodnoty. Jakákoli volba **Zobrazení příjmení** nebo **Zobrazovat tituly**
  v Nastavení zobrazení autora zruší ve všech stromech i v otevřeném souboru: platí volba čtenáře. Vlastní stromy
  se řídí Nastavením. Starší soubory se řídí Nastavením.
- **Od aplikace 3.37.0:** zaškrtávátko **Spolehlivost údajů** za **Zdroje a citace** (jen HTML, ne rychlé uložení;
  vždy z Nastavení). Zapnuté: soubor nese značky a ukáže je podle sebe, ne podle Nastavení toho, kdo ho otevře.
  Vypnuté: stavy, původ, potvrzení, ověření a importy údajů do souboru nejdou; hodnoty a citace zůstanou
  ([S7.11](S7-reliability-and-verification.md#S7.11)).
- **Aplikace novější než 3.41.0:** volba **Otevřít v režimu prohlížení** je při každém otevření dialogu zapnutá.
  Vypnutá: soubor se otevře rovnou k úpravám, bez lišty **Soubor zatím jen ke čtení**
  ([A9.9.3](A9-using-the-app.md#A9.9.3)).

<!-- zdroj: app:78bdac63 src/ui/encryption-ui.ts setupExportViewMode, strings.ts exportSwitch, exportHint -->
<!-- zdroj 3.37.0: app:3ccfe6ca src/ui/encryption-ui.ts exportReliabilityOn, setupExportReliability, index.html export-content-reliability-row, src/privacy.ts applyReliability, obálka reliability {researchTree}, DataManager.fileReliability · dirigent:spec/167 §4 -->

<!-- zdroj 3.36.0: app:c8d05006 obálka HTML names { surnameDisplay, titlesShown }, TreeMetadata.authorNames, src/person-name.ts setTreeNameDisplaySource · strings.ts settings.surnameDisplay, titles.settingLabel · dirigent:spec/166 C23 -->
<!-- zdroj: app:strings.ts importExport.app, importExport.appDesc, importExport.exportAllApp, importExport.fromHtml, embeddedMode.* · src/ui/import-export.ts · 3.33.0: app:11d35186 src/ui/encryption-ui.ts exportPresetPrivacy (html: Nastavení), src/export.ts exportAllAsApp · 47500acc privacy · 51223455 src/ui/encryption-ui.ts setupExportHouseLocation, index.html export-house-location · 539a937f src/ui/encryption-ui.ts setupExportViewMode, readExportViewMode, src/export.ts exportApp, exportFocusAsApp, exportAllAsApp viewMode, strings.ts viewMode.exportSwitch, exportHint, banner -->

<a id="A7.8"></a>
## A7.8 Vyprávění

Vyprávění je souvislý text o osobě nebo o manželství, sestavený nad fakty stromu. Není to pramen: fakta dokládají
prameny, vyprávění je jen převypráví ([A3.6](A3-evidence-in-the-app.md#A3.6)).

- **Kde je vidět:** okno **Vyprávění** (z nabídky karty osoby), stránka osoby ([A7.6](#A7.6)) a v knize rodu část
  **Vyprávění** až za **Rodinami** ([A7.4](#A7.4)). Vyprávění páru, jedno za každé manželství, stojí pod vyprávěním
  osoby; v knize má vlastní podkapitolu.
- **Formát textu:** prázdný řádek dělí odstavce; řádek `## …` je podnadpis; řádky `- …` jsou odrážky; `**tučně**`
  a `*kurzíva*`. Jiné značky zůstanou obyčejným textem. `* 1831` (narození) ani `1. ledna` na začátku řádku odrážku
  nezačnou. Úvodní `# …`, který jen opakuje podnadpis kapitoly, se vynechá. Holý kód pramene v textu se čte jako
  jeho název.
- **Hranice:**
  - vlastní vyprávění osoby jde psát a upravovat v úpravě osoby, oddíl **Vyprávění**: **Podnadpis kapitoly** a **Text
    vyprávění**. Oddíl je vidět, když je zapnuté **Nastavení → Karta osoby → Pokročilá pole** nebo už nějaký text
    existuje. Vyprávění páru a **Opírá se o** (fakta a výhrada autora) přicházejí se souborem a jsou jen ke čtení;
  - koncept od výzkumu, dosud neschválený, nese štítek **Návrh** a odkaz **Schválit ve výzkumu**. Nová verze od
    výzkumu čeká vedle schválené („Nová verze čeká“, **Porovnat**); úprava v aplikaci ji nezruší, rozhoduje se ve
    výzkumu ([R3.9.1](R3-verification-and-citation.md#R3.9.1));
  - v knize ani v tisku pod textem nejsou prameny; prameny vyprávění jsou očíslované v seznamu pramenů knihy;
  - v souboru GEDCOM je vyprávění ve vlastní značce `_STORY`, ne v poznámce.
- **Ovládání:** nabídka karty osoby → **Vyprávění**; úprava osoby → oddíl **Vyprávění**.
- **Platí od:** aplikace 2.8.0; vyprávění páru a stránka osoby 3.18.0; v knize rodu 3.19.0
- **Od aplikace 3.33.0:** štítek **Návrh** je jen v aplikaci. Uložená stránka osoby ([A7.6](#A7.6)) a stránky rodu
  ([A7.5](#A7.5)) dají koncept stejně jako schválené vyprávění, bez štítku. Kniha koncept neoznačuje; **Schválit ve
  výzkumu** je jen v okně knihy, ne v uloženém souboru. Vyprávění o domě viz
  [S10.14.2](S10-houses.md#S10.14.2).

<!-- zdroj: app:src/story-text.ts:1 storyProseHtml (odstavce, ##, -, **, *) · src/ui/person-modal.ts:662 fillStoryFields · index.html pm-story-section · src/book-blocks.ts:594 storyBlock · src/book.ts proseHtml · src/person-page.ts · src/ged-exporter.ts:449 pushStory _STORY · strings.ts story.* · commit 52000825 (aplikace 2.8.0) · CHANGELOG.cs.md 3.18.0, 3.22.0 · 3.33.0: app:28099151 src/person-page.ts storyDraftTagged, draftTag, coupleChapterHtml draftTag · src/book-blocks.ts storyBlock (bez štítku, approve z extras), src/book.ts extras („on the screen only, never in a saved file“) -->

<a id="A7.9"></a>
## A7.9 Darovat rodokmen

**Darovat rodokmen…** připraví pro jednu osobu (obdarovaného) nebo pár jeden soubor ZIP s jejich kusem rodokmenu:
předci, rodiny kolem nich a vlastní domácnost, ne celý strom vlastníka. Průvodce má šest kroků: **Pro koho**,
**Kdo v rodokmenu bude** ([A7.9.1](#A7.9.1)), **Údaje žijících** ([A7.9.2](#A7.9.2)), **Co v balíčku bude**
([A7.9.3](#A7.9.3)), **Průvodní list** ([A7.9.4](#A7.9.4)) a **Náhled a vytvořit**.

- Výchozí osobou výřezu je obdarovaný; aplikace v balíčku se otevře na něm, v režimu prohlížení
  ([A9.9.3](A9-using-the-app.md#A9.9.3)). Data stromu se nemění; výřez je jen
  rozsah výstupu, ne nový strom.
- **Pro koho:** **Jedna osoba**, **Pár** (jeden balíček pro dva; druhá osoba je navržena jako partner ze stromu) nebo
  **Seznam osob nebo výběr** ([A7.9.5](#A7.9.5)). Akce se nabízí jen u osoby, která má ve stromu aspoň rodiče,
  partnera nebo dítě.
- **Rovnou na náhled ›** přeskočí na krok 6 s výchozím nastavením nebo s nastavením z minula; každý krok jde upravit
  i potom.
- Balíček vzniká celý v prohlížeči; nic se nikam neposílá. Na počítači se ZIP po vytvoření hned stáhne; na
  telefonu se nestahuje sám a nabídne **Sdílet…** a **Uložit do Souborů**. Když prohlížeč stažení nepovolí, jde
  **Stáhnout znovu** bez nového vytváření, dokud je okno otevřené.
- Před vytvořením se ověří, zda prohlížeči stačí paměť ([A9.7.1](A9-using-the-app.md#A9.7.1)). Když paměť
  dojde, nic nevznikne a průvodce nabídne **Zkusit bez fotek** nebo **Bez aplikace**.
- Nastavení (výřez, údaje žijících, obsah, list) se uloží u osoby nebo páru na tomto zařízení, ne do dat stromu
  ani do exportu. Příští balíček pro ně začne z něj (**Nastavení z minula**; **Začít znovu s výchozím**) a řekne,
  kolik osob od minula ve výřezu přibylo nebo ubylo. Nabídka osoby ukazuje u akce datum posledního balíčku.
- **Ovládání:** nabídka karty osoby (pravé tlačítko, na telefonu dlouhý stisk) a ⋯ na stránce osoby: **Darovat
  rodokmen…**; **Akce › Pro rodinu › Darovat rodokmen…**; v okně **Rozdělit na rodiny** u volby **Z pohledu osoby**
  „Jen pro jednu osobu, bez rozdělení stromu: **Darovat rodokmen…**“ ([A14.4](A14-trees-and-structure.md#A14.4));
  nabídka seznamu osob a výběru: **Darovat rodokmen každé osobě…**; Export, rozsah **Rodokmen osoby…**, odkaz
  **Celý dárkový balíček…** ([A7.9.6](#A7.9.6)). V uloženém HTML a v dárku se akce nenabízí. V režimu prohlížení
  vlastní aplikace zůstává v **Akce › Pro rodinu**, v ⋯ na stránce osoby a na telefonu ve **Více**, ne ve čtecím
  detailu osoby ([A9.9.1](A9-using-the-app.md#A9.9.1)).
- Strom s domem s polohou má v kroku **Co v balíčku bude** přepínač **Poloha a mapa domů**, předvyplněný
  z Nastavení ([S10.3.4](S10-houses.md#S10.3.4)).
- **Platí od:** aplikace 3.33.0

<!-- zdroj: app:src/ui/gift-tree-ui.ts (canGiftTree, giftMenuMeta, giftDownload jen na počítači, Sdílet/Uložit do Souborů na telefonu, confirmMemoryForOutput, GiftOutOfMemory → Zkusit bez fotek / Bez aplikace) · src/gift-guide.ts giftHasFamily, giftGuideStart, giftSuggestedPartner · src/gift-memory.ts (localStorage strom.gift.{treeId}, nikdy v datech) · src/gift-tree.ts giftCutData (defaultPersonId = obdarovaný) · src/ui/context-menu.ts gift-tree, src/ui/person-page-ui.ts, index.html Pro rodinu, src/ui/split-families-ui.ts splitfam-gift, src/ui/selection-picker-ui.ts, src/ui/person-list-hooks.ts · strings.ts giftTree.menu, title, stepNames, fast, menuList, splitLead, guide.mode, guide.lastH, restart, guide.cutChanged, make.share, make.saveFiles, make.downloadAgain, make.withoutApp, make.tryWithoutPhotos, review.local · dirigent:spec/093 K1.1, K2.4, K5.1, K5.4, K5.5 · dirigent:prace/1126-app-093-darovat-rodokmen (rozhodnutí B3) · přepínač: app:51223455, 6ec8204e src/ui/gift-tree-ui.ts:752, :1362 (outputHouseLocation.housesSwitch, dataSwitchHint) · režim prohlížení: app:539a937f src/export.ts buildFocusAppBlob viewMode: true, index.html body.view-mode #actions-gift-row, src/ui/person-page-ui.ts isBrowseOwn, bottom-sheet.ts sheet-gift !viewMode, context-menu.ts větev isBrowse bez gift -->

<a id="A7.9.1"></a>
### A7.9.1 Kdo v rodokmenu bude (výřez)

Výřez je kus stromu z pohledu obdarovaného.

| Ve výřezu je vždy | Ve výřezu není |
|---|---|
| obdarovaný, jeho partneři a všichni jeho potomci s partnery | předci partnerů (partnerů obdarovaného i partnerů předků) |
| jeho sourozenci se všemi potomky a jejich partnery | osoby spojené s obdarovaným jen přes partnery |
| všichni dostupní přímí předci a jejich partneři | osoby bez vazby k obdarovanému (oddělené části stromu) |
| sourozenci každého předka s partnery (bez rodiny, když ji hloubka nebere) | zástupné osoby |
| nevlastní děti obdarovaného (děti jeho partnerů) s jejich rodinami | |

- **Rodiny předků po** (hloubka): **Nikdo** · **Bratranci** (sourozenci rodičů s rodinami) · **Druzí bratranci**
  (i sourozenci prarodičů s rodinami) · **Všichni** (všichni pokrevní příbuzní předků). Výchozí jsou Druzí bratranci.
  Rodina sourozence předka jsou všichni jeho potomci a partneři všech z nich.
- **Rodiny sourozenců předků:** u každého sourozence předka jde rodinu zaškrtnout nebo odškrtnout zvlášť, i mimo
  hloubku; odškrtnutý zůstane ve výřezu sám s partnery. Totéž v náhledu z nabídky karty (**Odebrat rodinu…**,
  **Přidat rodinu…**). U polorodého sourozence předka řádek řekne jeho druhého rodiče.
- Linii předků a potomků nesou rodiče biologičtí a osvojitelé, ne nevlastní rodič a pěstoun
  ([A7.4.1](#A7.4.1)).
- Pár: výřez je spojení výřezů obou.
- **Hranice:** osoba bez předků ve stromu má výřez jen sebe, partnery a potomky; průvodce to řekne a hloubka se
  nepoužije. Výřez od 600 osob průvodce ohlásí s odhadem velikosti balíčku.
- **Ovládání:** krok **Kdo v rodokmenu bude**: náhled s počtem osob a generací, **Rodiny předků po**, **Rodiny
  sourozenců předků**.
- **Platí od:** aplikace 3.33.0
- **Od aplikace 3.36.0:** rodiny mimo strom, které výzkum napojuje hypotézou, přidá do výřezu volba **Rozšířený –
  i osoby mimo strom pro další výzkum** ([A7.9.7](#A7.9.7)).

<!-- zdroj: app:src/gift-tree.ts recipientCut (familySet up all, down all, width cousins, cousins = hloubka, spouses 'spouses', siblingFamilies = výjimky), stepchildrenOf (D5), giftCutIds (pár = sjednocení), giftBranchCandidates (half, otherParentId), GIFT_DEFAULT_DEPTH = 2 · src/lineage.ts familySet (sourozenci linie vždy, potomci předků do degree + 1, partneři krve), addDescendants, descentParents · src/__tests__/gift-tree.test.ts (hloubky, předci partnerů, ostrov) · strings.ts giftTree.cut.depthH, depth, depthDesc, branchesH, branchesNote, menuRemove, menuAdd, noAncestors, outLine, otherParent, largeLead · src/ui/gift-tree-ui.ts (≥ 600 osob) · dirigent:spec/093 K1.2, K1.3, K1.4 -->

<a id="A7.9.2"></a>
### A7.9.2 Údaje žijících v daru

Ochrana žijících ([S11.1](S11-protecting-living-people.md#S11.1), [S11.2](S11-protecting-living-people.md#S11.2)) se
použije jednou nad výřezem a všechny části balíčku (aplikace, stránky, kniha, vějíř, GEDCOM i průvodní list) dostanou
stejná chráněná data. Co je skryté v jedné části, není v žádné jiné.

- **Domácnost obdarovaného je vždy plně:** obdarovaný, jeho partneři kromě rozvedených a odloučených a jeho děti.
  U páru oba a děti každého z nich. Nevlastní děti jdou plně jen jako výjimka.
- **Výjimky:** v seznamu **Žijící v rodokmenu** zaškrtnutá osoba je plně (zaškrtnuté = plně).
- **Ostatní žijící:** režimy ochrany se stejnými názvy a v pořadí jako všude
  ([S11.2](S11-protecting-living-people.md#S11.2)). Začínají výchozím z **Nastavení › Data a soukromí › Ochrana
  žijících ve výstupech** ([S11.3](S11-protecting-living-people.md#S11.3)) s „výchozí z Nastavení“ a odkazem do
  Nastavení. Zapamatovaná volba pro tyto obdarované má „naposledy pro tento strom“; napoprvé to tam není.
- **U žijících ukázaných plně** jde vypnout po druzích:

| Druh | Výchozí | Co vypnutí odebere |
|---|---|---|
| **Data narození** | ano | datum narození a křtu; zůstane rok |
| **Adresy a bydliště** | ano | adresy narození, úmrtí a událostí, adresu páru, události bydliště a sčítání |
| **Kontakty (e-mail, telefon)** | ne | e-maily osoby ([S6.9](S6-tree-from-another-program.md#S6.9)), řádky poznámek s e-mailem, vlastní řádky jiného programu (v nich telefony) |
| **Fotky** | ano | portrét a přílohy osoby |
| **Poznámky a příběhy** | ne | poznámky, vyprávění, otevřenou otázku |
| **Vyznání** | ano | údaj o vyznání ([R3.11](R3-verification-and-citation.md#R3.11)) a obřady: křest, biřmování, první přijímání, bar a bat micva, svěcení |
| **Prameny s osobními údaji** | ano | citace osoby a jejích událostí |

- **U zemřelých:** **Příčiny úmrtí**, **Poznámky a příběhy**, **Prameny a jejich snímky**; výchozí vše ponechat.
  Prameny zemřelých zůstávají i při ochraně žijících.
- Ve výchozím stavu tedy domácnost obdarovaného ponese adresy, ale ne e-maily, telefony a poznámky; ostatní žijící
  podle Nastavení (bez změny v Nastavení iniciály a rok narození). Když ochrana něco u žijících zkrátí, průvodní list
  to řekne v patičce.
- Bez fotek (krok 4) zmizí fotky, přílohy a výřezy pramenů u všech osob. Pracovní dílna výzkumu se do daru nedává
  nikdy ([A7.3](#A7.3)).
- **Ovládání:** krok **Údaje žijících**: **Žijící v rodokmenu**, **Ostatní žijící**, **U žijících ukázaných
  plně**, **U zemřelých**.
- **Platí od:** aplikace 3.33.0

<!-- zdroj: app:src/gift-tree.ts defaultGiftPrivacy (others initials; sensitive contacts:false, notes:false, ostatní true; dead vše true), giftHouseholdIds (bez rozvedených a odloučených; pár jen oba; děti každého), giftProtectedData (jednou před výstupy, keepDeceasedSources, stripResearchWork, stripMedia bez fotek), giftShortensLiving · src/privacy.ts LivingSensitive (komentář druhů), maskSensitive, maskSensitiveCouple, maskEvent, keepsEvent RELIGION_EVENTS, RESIDENCE_EVENTS, BIRTH_DATE_EVENTS, maskDeceased · strings.ts giftTree.guide.livingH, checkedFull, othersH, sensitiveH, sensitive, deadH, dead, giftTree.cover.shortened · test/vysledek-1126-app-093.md (Soukromí K6.2, K6.4) · dirigent:spec/093 K6.1–K6.4 · 3.33.0 názvy a pořadí: app:bda4fd2c src/ui/gift-tree-ui.ts (PRIVACY_ORDER, privacyModeLabel, originTree) · dirigent:spec/151 Okrajové případy (dárek jen názvy a pořadí) · app:fbbe874d src/ui/gift-tree-ui.ts othersDefault SettingsManager.getOutputPrivacy(), privacyOriginHtml (memory → tree, Nastavení → settings) -->

<a id="A7.9.3"></a>
### A7.9.3 Co v balíčku bude

ZIP `Rodokmen – <jméno> – <rok>.zip` má uvnitř složku `Rodokmen – <jméno>`:

| Soubor | Co to je |
|---|---|
| `Začít zde.html` | průvodní list s rozcestníkem ([A7.9.4](#A7.9.4)); je vždy |
| `Rodokmen (aplikace).html` | aplikace Strom s výřezem v jednom souboru ([A7.7](#A7.7)); otevře se offline na obdarovaném v režimu prohlížení s uvítáním a vzkazem. Úpravy zapne **Upravovat**; změny zůstanou jen v tom prohlížeči ([A9.9.3](A9-using-the-app.md#A9.9.3)) |
| `Stránky rodiny/` | stránky výřezu ([A7.5](#A7.5)) |
| `Kniha rodu.html` | kniha výřezu k tisku ([A7.4](#A7.4)); PDF tiskem z prohlížeče |
| `Vějíř předků.svg`, `.png` | přímí předci obdarovaného v jednom obrázku, 3 až 10 generací (aplikace novější než 3.41.0: všechny známé generace, nejméně 3); u páru jeden vějíř pro každého. Jméno má každý předek, ve vnějších prstencích drobným písmem ke čtení po přiblížení ([A6.4.3](A6-views.md#A6.4.3)) |
| `Pro jiné programy/Rodokmen.ged` | výřez ve formátu GEDCOM |

- Každou část kromě průvodního listu jde vypnout; výchozí jsou všechny zapnuté, s fotkami. Průvodce ukazuje odhad
  velikosti po kompresi, i bez fotek a bez aplikace.
- Kniha má nastavení knihy ([A7.4](#A7.4), **Nastavení knihy…**), vějíř vzhled vějíře (**Vzhled vějíře…**).
- **Aplikace novější než 3.41.0:** přepínač **Přibalit obrazy pramenů z výzkumu (N)** je u balíčku s fotkami předem
  zapnutý. Obrazy, které aplikace nemá, se načtou při vytváření balíčku; když výzkum neběží, krok řekne, kolik jich
  v balíčku nebude, a kolik se jich nenačetlo, řekne závěr ([A3.8](A3-evidence-in-the-app.md#A3.8)).
- Jména souborů jsou v jazyce průvodního listu; jméno ZIPu jde v kroku 6 přepsat.
- **Hranice:** na Macu rozbalí ZIP správně Finder; nástroj `unzip` v terminálu neumí jména s diakritikou.
- **Ovládání:** krok **Co v balíčku bude**: **Části balíčku**, **Fotky** (**S fotkami** / **Bez fotek**), **Obsah
  souboru ZIP**.
- **Platí od:** aplikace 3.33.0
- **Od aplikace 3.35.0 (domy, [S10](S10-houses.md)):**
  - strom s domem s číslem má se stránkami nebo knihou přepínač **Vyprávění o domech se žijícími osobami**
    (výchozí vypnutý, pamatuje se): „Zapnuto: vloží se každé vyprávění o domě. Vypnuto: vyprávění, ve kterém
    vystupuje žijící osoba, se vynechá.“ ([S10.14.2](S10-houses.md#S10.14.2));
  - stránky mají vedle sebe **Nastavení stránek…**, jako kniha **Nastavení knihy…**;
  - kapitola **Domy** a **Rejstřík domů** v knize: zapamatovaná volba knihy, jinak jako v dialogu knihy (zapnuté,
    když výzkum dokončil historii některého domu balíčku);
  - **Bez fotek** vynechá i obrázky domů a obcí a výřezy mapy; poloha domu zůstane jen souřadnicemi, bez prázdného
    místa.
- **Od aplikace 3.36.0:** s rozšířeným výřezem ([A7.9.7](#A7.9.7)) mají rodiny mimo strom jen aplikace a GEDCOM;
  GEDCOM nese i stopu výzkumu. Stránky, kniha, vějíř a průvodní list mají výřez bez nich.
- **Od aplikace 3.36.0:**
  - balíček s fotkami počká na fotky stromu, které ještě nedorazily, jako kniha a soubory: „Čeká se na fotky“
    s **Zrušit**; balíček bez fotek nečeká;
  - odhad velikosti počítá i fotky svazků, jak je stránky ukazují; fotka svazku s chráněným žijícím partnerem se
    nepočítá;
  - stránky a kniha dárku mají dějiny za života ([A6.3.8](A6-views.md#A6.3.8)) a stránky ★ hlavní citace
    ([A7.4.2](#A7.4.2)); žijící osoba, kterou balíček chrání, dějiny nemá. Kniha dárku má s fotkami i část
    **Materiály** ([A7.4](#A7.4)).
- **Od aplikace 3.37.0:** přepínač **Spolehlivost údajů** („Aplikace, stránky a kniha ukazují u údajů, kdo za nimi
  stojí; průvodní list značky vysvětlí. Výchozí podle Nastavení.“) platí pro celý balíček; pamatuje se pro příjemce,
  dávka má jednu hodnotu. Zapnutý: aplikace, stránky a kniha mají značky. Vypnutý: žádná část značky nemá a data
  aplikace nenesou stavy, původ, potvrzení, ověření ani importy. Kdo je chráněný nebo komu balíček vzal prameny,
  značku nemá ([S7.11.2](S7-reliability-and-verification.md#S7.11.2)). GEDCOM a vějíř beze změny.
- **Od aplikace 3.37.0:** kniha dárku může mít část **Vějíř předků** s obdarovaným ve středu
  ([A7.4.3](#A7.4.3)); je vypnutá, dokud ji dárce v **Nastavení knihy…** nezapne.
- **Od aplikace 3.39.0:** krok má oddíl **Upozornění** se seznamy osob s upozorněním
  ([A11.11](A11-lists-of-people.md#A11.11)): **Pro obdarované** (předvybrané) a **Pracovní**, u každého počet osob
  v rodokmenu („3 ze 4 osob v rodokmenu“) a kolik chráněných žijících se vynechá; automatický seznam „uloží se ve
  stavu při vytvoření“.
  - Vybrané seznamy dají v aplikaci značky, poznámky a **Doporučujeme prohlédnout**
    ([A11.11.5](A11-lists-of-people.md#A11.11.5)) a na průvodním listu oddíl se stejným názvem ([A7.9.4](#A7.9.4)).
  - Seznamy bez upozornění a nevybrané do Dárku nejdou; vybrané jdou jako pevné seznamy, bez zadání a návrhů
    agenta ([A11.12.2](A11-lists-of-people.md#A11.12.2)).
  - Výběr se nepamatuje: pokaždé jsou vybrané seznamy pro obdarované. Bez seznamu s upozorněním oddíl řekne, že
    upozorňování jde zapnout v **Seznamech ›**, a odkáže tam.
  - Krok 6 shrne „N osob v k seznamech: …“ a „Vynecháno: N osob – chráněné žijící (…).“ (osoba ve více seznamech
    jednou), s **Opravit v seznamu ›**.
  - Chráněná žijící osoba v seznamu Dárku není. Poznámka seznamu nebo osoby, která jmenuje chráněnou žijící osobu
    stromu (jménem nebo P-číslem), se vynechá a krok 6 to řekne („Poznámka seznamu … skrytá – jmenuje chráněnou
    žijící osobu.“).
- **Od aplikace 3.40.0:**
  - vybrané seznamy v oddílu **Upozornění** jdou seřadit tlačítky **Výš** a **Níž** (nově zaškrtnutý seznam přijde
    na konec; na telefonu jsou tlačítka pod detailem seznamu): „V tomto pořadí se seznamy ukážou v aplikaci i na
    úvodní stránce.“ V tomto pořadí je nese balíček i souhrn v kroku 6 a ukáže je aplikace v balíčku
    ([A11.11.5](A11-lists-of-people.md#A11.11.5));
  - **Detail karet** pro aplikaci v balíčku: **Kompaktní**, **Normální**, **Podrobná**, **Matriční**, **Jako ve stromu**
    a **Vlastní…** („Typ karet už zvolený v prohlížeči obdarovaného zůstane.“). **Vlastní…** otevře v kroku vlastní
    obrazovku **Karty v aplikaci** se stejným nastavením jako **Nastavení** → **Karta osoby**: typy karet, fotka na
    kartě (zobrazení, velikost, tvar, umístění), náhled, údaje vlastní karty, délka data a vzhled karty, a k tomu
    **Rozestupy** diagramu (**Normální**, **Husté**; „Aplikace v balíčku se s nimi otevře; rozestupy už zvolené v
    prohlížeči obdarovaného zůstanou.“). Začne od posledního vlastního nastavení Dárku tohoto stromu, jinak od nastavení
    aplikace. **Hotovo**, ‹ v hlavičce, **Zpět** v patičce nebo Esc vrátí do kroku; **Nastavení karet…** obrazovku
    otevře znovu;
  - nastavení karet aplikace dárce se nezmění („Jen pro tento balíček: nastavení karet aplikace zůstane beze změny.“).
    Aplikace v balíčku otevře karty s vlastním nastavením; obdarovaný je může přepnout. Volba se pamatuje pro osobu
    a strom; Dárek pro dalšího obdarovaného téhož stromu začne na **Vlastní…** s posledním nastavením, když je měl
    poslední balíček, jinak na **Podrobná**; řádek hromadného Dárku ([A7.9.5](#A7.9.5)) může mít vlastní;
  - výřez a ochrana žijících platí bez ohledu na karty: chráněný žijící ukáže jen to, co mu ponechá ochrana z kroku 3
    ([A7.9.2](#A7.9.2)).

- **Aplikace novější než 3.41.0:** volba **I soukromé obrázky** a obrázky pramenů z výzkumu se pamatují pro
  obdarovaného. Nový obdarovaný začne poslední volbou v témž stromu, první dárek stromu ji má vypnutou.
- **Aplikace novější než 3.41.0:** přepínač **Počítat s doplněním od příbuzných** (jen když balíček obsahuje aplikaci):
  - zapnuto (výchozí): v prohlížeči zůstane kopie stromu z chvíle dárku. S ní se porovná, co příbuzní doplnili
    ([A8.5.2](A8-merging-trees.md#A8.5.2));
  - vypnuto: kopie se neuloží a odpověď půjde jen sloučit bez porovnání. Kopie z dřívějších dárků zůstanou; smazat
    je jde v okně **Historie záloh** ([S6.5](S6-tree-from-another-program.md#S6.5));
  - volba se pamatuje pro obdarovaného, nový obdarovaný začne poslední volbou v témž stromu. Hromadný Dárek má jednu
    pro všechny.
- **Aplikace novější než 3.41.0:** oddíl **Upozornění** nabízí spolu se seznamy osob i seznamy domů a materiálů se
  zapnutým upozorněním ([A11.13](A11-lists-of-people.md#A11.13)); **Pro obdarované** jsou předvybrané.
  - u seznamu stojí, kolik z něj Dárek ponese („2 ze 4 domů v rodokmenu“);
  - do Dárku jde jako pevný a jen s domy a soubory, které v Dárku opravdu jsou. Žádný soubor kvůli seznamu nepřibude;
    bez fotek v balíčku seznam materiálů nemá co nést;
  - seznam, ze kterého v Dárku nic není, se vynechá, a když byl vybraný, krok 6 to řekne („Seznam … vynechán – žádný
    jeho dům v Dárku není.“);
  - poznámka seznamu, domu nebo souboru, která jmenuje chráněnou žijící osobu, se vynechá a krok 6 to řekne.

<!-- zdroj seznamy domů a materiálů: app:f4c77953, 49f1d534 src/gift-alerts.ts planGiftItemLists (z chráněných dat Dárku), orderedGiftPlans, giftAlertSummary (empty, itemNotesHidden), src/ui/gift-tree-ui.ts (bez fotek media {}) · strings.ts giftTree.alert.countItems, emptyList, itemNotesHidden · dirigent:spec/203 K2.1–K2.3, K4.1 -->
<!-- zdroj: app:79039ce6 src/ui/gift-tree-ui.ts (gift-replies, keepBaseline), src/gift-memory.ts (replies, LAST_REPLIES_KEY) · strings.ts giftTree.pkg.replies, repliesHint -->
<!-- zdroj rozestupy a předvolba: app:b7fdb71e src/ui/gift-tree-ui.ts giftCardSpacingRow, gift-prev (Zpět zavře vlastní obrazovku), src/gift-memory.ts loadGiftLastCustom (@lastCards), src/gift-tree.ts view.treeSpacing · strings.ts spacing.*, giftTree.pkg.customSpacingScope -->
<!-- zdroj 3.40.0: app:dfa25986 src/ui/gift-tree-ui.ts (Výš/Níž v kroku 4, nově zaškrtnutý na konec, telefon pod detailem), src/gift-alerts.ts (pořadí výběru do balíčku a souhrnu), src/person-list-alerts.ts (prohlížení drží pořadí dat) · strings.ts giftTree.alert.moveUp, moveDown, orderNote · app:4832e491 src/gift-tree.ts GIFT_CARDS (compact, normal, detailed, register, tree, custom), src/ui/gift-tree-ui.ts giftCardsSub, giftCardsScreen, src/gift-memory.ts @cardLook (staré a vadné → Podrobná), giftCardView · test gift-package.test.ts (chráněný žijící s Vlastní… = Podrobná) · strings.ts giftTree.pkg.cardsH, cardsNote, asTree, custom, customEdit, customH, customNote, customDone, cardDensity.* · CHANGELOG.cs.md 3.40.0 „Darování rodokmenu“ · dirigent:prace/_drobnosti/app.md ř. 551 -->
<!-- zdroj 3.39.0: app:3b635a9e src/gift-alerts.ts (výběr: gift předvybrané, nepamatuje se; packageLists jen vybrané jako pevné, automatický ve stavu při vytvoření; bez chráněných; poznámka jmenující chráněnou jménem nebo P-číslem vynechána; souhrn osoba jednou), src/ui/gift-tree-ui.ts (oddíl Upozornění v kroku 4, souhrn v kroku 6, Opravit v seznamu) · src/person-lists-data.ts withoutAgentWork · strings.ts giftTree.alert.head, kindGift, kindWork, count, omitted, autoSaved, note, none, noneLink, review, leftOut, noteHidden, personNotesHidden, fix · ZADANI_DEV_seznam-upozornit.md §13, §16 · dirigent:spec/189 K1.6, K1.7 -->
<!-- zdroj 3.37.0: app:001ec1a6 src/ui/gift-tree-ui.ts (krok 4 reliability), src/gift-memory.ts reliability, src/gift-package.ts · app:c87c1c87, b13eda85 src/gift-tree.ts giftSourcesTakenIds · strings.ts giftTree.pkg.reliability, reliabilityHint · dirigent:spec/167 §4 -->

<!-- zdroj: app:src/gift-package.ts giftFileNames (složka, Začít zde, aplikace, stránky, kniha, vějíř na osobu u páru, Pro jiné programy/Rodokmen.ged), buildGiftPackage, estimateGiftSize · src/gift-tree.ts defaultGiftParts · src/filenames.ts unicodeFileName · strings.ts giftTree.files, giftTree.pkg.part, partsH, photosH, bookSettings, fanLook, zipH, zipNote, review.fileName · test/vysledek-1126-app-093.md (ZIP rozbalený ditto, macOS unzip) · dirigent:spec/093 K5.2, K5.3 · režim prohlížení: app:539a937f src/export.ts buildFocusAppBlob viewMode: true, src/ui/gift-tree-ui.ts review.appBrowse, dirigent:spec/153 K2.1 · 3.35.0: app:d51df223 src/ui/gift-tree-ui.ts gift-house-stories (treeHasHouses, pages nebo book; book.dlg.houseStoriesLiving, houseStoriesLivingHint), pagesSettings → showBookDialog(pages), src/gift-package.ts (settings.photos: bez webových obrázků domů a obcí a bez houseShots; bookHouseDefaults finishedHouses), src/gift-memory.ts houseStoriesLiving · strings.ts gift.pagesSettings · CHANGELOG.cs.md 3.35.0 · dirigent:spec/145 T8 -->

<!-- zdroj 3.36.0: app:5d6819d1 (čekání na fotky, waiting, Zrušit, bez fotek nečeká) · app:c3ba656e src/family-pages.ts (fotky svazků v odhadu, ne s chráněným žijícím partnerem) · app:3b9f2791, 9d1067f8, 5e23f5d3 · strings.ts photos.waiting · dirigent:spec/166 B-N11, D-a, N1, O3, B-N5, C33 · app:270291a6 -->

<a id="A7.9.4"></a>
### A7.9.4 Průvodní list (Začít zde)

`Začít zde.html` je první stránka balíčku: vzkaz, čísla z rodokmenu a rozcestník.

- **Vzkaz:** šablona podle jazyka a motivu, jde libovolně přepsat (**Vložit šablonu znovu**). Zástupné slovo
  oslovení ve vzkazu (cs `[oslovení]`, en `[name]`, de `[Name]`, pl `[imię]`) se nahradí **Oslovením**; výchozí je
  křestní jméno, u páru obě. Dále **Podpis** (ukáže se v listu a po otevření aplikace) a **Datum** (výchozí dnes).
- **Jazyk listu:** čeština, angličtina, němčina, polština; výchozí jazyk aplikace. **Motiv:** **Bez motivu**
  (výchozí) nebo **Vánoce**.
- **Rodokmen v číslech** jsou čísla z výřezu, ne z celého stromu: počet osob a generací, nejstarší předek, rody,
  místa a cesta rodiny, nejstarší záznam, osoby po generacích.
- **Co je v balíčku:** rozcestník částí s odkazy; kdo je otevře bez rozbalení ZIPu, dostane návod k rozbalení.
- List jde vytisknout na A4.
- **Ovládání:** krok **Průvodní list** s náhledem úvodní stránky; v kroku 6 **Otevřít v okně**.
- **Platí od:** aplikace 3.33.0
- **Od aplikace 3.36.0:** s rozšířeným výřezem a s aplikací nebo GEDCOM v balíčku má patička větu „rodiny mimo
  strom jsou jen v aplikaci a v GEDCOM, pro další výzkum“; **Rodokmen v číslech** je počítá bez nich
  ([A7.9.7](#A7.9.7)).
- **Od aplikace 3.37.0:** se zapnutou **Spolehlivostí údajů** má list oddíl o značkách („U údajů v aplikaci, na
  stránkách i v knize stojí malá značka: říká, kdo za hodnotou stojí.“) s legendou značek, které balíček má
  ([S7.11](S7-reliability-and-verification.md#S7.11)).
- **Od aplikace 3.39.0:** s vybraným seznamem s upozorněním ([A7.9.3](#A7.9.3)) má list oddíl **Doporučujeme
  prohlédnout**: za každý seznam symbol, název a poznámka, pak nejvýš 5 osob s roky, vztahem k obdarovanému
  a poznámkou osoby, jméno s odkazem na stránku osoby. Další osoby „a další N v aplikaci“, na konci **Prohlédnout
  v aplikaci ›**. Bez vybraného seznamu oddíl není.
- **Od aplikace 3.40.0:**
  - seznamy stojí v pořadí, které dárce zvolil ([A7.9.3](#A7.9.3)). S aplikací v balíčku má každý seznam odkaz
    **Prohlídka seznamu v aplikaci ›**: otevře aplikaci rovnou v prohlídce toho seznamu, bez úvodu
    ([A11.11.6](A11-lists-of-people.md#A11.11.6));
  - vedle karty aplikace a v tištěné části stojí oddíl **V aplikaci**: osoba se otevře klepnutím nebo klikem, mapa,
    časová osa, vějíř (a domy, mají-li výřez domy s číslem), doporučené seznamy pod ⭐ v liště a že se tam nic omylem
    nezmění; úvod ([A9.9.4](A9-using-the-app.md#A9.9.4)) se znovu otevře v menu **Akce**, na telefonu v listu **Více**.
- **Aplikace novější než 3.41.0:** oddíl má i vybrané seznamy domů (nejvýš 5 domů s poznámkou) a materiálů (jen
  počet). S aplikací v balíčku má každý seznam odkaz **Promítnout v aplikaci ›**, který otevře aplikaci rovnou v
  průletu seznamu ([A6.9](A6-views.md#A6.9)); seznam materiálů jen tehdy, když je v něm aspoň jeden obrázek.

<!-- zdroj seznamy domů a materiálů: app:a870f20d src/gift-cover.ts coverLists (plays: aspoň jeden obrázek), recommendSectionHtml, #play= · strings.ts giftTree.cover.recommendPlayGo · dirigent:spec/203 K3.3 -->
<!-- zdroj 3.40.0: app:dfa25986 src/gift-cover.ts (odkaz #tour=<seznam> jen s aplikací, pořadí dárce) · test gift-alerts-189.test.ts · app:06caefdd, 679f9aac src/gift-cover.ts inAppHtml (inApp1–inApp4, domy jen s domem s číslem, ⭐ jen se seznamem) · strings.ts giftTree.cover.recommendListGo, inAppH, inApp1, inApp2, inApp3, inApp4, browseStart.menuIntro -->
<!-- zdroj 3.39.0: app:3b635a9e src/gift-cover.ts recommendSectionHtml (COVER_LIST_PEOPLE 5, cardYears, alertRelations, alertPages, recommendMore jen s aplikací, recommendGo), src/gift-package.ts alertPages · strings.ts giftTree.cover.recommendH, recommendMore, recommendGo · ZADANI_DEV_seznam-upozornit.md §15 · dirigent:spec/189 K1.7 -->
<!-- zdroj 3.37.0: app:001ec1a6 src/gift-cover.ts (oddíl #znacky, outputLegendHtml) · strings.ts giftCover.marksLead · dirigent:spec/167 §4 -->

<!-- zdroj: app:src/gift-cover.ts buildGiftCover, giftFacts, giftLetterTemplate, giftDefaultSalutation, giftMessage (všechny čtyři tokeny) · strings.ts giftTree.salutationToken, template.none, template.xmas, cover.*, letter.langH, langName, motif, salutationH, messageH, reinsert, dateH, numbersH, guide.signature · dirigent:prace/1126-app-093-darovat-rodokmen (rozhodnutí A3, B3b tisk A4) · dirigent:spec/093 K7.1–K7.4 -->

<a id="A7.9.5"></a>
### A7.9.5 Hromadně pro seznam osob nebo výběr

Ze seznamu osob ([A11](A11-lists-of-people.md)) nebo výběru vznikne balíček pro každou osobu zvlášť.

- Tabulka **Obdarovaní** ukazuje každého s oslovením, počtem osob a žijících. **Manželé a partneři jako jeden
  balíček** spojí páry. Osoba, která ve stromu nemá rodiče, partnera ani dítě, balíček nedostane.
- Kroky 2–5 nastaví všechny najednou; **Upravit…** dá jedné osobě vlastní nastavení, **Vrátit na společné** ho zruší.
  `[oslovení]` ve vzkazu se doplní za oslovení každého obdarovaného.
- Výsledek je jeden ZIP `Rodokmeny <rok>.zip` s hotovým ZIPem pro každou osobu nebo pár, nebo jednotlivé ZIPy ve
  zvolené složce (**Uložit do složky…**). Balíčky vznikají osoba po osobě, aby stačila paměť; **Zrušit vše** smaže
  i to, co už vzniklo. Balíček, který se nevytvoří, se ukáže jako varovný řádek, ostatní vzniknou.
- Nastavení se uloží u každé osoby.
- **Hranice:** hromadné vytváření běží jen na počítači; na telefonu jde balíček pro jednu osobu nebo pár.
- **Ovládání:** nabídka seznamu osob a výběru: **Darovat rodokmen každé osobě…**; v průvodci krok **Pro koho**,
  **Seznam osob nebo výběr**.
- **Platí od:** aplikace 3.33.0
- **Od aplikace 3.36.0:** volba rozšířeného výřezu ([A7.9.7](#A7.9.7)) je ve společném nastavení; **Upravit…** ji
  jedné osobě změní.

<!-- zdroj: app:src/gift-batch.ts · src/gift-package.ts buildGiftBatch, giftBatchFileName · src/ui/gift-tree-ui.ts (mode list jen mimo telefon, showDirectoryPicker, Zrušit vše maže zapsané) · src/ui/selection-picker-ui.ts (ne na telefonní liště), src/ui/person-list-hooks.ts · strings.ts giftTree.batch.*, guide.mode.list, guide.listPhoneWhy, guide.listPhoneNote, menuList · dirigent:prace/1126-app-093-darovat-rodokmen (B4: zrušení u složky smaže zapsané ZIPy) · dirigent:spec/093 K8.1–K8.3 -->

<a id="A7.9.6"></a>
### A7.9.6 Rozsah exportu Rodokmen osoby

V Exportu má **Co exportovat** volbu **Rodokmen osoby…**: výřez jedné osoby ([A7.9.1](#A7.9.1)) v kterémkoli
formátu, bez průvodce.

- Osoba je ta, která je zrovna zaměřená; jde vybrat jinou. Hloubka **Rodiny předků po** se bere z posledního daru
  té osoby, jinak Druzí bratranci; ruční výjimky sourozenců předků Export nepoužije.
- Formáty: **Poslat rodině**, **Aplikace i s daty (HTML)**, **Záloha dat (JSON)**, **Plakát**, **Kniha rodu**,
  **Propojené stránky**, **GEDCOM**, **Tabulka osob (CSV)**. Výstup se otevře na zvolené osobě a vztahy a generace
  počítá od ní.
- Kniha a stránky dostanou výběr **Rodokmen osoby** ([A7.4.1](#A7.4.1)). Plakát přepne pohled na zvolenou osobu a
  vytvoří plakát pohledu.
- Ochrana žijících je volba exportu ([S11.3](S11-protecting-living-people.md#S11.3)) a platí pro všechny žijící, i pro
  domácnost zvolené osoby. Volby daru ([A7.9.2](#A7.9.2)) má jen **Celý dárkový balíček…**, který otevře průvodce se
  stejnou osobou a hloubkou.
- **Hranice:** jen pro otevřený strom.
- **Ovládání:** Export › **Co exportovat** › **Rodokmen osoby…**: **Rodokmen osoby** (výběr osoby), **Rodiny předků
  po**, **Celý dárkový balíček…**
- **Platí od:** aplikace 3.33.0
- **Od aplikace 3.36.0:** pod **Rodiny předků po** je volba **Rozšířený – i osoby mimo strom pro další výzkum**
  ([A7.9.7](#A7.9.7)). Rodiny mimo strom pak jdou do **Poslat rodině**, **Aplikace i s daty (HTML)**, **Záloha dat
  (JSON)** a **GEDCOM** (se stopou výzkumu); **Plakát**, **Kniha rodu**, **Propojené stránky** a **Tabulka osob
  (CSV)** mají výřez bez nich.

<!-- zdroj: app:src/ui/import-export.ts showExportDialog (fokus), setExportPerson (hloubka z paměti daru), exportPersonCutIds (branches {}), renderExportScope (scope person jen aktivní strom), exportScoped, shareFromExportDialog, posterFromExportDialog, bookFromExportDialog (selection gift), exportPersonTreeJSON, exportTargetTreeApp (scopedExportData, defaultPersonId), openGiftFromExport · index.html data-person-ok · src/subtree.ts scopedExportData · strings.ts exportMenu.scopePerson, personPick, personFrom, personFull, *PersonDesc, familyPages.exportPages · dirigent:spec/093 K2.1–K2.4 -->

<a id="A7.9.7"></a>
### A7.9.7 Rozšířený výřez (osoby mimo strom)

Volba **Rozšířený – i osoby mimo strom pro další výzkum** přidá k výřezu ([A7.9.1](#A7.9.1)) rodiny, které výzkum
našel a ještě nenapojil ([R10.4](R10-people-and-hypotheses.md#R10.4)), i s hypotézou, jak se napojují. Je pro
toho, kdo bude ve výzkumu pokračovat. Výchozí je vypnutá; bez ní je výřez stejný jako dřív.

| Osoby mimo výřez | S volbou |
|---|---|
| rodina mimo strom, kterou hypotéza napojení osoby výřezu jmenuje, nebo jejíž hypotéza jmenuje osobu výřezu | ve výřezu celá |
| taková rodina ukázaná ve stromu jako připojená ([S3.5.1](S3-what-the-research-knows.md#S3.5.1)) | ve výřezu; stopa výzkumu jmenuje ukázanou verzi |
| rodina mimo strom, kterou žádná hypotéza s výřezem nespojuje | ne |
| předci partnerů a osoby spojené jen přes partnery | ne, jako bez volby |
| ostatní osoby bez vazby k výřezu | ne |

- **Rodina mimo strom** jsou osoby, které výzkum vede jako rodinu mimo strom, spojené vazbami rodičů, dětí
  a partnerů, ne přes osoby výřezu. Hypotéza jmenuje osobu jejím číslem výzkumu (P…); číslo, které mají dvě osoby,
  se nepoužije. Osoba, která už ve výřezu je, se počítá jednou.
- **Nabídka:** volba se ukáže jen tehdy, když přidá aspoň jednu osobu, s počtem („+ 12 osob mimo strom“). Strom
  bez výzkumu ji nemá.
- **Rodiny mimo strom:** se zapnutou volbou má krok **Kdo v rodokmenu bude** seznam **Rodiny mimo strom**. U každé
  rodiny stojí osoby, které hypotéza jmenuje, a „mimo strom – možné napojení na Josef Horák“; rodina, kterou jmenuje víc
  hypotéz, uvede všechny osoby výřezu. Zaškrtnuté = rodina jde s rodokmenem. V náhledu mají osoby mimo strom
  přerušovanou kartu se štítkem „mimo strom“; nabídka karty má **Odebrat rodinu mimo strom (N osob)**. Odškrtnutá
  rodina zůstane odškrtnutá i po vypnutí a zapnutí volby. Souhrn výřezu v prvním kroku připíše „(+ 12 mimo strom)“.
- **Stopa výzkumu** (jen GEDCOM):
  - osoba výřezu, jejíž hypotéza rodinu napojuje, dostane poznámku (NOTE): „Hypotéza výzkumu H… (otevřená) –
    název“, poznámku hypotézy, „Verze: A – …; B – …“, „Možné napojení: Josef Horák“ a u ukázané verze „Ukázáno jako
    připojené: verze B“; stav je *otevřená*, *rozhodnutá* nebo *opuštěná*;
  - osoba rodiny mimo strom, jejíž hypotéza jmenuje osobu výřezu, dostane „Rodina mimo strom (výzkum): možné
    napojení na Josef Horák, hypotéza H…“;
  - vedle poznámek jsou značky výzkumu `_STROM_EDGE` a `_STROM_ISLAND`, jen s hypotézami a napojeními. Úkoly,
    čekání, hledání a pracovní poznámky výzkumu do souboru nejdou.
- **Ochrana žijících** platí pro přidané osoby stejně jako pro ostatní žijící výřezu (v daru **Ostatní žijící**
  [A7.9.2](#A7.9.2), v Exportu volba exportu). Má přednost před stopou: napojení na chráněnou žijící osobu zůstane
  jen v poznámce se jménem, jak ho píše soubor (iniciály, „Žijící osoba“ s příjmením nebo bez), při **Vynechat
  žijící** „žijící osoba (vynechána)“. Značky výzkumu jmenují jen osoby, které mají v souboru své číslo. Texty
  hypotéz chrání [S11.2](S11-protecting-living-people.md#S11.2).
- **Které výstupy:** nepotvrzené napojení nesmí v knize, stránkách, vějíři ani plakátu vypadat jako jistá rodina.

| Výstup | Rodiny mimo strom |
|---|---|
| dar: aplikace, GEDCOM | ano |
| dar: stránky, kniha, vějíř, průvodní list | ne |
| Export: **Poslat rodině**, **Aplikace i s daty (HTML)**, **Záloha dat (JSON)**, **GEDCOM** | ano |
| Export: **Plakát**, **Kniha rodu**, **Propojené stránky**, **Tabulka osob (CSV)** | ne |

- **Průvodní list** balíčku s aplikací nebo GEDCOM to řekne v patičce: „rodiny mimo strom jsou jen v aplikaci
  a v GEDCOM, pro další výzkum“. **Rodokmen v číslech** je počítá bez nich ([A7.9.4](#A7.9.4)).
- **Paměť:** volba a odškrtnuté rodiny se ukládají s nastavením daru osoby nebo páru ([A7.9](#A7.9)). Export začne
  volbou z posledního daru té osoby, jinak vypnutou, a změnu do paměti daru nezapíše. V Exportu jdou rodiny mimo strom
  všechny; po rodinách je jde odebrat jen v průvodci. Hromadně ([A7.9.5](#A7.9.5)) je volba ve společném nastavení
  a **Upravit…** ji jedné osobě změní.
- **Hranice:** aplikace čte značky výzkumu jen ze souborů, které napsal výzkum; z GEDCOM daru je při importu
  nepřevezme. Od výzkumu 1.41.0 výzkum hypotézy z takového souboru převezme (`strom intake`,
  [R11.3.1](R11-material-from-the-user.md#R11.3.1)) a stejně rozšířený soubor zapíše i sám
  ([S11.8.1](S11-protecting-living-people.md#S11.8.1)).
- **Ovládání:** průvodce **Darovat rodokmen…**, krok **Kdo v rodokmenu bude**: **Rozšířený – i osoby mimo strom pro
  další výzkum** pod **Rodiny předků po**, **Rodiny mimo strom**, nabídka karty v náhledu; Export › **Co exportovat**
  › **Rodokmen osoby…**: stejná volba pod **Rodiny předků po**.
- **Platí od:** aplikace 3.36.0

<!-- zdroj: app:93007c71 src/gift-tree.ts GiftCut.extended, islandsOff, giftCutIds (bloodCutIds + islandFamiliesOf, jen included), islandFamiliesOf (edge.hypos joins/join přes refnIndex bez dvojích čísel; island.hypos join → osoba výřezu; rodina = ostrovní osoby přes rodiče, děti, partnery mimo výřez), giftTreeCut (kniha, stránky, vějíř, plakát), giftIslandCount, giftIslandsIn · src/privacy.ts stripResearchWork (hypotézy a ostrov zůstanou, úkoly, hledání, čekání pryč) · src/gift-research-trace.ts giftResearchTrace (NOTE head/variants/join/shown/island, _STROM_EDGE/_STROM_ISLAND jen s číslem v souboru, omitted) · src/gift-package.ts:499 (withRefs = rozšířený pro aplikaci a GEDCOM, treeRefs = giftTreeCut pro stránky, knihu, vějíř, list), :689 outsideTree (app || gedcom) · src/gift-cover.ts:524 C.outsideTree, giftFacts z data · src/ui/gift-tree-ui.ts giftExtendedChoice (jen islandAll > 0), giftIslandList, giftSetExtended (islandsOff zůstanou), menu O.menuRemove, previewModel offTree, giftSettingsRows outside.summary, shownJoinsOf · src/gift-memory.ts parseCut extended, islandsOff · src/gift-batch.ts giftOwnDiff · src/ui/import-export.ts exportPersonExtended (z paměti daru, setExportPersonExtended neukládá), exportPersonCut (bez islandsOff), exportScoped byBlood (CSV), bookFromExportDialog (selection gift), posterFromExportDialog, exportTargetTreeGedcom researchTrace · index.html export-person-ext (hidden bez výzkumu) · src/ged-parser.ts:4559 (_STROM_* jen se SOUR STROM_RESEARCH) · strings.ts giftTree.outside.*, giftTree.trace.*, giftTree.cover.outsideTree · dirigent:spec/163 K1.1–K1.6, K2.1, K2.2 · dirigent:prace/1202-app-163-rozsireny-vyrez, 1203-app-163-vyrez-opravy -->

<a id="A7.10"></a>
## A7.10 Poslat rodině

**Poslat rodině** uloží strom (celý, větev, rodokmen osoby nebo seznam osob) jako jeden soubor HTML s aplikací,
který příbuzný otevře v prohlížeči, doplní a pošle zpět. Ochranu žijících v souboru popisuje
[S11.4](S11-protecting-living-people.md#S11.4), sloučení odpovědi [A8.5.2](A8-merging-trees.md#A8.5.2).

| Kdo | Co jde poslat | Popis |
|---|---|---|
| vlastník stromu | celý strom, větev, rodokmen osoby, seznam osob; **Jen změny** pro dřívější sdílení | [A7.10.1](#A7.10.1) |
| vlastník i příbuzný | fotky zmenšené, plné nebo žádné; velikost souboru předem | [A7.10.2](#A7.10.2) |
| příbuzný, který soubor dostal | **Jen změny** nebo **Celý strom** zpět | [A7.10.3](#A7.10.3) |

- **Ovládání:** aplikace: **Export…** › **Poslat rodině**; u příbuzného lišta nad stromem › **Poslat soubor zpět**.
- **Platí od:** aplikace 1.6.0 (balíček změn 1.8.0); sdílení pod jménem, fotky a **Poslat zpět** aplikace 3.38.0

<!-- zdroj 3.38.0: app:d3d493ae, 36b8c870, 37685130, f3ed60e3 src/ui/share-ui.ts showShareDialog, renderShareChoices, renderShareBack · index.html share-modal · strings.ts share.dialogTitle, scopeLabel, collabSend, backTitle · CHANGELOG.cs.md 3.38.0 „Poslat rodině a zpět“ · dirigent:spec/179 K1.1–K5.3 · dirigent:prace/1210-app-179-poslat-rodine-2 -->

<a id="A7.10.1"></a>
### A7.10.1 Pro koho a jen změny

Každé sdílení si strom pamatuje. Sdílení celého stromu pak příště nemusí jít znovu celé: stačí soubor se změnami
od posledního souboru, který příbuzný dostal.

- **Pro koho** (volitelné): sdílení se uloží pod tímto jménem („Sdílení se uloží pod tímto jménem; příště půjde poslat
  jen změny.“). Bez jména se jmenuje podle data („Sdílení 3. 12.“). Strom si pamatuje nejvýš 50 sdílení, nejstarší
  odchází první.
- **Co poslat** má pod volbami celého stromu, větve a osoby skupinu **Jen změny od předchozího sdílení**: pro každé
  sdílení řádek „Jen změny – Marie · 3. 12. · celý strom“. Sdílení, kterému jde jen celý soubor, je tam neaktivní
  („Marie · 3. 12. · jen celý soubor“).
- **Kdy jdou jen změny:** sdílení celého stromu, jehož stav (data, jak odešla) je v zařízení uložený a jehož ochrana
  žijících je známá. Sdílení větve, rodokmenu osoby nebo seznamu jde jen celé. Uložený stav drží strom u posledních
  5 uložených souborů; sdílení se starším stavem jde jen celé („… jen změny poslat nejde, stav toho sdílení už není
  uložený. Pošle se celý soubor.“). Se zapnutým šifrováním a zamčenou relací se stav neuloží.
- **Věta pod volbou:** „Od sdílení 3. 12. se změnilo: … (0,4 MB). Soubor se přidá do stromu ze sdílení 3. 12.“;
  když se nic nezměnilo („Od sdílení 3. 12. se nic nezměnilo.“), tlačítko uložení zůstane neaktivní. Změny se počítají
  proti poslednímu souboru téhož sdílení (prvnímu sdílení nebo poslednímu souboru se změnami).
- **Ochrana:** soubor se změnami jde se stejnou ochranou jako sdílení („Stejná ochrana jako při sdílení 3. 12.:
  {režim}. Nevolí se znovu.“). Osoby přidané od sdílení jdou chráněné stejně, nikdy celé.
- **Nabídka:** když je zvolený celý strom a v poli **Pro koho** je jméno sdílení, kterému jdou jen změny, dialog
  nabídne „Marie: jde poslat jen změny od sdílení 3. 12. (0,4 MB).“ s tlačítkem **Poslat jen změny**.
- **Předchozí sdílení (N):** seznam sdílení s datem, rozsahem, ochranou a tím, jestli jdou změny. **Přejmenovat**
  změní jméno na místě (Enter nebo odchod z pole jméno uloží, Esc ho vrátí). **Smazat záznam** se zeptá: „Sdílení
  „Marie“ zmizí ze seznamu i s uloženým stavem; pak půjde poslat jen celý soubor. Odpověď na jeho soubor se pozná
  i dál.“
- **Soubor** se jmenuje `{strom}-{pro koho}.strom-changes.json` (**Uložit soubor se změnami**) a nemá heslo; pole
  **Pro koho** u něj není. Po uložení je dalším stavem sdílení strom, jak v souboru odešel.
- **U příbuzného:** soubor se změnami se přidá jen do stromu, který vznikl z tohoto sdílení, a jen jednou; otevřený
  znovu řekne „Tyto změny už ve stromu jsou — není co přijmout.“ Soubor jiného sdílení téhož odesílatele otevře okno
  **Tyto změny patří k jinému sdílení** („Soubor se změnami, který posílá Marie, navazuje na sdílení z 3. 12., ze
  kterého tento strom nepochází. …“) jen s tlačítkem zavřít. Osoba, kterou příbuzný sám přidal a která se k němu vrací
  chráněná (iniciály, rok), doplní jen to, co jeho strom nemá; jeho údaje nepřepíše.
- **Ovládání:** **Poslat rodině**: **Pro koho**, **Co poslat**, **Předchozí sdílení (N)** › **Přejmenovat**,
  **Smazat záznam**.
- **Platí od:** aplikace 3.38.0

<!-- zdroj 3.38.0: app:d3d493ae, 36b8c870 src/ui/share-ui.ts renderShareChoices (optgroup changesGroup, changesFor, wholeOnly), renderShareEarlier, startShareRename (Enter/Escape/blur), deleteShareRecord, renderShareScopeSum (changesSince, changesNone → btn.disabled, noBaseline, suggestChanges), submitShareDialog recordShare (každé sdílení; bez jména unnamedShare) · src/tree-manager.ts recordShare (SHARED_EXPORT_IDS_KEPT 50), renameShare, deleteShare (sharedExportIds zůstává) · src/share-owner.ts listShareChoices (scope ≠ whole → jen celý; noBaseline; privacyUnknown), ownerChangePreview (buildProtectedChangePacket addedWhole: false; empty bez heldBack), ownerChangeFileName, advanceShareBaseline, findPacketTarget (otherShare), ownerPacketTaken · src/share-baselines.ts MAX_BASELINES_PER_TREE 5, enforceRetention, pruneShareBaselines, saveBaselineJson (šifrování zamčené → neuloží) · 12bbe53a src/share-diff.ts applyThreeWay mergeObject fill · strings.ts share.recipientLabel, recipientHint, unnamedShare, changesGroup, changesFor, wholeOnly, changesSince, changesNone, samePrivacyAs, suggestChanges, suggestChangesBtn, noBaseline, earlier, rename, deleteRecord, deleteRecordConfirm, recordMeta, saveChanges, shareDiff.alreadyApplied, otherShareTitle, otherShare · dirigent:spec/179 K3.1 -->

<a id="A7.10.2"></a>
### A7.10.2 Fotky a velikost souboru

Fotky jsou v souboru nejtěžší. Dialog řekne velikost souboru ještě předtím, než ho vytvoří.

- **Fotky:** **Zmenšené** (výchozí), **Plné**, **Bez fotek**. Zmenšené: obrázek, jehož delší strana je nad 1600 px,
  jde do souboru jako JPEG s delší stranou 1600 px; PDF a jiné dokumenty jdou, jak jsou. Strom vlastníka se nemění,
  zmenšuje se jen kopie v souboru. Výřez portrétu sedí i na zmenšené fotce. Dialog si pamatuje poslední volbu.
- **Velikost:** „Soubor bude mít asi 12 MB (aplikace …, data a 85 fotek …).“; u větve, osoby a seznamu jen fotky
  osob výřezu („… Jen fotky osob tohoto výřezu.“). Během počítání „Velikost se počítá…“.
- **Nad 20 MB:** „Soubor má asi 27 MB, e-mail ho nemusí přenést.“ s tlačítky **Zmenšit fotky** (u plných fotek)
  a **Bez fotek**, u sdílení, kterému jdou jen změny, i **Poslat jen změny**. Soubor jde uložit i tak.
- **Soubor se změnami** nese jen nové a změněné fotky („Fotky jen nové a změněné: 3 fotky, zmenšené.“), s **Bez fotek**
  žádné („Nové a změněné fotky do souboru nepůjdou.“). Zmenšená kopie fotky, která se ve stromu nezměnila, není změna.
- **Obrazy pramenů,** které jsou jen ve výzkumu, soubor nenese ([A3.8](A3-evidence-in-the-app.md#A3.8)).
- **Ovládání:** **Poslat rodině** › **Fotky**; u příbuzného **Poslat zpět** stejně.
- **Platí od:** aplikace 3.38.0

<!-- zdroj 3.38.0: app:37685130, 12bbe53a src/share-photos.ts shrinkMediaForShare (ATTACHMENT_MAX_SIDE 1600, JPEG, shrunkFrom, PDF beze změny, strom beze změny), sharePacketMedia (jen nové a změněné; zmenšená kopie není změna), estimateShareData, SHARE_SIZE_WARN_BYTES 20 MB, shareSizeText · src/attachments.ts ATTACHMENT_MAX_SIDE · src/settings.ts getSharePhotos (výchozí small, poslední volba) · src/ui/share-ui.ts renderSharePhotos, onSharePhotosChange, showSharePacketPhotos, size line (sizeWarn + shrinkPhotos jen u full, noPhotos ne u none) · strings.ts share.photosLabel, photosSmall, photosFull, photosNone, sizeSummary, sizeScoped, sizeCounting, sizeWarn, shrinkPhotos, noPhotos, packetPhotos, packetPhotosNone, packetPhotosOff · dirigent:spec/179 K4.1 -->

<a id="A7.10.3"></a>
### A7.10.3 Poslat zpět

Příbuzný, který soubor dostal, ho vrací tlačítkem **Poslat soubor zpět** v liště nad stromem. Okno **Poslat zpět:
{odesílatel}** má dvě volby a na ochranu se neptá.

| Volba | Co odejde |
|---|---|
| **Jen změny** (výchozí) | soubor se změnami od doručení; řádek „Od doručení: 0,4 MB“ |
| **Celý strom (asi 12 MB)** | celý strom jako jeden soubor; „Jen když se změny nedají poslat, např. pro starší aplikaci na druhé straně.“ |

- **Věta nahoře** řekne, co odejde: „Pošle se 2 nové osoby, 1 upravená osoba a 3 fotky (0,4 MB). Soubor se přidá ke
  stromu, ze kterého sdílení přišlo.“; u celého stromu „Pošle se celý strom jako jeden soubor, asi 12 MB. Otevře se
  i ve starší aplikaci; vrácený soubor se ke stromu přidá přes průvodce sloučením.“ Bez změn: „Od doručení se nic
  nezměnilo.“ a tlačítko zůstane neaktivní.
- **Ochrana:** nevolí se a výchozí z Nastavení se nepoužije. Žijící, které sdílení chránilo, zůstávají chránění jako
  v doručeném souboru; osoby přidané příbuzným jdou celé. Když sdílení žijící chránilo, okno to řekne: „Chránění žijící
  zůstávají chránění jako v doručeném souboru; osoby přidané tady jdou celé.“ Platí pro oba druhy souboru
  ([S11.4](S11-protecting-living-people.md#S11.4)).
- **Fotky** jako [A7.10.2](#A7.10.2). Heslo jde zadat jen u celého stromu; soubor se změnami heslo nemá.
- **Bez stavu doručení** (strom ze starší verze, smazaný stav): „Stav, ve kterém strom přišel, se nenašel; pošle se
  celý strom.“
- **Ovládání:** lišta nad stromem › **Poslat soubor zpět** › **Jen změny** (**Uložit soubor se změnami**) / **Celý
  strom**.
- **Platí od:** aplikace 3.38.0

<!-- zdroj 3.38.0: app:f3ed60e3, 12bbe53a src/ui/share-ui.ts renderShareBack (backTitle, dlaždice changes/whole, fotky pod rozsahem), renderShareBackTexts (backSummary, backWholeSummary, backNothing → btn.disabled, backCounting), refreshShareScopeOption (bez baseline jen whole, backNoBaseline), submitShareDialog (keepFull addedSinceShare, heldBack) · src/share-owner.ts relativeBackPacket (ochrana sdílení, ne Nastavení; neznámá → data jak přišla, přidaní celí) · strings.ts share.collabSend, backTitle, backChanges, backChangesSize, backWhole, backWholeWhy, backSummary, backWholeSummary, backKeep, backNoBaseline, backNothing, backSave · dirigent:spec/179 K1.1–K1.3 -->
