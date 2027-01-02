<a id="A6"></a>
# A6 Pohledy a výběr osob

Jak aplikace Strom vybírá, které osoby ukáže, a jak je ukazují jednotlivé pohledy. Popisuje aplikaci 3.21.2; změny z novější verze mají u sebe její číslo.

Pohled je jiné čtení **téhož okolí ústřední osoby**. Okolí určuje ústřední osoba (ta, na kterou se klikne) a hloubka
**Předci** a **Potomci**. Rodina, Potomci, Časová osa a Mapa ukazují stejné okolí ústřední osoby. Vějíř si
předky a potomky počítá sám podle počtu generací ([A6.4](#A6.4)). Tabulka ukazuje celý strom ([A6.7](#A6.7)),
od aplikace 3.30.0 i jen jeden seznam osob ([A6.7.19](#A6.7.19)).
Od aplikace 3.31.0 má okno navíc **Výběr**: jednu pojmenovanou skupinu osob (rod, předci nebo potomci osoby, linie
výzkumu, seznam osob), kterou Rodina, Potomci a Vějíř zvýrazní a Mapa ukáže samotnou ([A6.6](#A6.6)).
Na počítači jde každý pohled otevřít i v samostatném okně ([A6.8](#A6.8)).

Pohledy: **Rodina**, **Potomci**, **Časová osa**, **Vějíř**, **Mapa**, **Tabulka**.

<!-- zdroj: app:src/types.ts:1237 ViewMode · strings.ts viewModeSwitch.* · Tabulka od aplikace 3.27.0 (viewModeSwitch.table) -->

<a id="A6.1"></a>
## A6.1 Okolí ústřední osoby v pohledu Rodina

Pohled Rodina ukazuje ústřední osobu v její rodině, ne celý strom.

- Do okolí patří:
  1. ústřední osoba a všichni její partneři;
  2. její potomci do hloubky **Potomci**, s partnery;
  3. přímí předci přes oba rodiče do hloubky **Předci**;
  4. sourozenci, i nevlastní (jejich druhý rodič se nepřidává), s partnery a potomky do hloubky Potomci;
  5. tety a strýcové (sourozenci rodičů) s partnery;
  6. bratranci a sestřenice, tedy děti tet a strýců zapsané v jejich svazku, s potomky do hloubky Potomci.
- **Hranice:** předci partnera ústřední osoby se do okolí nepřidávají nikdy. Kdo do okolí nepatří, ve stromu
  zůstává, jen ho pohled neukazuje; ukáže ho nová ústřední osoba.
- **Hloubka:** po výběru nové ústřední osoby je Předci i Potomci nastavená na největší hloubku, kterou strom u té
  osoby má. Nabídka dává 1 až tuto největší hloubku. Děti partnera z jiného svazku přidávají jednu generaci dolů.
- **Ovládání:** klik na kartu osoby; volby **Předci** a **Potomci** v liště pohledu.
- **Platí od:** aplikace 1.0.0
- **Od aplikace 3.33.0:** v režimu prohlížení otevře klik na kartu čtecí detail osoby místo nabídky osoby a prázdné
  karty „?“ se nekreslí, kromě ústřední osoby a „?“, ze kterého visí zobrazené dítě
  ([A9.9](A9-using-the-app.md#A9.9), [A9.9.1](A9-using-the-app.md#A9.9.1)).
- **Od aplikace 3.36.0:** odhadnutý rok je na kartách (běžná, podrobná i vlastní karta, i na plakátu), v rocích pod
  jménem a ve vějíři krátce jako každý jiný rok: „~1880“, „<1798“, „>1919“. Celé datum je slovy v jazyce aplikace
  („12. 3. 1860“, „kolem 1880“). Značku † má každá osoba, kterou pravidlo žijících
  ([S11.1](S11-protecting-living-people.md#S11.1)) nedrží žijící, stejně jako Časová osa, Tabulka a výstupy; dřív
  platila po 120 letech.
- **Od aplikace 3.38.0:** roky na kartě, z nichž některý je rozmezí, nesou značky * a †: „* 1925–1928 † 2001“, na
  úzké kartě zkráceně „*1650–55 †1720–25“. Ostatní zůstávají „1841 – 1922“, „* 1958“ (žijící) a „1841 †“.
  Odhadnutý rok píše karta slovy jako Historie: „kolem 1855“, „před 1919“, „po 1919“ (běžná karta, roky podrobné
  karty, řádek data vlastní karty v podobě roku, i obrázek stromu). Na úzký řádek jdou krátká slova („kol. 1855 – př.
  1919“), a když nestačí ani ta, řádek se zkrátí po celých datech („kol. 1855 – …“): slovo nezůstane bez roku
  a aspoň jeden rok zůstane. Seznamy osob a vějíř dál píšou značky („~1855“, „>1919“); rozmezí zůstává „1925–1928“.
- **Od aplikace 3.44.0:** velký strom se kreslí jinak než menší: [A6.1.9](#A6.1.9).

<!-- zdroj 3.44.0: app:2d8e3a3be src/card-drawing.ts -->
<!-- zdroj 3.38.0: app:1013bcd3 src/card-fields.ts CardYearForm, cardQualifiedYear, cardYear, cardDate, cardYearsCuts, cardYears · src/renderer.ts (cardYearsCuts u řádku let) · src/export-image.ts · src/fan-labels.ts beze změny (shownYear) · src/ui/person-lists-ui.ts, person-list-*.ts (form 'signs') · strings.ts card.dateWords · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-178-p2 -->
<!-- zdroj 3.38.0: app:2e1924eb src/card-fields.ts cardLifeYears, shortenYearRanges · src/renderer.ts metaYears · dirigent:prace/1210-app-ux-opravy Z9 -->
<!-- zdroj 3.36.0: app:c638b6a2 src/dates.ts shownYear, lifeYears · src/card-fields.ts, src/fan-labels.ts, src/person-page.ts (formatFlexDate) · app:0231a5b6 src/privacy.ts presumedDeceasedSet (livingPersonIds, 110 let místo 120), src/renderer.ts:5343 · dirigent:spec/166 C18, C10, K2.8 -->
<!-- zdroj: app:src/layout/pipeline/1-select-subgraph.ts selectSubgraph · src/layout/pipeline/index.ts:962 includeSpouseAncestors: false · src/renderer.ts:719 computeTreeLayout, setFocus (maxGenerations) · src/focus-depth.ts maxAncestorDepth, maxDescendantDepth · strings.ts focus.ancestorsLabel, focus.descendantsLabel · 3.33.0: app:1781fd61 src/layout/pipeline/placeholders.ts standInPartner(browse), dropLeafPlaceholders, a39839fe src/ui/context-menu.ts → person-read-ui.ts showPersonReadDetail -->

<a id="A6.1.1"></a>
### A6.1.1 Výchozí osoba a pohled

S čím se strom otevře, určuje nastavení stromu **Výchozí osoba a pohled**.

| Volba | Možnosti |
|---|---|
| osoba | **Naposledy zobrazená** · **Konkrétní osoba:** (vybraná) |
| pohled | **Rodina** · **Naposledy použitý** (na tomto zařízení) |

- **Hranice:** bez nastavení se strom otevře na první osobě stromu. Obnovení stránky drží strom, pohled
  i ústřední osobu.
- **Aplikace novější než 3.41.0 (výzkum novější než 1.46.0):** u stromu s výzkumem je první osobou stromu hlavní osoba
  výzkumu. Aplikace ji převezme sama při načtení z výzkumu i při sledování, bez dotazu a bez kroku **Zpět**, jen když
  je strom s výzkumem v souladu. **Konkrétní osoba:** a **Naposledy zobrazená** platí dál.
- **Ovládání:** správa stromů, u stromu **Výchozí osoba a pohled**.
- **Platí od:** výchozí osoba aplikace 1.0.0; volba pohledu a obnovení stránky aplikace 3.21.0

<!-- zdroj: app:src/renderer.ts:1178 findDefaultFocusPerson, getStartupFocus · strings.ts treeManager.defaultPersonViewTitle, focus.defaultPersonLastFocused, focus.defaultPersonSpecific, focus.defaultViewFamily, focus.defaultViewLast · CHANGELOG.cs.md 3.21.0 -->

<a id="A6.1.2"></a>
### A6.1.2 Rozestupy: Normální a Husté

Volba **Rozestupy** určuje mezery mezi kartami a mezi generacemi v pohledech Rodina a Potomci. **Husté** je zmenší,
takže se na obrazovku vejde víc osob. **Normální** je výchozí, i na telefonu.

| Mezera | Normální | Husté |
|---|---|---|
| mezi kartami vedle sebe | 31 px | 20 px |
| mezi generacemi | 80 px | 48 px |
| mezi partnery | 18 px | 14 px |

- Po přepnutí se strom hned překreslí a zůstane na stejné osobě: na kartě ústřední osoby, když je celá vidět, jinak
  na kartě nejblíž středu. Stejně se strom chová po změně **Detail karet**.
- **Pořadí sňatku:** v Husté je místo pilulky „1. ∞ 1866“ jen krátké „∞ 1“ na okraji karty, tedy pořadí tohoto
  sňatku. Celé pořadí ukáže bublina (myší, klávesnicí i klepnutím). Pilulka, pro kterou u karty není místo, se
  nekreslí. Od aplikace 3.33.0 platí i ruční pořadí sňatků ([A6.1.7](#A6.1.7)).
- **Export:** export plakátu má vlastní volbu **Rozestupy** (za formátem papíru a orientací). Když se liší od
  obrazovky, obrázek, plakát i PDF po listech se rozloží znovu s vybranými rozestupy, se stejným výběrem osob a
  stejnými kartami; obrazovka se nemění. Pod každou volbou je počet listů („26 listů A4“), když se počty liší. Tisk
  (Ctrl+P) bere rozestupy obrazovky.
- **Hranice:** volba patří zařízení, se stromem se neukládá. Časová osa, Vějíř, Mapa a Tabulka mají vlastní
  rozložení a volba se jich netýká; export plakátu z Vějíře a Časové osy řádek **Rozestupy** nemá.
- **Ovládání:** **Nastavení** → **Karta osoby** → **Rozestupy** (za **Detail karet**): **Normální** · **Husté**. Na malé
  obrazovce bez kompaktní karty stojí pod volbou „Na malé obrazovce pomůže i Kompaktní karta.“ Export: **Export
  plakátu** → **Rozestupy**.
- **Platí od:** aplikace 3.27.0

<!-- zdroj: app:src/types.ts TreeSpacing, DEFAULT_LAYOUT_CONFIG (31/80/18), DENSE_LAYOUT_CONFIG (20/48/14), layoutConfigFor · src/settings.ts getTreeSpacing/setTreeSpacing (treeSpacing), getPosterSpacing/setPosterSpacing (posterSpacing), výchozí normal · src/renderer.ts:804 STANDALONE_VIEWS (timeline, fan, map, table), getPosterLayout({spacing}), kotva překreslení (ústřední karta celá v obraze, jinak nejbližší středu; i při změně typu karty) · src/marriage-order.ts (husté: „∞ N“ na okraji karty, bez místa se nekreslí) · src/ui/export-image-ui.ts (řádek za formátem a orientací, skrytý u vějíře a časové osy, sheetsCount) · strings.ts spacing.label, normal, dense, desc, scope, scopeExport, smallHint, marriageOrder.short, poster.menu, poster.sheetsCount, settings.groupCard, cardDensity.settingLabel · commity 68b9dde4, 03918007, 928db183, e2891a8a · spec 069 K1.1, K3.1 -->

<a id="A6.1.3"></a>
### A6.1.3 Děti a sourozenci najednou

V pohledu Rodina jde jedním krokem ukázat na místě děti osoby a sourozence osoby i jejích předků. Fokus, hloubka
a přiblížení zůstanou, karta osoby stojí na stejném místě obrazovky.

- **Kdo přibude:**
  - děti osoby (ne vnoučata);
  - sourozenci osoby a každého jejího předka, který je v pohledu a jehož rodiče jsou v pohledu. Horní řada hloubky
    **Předci** se nerozbaluje (její sourozenci by přinesli novou generaci, to je práce hloubky); u ní zůstává
    „▸ rodiče“;
  - sourozenci jsou děti rodičů v pohledu ze všech sňatků, stejně jako u jednotlivého „Ukázat sourozence tady“.
    S dětmi přibude i jejich druhý rodič, partneři, které pohled s nimi kreslí, a to, co pod nimi drží hloubka
    **Potomci**.
- **Počet +n:** kolik karet krok přidá; počítá ho stejné rozvržení jako pohled, takže po kroku přibude právě n
  karet. Přepočítá se po každém vykreslení.
- **Hranice:**
  - krok je jedno rozvržení, jeden krok historie a jeden krok **Skrýt ukázané · n** (n + 1). Vrátí ho **Zpět**
    v historii, **Skrýt ukázané** (vrátí všechno ukázané) nebo znovu stejná volba („Sbalit děti a sourozence“);
  - na dotčených kartách jsou záložky „▾ děti“ a „▾ sourozenci“ a jednotlivé rodiny jdou dál sbalit po jedné;
  - nová osoba ve fokusu, jiný pohled nebo strom krok zruší. Změna hloubky **Předci** nebo **Potomci** ukončí
    všechny kroky „najednou“: jejich karty zmizí, rodiny ukázané po jedné zůstanou a volba nabídne „+n“ nové hloubky;
  - nad 150 osob se aplikace nejdřív zeptá bublinou: „Přibude n osob“, „Strom se rozšíří asi na k šířek obrazovky.
    Přiblížení se nemění.“ (k ze skutečného rozvržení při dnešním přiblížení, zaokrouhleno nahoru) a tlačítka
    **Rozbalit +n**, **Jen 2 generace předků +m** (jen sourozenci osoby, rodičů a prarodičů; chybí, když m je n
    nebo 0) a **Zrušit**. Esc, klik vedle nebo změna velikosti okna = Zrušit. Do 150 osob bez ptaní.
- **Ovládání:** aplikace, pohled Rodina:
  - lišta pohledu, hned za volbami **Předci** a **Potomci**: **Děti a sourozenci +n** pro osobu ve fokusu. Zapnutý
    krok ukáže ✓ a klik ho vrátí; když není co přidat, je volba ztlumená („Všechny děti a sourozenci už jsou
    vidět“). Na tabletu ikona a „+n“; když se do lišty nevejde, ustoupí (nabídka osoby ji má dál). Telefon volbu
    v liště nemá;
  - nabídka osoby (na dotyku spodní panel osoby) pod řádky, které ukazují na místě rodiče, sourozence a děti: **Rozbalit
    děti a sourozence · +n** s podřádkem „děti osoby, sourozenci osoby a jejích předků“, jen když je co přidat;
    při stojícím kroku osoby **Sbalit děti a sourozence**. U osoby ve fokusu je to tentýž krok jako v liště.
- **Platí od:** aplikace 3.28.0

<!-- zdroj: app:f5d56ed3 src/bulk-family.ts collectBulkFamily (childrenOf osoba; siblingsOf osoba a předci v pohledu s rodiči v pohledu; maxGeneration), bulkParents, bulkNewIds (drawnPersonIds, kroky 1–5 pipeline), BULK_CONFIRM_ABOVE 150, BULK_TWO_GENERATIONS 2 · src/renderer.ts bulkFamilyPlan (jen family), bulkFamilyState (offer/on/none), bulkFamilyScreens (ceil šířka × zoom / plátno), showBulkFamily → showChildrenOf (jeden krok historie, zoom beze změny, kotva), undoBulkFamily, bulkStepOf (jen při stejné hloubce), forgetBulkSteps při změně hloubky, resetChildrenShown při změně fokusu, pohledu, stromu, hiddenShownCount (+1 za krok) · src/ui/bulk-family-ui.ts confirmBulkFamily (Esc, klik vedle, resize = zrušit; two jen m > 0 a m ≠ n), runBulkFamily, updateBulkFamilySwitches (title treeTip/menuOff/treeNone, aria-disabled) · src/ui/context-menu.ts bulkFamilyRows (offer: menu, +n, menuSub; on: menuOff) · src/ui/toolbar-fit.ts (tablet: přepínač ustoupí před hledáním, f5d56ed3) · index.html button.bulk-family (telefon skrytý) · strings.ts bulk.*, menu.showChildrenHere, showSiblingsHere, focusBar hideAllShown, history back · app 2eb013ba, cecea43f, 8dc34565, f5d56ed3 · dirigent:prace/1113-app-drobnosti-1112 · ZADANI_DEV_drobnosti-1112 §3 -->

<a id="A6.1.4"></a>
### A6.1.4 Fotka na kartě

Volba **Fotka na kartě** určuje velikost a tvar fotky osoby na kartě ve stromu. Výchozí **Malá** a **Kruh** nechávají
kartu jako dřív.

| | **Malá** | **Střední** | **Velká** |
|---|---|---|---|
| karta **Normální** | 188 × 64 px | 200 × 64 px | 236 × 96 px |
| fotka na kartě **Normální** | 34 px | 48 px | 80 px |
| fotka v hlavičce karty **Podrobná**, **Matriční**, **Vlastní** | 30 px | 44 px | 72 px |

- Větší karta je jen v pohledu, kde aspoň jedna zobrazená osoba fotku má. Karty bez fotky v tom pohledu jsou stejně
  široké, s malými iniciálami, a jména v řadě stojí ve stejné výšce. Pohled bez fotek má karty 188 × 64 px.
- Karta **Normální** má fotku vedle jména. **Podrobná**, **Matriční** a **Vlastní** ji mají v hlavičce vedle jména
  a let, řádky údajů pod ní v plné šířce; karta je o fotku vyšší (**Vlastní** 70 nebo 98 px a 17 px na řádek místo
  56 px).
- **Od aplikace 3.30.0:** zvolená velikost platí pro každou kartu s avatarem, s fotkou i bez ní. Iniciály karty bez fotky
  mají velikost a tvar fotky (**Normální** 48 nebo 80 px, v hlavičce karty 44 nebo 72 px) a písmo úměrné (17 a 29 px,
  v hlavičce 16 a 26 px). Pohled má větší karty, kdykoli v něm je aspoň jedna karta s avatarem (dřív jen s fotkou);
  zástupná osoba avatar nemá. Export obrázku, plakát i jeho PDF kreslí iniciály stejně. **Malá** vypadá jako dosud. Věta pod volbou:
  „Osoby bez fotky mají iniciály ve stejné velikosti. Platí pro strom, export obrázku a plakát na tomto zařízení.“
- **Tvar:** **Kruh** nebo **Zaoblený čtverec** (zaoblení 12 px u velké fotky, 5 px u malé; stejně i iniciály).
  Značky karty stojí na okraji fotky v obou tvarech.
- **Export:** export obrázku, plakát i jeho PDF po listech ([A7](A7-book-pages-and-export.md)) kreslí karty se
  zvolenou velikostí a tvarem fotky jako obrazovka: **Normální** karta má rozměr jako na obrazovce, **Podrobná**
  a **Matriční** mají fotku vlevo v hlavičce. Skrytá fotka žijící osoby nechá na kartě iniciály. Výstup, ve kterém
  nikdo fotku nemá, a výchozí **Malá** s **Kruh** vypadají jako dosud. Věta pod volbou: „Platí pro strom, export
  obrázku a plakát na tomto zařízení.“
- **Hranice:** karta **Kompaktní** fotku nemá: řádek zůstane, volby jsou vypnuté a pod nimi stojí „Kompaktní karta
  fotku nemá.“; zvolená velikost se drží. Volba patří zařízení, se stromem se neukládá. Náhled v nastavení ukazuje
  rozměr karty („karta 236 × 96 px“).
- **Ovládání:** **Nastavení** → **Karta osoby** → **Fotka na kartě** (mezi **Detail karet** a náhledem):
  **Velikost** **Malá** · **Střední** · **Velká**; **Tvar** **Kruh** · **Zaoblený čtverec**.
- **Platí od:** aplikace 3.29.0; 3.30.0: iniciály ve velikosti fotky; 3.37.0: **Fotka** a **Umístění**
- **Od aplikace 3.37.0:** dvě další volby; výchozí **S fotkou** a **Vedle jména** nechávají kartu jako dřív:
  - **Fotka**: **S fotkou** · **Bez fotky**. **Bez fotky** vezme fotku i iniciály z karty **Normální**, **Podrobná**,
    **Matriční** a **Vlastní**; karta je jako bez avataru a značky stojí jako tečka v rohu karty, jako u karty
    **Kompaktní**. Velikost, tvar a umístění jsou vypnuté, ale drží se. Věta pod volbou: „Karty bez fotky i iniciál.
    Platí pro strom, jeho tisk, export obrázku a plakát na tomto zařízení.“ Editor výřezu portrétu pak říká „Karty ve
    stromu fotku nezobrazují (Nastavení → Karta osoby).“;
  - **Umístění**: **Vedle jména** · **Nad jménem**. **Nad jménem** dá fotku doprostřed nad jméno: karta **Normální**
    je užší, 150 px, a vysoká 106, 120 nebo 152 px podle velikosti fotky (jméno na víc než dva řádky kartu
    prodlouží); **Podrobná**, **Matriční** a **Vlastní** mají v hlavičce fotku, pod ní jméno;
  - obě volby platí i v tisku stromu, exportu obrázku, plakátu a v uloženém HTML stromu
    ([A7.7](A7-book-pages-and-export.md#A7.7)); uložený strom je bere, jen dokud si čtenář nezvolí vlastní. Uložená
    volba ze starší verze se čte jako **S fotkou** a **Vedle jména**.

<!-- zdroj: app:28480ea1 src/types.ts NORMAL_PHOTO_BOX (188×64/34, 200×64/48, 236×96/80), src/settings.ts (zařízení, výchozí small + circle), src/ui/card-fields-ui.ts, src/renderer.ts · b71d561a src/card-width.ts cardAvatarSize (30/44/72), výška Vlastní 70/98 + 17 na řádek · strings.ts cardDensity.photoTitle, photoSize, photoSmall, photoMedium, photoLarge, photoShape, photoCircle, photoRounded, photoCompact, size · CHANGELOG.cs.md 3.29.0 „Fotka na kartě“ · dirigent:test/vysledek-1115-app-096-fotka.md · spec 096 P1 · export: app:64ae50ca src/export-image.ts, src/renderer.ts (poster, PDF po listech; výchozí small + circle bajt po bajtu jako dřív), strings.ts cardDensity.photoScope · spec 096 P2 · 3.30.0: app:0bed2a88 src/types.ts NORMAL_PHOTO_BOX (avatar = fotka i iniciály), src/renderer.ts viewHasAvatar (dřív viewHasPhoto), src/card-width.ts normalCardTextWidth (126 px u každého avataru), avatarInitialsSize (avatar × 0,36: 17/29, 16/26), src/export-image.ts getPosterCardPhoto (každá karta s avatarem), strings.ts cardDensity.photoScope · e2e/card-photo.spec.ts, poster-card-photo.spec.ts · CHANGELOG.cs.md 3.30.0 „Fotka na kartě“ · spec 103 K2.1–K2.3 · dirigent:test/vysledek-1116-app-103-tabulka.md -->
<!-- zdroj 3.37.0: app:9e6b9e74 src/layout-config.ts NORMAL_PHOTO_ABOVE_BOX (150 × 106/120/152), NORMAL_PHOTO_ABOVE_PAD · src/settings.ts (show, place; starší volba = s fotkou, vedle jména) · src/ui/card-fields-ui.ts · src/export-image.ts · src/ui/portrait-editor.ts:174 notOnCard · strings.ts cardDensity.photoShow, photoOn, photoOff, photoPlace, photoBeside, photoAbove, photoNone, portrait notOnCard · CHANGELOG.cs.md 3.37.0 „Rodiče na místě a fotka na kartě“ · dirigent:spec/176 K2.1–K2.3 -->

<a id="A6.1.5"></a>
### A6.1.5 Značení linií

Značení linií označí karty ve stromu podle toho, do které linie osoba patří vůči ústřední osobě (v nastavení
„zaměřená osoba“): **otcovská**, **mateřská**, **potomci**. Výchozí je **Oblouček** na levé hraně karty.

| Volba | Jak značka vypadá | Druhý znak kromě barvy |
|---|---|---|
| **Oblouček** (výchozí) | pruh po levé hraně karty | žádný |
| **Štítek s písmenem** | štítek přes levou hranu karty | písmeno: O otcovská, M mateřská, P potomci |
| **Proužek** | svislý proužek u levé hrany | otcovská plný, mateřská čárkovaný, potomci tečkovaný |
| **Roh** | trojúhelník v levém horním rohu | otcovská plný, mateřská šrafovaný, potomci obrysový |
| **Bez tvaru** | bez značky; se zapnutým podbarvením značí linii jen podklad karty | – |

- **Barvy:** otcovská modrá, mateřská růžová, potomci okrová. Jedna pevná paleta, bez volby. Barvy se liší i světlostí
  (otcovská tmavá, potomci střední, mateřská světlá), takže se rozliší i při slabším barvocitu a v šedi. Tmavý vzhled
  má vlastní odstíny; jeho podbarvení mají světlost karty a liší se odstínem, takže se tři linie a podbarvená karta
  od nepodbarvené rozliší i bez tvaru. Text karty má na každém podbarvení kontrast aspoň 4,5:1.
- **Podbarvit karty barvou linie** (výchozí vypnuto) jemně podbarví kartu barvou linie. Je to samostatný přepínač,
  platí s každým tvarem i s **Bez tvaru**:
  - tvar s podbarvením: značka i podklad;
  - **Bez tvaru** s podbarvením: kartu značí jen podklad;
  - **Bez tvaru** bez podbarvení: karty linii neznačí vůbec.
- **Kdo značku má:**
  - otcovská a mateřská linie: rodič, všichni jeho předci a sourozenci každého z nich (tety, strýcové, prastrýcové…);
  - potomci: všichni potomci ústřední osoby;
  - bez značky jsou ústřední osoba, partneři (i partneři potomků a nevlastní rodiče), sourozenci ústřední osoby,
    bratranci a sestřenice a zástupné osoby (prázdné místo pro neznámého rodiče).
- **Osoba v obou liniích** (například předek ze sňatku příbuzných) má obě značky: **Oblouček**, **Proužek** a **Roh**
  rozdělené na otcovskou a mateřskou půlku, **Štítek s písmenem** dva štítky nad sebou. Do 3.29.0 dostala jen
  otcovskou.
- **Rodiče stejného pohlaví** (oba rodiče ústřední osoby známí, oba muži nebo obě ženy): linie se jmenují
  **Linie 1. rodiče** a **Linie 2. rodiče**, štítek nese 1 a 2, barvy zůstávají.
- **Legenda stromu** (pohledy Rodina a Potomci, nastavení **Legenda stromu**): prstence pohlaví, vzorek každé linie ve
  zvoleném tvaru s názvem a řádek „Bez značky: zaměřená osoba, partneři, sourozenci, bratranci“. Při **Bez tvaru**
  s podbarvením jsou vzorky čtverečky podbarvení orámované barvou linie (stejně v Nastavení), bez podbarvení část
  o liniích chybí. Sbalení legendy: [A9.6](A9-using-the-app.md#A9.6).
- **Čtečka obrazovky** čte u karty linii slovy („otcovská linie“, „otcovská i mateřská linie“, „potomek“,
  „linie 1. rodiče“).
- **Stejné značení jinde:** Časová osa má znak linie před jménem ([A6.3](#A6.3)), Tabulka sloupec **Linie**
  ([A6.7.2](#A6.7.2)); Vějíř v barvách **Linie** ([A6.4](#A6.4)) a cesta předků na Mapě ([A6.5.5](#A6.5.5)) mají
  stejné odstíny. Při **Bez tvaru** Časová osa ani Tabulka znak nemají.
- **Export a tisk:** export obrázku a plakát kreslí zvolený tvar i podbarvení, vždy ve světlých barvách. V tisku
  z prohlížeče mají všechny karty stejný šedý rámeček; pohlaví ukazuje prstenec u fotky nebo iniciál, linii značka.
  Značka se tiskne i bez tisku pozadí, podbarvení se netiskne (**Bez tvaru** s podbarvením tisk neoznačí).
- **Hranice:** značka je jen vrstva na okraji karty, rozměr ani obsah karty nemění. Linie se počítá znovu při každé
  změně ústřední osoby. Volba patří zařízení, se stromem se neukládá.
- **Ovládání:** **Nastavení** → **Zobrazení stromu** → **Značení linií**: **Oblouček** · **Štítek s písmenem** ·
  **Proužek** · **Roh** · **Bez tvaru**; pod tím **Podbarvit karty barvou linie**. Každá volba má náhled karty.
- **Platí od:** barvy větví aplikace 1.8.0 (oranžová, modrá a zelená); 3.30.0: **Značení linií** místo přepínače
  **Barvy větví**, nové barvy, tvary, podbarvení, obě značky, linie 1. a 2. rodiče. Zapnuté **Barvy větví** se
  převezmou jako **Oblouček**, vypnuté jako **Bez tvaru** bez podbarvení.

<!-- zdroj: app:0e403ec6 src/branch-colors.ts classifyBranches (collectAncestorSide: předci + sourozenci každého předka; collectDescendants přes childIds; obě strany se sčítají R4; descendant jen mimo strany; focus smazán; numbered = oba rodiče známí a stejného pohlaví R5), src/settings.ts getBranchMarker (výchozí arc; branchColors false → off), isBranchTintOn (jen se značkou), isBranchTintChosen, save (migrace při prvním zápisu), src/renderer.ts renderCards (!isPlaceholder, viewMode ≠ timeline), src/branch-marker-attrs.ts (čtečka ariaPaternal/ariaBoth/ariaSlot1), index.html tokeny --branch-paternal #234e8c / --branch-maternal #d0679a / --branch-descendant #8a6400, tmavé #9cc2f2 / #f6a9cb / #e3b552, --branch-*-tint, CSS tvarů (arc, tag, stripe, corner; R4 .branch-paternal.branch-maternal) · app:c8afe382 index.html #branch-marker-setting (skupina settings.groupTree), #branch-tint-toggle, src/ui/branch-marker-ui.ts syncBranchLegend, src/ui/misc.ts (legenda jen family/descendants, isBranchLegendEnabled) · app:b94f3816 src/branch-marker-svg.ts, src/ui/export-image-ui.ts treeCardDrawing (branchMarker, branchTint, numbered; světlé hex), index.html @media print (R6: border 2px #999, white background, tiskové --branch-*, print-color-adjust) · strings.ts branchColors.* (settingLabel, markerArc…markerOff, defaultTag, tintLabel, legendPaternal…legendSlot2, legendNone, letterPaternal O, letterMaternal M, letterDescendant P) · barvy větví: app:6f86ad39 (v1.8.0) · CHANGELOG.cs.md 3.30.0 „Značení linií“ · dirigent:spec/112-znaceni-linii K1–K4, app:docs/ZADANI_DEV_linie-na-kartach.md R1–R6 · prace/1119-app-112-linie · Bez tvaru: app:999c373f src/types.ts BRANCH_MARKERS (none), src/settings.ts getBranchMarker (uložené off → none; branchColors false → none), isBranchTintOn (samostatně), isBranchMarkingOn, src/ui/branch-marker-ui.ts syncBranchLegend (none jen s podbarvením), src/branch-marker-attrs.ts, src/export-image.ts buildTreeSvg (none + tint = výplň karty), strings.ts branchColors.markerNone, tintHint · app:34aca82c index.html tmavé --branch-*-tint #172a41 / #3b1e2c / #372600 (světlost karty), světlé --text-faint #6a6254, .branch-swatch[data-shape="none"] rámeček var(--sw), src/__tests__/branch-tint-contrast.test.ts (4,5:1) · test/vysledek-1119-app-112-podbarveni -->

<a id="A6.1.6"></a>
### A6.1.6 Zpět na výchozí osobu: ⌂

Tlačítko ⌂ na začátku **Zaměřeno na** zaměří výchozí osobu stromu ([A6.1.1](#A6.1.1)), ať je střed kdekoli. Udělá
totéž co **Zaměřit** u karty: nový krok historie a oznámení „Zaměřeno na {jméno}“ s tlačítkem **Zpět** se šipkou zpět;
**Zpět**, tlačítko se šipkou zpět vlevo dole nebo Alt+← vrátí předchozí střed.

| Nastavení stromu (**Výchozí osoba a pohled**) | Koho ⌂ zaměří |
|---|---|
| **Konkrétní osoba:** | tu osobu; když už ve stromu není, první osobu stromu |
| **Naposledy zobrazená** | osobu, na kterou se strom zaměřil při otevření (nebo při přepnutí na tento strom) |
| bez nastavení | první osobu stromu |

- **Kde ⌂ je:**
  - Rodina: v **Zaměřeno na** na počítači, v liště na tabletu a na telefonu na šířku, v panelu osoby na telefonu;
  - Potomci: na začátku odznaku pohledu;
  - Vějíř: vlevo nahoře; u zafixovaného středu ([S4.1.3](S4-research-from-the-app.md#S4.1.3)) před **Střed: {jméno} ·
    Uvolnit** a zafixování nejdřív uvolní.
- **Výchozí osoba už je středem:** ⌂ zůstane na místě, vyplněný a ztlumený, s bublinou „Výchozí osoba je zaměřená:
  {jméno}“. Klik ani klávesa nic neudělají.
- **Bublina:** „Zaměřit výchozí osobu: {jméno}“, u první osoby stromu s dovětkem „– první osoba stromu“, u
  **Naposledy zobrazená** „– zaměřená při otevření“, a „(H)“.
- **Klávesy:** H (mimo textové pole a otevřenou nabídku); navíc ⌘1 na Macu a Ctrl+1 ve Windows a Linuxu, když je
  prohlížeč aplikaci předá. V kartě prohlížeče je prohlížeč obvykle použije sám pro přepnutí na první kartu.
  Přehled kláves: [A9.8](A9-using-the-app.md#A9.8).
- **Při sledování výzkumu** se ⌂ i H chovají jako jiný výběr osoby: sledování agenta v hlavním okně přeruší
  (**Zpět k agentovi**, [S4.1.1](S4-research-from-the-app.md#S4.1.1)). Když je výchozí osoba už středem, nepřeruší.
- **Hranice:** prázdný strom ⌂ nemá. Mapa, Časová osa, Tabulka a další okna ([A6.8](#A6.8)) ⌂ nemají a H v nich nic
  nedělá.
- **Ovládání:** ⌂ u **Zaměřeno na** (Potomci: v odznaku, Vějíř: vlevo nahoře); klávesa H.
- **Platí od:** aplikace 3.30.0

<!-- zdroj šipky: app:b6aa60d5 index.html #focus-back-btn, #focus-forward-btn (SVG src/icons.ts back / forward místo znaků ↩ ↪), src/focus-toast.ts showFocusToast (iconSvg back + focusToastBack), strings.ts focus.focusToastBack Zpět / Back / Zurück / Wróć (bez ↩), focus.back, focus.forward · src/__tests__/no-emoji-glyphs.test.ts · dirigent:prace/1129-app-drobnosti-po-prod -->

<!-- zdroj: app:e52adde6 src/default-person.ts defaultTarget (specific, first, opened, fallbackFirst; prázdný strom null), startupPerson · src/ui/default-focus.ts FALLBACK_TO_FIRST = true, rememberOpenedFocus, isAtDefault (Vějíř: liveFollowPinned ?? focus), isDefaultFocusContext (hlavní okno, HOME_VIEWS family/descendants/fan), focusDefaultPerson (unpinFanCenter, TreeRenderer.focusFromTab → showFocusToast) · app:b6df0770 §3 telefon (panel osoby), §6 defaultFocusKey (H/h bez Ctrl/⌘/Alt mimo pole; ⌘1 / Ctrl+1 podle code Digit1 i z pole), src/ui/misc.ts defaultFocusKeyHeld, §7 Potomci (#descendants-badge), Vějíř (pilulka vlevo nahoře, pin), §9 pauza sledování · strings.ts focus.focusedOn, focusHome, focusHomeFirst, focusHomeOpened, focusHomeAt, focusToast, focusToastBack · CHANGELOG.cs.md 3.30.0 „Zpět na výchozí osobu“ · dirigent:spec/111 K1.1–K1.6 · app:docs/ZADANI_DEV_vychozi-osoba.md §1–§9 · ⌘1 / Ctrl+1 v kartě prohlížeče neměřeno (spec 111 Otevřené) -->

<a id="A6.1.7"></a>
### A6.1.7 Pořadí sňatků

Sňatky osoby jdou seřadit ručně, když chybějí jejich data nebo je pořadí známé z pramene („podruhé ženatý“).
Ruční pořadí patří osobě: partner může mít týž sňatek ve svém pořadí jinde. Bez ručního pořadí platí pořadí podle
dat ([A6.4](#A6.4), **Od aplikace 3.27.0**).

- **Kde platí:** jedno pořadí všude: čísla sňatků na kartách („1. ∞ 1866“, v Husté „∞ 1“, [A6.1.2](#A6.1.2)),
  partneři vedle osoby ve stromu a na plakátu, bublina karty, Tabulka ([A6.7.1](#A6.7.1)), vějíř v tvaru
  **Oboustranný** ([A6.4](#A6.4)), stránka osoby a vyprávění, rodinné stránky, kniha, dárek a export části stromu,
  soubor GEDCOM ([A2.7](A2-loading-a-family-tree.md#A2.7)) a návrh příjmení po sňatku
  ([A4.6.1](A4-surnames-and-families.md#A4.6.1)). Kniha a rodinné stránky do aplikace 3.32.0 řadily sňatky jen
  podle roku sňatku.
- **Zástupná rodina „?“** jde vždy na konec, bez čísla a bez šipek; do pořadí se nepočítá.
- **Nový sňatek** osoby s ručním pořadím přijde na konec; editor řekne „Přidáno na konec ručního pořadí.“.
- **Podle dat** vrátí pořadí podle dat. Ruční pořadí zůstane jen pro rozhodnutí mezi sňatky se stejným klíčem data.
- **Pořadí proti datům:** ruční pořadí, ve kterém stojí dřívější sňatek až za pozdějším, dostane tichou poznámku
  „Pořadí neodpovídá datům sňatků.“ a tečku u obou sňatků. Datum se bere jako u pořadí podle dat: sňatek, jinak
  dřívější z konce svazku a narození prvního dítěte. Sňatek bez těchto dat se s ničím nepere. Počítají se i data
  napsaná v editoru, dokud nejsou uložená. Na stránce osoby stojí „Sňatky seřazené ručně · Pořadí neodpovídá datům
  sňatků.“ a **Zkontrolovat strom…** takové pořadí uvede jako upozornění ([A5](A5-tree-check.md)).
- **Sloučení osob:** ponechaná osoba si nechá svoje pořadí; sňatky odebrané osoby přijdou za ně a její ruční pořadí
  se nepřebírá. Když osobě zbude nejvýš jeden sňatek (odebraný svazek, sloučení, oprava), značka ručního pořadí
  zmizí.
- **Hranice:**
  - ↑ ↓ a **Pořadí sňatků…** jsou jen u osoby se dvěma a více sňatky, jen když strom ani osoba nejsou zamčené
    a strom není jen ke čtení;
  - **Pořadí sňatků…** je jen v okně aplikace, nikdy v uložené stránce ani v tisku; stejně tichá poznámka stránky
    osoby;
  - starší aplikace ruční pořadí nezná: ukáže sňatky podle dat.
- **Ovládání:**
  - **Spravovat vztahy** → **Vztahy: {jméno}**, oddíl **Partneři**: sňatky s čísly („1.“, „2.“ …), ↑ ↓ u každého,
    stav **Pořadí: podle dat** / **Pořadí: seřazeno ručně** a **Podle dat**. **Uložit** zapíše pořadí s ostatními
    úpravami jedním krokem, **Zrušit** ho zahodí;
  - stránka osoby, oddíl **Rodina** → **Pořadí sňatků…**: dialog **Pořadí sňatků: {jméno}** s řádky (číslo, ⚭ rok
    nebo ?, partner s roky života), ↑ ↓, stavem, **Podle dat**, poznámkou a **Zrušit** / **Uložit**; Esc a ×
    zruší. Na telefonu je to list zespodu s řádky 44 px;
  - každá změna pořadí je jeden krok **Zpět** („Pořadí sňatků: {jméno}“) a řádek v historii změn.
- **Data:** značka ručního pořadí je v datech osoby (verze dat 28); záloha JSON ji nese.
- **Výzkum:** pořadí jde do výzkumu při synchronizaci ([S2.3.3](S2-edits-from-the-app.md#S2.3.3)).
- **Platí od:** aplikace 3.33.0, výzkum 1.38.0
- **Od aplikace 3.36.0:** pořadí platí i tam, kde chybělo:
  - řádek sňatku na kartě jmenuje svazek označený jako hlavní, jinak první sňatek pořadí (sňatek „kolem 1840“ jde
    před sňatek v roce 1845);
  - kniha, rodokmen rodu a rodinné stránky mají rodiny rodu, výběru i člena v pořadí sňatků; oddíl **Rodina** na
    stránce osoby má partnery v pořadí sňatků; chráněný výstup bere pořadí ze stromu před ochranou, jako plakát;
  - export CSV, náhled dárku, čtecí detail osoby ([A9.9.1](A9-using-the-app.md#A9.9.1)) a panel vztahů mají
    partnery v pořadí sňatků; navržený partner dárku ([A7.9](A7-book-pages-and-export.md#A7.9)) a jména partnerů,
    která ve výběru osoby rozliší stejná jména, začínají posledním sňatkem;
  - děti a sourozenci jdou podle celého data narození (rok, měsíc a den, kde jsou známé; „kolem 1840“ před 1845;
    bez data narození na konci).

<!-- zdroj 3.36.0: app:6e910fd8 src/card-fields.ts cardMarriage (isPrimary, jinak unionsInOrder[0]) · app:f08db634 src/lineage.ts (unionsInOrder, sortByBirth přes inBirthOrder), src/book-blocks.ts, src/family-pages-html.ts, src/person-page.ts (partnersInMarriageOrder) · app:57e4ae9d src/csv-export.ts, src/gift-guide.ts (marriagesLatestFirst), src/gift-preview-model.ts, src/picker-distinguish.ts (marriagesLatestFirst), src/ui/person-read-ui.ts, src/ui/relationships-panel.ts · app:1de1446d src/csv-export.ts (pořadí nechráněného stromu) · dirigent:spec/166 C12–C17, N2–N6 -->
<!-- zdroj: app:35ac39dd src/marriage-order.ts marriageOrder (manual: pořadí partnerships, jinak compareMarriages; standIns omit|last), marriagesInOrder, marriageOrderIndex, inMarriageOrder, marriagesLatestFirst, marriageOrderClash (jen ruční, klíč A > klíč B, bez data nikdy), marriageClashDetail, tidyMarriageOrderMark · src/data.ts setMarriageOrder, clearMarriageOrder (Zpět undo.marriageOrder, auditLog.updatedPerson 'Pořadí sňatků'; false jen ke čtení / zamčená osoba; Podle dat ponechá partnerships) · merge: ponechaná osoba drží pořadí, odebrané za ní, manual nepřebírá · extractSubtree (dárek, export části) · src/ui/relationships-panel.ts, src/ui/marriage-order-ui.ts (unionOrdinal, ↑ ↓ jen bez zámku a jen ke čtení, stateAuto/stateManual, byDates, clash s neuloženými daty, added, position) · src/person-page.ts personPage.marriageOrderLink (links==='app', editovatelná osoba, 2+ svazky), dialog dialogTitle (telefon list 44 px, 560 px), clashPage jen v okně · src/book-blocks.ts, src/family-pages-html.ts marriageOrder (do 3.32.0 podle roku), src/fan-chart.ts familiesOf · src/types.ts Person.marriageOrderManual, migrateData v28 · strings.ts marriageOrder.*, undo.marriageOrder · CHANGELOG.cs.md 3.33.0 „Pořadí sňatků“ · dirigent:spec/152 -->

<a id="A6.1.8"></a>
### A6.1.8 Rodiče na místě, když jsou předci příbuzní přes víc větví

Když k ústřední osobě vedou syn i dcera týchž předků (předci jsou příbuzní přes víc větví), pohled Rodina kreslí
druhou větev jako potomky. Osoba přiženěná do této větve pak stála bez rodičů, i když do pohledu patří; ukázalo je
jen zaměření na ni. Od aplikace 3.37.0 je ukáže záložka „▸ rodiče“ přímo na místě.

- Karta takové osoby má záložku „▸ rodiče“ jako předek na okraji hloubky **Předci** ([A6.1.3](#A6.1.3)). Klik ukáže
  nad kartou její rodiče s jejich rodinou a předky; druhý klik je zase skryje.
- Bublina záložky jmenuje rodiče, říká proč chybí („Tady nenakreslení: rodiny jsou spřízněné přes víc větví.“)
  a nabízí jako druhou možnost **Zaměřit na …** („Nový střed stromu se všemi větvemi.“).
- **Hranice:** ústřední osoba, hloubka a ostatní karty zůstávají; data ani uložené pohledy se nemění. Ukázaní rodiče
  platí jako ostatní rodiny ukázané na místě: zruší je nová ústřední osoba, jiný pohled nebo strom.
- **Ovládání:** aplikace, pohled Rodina: záložka „▸ rodiče“ na kartě osoby; v bublině **Zaměřit na …**.
- **Platí od:** aplikace 3.37.0

<!-- zdroj: app:4d52c0eb src/layout/pipeline/4-measure.ts parentsWithoutBlock, src/layout/pipeline/index.ts extraDepthFor, types.ts LayoutResult.parentsNotBuilt · src/renderer.ts depthEdge (ancestorDepthEdge + parentsNotBuilt), parentsTab bublina (parentsOtherLine, nestedFocusHtml) · strings.ts focus.parentsOtherLine, nestedFocusRow, nestedFocusHint · e2e/parents-tab.spec.ts · test/implex-inlaws.json · CHANGELOG.cs.md 3.37.0 „Rodiče na místě a fotka na kartě“ · dirigent:spec/176 K1.1–K1.3, tiket K068 (a) -->

<a id="A6.1.9"></a>
### A6.1.9 Velký strom

Strom s tisíci karet jde posouvat a přibližovat stejně jako malý, i na telefonu. Aplikace ho kvůli tomu kreslí úsporněji.

| Karet v pohledu | Co je jinak |
|---|---|
| méně než 1 000 | nic |
| od 1 000 | na stránce jsou jen karty a čáry na obrazovce a kolem ní, ostatní se dokreslují při posunu; z dálky se celý strom ukáže jako jeden obrázek |
| nad 3 000 | navíc stojí rodiny blíž k sobě a děti blízko rodičů; přibudou štítky dětí a záložky místo dlouhých čar |

- **Pohled z dálky:** karty mají stejné barvy, značky a zvýraznění jako zblízka. Místo textu mají čárky jen tam, kde by se
  už přečíst nedal. Klik nebo klepnutí osobu otevře.
- **Štítek dětí:** když na obrazovce není žádné dítě páru, stojí pod párem, kolik dětí je na které straně („◂ 3 děti“).
  Klik nebo Enter vede k nejbližšímu. Z velké dálky se štítek neukazuje.
- **Záložky místo dlouhé čáry:** čáru k příbuznému, který stojí mnoho obrazovek daleko, nahradí záložka u obou karet.
  Bublina řekne „Rodiče stojí jinde ve stromu“ nebo „Děti stojí jinde ve stromu“ a klik vede ke druhé kartě.
- **Ovládání:** nic: platí samo podle počtu karet v pohledu.
- **Platí od:** aplikace 3.44.0

<!-- zdroj: app:bf6263ff7 CARDS_FROM_LAYOUT 1000 · 5688a7255 LARGE_TREE_CARDS 3000, 0207e0ed4 štítek dětí · 53adeb500, ccf308578 obrázek z dálky · strings.ts linkParentsTooltip, linkChildrenTooltip · CHANGELOG.cs.md 3.44.0 „Stromy s desítkami tisíc osob“ -->

<a id="A6.2"></a>
## A6.2 Pohled Potomci

Pohled Potomci ukazuje jen ústřední osobu a její potomky do hloubky Potomci: bez předků, tet, strýců
a bratranců.

- **Jen pokrevní** (výchozí): pokrevní potomci ústřední osoby.
- **Úplné rodiny**: navíc další svazky partnerů a jejich nevlastní děti, znevýrazněně.
- **Ovládání:** přepínač v liště pohledu; výchozí volbu drží nastavení **Pohled Potomci**.
- **Platí od:** pohled aplikace 1.4.0; Úplné rodiny aplikace 1.9.2

<!-- zdroj: app:src/layout/pipeline/index.ts includeAuntsUncles: !descendantsOnly, expandLineageOnly: descendantsOnly && !isDescendantsFullFamilies() · strings.ts viewModeSwitch.bloodOnly, viewModeSwitch.fullFamilies, viewModeSwitch.settingLabel · settings descendantsFullFamilies (výchozí false) -->

<a id="A6.3"></a>
## A6.3 Časová osa

Časová osa ukazuje osoby pohledu jako pruhy života na ose let.

- Řádek dostane jen osoba s rokem narození. Ostatní pohled spočítá a napíše „N osoby bez roku narození nejsou
  zobrazeny“. Zástupné osoby (prázdné místo pro neznámého rodiče) se vynechávají.
- Pořadí řádků: rok narození, pak jméno bez titulů.
- Pruh žijící osoby sahá do dneška. Zemřelá osoba bez data úmrtí má pruh do poslední známé události a otevřený
  konec.
- Rok sňatku se bere z data začátku svazku. Osa je zaokrouhlená na desetiletí.
- Pod osou let běží řádek dějin ([A6.3.1](#A6.3.1)). Bez výzkumu nebo bez událostí dějin řádek není.
- Společná událost dvou a více řádků ([A10.2](A10-shared-events.md#A10.2)) je jedna značka přes řádky jejích osob
  s popiskem; jména osob řekne najetí na popisek. Když je nad prvním řádkem řádek dějin, popisek značky z prvního
  řádku nestojí v něm, ale níž vedle značky.
- **Platí od:** časová osa aplikace 1.5.0; řádek dějin aplikace 3.19.0, přes celou osu aplikace 3.31.0; značka
  společné události aplikace 3.28.0
- **Od aplikace 3.31.0:** lišta osy má přepínač rozsahu **Tento pohled** · **Výběr** · **Celý strom**. S **Výběr** jsou
  na ose jen osoby výběru okna ([A6.6](#A6.6)), s ostatními rozsahy osa výběr zvýrazní („{n} osob · výběr
  zvýrazněn“).
- **Od aplikace 3.35.0:** klik na čáru, jméno nebo tečku otevře detail osoby na ose; osu jde přibližovat a ukazuje
  čáru času ([A6.3.4](#A6.3.4)).
- **Od aplikace 3.36.0:** detail osoby má oddíl **Rodina** s kruhy příbuznosti ([A6.3.5](#A6.3.5)). Rodina osoby
  na ose má osobu nahoře a u příbuzných společný čas; osoby rodiny bez roku narození mají řádky na konci
  ([A6.3.6](#A6.3.6)). Řádky chronologie o jiných osobách říkají jejich vztah k osobě ([A6.3.7](#A6.3.7)).
- **Od aplikace 3.36.0:** žijící osobu (pruh do dneška) určuje stejné pravidlo jako ve výstupech
  ([S11.1](S11-protecting-living-people.md#S11.1)); stejné pravidlo dává značku † na kartách ([A6.1](#A6.1)).
  Oddíl **Dějiny za života** v detailu osoby má jen dějiny osoby ([A6.3.4](#A6.3.4), [A6.3.8](#A6.3.8)).
- **Od aplikace 3.37.0:** sloupec jmen je tak široký, jak jména potřebují; dlouhé jméno se nejdřív zkrátí (tituly,
  křestní jména), pak jde na dva řádky a příjmení se neusekne. Na dotykové obrazovce ukáže podržený prst celé jméno.
  Plakát a tisk mají sloupec podle jmen také ([A6.3.9](#A6.3.9)).
- **Od aplikace 3.30.0:** se zapnutým **Značením linií** ([A6.1.5](#A6.1.5)) stojí před jménem osoby znak linie ve
  zvoleném tvaru (osoba v obou liniích dva znaky, u rodičů stejného pohlaví 1 a 2); najetí na znak řekne linii
  slovy. Pruh života má dál barvu pohlaví a nepodbarvuje se. Plakát časové osy kreslí znak stejně.
  Při **Bez tvaru** znak není.

<!-- zdroj: app:src/timeline.ts computeTimelineModel, :59 TimelineHistory · strings.ts timeline.omitted · CHANGELOG.cs.md 3.19.0 -->
<!-- zdroj 3.36.0: app:0231a5b6 src/privacy.ts livingPersonIds (110 let, meze narození stromu), presumedDeceasedSet · app:b7150631 src/history.ts computeTimelineDetailHistory · dirigent:spec/166 C10, K2.8 -->
<!-- zdroj: app:src/ui/timeline-scope-ui.ts (lišta Rozsah, scopeSegHtml, timelineHighlightIds: zvýraznění při Tento pohled a Celý strom, renderTimelineNote rowsHighlighted) · strings.ts scope.*, timeline.rowsHighlighted · CHANGELOG.cs.md 3.31.0 „Výběr osob v pohledech“ · 3.36.0: src/ui/timeline-detail-ui.ts timelineFamilyShared (řádky bez roku narození na konci) · dirigent:spec/164 O3 -->
<!-- zdroj: app:cecd72a4 src/renderer.ts timelineBranchSigns (znak legendy před jménem, title linie slovy, dvě značky R4, číslice R5; plakát SVG) · CHANGELOG.cs.md 3.30.0 „Značení linií“ · dirigent:spec/112-znaceni-linii -->
<!-- zdroj: app:55ac8a08 src/timeline-chart.ts sharedMarkSvg (jedna značka přes řádky, popisek jednou, jména v title) · app:f8531340 placeSharedLabels · app:cc6f3104 placeSharedLabels topTaken (s řádkem dějin popisek značky z prvního řádku níž, ne v řádku dějin) · dirigent:spec/085 §2e -->

<a id="A6.3.1"></a>
### A6.3.1 Řádek dějin přes celou osu

Řádek dějin ukazuje dějiny celé doby a všech osob na ose: každou událost země nebo kraje, kde v jejím roce žila
aspoň jedna osoba s řádkem.

- **Které události:** události rozsahu země nebo kraj (**Dějiny regionu**). Událost se bere, když osoba v roce
  události žila v místě, ke kterému výzkum událost přiřadil. U období stačí jeden jeho rok a jen v letech života
  osoby. Kde osoba v kterém roce žila, se určuje stejně jako u dějin na kartě osoby ([A6.3.8](#A6.3.8)); místa
  rodičů řádek nebere.
- Každá událost je v řádku jednou, i když se týká víc osob. Osoba bez řádku (bez roku narození, zástupná) se
  nepočítá.
- **Skrytí:** událost skrytá v celém stromu nebo pro celý kraj není nikde. Událost skrytá u jednoho místa se ukáže přes jiné
  místo osoby, které ji neskrývá.
- **Podoba:** podklad řádku jde přes celou osu. Život ústřední osoby je tenká čára dole v řádku. Období mají proužky
  ve dvou stopách.
- **Shluky:** události blízko sebe tvoří shluk (na počítači do 16 px, na telefonu do 22 px). Shluk má symbol druhu, který
  v něm je nejčastěji (při shodě ten dřív), v barvě původu. Víc událostí ukáže odznak s počtem. Dva shluky, jejichž
  značky by se dotkly, se spojí.
- **Země nebo kraj** se v popisku a v detailu jmenuje, jen když jsou události řádku aspoň ze dvou zemí nebo krajů.
- **Detail shluku:** najetí ukáže řádek na událost (rok, druh, země nebo kraj, text).
  - Počítač: klik otevře okno u shluku. V něm každá událost s roky, symbolem, textem, „druh · země nebo kraj“ a
    „Týká se:“ s nejvýš dvěma jmény a „a N další“; ústřední osoba je první. Jméno otevře kartu osoby na řádku
    události. Esc, klik vedle nebo posun okno zavře.
  - Telefon a dotyková obrazovka: spodní list „Dějiny 1880–1891“ s událostmi a pod **Otevřít v kartě osoby** řádek
    pro každou osobu, které se shluk týká (nejvýš čtyři a „a N další ›“). Osoba otevře kartu na první události
    shluku, která se jí týká.
- **Kdy řádek je:** strom má výzkum s dějinami, v Nastavení je zapnuté **Dějiny v časové ose života** a v časové
  ose karty osoby čip **Dějiny**. Původ vypnutý v Nastavení (**Dějiny regionu**, **Dějiny místa**, **Z pramenů
  výzkumu**) se nekreslí.
- **Hranice:** řádek dějin je jen na obrazovce. Tisk a plakát časové osy ho nekreslí.
- **Ovládání:** aplikace: pohled **Časová osa**, řádek **Dějiny ▾** ([A6.3.2](#A6.3.2))
- **Platí od:** aplikace 3.31.0 (do té doby řádek dějin jen ústřední osoby)

<!-- zdroj: app:e843ab70 src/history.ts computeTimelineHistory (místa života personResidence, livedYear v letech života, období jeden rok, jednou na osobu, skrytí treeHidden/regionHidden/hidingFor, scope region → řádek, place/local → čáry; kinds z Nastavení) · src/timeline.ts timelineHistoryRow (jen řádky, které se kreslí; region jen při ≥ 2), timelineClusterKind, timelinePeriodTracks · app:a7391d4f src/timeline-chart.ts historyRowSvg (podklad přes celou osu, tl-hist-life, jen obrazovka) · app:79312e31 clusterTimelineHistory clearance, historyClusterClearance · app:1d2f8b55 src/ui/timeline-history-ui.ts showTimelineHistoryPopover, timelineConcernPersons (max 2, ústřední první), showTimelineHistorySheet, timelineClusterPersons (4 a „a N další ›“) · src/ui/history-ui.ts historyTimelineSource (vrstva, výzkum, čip Dějiny karty) · strings.ts history.timelineRowLabel, timelineClusterAria, timelineEventLine, timelineYearsTitle, timelineConcerns, timelinePeopleMore, openInCard, settingLabel, kindRegion, kindPlace, kindLocal · dirigent:spec/121 K1.1–K1.4, Rozhodnutí 20. 11. · prace/1120-app-121-casova-osa -->

<a id="A6.3.2"></a>
### A6.3.2 Volby dějin: druhy a země

Popisek řádku **Dějiny ▾** otevře volby dějin časové osy. Volby platí pro strom a pamatuje si je zařízení.

- **Druhy dějin:** **Vše** a devět druhů (válka, epidemie, sčítání, stát a hranice, vystěhovalectví, právo,
  hospodářství, pohroma, jiné), každý se symbolem a počtem událostí na ose. Počet sčítá řádek dějin i místní dějiny
  na čarách osob; událost na víc čarách je jedna. Druh bez události jde zvolit, filtr zůstane pro jiné osy.
- **Země nebo kraj:** jen při aspoň dvou zemích nebo krajích v řádku. **Všechny** a země a kraje podle počtu
  událostí, jedna volba. Platí jen pro řádek dějin.
- **Na čarách osob:** volba **Místní dějiny na čarách osob** ([A6.3.3](#A6.3.3)).
- **Filtr v popisku:** „Dějiny · 3 druhy“ (zvolené druhy, které na ose jsou), „Dějiny · země nebo kraj“, při obou
  „Dějiny · 2 filtry“. Popisek s filtrem je podbarvený.
- **Nic nezbude:** řádek napíše „Žádné dějiny pro zvolené druhy“ (na telefonu „Žádné dějiny“) a **Zrušit filtr**.
  **Zrušit filtr** zruší druhy i zemi najednou; místní dějiny na čarách zůstanou.
- **Hranice:** volby nejsou data stromu: nejdou do exportu, GEDCOM ani zálohy. Země, kterou výzkum už nezná, se
  nepoužije. Další okno ([A6.8](#A6.8)) převezme změnu.
- **Ovládání:** aplikace: **Dějiny ▾** → **Druhy dějin**, **Země nebo kraj**, **Na čarách osob**, **Zrušit filtr**.
  Na počítači okno pod popiskem, na telefonu a dotykové obrazovce spodní list.
- **Platí od:** aplikace 3.31.0

<!-- zdroj: app:3e3e4949 src/ui/timeline-history-ui.ts showTimelineHistoryOptions, drawTimelineHistoryOptions (oblast jen hist.regions ≥ 2 nebo uložená; místní off/none), clearTimelineHistoryFilter · src/timeline.ts filterTimelineHistory (oblast jen řádek), timelineHistoryRowState, toggleTimelineKind, clearTimelineFilter (local zůstane), timelineFilterKindCount · app:601f52d4 timelineHistoryFacets (počty jednou podle id, řádek + místní), .tl-hist-btn.is-filtered · src/timeline-chart.ts historyFilterText · src/settings.ts getTimelineHistory/setTimelineHistory (lifelineByTree.timeline, jen zařízení), TimelineHistoryOptions · src/history.ts timelineHistoryRegion (neznámá oblast → všechny) · strings.ts history.timelineOptKinds, timelineOptRegion, timelineOptAllRegions, timelineOptLines, timelineFilterKinds, timelineFilterBoth, timelineClearFilter, timelineEmptyFilter, timelineEmptyFilterShort, kinds.* · dirigent:spec/121 K3.1 -->

<a id="A6.3.3"></a>
### A6.3.3 Místní dějiny na čarách osob

Volba **Místní dějiny na čarách osob** kreslí dějiny místa a nálezy z pramenů výzkumu přímo na pruh života osoby,
v roce události.

- **Které události:** **Dějiny místa** a **Z pramenů výzkumu** ([R4.7](R4-places.md#R4.7)) v obci, kde osoba v roce
  události žila. U období od prvního roku, kdy tam žila; pod pruhem pak proužek do konce období (nejdál do konce
  pruhu).
- **Podoba:** symbol druhu v rámečku v barvě původu. Symbol blíž než 10 px k tečce události nebo ke značce společné
  události ustoupí o 11 px vedle. Symboly blízko sebe se seskupí jako v řádku dějin, s odznakem počtu. Pod 1,5 px na
  rok (dlouhá osa na telefonu) má čára jeden symbol se všemi událostmi.
- **Detail:** najetí ukáže řádek na událost s místem a u nálezu pramen. Klik na počítači otevře kartu osoby na řádku
  události. Na telefonu a dotykové obrazovce spodní list s událostmi a **Otevřít v kartě osoby ›**.
- **Výchozí:** vypnuto. Volba platí pro strom a pamatuje se ([A6.3.2](#A6.3.2)). Filtr druhů platí i pro ni.
- **Hranice:** když jsou v Nastavení vypnuté **Dějiny místa** i **Z pramenů výzkumu**, volba nejde zapnout.
  Bez místních dějin na ose volba napíše „Na ose nejsou místní dějiny.“ Symboly jsou jen na obrazovce, tisk a plakát
  je nekreslí. Klávesnice na ně nejde (Tab).
- **Ovládání:** aplikace: **Dějiny ▾** → **Místní dějiny na čarách osob**
- **Platí od:** aplikace 3.31.0

<!-- zdroj: app:967b6b97 src/history.ts computeTimelineHistory (place/local → čáry, rok příchodu moved, year2, source) · src/timeline.ts layoutTimelineLocal, timelineLocalX (LOCAL_CLEAR_PX 10, LOCAL_STEP_PX 11), LOCAL_DENSE_PX_PER_YEAR 1.5, timelineLocalOptionState (off/none), timelineHistoryRow (filtr druhů i na čáry) · src/timeline-chart.ts localSvg (jen screen, tl-loc-box, tl-loc-period, title se zdrojem LOCAL_SOURCE_MAX 60, role img mimo Tab) · src/ui/timeline-history-ui.ts openTimelineHistory, showTimelineLocalSheet · src/settings.ts TimelineHistoryOptions.local (výchozí false) · strings.ts history.timelineOptLocal, timelineOptLocalHint, timelineOptLocalOff, timelineOptLocalNone, timelineLocalAria, timelineLocalSource, openInCard · dirigent:spec/121 K2.1–K2.3 -->

<a id="A6.3.4"></a>
### A6.3.4 Detail osoby na ose, přiblížení a čára času

Klik na čáru života, jméno nebo tečku události otevře detail osoby přímo na časové ose, místo přesunu zaměření. Roky
osy jde přibližovat a posouvat, čára času ukazuje rok a věk pod ukazatelem.

- **Detail na ose:** řádek osoby se rozevře s jejím životem v měřítku osy, vpravo panel (na telefonu list). Oddíly
  panelu **Chronologie** (rodina viděná od osoby: „narodil se bratr …“, „zemřela matka …“; vztah u řádků jiných osob,
  [A6.3.7](#A6.3.7)), **Rodina** (příbuzní po kruzích příbuznosti, [A6.3.5](#A6.3.5)), **Dějiny za života**
  a **Místa a domy**; rozbalené oddíly si pamatuje zařízení. Akce: **Stránka osoby**, **Větší detail**, **Přiblížit na život**, **Rodina
  na ose**, **Zaměřit**, **Ukázat ve stromu**, **Na mapě**, v **Další akce** i **Hledat ve výzkumu**.
  - **Zaměřit** ukáže nad osou čip „Zaměřeno: …“ s ×; řádek zaměřené osoby zůstává přišpendlený pod pravítkem let.
    **Rodina na ose** ukáže rodinu osoby jako výběr okna ([A6.3.6](#A6.3.6));
  - **Větší detail** je vrstva přes osu s portrétem a znakem linie, dům vede na svou stránku, děti „4 děti ›“;
    Escape, **← Zpět na osu** nebo × vrátí osu na stejné roky a posun. **Přiblížit na život** ve větším detailu ho
    zavře a vrátí se na osu přiblíženou na život osoby, s otevřeným panelem a jejím řádkem v dohledu;
  - kolečko (i dotyk) nad větším detailem a nad panelem posouvá jejich obsah, strom ani osa se přitom nepřibližují.
    Větší detail má jediný svislý posuvník;
  - žijící osoba v chráněném zobrazení: „Žijící osoba: jen iniciály a rok.“;
  - Escape nebo × detail zavře; ↑ a ↓ přejdou na sousední řádek, Enter nebo mezerník detail otevře. Stránka osoby
    otevřená z detailu se vrací na osu, jak stála.
- **Přiblížení:** − ＋ a **Celá osa** na liště (na telefonu plovoucí sloupec), Ctrl/⌘ + kolečko a sevření na touchpadu
  kolem ukazatele, tažení po prázdné ploše, Shift + kolečko posouvá, na telefonu dva prsty. Dvojklik na čáru nebo
  **Přiblížit na život** přiblíží na život osoby. Klávesy + − 0 ← →. Nápověda „Přiblížení: Ctrl + kolečko“.
  Přiblížení zůstává při přepnutí pohledu, ne při přepnutí stromu.
- **Čára času:** přerušovaná čára pod ukazatelem s rokem a věkem každé osoby v něm („asi 34“ u odhadnutého narození,
  † po smrti). Klik na pravítko let připne rok (nejvýš dva, třetí nahradí starší); pás mezi dvěma roky „1880 → 1914 ·
  34 let“, lišta „V roce 1900 žily 4 ze 12 osob“.
- **Výřez let:** tažení po pravítku přes aspoň 10 celých let ukáže jen ty roky; Escape ho zruší. Pohyb pod 6 px (dotykem
  10 px) je klik.
- **Plakát:** jen při přiblížené ose nabídne **Úsek osy**: **Celá osa** („Celá osa všech let; přiblížení na obrazovce
  zůstává.“) nebo **Jen výřez 1880–1914** („Jen roky 1880–1914, všechny řádky rozsahu.“). Začíná pokaždé celou osou
  a nepamatuje se.
- **Najetí** na řádek po 300 ms ukáže kartičku osoby místo systémového popisku.
- **Ovládání:** aplikace: pohled **Časová osa**; klik na čáru, jméno nebo tečku; lišta přiblížení; pravítko let.
- **Platí od:** aplikace 3.35.0
- **Od aplikace 3.36.0:** oddíl **Rodina** ([A6.3.5](#A6.3.5)) nahradil oddíl **Současníci v rodině** (příbuzní,
  jejichž život se s jejím potkal, s **Ukázat je na ose**). **Rodina na ose** místo čipu „Rodina: …“ nastaví výběr okna
  a rozsah osy **Výběr** ([A6.3.6](#A6.3.6)).
- **Od aplikace 3.36.0:** oddíl **Dějiny za života** má jen události, které se osoby týkají: z míst a let, kde
  žila, jako karta osoby ([A6.3.8](#A6.3.8)); dřív všechny události řádku dějin z let jejího života. Filtr druhů
  osy ([A6.3.2](#A6.3.2)) platí i pro oddíl, filtr země nebo kraje ne. Místní dějiny jsou v oddílu jen se zapnutými
  **Místními dějinami na čarách osob** ([A6.3.3](#A6.3.3)). Když filtr druhů část dějin osoby skryje, oddíl řekne
  „Část dějin osoby skrývá filtr dějin na časové ose, karta osoby je ukazuje všechny.“ a **Filtr dějin** otevře
  volby dějin osy. Řádek **Dějiny** dál ukazuje dějiny celé osy ([A6.3.1](#A6.3.1)). Přepnutí na Tabulku detail
  zavře (panel, větší detail, list na telefonu i okno dějin); po návratu na Časovou osu se detail znovu neotevře.

<!-- zdroj 3.36.0: app:b7150631, b37cbd6a src/history.ts computeTimelineDetailHistory (parents: true, axisKinds, local jen s volbou, region filtr ne) · app:e1778677 axisHidden, src/ui/timeline-detail-ui.ts:628–634 (axisFilterHides, axisFilterOpen, byParentsNote, stateNoPlace) · app:4ae6e826 (přepnutí na Tabulku zavře panel, větší detail, list a okno dějin; po návratu se neotevře) · strings.ts timeline.detail.secHist, history.axisFilterHides, history.axisFilterOpen · dirigent:spec/166 C24 -->
<!-- zdroj: app:a85c48b3 src/ui/timeline-detail-ui.ts (detail na ose, panel, oddíly pamatované zařízením, Větší detail, čipy, HOVER_DELAY 300, přišpendlený řádek) · src/ui/timeline-zoom-ui.ts (přiblížení, čára času, piny, výřez, DRAG_PX_MOUSE 6, DRAG_PX_TOUCH 10) · src/timeline.ts TIMELINE_MIN_SPAN 10 · src/ui/export-image-ui.ts Úsek osy (jen při přiblížení, nepamatuje se) · strings.ts timeline.detail.*, timeline.actions.*, timeline.chips.*, timeline.zoom.*, timeline.time.*, print range.* · CHANGELOG.cs.md 3.35.0 „Časová osa: detail osoby přímo na ose“ · dirigent:spec/128 · app:e96e1d3d src/zoom.ts STANDALONE_VIEW_SELECTOR (.tld, .tl-hover, .tl-fzoom: kolečko detailu nativně), CSS body.tl-big-on .timeline-container overflow-y hidden, runTimelineDetailAction('life') ve velkém detailu closeTimelineBigDetail + zoomTimelineToLife + revealTimelineRow · e2e/timeline-detail-scroll.spec.ts · spec 128 §4 -->
<!-- zdroj 3.36.0: app:bd9ca3dd src/ui/timeline-detail-ui.ts timelineDetailSections (secFam místo současníků), timelineDetailActions ('family' v ⋯), showFamilyOnAxis · strings.ts timeline.detail.secFam, timeline.chips (bez čipu rodiny) · CHANGELOG.cs.md 3.36.0 „Rodina osoby na časové ose“ · dirigent:spec/164 K1.1 -->

<a id="A6.3.5"></a>
### A6.3.5 Oddíl Rodina a kruhy příbuznosti

Oddíl **Rodina** v detailu osoby na ose ([A6.3.4](#A6.3.4)) ukazuje příbuzné osoby po kruzích příbuznosti, od
nejbližší rodiny po celou pokrevní rodinu. U každého příbuzného je vztah, roky a čas, který prožil spolu s osobou.

- **Kruh:** příbuzný je v kruhu podle generací ke společnému předkovi (nahoru) a od něj dolů. Přímá linie (předek,
  potomek) má kruh podle počtu generací, boční linie o jeden méně. Partneři osoby jsou v kruhu 1, partneři příbuzných
  v kruzích nejsou. Příbuzný dosažitelný dvěma cestami má menší z kruhů.

| Kruh | Co přidá | Skupiny |
|---|---|---|
| 1 | Nejbližší rodina | Rodiče, Sourozenci, Partneři, Děti |
| 2 | + prarodiče, strýcové a tety | Prarodiče, Strýcové a tety, Synovci a neteře, Vnoučata |
| 3 | + bratranci | Praprarodiče, Prastrýcové a pratety, Bratranci a sestřenice, Prasynovci a praneteře, Pravnoučata |
| 4 | + bratranci rodičů | Prapraprarodiče, Praprastrýcové a prapratety, Bratranci a sestřenice rodičů, Děti bratranců a sestřenic, Pravnoučata sourozenců, Prapravnoučata |
| **vše** | Celá pokrevní rodina | navíc Další pokrevní příbuzní |

- Kruh obsahuje i všechny menší kruhy. Krok vede přes rodiče a děti; vazba nevlastního a pěstounského rodiče se
  nepočítá. Zástupnou osobou krok projde, ve výsledku zástupná osoba není. Ve skupině jsou příbuzní podle narození.
- **Ovládání kruhu:** „Kruh − {n} +“ a co kruh přidá; kruh, který nikoho nepřidá, má „· nikdo další“. − v kruhu 1
  a + u celé pokrevní rodiny nejdou. Detail začíná kruhem 1; naposledy zvolený kruh platí do zavření okna. Řádky,
  které + přidá, se na chvíli zvýrazní.
- **Vlastní osy:** když je výběrem okna rodina téže osoby s vlastními osami ([A6.6.5](#A6.6.5)), oddíl ukazuje ji:
  „vlastní“ a pravidlo slovy, skupina **Partneři příbuzných** u **+ manželé**. − z vlastních os přejde na největší
  kruh, který se do nich celý vejde, + na nejmenší kruh, který je celé obsáhne.
- **Řádek příbuzného:** vztah k osobě (manžel nebo manželka v manželství, jinak partner nebo partnerka), jméno
  s odkazem, roky a společný čas ([A6.3.6](#A6.3.6)); „~“ u odhadnutého narození. Žijící osoba v chráněném zobrazení
  má jen iniciály, bez let a společného času.
- Skupina ukáže 12 příbuzných, pak „a dalších {n} ›“ přidá dalších 50.
- **Akce:** **Upravit…** otevře dialog **Upravit rodinu osoby** ([A6.6.5](#A6.6.5)), **Použít** ukáže výsledek na
  ose. **Ukázat na ose** ukáže rodinu ve zvoleném kruhu na ose ([A6.3.6](#A6.3.6)). **Uložit jako seznam…** otevře
  nový seznam s pravidlem **Rodina osoby** ([A11.6](A11-lists-of-people.md#A11.6)).
- **Hranice:** osoba bez příbuzných ve stromu má jen „Ve stromu nemá žádné příbuzné.“ bez ovládání. Ve stromu jen ke
  čtení není **Upravit…**; ve stromu, jehož seznamy jsou jen ke čtení, není **Uložit jako seznam…**.
- **Ovládání:** aplikace: pohled **Časová osa** → detail osoby → oddíl **Rodina**.
- **Platí od:** aplikace 3.36.0

<!-- zdroj: app:bd9ca3dd src/lineage.ts kinRingOf (a > 0 && b > 0 ? a + b − 1 : a + b), kinRings (descentChildren, ancestorGenerations 'both', zástupné projde, menší kruh vyhraje), ringSet (osoba + kruhy ≤ n; 'all' pokrevní + partneři osoby), ringGroupKey, groupByRing (pořadí podle narození), stepRing (− z vlastních os největší kruh uvnitř, + nejmenší, který obsáhne) · src/ui/timeline-detail-ui.ts familyHtml (famNone bez ovládání, ringStepperHtml nobody, Upravit… ne isReadOnly, Uložit jako seznam… ne listsReadOnly), familySelOf (výběr okna téže osoby, jinak detailRing výchozí 1), familyRowHtml (shielded bez let), FAM_SHOWN 12, FAM_MORE 50, NEW_RING_MS 1600 · src/chronology-kin.ts familyRelTerm, partnerTerm · strings.ts timeline.detail.secFam, famShow, famSave, famNone, famMore, famGroups.*, timeline.ring.*, selection.edit · app:640827fa · CHANGELOG.cs.md 3.36.0 „Rodina osoby na časové ose“ · dirigent:spec/164 K1.1, K1.3 -->

<a id="A6.3.6"></a>
### A6.3.6 Rodina osoby na ose a společný čas

**Ukázat na ose** v oddílu **Rodina** a **Rodina na ose** v **Další akce** detailu nastaví výběr okna **Rodina:
{osoba}** ([A6.6.5](#A6.6.5)) a rozsah osy **Výběr**. Osa pak ukáže rodinu tak, aby šlo vidět, co prožila spolu
s osobou.

- **Kruh:** **Ukázat na ose** vezme kruh nebo vlastní osy oddílu, **Rodina na ose** kruh 1.
- **Osa s rodinou osoby:** platí, když je výběrem okna rodina osoby a rozsah osy **Výběr**, nebo když osa výběr jen
  zvýrazní (**Tento pohled**, **Celý strom**):
  - řádek osoby je přišpendlený nahoře;
  - čára každého příbuzného je bledá, plná jen v letech společných s osobou; vedle ní stojí krátká poznámka se
    vztahem a společným časem („otec · spolu 42 let“), na telefonu pod jménem;
  - přes celou osu vedou přerušované čáry narození a úmrtí osoby, na pravítku let „* 1850“ a „† 1920“ (čára úmrtí
    není u žijící osoby a u osoby bez data úmrtí);
  - osoby rodiny bez roku narození mají řádky na konci, podle jména, bez čáry, s „rok narození neznámý“;
  - najetí na řádek ukáže „{vztah} · {jméno}: {společný čas}“.
- **Společný čas** se počítá z dat narození a úmrtí; pravidla platí v tomto pořadí:

| Případ | V oddílu Rodina | Poznámka na ose |
|---|---|---|
| životy se nepřekrývají | nepotkali se | nepotkali se |
| oba žijí | žijí spolu dodnes | oba žijí |
| úmrtí jednoho není známé (život končí posledním záznamem) | spolu nejméně N let | spolu nejméně N let |
| příbuzný se narodil i zemřel za života osoby | spolu N let | spolu N let |
| příbuzný se narodil za života osoby | narodil(a) se, když mu/jí bylo N | * když mu/jí bylo N |
| příbuzný zemřel za života osoby, narodil se před ní | zemřel(a), když mu/jí bylo N | † když mu/jí bylo N |
| jinak (příbuzný žil před osobou i po ní) | spolu N let | spolu N let |

- N je věk osoby nebo délka společných let v celých letech. Narození v prvním roce osoby: „narodil(a) se v roce
  jeho/jejího narození“, úmrtí v něm: „zemřel(a) v roce jeho/jejího narození“. „~“ před číslem: narození jednoho
  z nich je odhadnuté. Při neznámém úmrtí a společném čase pod 1 rok se řekne, kdy se příbuzný narodil.
- Bez roku narození jednoho z nich a u žijící osoby v chráněném zobrazení se společný čas neříká.
- **Kruh na liště:** od šířky okna 1024 px stojí v liště osy vedle přepínače rozsahu kruh − / + rodiny a ×. − a + na
  liště a v oddílu **Rodina** jsou jeden stav; změnu oznámí čtečka („Rodina: {osoba} · kruh 2 · 17 osob“).
- **× Zrušit výběr Rodina: {osoba}** vrátí výběr a rozsah osy, které platily před **Ukázat na ose**; když žádné nejsou
  (výběr zapamatovaný nebo zvolený jinde), výběr zruší.
- **Hranice:** poznámky, bledé čáry a čáry narození a úmrtí jsou jen na obrazovce, plakát a tisk je nekreslí.
  Smazání osoby, jejíž rodina je výběrem, vrátí osu na rozsah z doby před **Ukázat na ose**.
- **Ovládání:** aplikace: detail osoby na ose → oddíl **Rodina** → **Ukázat na ose**; **Další akce** (⋯, na telefonu
  list detailu) → **Rodina na ose**; lišta osy: kruh − / +, ×.
- **Platí od:** aplikace 3.36.0

<!-- zdroj: app:bd9ca3dd src/ui/timeline-detail-ui.ts timelineFamilyShared, showFamilyOnAxis (výběr okna family, rozsah 'sel', familyBack pro ×, scrollTop 0), runTimelineDetailAction 'family' → kruh 1, timelineDetailActions, clearFamilySelection, timelineFamilyGoneScope, timelineRingShown (≥ 1024 px, rozsah sel), renderTimelineRing (živé oznámení), sharedText, sharedShort · src/timeline.ts sharedTime (pořadí pravidel), sharedSpanOf (bez roku narození nebo chráněná žijící → null, unknownEnd poslední záznam) · src/timeline-chart.ts, src/renderer.ts (osoba nahoře, bledá čára mimo společná léta, poznámka u čáry, na telefonu pod jménem, čáry narození a úmrtí s popisky na pravítku, řádky bez roku narození na konci, jen obrazovka) · src/ui/timeline-scope-ui.ts tl-ring · app:1631a97d (smazaná osoba → rozsah předtím) · strings.ts timeline.shared.*, timeline.noBirth, timeline.actions.family, scope.clearFamily, clearFamilyTitle · app:640827fa · dirigent:spec/164 K1.3, §3, §4, O3, O4 -->

<a id="A6.3.7"></a>
### A6.3.7 Vztah k osobě v chronologii

Řádek chronologie o jiné osobě říká, kým ta osoba je osobě, jejíž život chronologie popisuje: „Narodil se syn Josef
Horák“, „Zemřela dcera Marie Horáková (2 roky)“, „Sňatek — manželka Anna
Vlková“.

- **Kde:** chronologie v detailu osoby na ose ([A6.3.4](#A6.3.4)), **Časová osa života** na kartě osoby a na stránce
  osoby ([A7.6](A7-book-pages-and-export.md#A7.6)), uložené rodinné stránky a kniha.
- **Vztah:** dítě, rodič a partner z dat osoby; partner ze sňatku (i rozvedeného) je manžel nebo manželka, z partnerství
  bez sňatku partner nebo partnerka. Ostatní příbuzní mají stejná slova jako oddíl **Rodina** ([A6.3.5](#A6.3.5)).
  Vztah stojí ztlumeně těsně před jménem.
- **Sloveso** se řídí pohlavím druhé osoby („Narodil se syn“, „Narodila se dcera“, při neuvedeném pohlaví „Narodilo
  se dítě“), jméno se neskloňuje.
- **Stejná jména:** dvě osoby stejného zobrazeného jména v jedné chronologii mají za jménem rok narození
  („(* 1873)“); u úmrtí dítěte i věk („(* 1873, 2 roky)“, jinak „(2 roky)“). Žijící osoba v chráněném zobrazení rok
  ani věk nemá.
- **Účast na cizí události** (kmotr, svědek, [A10.5](A10-shared-events.md#A10.5)) jmenuje vztah jen u příbuzných;
  osoba, která příbuzná není, má jen jméno.
- **Vztah bez sňatku:** začátek svazku, který nikdy nebyl sňatkem, je začátek vztahu, ne svatba: vlastní řádek
  „Začátek vztahu — partnerka Anna Vlková“ (bez známého partnera „Začátek vztahu“), řádek o příbuzném „Navázala
  vztah dcera Marie Horáková“ („Navázal vztah …“; při neuvedeném pohlaví „Začátek vztahu: …“). Jeho konec je
  rozchod.
- **Ovládání:** bez nastavení; platí v jazyce aplikace.
- **Platí od:** aplikace 3.36.0
- **Od aplikace 3.37.0:** věk příbuzného při úmrtí s nejistým datem je „(asi 28)“ jako na rodinných stránkách; když
  data věk nedají („>1880“), žádný.

<!-- zdroj 3.37.0: app:c4756970 src/chronology-kin.ts (ageReached, card.ageAbout místo ageBetween) -->
<!-- zdroj: app:bec70eaa, 043aa3cf, d5146892 src/chronology-kin.ts kinWordFor (dítě, rodič, partnerTerm: married/divorced → manžel/manželka, jinak partner; ostatní findRelationship), familyRelTerm, twinNames, afterName (kinTwin, kinAge, shielded bez roku a věku), kinPointHtml, kinCoupleEventHtml, kinNamesHtml (vztah jen u příbuzných), fillKin (span.ev-rel, nezlomitelná mezera) · strings.ts personModal.kinBorn, kinDied, kinDiedBuried, kinBuried, kinMarried, kinDivorced, kinParted, kinAge, kinTwin, lifelineMarried, sectionLifeline · CHANGELOG.cs.md 3.36.0 „Vztah v chronologii“ · app:640827fa · dirigent:spec/164 §12, K1.7 -->
<!-- zdroj: app:82793dbc src/chronology-kin.ts:236 (unmarried → kinPartnered), :241 (lifelinePartnership, lifelinePartnershipUnknown) · strings.ts personModal.kinPartnered, lifelinePartnership, lifelinePartnershipUnknown · dirigent:spec/166 D2 -->

<a id="A6.3.8"></a>
### A6.3.8 Dějiny za života osoby

Dějiny za života jsou události dějin, které se osoby týkají: události míst, kde osoba žila, z let, kdy tam žila.
Stejné pravidlo vybírá dějiny na kartě osoby, v detailu osoby na Časové ose, na stránce osoby, v knize, na rodinných
stránkách a v dárku.

- **Místa osoby:** místa údajů osoby s rokem: narození, úmrtí, sňatky, rozvody, vlastní události osoby a události
  jejích svazků. Místo obřadu nebo listiny se nepočítá: **Křest**, **Biřmování**, **První svaté přijímání**,
  **Bar micva**, **Bat micva**, **Svěcení**, **Pohřeb**, **Kremace**, **Závěť**, **Pozůstalostní řízení**,
  **Kmotrovství** a **Svědek při sňatku**, od aplikace 3.40.0 i **Exhumace**. Osobě bez narození zastoupí
  narození první křest: s místem narození, když je zapsané, jinak s místem křtu.
- **Léta na místě:** od 5 let před prvním údajem na místě do 5 let po posledním, nejdřív od roku 1600 a nejdéle do
  letoška. Období (bydliště od–do) se počítá do svého posledního roku. Osoba může v jednom roce žít na dvou místech.
  - S rokem úmrtí nejdéle do roku úmrtí; místo úmrtí tak platí do konce života.
  - Osoba bez úmrtí (bez data a bez značky **Zemřel/a**), jejíž poslední údaj je z posledních 30 let, žije na místě
    posledních údajů do letoška.
  - V kraji nebo zemi se léta počítají ze všech míst v něm, jen v letech, kdy místo ke kraji patřilo; přestěhování
    uvnitř kraje je nepřeruší.
- **Léta života:** od roku narození (bez něj od prvního údaje) do roku úmrtí. Osoba se značkou **Zemřel/a** bez data
  úmrtí žije do posledního údaje. Osoba bez úmrtí žije do letoška, když je její poslední údaj z posledních 30 let,
  jinak do 5 let po posledním údaji.
- **Které události:** událost kraje nebo země podle let v kraji; dějiny místa podle let v místě; nálezy z pramenů
  výzkumu podle let v místě a v jeho krajích. U období stačí jeden společný rok. Vždy jen v letech života osoby.
  Každá událost je u osoby jednou.
- **Místa rodičů:** osoba bez vlastního místa s rokem dostane dějiny podle míst rodičů (ne prarodičů), u každého
  rodiče do konce jeho života a jen v letech života osoby. Karta a detail na ose to řeknou větou „Osoba nemá
  v údajích místo s rokem, dějiny jsou podle míst rodičů.“, stránka osoby a kniha mají u každé události „podle míst
  rodičů“.
- **Bez míst:** když místo s rokem nemá osoba ani rodiče, karta, detail na ose, stránka osoby a kniha (pod časovou
  osou osoby) řeknou jen „Osoba ani její rodiče nemají v údajích místo s rokem, dějiny podle míst nejdou vybrat.“
- **Kde:**
  - karta osoby a oddíl **Dějiny za života** v detailu osoby na Časové ose ([A6.3.4](#A6.3.4));
  - stránka osoby ([A7.6](A7-book-pages-and-export.md#A7.6)) a kniha s částí **Doba (dějiny)**
    ([A7.4](A7-book-pages-and-export.md#A7.4)); kniha dává u osoby nejvýš 3 události, s plnou podrobností 6;
  - každá stránka osoby rodinných stránek, se zapnutou skupinou **Dějiny** v řádku **Stránky osob**
    ([A7.5](A7-book-pages-and-export.md#A7.5));
  - stránky a kniha dárku ([A7.9.3](A7-book-pages-and-export.md#A7.9.3));
  - časová osa rodu: události míst a let členů rodu a jejich manželek a manželů ([A7.5.1](A7-book-pages-and-export.md#A7.5.1)).
- **Hranice:**
  - řádek dějin přes celou osu ([A6.3.1](#A6.3.1)) a časová osa rodu místa rodičů neberou;
  - chráněná žijící osoba ve výstupu nemá dějiny podle míst rodičů ani větu bez míst; dárek jí nedá žádné dějiny.
    Na časové ose rodu se nepočítá ([S11.2](S11-protecting-living-people.md#S11.2)).
- **Ovládání:** aplikace: Nastavení **Dějiny v časové ose života**; Časová osa → detail osoby → **Dějiny za života**;
  dialog knihy, část **Doba (dějiny)**; dialog stránek, řádek **Stránky osob**, skupina **Dějiny**.
- **Platí od:** aplikace 3.36.0

<!-- zdroj: app:b7150631, b37cbd6a, 236607e3, 3b9f2791, d45046d1, 1a84d85b (ověřeno na cc8fc500) · src/history.ts residencePoints (RESIDENCE_KINDS, první křest za narození), LIVED_MARGIN 5, PRESENT_YEARS 30, HISTORY_EARLIEST_YEAR 1600, lifeEndYear, livedSpan, placesInYear, personLived (kraj ze všech míst v letech vazby), livedYearOf (jen v lo–hi), parentResidences (jen rodiče, každý do konce svého života), lifeBounds (lo = narození ?? první údaj), computePersonHistory (každá událost jednou), computeTimelineHistory, computeTimelineDetailHistory · src/events.ts:146 NOT_RESIDENCE_EVENT_TYPES · src/person-page.ts:772 (parents jen mimo chráněnou žijící), historyNoPlace · src/book-blocks.ts:629 historyMax 3 / 6 · src/ui/history-card-ui.ts:323 · src/ui/timeline-detail-ui.ts:631–634 · src/rod-timeline.ts buildRodTimeline (členové a manželé, bez rodičů, chráněná osoba se nepočítá) · strings.ts history.byParents, byParentsNote, stateNoPlace, timeline.detail.secHist, eventTypes.* · CHANGELOG.cs.md 3.36.0 „Dějiny za života“ · dirigent:spec/166 K2.6, N8, N9, D7 -->
<!-- zdroj 3.40.0: app:ed9c045b src/events.ts NOT_RESIDENCE_EVENT_TYPES (+exhumation), src/ui/table-view/table-events.ts lifeCategory (exhumation → death) · CHANGELOG.cs.md 3.40.0 „Exhumace“ (místo není místem pobytu) -->

<a id="A6.3.9"></a>
### A6.3.9 Sloupec jmen

Sloupec jmen vlevo od osy je tak široký, jak jména potřebují. Aplikace jména před každým vykreslením změří v písmu
osy; když se písmo teprve načítá, sloupec po jeho načtení spočítá znovu. Do aplikace 3.37.0 měl sloupec pevnou šířku
(160 px, na telefonu 96 px) a dlouhá jména usekl.

- **Rozložení:** všechny řádky mají v jednom vykreslení stejnou výšku.
  - na počítači stojí jméno a roky na jednom řádku, roky jako sloupec vpravo, když se tak vejdou všechna jména celá;
  - jinak má každé jméno svůj řádek a pod ním malým písmem roky. Na telefonu jsou roky pod jménem vždy; u rodiny
    osoby na ose tam místo roků stojí vztah a společný čas ([A6.3.6](#A6.3.6));
  - roky: „1705–1760“, žijící osoba „1950–“, neznámý konec „1705–?“, bez roku narození „† 1709“.
- **Šířka sloupce:** na počítači od 160 px do čtvrtiny šířky osy, přičemž tato horní mez je vždy mezi 220 a 300 px; na
  telefonu od 96 px do třetiny šířky osy; v tisku 160 až 300 px. Detail osoby si svůj panel vezme před měřením.
- **Zkracování:** jméno, které se do sloupce nevejde, se zkracuje v tomto pořadí:
  1. bez titulů;
  2. první křestní jméno celé, další jako iniciály („Josef V. Horák“);
  3. všechna křestní jména jako iniciály („J. V. Horák“);
  4. dva řádky: křestní jména nad příjmením, pak první křestní jméno s iniciálami nad příjmením, pak příjmení
     zlomené za spojovníkem („Horáková-“ / „Vlková“), nakonec iniciály nad příjmením.

  Příjmení se nezkracuje a láme se jen za spojovníkem. Výpustka „…“ přijde jen tam, kde se nevejde žádný tvar.
  Dva řádky dostane jméno, jen když se nevejde ani zkrácené na jeden řádek; řádky celé osy jsou pak vyšší.
- **Stejné zkrácení:** dvě osoby, jejichž jména by se zkrátila na stejný tvar, si nechají křestní jména celá (na
  jednom řádku, nebo nad příjmením).
- **Poznámka pod jménem:** vztah a společný čas na telefonu sloupec nerozšiřují; co se nevejde, končí výpustkou.
  Roky pod jménem sloupec rozšíří.
- **Otevřený řádek:** v detailu na ose ([A6.3.4](#A6.3.4)) je jméno celé, zalomené ve sloupci, a řádek je tak vysoký,
  jak jméno potřebuje.
- **Podržení prstu:** na dotykové obrazovce ukáže prst podržený půl sekundy na jménu nebo čáře kartičku s celým
  jménem, jako najetí myší. Pohyb prstu o víc než 10 px nebo druhý prst (sevření) podržení zruší. Zvednutí prstu
  kartičku skryje a detail neotevře; krátké klepnutí detail otevře jako dřív.
- **Plakát:** sloupec jmen má šířku nejdelšího celého jména s roky a znakem linie, od 190 do 360 px; roky stojí jako
  sloupec vpravo. Výpustka přijde až za 360 px. PDF po listech má stejný sloupec jako obrázek.
- **Tisk** (tisk prohlížeče, Ctrl+P): celá osa bez detailu, sloupec se zkracuje stejně jako na obrazovce.
- **Ovládání:** aplikace: pohled **Časová osa**; na dotykové obrazovce podržet prst na jménu; **Export plakátu**.
- **Platí od:** aplikace 3.37.0

<!-- zdroj: app:e28aa5cb, fd34000e, 9acab771 src/timeline-names.ts timelineLabelBounds (print 160–300, narrow 96–w/3, jinak 160–min(300, max(220, w/4))), labelYears, nameVariants, twoLineVariants, surnameBreaks, planTimelineLabels (line/under/two, rowH 30/28, 44/40, stejný tvar → celé křestní jméno, ellipsize jen když nic nesedí, poznámka spec 164 sloupec nerozšiřuje), posterLabelW (190–360) · src/renderer.ts timelineNameMeasure, timelineFontsPending, beforeprint timelinePrinting · src/timeline-chart.ts timelineRowSub, plakát labelYears vpravo · src/ui/export-image-ui.ts timelinePosterGeometry(model, meta, branches) · src/ui/timeline-detail-ui.ts wireTimelineHold (HOLD_MS 500, HOLD_MOVE_PX 10, druhý prst, swallow click), timelineOpenRow labelW · v3.36.0 renderer LABEL_W 96/160 · CHANGELOG.cs.md 3.37.0 -->

<a id="A6.4"></a>
## A6.4 Vějíř

Vějíř ukazuje předky ústřední osoby v kruhových výsečích, generaci po generaci.

- **Tvar:** **Půlkruh** · **Celý kruh** · **Oboustranný** (předci i potomci).
- **Generace** předků 3–10, výchozí 5. V tvaru Oboustranný **Potomci** 1–5, výchozí 3.
  - **Aplikace novější než 3.41.0:** volba jde od 3 až k nejvzdálenějšímu známému předkovi ústřední osoby a za ní je
    **Vše**. **Vše** se řídí osobou uprostřed: po přecentrování ukáže všechny její generace. Vybrané číslo zůstane, i
    když nová osoba tolik generací nemá; vnější kruhy jsou pak prázdné. Tisk a plakát mají tolik generací jako
    obrazovka, vějíř v Dárku všechny ([A7.9](A7-book-pages-and-export.md#A7.9)), vějíř na rodinných stránkách nejvýš
    10 ([A7.4.3](A7-book-pages-and-export.md#A7.4.3)).
- Číslování předků: 1 je ústřední osoba, otec osoby n má číslo 2n, matka 2n+1. Otcova linie je vlevo.
  Čísla u výsečí zapíná nastavení **Vějíř** „Zobrazit Kekulého (ahnentafel) čísla předků“ (výchozí vypnuto).
- Rodiče jsou první dva zapsaní rodiče osoby. Vztah, který není biologický (adopce, nevlastní, pěstoun), je
  u výseče označený.
- Předek, který se ve vějíři objeví podruhé, se nakreslí znovu, ale dál se nerozvíjí; legenda **↻ opakuje se
  (implex)**. Volba **Ukázat první výskyt** skočí na jeho první místo.
- Potomci (tvar Oboustranný): svazky v pořadí sňatků (datum sňatku, pak pořadí v datech), děti podle narození.
  Neznámý partner sbírá děti bez druhého rodiče. Svazek bez dětí je vidět jen u ústřední osoby.
- **Barvy:** **Pohlaví** · **Linie** (čtyři linie prarodičů: otcův otec, otcova matka, matčin otec, matčina matka) ·
  **Rody** ([A4](A4-surnames-and-families.md)).
  - **Od aplikace 3.30.0:** **Linie** v barvách **Značení linií** ([A6.1.5](#A6.1.5)): otcova strana modrá (otcův
    otec modrý, otcova matka modrozelená), matčina růžová (matčin otec růžový, matčina matka malinová), rodiče
    v jemném odstínu své strany, potomci v tvaru Oboustranný okroví. Do 3.29.0 jiné odstíny.
  - **Od aplikace 3.30.0:** **Rody** barví podle strany vějíře, s legendou po stranách a zvýrazněním rodu
    ([A6.4.1](#A6.4.1)).
- **Původní osoba** vrátí vějíř na osobu, ze které se vyšlo.
- **Platí od:** vějíř aplikace 1.8.0; nový vějíř s tvary, barvami a implexem aplikace 3.20.0
- **Od aplikace 3.27.0:** svazek bez data sňatku se řadí podle nejpozdějšího možného data sňatku: dřívějšího z konce
  svazku (rozvodu) a narození prvního dítěte svazku. Sňatek „před 1982“ jde před sňatek v roce 1982. Svazek bez
  těchto dat jde za ostatní. Stejné pořadí mají partneři vedle osoby a značky pořadí manželství („1. ∞“) na kartách.
- **Od aplikace 3.33.0:** osoba s ručním pořadím sňatků má partnery a čísla sňatků v tomto pořadí, i ve vějíři
  v tvaru **Oboustranný** ([A6.1.7](#A6.1.7)).
- **Od aplikace 3.34.0:** vějíř se přiblíží (kolečko, sevření prstů, **＋**) nejvýš 8× do 6 generací. Vějíř
  s předky v hlubší generaci se přiblíží dál, až nejužší výseč osoby pojme jeden řádek jména nejmenším písmem (na
  telefonu 10 px): na telefonu tak jdou přečíst i jména ve vnějším kruhu 10 generací. Dvojité klepnutí přiblíží
  dál 2,5×. Stejnou mez mají vějíře na stránkách osob a v uložených stránkách.
- **Od aplikace 3.35.0:** klik na výseč osoby otevře nabídku osoby (myší u kurzoru jako pravé tlačítko, na dotykové
  obrazovce a telefonu spodní list): první je **Přecentrovat** (Enter), pak **Detail osoby**, **Stránka osoby**
  a další. Záhlaví nabídky říká vztah k ústřední osobě, roky a číslo předka. Klik na střed otevře nabídku ústřední
  osoby se „Zpět: {jméno}“ jako první, když je kam se vrátit. Dvojklik ani tažení nabídku neotevře; Esc nebo klik
  vedle ji zavře. Enter na výseči z klávesnice přecentruje hned. Do 3.34.0 klik přecentroval rovnou.
- **Od aplikace 3.36.0:** nabídka výseče má **Vybrat ›** se stejnými řádky jako nabídka osoby ve stromu (rody,
  předkové, potomci, **Rodina osoby**, [A6.6](#A6.6)); na počítači jako podnabídka, na telefonu jako druhá stránka
  listu. Odhadnutý rok mají popisky výsečí krátce („~1880“, „<1798“), celé datum slovy („kolem 1880“).

<!-- zdroj 3.36.0: app:c60ef36f src/ui/fan-view.ts (menuSub Vybrat, řádky nabídky osoby ve stromu, flyout / druhá stránka listu) · app:c638b6a2 src/fan-labels.ts · strings.ts fan.menuSub · dirigent:spec/166 N7, C18 -->

<!-- zdroj: app:d7cbf1b1 src/ui/fan-view.ts tap → openMenu (context/sheet), menu: recenter (Enter), back u středu, detail, page, rod, first; sub vztah · roky · číslo (spec 158 P2); stisk zavře nabídku (K1.4) · strings.ts fan.recenter, fan.backTo · CHANGELOG.cs.md 3.35.0 „Vějíř“ · dirigent:spec/158 -->
<!-- zdroj: app:16701971 src/fan-zoom.ts FAN_ZOOM_MAX 8, FAN_DOUBLE_TAP_ZOOM 2.5, fanZoomMax · src/fan-labels.ts fanNameZoomPpu (FAN_ZOOM_FIXED_GENERATIONS, nejhlubší generace s osobou, min písmo fanScreenSizes) · src/ui/fan-view.ts setBounds(b, namePpu) · src/person-page.ts data-fan-zoom-ppu · e2e/fan-zoom-cap.spec.ts · CHANGELOG.md 3.34.0 „Fan“ -->
<!-- zdroj: app:src/fan-chart.ts FAN_MIN_GENERATIONS, FAN_MAX_GENERATIONS, FAN_DEFAULT_GENERATIONS, parentSlots, repeatOf · strings.ts fan.shapeHalf, fan.shapeFull, fan.shapeTwo, fan.colorGender, fan.colorLine, fan.colorRod, fan.legendRepeats, fan.originPerson, fan.showFirst, fanChart.kekuleHint · settings fanKekule (výchozí false) · spec 029 · CHANGELOG.cs.md 3.20.0 · 3.30.0: app:cecd72a4 src/fan-colors.ts LINE_HUE [258, 232, 352, 5], PARENT_LINE_HUE, DESCENDANT_LINE_HUE 82, parentLineColor, descLineColor (dřív 50/95/215/320, rodiče 70/250, potomci 150) · 3.27.0: app:ad1ca16c src/marriage-order.ts marriageKey (BOUND 0.5, qualifier „<“; bez sňatku min(endDate, narození dětí)), marriageDates, compareMarriages, marriagesInOrder (partneři vedle osoby, značka „1. ∞“) · src/fan-chart.ts familiesOf · CHANGELOG.cs.md 3.27.0 · dirigent:prace/1109-app-tester-vlna1 (T50, T13) -->

<a id="A6.4.1"></a>
### A6.4.1 Barvy rodů a zvýraznění rodu

V barvách **Rody** má každý rod ve vějíři svou barvu a barva říká, na které straně vějíře rod je: otcova strana
studené odstíny modré a zelené, matčina teplé růžové a oranžové, potomci (tvar Oboustranný) okrové.

- **Strana rodu:** rod ústřední osoby patří na otcovu stranu. Rod, který je ve vějíři jen mezi potomky, patří
  k potomkům. Ostatní rody patří na stranu, kde jsou nejblíž středu (v nejnižším prstenci); při shodě na otcovu.
- **Pořadí rodů:** podle počtu výsečí ve vějíři (opakovaná osoba se počítá pokaždé), pak podle velikosti ve stromu.
  Prvních deset rodů s aspoň dvěma výsečemi a rod ústřední osoby má sytý odstín, ostatní tlumený.
- **Šedá** jsou jen osoby bez rodu, neznámí (?) a prázdná místa (+). Každý rod ve vějíři má barvu.
- **Sousedé:** když odstíny strany dojdou, opakují se, ale nikdy na sousedních výsečích (vedle sebe, přes generaci,
  ani přes šev celého kruhu) a nově přidělený odstín ani o jednu výseč dál. Odstín jiné strany si rod vezme, jen
  když žádný vlastní není dost odlišný.
- **Paměť barev:** okno si pamatuje odstín každého rodu, i rodu, který právě není vidět. Při přecentrování a po
  návratu na dřívější střed mají rody stejné barvy. Zapamatovaný odstín ustoupí jen sousedovi se stejným odstínem,
  takže se po návratu může stejný odstín objevit o jednu výseč dál. Nový rod dostane nejdřív odstín, který si
  žádný rod nepamatuje. Paměť zmizí po odchodu z pohledu nebo ze stromu; další okno ([A6.8](#A6.8)) ji převezme
  z hlavního okna.
- **Legenda:** skupiny **Otcova strana**, **Matčina strana** a **Potomci**; v každé nejdřív rod ústřední osoby
  („· střed“), pak rody podle počtu osob ve vějíři („7×“). V hlavní části je nejvýš dvacet rodů s aspoň dvěma
  výsečemi a rod ústřední osoby.
  - **Ostatní · N rodů** sbalí menší rody do jednoho řádku s dvoubarevným vzorkem a počtem osob (osoby bez rodu
    se počítají sem). Rozbalené ukáže menší rody v jejich barvách, podle počtu a jména. Rozbalení se pamatuje
    na zařízení.
  - **bez rodu** je uvnitř **Ostatní**, a když **Ostatní** chybí, samostatný řádek.
  - Řádky jsou tlačítka v jedné zastávce klávesy Tab (šipky, Home, End). Najetí myší na řádek rod náhledově
    zvýrazní.
- **Zvýraznění rodu:** klik na řádek legendy nebo **Zvýraznit rod {rod}** v nabídce výseče zvýrazní rod stromu
  ([A6.6](#A6.6)), stejně jako v pohledu Rodina. Výseče rodu mají přerušovaný obrys, ostatní jsou potlačené.
  Zvýraznění zůstane při přecentrování. Zruší ho druhý klik, **Zrušit zvýraznění rodu**, × u štítku nebo Esc.
  Vějíř se při přizpůsobení vyhne pásu se štítkem zvýraznění; přiblížený pohled zůstane, jak je. Od aplikace 3.31.0
  je zvýrazněný rod výběr okna ([A6.6](#A6.6)): platí i v Rodině a v Potomcích a zrušení zvýraznění výběr okna zruší.
- **Telefon:** ťuknutí na řádek v listu legendy rod zvýrazní (nebo zruší) a list zavře. Čip barev pak místo teček
  ukazuje vzorek a jméno rodu. **Tablet:** řádky legendy mají velikost ovládacího prvku.
- **Obrázek, plakát a tisk:** zvýraznění se přenese (přerušovaný obrys, ostatní výplně světlejší), podtitul uvádí
  „zvýrazněn rod {rod}“, když je některá osoba rodu nakreslená. Legenda plakátu je po stranách, zvýrazněný rod
  tučně a podtržený. Štítky zvýraznění se netisknou.
- **Hranice:** vějíř na stránce osoby má jen barvy pohlaví.
- **Ovládání:** **Barvy** › **Rody**; řádky legendy; v nabídce výseče **Zvýraznit rod {rod}** / **Zrušit zvýraznění
  rodu**; × u štítku; Esc.
- **Platí od:** aplikace 3.30.0 (barvy **Rody** od aplikace 3.20.0; do 3.29.0 barevně jen deset největších rodů,
  ostatní šedě)

<!-- zdroj: app:src/fan-rod-assign.ts (strany P/M/D: rod středu P, jen potomci D, jinak nejnižší prstenec, shoda P; pořadí počet výsečí › velikost › id; FAN_ROD_MAX_STRONG 10, FAN_ROD_LEGEND_MAIN 20, tier S/T; opakování odstínů ne na sousedních výsečích ani o jednu dál, výpůjčka jiné strany) · src/fan-colors.ts paleta P/M/D světlá, tmavá, tisk, fanRodLegend, fanRodOtherSwatch (K1.7), legendOther, legendNoRod · src/ui/fan-view.ts legenda (FAN_STORAGE_KEYS.legendOtherOpen, náhled jen při (hover: hover)), setRodSelection(…, 'legend'), forgetRodColors · strings.ts fan.legendFatherSide, legendMotherSide, legendDescendants, legendOther, legendNoRod, legendCentre, colorsChipRod, menuHighlightRod, menuUnhighlightRod, posterHighlighted · app:1d9dad0f, 7231dd13 (legenda po stranách), 77282e4e (telefon, tablet), b31c74a9 (štítky se netisknou), defe20a6, 7821ea72 (vějíř mimo štítek), 1ad91795 (paleta P/M/D), a265a3cc (paměť barev při návratu, další okna) · dirigent:spec/114-vejir-barvy-rodu · test/vysledek-1119-app-vejir-rody, vysledek-1119-app-vejir-barvy-vse · CHANGELOG.cs.md 3.30.0 · 3.31.0: src/ui/rod-view.ts selectRodFromFan → setRodSelection / clearRodSelection = clearSelection (app:51ad8fd6) -->

<a id="A6.4.2"></a>
### A6.4.2 Vzhled vějíře

Tlačítko **Vzhled** v liště vějíře (v úzké liště jen ikona) otevře panel **Vzhled vějíře**. Mění, jak vějíř
vypadá, ne strom: funguje i ve stromu jen ke čtení, při sledování výzkumu a v uložené stránce.

- **Styl:**
  - **Barevný** (na obrazovku): výchozí, kresba jako dosud;
  - **Pastelový** (méně inkoustu);
  - **Starobylý** (jako dárek): sépie a pergamen, písmo Strom Serif;
  - **Černobílý** (černobílá tiskárna): odstíny šedi a vzorky (čáry, mřížka, tečky, kroužky, křížky, čárky), žádný
    šikmý. Šikmá šrafa zůstává jen opakované osobě (implex).

  Každý styl má podobu pro světlý i tmavý motiv a pro tisk.
- **Barvy rodů** (jen pro barvy **Rody**, jinak „Jen pro barvy podle rodů.“):
  - **Všechny rody**: barvy jako v [A6.4.1](#A6.4.1);
  - **Hlavní rody**: „10 největších ve vějíři barevně, ostatní šedě.“ Rod ústřední osoby je mezi hlavními vždy
    (nahradí desátý). Legenda má šedý řádek **Ostatní rody (N)**, podtitul plakátu „barvy hlavních rodů“. Barvy
    hlavních rodů a paměť barev se nemění.
- **Text ve výsečích:** **Jméno a roky** (výchozí) · **Jméno, data a místa** (narození a úmrtí s datem a místem, z
  místa jen část před první čárkou, například „* 22. 11. 1888 Kessenau“; jen kde se vejde) · **Jen jména** (o něco
  větším písmem). „Kde se text nevejde, zkrátí se.“
- **Portréty** (výchozí vypnuto): kulatý portrét; v aplikaci 3.31.0 („Ve středu, u rodičů a prarodičů“) ve středu
  a v prvních dvou prstencích, od 3.32.0 v každém prstenci (**Od aplikace 3.32.0** níž). Chráněná žijící osoba portrét nemá. Text má přednost: portrét, na který by nezbylo místo, se
  nekreslí. Během načítání panel řekne „Portréty se načítají (k / n)“; „Ve vějíři zatím nikdo nemá portrét.“
- **Tři úrovně vzhledu:**
  - **výchozí** vzhled je v **Nastavení → Vějíř** (styl, barvy rodů, text, portréty) a drží ho zařízení: „Každé
    spuštění začne s tímto vzhledem; v panelu Vzhled jde změnit jen pro aktuální práci.“ Vějíř, který ukazuje
    výchozí vzhled, změnu v Nastavení hned převezme;
  - **aktuální** vzhled z panelu platí do zavření aplikace; obnovení stránky ho drží;
  - **vzhled výstupu** (plakát, obrázek, tisk) se nepamatuje ([A6.4.3](#A6.4.3)).

  Nižší úroveň nikdy nepřepíše vyšší, jen **Uložit jako výchozí**.
<!-- zdroj 3.32.0: app:a938802d, bcdcab9e, f229be62 src/fan-chart.ts FAN_PORTRAIT_MIN_PX 32, portraitOf (každý prstenec předků i potomků, dPx < portraitMin → nic, fotka se pak ani nežádá; text výseče jako bez portrétu), opts.portrait jen pro výseče v pohledu, ne chráněná osoba · strings.ts fanLook.portraits, portraitsSub · CHANGELOG.cs.md 3.32.0 · dirigent:spec/118 K2.7, K2.8 -->
- **Patička panelu:** když se vzhled liší od výchozího, „Liší se od výchozího vzhledu.“ s **Uložit jako výchozí**
  („Uloženo jako výchozí vzhled vějíře.“) a **Vrátit výchozí**; tlačítko **Vzhled** pak nese tečku. Jinak
  „Výchozí vzhled · lze změnit v Nastavení“; odkaz otevře Nastavení u skupiny **Vějíř**.
- Další okno ([A6.8](#A6.8)) začne z aktuálního vzhledu hlavního okna a své změny drží jen u sebe.
- **Telefon:** **Barvy** a **Vzhled** jsou záložky jednoho listu zespodu; list se otevře na naposledy použité.
- **Hranice:** vějíř na stránce osoby se nemění (jen barvy pohlaví).
- **Ovládání:** lišta vějíře → **Vzhled**; **Nastavení → Vějíř**.
- **Platí od:** aplikace 3.31.0; 3.32.0: portréty v každém prstenci
- **Od aplikace 3.32.0:** **Portréty** „Předci i potomci, kde je dost místa; přiblížení ukáže další“: kulatý portrét
  ve středu a v kterékoli výseči kteréhokoli prstence, u předků i (ve vějíři oběma směry) u potomků a partnerů.
  - Portrét se nakreslí, jen kde má při současném přiblížení průměr aspoň 32 px a text výseče vedle něj řekne totéž
    co bez něj; jinak výseč portrét nemá. Text má dál přednost.
  - Přiblížení ukáže portréty vnějších prstenců; fotky se načítají jen pro výseče, které jsou vidět a portrét by
    ukázaly.
  - Na plakátu a v tisku má portrét na papíře průměr aspoň 7 mm ([A6.4.3](#A6.4.3)).

<!-- zdroj: app:53ad42f1 src/fan-look.ts (hlavička: tři úrovně, ne úprava stromu, další okno; FAN_LOOK_DEFAULT color/all/years/portraits false), storage-keys.ts FAN_STORAGE_KEYS, FAN_LOOK_SESSION_KEY · 2236bbd4 src/fan-rod-assign.ts (rodScope main: 10 největších, rod středu vždy), src/fan-colors.ts FAN_STYLES, FAN_PATTERNS (vl, hl, grid, dot, dot2, ring, plus, dash), palety světlá/tmavá/tisk · c2dc2520 src/fan-labels.ts (content years/places/names, místo před čárkou), src/fan-chart.ts portréty prstence 1–2, chránění žijící, text má přednost · 2e9d8ad0 Nastavení → Vějíř (index.html settings-group-fan, setFanDefaultLook; vějíř s výchozím vzhledem změnu převezme) · e07ed419 (stránka osoby) · strings.ts fan.look*, style*, scope*, content*, portraits*, lookDiffers, lookIsDefault, lookSaveDefault, lookResetDefault, lookSavedToast, defaultsDesc, textNote, legendOtherGrey, posterColorsMain · SPEC.md 1120-app-vejir-vzhled · spec 118 K1.1–K2.6 · CHANGELOG.cs.md 3.31.0 -->

<a id="A6.4.3"></a>
### A6.4.3 Vzhled plakátu

Dialog **Export jako plakát** (menu **Export plakátu**: SVG, PNG, Tisk / PDF) má u vějíře skupinu **Vzhled
plakátu** se stejnými volbami jako panel **Vzhled** ([A6.4.2](#A6.4.2)) a s **Náhledem**.

- Volby jsou předvyplněné vzhledem z obrazovky. „Platí jen pro tento výstup; obrazovka ani výchozí vzhled se
  nemění.“ Změněná volba nese „změněno jen pro tisk“; **Jako na obrazovce** vrátí vzhled obrazovky.
- Rody si v jiném stylu nebo barevnosti nechají barvy z obrazovky.
- Na telefonu je skupina sbalená do jednoho řádku.
- **Hranice:** vzhled výstupu se nepamatuje; další export začne znovu od vzhledu obrazovky.
- **Ovládání:** **Export plakátu** → **Vzhled plakátu**.
- **Platí od:** aplikace 3.31.0
- **Od aplikace 3.32.0:** se zapnutými **Portréty** plakát i tisk vějíře (i Ctrl+P z pohledu na list A4 na šířku)
  kreslí portrét tam, kde má na papíře průměr aspoň 7 mm; jinak platí totéž co na obrazovce ([A6.4.2](#A6.4.2)).
- **Od aplikace 3.33.0:**
  - se zapnutým **Skrýt ostatní** (jen u výběru **Předci: {osoba}**, [A6.6.2](#A6.6.2)) kreslí plakát výseče osob
    mimo výběr jako prázdné obrysy na jejich místech. Titulek, podtitul a legenda (prarodiče, rody a jejich počty)
    jmenují a počítají jen nakreslené osoby. Bez **Skrýt ostatní** je plakát jako dosud;
  - dialog **Export jako plakát** (každý pohled, ne jen vějíř) má blok **Ochrana žijících osob**. Začne výchozím režimem
    z Nastavení a drží poslední volbu, dokud je stránka otevřená ([S11.3](S11-protecting-living-people.md#S11.3)).
    Karty, patička, značka † a značky stavu jdou z chráněných dat; náhled vějíře se po změně režimu překreslí
    ([S11.4](S11-protecting-living-people.md#S11.4)). Dřív plakát jmenoval žijící celými jmény;
  - **soubor SVG** (**Export plakátu** → **SVG**) a vějíř předků v dárku ([A7.9.3](A7-book-pages-and-export.md#A7.9.3))
    pojmenují každého předka i ve výseči, kam se jméno nejmenším tiskovým písmem (6 pt) nevejde: menším písmem, až
    do jednoho bodu plakátu (0,26 mm), které se přečte po přiblížení. Přednost má křestní jméno s počátečním písmenem
    příjmení, až pak zkrácené příjmení nebo iniciály. Totéž platí pro úzký pás partnera v tvaru **Oboustranný**.
    Dřív zůstaly vnější prstence desetigeneračního půlkruhu bez jmen;
  - **Tisk / PDF**, **PNG** a **Náhled** dají jen jména, která se vejdou při 6 pt. Vějíř v dárku má i soubor PNG
    nakreslený z toho souboru SVG;
  - jména po oblouku v prvních třech prstencích čtou i starší prohlížeče SVG (SVG 1.1).
- **Od aplikace 3.35.0:** v tvaru **Oboustranný** má jméno i pás partnera, který je vodorovný nebo na svůj oblouk
  příliš úzký: po oblouku, nebo po přiblížení podél poloměru, zkrácené jako v ostatních výsečích. Platí na
  obrazovce, v uloženém vějíři i na plakátu.

<!-- zdroj 3.35.0: app:3cc07145 src/fan-chart.ts (pás partnera vedle vodorovného nebo úzkého: jméno po oblouku nebo po poloměru, žebříček zkrácení) · CHANGELOG.cs.md 3.35.0 „Vějíř“ -->

<!-- zdroj 3.33.0 SVG: app:a02dcb8a src/fan-chart.ts FAN_SVG_TEXT_FLOOR_PX 1, FanSvgOptions.textFloor (partner row lo), buildFanPosterSvg xlink:href · src/fan-labels.ts fanPrintSizes (min 6 pt), fitBelowMin (BELOW_MIN_STEP 0.9, level ≤ 6 = křestní a iniciála příjmení) · src/ui/export-image-ui.ts buildPosterOutput(look, file) jen u SVG · src/gift-package.ts giftFanPoster textFloor, PNG z téhož SVG (env.png(svg)) · src/__tests__/gift-package.test.ts (10 prstenců, 2046 výsečí se jménem) · CHANGELOG.cs.md 3.33.0 Opravy · dirigent:prace/1129-app-vejir-svg-jmena -->

<!-- zdroj 3.33.0 ochrana: app:bda4fd2c src/ui/export-image-ui.ts posterPrivacyMode, renderPosterPrivacyBlock (origin settings), posterData applyLivingPrivacy keepDeceasedSources, posterFooterMeta, markIds (jen zemřelí podle pravidla), updatePosterSheets schedulePreview · index.html poster-privacy-section -->

<!-- zdroj 3.33.0: app:d27235e5 src/fan-chart.ts keptFanModel, keptRodAssignment, renderFanPoster keepOnly · src/ui/export-image-ui.ts buildCurrentPoster (TreeRenderer.getFanKeepOnly) · src/renderer.ts getFanKeepOnly · e2e/selection-fan.spec.ts · tisk Ctrl+P z pohledu neověřen -->

<!-- zdroj 3.32.0: app:a938802d, bcdcab9e, f229be62 src/fan-chart.ts FAN_PORTRAIT_MIN_MM 7, renderFanPoster portraitMinPx = 7 mm / mmPerPx (0,26), fanPrintPortraitMinPx (A4 na šířku 277 × 0,85·190 mm, ne pod 32 px) · src/ui/fan-view.ts printing → fanPrintPortraitMinPx · dirigent:spec/118 K2.8 -->

<!-- zdroj: app:2e9d8ad0 src/ui/export-image-ui.ts (PosterLook předvyplněný z obrazovky, náhled toutéž funkcí plakátu, Jako na obrazovce, sloty rodů z obrazovky, telefon jeden řádek), src/fan-look.ts (vzhled výstupu se nepamatuje) · e2e/fan-look-output.spec.ts · strings.ts poster.menu, title, lookTitle, lookPreview, lookOnlyHere, lookAsScreen, lookChanged · SPEC.md 1120-app-vejir-vzhled · spec 118 -->

<a id="A6.5"></a>
## A6.5 Mapa

Mapa ukazuje místa událostí osob.

- **Rozsah:** **Tento pohled** (výchozí, osoby pohledu) · **Celý strom**. Od aplikace 3.31.0 je mezi nimi
  **Výběr**, osoby výběru okna ([A6.5.7](#A6.5.7)), a hlavní okno si zvolený rozsah pamatuje pro každý strom.
- **Druhy:** **Narození** · **Úmrtí** · **Sňatky** · **Ostatní události**. Výchozí jsou zapnuté všechny; volba
  se pamatuje na zařízení.
  - Křest se počítá k narození, pohřeb a kremace k úmrtí.
  - Zasnoubení, ohlášky, povolení ke sňatku a svatební smlouvy se počítají ke sňatku. Ostatní události páru jsou
    Ostatní události.
- Místo sňatku se ukáže, když je v pohledu aspoň jeden z partnerů.
- Místo se píše v nejčastějším zápisu. Obec je jeden bod i s čísly domů; místo s vlastními přesnými souřadnicemi
  zůstává samostatným bodem.
- **Migrace v čase** ukáže místa podle let a cestu předků k jedné osobě ([A6.5.3](#A6.5.3)).
- **Platí od:** mapa aplikace 1.10.0; druhy událostí a body obcí aplikace 3.21.0

<!-- zdroj: app:src/places.ts collectPlaces, groupTownPoints · src/ui/map-ui.ts (localStorage strom.map.kinds) · strings.ts map.scopeView, map.scopeTree, map.kinds · CHANGELOG.cs.md 3.21.0 · 3.31.0: app:src/settings.ts mapScopeByTree, getMapScopeForTree, setMapScopeForTree · src/ui/map-scope-ui.ts (jen hlavní okno) · spec 098 -->

<a id="A6.5.1"></a>
### A6.5.1 Odkud mapa bere polohu místa

Ve vlastním stromu (bez výzkumu) dohledá polohu míst aplikace sama, ve službě OpenStreetMap (Nominatim). Pošle jen
název místa, jak je zapsaný ve stromu, a jen se souhlasem. Ve stromu z výzkumu ztotožňuje místa výzkum
([R4](R4-places.md)).

- **Hranice:**
  - mapa hledá jen na pokyn člověka: tlačítkem **Najít N míst na mapě** ve stavovém pruhu ([A6.5.2](#A6.5.2)),
    **Zkusit znovu** po chybě, nebo u jednoho místa v okně **Místa** a v menu místa ([A6.5.10](#A6.5.10),
    [A6.5.12](#A6.5.12)). Otevření mapy ani okna **Místa** samo nic nehledá;
  - před prvním hledáním se aplikace zeptá (**Najít místa na mapě online?**, tlačítko **Najít na mapě**; do aplikace
    3.37.0 **Dohledat souřadnice online?**). Odejdou jen názvy míst, žádná jména, data ani vztahy. Nejvýš jeden dotaz
    zhruba za sekundu;
  - souřadnice se uloží do stromu: každé místo se dohledá jednou a mapa pak funguje i bez připojení;
  - automatické dohledání vezme **první výsledek** služby pro zapsaný název. Do aplikace 3.23.0 při tom stejnojmenné
    obce nerozlišilo: místo tak mohlo padnout do obce stejného jména jinde. Polohu, která do stromu nesedí, označí
    **Podezřelá poloha** (do aplikace 3.37.0 **Ověřit**, [R4.4.1](R4-places.md#R4.4.1));
  - jen místo s číslem domu, které služba nenašla, se dohledá podle obce. Z obcí toho jména se vybere ta nejblíž
    ostatním místům stromu („Obec toho jména je víckrát; vybrána ta nejblíž ostatním místům stromu.“); u místa stojí
    **Poloha podle obce**;
  - **od aplikace 3.24.0** se nejbližší obec vybírá u každého místa: když se dvě a víc obcí jmenují přesně jako
    zapsané místo (bez ohledu na velikost písmen a diakritiku), vezme se ta nejbližší středu stromu, ne první
    výsledek. Střed je medián poloh zadaných ručně nebo potvrzených **Ponechat**, když jsou aspoň 3; jinak medián
    všech poloh stromu a míst, která dohledání našlo bez pochyb. Místo s dalším určením („Lhota u Kolína“,
    „Lhota 16“), jediná obec nebo strom bez poloh dostane první výsledek jako dřív. Pořád jde o jeden dotaz na místo;
  - kontrola místa řekne, kolik obcí toho jména mapa našla („Mapa našla 3 obce toho jména a vzala tu nejbližší
    ostatním místům stromu.“); od aplikace 3.24.0, dřív vždy „dvě“;
  - poloha, která už ve stromu je, se nepřesune: dohledání hledá jen místa bez polohy. Ani sloučení s jiným stromem
    nebo souborem GEDCOM nepřepíše polohu zadanou ručně nebo potvrzenou **Ponechat**, jen doplní chybějící. Špatnou
    starší polohu jde přesunout jen ručně;
  - co se nenajde, zůstane bez polohy. Aplikace nic nehádá: „pomůže opravit zápis nebo doplnit zemi“.
- **Ovládání:** aplikace: **Nastavení → Dohledávat místa online**; v okně míst **Špatné místo? Opravit**, **Najít toto
  místo pod jiným názvem** (připojí se jen poloha, zápis ve stromu se nemění), **Použít i pro další čísla domů v …**,
  **Vyčistit osiřelá místa (n)**.
- **Proč:** dohledání míst je jediná část aplikace, která něco posílá ven; proto jen se souhlasem, jen názvy a každé
  místo jednou (komentář v kódu). Limit jednoho dotazu za sekundu je podmínka služby.
- **Platí od:** aplikace 1.10.0; **Špatné místo? Opravit** 1.10.1; **Vyčistit osiřelá místa** 2.1.0; poloha podle obce
  3.21.0; nejbližší stejnojmenná obec u každého místa a počet obcí v kontrole 3.24.0
- **Od aplikace 3.37.0:**
  - polohu, kterou mapa našla sama, zapíše strom se zdrojem **Mapa (OpenStreetMap)** a mapa ji kreslí obrysovým
    bodem, dokud ji nikdo nepotvrdí ([A6.5.9](#A6.5.9)). Do středu stromu se počítají i polohy **Vybráno z mapy**;
  - místa, která mapa nenašla, si strom pamatuje jako **Mapa nenašla** ([A6.5.11](#A6.5.11));
  - po hledání oznámení řekne, kolik míst mapa našla, kolik z více obcí stejného jména a kolik nenašla („Mapa našla
    12 míst, 2 z nich z více obcí stejného jména. 3 místa nenašla.“). Když mapa něco nenašla nebo vybírala z více
    obcí, nabídne **Zkontrolovat ›**: otevře okno **Místa** s čipem **K rozhodnutí**. Jinak nabídne **Místa**.

<!-- zdroj 3.37.0: app:721227fd, a53a05b6, 9bf77959 (ověřeno na 9acab771) src/ui/map-ui.ts startGeocoding (jen mapBarAction('geocode') a busy.retry), confirmGeocoding (consentTitle, consentConfirm, consentBody podle výzkumu), stampedGeo 'map', markPlacesMissed, geocodeDone (multi), geocodeCheck → filter decide · src/geocode.ts isPersonsGeo (hand, pick, keptAt) · src/ui/places-identify-ui.ts run · strings.ts map.consentTitle, consentConfirm, geocodeDone, geocodeCheck -->
<!-- zdroj: app:src/geocode.ts hlavička, REQUEST_INTERVAL_MS=1100, geocodePlace (limit 1, parseGeocodeResponse první výsledek), geocodeTown/pickTownHit nearestTo (od v3.21.0), geocodePlaces townFallback · app:src/strings.ts map.consentTitle, consentBody, settingLabel, wrongSpot (v1.10.1), searchLabel, attachOnly, useForOthers, cleanOrphans (v2.1.0), nearestTown, byTown, doneWithMisses · FB podnět 2026-11-04 (stejnojmenná obec) · od 3.24.0: geocode.ts treeCenter (medián, PERSONS_CENTER_MIN=3), sameNamedTowns, pickPlaceHit (townChoices), buildGeocodeUrl limit · place-check.ts multi count · strings.ts checkMulti(n) · merge-executor test (ruční poloha zůstane) · commit 046967d -->

<a id="A6.5.2"></a>
### A6.5.2 Místa mimo mapu dohledat ve výzkumu

U stromu s výzkumem nabízí stavový pruh mapy místa bez polohy k dohledání ve výzkumu ([R4.4](R4-places.md#R4.4)).
Tlačítko otevře okno **Místa** s náhledem; do fronty výzkumu jdou místa až po **Zařadit**.

- **Stavový pruh:**
  - dokud mapa nehledala všechna místa bez polohy v rozsahu: „N míst na mapě, K bez polohy.“, **⌖ Najít K míst na
    mapě**, u stromu s výzkumem **Dohledat ve výzkumu** a **Místa**. Pod tlačítky tichý řádek „Mapa hledá hned
    a zdarma, výzkum při svém běhu.“;
  - když už mapa hledala všechna místa bez polohy ([A6.5.11](#A6.5.11)): „N míst na mapě · K mapa nenašla“,
    u stromu s výzkumem **Dohledat ve výzkumu (n)** a „? N k potvrzení ›“ (otevře **Čeká** v panelu výzkumu), pak
    **Místa**. **Najít … na mapě** tam už není;
  - **Místa** je v pruhu vždy, i když je všechno na mapě.
- **Hranice:**
  - **Dohledat ve výzkumu** je jen u stromu s výzkumem na počítači, kde výzkum běží, a jen když je co dohledat: místo
    bez polohy (**Zatím nehledáno**, **Mapa nenašla**) nebo **Výzkum neurčil**, které ještě není ve frontě,
    nepracuje se na něm a nečeká na odpověď;
  - okno **Místa** ukáže náhled „Dohledat ve výzkumu N míst mimo mapu“. Před **Zařadit N míst** se nic nezařadí
    a žádné místo se nezařadí dvakrát;
  - na jiném počítači a na telefonu tlačítko není a tichý řádek řekne „Výzkum dohledává na počítači, kde běží.“;
    v okně bez otevřeného hlavního okna „Akce výzkumu jdou přes hlavní okno aplikace; hlavní okno teď není
    otevřené.“; se starším výzkumem „Tato verze výzkumu místa ještě nedohledává; stav míst z výzkumu je vidět.“;
  - při sledování výzkumu na mapě ([S4.1.3](S4-research-from-the-app.md#S4.1.3)) řádek „… – bez polohy na
    mapě“ nabízí **Otevřít v Místech** a na počítači s výzkumem **Dohledat ve výzkumu**: zařadí to jedno místo
    hned, bez náhledu; zařazení jde vrátit v oznámení. Jinde je pod řádky stejný tichý řádek jako v pruhu.
- **Ovládání:** aplikace: mapa → stavový pruh → **Dohledat ve výzkumu**, po hledání mapou **Dohledat ve výzkumu
  (n)** → okno **Místa** → **Zařadit N míst**.
- **Platí od:** aplikace 3.25.0
- **Od aplikace 3.37.0:** tlačítko **Ve výzkumu** se jmenuje **Dohledat ve výzkumu** a dohledání mapou **Najít
  K míst na mapě**; pruh má tichý řádek. Stav po hledání zůstane i po novém otevření stromu, protože strom si
  pamatuje, co mapa nenašla. Na jiném počítači a na telefonu místo vysvětlujícího okna řekne totéž tichý řádek.
  Při sledování nabízí řádek místa bez polohy **Otevřít v Místech** místo **Dohledat polohu**.
- **Od aplikace 3.44.0 (výzkum 1.49.0):** **Dohledat ve výzkumu** a **Prověřit ve výzkumu** jdou i ze spárovaného
  zařízení ([S5.12](S5-phone.md#S5.12)).

<!-- zdroj 3.44.0: app:c733ec9f src/research-link.ts DEVICE_ALLOWS places-queue, places-check, places-unqueue: true · dirigent:spec/157 K3.7 -->

<!-- zdroj 3.37.0: app:9bf77959, 43f85293 (ověřeno na 9acab771) src/place-actions.ts mapBarState (after = missingTried >= missing) · src/ui/map-ui.ts renderMapStatus (look jen stepAccess ok, stavy none/missed/undet; confirm jen po hledání; barSub, mapBarAwayLine), map-follow-ui.ts (map.locate, mapFollowAwayHtml) · strings.ts map.lookUp, missing, barSub, barSubAway, places.onMap.notFound, lookResearch, lookResearchShort, confirm; places.dialog.mainClosed, steps.old; map.locate (v3.36.0 „Dohledat polohu“) -->
<!-- zdroj: app:src/ui/map-ui.ts (stavový pruh, lookResearch, lookable), src/ui/place-actions.ts, src/ui/places-research-ui.ts (bulkLook, bulkLookHead, bulkLookGo, nic dvakrát), src/ui/map-follow-ui.ts (noCoords + places.research.look, Undo) · strings.ts map.onMap.notFound, lookResearch, lookResearchShort, lookResearchTitle, confirm; places.dialog.elsewhere, phoneLine, oldResearch · CHANGELOG.cs.md 3.25.0 · commit 2246ca28 · spec 058 -->

<a id="A6.5.3"></a>
### A6.5.3 Migrace v čase

**Migrace v čase** ukazuje místa podle let. Posuvník v liště pod mapou určí rok a mapa ukáže místa, která do toho
roku přibyla, a čáry stěhování rodu.

- **Hranice:**
  - na liště jsou jen místa s rokem a polohou. Místa s polohou, ale bez data stavový pruh spočítá („N míst bez data
    se na časové ose nezobrazuje.“);
  - lišta jde od nejstaršího po nejmladší rok míst v rozsahu (**Tento pohled** / **Celý strom**) a zapnutých druhů
    ([A6.5](#A6.5)). Bez datovaných míst režim zapnout nejde;
  - bod, kde se něco stalo v posledních deseti letech před zvoleným rokem, je zvýrazněný;
  - čára vede z místa narození rodiče do místa narození dítěte, když obě mají rok a polohu a liší se. Sourozenci se
    stejnou cestou mají jednu čáru. Čára s věkem dítěte bledne, po 60 letech na 15 %. Kreslí se jen čáry s koncem
    u výřezu mapy, nejvýš 400. Bez druhu **Narození** se čáry nekreslí („Cesta rodu jen s Narozeními.“);
  - **Přehrát** posouvá rok zhruba po 120 ms až k poslednímu roku. Na posledním roce začne **Přehrát** znovu od
    začátku.
- **Od aplikace 3.28.0:**
  - tlačítko **◷ V čase** má u ikony i text;
  - mapa nabídne režim jednou: dokud nebyl zapnutý a strom má aspoň dvě datovaná místa s polohou, stojí u tlačítka
    karta **Migrace v čase** („Přehraje, jak se rody stěhovaly, a ukáže cestu předků k jedné osobě.“). **Vyzkoušet**
    režim zapne, **Teď ne** kartu zavře. Po kterékoli z obou se karta na tomto zařízení už neukáže;
  - klávesy na posuvníku: šipky o rok, PageUp a PageDown o 10 let, Home a End na začátek a konec. Mezerník kdekoli
    na mapě (mimo pole a tlačítka) přehraje nebo pozastaví. Ruční posun přehrávání pozastaví;
  - v režimu jde vybrat osobu, ke které vede cesta jejích předků ([A6.5.4](#A6.5.4));
  - **Přehrát** a **Pozastavit** mají stejnou šířku (delšího z obou slov v daném jazyce), takže se posuvník, jeho
    značky ani rok při spuštění a zastavení neposunou. Telefon má jen ikonu.
- **Ovládání:** aplikace: mapa → **◷ V čase** (**Migrace v čase**) → posuvník, **Přehrát** / **Pozastavit**.
- **Platí od:** aplikace 2.4.0; druhy míst 3.21.0; text tlačítka, jednorázová nabídka, klávesy a stálá šířka
  **Přehrát** 3.28.0

<!-- zdroj: app:src/map-time.ts collectDatedPlacePoints (undatedPlaceCount, minYear/maxYear) · src/ui/map-ui.ts drawMapTimeLayer (fresh = posledních 10 let, slice(0, 400) s koncem u výřezu), mapMigrationSegments (místa narození rodič → dítě, opacity max(0.15, 1 − věk/60·0.85), bez Narození nic), toggleMapTimePlay (setInterval 120, na konci od začátku), renderMapTimeTip / dismissMapTimeTip (strom.map.timeTipSeen, ≥ 2 datovaná místa s polohou, podklad mapy potvrzený), klávesy na posuvníku a mezerník (setMapTimeYear pozastaví) · strings.ts map.timeMode, timeModeShort, timeModeEmpty, timePlay, timePause, timeUndated, noFamilyPath, timeTipTitle, timeTipText, timeTipTry, timeTipLater · Migrace v čase od v2.4.0 (app 44a903bc) · 3.28.0: app 34e82d43, cce82a89 (app:81f2adf0) · CHANGELOG.cs.md 3.21.0, 3.28.0 · spec 054 P2 · stálá šířka Přehrát/Pozastavit: app 35ed67f9 src/ui/map-ui.ts (obě slova v jedné buňce, map-time-play-word), index.html .map-time-play-text -->

<a id="A6.5.4"></a>
### A6.5.4 Cesta předků k osobě

V Migraci v čase jde vybrat jednu osobu. Mapa pak ukáže jen její přímé předky, čáry od každého předka k jeho
dítěti až k vybrané osobě a lišta končí u ní.

- **Hranice:**
  - předkové jsou rodiče, jejich rodiče a dál, nejvýš 30 generací. Rodiče se berou jako ve Vějíři
    ([A6.4](#A6.4)). Zástupný druhý rodič rodiny s jedním rodičem předkem není: jeho větev je neznámá;
  - předek, ke kterému vede víc cest (implex), je na mapě jeden bod, ale počítá se v každé větvi, do které patří.
    Ve stejné větvi se jeho předkové nerozvíjejí podruhé;
  - předek stojí na místě narození, bez něj na místě křtu, bez něj na prvním datovaném bydlišti; vždy jen na místě
    s polohou. Jeho rok je rok narození, bez něj rok křtu, bez něj rok toho místa. Předek bez roku nebo bez místa
    s polohou na liště není: legenda ho spočítá a **Seznam ›** ho jmenuje s tím, co chybí (**bez data narození**,
    **bez místa**, **bez data a místa**) a **Stránka osoby ›** ([A6.5.5](#A6.5.5));
  - vybraná osoba stojí stejně. Je to cíl: kroužek „◎ cíl: jméno“, na konci lišty plný kroužek „◎ jméno · rok“
    (u místa křtu „· křest rok“, u bydliště „· bydliště rok“). Cíl bez místa na mapě se nekreslí a na konci lišty
    stojí „… nemá místo na mapě.“;
  - lišta jde od roku nejstaršího předka na mapě do pozdějšího z roků posledního předka a cíle;
  - cesta bere předky z celého stromu: místo rozsahu stojí čip s osobou, po zrušení cesty se rozsah vrátí.
    Druhy míst se na cestu nevztahují. Bod obce sbírá i její domy jako bez cesty;
  - bublina místa ukáže jen lidi cesty na tom místě, předky do zvoleného roku a cíl, se štítky jejich rodů;
  - po výběru osoby se mapa jednou posune a přiblíží na celou cestu, pak se sama nehýbe (výjimka na konci
    přehrávání, [A6.5.6](#A6.5.6));
  - čar je nejvýš 400 jako bez cesty. Když jich je víc, mají přednost: kmen (rodiče a prarodiče), čáry z posledních
    10 let, bližší generace, konec ve výřezu mapy, delší čára. Legenda to řekne („Ukázáno N z M čar“, „Přednost
    mají bližší generace a čáry, které právě přibyly.“);
  - vypnutí **V čase** cestu jen skryje. Po zapnutí se vrátí a běží od prvního roku. Zruší ji **×** na čipu;
  - nové okno s mapou ([A6.8](#A6.8)) převezme osobu cesty, čtvrtiny nebo osminy a barvy rodů.
- **Výběr osoby:** **Cesta k osobě** hledá v celém stromu („Jméno, příjmení nebo rok“), nejvýš 30 osob. Prázdné
  pole ukáže ústřední osobu (**Naposledy zaměřená**). U každé osoby stojí, kolik jejích předků je na mapě; osoba bez
  nich je zašedlá („předkové zatím bez míst na mapě“) a vybrat nejde. Na telefonu a dotykové obrazovce se výběr
  otevře jako list zespodu. Když žádný předek na mapě není, lišta řekne „Předkové zatím nemají místa na mapě.“
  a nabídne **Vybrat jinou osobu**.
- **Ovládání:** aplikace:
  - mapa → **◷ V čase** → v liště **◎ Cesta k osobě…** → osoba. Čip **◎ Cesta k:** jméno otevře výběr znovu
    (**Změnit osobu**), **×** cestu zruší (**Zrušit cestu**);
  - v bublině místa klik na osobu → **◎ Cesta k této osobě** (vedle **Stránka osoby ›**), i bez vybrané osoby;
  - na stránce osoby **◎ Cesta předků na mapě ›** ([A7.6](A7-book-pages-and-export.md#A7.6)): stránka se zavře,
    mapa ukáže cestu od prvního roku a oznámení nabídne **‹ Zpět na stránku osoby**. Odkaz je v oddílu **Místa
    života**. Osoba s nejvýš jedním vlastním místem tento oddíl nemá; když má předky na mapě, stojí odkaz na vlastním
    řádku tam, kde by oddíl byl. Když osoba předky má, ale žádný není na mapě, je odkaz zašedlý („Předkové zatím
    nemají místa na mapě.“) a jen v oddílu **Místa života**. Bez předků ve stromu odkaz není.
- **Platí od:** aplikace 3.28.0
- **Od aplikace 3.39.0:**
  - **◎ Cesta k osobě…** stojí i mimo režim V čase, pod tlačítkem **◷ V čase** (telefon: **◎ Cesta** za druhy míst),
    dokud má strom předka na mapě a cesta není zvolená. Vlastní tlačítko cesty v liště zmizelo;
  - bublina místa vypisuje své lidi jako řádky; rozbalený řádek nabídne **Stránka osoby ›**, **◎ Cesta k této
    osobě** a **Ukázat ve stromu ›** (osoba v rodinném pohledu). Bublina domu stejně;
  - zvolená cesta se otevře s lištou na konci v plných barvách. Čáry blednou a body jsou čerstvé jen při přehrávání
    a před koncem lišty; popisek pod posuvníkem pak nabídne **Na konec ›**;
  - V čase nemá stavový pruh: lišta stojí u dolního okraje mapy a její první řádek říká, co je potřeba (dohledávání
    míst se **Zrušit**, osoba cesty mimo výběr, cesta rodu jen s druhem **Narození** se **Zapnout Narození**, místa
    bez data s **Místa ›**). Pata legendy spočítá místa předků bez polohy („3 místa předků nemají polohu.“)
    s **Místa ›**;
  - cesta může vést po domech předků ([A6.5.13](#A6.5.13)).

<!-- zdroj 3.39.0: app:bd81f47b src/ui/map-path-ui.ts (vstup pod V čase, hasAncestorOnMap, pathFades, Přehrát na konci překreslí, timeToEnd), src/ui/map-ui.ts (.is-time bez stavového pruhu, první řádek lišty), bublina místa: řádky osob s pathThisPerson, popupShowInTree (app:2cf8bb41), pathUnlocatedPlaces · strings.ts map.pathPick, pathPickShort, timeToEnd, timeBirthsOn, pathNoLocation, popupShowInTree · CHANGELOG.cs.md 3.39.0 „Cesta předků i mimo V čase a po domech“ · dirigent:spec/145 T19 -->

<!-- zdroj: app:src/map-lines.ts buildPathModel (maxGen 30, fatherMother přes parentSlots jako vějíř, isPlaceholder není předek, implex záznam na cestu, expanded podle osoby a větve), placeOf (narození → křest → první datované bydliště, jen s polohou; rok narození → křest → místa), missing (date/place/both), yearFrom/yearTo, links, pathSegments (PATH_LINE_CAP 400, pořadí kmen, fresh < 10 let, generace, výřez, délka) · src/ui/map-path-ui.ts (mapEffectiveScope celý strom, čip místo rozsahu, clearMapPath vrátí rozsah, jednorázový výřez framed, cíl čárkovaný → plný, pathTargetNoPlace, pathNoAncestors + pathOtherPerson) · src/person-picker.ts PathPersonPicker (limit 30, recentId = ústřední osoba, onMapCount 0 = aria-disabled, celý strom) · src/ui/map-lines-legend-ui.ts mapPathBubbleParts · src/ui/map-ui.ts showMapPathPlace, toggleMapTime (vypnutí skryje, zapnutí od začátku) · src/ui/person-page-ui.ts personPageMapPath (on/off/null), openPersonPageMapPath (toast map-path-back) · src/person-page-map.ts (pp-map-path, aria-disabled, jen v okně aplikace; mapPathRowHtml vlastní řádek bez oddílu Místa života jen pro mapPath on, app caea192a) · src/person-page.ts mapPathRow · src/windows/view-window-state.ts MapTimeState path, mode, colors · strings.ts map.pathPick, pathPickTitle, pathPickPlaceholder, pathPickRecent, pathPickOnMap, pathPickNone, pathChip, pathChange, pathClear, pathFromPage, pathThisPerson, pathBackToPage, pathGoal, pathGoalEnd, pathTargetNoPlace, pathNoAncestors, pathOtherPerson, linesCut, linesCutWhy, missingDate, missingPlace, missingBoth · app 388e5a87, b01693bc, 5853882e, 34e82d43 (app:81f2adf0) · dirigent:prace/1113-app-mapa-rody-v-case · ZADANI_UIX_mapa-rody-v-case D3, D4 (ponechat) · spec 054 K2.1, P2 · CHANGELOG.cs.md 3.28.0 -->

<a id="A6.5.5"></a>
### A6.5.5 Barvy rodů a legenda Rody

Cesta předků je barevná podle rodů. Rod je tu větev jednoho prarodiče (čtvrtina) nebo jednoho praprarodiče
(osmina) vybrané osoby, pojmenovaná jeho příjmením za svobodna. Není to rod podle příjmení
([A4](A4-surnames-and-families.md)).

- **Hranice:**
  - čtvrtiny jsou otcův otec, otcova matka, matčin otec a matčina matka, ve stejných odstínech jako barvy **Linie**
    ve Vějíři ([A6.4](#A6.4)). Každá čtvrtina má i vlastní vzor čáry (první plnou), takže se rody rozliší i při
    slabším barvocitu. Dvě čtvrtiny téže strany (modrá a modrozelená otcovy, růžová a malinová matčiny) se liší
    světlostí i vzorem. Světlý a tmavý vzhled mají vlastní odstíny;
  - osmina má barvu své čtvrtiny, druhá osmina téže čtvrtiny tmavší odstín. Číslo osminy (1–8) stojí na nejdelší
    viditelné čáře každé osminy;
  - čáry od rodičů a prarodičů jsou kmen: barvou textu a širší. Body rodičů mají barvu kmene, body prarodičů barvu
    své čtvrtiny. Bod, kde se potkává víc rodů, má barvy všech;
  - čára z posledních 10 let je širší. Starší čáry blednou, nejvýš na 55 %, aby byla na konci vidět celá cesta;
  - příjmení rodu je rodné příjmení prarodiče nebo praprarodiče; bez příjmení jeho křestní jméno.
- **Legenda Rody** (vpravo pod ovládáním mapy, když je na mapě aspoň jeden předek):
  - **Čtvrtiny** · **Osminy**. **Osminy** jdou zvolit, když strom zná aspoň dvě osminy;
  - řádek rodu: vzor čáry, příjmení, vztah a počet předků na mapě („otcův otec · 12 předků“). V osminách stojí
    řádky pod nadpisem své čtvrtiny („1 · příjmení“). Neznámý prarodič má řádek bez barvy („otcova matka –
    neznámá“). Rod, jehož žádný předek na liště není (všichni bez data nebo místa), má řádek tlumený jako neznámý,
    s prázdným čárkovaným vzorkem a „mimo lištu“ místo počtu („otcova matka · mimo lištu“); zvýraznit ani připnout
    nejde. Poslední řádek je **Kmen: rodiče a prarodiče**;
  - najetí na řádek rod na chvíli zvýrazní, klik ho připne a ostatní rody utlumí. Esc nebo druhý klik připnutí
    zruší, přepnutí čtvrtin a osmin taky;
  - pod řádky stojí: první osoba ve dvou větvích („↻ jméno (rok) je ve dvou větvích: … a ….“), ořez velkého stromu
    ([A6.5.4](#A6.5.4)), předkové mimo lištu („N předků bez data nebo místa na liště není.“ a **Seznam ›**,
    seznam **Předkové mimo lištu**) a **Bez barev rodů**;
  - **Bez barev rodů** nakreslí celou cestu jednou barvou a skryje řádky rodů. Kmen zůstane širší a osoba
    zůstane vybraná;
  - **▴** (**Sbalit**) složí legendu do čipu „Rody (N)“ s barvami rodů. Mapa se tím neposune.
- **Telefon:** legenda se otevře jako list zespodu z čipu **Rody (N)** nad lištou, **Seznam ›** také. Otevřený je
  vždy jen jeden list (legenda, seznam, bublina nebo výběr osoby). Telefon na šířku má čip v horní řadě.
- **Ovládání:** aplikace: mapa → **◷ V čase** → cesta k osobě ([A6.5.4](#A6.5.4)) → legenda **Rody**.
- **Platí od:** aplikace 3.28.0
- **Od aplikace 3.30.0:** čtvrtiny v odstínech **Značení linií** ([A6.1.5](#A6.1.5)): otcova strana modrá
  a modrozelená, matčina růžová a malinová. Do 3.29.0 jiné odstíny.
- **Od aplikace 3.36.0:** vedle **Čtvrtiny** · **Osminy** je **Všechny** (bublina „Barva pro každý rod“): každý rod
  má barvu rodu z vějíře, jako barvy **Rody** ve vějíři ([A6.4.1](#A6.4.1)). Legenda vypíše nejvýš 10 rodů podle
  počtu předků na mapě s počtem, ostatní v řádku „Ostatní · N rodů“, předkové bez rodu v řádku **Bez rodu**. Kmen
  zůstane kmenem. Volba se pamatuje na zařízení; výchozí zůstávají **Čtvrtiny**.
- **Od aplikace 3.39.0 – zvýraznit, skrýt a nechat jeden rod:**
  - připnutý rod už řádky legendy nešedí. Na mapě se ostatní rody utlumí (kmen a body méně) a pod nadpisem stojí
    řádek „Zvýrazněn rod Horák · **Jen tento rod** · **Zrušit** ×“;
  - každý řádek rodu má zaškrtávátko: odškrtnutý rod zmizí z mapy, z bublin, značek i z přehrávání; lišta drží roky
    celé cesty a mapa se nepřesune. Kmen zůstane vždy, při skrytém rodu tenčí („zůstává vždy, tence“);
  - **Jen tento rod** (u řádku při najetí, na dotykové obrazovce v řádku stavu) skryje ostatní a zarámuje mapu na
    zbytek. **Všechny rody** vrátí všechny a zarámuje celou cestu. Řádek „Ostatní · N rodů“ se rozbalí do svých rodů
    a má vlastní zaškrtávátko;
  - sbalená legenda a telefon nesou stav v čipu („jen Horák“, „Ukázány 2 ze 13“, jméno zvýrazněného rodu) s **×**
    vedle;
  - jiná osoba, jiné barvení nebo **Bez barev rodů** ukáže zase všechny rody;
  - pata legendy jde v pořadí: domy, implex, ořez, předkové mimo lištu, místa bez polohy, **Bez barev rodů**. Při
    cestě po domech ([A6.5.13](#A6.5.13)) jmenuje řádek rodu jeho hlavní dům („hlavní dům …“).

<!-- zdroj 3.39.0: app:106d41d8 src/map-lines.ts filterPathModel, src/map-line-colors.ts LINE_FOCUS_DIM (0.35, kmen a body 0.5), tenký kmen, src/ui/map-lines-legend-ui.ts (stav, zaškrtávátka, Jen tento rod, Všechny rody, Ostatní, čip, pořadí paty, hlavní dům) · strings.ts map.linesPinned, linesOnly, linesOnlyShort, linesUnpin, linesShown, linesAllRods, linesShowRod, linesChipOnly, linesChipShown, linesHouseMain, linesTrunkStays, fan.legendOther · CHANGELOG.cs.md 3.39.0 · dirigent:spec/145 T19 doplnění 15. 12. -->

<!-- zdroj 3.36.0: app:8ff70452 src/map-line-colors.ts (all: barva rodu z fan-rod-assign), src/ui/map-ui.ts legenda (10 řádků, fan.legendOther, linesNoRod), localStorage · strings.ts map.linesAll, linesAllTitle, linesNoRod, fan.legendOther · dirigent:spec/166 C34 -->

<!-- zdroj: app:src/map-line-colors.ts (LINE_HUE z fan-colors.ts jako vějíř Linie, tabulka OKLCH světlý/tmavý, QUARTER_DASH, lineCap, LINE_WIDTH base 3 / fresh 4 / trunk 4.5, pathLineOpacity max(0.55, 1 − věk/60·0.45), LINE_FOCUS_DIM, pointFill, lineSwatch; hlavička: dvojice 50↔95 a 215↔320 se liší světlostí i vzorem; app:cecd72a4 LINE_HUE 258/232/352/5, tabulka OKLCH q0–q3, e1–e7 (dvojice téže strany se liší světlostí)) · src/map-lines.ts lineClassOf (gen ≤ 2 kmen), pointClassOf (rodiče kmen), branchSurname (rodné příjmení, jinak křestní), quarters/eighths · src/ui/map-path-ui.ts drawMapPathLayer (čísla osmin na nejdelší viditelné čáře, LEGEND_WIDTH) · src/ui/map-lines-legend-ui.ts mapLinesLegendHtml (eighthsOff < 2 známé osminy, řádky, neznámý, kmen, pata), mapLinesImplexText, toggleMapLineFocus, setMapLineHover, setMapLineMode (připnutí pryč), setMapLineColors, setMapLegendCollapsed, openMapLinesSheet / closeMapLinesSheets, mapLinesUndatedHtml, offTimeline (count 0: is-unknown, is-off-timeline, swatch is-empty, app caea192a) · strings.ts map.linesOffTimeline, map.linesTitle, linesChip, linesQuarters, linesEighths, linesCollapse, linesRow, linesUnknown, linesTrunk, linesOff, linesImplex, pathUndated, pathUndatedList, pathUndatedTitle, lineE8–lineE15; fan.lineFatherFather… · app 388e5a87, b01693bc, 5853882e, 8e27df4a, 34e82d43 (app:81f2adf0) · spec 054 K1.1, K1.2 · CHANGELOG.cs.md 3.28.0 -->

<a id="A6.5.6"></a>
### A6.5.6 Přehrát cestu k osobě

S vybranou osobou projde **Přehrát** celou lištu za 24 sekund, od nejstaršího předka k vybrané osobě.

- **Hranice:**
  - rok po roku, žádný se nepřeskočí. Rok, ve kterém přibyl předek nebo cíl, trvá pětkrát déle než rok bez nich;
  - přehrávání skončí u cíle. Další **Přehrát** začne od začátku;
  - pozastaví ho **Pozastavit**, posuvník, klávesy ([A6.5.3](#A6.5.3)) i značka nad posuvníkem;
  - značky nad posuvníkem: každá známá čtvrtina v roce svého nejstaršího předka na mapě, v barvě rodu („příjmení:
    nejstarší předek rok“), a cíl na konci. Klik na značku skočí na její rok;
  - řádek pod posuvníkem říká, co naposledy přibylo: „rok · jméno · místo rodiče → místo“ se vzorkem barvy rodu,
    cíl tučně. Přibylo-li v jednom roce víc osob, ukáže cíl, jinak osobu z nejbližší generace. Čtečka obrazovky
    řádek přečte při změně. Bez vybrané osoby řádek není a věta o místech bez data zůstává ve stavovém pruhu;
  - mapa se při přehrávání nehýbe. Jen když ji od výběru osoby nikdo neposunul ani nepřiblížil a cíl je na konci
    mimo dohled, posune se k němu jednou;
  - na telefonu je **▶** bez textu a lišta v jedné řadě.
- **Ovládání:** aplikace: mapa → **◷ V čase** → cesta k osobě ([A6.5.4](#A6.5.4)) → **Přehrát**.
- **Platí od:** aplikace 3.28.0

<!-- zdroj: app:src/map-lines.ts pathPlaySchedule (PATH_PLAY_MS 24000, PATH_EVENT_WEIGHT 5, krok rok, součet 24 000), pathAddedIn (nejbližší generace, pak rel, cíl poslední), pathLastAdded · src/ui/map-path-ui.ts playMapPath (konec u cíle), panMapToPathEnd (framed, jednou), renderMapTimeMarks (čtvrtiny podle firstYear, cíl), renderMapTimeCaption (cíl, jinak items[0]; aria-live, aria-valuetext; bez cesty skryto) · src/ui/map-ui.ts toggleMapTimePlay (na konci od začátku), setMapTimeYear (pozastaví), značky → setMapTimeYear · strings.ts map.timeMarkTitle, pathGoalEnd · app cce82a89, 34e82d43 (app:81f2adf0) · ZADANI_UIX_mapa-rody-v-case D5 (ponechat) · spec 054 K2.2 · CHANGELOG.cs.md 3.28.0 -->

<a id="A6.5.7"></a>
### A6.5.7 Mapa s rozsahem Výběr

S rozsahem **Výběr** mapa pracuje jen s osobami výběru okna ([A6.6](#A6.6)).

- **Co se počítá z výběru:** body míst, počty v liště, místa k dohledání ve výzkumu ([A6.5.2](#A6.5.2)), **Migrace
  v čase** i s rozsahem let ([A6.5.3](#A6.5.3)) a cesta předků ([A6.5.4](#A6.5.4)).
- **Díl Výběr** v přepínači rozsahu nese jméno výběru a počet osob („Rod Horák · 14“); okno bez výběru má jen
  **Výběr ▾**. Klik na díl, který zvolený není, rozsah hned přepne. Klik na zvolený díl nebo na díl bez výběru otevře
  nabídku výběru ([A6.6](#A6.6)). Výběr zvolený na mapě je výběr okna: Rodina ho pak zvýrazní.
- **Místo s osobami mimo výběr:** panel místa ukáže jen osoby výběru a pod nimi „a {n} osob mimo výběr ·“
  s **Celý strom** (přepne rozsah). Sňatek, ze kterého je ve výběru jen jeden partner, se na mapě ukáže; v panelu je
  jen ten partner.
- **Hledání osoby na mapě:** osoba mimo výběr má ve výsledku štítek „mimo výběr“ a odkaz **Ukázat v celém stromu**
  (přepne rozsah na **Celý strom**).
- **Cesta k osobě:** výběr osoby cesty nabízí jen osoby výběru. Když je cíl cesty mimo výběr, čip cesty je ztlumený
  s „· mimo výběr“, cesta se nekreslí a lišta řekne „Osoba cesty je mimo výběr – cesta se neukazuje.“
- **Prázdný výběr:** uprostřed mapy „Výběr je prázdný.“; výběr, z něhož nikdo nemá místo: „Z výběru zatím nikdo nemá
  místo.“ s odkazem na osoby bez místa ([A6.5.8](#A6.5.8)). Stavová lišta se pak neukazuje.
- **Zrušení nebo zánik výběru** vrátí rozsah na **Tento pohled**. Rozsah **Výběr** zapamatovaný pro strom platí,
  jen když okno po otevření stromu výběr má.
- **Okno Místa** otevřené z mapy má týž přepínač rozsahu (díl **Výběr** jen, když okno výběr má) a mění rozsah mapy
  i seznam míst. Otevřené odjinud ukazuje místa celého stromu.
- **Telefon:** místo přepínače je tlačítko **Rozsah: {jméno} ▾** vedle druhů událostí. Otevře list **Rozsah**: oddíl
  **Rozsah mapy** (tři rozsahy s počty osob), **Změnit výběr** (nejvýš 5 výběrů: rody, předci ústřední osoby,
  seznamy) a **Všechny výběry…** (celá nabídka výběru). Telefon otočený na šířku má přepínač jako počítač.
- **Ovládání:** aplikace: mapa → přepínač rozsahu **Tento pohled** · **Výběr** · **Celý strom** (telefon **Rozsah:
  … ▾**); **Na mapě** u seznamu osob ([A11.3](A11-lists-of-people.md#A11.3)) a v **⋯** Tabulky ([A6.7.19](#A6.7.19)).
- **Platí od:** aplikace 3.31.0
- **Od aplikace 3.36.0:** mezi rychlými výběry **Změnit výběr** listu **Rozsah** je „Rodina osoby: {ústřední osoba}“
  před předky. Výběr rodiny má v listu jméno s kruhem a blok s kruhem, **Změnit…**, **Upravit…** a **Zrušit výběr**
  ([A6.6.5](#A6.6.5)).

<!-- zdroj: app:src/map-scope.ts mapScopePersonIds · src/ui/map-ui.ts mapScopePersons (body, počty, mapMissingPlaces, mapTimeHarvest, map-lines) · src/ui/map-scope-ui.ts (díl Výběr: nezvolený → rozsah hned, zvolený nebo bez výběru → nabídka; vyprázdnění selEmpty / selNoPlaces; mimo výběr popupOutside, popupWhole, outside, showInTree; zrušený / zaniklý výběr → 'view'; zapamatovaný 'sel' jen s výběrem; list Rozsah s selectionQuickRows(5)) · src/ui/selection-picker-ui.ts selectionQuickRows (2 rody, předci, seznamy, další rody) · src/places.ts collectPlaces (fact.persons.filter(kept): sňatek jen s osobou výběru) · src/ui/map-path-ui.ts (osoby cesty z výběru, pathOutside) · src/ui/places-manager-ui.ts (rozsah okna Místa jen z mapy) · strings.ts map.scopeSel, scopeSelNamed, scopeAria, scopeGroup, scopeBtn, scopeSheet, scopeSheetSec, scopeViewHint, scopeChange, scopeAll, selEmpty, selNoPlaces, selUnplacedLink, outside, showInTree, popupOutside, popupWhole, popupSelCount, pathOutside · app:90c09692, 95752f6d, 74d3a34e · ZADANI_DEV_vyber-osob §3, §4, §10 · spec 098 (spec 120 K1.1–K1.3) · dirigent:test/vysledek-1121-app-098-vyber-p1.md -->

<a id="A6.5.8"></a>
### A6.5.8 Osoby výběru bez místa

V rozsahu **Výběr** má stavová lišta mapy druhý řádek „{n} osob z výběru nemá žádné místo ›“, když aspoň jedna osoba
výběru nemá místo v žádném druhu mapy (narození, úmrtí, sňatek nebo rozvod, ostatní události osoby i páru). Místo bez
souřadnic se počítá jako místo.

- Klik otevře **Tabulku** s osobami výběru a se zapnutým čipem **Bez místa** ([A6.7.6](#A6.7.6)): u seznamu v rozsahu
  toho seznamu, u jiného výběru v rozsahu „Výběr: {jméno}“ ([A6.7.19](#A6.7.19)). Čip jde vypnout jako jiné filtry.
- **Hranice:** řádek se neukazuje, když místo mají všichni, během dohledávání souřadnic a při chybě nebo bez internetu.
- **Ovládání:** aplikace: mapa → stavová lišta → „… nemá žádné místo ›“; při prázdné mapě odkaz „{n} osob bez místa ›“.
- **Platí od:** aplikace 3.31.0

<!-- zdroj: app:src/places.ts personHasMapPlace (narození, úmrtí, události osoby, svazek start/end/události; místo bez souřadnic se počítá) · src/ui/map-ui.ts renderMapStatus (map-status-unplaced, ne při geocodingu, chybě, offline) · src/ui/map-scope-ui.ts (Tabulka v rozsahu výběru s filter noPlace) · src/ui/table-view/table-ui.ts openTableForSelection · src/ui/table-view/table-filter.ts CHIP_ORDER noPlace · strings.ts map.selUnplaced, selUnplacedLink, table.chip.noPlace, chipNoPlaceTitle · app:2a578474, 39020cf1 · ZADANI_DEV_vyber-osob §5 · spec 120 K1.4 -->

<a id="A6.5.9"></a>
### A6.5.9 Zdroj polohy

Každá poloha na mapě nese, kdo ji vybral. Podle zdroje aplikace řekne, jak je poloha jistá, a nakreslí bod plný,
nebo jen obrysový.

| Zdroj (značka) | Kdo polohu vybral | Věta v **Proč tady** |
|---|---|---|
| ◆ **Určil výzkum {datum}** | výzkum ze záznamů ([R4.1](R4-places.md#R4.1)) | zdůvodnění výzkumu |
| ◆ **Rozhodnuto ve výzkumu {datum}** | člověk v odpovědi na otázku výzkumu ([R4.5](R4-places.md#R4.5)) | „Rozhodl člověk ve výzkumu, výzkum ji nezmění.“ |
| ✛ **Umístěno ručně** | člověk pod křížem v mapě | „Umístěno v mapě {datum}. Ruční polohu nic nepřepíše.“ |
| ⌖ **Vybráno z mapy** | člověk z výsledků hledání mapy | „Vybráno z výsledků mapy {datum}.“ |
| ⌖ **Mapa (OpenStreetMap)** | mapa sama podle názvu ([A6.5.1](#A6.5.1)) | „Vybrala mapa sama podle názvu, nikdo nepotvrdil.“ |
| ⇄ **Převzato odjinud** | výzkum převzal polohu z jiného zdroje | – |
| **Zdroj polohy neuveden** (bez značky) | není zapsáno, třeba u polohy z dřívější verze aplikace | „Starší poloha, není známo, kdo ji vybral; nikdo nepotvrdil.“ |

- **Plný a obrysový bod:** polohu od výzkumu nebo od člověka kreslí mapa jako plný bod. Polohu, kterou vybrala mapa
  sama, a polohu bez zdroje, kterou nikdo nepotvrdil, kreslí jako obrysový bod, i v **Migraci v čase**.
  **Ponechat** u podezřelé polohy ([R4.4.1](R4-places.md#R4.4.1)) ji potvrdí: bod je plný a **Proč tady** řekne
  „Po kontrole ponecháno člověkem.“ Když se poloha změní, potvrzení neplatí.
- **Legenda** **Body na mapě** ve stavovém pruhu: plný bod „potvrzená poloha“, obrysový „vybrala mapa sama“,
  bod s **!** „podezřelá“. Ukáže se, jen když mapa ukazuje oba druhy bodů nebo podezřelou polohu.
- **Bublina místa** na mapě má odznak stavu a zdroje a u každé polohy **Proč tady ›**: kdo polohu vybral a větu
  jistoty, u polohy od výzkumu jeho zdůvodnění. U podezřelé polohy je důvod („Podezřelá poloha: …“) a **Ponechat**,
  **Změnit polohu** a **Prověřit ve výzkumu**. Na telefonu a na jiném počítači, než kde výzkum běží, stojí místo
  posledního tlačítka „Prověřit ve výzkumu jde na počítači s výzkumem.“ (na spárovaném zařízení jen do aplikace 3.43.0).
- **Hranice:**
  - zdroj se zapíše do stromu s polohou: mapa zapíše **Mapa (OpenStreetMap)**, výběr z výsledků **Vybráno z mapy**,
    umístění pod křížem **Umístěno ručně**; zdroj polohy od výzkumu přijde s jejím záznamem;
  - **Prověřit ve výzkumu** se nenabízí u polohy od člověka (**Umístěno ručně**, **Vybráno z mapy**, **Rozhodnuto
    ve výzkumu**);
  - výzkum dostane jen souřadnice, zdroj polohy ne ([R4.3](R4-places.md#R4.3)).
- **Ovládání:** aplikace: mapa → bod → **Proč tady ›**, **Ponechat**, **Změnit polohu**, **Prověřit ve výzkumu**;
  okno **Místa** → **Proč tady** ([A6.5.10](#A6.5.10)); detail osoby → značka zdroje ([A6.5.12](#A6.5.12)).
- **Platí od:** aplikace 3.37.0 (do aplikace 3.37.0 bylo **Proč tady** jen u polohy od výzkumu a všechny body
  byly plné)

<!-- zdroj: app:721227fd, 0f9f5c38, 1f5c4013, a53a05b6, f987f2bb, abf369d6 (ověřeno na 9acab771) src/place-identity.ts PlaceOrigin, isPersonOrigin, isConfirmedLocation (map/unknown jen s keptAt = hash polohy), placeSureText, ORIGIN glyfy · src/types.ts PlaceGeo.origin · src/places-bridge.ts originOfBy (research/person→decided/adopted→other) · src/ui/map-ui.ts startGeocoding stampedGeo 'map', mapPointMarks, mapBarLegendHtml, bublina whyHere, phoneCheck · src/places-dialog.ts canCheck, hasWhyHere · strings.ts places.origin, places.sure, places.onMap.whyHere, checkMark, phoneCheck, map.legend* -->

<a id="A6.5.10"></a>
### A6.5.10 Okno Místa: stav a co je na řadě

Okno **Místa** ukazuje u každého místa jeho stav a kdo je na řadě. Polohu hledají tři cesty, každá svým slovem:
**Najít** hledá mapa, **Dohledat** výzkum, **Umístit ručně** člověk.

- **Nahoře:** přepínač rozsahu (jen otevřené z mapy, [A6.5.7](#A6.5.7)), kroky **Jak se místo dostane na mapu**,
  souhrn s čipy a hromadné akce. Kroky:
  - ⌖ „Mapa (OpenStreetMap) hledá podle názvu – hned, zdarma, ven jde jen název.“;
  - „Výzkum – co mapa nenajde nebo najde víckrát, ztotožní ze záznamů (fara, okres, roky) při svém běhu.“ (jen
    u stromu s výzkumem, s odznakem AI);
  - ✛ „Člověk – kde nesedí nic, umístí místo ručně v mapě. Ruční polohu nic nepřepíše.“; bez výzkumu „Člověk – co
    mapa nenajde nebo najde víckrát, vybere z jejích výsledků nebo umístí ručně v mapě. …“;
  - na jiném počítači a na telefonu poznámka „Dohledat a prověřit jde na počítači, kde výzkum běží; na otázky jde
    odpovědět i odsud, v Čeká.“, se starším výzkumem „Tato verze výzkumu místa ještě nedohledává; stav míst
    z výzkumu je vidět.“
- **Kroky sbalené, nebo rozbalené:** při prvním otevření na zařízení rozbalené; rozbalené vždy, když nějaké místo čeká
  na hledání (**Zatím nehledáno**, **Mapa nenašla**); sbalené, když je všechno na mapě, a na telefonu otočeném na
  šířku. Na telefonu se rozbalí, jen když je tam někdo dřív rozbalil. Jinak platí poslední volba; pamatuje se na
  zařízení.
- **Skupiny a čipy:**

| Skupina (čip) | Stavy | Věta pod nadpisem |
|---|---|---|
| **Čeká na rozhodnutí** (**K rozhodnutí**) | **Mapa nenašla**, **K potvrzení**, **Výzkum neurčil**, **Podezřelá poloha** | „Mapa nebo výzkum nenašly jistou polohu. Rozhoduje člověk.“ |
| **Nehledáno** | **Zatím nehledáno** | „Nikdo zatím nehledal.“ |
| **Čeká na výzkum** (**U výzkumu**) | **Ve frontě výzkumu**, **Výzkum hledá…** | „Spustí se při nejbližším běhu výzkumu.“ |
| **Hotovo** | **Na mapě**, **Potvrdil výzkum {datum}**, **Poloha podle obce {obec}** | – |

  - skupiny jdou v tomto pořadí. Čipy jdou v pořadí **K rozhodnutí**, **U výzkumu**, **Nehledáno**, **Hotovo**;
    čip **U výzkumu** je jen u stromu s výzkumem. Čip se ukáže jen s nenulovým počtem, **Hotovo** vždy;
  - nadpisy skupin s počtem jsou jen při řazení **Podle stavu** (výchozí). Nadpis **Čeká na rozhodnutí** má
    **Vyřídit v Čeká (N) ›**, když jsou místa k potvrzení; nadpis **Čeká na výzkum** má **Spustit teď**, když je
    fronta a výzkum běží na tomto počítači. Skupina zápisů jednoho místa se řadí podle svého nejnaléhavějšího
    zápisu;
  - stav **Na mapě** má zdroj vedle sebe jako samostatný odznak ([A6.5.9](#A6.5.9)).
- **Akce u místa podle stavu:**

| Stav | Akce |
|---|---|
| **Zatím nehledáno** | **Najít na mapě**, **Dohledat ve výzkumu** |
| **Mapa nenašla** | **Hledat jinak**, **Dohledat ve výzkumu**, **Umístit ručně** |
| **Ve frontě výzkumu** | **Zrušit zařazení** |
| **Výzkum hledá…** | žádná |
| **K potvrzení** | **Odpovědět v Čeká ›** |
| **Výzkum neurčil** | **Proč tady**, **Dohledat znovu**, **Najít na mapě**, **Umístit ručně** |
| **Podezřelá poloha** | **Ponechat**, **Změnit polohu**, **Prověřit ve výzkumu**, **Proč tady** |
| **Na mapě**, **Potvrdil výzkum**, **Poloha podle obce** | **Proč tady**, **Změnit polohu**, **Prověřit ve výzkumu**, **Odebrat** (ne u polohy podle obce) |

  Akce výzkumu jsou jen u stromu s výzkumem. U míst **Hotovo** je **Prověřit ve výzkumu** jen u polohy, kterou
  nevybral člověk.
- **Hledání u místa:** otevření okna na jednom místě (z mapy, menu místa, hledání ve stromu, dějin nebo sledování)
  jen otevře jeho hledání; mapy se aplikace zeptá až po **Najít na mapě**, **Hledat** nebo z menu místa. Pod polem
  hledání: „⌖ Hledá mapa OpenStreetMap, jen podle názvu. Po výběru bude poloha „Vybráno z mapy“, zápis ve stromu se
  nemění.“
  - výběr výsledku zapíše polohu se zdrojem **Vybráno z mapy**, stejně tak obec, která je blízko. Výsledek
    s varováním platí rovnou jako **Ponechat**;
  - prázdný výsledek zapíše **Mapa nenašla** ([A6.5.11](#A6.5.11)) a nabídne „Další cesty, v tomto pořadí:“ mapu
    jinak (jiný tvar názvu nebo obec, která je blízko), výzkum a člověka. Pod výsledky je **Žádný nesedí?**;
  - **Umístit ručně**: „✛ Umístí člověk: místo se umístí pod kříž uprostřed mapy.“ Místo bude **Umístěno ručně**
    a výzkum ho nezmění.
- **Hromadné akce:** **Dohledat všechna mimo mapu (n)** a **Prověřit všechny polohy (n)** (dřív **Prověřit všechna
  přiřazení**, [R4.4](R4-places.md#R4.4)). Prověření vynechá polohy, které vybral člověk, a hromadné dohledání
  bere i místa **Mapa nenašla**.
- **Ovládání:** aplikace: mapa → **Místa**; **Řazení** → **Podle stavu**; čipy **K rozhodnutí** · **U výzkumu** ·
  **Nehledáno** · **Hotovo**.
- **Platí od:** aplikace 3.37.0 (dřív okno začínalo úvodní větou a stavy se jmenovaly **Zatím není na mapě**,
  **Hledá se…**, **Neurčeno**, **Ověřit** a **Ověřeno výzkumem**)
- **Od aplikace 3.37.0:** malá mapa u podezřelé polohy (**Ukázat na mapě**) ukáže polohu mezi ostatními místy stromu
  ve výřezu kolem místa, ne celého stromu (dřív výřez kolem všech míst stromu). Ve výřezu jsou místa stromu do 60 km a u
  polohy daleko od rodiny ([R4.4.1](R4-places.md#R4.4.1)) i místa rodiny, od kterých se vzdálenost měří: nejbližší z
  nich a ta, která nejsou dál než dvojnásobek jeho vzdálenosti. Když nic z toho není, je ve výřezu nejbližší místo
  stromu do 300 km, jinak místo samo (výřez asi 40 km). Mapa se nepřiblíží víc než na úroveň 13; ostatní místa stromu
  jsou nakreslená, kam do výřezu padnou.

<!-- zdroj: app:82931802 src/place-find.ts checkMapFit, smallMapView, MINI_MAX_ZOOM 13 · src/place-check.ts farComparedPoints (místa rodiny nálezu „daleko“), PLACE_FAR_KM 60 · src/ui/places-find-ui.ts drawPlaceCheckMap · strings.ts places.find.showOnMap, hideMap · test src/__tests__/place-check-map.test.ts · 387db149 (malá mapa u polohy k prověření od 3.25.0) -->
<!-- zdroj: app:1f5c4013, a53a05b6, f987f2bb, abf369d6, c8d6c28e, 3899773a, 9bf77959 (ověřeno na 9acab771) src/place-identity.ts placeTurn, PLACE_TURNS (decide, none, research, done), PLACE_CHIPS (decide, research, none, done), glyfy stavů · src/places-dialog.ts placeRowActions, canCheck, hasWhyHere, placesStepsOpen, DEFAULT_PLACES_SORT='state' · src/ui/places-manager-ui.ts (bez úvodní věty, kroky, nadpisy skupin jen při state, decide → waitingN, research → runNow) · src/ui/places-identify-ui.ts (run/data-run, searchWho, pick, byTown pick, prázdný výsledek → markPlacesMissed, emptyNext, noneFits, pinHead) · strings.ts places.state, places.dialog.chip, turn, turnSub, steps.*, findAgain, hand, searchWho, empty*, pinHead, research.checkAll, lookAll · v3.36.0 strings places.state -->

<a id="A6.5.11"></a>
### A6.5.11 Mapa nenašla

Místo, které mapa hledala a nenašla, si strom pamatuje jako **Mapa nenašla**. Stav zůstane i po novém otevření
stromu, takže stavový pruh mapy a okno **Místa** ukazují stav po hledání.

- **Kdy se zapíše:** po hledání z lišty mapy pro každé místo, které mapa nenašla, a po prázdném výsledku hledání
  jednoho místa v okně **Místa**. S místem se zapíše datum a vyzkoušené tvary názvu (nejvýš 5).
- **Kdy zmizí:** místo dostane polohu (z mapy, výběrem, ručně nebo od výzkumu), místo se přejmenuje nebo se sloučí
  s jiným. Při novém načtení stromu z výzkumu zůstane, kromě míst, která výzkum mezitím umístil.
- **Hranice:**
  - stav **Mapa nenašla** platí jen u místa, které výzkum nemá ve svých záznamech; jinak místo ukazuje stav výzkumu;
  - záznam je jen ve stromu: do výzkumu nejde, nemá krok **Zpět**, nepíše se do historie změn a v režimu jen pro
    čtení se nezapíše. Místo s polohou se nezapíše. Strom drží nejvýš 50 000 takových míst;
  - **Najít N míst na mapě** zmizí z pruhu, až mapa hledala všechna místa bez polohy v rozsahu
    ([A6.5.2](#A6.5.2)). Dokud mezi nimi je místo **Zatím nehledáno**, hledání vezme všechna místa bez polohy
    v rozsahu, i ta, která mapa dřív nenašla.
- **Ovládání:** aplikace: okno **Místa**, čip **K rozhodnutí**; u místa **Hledat jinak**, **Dohledat ve výzkumu**,
  **Umístit ručně**.
- **Platí od:** aplikace 3.37.0

<!-- zdroj: app:a53a05b6, 9bf77959 (ověřeno na 9acab771) src/types.ts StromData.placesMissed {at, q} · src/data.ts markPlacesMissed (bez Zpět, bez záznamu změn, mimo otisk, readOnly ignoruje, místa s polohou přeskočí), dropPlacesMissed (setPlaceGeos, přejmenování :3198, sjednocení :3229), sanitizePlacesMissed (50 000, 5 tvarů) · src/quality-dismiss.ts carryOverTreeDecisions · src/place-identity.ts (missed && !rec) · src/ui/map-ui.ts startGeocoding (markPlacesMissed), mapMissingPlaces (bez vyloučení missed), renderMapStatus missingTried · src/place-actions.ts mapBarState after · src/ui/places-identify-ui.ts prázdný výsledek -->

<a id="A6.5.12"></a>
### A6.5.12 Místo v detailu osoby

V událostech osoby (detail osoby, osa života) ukazuje každé místo, jak je na tom s polohou, a nabízí krok, který je
na řadě.

- **Místo bez polohy** má malý odznak stavu (**Zatím nehledáno**, **Mapa nenašla**, **Ve frontě výzkumu**…), který
  otevře menu místa.
- **Místo s polohou** má jen tlumenou značku zdroje (◆, ✛, ⌖, ⇄; název zdroje v popisku). Poloha bez uvedeného
  zdroje značku nemá. Podezřelá poloha má před značkou tlačítko **! Podezřelé**, které otevře menu. Název místa
  s polohou dál otevírá mapu.
- **Menu místa:** v hlavičce odznak stavu a zdroje (u **Výzkum neurčil** i důvod). Položky podle stavu:

| Stav | Položky |
|---|---|
| **Zatím nehledáno**, **Mapa nenašla** | **Najít na mapě** (hlavní), **Dohledat ve výzkumu**, **✛ Umístit ručně**, **Otevřít v Místech** |
| **Ve frontě výzkumu** | **Zrušit zařazení**, **Otevřít v Místech** |
| **Výzkum hledá…** | **Otevřít v Místech** |
| **Výzkum neurčil** | **Otevřít v Místech** (hlavní), **Dohledat znovu**, **Najít na mapě**, **Umístit ručně** |
| **Podezřelá poloha** | **Ukázat na mapě**, **Ponechat** (hlavní), **Změnit polohu**, **Prověřit ve výzkumu**, **Otevřít v Místech** |

  Na konci menu je dům, když ho místo má. Akce výzkumu jsou jen u stromu s výzkumem na tomto počítači; jinde je pod
  položkami jedna věta, kde výzkum dohledává. **Prověřit ve výzkumu** jen u polohy, kterou nevybral člověk.
  **Ponechat** potvrdí „Poloha ponechána. Značka podezřelé polohy (!) se vrátí, jen když se poloha změní.“
- **Hranice:** na telefonu se menu otevře jako list. Ve stromu jen pro čtení je odznak prostý a menu se neotevře.
- **Ovládání:** aplikace: detail osoby → **Události** → odznak stavu, **! Podezřelé** nebo značka zdroje u místa.
- **Platí od:** aplikace 3.37.0

<!-- zdroj: app:d18e3f8d, b8a443ac, da29d24a (ověřeno na 9acab771) src/place-actions.ts (položky menu podle stavu) · src/ui/place-menu-ui.ts (hlavička se stavem a zdrojem, undet důvod, away věta, sheet na telefonu, dialog.kept) · src/ui/person-modal.ts (odznak stavu, značka zdroje s title, dCheck „! Podezřelé“, zamčený strom prostý odznak) · strings.ts places.dialog.dCheck, kept, map.locate -->

<a id="A6.5.13"></a>
### A6.5.13 Cesta předků po domech

Cesta k osobě ([A6.5.4](#A6.5.4)) jde ukázat i po domech předků ([S10](S10-houses.md)): každý předek stojí ve
svém domě, ne v bodě obce.

- **Přepínač:** u čipu cesty stojí **Místa** · **Domy** („Cesta po“), jen když má aspoň jeden předek cesty dům.
  Přepnutí překreslí cestu bez nového výřezu mapy; volba se pamatuje na zařízení. Výběr osoby připíše k počtu
  předků na mapě „· N v domech“.
- **Který dům:** dům narození, jinak dům prvního datovaného bydliště, sčítání nebo úmrtí, jinak dům sňatku. Domy
  spojené ručně ([S10.1.2](S10-houses.md#S10.1.2)) jsou jeden dům. Předek bez domu stojí na místě jako při cestě po
  místech.
- **Na mapě:**
  - dům s polohou ([S10.3.1](S10-houses.md#S10.3.1)) je štítek s číslem domu v barvách rodu: dům dvou rodů má
    přechod v okraji, dům dvou generací dvě vrstvy za sebou, dům cílové osoby kroužek;
  - dům bez polohy je číslo v čárkovaném štítku vedle bodu své obce;
  - při oddálení se dům blízko své obce složí do bodu obce (od dvou domů „⌂ N“);
  - rodič a dítě z téhož domu nemají mezi sebou čáru.
- **Bubliny:** bublina domu dá jméno domu, „2 generace · 1890–1920 · příjmení“, vztah každé osoby k cíli (**cíl
  cesty**, **otec**, **matka**, **3. generace**), **Stránka domu ›** a domy obce. Bublina obce řekne u každé osoby
  její dům („čp. 30 – poloha domu neznámá“) se **Stránka domu ›** mezi akcemi řádku.
- **Legenda:** pata spočítá předky v domech („12 předků v domech, 3 jen v obci.“) a domy s polohou („Poloha je
  známá u 5 z 8 domů.“); dokud se polohy domů z výzkumu načítají, říká „Polohy domů z výzkumu se načítají · 2 z 8.“
  (cesta se překreslí s každou). Klíč bodů: **dům s polohou**, **dům bez polohy, bod obce**, **jen obec**.
- **Vrstva Domy rodu:** při cestě po domech jde zapnout. Její domy se kreslí pod cestou (dům cesty jen jednou, jako
  štítek cesty) a otevírají svou bublinu; se zapnutou vrstvou jde vypnout i poslední druh míst a cesta s domy
  zůstane. Při cestě po místech a v migraci bez cesty je přepínač vrstvy zašedlý s vysvětlením. Zrušení cesty
  nechá vrstvu, jak byla nastavená.
- **Ovládání:** aplikace: mapa → **◎ Cesta k osobě…** → osoba → **Místa** · **Domy**.
- **Platí od:** aplikace 3.39.0

<!-- zdroj: app:6a624521 src/map-lines.ts ancestorHouse(s) (narození → první datované bydliště, sčítání, úmrtí → sňatek; ručně spojené domy jeden), buildPathModel s houseOf, pathHouseGenerations, pathFoldHouses; src/ui/map-path-ui.ts (štítky, čárkovaný štítek, skládání, bez čáry rodič–dítě v jednom domě, bubliny domu a obce, mapPathUnit na zařízení, bez nového výřezu) · app:8462267c (vrstva Domy rodu při cestě po domech, druhy vypnout, po místech zašedlé, zrušení cesty vrstvu nechá) · app:0d46cf06 (dům u obce vlastní štítek při oddálení s vrstvou) · strings.ts map.pathUnitAria, pathUnitPlaces, pathUnitHouses, pathPickInHouses, housesSummary, housesKnown, housesLoading, keyHouse, keyHouseNoLoc, keyTown, houseGens, houseGenLabel, houseNoLoc, pathRelTarget, pathRelFather, pathRelMother, pathRelGen; houses.mapLayer, mapLayerOffWhy, mapMigOff · CHANGELOG.cs.md 3.39.0 „Cesta předků i mimo V čase a po domech“ · dirigent:spec/145 T19 -->

<a id="A6.6"></a>
## A6.6 Výběr osob

Výběr je jedna pojmenovaná skupina osob, kterou má okno. Platí ve všech pohledech okna: Rodina, Potomci a Vějíř ho
zvýrazní, Mapa ho může ukázat samotný ([A6.5.7](#A6.5.7)) a Tabulka ho může mít jako rozsah ([A6.7.19](#A6.7.19)).
Do dat stromu se výběr neukládá; seznamy osob ([A11](A11-lists-of-people.md)) zůstávají, jak jsou.

| Výběr | Koho obsahuje | Jméno ve štítku a v nabídce |
|---|---|---|
| rod | skutečné členy rodu ([A4](A4-surnames-and-families.md)) | Rod {rod} |
| předci osoby | předky osoby jako pravidlo **Předci osoby** ([A11.2](A11-lists-of-people.md#A11.2)): všechny generace, nebo 1 až 10 | Předci: {osoba} |
| potomci osoby | potomky osoby jako pravidlo **Potomci osoby**, všechny generace nebo 1 až 10 | Potomci: {osoba} |
| linie výzkumu | osoby linie výzkumu jako pravidlo **Linie výzkumu** | Linie: {linie} |
| seznam osob | osoby seznamu | Seznam: {seznam} |
| rodina osoby (od aplikace 3.36.0) | osobu a příbuzné v kruhu příbuznosti nebo podle vlastních os ([A6.6.5](#A6.6.5)) | Rodina: {osoba} · kruh {n} |

- Okno má nejvýš jeden výběr. Osoby výběru se počítají znovu po každé změně stromu (automatický seznam i pravidlo
  předků, potomků a linie). Zástupné osoby a osoby, které ve stromu už nejsou, do výběru nepatří.
- **Zvýraznění** v Rodině, Potomcích a Vějíři: osoby výběru plně, ostatní potlačeně. U rodu se manželky a manželé,
  kteří do rodu přišli sňatkem, ukazují slaběji; do výběru nepatří.
- **Štítek výběru** nad stromem: „{jméno} · {n} osob ▾“ (otevře nabídku výběru, [A6.6.1](#A6.6.1)), **Skrýt ostatní**
  ([A6.6.2](#A6.6.2)), **Další osoba ›** (zaměří další osobu výběru) a × **Zrušit výběr** (také Esc). Prázdný výběr
  má štítek s počtem 0 a **Další osoba ›** nejde použít. Na Časové ose a na Mapě se štítek neukazuje.
- **Jiné zvýraznění** (doklady, kontrola, živé změny) výběr na čas překryje a štítek patří jemu. Po jeho konci se výběr
  vrátí; **Skrýt ostatní** po dobu překrytí neplatí. Volba výběru jiné zvýraznění ukončí.
- **Z výběru není nic nakreslené** (po volbě výběru, ne po obnovení z paměti):
  - Rodina a Vějíř přesunou ústřední osobu na osobu výběru nejméně kroků od ní (přes rodiče, děti a partnery; při
    shodě na dříve narozenou). Když s ní výběr spojený není, jde ústřední osoba na zakladatele rodu nebo na osobu,
    jejíž předci nebo potomci to jsou; u linie a seznamu na nejdříve narozenou osobu výběru;
  - Potomci přesunou ústřední osobu vždy na zakladatele rodu, osobu předků nebo potomků, jinak na nejdříve narozenou;
  - oznámení „Zaměření: {osoba}, výběr {jméno}“ má tlačítko **Zpět** se šipkou zpět.
  - Na Časové ose, na Mapě a v Tabulce se ústřední osoba nepřesouvá.
- **Ovládání:** aplikace: **Výběr ▾** v liště Rodiny, Potomků a Vějíře; v nabídce osoby **Vybrat ›**; štítek výběru;
  na telefonu **Více → Výběr** ([A6.6.1](#A6.6.1)).
- **Platí od:** aplikace 3.21.0 (jen rod: **Rody** v liště, v nabídce osoby **Jen rod …**); 3.31.0: výběr osob
  (rod, předci, potomci, linie výzkumu, seznam), nabídka **Výběr ▾**, **Skrýt ostatní**; 3.36.0: rodina osoby
  ([A6.6.5](#A6.6.5))

<!-- zdroj: app:src/view-selection.ts (SelectionRef rod / ancestors / descendants / line / list; selectionPersonIds: realRodMembers, rulePersonIds, listPersonIds; cache na lineage index = změnu dat; selectionLabel předpony) · src/ui/view-selection-ui.ts (jeden výběr okna, selectionGroup: rod faint realRodSpouses, zakrytí jinou skupinou a návrat selectionUncovered, setSelection ukončí jinou skupinu, ne přesun při 'restore') · src/ui/evidence-ui.ts (kind 'selection': štítek ▾ otevře nabídku, Skrýt ostatní, Další osoba, × a Esc = clearSelection; prázdný výběr 0 a Další nedostupné) · src/ui/rod-view.ts moveFocusToSelection (ne timeline, map, table) · src/rod-focus.ts selectionFocusTarget (nejméně kroků, shoda dříve narozený; root = zakladatel / osoba předků a potomků; jinak nejdříve narozený; Potomci vždy root) · strings.ts selection.pill, hideOthers, clear, moved, prefix · app:51ad8fd6, cb97070c, 61873988, 39e84ca0, e5da4a61 · ZADANI_DEV_vyber-osob §0, §1, §8, §9, §12 · spec 098 Rozhodnutí 1–5 (Milan 21. 11. „jak doporucujes“) · dřív: src/ui/rod-view.ts, spec 039, CHANGELOG.cs.md 3.21.0 -->

<a id="A6.6.1"></a>
### A6.6.1 Nabídka Výběr ▾

Jedna nabídka volí výběr okna všude: v liště stromu, ve štítku výběru, v díle **Výběr** přepínače rozsahu mapy
a na telefonu v listu **Více**.

- **Obsah** shora dolů:
  1. pole **Hledat rod, osobu, seznam…**;
  2. u výběru předků nebo potomků blok **Výběr okna**: jméno a počet, „Osoba: {osoba}“ s **Změnit…** a **Generací**
     (− a +: všechny, nebo 1 až 10);
  3. **Žádný výběr** (celý strom, počet osob stromu);
  4. oddíl **Rody** jako dřívější seznam **Rody** ([A4.4](A4-surnames-and-families.md#A4.4)): rody s pruhem období
     a počtem a **Další rodiny**; jen když strom má rod, který není malý;
  5. oddíl **Předci a potomci**: „Předci: {ústřední osoba}“ a „Potomci: {ústřední osoba}“ s počty, v záhlaví **Jiná
     osoba…**;
  6. oddíl **Linie výzkumu**, jen ve stromu s liniemi;
  7. oddíl **Seznamy**: seznamy podle jména s ikonou druhu, druhem (u automatického s pravidlem, u pracovního
     „zbývá a z b“) a počtem; bez seznamů „Strom zatím nemá seznamy.“;
  8. **Uložit výběr jako seznam…** (výběr, který není seznam; ne ve stromu jen ke čtení) otevře nový seznam
     s pravidlem výběru ([A11.6](A11-lists-of-people.md#A11.6)); **Seznamy…** otevře správu seznamů.
- **Hledání** prochází rody (i tvary jména), linie, seznamy a osoby, bez ohledu na diakritiku. Nalezené osoby (nejvýš 5,
  s roky a místem) jsou v oddílu **Osoby** s řádky „Předci: …“ a „Potomci: …“.
- **Nabídka osoby:** **Vybrat ›** nabídne rody osoby (rodný první, pak rody, do kterých se přivdala nebo přiženila,
  s aspoň dvěma skutečnými členy), **Předky** a **Potomky** s počty (bez nich, když osoba předky nebo potomky nemá).
  Patří-li osoba do výběru okna, je pod tím **Zrušit výběr**.
- **Telefon:** lišta stromu tlačítko nemá; v Rodině, Potomcích a Vějíři je v listu **Více** řádek **Výběr** se jménem
  výběru (bez výběru **Žádný výběr**), na Časové ose, Mapě a v Tabulce ne. Nabídka je list s polem hledání nahoře.
  Telefon otočený na šířku má řádek **Výběr** na konci řádku **Pohled**. Tablet má **Výběr ▾** vpravo v horní
  liště.
- **Ovládání:** aplikace: **Výběr ▾** v liště Rodiny, Potomků a Vějíře; jméno ▾ ve štítku výběru; nabídka osoby
  **Vybrat ›**; telefon **Více → Výběr**.
- **Platí od:** aplikace 3.31.0
- **Od aplikace 3.36.0:** oddíl s ústřední osobou se jmenuje **Osoba** a začíná řádkem „Rodina osoby: {osoba}“; také
  nalezené osoby mají tento řádek před „Předci: …“. U výběru rodiny je blok **Výběr okna** s kruhem a **Upravit…**,
  nabídka osoby má **Vybrat › Rodinu osoby** ([A6.6.5](#A6.6.5)).

<!-- zdroj: app:src/ui/selection-picker-ui.ts (lišta Rodiny, Potomků, Vějíře, ne timeline/map/table; tablet vpravo; každý strom s osobami; MAX_GENERATIONS 10 pak všechny; FOUND_LIMIT 5; rody jen když rodPickerOffered – ne jen malé rody; pole hledání vždy (rod-picker.ts:382); canSave ref ≠ list && !listsReadOnly; saveListOptions; Seznamy osob…) · src/rod-picker.ts selectionPickerHtml (pořadí oddílů, patička) · src/ui/rod-picker-ui.ts wireRodPicker (hledání přes oddíly, bez diakritiky) · src/ui/context-menu.ts (Vybrat ›: rodný rod první, rody sňatkem s ≥ 2 skutečnými členy, Předky / Potomky s počty, Zrušit výběr když osoba patří do výběru) · src/ui/bottom-sheet.ts (řádek Výběr v Rodině, Potomcích, Vějíři; na šířku valueInPair na konci řádku Pohled) · strings.ts selection.* · app:61873988, 07fd4946, a273ef05, 1eb97c1f, 8cfb01da · ZADANI_DEV_vyber-osob §2, §10 -->

<a id="A6.6.2"></a>
### A6.6.2 Skrýt ostatní

**Skrýt ostatní** ve štítku výběru nechá v Rodině a v Potomcích jen osoby výběru: ostatní karty zmizí a strom se
rozloží znovu jen z nich, v mezích ústřední osoby a hloubky **Předci** a **Potomci** ([A6.1](#A6.1)). Výběr **Předci:
{osoba}** tak ukáže čistý rodokmen osoby.

- Ústřední osoba se kreslí vždy ([A6.6.3](#A6.6.3)). Pohled nikdy nekreslí víc karet než bez filtru.
- U rodu zůstanou manželky a manželé, kteří do rodu přišli sňatkem, u svého člena.
- Čáry jsou jen mezi osobami, které jsou nakreslené obě. Rodina, ze které je nakreslený jen jeden rodič, visí pod ním.
  Osoby výběru bez spojení s ostatními stojí v řadě své generace jako samostatné skupiny, v pořadí, jaké by měly
  v plném pohledu.
- Záložky skrytých příbuzných na kartách a **Děti a sourozenci** ([A6.1.3](#A6.1.3)) počítají jen osoby výběru.
- Karta nejblíž středu obrazovky zůstane po přeskládání na místě (jinak ústřední osoba); přiblížení se nemění.
- Volba se pamatuje s výběrem ([A6.6.4](#A6.6.4)) a se zrušením výběru se vypne.
- **Vějíř** volbu nabízí jen u výběru **Předci: {osoba}**. Výseče ostatních osob zůstanou na svých místech jako
  prázdné čárkované obrysy (bez jména, let, výplně a **+**) a nejdou otevřít ani vybrat klávesnicí; výseče výběru a střed
  zůstanou, kde byly.
- **Hranice:** U jiného výběru Vějíř volbu nemá (výběr jen zvýrazní); **Skrýt ostatní** zapnuté v Rodině tam nic
  nemění a zůstane zapnuté. Výstupy (obrázek, tisk, export) kreslí celý pohled; od aplikace 3.33.0 kromě plakátu
  vějíře ([A6.4.3](#A6.4.3)).
- **Ovládání:** aplikace: štítek výběru → **Skrýt ostatní** (zaškrtávací pole); na telefonu je štítek v jednom řádku
  a **Skrýt ostatní** je jen zaškrtávací pole bez textu.
- **Platí od:** aplikace 3.31.0

<!-- zdroj: app:src/layout/pipeline/person-filter.ts (filtr při sběru osob: jen osoby celého pohledu a jejich generace a pořadí, ústřední vždy; restrictSelection: čáry jen mezi nakreslenými, rodina s jedním rodičem pod ním; nespojené osoby ve vlastních skupinách vedle sebe v pořadí celého pohledu) · src/layout/pipeline/index.ts drawnOrder · src/renderer.ts setPersonFilter (Rodina a Potomci; záložky a bulk-family jen osoby výběru tabInView; karta nejblíž středu zůstane, jinak ústřední; přiblížení beze změny; výstupy kreslí celý pohled) · src/ui/evidence-ui.ts (rod: faint partneři do filtru; ve vějíři jen předci: setPersonFilter fan = ref.kind ancestors, syncEvidencePillHide evidence-pill--no-hide) · src/fan-chart.ts buildFanSvg keepOnly (offSector: prázdný čárkovaný obrys, bez +, pointer-events none, aria-hidden; střed vždy) · src/ui/fan-view.ts svgExtras keepOnly (jen obrazovka; výstup fan-chart.ts:1249 bez keepOnly), klávesnice přeskočí · app:493f330c · src/ui/view-selection-ui.ts setHideOthers (pamatuje s výběrem, bez výběru vypnuto) · strings.ts selection.hideOthers, hideOthersTitle · app:39e84ca0, e5da4a61 · ZADANI_DEV_vyber-osob §8 · dirigent:prace/1121-app-098-vyber-p1 (telefon: štítek v jednom řádku, Skrýt ostatní čtvereček 44 px), test/vysledek-1121-app-098-vyber-p1.md · 3.33.0: app:d27235e5 src/ui/export-image-ui.ts buildCurrentPoster getFanKeepOnly (plakát vějíře) -->

<a id="A6.6.3"></a>
### A6.6.3 Ústřední osoba mimo výběr

Ústřední osoba, která do výběru nepatří, zůstane v Rodině a v Potomcích plně vidět, i se **Skrýt ostatní**. Na horní
hraně karty má štítek „mimo výběr“; čtečka obrazovky čte „{jméno} – mimo výběr“.

- Ve Vějíři není střed potlačený; štítek nemá.
- Sledování agenta výzkumu ([S4.1.7](S4-research-from-the-app.md#S4.1.7)) mění jen ústřední osobu, výběr zůstane
  a skoky za agentem nezdržuje. Skok na osobu mimo výběr se ukáže se štítkem „mimo výběr“.
- **Ovládání:** klik na kartu osoby mimo výběr.
- **Platí od:** aplikace 3.31.0

<!-- zdroj: app:src/renderer.ts setEvidenceHighlight (ústřední osoba nikdy dim; mimo výběr card-tag „mimo výběr“, aria; ve vějíři jen střed bez dim) · src/layout/pipeline/person-filter.ts (ústřední vždy) · src/ui/live-follow-ui.ts (skok agenta mění zaměření, výběr nechá a skoky nezdržuje) · strings.ts selection.outside, outsideAria · app:39e84ca0, e5da4a61 · ZADANI_DEV_vyber-osob §7 (sledování), §9 -->

<a id="A6.6.4"></a>
### A6.6.4 Výběr v oknech a v paměti

Výběr patří oknu a platí v něm napříč pohledy. Pro strom se pamatuje výběr hlavního okna.

| Co | Hlavní okno | Další okno ([A6.8](#A6.8)) |
|---|---|---|
| výběr a **Skrýt ostatní** | pamatuje se pro každý strom na zařízení; po otevření stromu se vrátí a ústřední osoba se nehne | při otevření převezme výběr okna, ze kterého vzniklo; pak má vlastní a drží ho do zavření (i po F5) |
| rozsah mapy ([A6.5](#A6.5)) | pamatuje se pro každý strom | převezme ho při otevření, pak vlastní |

- Změna výběru v jednom okně ostatní okna nemění. Výjimka je **Na mapě** z Tabulky dalšího okna: provede ho hlavní
  okno ([A6.7.19](#A6.7.19)).
- **Zaniklý výběr** (smazaný seznam, rod, který zanikl, odebraná linie výzkumu, smazaná osoba předků nebo potomků):
  výběr se zruší, **Skrýt ostatní** se vypne a rozsah mapy **Výběr** se vrátí na **Tento pohled**. Byl-li výběr vidět
  (zvýraznění v Rodině, Potomcích nebo Vějíři, Mapa s rozsahem **Výběr**), oznámení řekne proč: „Výběr zrušen:
  seznam „{seznam}“ byl smazán.“, „Výběr zrušen: rod {rod} zanikl.“, „Výběr zrušen: linie výzkumu byla odebrána.“,
  „Výběr zrušen: osoba {osoba} byla smazána.“
- Zamčený strom nebo strom, který se ještě načítá, zapamatovaný výběr nezahodí; uplatní se po odemčení nebo načtení.
- Dřívější volba rodu (do aplikace 3.30.0) se převezme jako výběr rodu.
- **Platí od:** aplikace 3.31.0
- **Od aplikace 3.36.0:** výběr rodiny osoby zanikne smazáním té osoby („Výběr zrušen: osoba {osoba} byla smazána.“);
  Časová osa se pak vrátí na rozsah z doby před **Ukázat na ose** ([A6.3.6](#A6.3.6)).

<!-- zdroj: app:src/settings.ts selectionByTree (migrace rodByTree → { ref rod, hideOthers false }), mapScopeByTree · src/ui/view-selection-ui.ts (hlavní okno zapisuje, další okno jen stav okna; adoptWindowSelection; obnova bez přesunu; selectionDataChanged: zaniklý výběr zrušen, hideOthers vypnuto, toast jen když byl vidět; zapomenout jen u skutečně načtených dat; pending u zamčeného stromu) · src/windows/view-window-state.ts (selection, mapScope v přenášeném stavu; F5) · src/windows/window-show-on-map.ts · src/ui/map-scope-ui.ts (zrušený / zaniklý → 'view') · strings.ts selection.goneList, goneRod, goneLine, gonePerson · app:9f1fe7c4, 27e6a511, 287d10d5, f5e531e9 · ZADANI_DEV_vyber-osob §7, §12 -->

<a id="A6.6.5"></a>
### A6.6.5 Rodina osoby jako výběr

Výběr **Rodina: {osoba}** obsahuje osobu a její příbuzné v kruhu příbuznosti ([A6.3.5](#A6.3.5)), nebo podle
vlastních os jako pravidlo **Rodina osoby** ([A11.2.6](A11-lists-of-people.md#A11.2.6)). Jméno výběru nese kruh:
„Rodina: {osoba} · kruh 2“, u vlastních os „· vlastní“; na telefonu krátce „Rodina: J. Horák · 2“.

- **Odkud:**
  - **Výběr ▾** a díl **Výběr** přepínače rozsahu: řádek „Rodina osoby: {osoba}“ („… · kruh 1“) v oddílu **Osoba**
    nad „Předci: …“ a „Potomci: …“, pro ústřední osobu i pro nalezené osoby ([A6.6.1](#A6.6.1));
  - nabídka osoby **Vybrat › Rodinu osoby** s počtem osob, kruh 1;
  - **⋯** stránky osoby, nahoře **Rodina osoby** s poznámkou „vybere rodinu v pohledu, ze kterého stránka přišla“
    a počtem: stránka se zavře a rodina (kruh 1) se vybere v pohledu pod ní; nad Tabulkou s rozsahem **Výběr**;
  - detail osoby na Časové ose: **Ukázat na ose** a **Rodina na ose** ([A6.3.6](#A6.3.6)).
- **Na Časové ose** volba rodiny odkudkoli funguje jako **Ukázat na ose**: rozsah osy **Výběr** a × v liště vrátí
  výběr a rozsah z doby předtím. Jinde se rodina stane výběrem okna a rozsah pohledu se nemění.
- **Blok Výběr okna** v **Výběr ▾**, když je výběrem rodina: **Rodina osoby** a počet osob, „Osoba: {osoba}“ se
  **Změnit…** (jiná osoba se stejným kruhem nebo osami), kruh − / + jako v oddílu **Rodina** ([A6.3.5](#A6.3.5))
  a **Upravit…**.
- **Upravit rodinu osoby** (dialog z **Upravit…**): podmínka **Rodina osoby** s osobou, kruhy, rychlou volbou a osami
  ([A11.2.6](A11-lists-of-people.md#A11.2.6)), dole počet osob, **Zrušit** a **Použít**. **Použít** vybere výsledek:
  kruh, když osy přesně odpovídají kruhu, jinak vlastní osy.
- **Uložit výběr jako seznam…** uloží rodinu jako seznam s pravidlem **Rodina osoby** ([A11.6](A11-lists-of-people.md#A11.6)).
- **Telefon:** list **Rozsah** (Mapa, Časová osa, Tabulka) má v řádku **Výběr** jméno rodiny a pod ním „kruh {n} ·
  {co kruh přidá}“ nebo „vlastní · {pravidlo}“, pod rozsahy blok s kruhem, **Změnit…**, **Upravit…** a **Zrušit
  výběr**. Mezi rychlými výběry **Změnit výběr** je „Rodina osoby: {ústřední osoba}“ před předky.
- **Zánik:** smazaná osoba rodiny výběr zruší jako u předků a potomků ([A6.6.4](#A6.6.4)).
- **Hranice:** **Vybrat › Rodinu osoby** a **Rodina osoby** v ⋯ stránky jen u osoby, která má v kruhu 1 aspoň jednoho
  příbuzného. Ve stromu jen ke čtení není **Upravit…**.
- **Ovládání:** aplikace: **Výběr ▾** → **Rodina osoby: …**; nabídka osoby **Vybrat › Rodinu osoby**; ⋯ stránky osoby
  → **Rodina osoby**; telefon list **Rozsah**.
- **Dialog osoby:** **Rodina osoby** s počtem osob nabízí i ⋯ v řádku rodu dialogu osoby, za **Stránkou osoby**;
  rodinu vybere v pohledu pod dialogem. Jen u osoby, která má v kruhu 1 aspoň jednoho příbuzného.
- **Platí od:** aplikace 3.36.0

<!-- zdroj 3.36.0: app:987412b7 src/ui/person-modal.ts personModalFamilyItem (kind family, kruh 1, počet, jen s někým kromě osoby; po item person) · strings.ts personPage.familySel · dirigent:spec/166 C30 -->

<!-- zdroj: app:e3372b02, 1631a97d src/view-selection.ts (kind family: familySpecOf, ringSet přes familySet, selectionLabelText „· kruh N“ / „vlastní“, selectionLabelShort iniciála + příjmení · číslo), src/view-selection-ref.ts (fam:<id>[:2-4|all|:x:<osy>]) · src/ui/selection-picker-ui.ts personRows (Rodina osoby před Předci/Potomci, kruh 1, i nalezené osoby), familyBlock (cond.family, počet, osoba, kruh, Upravit… ne isReadOnly), selectionQuickRows (2 rody, rodina a předci, seznamy, další rody; nejvýš 5), saveListOptions family · src/ui/family-axes-dialog.ts selectPersonFamily (Časová osa → showFamilyOnAxis; jinak setSelection; ze stránky osoby nad Tabulkou rozsah sel), editSelectionFamily, showFamilyAxesDialog (dlgTitle, dlgApply, počet), familyAxesValue (kruh, jinak osy) · src/ui/context-menu.ts selectionMenuRows (menuFam s počtem, jen s někým kromě osoby) · src/ui/person-page-ui.ts personPageFamilyItem (familySel, familySelNote, počet) · src/ui/scope-seg-ui.ts showScopeSheet (familyScopeName, familyScopeBlockHtml) · src/ui/view-selection-ui.ts goneText person · strings.ts selection.famRow, menuFam, edit, changePerson, prefix.family, personPage.familySel, familySelNote, lists.rules.family.dlgTitle, dlgApply, scope.* · app:640827fa · CHANGELOG.cs.md 3.36.0 „Rodina osoby jako výběr“ · dirigent:spec/164 K2.1, K2.2, §5, §6, §8, §9, §10 -->

<a id="A6.7"></a>
## A6.7 Tabulka

Tabulka ukazuje celý strom po řádcích: každou osobu, každý svazek, každou událost nebo každý pramen, s údaji ve
sloupcích. Slouží k hledání mezer, rozporů a nálezů kontroly napříč stromem. Nezávisí na hloubce **Předci** a **Potomci**.
Pohled Tabulka vychází z tabulky od Ondřeje Chrpy.

- **Řádky:** přepínač **Řádky**: **Osoby** · **Svazky** · **Události** · **Prameny** · **Domy**. Každý typ řádků má
  vlastní sloupce, filtr a řazení.
  - **Osoby:** jeden řádek na osobu stromu; zástupné osoby (prázdné místo pro neznámého rodiče) se vynechávají.
  - **Svazky:** jeden řádek na svazek, který má aspoň jednoho skutečného partnera. **Partner 1** je ten z dvojice,
    kdo je pokrevní příbuzný hlavní osoby; jinak první partner svazku.
  - **Události:** jeden řádek na událost stromu ([A6.7.10](#A6.7.10)).
  - **Prameny:** jeden řádek na pramen stromu ([A6.7.11](#A6.7.11)).
  - **Domy** (aplikace novější než 3.41.0): jeden řádek na dům stromu ([S10](S10-houses.md)), jen ke čtení. Sloupce
    **Obec**, **Číslo domu** (i starší), **Jméno po chalupě**, **Obyvatel**, **Období** a **Poloha** (přesná, jen podle
    obce, nebo žádná); ve **Sloupcích** jdou přidat **Podoba**, **Rody** a u stromu s výzkumem **Stav výzkumu**. Klik
    na číslo otevře stránku domu. Hledání, filtry, seskupení podle obce, uložené pohledy i export CSV a XLSX fungují
    jako jinde, **Rozsah** se domů netýká. Export s ochranou žijících vynechá osoby a události zhruba posledních 100
    let a dům, který má jen nedávné zápisy. Vybrané domy jdou **Do seznamu…**
    ([A11.13](A11-lists-of-people.md#A11.13)).
- **Hlavní osoba** je ústřední osoba stromu ([A6.1](#A6.1)). Podle ní se počítá sloupec **Vztah k hlavní osobě**
  a čip **Pokrevní příbuzní**: předci hlavní osoby (i ona sama) a všichni jejich potomci. Partneři, kteří do rodiny
  přišli sňatkem, mezi ně nepatří.
- **Generace** 1 je nejstarší generace stromu; partner má generaci svého partnera.
- **Žijící** (sloupec, hodnota „žijící“) počítá jako ochrana žijících ([S11.1](S11-protecting-living-people.md#S11.1)).
- Nad tabulkou je počet („42 z 120 osob“) a řazení („Řazení: …“). Pole **Hledat osobu...** v liště v tabulce
  řádek osoby vybere a posune na něj; ústřední osoba se nemění. Od aplikace 3.36.0 je to pole **Hledat ve stromu…**
  ([A9.10](A9-using-the-app.md#A9.10)); nalezená osoba se v tabulce vybere stejně.
- **Ústřední osoba mezi pohledy:** po přepnutí do Tabulky je aktivní řádek ústřední osoby a tabulka se na něj posune
  (vybraný řádek, který se jí týká, zůstane; když osobu vynechá filtr nebo hledání, aktivní řádek není). Po přepnutí
  z Tabulky je ústřední osobou osoba aktivního řádku: u svazku partner, který už ústřední osobou je, jinak
  **Partner 1**; u události ústřední osoba, je-li mezi jejími osobami, jinak první osoba; řádek pramene ústřední osobu
  nemění.
- **Hranice:**
  - zvýraznění rodu ([A6.6](#A6.6)) se v tabulce nepoužije; rod jde vybrat čipem **Rod** ([A6.7.6](#A6.7.6)), od aplikace
    3.31.0 i výběr okna jako rozsah ([A6.7.19](#A6.7.19));
  - sloupce, čipy a pohledy výzkumu jsou jen ve stromu z výzkumu ([A6.7.14](#A6.7.14));
  - strom jen ke čtení (sledovaný strom, strom uložený novější verzí aplikace, zamčený strom, od aplikace 3.33.0
    i strom v režimu prohlížení) tabulka jen ukazuje: „Jen ke čtení: úpravy a „Není chyba“ tu nejsou.“ Prohlížení, filtr, řazení a export CSV a XLSX
    fungují; pohled uložit, přejmenovat ani smazat nejde;
  - tlačítka se šipkou zpět a vpřed vlevo dole (předchozí a další ústřední osoba) a Alt+← / Alt+→ v Tabulce nejsou: tabulka ústřední
    osobu neukazuje ani během práce nemění;
  - **od aplikace 3.30.0** vedou Alt+← / Alt+→ v tabulce zpět a vpřed po skocích přes jména osob
    ([A6.7.16](#A6.7.16)); ústřední osobu ani tak nemění.
- **Od aplikace 3.30.0:** **Rozsah ▾** zúží tabulku na seznam osob ([A6.7.19](#A6.7.19)) a **⋯** Tabulky (na každé
  šířce; na počítači skryté, dokud tabulka nemá řádky) nabízí **Seskupit podle ›** ([A6.7.20](#A6.7.20)) a **Uložit
  jako seznam osob…** ([A11.6](A11-lists-of-people.md#A11.6)).
- **Od aplikace 3.33.0:** v režimu prohlížení je tabulka navíc bez sloupců kontrol, spolehlivosti a výzkumu, bez
  sloupců úplnosti, značek v buňkách, řádku pokrytí ([A6.7.4](#A6.7.4)) a uložení pravidla; úprava řádku otevře
  čtecí detail osoby ([A9.9.1](A9-using-the-app.md#A9.9.1)).
- **Ovládání:** v liště pohledů **Tabulka** (za **Mapa**); na telefonu, tabletu a v okně do 1024 px **Tabulka** na dolní
  liště ([A9.5](A9-using-the-app.md#A9.5); do aplikace 3.27.0 **Více → Pohled → Tabulka**).
  Pohled se pamatuje jako ostatní ([A6.1.1](#A6.1.1)).
- **Platí od:** aplikace 3.27.0

<!-- zdroj: app:78bdac63 src/ui/table-view/table-columns.ts HOUSE_COLUMNS, table-houses.ts, strings.ts table.rows.houses · spec 198 -->
<!-- zdroj: 3.36.0: app:cc8fc500 src/ui/search.ts:100 revealTablePerson (pole placeholderTree) -->
<!-- zdroj: app:src/ui/table-view/table-model.ts ROW_TYPES, buildTableModel (isPlaceholder ven, svazek aspoň s jedním skutečným partnerem), bloodOf (předci hlavní osoby a všichni jejich potomci), makeContext (homeId, isLivingPerson) · table-columns.ts unionPartners (pokrevní partner jako Partner 1), gen (assignGenerations + 1), kin (findRelationship, kinSelf) · src/ui/table-view/table-ui.ts tableReadOnly (isReadOnly: viewMode, isLocked, isNewerData) · src/data.ts:655 isReadOnly · src/ui/bottom-sheet.ts:443 (do 3.27.0 Více → Pohled: Vějíř, Mapa, Tabulka; od 3.28.0 app:4b1373a7 index.html bb-view-table, commit bb5e4d12) · table-bar.ts countText, sortText · perf-budget test 5 000 osob · strings.ts viewModeSwitch.table, table.rows, rowType, rowTypeNote, countOf, sortedBy, readOnly, readOnlyShort · commity c34c47ff, 1b72e6d8 · spec 073 U2 · Události a Prameny (spec 073 U3 P2, K5.1–K5.4): commity 8de751c2, 63ed9def, 1a3a49f1, 3cf69ffa, strings.ts table.rows.events, rows.sources, perf-budget 5 000 osob (Události) a 2 000 pramenů · poděkování: Milan 10. 11. (dirigent:prace/1110-doc-tabulka, bod 4) · CHANGELOG.cs.md 3.27.0 · dirigent:prace/1110-app-tabulka-p1 · Žijící: strings.ts table.col.living, table.living (commit 7e648e24) · ústřední osoba mezi pohledy: commit 75de3a9b (T54 F1) · ↩ ↪ a Alt+šipky v Tabulce skryté: commity 79764eba, b1cbe546 (T54 G14) · režim prohlížení: app:ae207f3a, e8557654 src/ui/table-view/table-columns.ts checkColumn, columnKept, table-ui.ts setChecksOffer(!isBrowse), coverage, conflictAt, issueAt, tableRuleList, tableRowAction edit → detail -->

<a id="A6.7.1"></a>
### A6.7.1 Svazky v tabulce osob

Osoba se dvěma a více svazky má v tabulce osob vlastní řádek a pod ním podřádek pro každý svazek („Svazek 2 z 3“).
Řádek osoby má ve sloupci **Partner** počet („3 svazky“) a ostatní sloupce svazku prázdné.

- Svazky jdou v pořadí sňatků jako ve stromu ([A6.4](#A6.4)): **Svazek 1** je ten, který má na kartě značku „1. ∞“.
  Svazek bez data sňatku se řadí podle nejpozdějšího možného data sňatku (dřívější z rozvodu a narození prvního
  dítěte); svazek bez těchto dat jde za ostatní. Při shodě rozhoduje pořadí svazků u osoby v datech. Prázdná
  zástupná rodina („?“) jde na konec v pořadí zápisu.
  - **Od aplikace 3.33.0:** u osoby s ručním pořadím sňatků jdou svazky v ručním pořadí ([A6.1.7](#A6.1.7)).
- **Sbaleno:** řádek osoby ukáže první svazek a počet ostatních. Výchozí je rozbaleno; vestavěný pohled **Mezery**
  má svazky sbalené.
- **Filtr ve sloupci svazku** se posuzuje u každého svazku zvlášť. Osoba zůstane, když vyhoví aspoň jeden svazek;
  ostatní se schovají pod řádek „2 svazky mimo filtr · ukázat“. Ukázané jsou znevýrazněné do další změny filtru.
- **Řazení podle sloupce svazku** bere první svazek, který vyhoví filtru.
- Osoba s jedním svazkem má jeho údaje přímo ve svém řádku.
- Podřádek svazku nese jen nálezy svého svazku. Nálezy osoby (třeba věk matky při narození) a pruhy sbalených skupin
  zůstávají v řádku osoby.
- **Ovládání:** **Rozbalit svazky** / **Sbalit svazky** (na telefonu v nabídce **⋯**); klávesy → a ← ve sloupci
  **Celé jméno**, * pro všechny osoby; nabídka řádku. Stav se ukládá s pohledem ([A6.7.7](#A6.7.7)).

<!-- zdroj: app:src/ui/table-view/table-subrows.ts defaultUnionCollapse (collapsed: false), isExpanded, setAllExpanded, passingUnions, personPassesUnions, sortUnionOf, buildLines · table-model.ts unionsInMarriageOrder (marriagesInOrder z src/marriage-order.ts: Svazek 1 = „1. ∞“; bez data sňatku podle rozvodu nebo prvního dítěte; shoda podle seznamu partnerships osoby; zástupné rodiny „?“ za nimi v pořadí dat; commit 2e0346f9, T13) · table-views.ts BUILTIN_VIEWS gaps (unions collapsed) · strings.ts table.unionsN, unionKofN, hiddenUnions, expandAll, collapseAll · commity 8833da14, 8192621d · nálezy podřádku: commit 75de3a9b (T54 F6) -->

<a id="A6.7.2"></a>
### A6.7.2 Sloupce

Sloupce jsou ve skupinách. Které jsou vidět a v jakém pořadí, je část pohledu ([A6.7.7](#A6.7.7)).

| Řádky | Skupiny sloupců |
|---|---|
| **Osoby** | **Osoba** · **Narození a křest** · **Rodiče** · **Svazky** · **Rozvod** · **Úmrtí a pohřeb** · **Události** · **Prameny** · **Spolehlivost a výzkum** · **Kontroly** |
| **Svazky** | **Pár** · **Sňatek** · **Rozvod** · **Děti a prameny** |

- **Celé jméno** (u svazků **Partner 1**) je vždy ukotvené vlevo; odkotvit ani skrýt nejde. Řadí se podle příjmení,
  pak křestního jména.
  Skládá se z částí jména, proto je zvlášť sloupec **Křestní jméno** (ve výchozím stavu skrytý), který jde upravit
  v buňce ([A6.7.15](#A6.7.15)). **Příjmení** je příjmení po sňatku, jinak rodné; **Rodné příjmení** je zapsané příjmení.
  **Od aplikace 3.36.0** je **Příjmení** příjmení, jak ho ukazuje **Zobrazení příjmení**
  ([A4.6](A4-surnames-and-families.md#A4.6)), bez titulů, jako na kartách; podle něj se řadí i **Celé jméno**.
- **ID výzkumu** ukazuje jen číslo osoby z výzkumu (P…). **Ref. číslo** je referenční číslo osoby (REFN), jak ho
  přinesl soubor GEDCOM (a jak do něj zase jde); řadí a filtruje se jako text.
- **Otevřená otázka**, **⇄ V jiném stromu** (stromy na tomto zařízení, ve kterých osoba je) a **Stav osoby** (značka
  doložení a spolehlivosti z karty, slovy; řadí se od nejsilnější; od aplikace 3.27.0 podle spolehlivosti citací,
  [S7.2](S7-reliability-and-verification.md#S7.2)) jsou v každém stromu. Skupina **Výzkum** je jen ve
  stromu z výzkumu ([A6.7.14](#A6.7.14)).
- **Události** (**Povolání**, **Bydliště**, **Vyznání**, **Vojsko**, **Vystěhování**, **Vzdělání**) ukazují
  každou hodnotu jednou, nejnovější první.
- Sloupce **Spolehlivost …** a **Jistota z výzkumu** mají hodnotu jen ve stromu z výzkumu
  ([S7](S7-reliability-and-verification.md)).
- Sloupce **Křestní jméno**, **Ref. číslo**, **Otevřená otázka**, **⇄ V jiném stromu** a **Stav osoby** jsou ve výchozím stavu skryté.
- **Od aplikace 3.36.0:**
  - ve skupině **Osoba** sloupec **Další tvary jména** (od aplikace 3.38.0 **Jiné tvary jména**), ve výchozím stavu
    skrytý: další tvary jména osoby (jiný pravopis, přezdívka, jméno po statku) oddělené čárkou;
  - ve skupině **Rodiče** sloupce **Vztah k otci** a **Vztah k matce**, ve výchozím stavu skryté: druh vazby
    k rodiči z dialogu osoby (**Biologický**, **Adoptivní** …; bez zápisu **Biologický**), bez toho rodiče
    **Nevztahuje se**.
- **Od aplikace 3.30.0:** u svazků ve skupině **Děti a prameny** sloupec **Fotka** s náhledem fotky svazku, ve
  výchozím stavu skrytý; filtr **s fotkou** / **bez fotky** ([A12.6](A12-portrait-and-couple-photo.md#A12.6)).
- **Od aplikace 3.30.0:** u osob ve skupině **Osoba** sloupec **Přidáno**, ve výchozím stavu skrytý: den, kdy osoba
  přibyla do stromu ([A11.7](A11-lists-of-people.md#A11.7)), v jazyce aplikace. Osoba bez údaje má „dříve“ šedou
  kurzívou; buňka je prázdná, takže je na konci v obou směrech řazení a najde ji **Jen prázdné**. Řadí se podle
  okamžiku přidání (v rámci dne podle času), filtr data podle roku.
- **Od aplikace 3.30.0:** u osob ve skupině **Osoba** sloupec **Linie**, ve výchozím stavu skrytý: linie osoby vůči
  ústřední osobě stromu ([A6.1.5](#A6.1.5)) slovy, **Otcovská**, **Otcovská i mateřská**, **Mateřská**, **Potomek**
  (u rodičů stejného pohlaví **Linie 1. rodiče**, **Linie 1. i 2. rodiče**, **Linie 2. rodiče**), před textem znak
  ve zvoleném tvaru (při **Bez tvaru** jen text). Osoba bez linie má buňku prázdnou. Řadí se v tomto pořadí, prázdné
  na konci; filtr podle hodnot. Se sloupcem **Linie výzkumu** skupiny **Výzkum** ([A6.7.14](#A6.7.14)) nesouvisí.
- **Hranice:** sbalená skupina je úzký pruh; ukazuje nejvyšší úroveň nálezu ve svých buňkách. Na telefonu je
  ukotvené jméno užší a hlavičku jde jen číst, ne měnit.
- **Ovládání:**
  - panel **Sloupce** („12 z 58“): **Hledat sloupec**, skupiny se zaškrtávátkem **vše**, přetažení pořadí,
    **Řádek pokrytí**, **Vrátit výchozí**, **Hotovo**;
  - nabídka v hlavičce sloupce: **Řadit vzestupně**, **Řadit sestupně**, **Přidat k řazení** (Shift + klik),
    **Filtr…**, **Ukotvit vlevo** / **Uvolnit**, **Posunout vlevo** / **Posunout vpravo**, **Skrýt sloupec**,
    **Sbalit skupinu …** / **Rozbalit skupinu …**; u dopočteného sloupce „Vypočteno z: …“;
  - šířka sloupce tažením okraje hlavičky.
- **Pořadí sloupců:**
  - v ukotvené části jde kterýkoli ukotvený sloupec přesunout na kterékoli místo mezi ukotvenými, i **Celé jméno**
    (nemusí být první);
  - mimo ukotvenou část se sloupec posouvá jen v rámci své skupiny;
  - posun, který nejde, se nenabízí: v nabídce hlavičky chybí **Posunout vlevo** nebo **Posunout vpravo**, v panelu
    **Sloupce** šipka ↑ nebo ↓.
- **Od aplikace 3.28.0:** ukotvené sloupce v libovolném pořadí. Do 3.27.0 bylo **Celé jméno** vždy první a nešlo
  posunout, ukotvené sloupce se posouvaly jen v rámci své skupiny a posun, který nešel, byl zašedlý.
- **Od aplikace 3.33.0:** ve stromu s čísly domů mají svazky ve skupině **Sňatek** sloupec **Dům sňatku**: dům místa
  a adresy sňatku, jak ho čte dům události ([S10.11](S10-houses.md#S10.11)), s odkazem na stránku domu. Řadí se
  podle obce a čísla. „Vypočteno z: místa a adresy sňatku a domů spojených ručně“. Strom bez domů sloupec nenabízí.

<!-- zdroj 3.36.0: app:8acad4e9 src/ui/table-view/table-columns.ts:524 shownSurnameCell (shownNameParts), řazení jména · app:cc5dbd22 :528 aka (nameVariants) · app:3d4e93eb :617–618 fRel, mRel, parentRelCell (bez rodiče naCell, jinak parentRelType, výchozí biological) · strings.ts table.cols.aka, fRel, mRel, parentRelType, table.na · dirigent:spec/166 C20, C21, C27 -->
<!-- zdroj: 3.33.0: app:e1d7dc37 src/ui/table-view/table-columns.ts wHouse (group wed, computed, needsHouses, houseCell), isColumnOffered houseOffer / setHouseOffer, table-houses.ts (any, řazení rank obec a číslo) · app:c7af1b3f strings.ts table.computedWhat.wHouse · strings.ts table.col.wHouse · spec 145 T9 §5 -->
<!-- zdroj: app:4b1373a7 src/ui/table-view/table-state.ts normalizeColumns (zamčený sloupec ukotvený, kdekoli v ukotvené části), columnRun (ukotvená část: [0, pinned − 1]; mimo ni skupina), canMoveColumn, moveColumnBy · table-headmenu.ts headMenuItems (moveLeft/moveRight jen canMove; Skrýt ne u zamčeného; Uvolnit ne u zamčeného) · table-colpanel.ts (šipka jen pro možný posun) · commit 19dbb595 (dřív columnRun locked = 1, disabled/aria-disabled) · dirigent:spec/082-tester-3.28 K2.1 -->
<!-- zdroj: app:src/ui/table-view/table-columns.ts PERSON_GROUPS, UNION_GROUPS, katalog sloupců (surname marriedSurname || lastName, birthSurname lastName, researchId /^P\d{1,7}$/, eventValues nejnovější první, sortKey jména), pinnedWidth 156 na telefonu · table-state.ts MIN_COLUMN_WIDTH, BAND_WIDTH, lockedColumn · table-checks.ts bandSeverity · table-colpanel.ts panelGroups · table-headmenu.ts headMenuItems · strings.ts table.group.*, col.*, columns, columnsCount, searchColumn, all, pinnedLabel, resetColumns, done, coverageRow, sortAsc, sortDesc, sortAdd, sortAddHint, filterColumn, pin, unpin, moveLeft, moveRight, hide, collapseGroup, expandGroup, computedFrom · commity 89602f35, 49b96d92, e4a35406 · refn (skupina person, textCell p.refn; commit 7e648e24, T54 F3), question, crossTree (crossTreeCell), personStatus (personStatusCell, cardStatus, CARD_STATUS_CLASSES), strings.ts table.col.refn, question, crossTree, personStatus · „Celé jméno“ (id `name`) a sloupec firstName, záhlaví „Ref. číslo“ bez „(REFN)“: commity 79764eba, 8fdf52ca (T54 G10, G3) · 3.30.0: app:45f7ca2a table-columns.ts:732 uPhoto (group uextra, skrytý) · app:0971647c table-columns.ts addedCell (dateCell, sortKey + zlomek dne, bez údaje emptyCell s textem earlier), sloupec added (group person, nenabízí se ve výchozím stavu), strings.ts table.col.added, table.earlier · e2e/person-list-table.spec.ts, src/__tests__/table-view-added.test.ts · app:cecd72a4 table-columns.ts lineage (group person, skrytý, getFocusPersonId, řazení paternal → both → maternal → descendant, prázdné poslední, filtr hodnot), table-grid.ts lineageHtml (znak ve zvoleném tvaru), strings.ts branchColors.tableColumn, tableBoth, tableDescendant, tableSlotBoth · app:675e1c5e strings.ts table.col.rLine „Linie výzkumu“ (do 3.29.0 „Linie“), src/__tests__/table-column-labels-unique.test.ts -->

<a id="A6.7.3"></a>
### A6.7.3 Dopočtené a náhradní hodnoty

Co ve stromu zapsané není, ale jde z dat spočítat, tabulka dopočte. Nic přitom do stromu nezapisuje.

| Hodnota | Jak se počítá |
|---|---|
| věk (při narození dítěte, sňatku, úmrtí) | z dat s dnem přesně („67“); z roku, měsíce nebo rozsahu jako rozsah („28–29“); z data s cca, před nebo po jako odhad („≈ 67“) |
| náhradní datum a místo | bez narození křest („křt. 3. 5. 1850“), bez úmrtí pohřeb („pohř. …“); věk z nich je odhad (≈) |
| **Rozdíl zapsaného věku** | o kolik let je zapsaný věk mimo rozsah věku z dat („+3“, „−2“); slovní věk a věk s cca, před, po se neporovnává |
| **Délka svazku** | od sňatku do rozvodu, jinak do první smrti z dvojice |
| **Pořadí mezi sourozenci**, **Počet sourozenců**, **Počet dětí**, **Počet svazků**, **Počet pramenů** | z vazeb a pramenů stromu |

- Data mají slovo přesnosti před sebou (**cca**, **před**, **po**). Nejisté datum je podtržené tečkami; nález to
  není. Datum se řadí podle svého začátku.
- **Hranice:** věk se nepočítá, když konec předchází začátek. Sloupce úmrtí mají u žijící osoby **Nevztahuje se**
  (u **Úplnost úmrtí** „žije“). **Věk otce/matky při narození** bez zapsaného rodiče je **Nevztahuje se**.
- **Ovládání:** nápověda u buňky („Křest, narození neznámé“, „Pohřeb, úmrtí neznámé“); u dopočteného sloupce
  v nabídce hlavičky „Vypočteno z: …“; legenda **Značky** ([A6.7.13](#A6.7.13)).

<!-- zdroj: app:src/ui/table-view/table-columns.ts ageCell (přesně / rozsah ageRangeBetween / ≈ approxAgeBetween; nic, když konec před začátkem), dateCell, qualifierWord, birthOrBaptism, deathOrBurial (náhrada, ≈), gapCell (recordedAgeGap), unionLength, naCell, parentsOf · src/dates.ts:448 ageRangeBetween, recordedAgeGap · table-model.ts dateNumber (začátek rozsahu) · strings.ts table.na, living, subst.*, qual.*, computedFrom, from.* · commit 8833da14 -->

<a id="A6.7.4"></a>
### A6.7.4 Úplnost a řádek pokrytí

Sloupce **Úplnost …** říkají, kolik sledovaných polí je vyplněno, v procentech.

| Sloupec | Počítá se z |
|---|---|
| **Úplnost narození** | datum, místo, otec, matka, pramen |
| **Úplnost svazku** | datum, místo, partner, pramen sňatku; u svazku bez sňatku (**Partneři**, **Odloučení**) jen partner |
| **Úplnost úmrtí** | datum, místo, pramen (ne u žijící osoby) |
| **Úplnost celkem** | narození, každý svazek a úmrtí, váženo počtem polí |

- Náhradní hodnota (křest, pohřeb) pole nevyplní. Nápověda u buňky vypíše, co chybí („chybí: místo narození,
  pramen narození“).
- **Řádek pokrytí** pod hlavičkou ukazuje u každého sloupce, kolik procent řádků má hodnotu („vyplněno 64 %“,
  nápověda „77 z 120“). Slovo „vyplněno“ stojí v prvním sloupci, ať je jím kterýkoli (od aplikace 3.28.0; dřív
  ve sloupci jména), v exportu XLSX také. U sloupců **Úplnost …** ukazuje průměrnou úplnost řádků (nápověda „průměr z 120“).
  Počítá jen řádky, které jsou právě vidět (po filtru a hledání). Buňky **Nevztahuje se**
  se nepočítají; u sloupců svazku se počítají svazky, které vyhoví filtru. Pod 50 % je číslo tučně; bez buňky,
  které by se týkal, je „–“.
- **Svazek bez sňatku** (typ **Partneři** nebo **Odloučení**): prázdné buňky sňatku (datum, místo, věk a zapsaný věk
  obou, rozdíl zapsaného věku, svědci, **Spolehlivost sňatku**) mají „–“ s nápovědou „Nevztahuje se: svazek bez
  sňatku“ a do řádku pokrytí ani úplnosti se nepočítají. Hodnota, která tam přesto je (začátek vztahu z formuláře
  svazku), se ukáže jako dřív.
- **Ovládání:** **Řádek pokrytí** v panelu **Sloupce** (na telefonu v **⋯**); ukládá se s pohledem.

<!-- zdroj: app:src/ui/table-view/table-columns.ts compCell, unionComp (pole a váhy, náhrada nevyplní) · table-coverage.ts cellFilled, columnCoverage, coverageCell, coverageLabel (LOW pod 50 %) · table-subrows.ts coverageUnionsOf · strings.ts table.compList.*, compField.*, missing, missingNone, compCounts, coverage, coverageOf · rozhodnutí Milan 10. 11. (spec 073, bod 5) · commit 8833da14 · průměr u sloupců úplnosti (kind percent): table-coverage.ts columnCoverage average, strings.ts table.coverageAverage, i XLSX, commit 56f3418c (T54 G12) · „vyplněno“ v prvním sloupci: app:4b1373a7 table-ui.ts coverageOf (firstId), table-xlsx.ts labelAt, commit 19dbb595 · svazek bez sňatku: table-columns.ts unionWithoutWedding (partners, separated), weddingCell, oneUnionFields (jen partner), strings.ts table.naNoWedding, compList.unionNoWedding, commit 8fdf52ca (T54 G5, MILAN.md rozhodnutí 21) -->

<a id="A6.7.5"></a>
### A6.7.5 Nálezy kontroly v buňkách

Tabulka ukazuje nálezy Kvality dat ([A5](A5-tree-check.md)) přímo u údaje, kterého se týkají: buňka je
podbarvená a má značku úrovně. Kontrola běží nad celým stromem na pozadí, když je aplikace volná.

| Úroveň | Značka v legendě |
|---|---|
| **chyba** | „Údaje si odporují.“ |
| **k ověření** | „Neobvyklá hodnota, stojí za ověření.“ |
| **stopa** | „Stopa pro pátrání, není to chyba.“ |
| **neobvyklé** (☆) | „Nález označený „Není chyba“.“ |

- Nález jde do buňky údaje: věk rodiče při narození do **Věk otce/matky při narození** u dítěte, nález ke sňatku
  do věku a data sňatku, zapsaný věk do zapsaného věku a jeho rozdílu, úmrtí před narozením do obou dat a věku,
  událost do sloupce události, rozdíl věku partnerů do partnera, možná duplicita do jména, zápis místa do buněk
  s tím místem. Nález bez vlastní buňky je jen ve sloupcích kontrol.
- Sloupce skupiny **Kontroly**: **Nálezy** (počet; „…“, dokud kontrola běží), **Nejvyšší úroveň**, **Neobvyklé,
  ověřené** (počet nálezů označených **Není chyba**).
- Nález označený **Není chyba** ([A5.7](A5-tree-check.md#A5.7)) v buňce zůstane jako **neobvyklé** („Neobvyklé,
  ale ověřeno“) a nepočítá se do nálezů.
- **Hranice:** strom jen ke čtení nález označit nedovolí („Strom je jen ke čtení: nález nejde označit.“).
- **Ovládání:** klik na značku otevře bublinu (na telefonu panel zdola): úroveň, text nálezu, „Nález 1 z 2“ a
  - **Není chyba** (oznámení „Označeno: není chyba“ s **Vrátit**); u neobvyklého **Hlásit znovu**;
  - **Kvalita dat ›** otevře dialog Kvality dat na skupině tohoto nálezu; u neobvyklého na seznamu označených.

  Buňky **Nálezy** a **Nejvyšší úroveň** otevřou seznam všech nálezů osoby (klik, Enter, klepnutí; na telefonu panel
  zdola): u každého úroveň, text a koho nebo čeho se týká; hlášené podle úrovně, označené **Není chyba** na konci.

  Legenda **Značky** („Značky v buňkách“) vysvětluje i nejisté datum, spolehlivost, náhradní hodnotu, dopočet
  a **Nevztahuje se**. Jak která značka vypadá: [A6.7.13](#A6.7.13).

<!-- zdroj: app:src/ui/table-view/table-checks.ts severityRank, parentAgeColumn, issueTargets (mapování nálezů na buňky), buildCheckIndex, CHECK_COLUMNS, applyChecks · table-ui.ts whenIdle (validateTreeData jednou), cellFindings · table-bubble.ts bubbleHeading, bubbleHtml, legendHtml, openBubblePanel, sheetElement · src/ui/tree-stats.ts showTreeValidationDialog (focus: skupina otevřená a posunutá; označené → seznam) · strings.ts table.sev.*, unusualChecked, notError, reReport, toQuality, dismissedToast, roNote, checksRunning, findingOf, legend, legendTitle, legendKind.*, legendText.* · commity 19cf28ea, e530019b, 59a8eed0 · seznam nálezů osoby z buněk Nálezy a Nejvyšší úroveň: commit 75de3a9b (T54 F5) -->

<a id="A6.7.6"></a>
### A6.7.6 Filtr, hledání a řazení

Filtr vybere řádky, hledání je zúží dál, řazení určí pořadí.

- **Čipy** tabulky osob (svazky čipy nemají, události a prameny mají vlastní, [A6.7.10](#A6.7.10), [A6.7.11](#A6.7.11)): **Žijící**, **Zemřelí** (vylučují se), **Pokrevní příbuzní**, **Rod** (výběr rodů),
  **Generace** (rozsah), **Víc svazků**, **Bez data narození**, **Nejisté datum** (narození nebo úmrtí),
  **Bez pramene**, **S nálezem** (chyba nebo k ověření; stopa ne), **Neobvyklé**, **Nepotvrzené z výzkumu**
  (jen strom z výzkumu). Čipy nálezů čekají na kontrolu („Až doběhnou kontroly“). Co se nevejde, je v **Další (n)**.
  - **Od aplikace 3.31.0:** za **Bez data narození** je čip **Bez místa**: osoby bez místa narození, sňatku, úmrtí
    i jiné události, tedy bez místa, které by ukázala mapa ([A6.5.8](#A6.5.8)).
  - **Od aplikace 3.33.0:** ve stromu s čísly domů jsou za **Bez místa** čipy **S domem s historií** (narození,
    sňatek, sčítání, bydliště nebo úmrtí v domě nad prahem, [S10.1](S10-houses.md#S10.1)) a **Bez domu** (žádný takový
    údaj v žádném domě). Vylučují se.
- **Filtr ve sloupci** (**Filtr…** v hlavičce) podle druhu sloupce:
  - hodnoty ze seznamu (pohlaví, stav svazku, úroveň nálezu, rod …);
  - rozsah **od**–**do** (u data **Rok**, u věku, počtu a procent číslo);
  - text: **obsahuje** · **začíná** · **je** · **není** (bez ohledu na velikost písmen a diakritiku; čip „Sloupec =
    hodnota ×“ nebo „Sloupec ≠ hodnota ×“; rychle z nabídky buňky, [A6.7.15](#A6.7.15));
  - u každého **Jen prázdné** · **Jen vyplněné**.
- Platí všechny filtry zároveň. Počet filtrů je na **Filtry (n)**, vše ruší **Zrušit filtry**. Bez řádku:
  „Nic nevyhovuje filtru“.
- **Hledat v tabulce:** od 2 znaků, bez ohledu na velikost písmen a diakritiku, ve viditelných sloupcích i
  v podřádcích svazků; shody jsou zvýrazněné, nad tabulkou je jejich počet.
- **Řazení:** klik na hlavičku řadí vzestupně, další klik sestupně, třetí řazení zruší; řadí se jen podle toho
  sloupce. Shift + klik přidá sloupec jako další klíč (další klik ho otočí, třetí odebere). Šipka ↑ ↓ u hlavičky
  má číslo pořadí klíče. Prázdné hodnoty jsou vždy na konci, v obou směrech. Čísla v textu se řadí jako čísla.
- **Hranice:** hledání se do pohledu neukládá ([A6.7.7](#A6.7.7)).
- **Od aplikace 3.30.0:**
  - vyloučení se sčítají: každé **Bez „{hodnota}“** z nabídky buňky ([A6.7.15](#A6.7.15)) je samostatný štítek
    „{Sloupec} ≠ {hodnota} ×“ vedle hlavního filtru sloupce, ve stejném i jiném sloupci. × zruší jen svůj štítek,
    **Zrušit filtry** všechny. Formulář štítku upravuje jen ten štítek, formulář v hlavičce hlavní filtr sloupce;
  - druhé **Jen „{hodnota}“** ve sloupci hodnotu přidá: „Otec = A nebo B“ (od čtyř hodnot „A, B +2“), řádek projde
    s kteroukoli z nich. **Bez** takové hodnoty ji zase odebere (s poslední se z ní stane vyloučení), **Jen**
    vyloučené hodnoty vyloučení zruší. Ve sloupci s hodnotami ze seznamu se vybrané hodnoty sčítají a ubírají stejně;
  - štítek „= …“ (a hlavička sloupce, dokud je jeho filtr **je**) má místo textového pole hodnoty sloupce
    k zaškrtnutí: nahoře zaškrtnuté, pod nimi ostatní v pořadí sloupce, každá jednou (stejná osoba, jinak stejný
    text bez ohledu na velikost písmen a diakritiku). Zaškrtnutá hodnota přibude, odškrtnutá zmizí a s poslední
    zmizí štítek. **obsahuje**, **začíná** nebo **není** vrátí textové pole s první zaškrtnutou hodnotou. Na telefonu
    mají řádky seznamu 48 px;
  - osoba, jejíž jméno ve stromu ukazuje i jiná osoba, má ve štítku, v seznamu hodnot a v souhrnu filtrů rok
    narození: „Jan Horák (nar. 1850)“. Ostatní hodnoty jsou beze změny;
  - pohled si štítky uloží ([A6.7.7](#A6.7.7)), pohled uložený dřív se otevře beze změny a verze dat zůstává.
    Starší aplikace použije všechna vyloučení a z „A nebo B“ jen první hodnotu;
  - hodně štítků se zkrátí „…“, **Zrušit filtry** zůstane v řádku.

<!-- zdroj: 3.33.0: app:e1d7dc37 src/ui/table-view/table-filter.ts CHIP_ORDER (…noPlace, histHouse, noHouse…), HOUSE_CHIPS (jen houses().any()), setChip (histHouse × noHouse), personPassesChip (lived().history, !lived().any), table-houses.ts lived (livedAtHouse, overThreshold) · strings.ts table.chip.histHouse, noHouse · spec 145 T9 §5 -->
<!-- zdroj: app:src/ui/table-view/table-filter.ts CHIP_ORDER, setChip (Žijící × Zemřelí), personPassesChip (finding: chyba nebo k ověření; unusual; unconfirmed jen researchTree, relN/relB/relD), CHECK_CHIPS, rodChoices, generationSpan, filterKindOf, cellPasses, foldText · table-filterbar.ts SEARCH_DELAY_MS, columnFilterForm, chipChoiceForm · table-state.ts řazení (vzestupně → sestupně → vypnuto; Shift přidá, otočí, odebere; prázdné na konci; Intl.Collator numeric) · strings.ts table.chip.*, chipRod, chipGen, moreN, filters, clearFilters, search, matches, noMatch, checksWait, matchContains, matchStarts, rangeFrom, rangeTo, rangeYears, onlyEmpty, onlyFilled · commity dd1d74bc, e64b8b06, fc746037 · je / není: strings.ts table.matchEquals, matchNotEquals (commit 05d9a9ab, T54 F4) · 3.30.0: app:ec39d469 table-filter.ts isExclusionItem, addWithoutFilter, addOnlyFilter (or, picked), removeColumnItemAt, mainItemIndex, setColumnFilter(at), equalValues · strings.ts joinOr (od 4 hodnot „A, B +2“), table.filterOr · app:8891a860 table-filter.ts columnEqualValues, equalChoices, equalsOf, equalValueLabel, namesakes, table.nameBorn (nar.), table-filterbar.ts (.tv-ff-values, 48 px na telefonu) · CHANGELOG.cs.md 3.30.0 „Filtry Tabulky“ · spec 103 K1.1–K1.5 · dirigent:test/vysledek-1116-app-103-tabulka.md, vysledek-1116-app-103-odkazy-083-razeni.md -->

<a id="A6.7.7"></a>
### A6.7.7 Pohledy tabulky

Pohled je uložené nastavení tabulky pod jménem. Vestavěné pohledy jsou hotová čtení stromu; vlastní pohled si
uloží člověk.

| Vestavěný pohled | Řádky | Co ukazuje |
|---|---|---|
| **Přehled** (výchozí pro osoby) | osoby | jméno, datum a místo narození, datum úmrtí, věk při úmrtí, partner, datum sňatku a věk při něm, nálezy, úplnost celkem; řazeno podle data narození |
| **Narození a rodiče** | osoby | narození a křest, rodiče, jejich věk při narození, úplnost narození; řazeno podle data narození |
| **Sňatky** (výchozí pro svazky) | svazky | pár, datum a místo sňatku, věk a zapsaný věk obou, stav, svědci, rozvod, děti, délka, prameny, úplnost; řazeno podle data sňatku |
| **Úmrtí** | osoby | úmrtí, příčina, pohřeb, věk a zapsaný věk při úmrtí, úplnost úmrtí; čip **Zemřelí**; řazeno podle data úmrtí |
| **Prameny a citace** | osoby | počet pramenů, doložení, spolehlivost narození a úmrtí; od nejméně pramenů |
| **Mezery** | osoby | úplnost celkem i po částech, narození, rodiče, prameny; od nejméně úplných; svazky sbalené |
| **Kontroly** | osoby | úroveň a počet nálezů, data, věk rodičů, sňatek; čip **S nálezem**; od nejvyšší úrovně, pak počtu nálezů |
| **Všechny události** (výchozí pro události) | události | typ, osoba nebo pár, datum, místo, věk při události, kmotři, svědci, oddávající, pramen; řazeno podle data |
| **Všechny prameny** (výchozí pro prameny) | prameny | titul, archiv, kniha a signatura, online, osob, údajů, přečteno výzkumem, přepis; řazeno podle titulu |

- **Pohled ukládá:** typ řádků, sloupce (pořadí, šířky, ukotvení, sbalené skupiny), řádek pokrytí, filtr, řazení
  a rozbalení svazků; od aplikace 3.30.0 i rozsah ([A6.7.19](#A6.7.19)) a seskupení řádků se sbalenými
  skupinami řádků ([A6.7.20](#A6.7.20)), u pramenů ne. Neukládá hledání, výběr řádku ani posun.
- Změněný pohled má štítek **změněno** a volby **Uložit**, **Uložit jako nový**, **Zahodit změny**. Vestavěný
  pohled se nemění ani nejde přejmenovat či smazat; jeho změny jdou jen **Uložit jako nový**. Vlastní pohled:
  **Přejmenovat…**, **Smazat** (s potvrzením). Vlastní pohledy jsou seřazené podle jména.
- Rozpracovaný stav tabulky si aplikace pamatuje pro každý strom na tomto zařízení; po obnovení stránky nebo
  aktualizaci aplikace je tabulka, jak zůstala. Patří k němu neuložené změny každého pohledu, i toho, ze kterého se
  přepnulo: po návratu má pohled dál štítek **změněno**. **Uložit**, **Uložit jako nový** a **Zahodit změny** je
  vyřídí. Poškozená část rozpracovaného stavu se vynechá.
- **Uložené pohledy jsou součástí stromu** (verze dat 17): uložení, přejmenování i smazání má krok zpět a zápis
  v historii změn. Jdou se stromem do zálohy (JSON) a při oddělení části stromu i do nového stromu.
  GEDCOM je nenese; strom z výzkumu si je při načtení nové verze ponechá. Poškozený pohled se při načtení vynechá.
- **Od aplikace 3.37.0 (výzkum 1.42.0):** pohledy jdou s odesláním do výzkumu, výzkum je vrací v každé další verzi
  stromu a zařízení je má jako počítač ([S2.2.4](S2-edits-from-the-app.md#S2.2.4),
  [S5.18](S5-phone.md#S5.18)). Při načtení verze z výzkumu se pohledy slučují po jednom: vyhraje novější změna,
  smazání platí i na druhé straně. GEDCOM je nese jen v exportu **Ke sdílení s ostatními** s režimem **Plná data**
  a celým stromem ([S6.6](S6-tree-from-another-program.md#S6.6)).
- **Hranice:** starší aplikace (od 3.19.0) otevře strom uložený aplikací 3.27.0 jen ke čtení a nikdy ho
  neuloží; po aktualizaci aplikace jde strom zase měnit.
- **Ovládání:** nabídka **Pohled** v liště tabulky (**Vestavěné**, **Vlastní**, **Uložit jako nový…**,
  **Přejmenovat…**, **Smazat**).

<!-- zdroj: app:0a1c0a22, c34a8e7a src/ged-lists.ts _STROM_VIEW, mergeAppItems (_UPD, _DEL), src/data.ts tableViewsDeleted · src/ui/import-export.ts wholeFile · research:9e415881, 1d553cdc src/core/apprecords.ts views.json · spec/168 K1.1, O4 -->
<!-- zdroj: app:src/ui/table-view/table-views.ts BUILTIN_VIEWS (9: overview, births, marriages, deaths, sources, gaps, checks, events, allSources), defaultViewId (události → Všechny události, prameny → Všechny prameny), defaultViewId, viewFromState, viewChanged, uniqueViewName, customViews (podle jména), workStorageKey strom.table.{treeId}, readTableWork, writeTableWork · table-columns.ts výchozí sloupce pohledů (:683 Sňatky, DEFAULT_VIEWS.events, .sources) · src/table-views-data.ts sanitizeTableView, keepTableViews (verze z výzkumu ponechá pohledy) · src/data.ts:298 sanitizeTableViews při načtení, :1720 saveTableView, deleteTableView (krok zpět, historie změn) · src/subtree.ts:148 · src/types.ts STROM_DATA_VERSION 17, StromData.tableViews · src/tree-manager.ts:630 isTreeNewer, src/data.ts:649 isNewerData (jen ke čtení, od aplikace 3.19.0) · src/ui/research-ui.ts, conflict-decide-ui.ts keepTableViews · strings.ts table.view, views.*, viewName.* (events, allSources), changed, save, saveAs, discard, builtinNote, saveAsMenu, renameMenu, deleteMenu, builtinLocked, viewWhat, deleteConfirm · commity d19a5942, c2d48747, 8ca649ff · neuložené změny všech pohledů v pracovním stavu (localStorage) se sanitizací: commit b1cbe546 (T54 G9, varianta c) -->

<a id="A6.7.8"></a>
### A6.7.8 Akce u řádku a úpravy

Klik vybere řádek (i podřádek svazku); šipky, Page Up/Down a Ctrl+Home/End výběr posouvají, Esc ho zruší.

| Akce | Co udělá |
|---|---|
| **Ukázat ve stromu** | přepne na pohled Rodina s osobou jako ústřední osobou, vystředěnou a zvýrazněnou |
| **Otevřít osobu** (Enter) | otevře stránku osoby |
| **Upravit…** (dvojklik) | otevře úpravu osoby; u podřádku svazku a v tabulce svazků vztahy osoby na tom svazku |

- V tabulce svazků se akce týkají osoby **Partner 1**.
- V tabulce událostí se týkají první osoby řádku a **Upravit…** otevře úpravu té události ([A6.7.10](#A6.7.10)); v tabulce
  pramenů je **Otevřít pramen** ([A6.7.11](#A6.7.11)).
- Po úpravě oznámení „Uloženo: …“, řádek krátce blikne a řádky zůstanou v pořadí. Řádek, který už filtru
  nevyhovuje, zůstane se štítkem „nevyhovuje filtru“ do další změny řazení, filtru nebo pohledu. Změnu z výzkumu
  ohlásí „Výzkum změnil 3 údaje: …“.
- Jeden údaj jde upravit i přímo v buňce ([A6.7.15](#A6.7.15)).
- **Od aplikace 3.30.0:** nabídka řádku (a panel řádku na telefonu) má **Přidat do seznamu ›** pro osoby řádku, výběr
  přes více řádků **Přidat N osob do seznamu ›**; v rozsahu pevného seznamu i **Odebrat ze seznamu**
  ([A11.5](A11-lists-of-people.md#A11.5), [A6.7.19](#A6.7.19)).
- **Hranice:** ve stromu jen ke čtení **Upravit…** není, ani **Přidat do seznamu ›**.
- **Ovládání:** tlačítka ⌖ ▤ ✎ na konci řádku, nad žádným textem buňky: u myši se ukážou, až ukazatel stál na
  řádku mimo ně, u vybraného řádku i s ukazatelem jinde; nabídka řádku (pravé tlačítko; i rozbalení svazků).
  Klepnutí prstem na řádek (telefon, úzké okno, zařízení ovládané hlavně dotykem) otevře panel s akcemi a se svazky („Svazek 1: … ·
  Upravit ›“).
- **Od aplikace 3.28.0:** klik myší nebo perem jen vybere řádek a buňku na každém zařízení, i na notebooku
  s dotykovou obrazovkou, na tabletu s myší a v úzkém okně; rozhoduje ukazatel kliku, ne zařízení. Do 3.27.0
  otevíral na dotykovém zařízení a v úzkém okně panel řádku každý klik. Akce řádku stojí na jeho konci, takže
  sloupec osob má na vybraném řádku celou šířku.

<!-- zdroj: app:src/ui/table-view/table-ui.ts tableMethods (tableRowAction: tree → Rodina, focus, highlight; open; edit → dialog osoby / panel vztahů na svazku), personOfRow (Partner 1), keepWork · table-refresh.ts keepOrder, watchEdit, changedKeys, bridgeChanges, namesList · table-grid.ts FLASH_MS · strings.ts table.act.*, dblClickHint, actionsOf, unionWith, editMore, staleRow, savedToast, bridgeToast · commity da6b9786, de46ae30, e4a35406 · od 3.28.0: table-grid.ts clickPointerType, isMouseLikePointer, table-ui.ts onRowClick (panel jen klepnutí a isPhoneBar | isCoarsePointer), commit ee38c7a6; rowActions ⌖ ▤ ✎ v .tv-acts-dock, armRowActions (myš a pero), commit 80c2ffb9 -->

<a id="A6.7.9"></a>
### A6.7.9 Export CSV a XLSX

Export uloží tabulku, jak je vidět, do souboru pro tabulkové programy: **CSV** nebo **XLSX** (sešit Excelu).

- **Co jde ven:** viditelné sloupce v pořadí tabulky (sloupce sbalené skupiny celé) a řádky po filtru, hledání a
  řazení. Hodnoty jsou, jak je tabulka píše: data v zápisu aplikace, „cca …“, „≈ 67“, „křt. …“, „–“.
- **Řádky:** bez filtru a hledání jdou ven všechny řádky („Vše zobrazené · 120 osob“). S filtrem nebo hledáním je
  na výběr:
  - **Zobrazené** (výchozí): jen řádky, které tabulka ukazuje, s počtem a připomínkou filtru („Zobrazené · 28 z 866
    osob (platí filtr: …)“);
  - **Všechny … bez filtru** („Všechny osoby bez filtru · 866“): všechny řádky toho typu v pořadí podle řazení, bez
    filtru i hledání.

  Řádek se štítkem „nevyhovuje filtru“ ([A6.7.8](#A6.7.8)) do zobrazených nepatří.
- Osoba se dvěma a více svazky: první svazek, který vyhoví filtru, je v jejím řádku, každý další v pokračovacím
  řádku s prázdnými údaji osoby. Za jménem je sloupec **Svazek** („1 z 3“).
- **CSV:** text, UTF-8 se značkou BOM, oddělovač středník, konce řádků CRLF; buňka, která by se v tabulkovém programu
  spustila jako vzorec, se zneškodní. Značky nálezů a barvy se nevyvážejí.
- **XLSX:** jeden list pojmenovaný podle pohledu.
  - Řádek 1 jsou skupiny sloupců (sloučené buňky), řádek 2 záhlaví, řádek 3 řádek pokrytí ([A6.7.4](#A6.7.4)).
    Ukotvené sloupce tabulky a tyto tři řádky jsou v listu ukotvené.
  - Každá skupina sloupců je osnova: jde sbalit, její první sloupec zůstane. Pokračovací řádky svazků jsou o úroveň
    níž pod řádkem osoby (úroveň 2 osnovy řádků).
  - Buňka s nálezem **chyba** nebo **k ověření** je podbarvená a nálezy má v komentáři. Stopa a neobvyklé barvu
    ani komentář nemají.
  - Počty, věky v celých letech a úplnost jsou čísla (úplnost a pokrytí jako procento); ostatní je text, jak ho píše
    tabulka (i „≈ 67“, „28–29“, data). Text se nikdy nestane vzorcem. Odkaz pramene je v buňce jako odkaz.
- **Od aplikace 3.30.0:** v rozsahu seznamu osob jsou první sloupce **#** a u pracovního seznamu **Hotovo** (✓)
  ([A6.7.19](#A6.7.19)); seskupená tabulka má před nimi sloupec **Skupina** ([A6.7.20](#A6.7.20)).
- **Soubor:** `{strom}_{pohled}_{RRRR-MM-DD}.csv` nebo `.xlsx`, bez diakritiky.
- **Ovládání:** **Export ▾** v liště tabulky (na telefonu v **⋯**): **Formát** „CSV · pro Excel a Tabulky Google“ nebo
  „XLSX · skupiny, ukotvení, barvy kontrol“, **Řádky**, **Stáhnout CSV** / **Stáhnout XLSX**; oznámení „Staženo: …“
  s počtem osob, řádků a sloupců.
- **Hranice:** export z menu stromu (**Tabulka osob (CSV)**, [A7](A7-book-pages-and-export.md)) je jiný soubor
  s pevnými sloupci.
- **Platí od:** aplikace 3.27.0
- **Od aplikace 3.33.0:** panel **Export ▾** má blok **Ochrana žijících osob** s výchozím režimem z Nastavení
  ([S11.3](S11-protecting-living-people.md#S11.3)). Pod ochranou zůstane řádek žijící osoby se jménem podle režimu,
  rokem narození jen u Iniciál a sloupci **#** a **Hotovo**; ostatní sloupce jsou prázdné („Žijící: jméno podle
  ochrany, ostatní sloupce prázdné.“). Svazky a události jdou z chráněných dat. Chráněné XLSX nemá barvy ani
  komentáře nálezů. Bez žijících se nic nemění ([S11.4](S11-protecting-living-people.md#S11.4)).
- **Od aplikace 3.36.0:** sloupce výzkumu chráněného exportu se čtou z chráněných dat: chráněná žijící osoba v nich
  nemá ID výzkumu a texty čekání, práce agenta, fronty a rozporů jmenují žijící jako soubor
  ([A6.7.14](#A6.7.14)).

<!-- zdroj: 3.36.0: app:a7493cf5 src/ui/table-view/table-privacy.ts protectTableExport, protectedResearchEnv (livingNames, scrubItem waiting/working/queue/conflictsOf) · dirigent:spec/151 C4, spec/166 K1.5 -->

<!-- zdroj 3.33.0: app:bda4fd2c, fbc447a0 src/ui/table-view/table-privacy.ts protectTableExport (LIVING_KEPT, checks null, blank), src/ui/table-view/table-ui.ts showTableExport (Nastavení, origin settings), table-viewbar.ts exportForm · strings.ts table.exportPrivacyWhat -->

<!-- zdroj: app:src/ui/table-view/table-export.ts tableCsvField (neutralizace vzorců), buildExportTable, buildTableCsv (BOM, ;, CRLF, pokračovací řádky, sloupec Svazek), fileNamePart, tableCsvFileName (csv | xlsx) · table-xlsx.ts buildTableXlsx (řádky 1–3, merges, outline sloupců za ukotvenou částí, pokračovací řádky outline 1, freeze, errorFill/warningFill + findingsComment jen chyba a k ověření, href), xlsxNumber (COUNT_COLUMNS, věk ^\d+$, procento) · src/xlsx.ts (ignoredErrors numberStoredAsText, styl @ pro text) · table-viewbar.ts exportForm (Formát, Řádky: Zobrazené / Všechny bez filtru jen s filtrem nebo hledáním) · table-ui.ts tableExportNow (unfiltered: všechny řádky typu v řazení, stale ven) · strings.ts table.export, exportFormat, exportRows, exportCsv, exportXlsx, exportAll, exportShown, exportFilterNote, exportUnfiltered.*, exportWhat.*, exportWhatAll.*, exportFile, exportDownload, exportDownloadXlsx, csvUnionCol, csvUnionOf, exportedToast · commity 2368683b, 5a67797b, 4308633b, e0ce4ec2, ebc1542f, e5b97725 · dirigent:prace/1110-app-tabulka-p2, 1110-app-tabulka-opravy -->

<a id="A6.7.10"></a>
### A6.7.10 Události v řádcích

Tabulka událostí má řádek na každou událost stromu: kdo, kdy, kde, v jakém věku a kdo byl u toho.

- **Co je řádek:**
  - každá událost osoby (křest, povolání, bydliště, vojsko …) a každá událost páru;
  - narození a úmrtí z údajů osoby, když je u nich něco zapsané (datum, místo, adresa, pramen; u úmrtí i příčina
    nebo věk);
  - sňatek svazku: u manželství vždy, u jiného vztahu („Začátek vztahu“) jen se zapsaným údajem; rozvod („Konec
    vztahu“), když je svazek rozvedený nebo je zapsaný jeho konec.
- **Sdílená událost** (bydliště, sčítání lidu, vojsko, vystěhování, přistěhování, naturalizace, vlastní událost) zapsaná u více osob
  stejně je jeden řádek se všemi osobami. Stejně znamená stejný typ, datum, místo, adresu, poznámku a prameny; datum
  musí být zapsané a k němu místo nebo pramen. Křest, povolání nebo titul je vždy jen jedné osoby.
- **Od aplikace 3.28.0:**
  - společná událost ([A10.1](A10-shared-events.md#A10.1)) je jeden řádek se všemi svými osobami, i když se její
    kopie liší. Stejné kopie bez společné události (starší data) se dál spojí do jednoho řádku podle údajů; to je jen
    pohled, úprava jde do jedné kopie;
  - buňka osob má počet („N osob“). Věk ukazuje věk každé osoby („42 · 38“) s bublinou „Věk podle zápisu · každý
    svůj“; liší-li se kopie, buňka má „liší se u N“ ([A10.3](A10-shared-events.md#A10.3));
  - úprava **Datum** nebo **Místo** přímo v buňce změní všechny kopie společné události („{Pole}: změněno u N osob
    ({událost}).“), jeden krok **Zpět**.
- **Sloupce** ve skupinách **Událost** · **Účastníci** · **Pramen**:
  - **Typ**, **Osoba nebo pár** (u páru nejdřív pokrevní příbuzný hlavní osoby), **Datum**, **Místo**;
  - **Věk při události** jako jinde ([A6.7.3](#A6.7.3)); do jednoho roku z přesných dat ve dnech („12 d.“); u více
    osob věk každé v pořadí jmen („–“ neznámý); u narození **Nevztahuje se**;
  - **Údaj**: hodnota události (povolání, titul), jinak příčina; u úmrtí příčina úmrtí;
  - **Kmotři**, **Svědci**, **Oddávající, křtitel**, **Jiní přítomní**: účastníci podle role; osoba stromu je odkaz;
  - **Pramen**: citované prameny „titul, signatura“, více oddělených středníkem; **Spolehlivost** údaje.
- **Od aplikace 3.36.0:** sloupec **Poznámka** ve skupině **Událost** ukazuje poznámku události (třeba domácnost
  u sčítání lidu); ve výchozím pohledu není. U povolání a titulu je poznámka hodnotou ve sloupci **Údaj** a buňka
  **Poznámka** je prázdná. Úprava v buňce změní všechny kopie sdílené události, jako **Datum** a **Místo**.
- **Čipy:** **Narození a křty** (i narození z údajů osoby), **Sňatky** (i zasnoubení, ohlášky, povolení, smlouva),
  **Úmrtí a pohřby** (i kremace, od aplikace 3.40.0 i exhumace), **Ostatní události**, **Bez pramene**.
- **Filtr podle účastníka:** klik na jméno účastníka nabídne „Filtr: kmotr …“ (u osoby stromu i **Otevřít osobu**).
  Filtr je čip „Kmotr: … ×“ (Svědek, Oddávající, křtitel, Přítomen) a nahradí předchozí filtr účastníka. Osobu stromu
  hledá podle osoby, zapsané jméno podle písmen bez ohledu na velikost, diakritiku a mezery.
  **Od aplikace 3.30.0** začíná nabídka (i list na telefonu a dotykovém zařízení) účastníka, který je osobou stromu,
  položkou **Přejít na {jméno}**: skok na jeho řádek v tabulce osob ([A6.7.16](#A6.7.16)). Jména ve sloupci
  **Osoba nebo pár** zůstávají, jak byla.
- **Kmotr, který se opakuje** ([A5.5](A5-tree-check.md#A5.5)) je v buňce účastníka jako **stopa**.
- **Ovládání:** vestavěný pohled **Všechny události**; akce u řádku ([A6.7.8](#A6.7.8)) se týkají první osoby řádku.
  **Upravit…** otevře u události osoby úpravu osoby na té události (u sdílené na první kopii), u narození a úmrtí
  úpravu osoby, u události páru její dialog, u sňatku a rozvodu vztahy osoby na tom svazku.
- **Hranice:** zástupné osoby řádky nemají; narození a úmrtí bez zapsaného údaje řádek nemají.
- **Platí od:** aplikace 3.27.0; 3.28.0: sčítání lidu u osoby je sdílená událost, společná událost je jeden řádek;
  3.30.0: **Přejít na …** v nabídce účastníka

<!-- zdroj 3.36.0: app:88f48b73 src/ui/table-view/table-columns.ts:1052 evNote, eventNoteCell (eventValueIsOnTag → prázdná), úprava všech kopií · strings.ts table.cols.evNote · dirigent:spec/166 B-N1 -->

<!-- zdroj: app:src/ui/table-view/table-events.ts buildEventRows (narození/úmrtí jen se zapsaným údajem, weddingRow: manželství vždy kromě marriageUnrecorded, partnersStart jen se zápisem; divorceRow), SHARED_TYPES (od 3.28.0 i census, app:34b2174c), shareKey (typ, vlastní název, datum, místo, adresa, poznámka, prameny; datum a místo nebo pramen), mergeParticipants, eventEditTarget, MARRIAGE_COUPLE_TYPES · table-columns.ts EVENT_COLUMNS, eventPersons (pokrevní první), eventAgeCell, eventAge (dny < 366), eventValueCell, eventSourceCell, eventPill, DEFAULT_VIEWS.events · table-filter.ts EVENT_CHIP_ORDER, EVENT_KIND_CHIPS, lifeCategory, participantChip, eventHasParticipant (foldName), setParticipantFilter · table-ui.ts tableNameAction, tableRowAction (event → editTableEvent) · table-checks.ts PARTICIPANT_ROLE, recurring (recurringGodparent v buňkách účastníků) · 3.28.0: app:80c2ffb9 table-events.ts (shareId → jeden řádek, bez shareId odhad podle shareKey), strings.ts table agePerPerson, sharedDiffers, events.sharedCellChanged · strings.ts table.rows.events, group.event, participants, source, col.ev*, godparents, witnesses, officiants, others, chip.ev*, chipParticipant.*, filterParticipant.*, evKind.*, ageDays, viewName.events · commity 8de751c2, 63ed9def · spec 073 §14.1 · dirigent:prace/1110-app-tabulka-p2 · 3.30.0: app:0b833e3d table-ui.ts tableNameAction (goTo první, i v listu isPhoneBar | isCoarsePointer; jména Osoba nebo pár beze změny), strings.ts table.link.goTo · spec 103 rozhodnutí D6 c -->

<a id="A6.7.11"></a>
### A6.7.11 Prameny v řádcích

Tabulka pramenů má řádek na každý pramen stromu (**Akce → Prameny**, [A3.1](A3-evidence-in-the-app.md#A3.1)) a říká,
kolik toho pramen ve stromu dokládá.

- **Sloupce** ve skupinách **Pramen** · **Použití**:
  - **Titul**, **Archiv**, **Signatura**, **Folium/strana**, **Snímek**, **Další umístění** ([A3.9](A3-evidence-in-the-app.md#A3.9)),
    **Online** (adresa pramene, jinak stránka jeho prvního výpisu,
    bez `https://`; webová adresa je odkaz ↗ do nového okna, jen http a https, zapsaná bez schématu („www.…“) se
    otevře přes https; klik na odkaz výběr řádku nezmění);
  - **Osob**: kolik osob má údaj, který pramen cituje; údaj svazku dokládá oba partnery;
  - **Údajů**: kolik údajů pramen cituje. Údaj je jeden seznam citací: citace osoby, narození, úmrtí, každá událost
    osoby, sňatek, rozvod a každá událost páru;
  - **Přečteno výzkumem**: kolik čtenářů přepis četlo („1 čtenář“, „2 čtenáři“: člověk v aplikaci a výzkum), jinak „ne“;
  - **Přepis**: ano / ne; v katalogu sloupců je i **Datum záznamu**.
- Výchozí sloupce: **Titul**, **Archiv**, **Signatura**, **Folium/strana**, **Snímek**, **Další umístění**, **Online**,
  **Osob**, **Údajů**. **Přečteno výzkumem** a **Přepis** jsou jen v panelu **Sloupce**.
- Starší pramen má celé umístění v **Další umístění** a nové buňky prázdné. **Signatura**, **Folium/strana** a
  **Snímek** se řadí přirozeně (9 před 10, 57–58 za 34), prázdné na konci v obou směrech; filtrují se jako text.
- Nad tabulkou může stát nabídka **Rozdělit podle návrhu…** ([A3.9.1](A3-evidence-in-the-app.md#A3.9.1)).
- Citace zástupných osob a pramenů příběhu se nepočítají.
- **Čipy:** **Bez osoby** (žádná osoba ho necituje), **Nepřečteno**, **S přepisem**, **Online** (stejně jako sloupec
  **Online**, i s adresou bez `https://`).
- **Ovládání:** vestavěný pohled **Všechny prameny**. U řádku **Otevřít pramen** a **Upravit…**; **Ukázat ve stromu**
  tu není.
  - **Otevřít pramen** otevře prohlížeč pramene (výřezy, citace; v něm **Upravit**, když jde strom měnit).
  - **Upravit…** (i dvojklik, na telefonu **Upravit…** v panelu řádku) otevře rovnou úpravu pramene, stejnou jako ve
    správě pramenů.
  - Po zavření je tabulka, jak byla: výběr, posun i aktivní buňka. Správa pramenů (**Akce → Prameny**) se otevírá
    dál z menu.
  - Do aplikace 3.29.0 otevíralo **Otevřít pramen** i **Upravit…** správce pramenů na tom pramenu.
- **Hranice:** ve stromu jen ke čtení (i zamčeném) se pramen jen ukáže, bez úprav.
- **Platí od:** aplikace 3.27.0; **Signatura**, **Folium/strana**, **Snímek** a **Další umístění** (dřív **Kniha,
  signatura, folio**) také 3.27.0; prohlížeč pramene a úprava rovnou 3.30.0

<!-- zdroj: app:a97de984 table-columns.ts:898-901 srcSig/srcFolio/srcImageNo, :1026 DEFAULT_VIEWS.sources, přirozené řazení · 8dd21adf table-bar.ts nabídka rozdělení · app:src/ui/table-view/table-sources.ts sourceUsage (PERSON_CITATION_FIELDS, události, PARTNERSHIP_CITATION_FIELDS pro oba partnery, bez zástupných, ne příběh), buildSourceRows (katalog data.sources), sourceReaders (readBy user/research/both) · table-columns.ts SOURCE_COLUMNS, urlCell, shortUrl, readersCell, DEFAULT_VIEWS.sources · table-filter.ts SOURCE_CHIP_ORDER (srcNoPerson persons 0, srcUnread, srcTranscript, srcOnline safeHttpUrl) · table-grid.ts rowTail (source: open + edit) · table-ui.ts tableRowAction (source → openTableSource), openTableSourceId (zamčený strom → showSourceViewer readOnly; od 3.30.0 app:05e24806: bez edit → showSourceViewer, s edit → showEditSourceModal, jen ke čtení → prohlížeč, focusTableAfterSource) · strings.ts table.rows.sources, group.source, group.use, col.src*, chip.src*, readers, act.openSource, viewName.allSources, sources.readBy.* · commity 1a3a49f1, 3cf69ffa · spec 073 §14.2 · dirigent:prace/1110-app-tabulka-p2 · odkaz a čip Online: safeWebUrl (http/https, www. → https, rel noopener noreferrer), commit 7e648e24 (T54 F10, F11) -->

<a id="A6.7.12"></a>
### A6.7.12 Citace a kmotři v tabulce osob

Tabulka osob má sloupce, které ukážou, z jakého pramene je narození, sňatek a úmrtí, a kdo byl kmotrem.

- **Citace** (skupina **Prameny**): **Narození: archiv**, **Narození: signatura**, **Narození: folium/strana**,
  **Narození: snímek**, **Narození: další umístění**, **Narození: URL** a totéž pro **Sňatek** a **Úmrtí**, v tomto
  pořadí; výchozí nejsou. Buňka ukáže hodnotu prvního citovaného pramene; další prameny jsou v tlačítku „+N“. Starší
  pramen má celé umístění v **… další umístění**. Bublina **Další citace**, list řádku pramene na telefonu a sloupec
  pramene v tabulce událostí uvádějí i signaturu, folium a snímek. Webová adresa ve sloupci **… URL** je odkaz do nového okna, jako ve sloupci **Online**
  ([A6.7.11](#A6.7.11)).
  - Narození bere citace narození, pak událostí narození a křtu; úmrtí citace úmrtí, pak událostí úmrtí, pohřbu a
    kremace; sňatek citace svazku (u podřádku svazku toho svazku). Každý pramen jednou.
  - Prameny z původu údaje ve výzkumu se nepočítají, jen citace v datech.
  - U žijící osoby mají sloupce úmrtí **Nevztahuje se**.
  - Řadí a filtruje se podle prvního pramene.
- **Od aplikace 3.27.0:** sloupce signatury, folia/strany, snímku a dalšího umístění (**… signatura** dřív ukazovala
  celé umístění).
- **Kmotři** (skupina **Narození a křest**): kmotři událostí narození a křtu, každý jednou; osoba stromu je odkaz.
  Kmotr, který se opakuje ([A5.5](A5-tree-check.md#A5.5)), má v buňce značku **stopa**.
- **Ovládání:** sloupce se zapínají po jednom v panelu **Sloupce** ([A6.7.2](#A6.7.2)). Klik na „+N“ otevře bublinu
  **Další citace** (na telefonu panel zdola); klik na pramen v ní otevře prohlížeč pramene (v něm **Upravit**), do
  aplikace 3.29.0 správce pramenů. Po zavření je tabulka, jak byla.
- **Platí od:** aplikace 3.27.0; prohlížeč pramene 3.30.0

<!-- zdroj: app:src/ui/table-view/table-sources.ts factCitations (narození: birthSourceIds + birth/baptism; úmrtí: deathSourceIds + death/burial/cremation; sňatek: sourceIds svazku; neznámé id ven, každý jednou) · table-columns.ts citeCell (první pramen, moreSources), bArch…dUrl (group sources, unionScoped, deathOnly → naCell), godparentsCell (group birth), personGodparents · table-checks.ts personRecurring (sloupec godparents) · table-grid.ts moreCitesHtml · table-ui.ts showTableCites, openTableSourceId (od 3.30.0 prohlížeč pramene, app:05e24806) · strings.ts table.col.bArch…dUrl (bUrl „Narození: URL“, commit 7e648e24, T54 F10); 3.27.0: a97de984 bSig/bFolio/bImage/bRef…dRef, table-bubble.ts, table-events source text, godparents, moreCites, citesTitle · commity 208d8b92, 21a132c1 · spec 073 §14.3, §14.5 · dirigent:prace/1110-app-tabulka-p2 (citace: jen citace v datech, ne FactReliability.sourceIds) -->

<a id="A6.7.13"></a>
### A6.7.13 Značky v buňkách

Přehled všeho, čím tabulka označí buňku nebo řádek. Legenda **Značky ⓘ** vpravo nad tabulkou (bublina „Značky
v buňkách“, na telefonu panel zdola) ukazuje první dvě tabulky: čtyři úrovně nálezu a pět druhů hodnoty; ve stromu
z výzkumu i třetí, značky výzkumu.

**Nálezy kontroly** ([A6.7.5](#A6.7.5)). Značka stojí na konci buňky za hodnotou; klik na buňku s nálezem otevře
bublinu nálezu.

| Značka | Jak vypadá | Co znamená (legenda) | Kde se objeví |
|---|---|---|---|
| **chyba** | plné červené kolečko s bílým „!“; buňka podbarvená do červena | „Údaje si odporují.“ | buňka údaje, kterého se nález týká; **Nálezy**, **Nejvyšší úroveň**; sbalená skupina |
| **k ověření** | plný jantarový čtvereček se zaoblenými rohy a „?“; buňka podbarvená do jantarova | „Neobvyklá hodnota, stojí za ověření.“ | jako chyba |
| **stopa** | malý prázdný šedý kroužek; buňka bez podbarvení | „Stopa pro pátrání, není to chyba.“ | jako chyba; kmotr, který se opakuje ([A6.7.10](#A6.7.10), [A6.7.12](#A6.7.12)) |
| **neobvyklé** | šedá prázdná hvězdička „☆“; buňka bez podbarvení | „Nález označený „Není chyba“.“ | buňka údaje; **Neobvyklé, ověřené**; **Nejvyšší úroveň**, když jsou všechny nálezy osoby označené |

- Kolečko a čtverec se liší tvarem i znakem, nejen barvou. Čtečka obrazovky značku přečte jako úroveň a text nálezu.
- **Nálezy** má značku nejvyšší úrovně za počtem; **Nejvyšší úroveň** ji má před slovem. Osoba bez nálezu má ve
  sloupci **Nálezy** bledou „0“.
- Sbalená skupina sloupců (úzký pruh) ukazuje nejvyšší značku ze svých buněk.

**Druhy hodnoty.** Žádná z nich není nález.

| Značka | Jak vypadá | Co znamená (legenda) | Kde se objeví |
|---|---|---|---|
| **nejisté datum** | datum podtržené tečkami; slovo **cca**, **před** nebo **po** menším šedým písmem před datem | „Cca, před, po nebo rozsah; není to nález.“ | sloupce dat ([A6.7.3](#A6.7.3)) |
| **spolehlivost** | šedý název stupně (v legendě **Potvrzeno**): **Potvrzeno**, **Doloženo**, **Pravděpodobné**, **Možné**, **Z rodokmenu**, **Vodítko**, **Bez pramene** | „Ve sloupcích Spolehlivost a výzkum; u svazků ve skupině Sňatek, u událostí ve skupině Pramen.“ | **Spolehlivost jména**, **narození**, **úmrtí**, **sňatku** (osoby, svazky), **Spolehlivost** (události); stupně: [S7.1](S7-reliability-and-verification.md#S7.1) |
| **náhradní hodnota** | zkratka **křt.** nebo **pohř.** v malém rámečku před hodnotou, hodnota kurzívou; nápověda „Křest, narození neznámé“, „Pohřeb, úmrtí neznámé“ | „Křest místo narození, pohřeb místo úmrtí.“ | datum a místo narození a úmrtí ([A6.7.3](#A6.7.3)) |
| **dopočteno** | šedé písmo; „≈ 67“ odhad, „28–29“ rozsah | „Rozsah z nepřesného data, ≈ z odhadu.“ | věky, rozdíl zapsaného věku, délka svazku, počty, generace, úplnost; u hlavičky „Vypočteno z: …“ |
| **nevztahuje se** | „–“ šedou kurzívou, v legendě stejně; nápověda „Nevztahuje se“ | „Údaj se osoby netýká.“ | úmrtí u žijící osoby (u **Úplnost úmrtí** „žije“), věk otce nebo matky bez zapsaného rodiče, sloupce svazku u osoby bez svazku, buňky sňatku u svazku bez sňatku (nápověda „Nevztahuje se: svazek bez sňatku“, [A6.7.4](#A6.7.4)), **Věk při události** u narození |

- Ve sloupcích **Spolehlivost …** se řadí od **Potvrzeno** po **Bez pramene** v pořadí z tabulky.

**Značky výzkumu** ([A6.7.14](#A6.7.14)), jen ve stromu z výzkumu. Kolečko výzkumu má kolem sebe lem, takže se i bez
barvy liší od kolečka chyby (bez lemu) a čtverečku k ověření. Legenda dodá: „Kruh s lemem znamená výzkum. ! a ?
výzkumu jsou jen ve sloupcích Výzkum, na údaji smí být jen ≠.“

| Značka | Jak vypadá | Co znamená (legenda) | Kde se objeví |
|---|---|---|---|
| **čeká** | plné jantarové kolečko s lemem a „!“ | „Výzkum čeká na rozhodnutí.“ | **Výzkum**, **Čeká na rozhodnutí** |
| **čeká zvenku** | prázdný jantarový kroužek s „!“ | „Čeká se na odpověď zvenku (dopis, archiv), rozhodovat není co.“ | **Výzkum**, **Čeká na rozhodnutí** |
| **rozpor** | plné jantarové kolečko s lemem a „≠“ | „Prameny se neshodují. Není to chyba v datech: rozhoduje se, kterému prameni věřit.“ | před hodnotou v buňce údaje (bez podbarvení, klik otevře rozpory); **Výzkum**, **Rozpory** |
| **otázka** | plné jantarové kolečko s lemem a „?“ | „Otevřená otázka nebo hypotéza.“ | **Výzkum**, **Hypotézy** |
| **agent** | otáčející se oblouk (při omezeném pohybu stojí) | „Agent u osoby právě pracuje (jen při sledování).“ | **Výzkum**, **Agent**; u jména osoby svislý pruh 3 px |
| **hotovo** | „✓“ | „Agent práci dokončil (na 4 s).“ | za jménem, **Agent** |

- Ve sloupci **Výzkum** je u osoby ve frontě agenta šedá tečka „·“ s „ve frontě“; „+2“ za značkou jsou další druhy
  signálu. Nové od výzkumu má ve svém sloupci tečku „•“.
- Sloupec, který má hodnotu jen při sledování výzkumu, má bez sledování „–“ se štítkem „živě“ (nápověda „Jen při
  sledování výzkumu“). Od aplikace 3.27.0 jen tehdy, když neodpovídá ani most výzkumu ([A6.7.14](#A6.7.14)).

**Další značky** (legenda je neukazuje):

| Značka | Jak vypadá | Co znamená | Kde se objeví |
|---|---|---|---|
| „…“ | bledé tři tečky; nápověda „Kontroly se počítají…“ | kontrola stromu ještě běží | **Nálezy**, **Nejvyšší úroveň**, **Neobvyklé, ověřené** |
| „◌ Kontroly se počítají…“ | prázdný kroužek a text vpravo nad tabulkou | totéž pro celou tabulku; čipy nálezů zatím čekají | nad tabulkou, vedle **Značky ⓘ** |
| procento s proužkem | číslo a krátký proužek, jehož vyplněná část je hodnota | úplnost ([A6.7.4](#A6.7.4)) | sloupce **Úplnost …** |
| tučné číslo, „–“ | v řádku pokrytí | pokrytí pod 50 % (u sloupců úplnosti průměr pod 50 %); „–“ sloupec bez buňky, které by se týkal | **Řádek pokrytí** ([A6.7.4](#A6.7.4)) |
| „+2“ | číslo v oválném rámečku za první citací | další citované prameny; klik otevře **Další citace** | citace narození, sňatku, úmrtí ([A6.7.12](#A6.7.12)) |
| „↗“ | za podtrženou webovou adresou | odkaz do nového okna | **Online**, citace „… URL“ ([A6.7.11](#A6.7.11), [A6.7.12](#A6.7.12)) |
| obrys buňky | tenký obrys 1 px | aktivní buňka ([A6.7.15](#A6.7.15)) | buňka vybraného řádku |
| textový kurzor | při najetí myší | buňka jde upravit na místě ([A6.7.15](#A6.7.15)) | upravitelné buňky |
| ●○, ●● | jedna nebo dvě plné tečky před „1 čtenář“, „2 čtenáři“; nápověda, kdo přepis četl | kolik čtenářů přepis četlo | **Přečteno výzkumem** ([A6.7.11](#A6.7.11)) |
| „12 d.“ | číslo s „d.“ | věk do jednoho roku ve dnech | **Věk při události** ([A6.7.10](#A6.7.10)) |
| ▾, ▸ | trojúhelník před jménem | svazky osoby rozbalené, sbalené ([A6.7.1](#A6.7.1)) | **Celé jméno** osoby se dvěma a více svazky |
| „3 svazky“ | u sbalené osoby v oválném rámečku za jménem; u rozbalené ve sloupci **Partner** šedou kurzívou | počet svazků osoby | řádek osoby |
| „└ Svazek 2 z 3“ | odsazený podřádek | jeden svazek osoby | podřádek svazku |
| „2 svazky mimo filtr · ukázat“ | tlačítko v odsazeném řádku | svazky, které nevyhoví filtru; ukázané jsou znevýrazněné | pod podřádky svazků |
| „nevyhovuje filtru“ | celý řádek bledý, text kurzívou na konci | řádek po úpravě už filtru nevyhovuje ([A6.7.8](#A6.7.8)) | do další změny řazení, filtru nebo pohledu |
| zvýraznění | podbarvené písmo shody | shoda hledání ([A6.7.6](#A6.7.6)) | viditelné sloupce |
| ↑, ↓ (↑1, ↓2) | šipka v hlavičce, s číslem při více klíčích | směr a pořadí klíče řazení ([A6.7.6](#A6.7.6)) | hlavička sloupce |
| −, + | znak u názvu skupiny | sbalit, rozbalit skupinu sloupců ([A6.7.2](#A6.7.2)) | řádek skupin nad hlavičkou |

- **Hranice:** export CSV značky ani barvy nenese; XLSX nese jen podbarvení a komentář u chyby a k ověření ([A6.7.9](#A6.7.9)).
- **Ovládání:** **Značky ⓘ** vpravo nad tabulkou.
- **Platí od:** aplikace 3.27.0

<!-- zdroj: app:src/ui/table-view/table-grid.ts MARK_GLYPH (error „!“, warning „?“, info prázdný, unusual „☆“), markHtml (role img, aria-label úroveň: text), cellClasses (aggregate, na, computed, uncertain, subst, ghost, issue), cellText („–“), cellInner (značka za hodnotou; u čísla vpravo za, jinak před slovem), moreCitesHtml „+N“, cellValueCore (tv-comp proužek 30 px, tv-subst, tv-qual), linkHtml „ ↗“, readersHtml (fs-dots), nameCell (▾/▸, tv-unions-pill unionsN, └ unionKofN, hiddenUnions), sort mark ↑/↓ s číslem, tv-group-toggle −/+ · table-bubble.ts legendHtml (4 značky + uncertain „1890–1892“, reliability ✓, subst křt., computed „≈ 67“, na „–“) · table-bar.ts createStatus (◌ checksRunning, legenda „Značky ⓘ“) · table-columns.ts checksPendingCell („…“ ghost), findingsCell („0“ ghost), topSeverityCell, unusualCell (☆), pillCell + reliabilityText + RELIABILITY_RANK (human, proven, probable, possible, import, lead, none), readersCell (dots [true, n > 1]), naCell (relD, fAge, mAge, unionScoped bez svazku, evAge narození), eventAge (ageDays) · table-subrows.ts aggregate „n svazků“ · table-checks.ts bandSeverity · table-coverage.ts LOW pod 50 % · index.html CSS .tv-mark--error (kolečko 16 px, --danger), --warning (čtverec radius 3px, --warning), --info (kroužek 10 px, okraj --text-faint), --unusual, .tv-cell--error/--warning (danger-soft, warning-soft), --uncertain (dotted), --na (kurzíva), --computed, .tv-subst, .tv-cites-more, .tv-row.is-stale, .tv-stale-note, mark.tv-hit · strings.ts table.legend, legendTitle, legendKind.*, legendText.*, sev.*, subst.*, qual.*, na, living, checksRunning, moreCites, citesTitle, readers, ageDays, unionsN, unionKofN, hiddenUnions, staleRow, col.relN/relB/relD/relW/evRel, reliability.human/proven/import/none, factStatus.probable/possible/lead · app f34d41e1 · Milan 10. 11. (dirigent:prace/1110-doc-tabulka-znacky bod 1) · pořadí stupňů podle RELIABILITY_RANK (Z rodokmenu před Vodítko), dirigent:prace/_drobnosti/doc.md · značky výzkumu: table-grid.ts RESEARCH_GLYPH (wait „!“, ext „!“, conf „≠“, q „?“, agent oblouk, done „✓“, queue „·“, new „•“), researchMarkHtml, conflictMarkHtml (≠ před hodnotou) · index.html .tv-rmark--wait/conf/q (kolečko 16 px, --signal-warn, lem box-shadow), --ext (prázdný kroužek), --agent (agSpin, prefers-reduced-motion), --done, .tv-agent-bar (3 px) · strings.ts table.res.legendName, legendText, legendNote, liveTag, liveOnly · aktivní buňka a kurzor: commity 05d9a9ab, be9ca8cd · spec 073 §16.3, U7 -->

<a id="A6.7.14"></a>
### A6.7.14 Výzkum v tabulce

Ve stromu z výzkumu ([S1](S1-connecting-app-and-research.md)) tabulka ukáže i to, co o osobách ví výzkum: co čeká na
rozhodnutí, rozpory pramenů, hypotézy, práci agenta, linie a výměnu se stromem. Do stromu nic nezapisuje.

- **Sloupce osob** (skupina **Výzkum**, ve výchozím stavu skrytá; zaškrtávátko **vše** zapne **Výzkum**, **Čeká na
  rozhodnutí**, **Rozpory**, **Hypotézy** a **Agent**):

  | Sloupec | Co ukazuje |
  |---|---|
  | **Výzkum** | nejnaléhavější signál osoby v pořadí čeká › rozpor › otázka nebo hypotéza › agent › ve frontě; „+n“ další druhy |
  | **Čeká na rozhodnutí** | počet a první položka; u čekání na jiné „zvenku: …“ (dopis odeslán, dotaz na rodinu …) |
  | **Rozpory** | počet otevřených rozporů a údaje („· narození, …“); „· lze rozhodnout v aplikaci“, kde to jde ([S2](S2-edits-from-the-app.md)) |
  | **Hypotézy** | počet otevřených hypotéz; „rozhodl agent“ |
  | **Úkoly výzkumu** | úkoly osoby ve frontě („2 · nejbližší 3. ve frontě“, „1 · právě běží“) |
  | **Agent** | „pracuje: {úkol}“, „ve frontě“, „hotovo“ |
  | **Linie výzkumu** (do aplikace 3.29.0 **Linie**) | místo osoby mezi liniemi (níže) |
  | **Materiály**, **Strom tu končí**, **Hledáno bez výsledku**, **Výměna s výzkumem**, **Původně v rodokmenu**, **Příběh**, **Kde se vyřizuje**, **Nové od výzkumu**, **Dostupnost pramenů**, **Farnost (výzkum)**, **Odhad narození** | co výzkum ví o materiálech osoby, o kraji stromu, o výměně se stromem, o pramenech a místech |

- **Svazky:** **ID výzkumu** (F…), **Linie výzkumu** (podle partnera z linie), **Agent** („pracuje na páru: …“) a
  **Rozpory** (rozpory ke sňatku a rozvodu u obou partnerů). **Prameny:** **ID výzkumu** (S…) a **Obraz**: „v počítači
  výzkumu“, „sken chybí v počítači výzkumu“ (zvýrazněné), „online (archiv)“.
- **Linie výzkumu:** v linii (partner osoby z linie „· partner“; vedlejší větev přidaná k linii patří do té linie),
  „vedlejší větev: {jméno}“, „ostrov“, „mimo linie“. **Mimo linie** jsou vedlejší větve nepřidané k linii, ostrovy a
  ostatní ([R2.3](R2-lines-and-queue.md#R2.3)). Linie bere tabulka živě z výzkumu, jinak ze souboru výzkumu; řadí se
  v pořadí linií výzkumu, pak větve, ostrovy a mimo linie, uvnitř podle generace. Sloupec i čipy linií jsou jen
  u výzkumu s liniemi.
- **Rozpor na údaji:** buňka údaje s otevřeným rozporem pramenů má před hodnotou „≠“, bez podbarvení. Klik na „≠“
  otevře bublinu s rozpory; čtečka obrazovky přečte „{hodnota}, rozpor pramenů: {údaj}“. Značky „!“ a „?“ výzkumu
  jsou jen ve sloupcích výzkumu ([A6.7.13](#A6.7.13)).
- **Čip Výzkum ▾:** jeden čip s nabídkou v oddílech **Signály**, **Linie**, **Výměna, prameny a místa**, **Další čipy
  výzkumu** a **Nové od výzkumu**; „Výběrem se blok Výzkum v řadě rozbalí.“ Čipy: **Čeká na rozhodnutí**, **S
  rozporem**, **S otázkou**, **Agent pracuje / ve frontě**, jeden na každou linii a **Mimo linie** (s počty),
  **Neodesláno**, **Změněno výzkumem**, **Rozhodnout tady**, **Čeká zvenku**, **Nové od výzkumu** (za 24 h, za 7 dní,
  od posledního otevření), **Jen v badatelně**, **Místo neurčeno**, **Rozhodl agent**, **Pozastaveno / odloženo**,
  **Strom tu končí**. Na telefonu je oddíl **Výzkum** v panelu **Filtry**, méně časté čipy pod **Další výzkum (n)**.
- **Vestavěné pohledy** (oddíl **Výzkum** v nabídce **Pohled**; jako ostatní vestavěné se nemění, [A6.7.7](#A6.7.7)):

  | Pohled | Co ukazuje |
  |---|---|
  | **Výzkum** | osoby se signálem: jméno, Výzkum, Čeká na rozhodnutí, Rozpory, Hypotézy, Agent, Úkoly výzkumu, narození, úmrtí; řazeno od nejnaléhavějšího, pak podle jména |
  | **Linie: {linie}** (pro každou linii) a **Mimo linie** | jméno, Linie výzkumu, generace, Výzkum, narození, úmrtí, Rozpory, Agent; čip linie; řazeno podle linie |
  | **Výměna s výzkumem** | osoby s výměnou: jméno, Výměna s výzkumem, Původně v rodokmenu, Nové od výzkumu, Rozpory, narození |

  Svazky jsou v nich sbalené a řádek pokrytí zapnutý. Prázdný pohled řekne „Výzkum teď nic nepotřebuje“ nebo „Strom a
  výzkum jsou srovnané“.
- **Bublina výzkumu:** klik na buňku výzkumu otevře bublinu (na telefonu panel zdola) s oddíly podle toho, co osoba
  má: **Čeká na rozhodnutí · n** (**Porovnat verze ›**, **Čeká na vyřízení ›**), **Čeká zvenku**, **Rozpory pramenů · n**
  (**Rozhodnout ›**), **Hypotézy** nebo **Otevřená otázka** (**Co ví výzkum ›**, [S3.5](S3-what-the-research-knows.md#S3.5)),
  **Agent pracuje** (**Sledovat výzkum ›**), **Úkoly výzkumu ve frontě** (**Otevřít úkol ve výzkumu**), **Materiály ›**,
  **Linie** nebo **Mimo linie** (**Ukázat linii ve stromu**, **Změnit ve výzkumu**), **Původně v rodokmenu** (**Vrátit
  hodnotu z rodokmenu**, jen s výzkumem na tomto počítači) a **Dostupnost pramenů**. Akce, která se potvrzuje ve
  výzkumu, má značku jako jinde ([S4.5.1](S4-research-from-the-app.md#S4.5.1)).
- **Naživo:** při sledování výzkumu se mění jen buňky, kterých se změna týká, pořadí řádků zůstane. U jména osoby,
  na které agent pracuje, běží svislý pruh. Nad tabulkou stojí „● Výzkum sledován naživo“, jinak „Výzkum: stav z
  {kdy}“.
- **Export:** CSV a XLSX nesou texty a počty („čeká; rozpor (1)“, „1: narození“, bez rozporu „0“), bez značek.
  Bez sledování (od aplikace 3.27.0 jen bez odpovědi mostu) jsou **Agent** a **Úkoly výzkumu** prázdné a oznámení řekne „Agent a Úkoly výzkumu jsou prázdné:
  výzkum se nesleduje.“ Řádek pokrytí má u sloupců výzkumu „–“.
- **Hranice:**
  - bez agenta (Archiv Stromu) a ve stromu jen ke čtení nejsou **Čeká na rozhodnutí**, **Úkoly výzkumu** a **Agent**
    ani čipy **Neodesláno** a **Rozhodnout tady**; pohled **Výměna s výzkumem** je jen ve výzkumu s agentem, který
    jde měnit;
  - **Agent** a **Úkoly výzkumu** mají hodnotu jen při sledování výzkumu, jinak „–“ se štítkem „živě“; čip **Agent
    pracuje / ve frontě** bez sledování nefiltruje. Od aplikace 3.27.0 platí obojí jen bez odpovědi mostu (níž);
  - ve stromu jen ke čtení bublina nemá akce: „Jen ke čtení: rozpory tu nejde rozhodnout.“
- **Bez sledování s mostem:** když most výzkumu na tomto počítači odpovídá, berou **Agent** a **Úkoly výzkumu** (i pruh
  u jména, čip **Agent** a export) práci agenta a frontu z pravidelného dotazu na most a vypadají jako při
  sledování. Prázdná fronta mostu nechá buňky prázdné. Tabulka se překreslí, když se odpověď mostu změní. Telefon se
  mostu neptá. Stejně funguje Přehled výzkumu bez sledování ([S4.1.5](S4-research-from-the-app.md#S4.1.5)).
- **Ovládání:** panel **Sloupce** → skupina **Výzkum**; čip **Výzkum ▾**; **Pohled** → oddíl **Výzkum**; **Značky ⓘ**.
- **Platí od:** aplikace 3.27.0 s výzkumem 1.31.0
- **Od aplikace 3.30.0:** výzkum v Tabulce dalšího okna, řádek agenta a posun k němu, štítek „Filtr výzkumu se teď
  nepoužije“: [A6.7.18](#A6.7.18).
- **Od aplikace 3.36.0:** export s ochranou žijících ([A6.7.9](#A6.7.9)) bere sloupce výzkumu z chráněných dat; texty
  čekání, práce agenta, fronty a rozporů v nich jmenují žijící jako soubor
  ([S11.4](S11-protecting-living-people.md#S11.4)).

<!-- zdroj: 3.36.0: app:a7493cf5 src/ui/table-view/table-privacy.ts protectedResearchEnv · dirigent:spec/151 C4 -->

<!-- zdroj: app:src/ui/table-view/table-research.ts RESEARCH_COLUMNS, RESEARCH_DEFAULT_COLUMNS (rSum, rWait, rConf, rHyp, rAgent), LIVE_ONLY (rTasks, rAgent), NEEDS_AGENT (rWait, rTasks, rAgent), rSum pořadí (čeká 5 › rozpor 4 › otázka 3 › agent 2 › fronta 1), researchLinesOf (živě /directions/people, jinak soubor _STROM_DIRECTION), personLineRole, isOffLine, researchChips, RESEARCH_SIGNAL_CHIPS, RESEARCH_MORE_CHIPS, researchChipOffer (xUnsent, xDecideHere jen research a ne jen ke čtení), researchChipActive (live), unionLineRole, unionResearchCell (UNION_FACTS), sourceImageCell, unionResearchIdCell, sourceResearchIdCell · table-views.ts pohledy Výzkum, Linie, Mimo linie, Výměna s výzkumem · table-research-bubble.ts, table-research-ui.ts · table-grid.ts conflictMarkHtml · table-export.ts (exportNotLive) · strings.ts table.res.*, table.col.r*, uResearchId, srcResearchId, srcImage · commity 53137620, 99b60acb, a2e1dc73, 02e88e9a, 32958eb4, fd9c220f, cf9e63d8, 4635c16e, 5857be6b, 970e6b88, 6b66e037, 9e51ff66 · research: GET /directions/people, funkce directions.places, brána APP_SHOWS_RESEARCH_TABLE (src/core/stromapp.ts), CHANGELOG.cs.md 1.31.0 „Výzkum v tabulce aplikace Strom“ · spec 073 §16, K7.1–K7.8 · bez sledování s mostem: app 8d564b35 src/ui/research-ui.ts unfollowedAgentNow (onComputer, researchStatusNow, status.working a queue), src/ui/table-view/table-ui.ts tableResearchAgentChanged · spec 057 K1.12 -->

<a id="A6.7.15"></a>
### A6.7.15 Aktivní buňka, nabídka buňky a úprava na místě

Klik na buňku vybere řádek a udělá z buňky aktivní buňku (tenký obrys); šipky ji posouvají. Aktivní buňku jde
zkopírovat, podle její hodnoty filtrovat a údaj v ní upravit přímo v tabulce.

- **Kopírovat:** Ctrl/Cmd+C bez vybraného textu zkopíruje text, který aktivní buňka ukazuje, bez značek, ikon a
  pilulek. Ručně vybraný text se kopíruje jako obvykle.
- **Nabídka buňky:** nabídka řádku (pravé tlačítko, Shift+F10) a panel řádku (klepnutí prstem na buňku) začínají
  volbami buňky **Kopírovat**, **Jen „{hodnota}“** a **Bez „{hodnota}“** (hodnota zkrácená asi na 24 znaků s „…“); pod
  nimi jsou akce řádku ([A6.7.8](#A6.7.8)). Nabídka se otevře u buňky, i když byl vybraný jiný řádek.
  - **Jen** a **Bez** nastaví filtr sloupce **je** / **není** ([A6.7.6](#A6.7.6)), čip „{Sloupec} = {hodnota} ×“ nebo
    „{Sloupec} ≠ {hodnota} ×“; porovnává se bez ohledu na velikost písmen a diakritiku. Buňka se jménem osoby porovnává
    osobu: **Jen „{otec}“** ve sloupci **Otec** ukáže sourozence, ne děti jmenovce.
  - Prázdná buňka nabídne **Jen prázdné** a **Jen vyplněné**, buňka s výčtem nastaví filtr hodnot. Buňka bez jedné
    hodnoty k porovnání (značka výzkumu, více jmen, úplnost, počet svazků) nabídne jen **Kopírovat**; vlastní jméno
    nebo titul řádku má jen akce řádku.
  - Filtr se uloží s pohledem ([A6.7.7](#A6.7.7)).
  - **Od aplikace 3.30.0:** **Bez** přidá další vyloučení vedle dřívějších a druhé **Jen** ve sloupci přidá svou
    hodnotu („= A nebo B“), místo aby filtr sloupce nahradily ([A6.7.6](#A6.7.6)). Buňka se jménem osoby je odkaz
    na její řádek ([A6.7.16](#A6.7.16)); nabídka řádku má navíc **Ukotvit řádek** ([A6.7.17](#A6.7.17)).
- **Úprava na místě:** upravit jde buňku, která stojí za jedním údajem stromu:
  - **Křestní jméno**, **Příjmení** (ukazuje-li příjmení po sňatku, upraví ho), **Rodné příjmení**, **Příjmení po
    sňatku**;
  - **Pohlaví** výběrem (**Muž**, **Žena**, **Neznámé**) a **Ref. číslo**;
  - datum a místo narození, křtu, úmrtí a pohřbu, **Příčina úmrtí** a **Zapsaný věk při úmrtí**;
  - **Povolání**, dokud má osoba nejvýš jedno;
  - údaje svazku (tabulka svazků, podřádek svazku, řádek osoby s jedním svazkem): **Stav svazku** výběrem
    (**Manželství**, **Partneři**, **Rozvedení**, **Odloučení**, jako ve formuláři svazku), datum a místo sňatku,
    zapsaný věk každého z partnerů při sňatku (**Zapsaný věk při sňatku**, **Zapsaný věk partnera**, **Zapsaný věk
    1** a **2**), **Datum rozvodu** a **Místo rozvodu**. Prázdná buňka údaj svazku založí, jako ho založí formulář
    svazku. U svazku bez sňatku ([A6.7.4](#A6.7.4)) se buňky sňatku neupravují.

  **Celé jméno** se v buňce neupravuje (skládá se z více částí), stejně jako dopočtené buňky, kontroly, výzkum, citace,
  počty a vztahy; dvojklik na ně otevře **Upravit…**.
- **Pole** stojí v buňce. Jen ve sloupci užším než nejmenší šířka pole (text a datum 100 px, místo 140 px, výběr
  90 px) je pole širší a leží nad řádkem se stínem (od aplikace 3.28.0; dřív leželo přes sousední buňku). **Enter** uloží, **Esc** zruší, **Tab** a **Shift+Tab** uloží a přejdou na další nebo
  předchozí upravitelnou buňku řádku, klik jinam uloží. Ve výběru uloží hodnotu klik myší hned; po výběru šipkami
  ji uloží Enter, Tab nebo klik jinam. Datum se čte jako ve formuláři osoby; nečitelné zůstane
  v poli s chybou „Datum nejde přečíst (např. 15.5.1880, 1880, kolem 1880)“. Místo nabízí místa stromu. Bez jména
  i příjmení se neuloží nic: „Jméno nebo příjmení musí zůstat“.
- **Uložení** jde stejnou cestou jako formulář osoby (údaje svazku jako formulář svazku) a je to jeden krok zpět
  (Ctrl/Cmd+Z), i když prázdná buňka údaj založila. Křest a pohřeb upraví první
  takovou událost (její další údaje a citace zůstanou), nebo ji přidá; prázdné pole smaže jen ten údaj. Pak řádek
  blikne, zůstane na místě a oznámení řekne „Uloženo: {jméno}“.
- **Hranice:** na místě nejde upravovat ve stromu jen ke čtení nebo zamčeném, v Archivu Stromu, na telefonu a
  u zamčené osoby. Na telefonu se údaj upraví přes panel řádku → **Upravit…**.
- **Ovládání:** dvojklik, **F2**, **Enter** na aktivní buňce (u buňky s nálezem otevře Enter nejdřív bublinu nálezu),
  v nabídce řádku **Upravit buňku** (F2). Upravitelná buňka má při najetí myší textový kurzor.
- **Platí od:** aplikace 3.27.0

<!-- zdroj: app:src/ui/table-view/table-grid.ts copyKey (Ctrl/Cmd+C, copyPlainText), F2, Enter (has-issue → onIssue, has-finds → onFindings, jinak startEditAt, jinak open), Escape, Tab · table-ui.ts showTableRowMenu (cellPart, cell-edit „Upravit buňku“ s F2), tableCellChoices, tableCellSheetBlocks, :1663 úprava na místě ne v jen ke čtení, archivu, na telefonu (isPhoneBar) · table-edit.ts editTargetOf, PERSON_FIELDS (surname: marriedSurname || lastName, birthSurname, marriedSurname, bDate…burPlace, occ), UNION_FIELDS (wDate, wPlace), editChangeOf (normalizeDateInput, první křest a pohřeb, prázdné pole smaže jen údaj, beze jména neuloží) · strings.ts table.cell.copy, only, without, edit, badDate, nameNeeded, editLabel, onlyEmpty, onlyFilled, matchEquals, matchNotEquals, savedToast · commity 05d9a9ab, be9ca8cd, 28aabdc8 · spec 073 U9 (T54 F4, F8, F9) · T54 2. kolo: table-edit.ts PERSON_FIELDS (firstName, gender, refn, dCause, dAgeRec), UNION_FIELDS (wAgeRec, pAgeRec, rec1, rec2, divDate, divPlace, uStatus), WEDDING_FIELDS (ne u unionWithoutWedding), editOptionsOf (GENDERS, UNION_STATUSES v pořadí formuláře svazku), table-grid.ts select (klik myší uloží hned), commity 8fdf52ca, 79764eba (T54 G3, G10) · nabídka u buňky jiného řádku: commit 400ccda8 (T54 G7) · pole v buňce: table-grid.ts EDITOR_MIN_WIDTH (text 100, date 100, place 140, select 90), placeEditor, commit 80c2ffb9 · panel klepnutím: commit ee38c7a6 · 3.30.0: app:ec39d469 table-ui.ts tableCellChoices (addOnlyFilter, addWithoutFilter) -->

<a id="A6.7.16"></a>
### A6.7.16 Odkazy na osoby a skoky ‹ ›

V tabulce osob a svazků je jméno osoby stromu v buňce odkazem na její řádek. Z otce, matky, partnera, kmotra nebo
svědka se tak jde na jejich řádek bez hledání a zpět.

- **Kde:** buňky tabulky osob a svazků, které jmenují osobu stromu: **Otec**, **Matka**, **Partner**, kmotři,
  svědci, partneři svazku. Vlastní jméno řádku (**Celé jméno**) odkazem není. Jméno vypadá jako text buňky,
  podtrhne se jen pod ukazatelem myši; text při najetí ukáže celé jméno. Víc jmen v jedné buňce má každé svůj odkaz.
- **Skok:** vede vždy do tabulky osob (i z tabulky svazků). Řádek osoby je uprostřed, sloupec se posune do
  zorného pole, buňka je aktivní a řádek krátce blikne. Cílová buňka:
  - přes partnera buňka **Partner** na řádku toho svazku (svazek se rozbalí) a v ní je vyznačené jméno, odkud se
    přišlo, dokud je buňka aktivní;
  - jinak buňka **Celé jméno**; také když sloupec **Partner** není vidět.
- **‹ ›:** na začátku lišty tabulky od prvního skoku. ‹ vrátí typ řádků, posun a buňku, odkud skok vyšel, a zavře
  svazek, který skok rozbalil; › skok zopakuje. Text při najetí říká kam („Zpět na Jan Horák“, „Znovu na Marie
  Vlková“); bez kroku tím směrem je tlačítko vypnuté. Kroky jsou jen skoky přes jména, ne ruční změna typu řádků,
  pohledu nebo filtru. Paměť má 50 kroků a každé okno ([A6.8](#A6.8)) svou; jiný strom ji začne znovu.
- **Osoba skrytá filtrem nebo hledáním:** skok se neprovede a pod lištou se objeví pruh „Filtr skrývá: {jméno}.“:
  - **Zobrazit dočasně** ukáže řádek na jeho místě v řazení, ztlumený s „mimo filtr“, mimo počet řádků. Zmizí
    se změnou filtru, řazení, pohledu nebo typu řádků a s ‹;
  - **Zrušit filtry** vypne filtr i hledání a skok provede;
  - × nebo Esc pruh zavře, nic se nezmění.
  - osoba, jejíž řádek je ukotvený ([A6.7.17](#A6.7.17)): skok vede rovnou na její ukotvený řádek pod záhlavím,
    bez pruhu.
- **Události:** v tabulce událostí jména odkazem nejsou; nabídka účastníka začíná **Přejít na {jméno}**
  ([A6.7.10](#A6.7.10)).
- **Hranice:**
  - skok spustí jen prostý klik myší nebo perem (bez Ctrl, Shift, Alt a bez tažení). Výběr textu, úprava buňky
    dvojklikem jinde v buňce a F2 fungují jako dřív; dvojklik hned po skoku neudělá nic;
  - klepnutí prstem otevře panel řádku jako dřív; ten začíná oddílem **Osoby v buňce** s řádkem **Přejít na
    {jméno}** pro každou osobu buňky;
  - ústřední osoba stromu se skokem nemění.
- **Ovládání:** klik na jméno; **Enter** na aktivní buňce s jedním jménem skočí, s více jmény nabídne **Přejít na…**;
  ‹ › na liště a Alt+← / Alt+→ v tabulce.
- **Platí od:** aplikace 3.30.0

<!-- zdroj: app:0b833e3d src/ui/table-view/table-grid.ts personLinks (osoba bez role účastníka, ne agregát), namesHtml (tv-nm--jump, title celé jméno), linksIn (ne sloupec name), klik jen isMouseLikePointer bez modifikátorů a e.detail 1, jumpedAt + JUMP_DOUBLE_MS (dvojklik po skoku nic), Enter (tableLinkPick), Alt+←/→ onHistory · table-ui.ts tableNameAction (persons, unions), tableJumpStep (přes p1/p2 nebo partner → via partner), tableJumpBy, tablePersonShown, tableRunJump (rowType persons, setExpanded, flash, jumpTo), tableHistory (rowType, scroll, buňka, zavře rozbalený svazek, ruší dočasné zobrazení), tableLinkPick, showTableRowSheet (link.inCell) · table-jump.ts JUMP_HISTORY_MAX 50, JumpHistory, jumpTargetCell (partner jen je-li sloupec vidět, jinak name) · table-notice.ts (role status, Zobrazit dočasně, Zrušit filtry, ×, Esc) · table-bar.ts updateNav (vidět od prvního skoku, aria-disabled) · strings.ts table.link.goTo, pick, inCell, enterHint, hidden, showTemp; table.nav.back, backTo, forward, forwardTo; table.outsideFilter · e2e/table-view-links.spec.ts · CHANGELOG.cs.md 3.30.0 „Odkazy v Tabulce“ · spec 103 K3.1–K3.3, ZADANI_DEV_tabulka-odkazy-ukotveni D1–D4, D6 · dirigent:test/vysledek-1116-app-103-odkazy-083-razeni.md · ukotvená osoba skrytá filtrem: app:9b2b6dca table-ui.ts tablePersonPinned, grid.jumpToPin (bez pruhu) · spec 103 Rozhodnutí 16. 11. (díl C) -->

<a id="A6.7.17"></a>
### A6.7.17 Ukotvené řádky

Ukotvený řádek zůstane pod záhlavím tabulky, zatímco se tabulka posouvá. Slouží k porovnání řádků, které jsou
v tabulce daleko od sebe.

- **Jak se ukotví:** nabídka řádku → **Ukotvit řádek** (za **Upravit…**). Text vybraný přes víc řádků (tažením
  nebo Shift+klik) a pravý klik do něj nabídne **Ukotvit řádky (n)** pro osoby těch řádků; podřádek svazku se počítá
  jako jeho osoba. Na ukotveném řádku je místo toho **Uvolnit řádek**.
- **Jak vypadají:** pod záhlavím v pořadí tabulky, osoba i s podřádky svazků jako v těle tabulky. Jméno ukotveného
  řádku má plný špendlík, jeho vlastní řádek v těle tabulky obrysový. Zabírají nejvýš třetinu výšky tabulky, víc
  řádků se posouvá ve vlastním posuvníku. Aktivní buňka, úprava v buňce, klávesnice i akce řádku v nich fungují.
- **Filtr ukotvený řádek neskryje:** řádek, který filtr nebo hledání skrývá, zůstane ukotvený, ztlumený
  s „mimo filtr“.
- **Štítek** „Ukotvené řádky (n) ×“ na začátku řady filtrů: × uvolní všechny. **Zrušit filtry** ukotvení nechá.
- **Hranice:**
  - nejvýš 10 řádků; položka, která by mez překročila, je vypnutá s „Ukotvit jde nejvýš 10 řádků.“;
  - ukotvení platí pro jeden strom a jeden typ řádků v tomto okně: jiný strom nebo typ řádků je uvolní, pohled,
    filtr ani hledání ne. Do pohledu se neukládá a pohled kvůli němu nemá **změněno**. Po zavření stromu nebo
    obnovení stránky není;
  - pořadí ukotvených řádků se po úpravě nemění, dokud se nezmění řazení, filtr, hledání nebo pohled;
  - řádek, který ze stromu zmizí, se uvolní sám;
  - jen počítač a tablet (na tabletu v panelu řádku). Telefon, ani otočený na šířku, ukotvení nemá.
- **Ovládání:** nabídka řádku (pravé tlačítko, Shift+F10) **Ukotvit řádek** / **Ukotvit řádky (n)** / **Uvolnit
  řádek**; štítek **Ukotvené řádky (n)** s ×.
- **Platí od:** aplikace 3.30.0
- **Od aplikace 3.38.0:** v tabulce Osoby vybírá Shift+klik řádky ([A6.7.21](#A6.7.21)), ne text. **Ukotvit řádky
  (n)** a přidání do seznamu dál nabídne jen text vybraný přes víc řádků tažením; výběr řádků je nepoužije.

<!-- zdroj 3.38.0: app:e48cbcd3 src/ui/table-view/table-grid.ts (Shift+mousedown preventDefault, výběr řádků), table-ui.ts tableRowPinEntry a act.toListN dál z tableAreaRowKeys · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-178-p2 -->
<!-- zdroj: app:354e3675 src/ui/table-view/table-pins.ts PIN_MAX 10, TablePins (jeden strom a typ řádků; pohled, filtr, hledání je nechají; jen paměť okna, ne v pohledu), prune, ordered (pořadí do změny řazení, filtru, hledání, pohledu; D7 a), pinRanks · table-ui.ts tableRowPinEntry (ne isPhoneBar; many z tableAreaRowKeys, unpin, disabled + limit), tablePinnedLines (podřádky svazků jako v těle, D5 a; outside), showTableRowSheet (tablet), changeTablePins · table-grid.ts .tv-pinrows (role rowgroup, nejvýš třetina těla s vlastním posuvem), tv-outside · table-filterbar.ts štítek pinRow.chip s × (unpinAll; Zrušit filtry ukotvení nechá) · strings.ts table.pinRow.one, many, unpin, chip, unpinAll, zone, rowSr, limit; table.outsideFilter · e2e/table-view-pins.spec.ts · CHANGELOG.cs.md 3.30.0 „Odkazy v Tabulce“ · spec 103 K4.1–K4.4, D5, D7 · dirigent:test/vysledek-1116-app-103-odkazy-083-razeni.md -->

<a id="A6.7.18"></a>
### A6.7.18 Výzkum v Tabulce dalšího okna

Tabulka v dalším okně ([A6.8](#A6.8)) ukazuje výzkum tak, jak ho má hlavní okno: sloupce, čipy a pohledy výzkumu,
značku agenta u osoby, na které pracuje, i jeho frontu ([A6.7.14](#A6.7.14)). S výzkumem mluví jen hlavní okno;
další okno dostává jeho stav. Při sledování výzkumu Tabulka dalšího okna sleduje agenta
([S4.1.7](S4-research-from-the-app.md#S4.1.7)).

- **Čipy a pohledy:** skupina **Výzkum** je v Tabulce každého okna se stromem výzkumu. Čipy, které platí jen při
  sledování, jsou živé, když hlavní okno sleduje výzkum, jinak jsou jako v hlavním okně ([A6.7.14](#A6.7.14)).
  Uložený pohled s filtry výzkumu se v obou oknech otevře stejně.
- **Filtr výzkumu bez výzkumu** (v každém okně, i v hlavním): pohled, který filtruje podle výzkumu (čip výzkumu nebo
  filtr sloupce výzkumu), když tabulka údaje výzkumu nemá, ukáže všechny řádky a vedle názvu pohledu řekne „Filtr
  výzkumu se teď nepoužije“. Na telefonu je tam jen jantarová tečka s tímto textem v nápovědě.
- **Řádek agenta:** řádek osoby, na které agent pracuje, má v dalším okně podklad v barvě sledování, linku v buňce
  jména a jméno tučně, i v odpojeném okně. Hlavní okno má dál svislý pruh u jména ([A6.7.14](#A6.7.14)).
- **Posun k agentovi:** okno, které agenta sleduje a není pozastavené, posune řádek agenta doprostřed, když agent
  přejde na jinou osobu a její řádek není celý vidět. Posun je plynulý (300 ms, při omezeném pohybu hned), aktivní
  buňka, výběr ani fokus se nemění a vodorovně se nic neposouvá. Řádek, který je vidět, a ukotvený řádek agenta
  ([A6.7.17](#A6.7.17)) tabulku neposunou. Pozastavené a odpojené okno neposouvá.
- **Pauza:** kolečko nad mřížkou, tah posuvníku, stisk v řádcích (buňka, jméno) a klávesy pohybu a posunu v mřížce
  sledování v okně pozastaví ([S4.1.7](S4-research-from-the-app.md#S4.1.7)). Lišta, záhlaví a stavový řádek Tabulky
  pauzu nespustí, jen prodlouží běžící.
- **Řádek agenta skrytý filtrem:** v okně, které agenta sleduje (i pozastaveném), se tabulka neposune a stavový řádek
  řekne „Řádek agenta skrývá filtr“ s **Zobrazit dočasně**. To ukáže dočasný řádek jako u skoku na osobu
  ([A6.7.16](#A6.7.16)) a posune se k němu. Poznámka zmizí, jakmile je řádek agenta vidět. Dokud je poznámka vidět,
  stav výzkumu a „Jen ke čtení“ ve stavovém řádku ustoupí (obojí říká pruh okna); v okně do 400 px ustoupí i počet
  řádků a **Značky ⓘ**. Ukotvený řádek agenta poznámku nemá.
- **Bubliny výzkumu:** akci z bubliny buňky výzkumu ([A6.7.14](#A6.7.14)) provede hlavní okno: spustí ji, jen když
  ji jeho bublina u té osoby právě nabízí, a přenese se do popředí (ne u akce, která otevírá terminál výzkumu).
  Pramen v tabulce pramenů a web archivu se otevřou v dalším okně. Vlastní odpověď na čekající položku se v dalším
  okně nenabízí; **Čeká na vyřízení ›** otevře panel v hlavním okně. Když je hlavní okno zavřené, akce, které by
  provedlo, v bublině nejsou.
- **Ovládání:** aplikace: **Zobrazit dočasně** ve stavovém řádku Tabulky; stav sledování v pruhu okna
  ([S4.1.7](S4-research-from-the-app.md#S4.1.7)).
- **Platí od:** aplikace 3.30.0

<!-- zdroj: app:34513c94 src/windows/agent-state.ts, agent-mirror.ts, src/ui/agent-window-ui.ts (zrcadlo stavu agenta, Tabulka čte vstup výzkumu z hlavního okna) · src/ui/table-view/table-filter.ts researchFilterIdle (čip výzkumu nebo sloupec fromResearch, bez ctx.research) · table-viewbar.ts .tv-view-note (role status) · index.html .tv-view-note na telefonu jen tečka · d24ff2ec src/ui/table-view/table-ui.ts tableAgentRow (jen windowAgentFollow, tj. další okno; attached posune, attached/paused poznámka, ukotvený ne), tableShowAgentRow, tableAgentFollowChanged · table-grid.ts revealKey(center, smooth, keepSelection), REVEAL_GLIDE_MS 300, prefers-reduced-motion · index.html .tv-row.is-agent (--follow-c1-soft, linka, font-weight 600, bez tv-agent-bar) · src/ui/live-follow-ui.ts (pauza Tabulky: kolečko, posuvník, stisk v řádcích, klávesy; lišta, hlava, stavový řádek ne) · table-bar.ts updateAgentNote (tv-status-agent, aria-live polite, showTemp) · 18dbb544 (poznámka: stav výzkumu a jen ke čtení ustoupí; do 400 px počet, Značky, ◎) · b8d21457 src/windows/window-table-research.ts (TABLE_BUBBLE_ACTION, bubbleRunsHere source / web, hlavní okno ověří nabídku, do popředí ne u terminálu, bez odpovědi čekající položky, při zavřeném hlavním okně vynechané) · strings.ts table.agentRowHidden, table.researchFilterOff, table.link.showTemp · CHANGELOG.cs.md 3.30.0 „Výzkum v Tabulce dalšího okna“, „Sledování agenta ve všech oknech“ · spec 097 K1.2, K3.1, K3.2, O4, dotaz 6 · app:docs/ZADANI_DEV_sledovani-ve-vsech-oknech.md §5; ZADANI_UIX dotazy 11, 14, 15 · prace/1116-app-097-sledovani-okna -->

<a id="A6.7.19"></a>
### A6.7.19 Rozsah: seznam osob

Tabulka ukazuje celý strom, nebo jeden seznam osob ([A11](A11-lists-of-people.md)). Rozsah zúží řádky na osoby
seznamu; filtr, hledání a čipy pak platí uvnitř něj.

| Řádky | V rozsahu seznamu |
|---|---|
| **Osoby** | osoby seznamu v pořadí seznamu; první sloupec **#** je pořadí, řazení „Řazení: # (pořadí seznamu)“ |
| **Svazky** | svazky, kde je aspoň jeden partner v seznamu; partner mimo seznam je šedý |
| **Události** | události, kterých se účastní aspoň jedna osoba seznamu |
| **Prameny** | vždy celý strom: „Prameny nemají rozsah podle seznamu.“ |

- Rozsah platí pro Osoby, Svazky a Události najednou. Počty v přepínači **Řádky** a nad tabulkou počítají jen
  rozsah. Řazení podle jiného sloupce jde; po návratu na celý strom pořadí seznamu zmizí.
- Rozsah není čip filtru: **Zrušit filtry** ho nezruší.
- **Pracovní seznam** ([A11.8](A11-lists-of-people.md#A11.8)): za **#** je sloupec **Hotovo** (zaškrtávátko, klik nebo
  mezerník) a mezi čipy **Zbývá** a **Hotovo** (vylučují se).
- **Odebrat ze seznamu:** v rozsahu pevného seznamu je v nabídce řádku osoby (i pro výběr přes více řádků); osoba
  z tabulky hned zmizí, oznámení má **Zpět**.
- **Osoba mimo seznam:** skok na osobu odkazem ([A6.7.16](#A6.7.16)) na osobu, která v seznamu není, řekne
  „Osoba není v seznamu: {jméno}.“ s **Zobrazit dočasně** · **Celý strom** · ×. Dočasně ukázaný nebo ukotvený řádek
  ([A6.7.17](#A6.7.17)) mimo seznam je znevýrazněný, má **#** „–“ a štítek „mimo seznam“.
- **Smazaný seznam:** tabulka se vrátí na celý strom a řekne „Seznam pohledu už není, ukazuje se celý strom.“
- Rozsah se pamatuje s pohledem ([A6.7.7](#A6.7.7)), s rozpracovaným stavem tabulky a v novém okně (⧉, [A6.8](#A6.8)).
- **Export CSV a XLSX** ([A6.7.9](#A6.7.9)) v rozsahu nese sloupce **#** a **Hotovo** první; **Všechny … bez filtru**
  znamená všechny řádky rozsahu.
- **Hranice:** strom bez seznamů má v **Rozsah** jen **Celý strom** a **Spravovat seznamy…**; ve stromu jen ke čtení
  není ani **Spravovat seznamy…**, ani **Hotovo** a **Odebrat ze seznamu** jako úpravy.
- **Ovládání:** **Rozsah ▾** v liště tabulky: **Celý strom**, **Seznamy** (ikona druhu, počet osob, ✓ u zvoleného),
  **Spravovat seznamy…**. Na počítači zůstane první řádek lišty jeden: kde je místa málo, nápis **Rozsah** se
  skryje a celý strom je jen značka. Na telefonu **⋯ → Rozsah ›**. Ze seznamu: **Otevřít v Tabulce**
  ([A11.3](A11-lists-of-people.md#A11.3)).
- **Platí od:** aplikace 3.30.0
- **Od aplikace 3.31.0:**
  - **Výběr okna** ([A6.6](#A6.6)), který není seznam (rod, předci, potomci, linie výzkumu), je v **Rozsah ▾** jako
    oddíl **Výběr okna** s řádkem „Výběr: {jméno} · {počet}“; lišta tabulky pak ukazuje „Výběr: {jméno}“. Řádky jsou
    jako v rozsahu seznamu, jen bez vlastního pořadí: bez sloupců **#** a **Hotovo**. Osoba mimo výběr: „Osoba není ve
    výběru: {jméno}.“;
  - rozsah výběru sleduje výběr okna: jiný výběr ho nahradí, výběr seznamu přepne na rozsah toho seznamu, zrušený
    nebo zaniklý výběr vrátí **Celý strom**. Rozsah výběru patří oknu, s pohledem Tabulky se neukládá;
  - v rozsahu seznamu nebo výběru je v **⋯** Tabulky poslední řádek **Na mapě**: výběr okna se nastaví na ten seznam
    nebo výběr a otevře se Mapa s rozsahem **Výběr** ([A6.5.7](#A6.5.7)). V dalším okně ([A6.8](#A6.8)) to provede
    hlavní okno; bez hlavního okna je řádek nedostupný („Hlavní okno není otevřené.“).
- **Od aplikace 3.36.0:** výběrem okna může být i rodina osoby ([A6.6.5](#A6.6.5)). **Rodina osoby** v **⋯** stránky
  osoby otevřené nad Tabulkou přepne Tabulku na rozsah **Výběr**. Mezi rychlými výběry **Změnit výběr** v **Rozsah ▾**
  je „Rodina osoby: {ústřední osoba}“ před předky.

<!-- zdroj 3.31.0: app:src/ui/table-view/table-scope.ts (kind 'selection', klíč sel:…, jen pos, bez # a Hotovo) · table-ui.ts (oddíl scopeSelGroup jen pro výběr, který není seznam; rozsah sleduje výběr okna; openTableForSelection; ⋯ Na mapě jen v rozsahu seznamu nebo výběru, poslední řádek) · table-views.ts (rozsah výběru se s pohledem neukládá) · table-bar.ts (název výběru a ikona druhu) · table-notice.ts notInSelection · src/windows/window-show-on-map.ts (další okno → hlavní okno) · strings.ts table.scopeSelGroup, scopeSel, notInSelection, onMap, onMapNoMain · app:2a578474, 39020cf1 · ZADANI_DEV_vyber-osob §5, §6 · spec 098 -->
<!-- zdroj: app:src/ui/table-view/table-scope.ts tableScopeOf, scopeRows (Osoby v pořadí, svazek s partnerem, událost s osobou, prameny nikdy), scopeCounts, outsideScope, applyScopeCells · table-ui.ts setTableScope (Osoby, Svazky, Události najednou; LIST_SORT # ↑; zpět bez num), dropGoneScopes + scopeGone, tableScopeRows (Spravovat seznamy… ne v isReadOnly), showTableScopeMenu, tableScopeSheetRows, toggleTableDone, tableRowRemoveIds, hiddenJump.outsideList (:2204), leadColumnsOf (# a Hotovo), export :3125 scopeRows · table-notice.ts:60 (scopeGone, notInList, Celý strom) · table-views.ts:258, :272 view.scope · table-bar.ts tv-scope-btn · strings.ts table.scope, scopeWhole, scopeManage, scopeSources, scopeGone, notInList, outsideList, sortList, col.num, col.done, chip.left, chip.done, lists.toast.removed · app:211323e8, 33fa6cd4 (# a Hotovo v exportu), 9681a1f4 (N1 jeden řádek lišty) · ZADANI_DEV §9, §13d · spec 084 K3.* -->

<a id="A6.7.20"></a>
### A6.7.20 Seskupit podle

Řádky tabulky jdou seskupit podle jedné hodnoty. Každá skupina má záhlaví s hodnotou a počtem řádků a jde sbalit.

| Řádky | Seskupit podle |
|---|---|
| **Osoby** | **Linie výzkumu** (jen strom s liniemi), **Rod**, **Příjmení**, **Místo narození**, **Století narození**, **Desetiletí narození**, **Generace**, **Pohlaví**, **Povolání**, **Přidáno – den** / **měsíc** / **rok** ([A11.7](A11-lists-of-people.md#A11.7)), **Hotovo / zbývá** (jen v rozsahu pracovního seznamu) |
| **Svazky** | **Desetiletí sňatku**, **Místo sňatku**, **Rod partnerů**, **Počet dětí** |
| **Události** | **Druh události**, **Desetiletí**, **Místo** |
| **Prameny** | neseskupují se |

- Seskupuje se jen jednou úrovní. Skupiny jdou vzestupně podle hodnoty (čas, číslo, abeceda); řádky bez hodnoty
  jsou poslední skupina „bez hodnoty“ (u Přidáno „dříve“). Uvnitř skupiny platí řazení tabulky. Prázdná skupina
  se neukáže.
- Řádek s více hodnotami (více linií, více povolání, svazek dvou rodů) je v každé své skupině. Stavový řádek pak
  řekne „N různých osob · K skupin“.
- Seskupení je vidět jako čip „Seskupeno: …“ s ×; filtr a hledání platí dál. Skok na řádek ve sbalené skupině ji
  otevře.
- Seskupení se pamatuje s pohledem ([A6.7.7](#A6.7.7)). Hodnota, kterou typ řádků nebo strom nenabízí, se nepoužije.
- **Export CSV a XLSX** seskupené tabulky má první sloupec **Skupina**; řádek ve více skupinách je tam v každé.
- **Ovládání:** **⋯** Tabulky → **Seskupit podle ›** (**Bez seskupení** zruší), **Sbalit všechny skupiny** /
  **Rozbalit všechny skupiny**. Záhlaví skupiny: klik, Enter nebo mezerník sbalí a rozbalí, ← sbalí, → rozbalí.
  Na telefonu **⋯ → Seskupit podle**; záhlaví skupiny zůstává nahoře při posunu.
- **Platí od:** aplikace 3.30.0

<!-- zdroj: app:src/ui/table-view/table-group.ts PERSON_KEYS, UNION_KEYS, EVENT_KEYS, offeredGroupKeys (lines jen s liniemi, done jen pracovní seznam), multiValued, groupRows (vzestupně, NO_VALUE_KEY poslední, řazení uvnitř, prázdné ne), noValueLabel (lists.earlier), groupKeysOfRow (skok otevře), groupedExportRows · table-export.ts:131 groupCol · table-views.ts:259, :273 view.group, groupingFits · table-ui.ts tableGroupOffer, tableExportGroups, setTableGroupBy, ⋯ Tabulky :3377, telefon :3423 · strings.ts table.groupBy, groupNone, grouped, groupsCollapse, groupsExpand, groupKey.*, groupNoValue, distinct, groupsN, groupCol · app:84331c31 · ZADANI_DEV §10, §11 · spec 084 K4.* -->

<a id="A6.7.21"></a>
### A6.7.21 Výběr řádků a Vyplnit u vybraných

V tabulce Osoby jde vybrat víc řádků a jedné hodnotou vyplnit jeden sloupec u všech najednou, např. místo narození
u sourozenců z jedné matriky.

- **Výběr řádků:** Shift+klik vybere řádky od posledního kliknutého, Cmd+klik (Ctrl+klik) přidá nebo odebere jeden
  řádek; na tabletu totéž dlouhé podržení řádku. První přidaný řádek nechá vybraný i dosavadní řádek. Od dvou řádků
  ukazuje stavový řádek „3 vybrané“ · **Vyplnit u vybraných…** · **Zrušit výběr** (vybraný zůstane jen aktivní
  řádek). Bez výběru řádků počítá **Vyplnit u vybraných** i řádky textu vybraného přes víc řádků.
- **Kde se otevře:** stavový řádek; nabídka řádku a panel řádku na tabletu **Vyplnit u vybraných (n)…** (předvybere
  sloupec buňky, na kterou se kliklo); **⋯** Tabulky jako první položka. Telefon výběr řádků nemá: **⋯** › **Vyplnit
  u řádků filtru…** vyplní všechny řádky filtru („Všechny řádky filtru (12)“, bez filtru „Všechny zobrazené řádky
  (12)“), v okně přes celou výšku.
- **Okno:** **Sloupec** (**Místo narození**, **Místo úmrtí**, **Příjmení**, **Rodné příjmení**, **Bydliště**,
  **Vyznání**, **Povolání**), **Hodnota** s nabídkou hodnot stromu (místa, příjmení podle četnosti, vyznání i běžná,
  povolání) a **Které buňky**: **Jen prázdné** (předvoleno) nebo **Přepsat i vyplněné**.
- **Náhled před zápisem:** „Změní se u 3 osob“, pak řádky „jméno: staré → nové“; ztlumené ty, které se nezmění:
  „(beze změny)“, „(vyplněno, nepřepíše se)“, „(víc hodnot, nezmění se)“ (osoba s víc povoláními, bydlišti nebo
  vyznáními) a „(uzamčeno, nezmění se)“. Nejvýš 100 řádků, pak „a další (n)“. Tlačítko „Vyplnit u 3 osob“ je bez
  změny vypnuté; Enter vyplní, Esc, × nebo **Zrušit** zavře.
- **Zápis:** každá buňka jako její vlastní úprava ([A6.7.15](#A6.7.15)): **Příjmení** u osoby s příjmením po sňatku
  zapíše to; **Bydliště** a **Vyznání** zapíšou jedinou událost osoby, bez ní ji přidají. Celé vyplnění je jeden krok
  zpět („vyplnění místa narození u 3 osob“); změněné řádky bliknou a výběr zůstane. V okně Tabulky jde krok do
  hlavního okna.
- **Hranice:**
  - jen řádky **Osoby**; výběr se neukládá do pohledu a nepřejde do nového okna; řádek, který tabulka přestane
    ukazovat, z výběru vypadne;
  - nenabízí se ve stromu jen ke čtení, v archivu výzkumu ani v režimu prohlížení;
  - **Ukotvit řádky (n)** a přidání do seznamu výběr řádků nepoužijí ([A6.7.17](#A6.7.17)).
- **Ovládání:** aplikace: Shift+klik, Cmd/Ctrl+klik, dlouhé podržení; **Vyplnit u vybraných…**, **Vyplnit u
  vybraných (n)…**, **Vyplnit u řádků filtru…** (telefon), **Zrušit výběr**.
- **Platí od:** aplikace 3.38.0

<!-- zdroj 3.38.0: app:e48cbcd3 src/ui/table-view/table-fill.ts FillStatus, fillPreview, fillCount, fillChanges, writeFill (runBatch undo.fill), table-state.ts (výběr řádků, kotva, jen p, prune), table-grid.ts (Shift+klik, Cmd/Ctrl+klik, dlouhé podržení 500 ms), table-bar.ts (selectedN, fillSelected, clearSelection), table-ui.ts (nabídka řádku fillSelectedN, ⋯ Tabulky, telefon fillFiltered, panel; tableAreaRowKeys; isReadOnly, archiv, prohlížení), table-edit.ts editChangeOf (příjmení → marriedSurname, bydliště a vyznání jedna událost) · strings.ts table.selectedN, fillSelected, fillSelectedN, fillFiltered, clearSelection, table.fill.*, undo.fill · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-178-p2 -->

<a id="A6.8"></a>
## A6.8 Pohled v samostatném okně

Na počítači jde každý pohled otevřít v samostatném okně, třeba na druhém monitoru, a to v libovolném počtu. Hlavní
okno zůstane na svém pohledu. Ukládá jen hlavní okno; ostatní okna mu úpravy posílají a dostávají od něj strom.

- **Kde to jde:** na počítači (Windows, macOS, Linux, ChromeOS), i s dotykovou obrazovkou, v okně širším než 640 px.
  Na telefonu a tabletu (Android, iOS, iPadOS) a v exportované aplikaci (soubor HTML) se ⧉ neukazuje a zkratky nic
  neotevřou.
- **Co okno převezme:** strom, osobu ve středu a to, co pohled ukazuje: u Tabulky typ řádků, filtry, hledání,
  uložený pohled, řazení a vybraný řádek; u Rodiny přiblížení, u Vějíře kruhy, u Mapy místa a přiblížení. Pak má
  okno vlastní stav. Obnovení okna (F5) drží jeho pohled i osobu.
- **Co okno umí:** místo lišty aplikace má hlavičku: název stromu, přepínač pohledů (pod 960 px jako „{pohled} ▾“),
  **Sledovat výběr** ([A6.8.1](#A6.8.1)), **Vrátit**, **Znovu** a ⧉ **Otevřít další okno**. Přepínač stromů, nabídku **Výzkum**,
  Nastavení ani malý panel výzkumu okno nemá. Od aplikace 3.30.0 je místo **Sledovat výběr** přepínač **Výběr**
  ([A6.8.4](#A6.8.4)), od aplikace 3.31.0 se jmenuje **Vybraná osoba** ([A6.8.1](#A6.8.1)). Výběr osob ([A6.6](#A6.6))
  má okno vlastní.
- **Úpravy:** v okně jde upravovat osobu (nabídka osoby, **Upravit**) i buňku Tabulky. Uloží je hlavní okno, jdou
  vrátit jako jeho kroky a hned se ukážou ve všech oknech. **Vrátit** a **Znovu** v hlavičce okna vrací a opakují kroky hlavního okna. Když se
  strom mezitím změnil v jiném okně, úprava se nepoužije: „Strom se mezitím změnil v jiném okně. Úprava se nepoužila,
  data jsou obnovená.“ Rozepsaná buňka Tabulky přitom zůstane („Rozepsané zůstalo · Enter použije, Esc zahodí“).
- **Výzkum:** spojení s výzkumem (most, sledování, posílání úprav) obsluhuje jen hlavní okno. Položky výzkumu
  v nabídce osoby v okně stojí pod nadpisem **Výzkum · provede hlavní okno** a provede je hlavní okno. Při živém
  sledování výzkumu ([S1.4](S1-connecting-app-and-research.md#S1.4)) jsou okna jen ke čtení jako hlavní okno: „Jen ke
  čtení · hlavní okno sleduje výzkum“ s **Přejít do hlavního okna**.
- **Hranice:**
  - ⧉ v hlavním okně ukazuje počet dalších oken („2 další okna“, pod 1280 px jen číslo). Jeho nabídka má nahoře
    **Otevřená okna** (u každého **Přenést do popředí** a ×) a **Zavřít vše**;
  - od 5 otevřených oken aplikace upozorní, že každé další okno potřebuje paměť; nic nezakáže;
  - okno zablokované prohlížečem se ohlásí („Prohlížeč nové okno zablokoval…“) se **Zkusit znovu**;
  - titulek okna nese pohled a strom („Tabulka – Horákovi – Strom“), titulek hlavního okna strom („Horákovi – Strom“).
- **Ovládání:** aplikace: ⧉ **Otevřít v novém okně** vedle přepínače pohledů (nabídka šesti pohledů, u
  stromu z výzkumu i **Přehled výzkumu**, [S4.1.6](S4-research-from-the-app.md#S4.1.6)); ⧉ v liště Tabulky za
  **Export ▾**; na záložce pohledu Ctrl+klik (macOS ⌘+klik), prostřední tlačítko nebo pravý klik (Shift+F10) →
  **{pohled} v novém okně**.
- **Platí od:** aplikace 3.28.0
- **Od aplikace 3.30.0:** při živém sledování výzkumu sleduje agenta každé okno ve svém pohledu a pruh okna říká,
  jak okno sleduje, místo „Jen ke čtení · hlavní okno sleduje výzkum“ ([S4.1.7](S4-research-from-the-app.md#S4.1.7)).
  Tabulka v okně ukazuje výzkum jako v hlavním okně ([A6.7.18](#A6.7.18)).
- **Od aplikace 3.35.0:** ⧉ v hlavičce okna otevře nabídku s **Otevřít další okno** a **Pamatovat si toto okno**;
  nabídka ⧉ hlavního okna má u stromu se zapamatovanými okny pod **Otevřená okna** skupinu **Rozložení oken**
  ([A6.8.5](#A6.8.5)). Okno zapamatovaného druhu se otevře na svém místě, i na jiné obrazovce
  ([A6.8.6](#A6.8.6)).

<!-- zdroj: app:4b1373a7 src/windows/window-open.ts isDesktopSystem, windowsOffered (role main, ne isViewMode, > MOBILE_MAX 640, ne isPhoneBar), openInNewWindow · src/windows/window-controls.ts openWindow (BLOCKED_TOAST_MS 10 s, win.retry; MANY_WINDOWS 5, manyWindows), INDICATOR_TEXT_MIN_WIDTH 1280, renderMenu (6 pohledů, thisView, overview jen UI.canOpenResearchOverview), wireTabs (ctrl/meta click, auxclick button 1, contextmenu, Shift+F10 / ContextMenu) · src/windows/view-window-state.ts (přenos stavu, F5 satelitu) · src/windows/sat-header.ts · src/windows/satellite.ts readOnly (live, locked) · src/windows/sat-states.ts (live strip readOnlyLive, goToMain; CONFLICT_TOAST_MS) · src/windows/window-drafts.ts (draftKept) · src/windows/window-research-menu.ts (researchInMain) · src/windows/window-title.ts · index.html html.window-satellite .toolbar skryto · strings.ts win.* · CHANGELOG.cs.md 3.28.0 · spec 079 K1.1–K1.4, K1.7 · prace/1112-app-okna-zaklad, 1112-app-okna-pohledy -->

<a id="A6.8.1"></a>
### A6.8.1 Vybraná osoba

Vybraná osoba je mezi okny sdílená. Co výběr z jiného okna udělá v tomto okně, určuje přepínač **Sledovat výběr**
v hlavičce okna.

| Režim | Co udělá osoba vybraná v jiném okně | Výchozí v pohledech |
|---|---|---|
| **přepnout** | stane se středem okna jako po Zaměřit: Potomci ukáže její potomky, Vějíř předky, Rodina její rodinu | Rodina, Potomci, Vějíř |
| **jen vyznačit** | jen se vyznačí: karta prstencem, ve Vějíři výseč, na Časové ose řádek, na Mapě její místa, v Tabulce řádek; střed zůstane | Časová osa, Mapa, Tabulka |
| **vypnuto** | nic; okno má vlastní výběr osoby a svůj výběr neposílá | – |

- **Hranice:**
  - **přepnout** se nabízí jen v Rodině, Potomcích a Vějíři; jinde jsou jen **jen vyznačit** a **vypnuto**;
  - vlastní klik v okně mění střed jen v tomto okně; okno, které se přepnulo podle jiného okna, výběr dál nerozesílá;
  - hlavní okno sleduje výběr vždy a přepínač nemá;
  - volba platí pro jedno okno a vydrží jeho obnovení (F5). Zvolený režim, který není výchozí, platí i po přepnutí
    pohledu v okně (**přepnout** tam, kde není, jako **jen vyznačit**); jinak platí výchozí režim nového pohledu.
- **Ovládání:** aplikace: v hlavičce okna **Sledovat výběr: {režim} ▾**.
- **Platí od:** aplikace 3.28.0
- **Od aplikace 3.30.0:** okno, které při sledování výzkumu sleduje agenta a není pozastavené, osobu vybranou
  v jiném okně jen vyznačí, i v režimu **přepnout**; skok za agentem se jako výběr osoby neposílá
  ([S4.1.7](S4-research-from-the-app.md#S4.1.7)).
- **Od aplikace 3.30.0:** přepínač se jmenuje **Výběr ▾** a tyto režimy jsou v jeho skupině **Toto okno** · výběr
  z jiných oken. Druhá skupina **Hlavní okno** říká, co udělá výběr v tomto okně v hlavním okně ([A6.8.4](#A6.8.4)).
- **Od aplikace 3.31.0:** přepínač se jmenuje **Vybraná osoba ▾** a skupiny **Toto okno** · osoba vybraná v jiném okně
  a **Hlavní okno** · osoba vybraná v tomto okně. U **vypnuto** stojí „Okno má vlastní vybranou osobu a nikam ji
  neposílá.“ Slovo **Výběr** v aplikaci znamená jen výběr osob ([A6.6](#A6.6)).

<!-- zdroj: app:4b1373a7 src/windows/follow-mode.ts RECENTERING (family, descendants, fan), defaultFollowMode, followModesFor, effectiveFollowMode, followChoiceToStore (sessionStorage pro okno) · src/windows/window-selection.ts (origin, bez smyčky) · src/windows/sat-header.ts · strings.ts win.followSelectionState, followModeSwitch, followModeMark, followModeOff, followModeSwitchNote, followModeMarkNote, followSelectionOff · spec 079 K1.3, K2.1 · prace/1112-app-okna-sledovat (7bb1b8b2) · 3.31.0: strings.ts satFollow.menu, label, groupThisSub, groupMainSub, recvOffNote, sendDisabled, agentNote (app:51ad8fd6, ZADANI_DEV_vyber-osob §1.1) -->

<a id="A6.8.2"></a>
### A6.8.2 Když hlavní okno chybí

Okno bez hlavního okna nic neztratí a nic se samo nezavře. Zůstane jen ke čtení s posledními daty.

| Stav | Co okno ukáže | Volby |
|---|---|---|
| hlavní okno je zavřené (3 s bez zprávy od něj) | pruh „Hlavní okno je zavřené · stav k {čas}, jen ke čtení“; položky výzkumu v nabídce osoby pod **Výzkum · jen s hlavním oknem** nejdou použít | **Otevřít Strom**, **Udělat hlavním** |
| strom byl v hlavním okně smazán | „Strom už neexistuje“ místo obsahu | **Zavřít okno** |
| strom je zamčený | „Strom je zamčený · Heslo se zadává v hlavním okně.“ | **Přejít do hlavního okna** |
| hlavní okno přepnulo strom | okno přepne s ním, pohled zůstane, výběr se zruší („{strom} → {strom}“) | – |

- **Hranice:**
  - **Otevřít Strom** otevře nové hlavní okno; okna se k němu připojí a pruh zmizí;
  - **Udělat hlavním** udělá hlavním toto okno: načte strom z úložiště (data v okně mohla být starší než uložená),
    dostane lištu aplikace a pohled zůstane. Když mezitím vzniklo jiné hlavní okno, nestane se nic;
  - obnovení hlavního okna (F5) pruh neukáže.
- **Ovládání:** aplikace: tlačítka v pruhu a místo obsahu okna.
- **Platí od:** aplikace 3.28.0
- **Od aplikace 3.30.0:** když se hlavní okno zavře během sledování výzkumu, stane se hlavním oknem samo jedno
  z dalších oken a sledování pokračuje v něm ([S4.1.7](S4-research-from-the-app.md#S4.1.7)). Když to nejde, okna
  ukážou „Sledování nejde obnovit · hlavní okno se zavřelo“ s **Udělat hlavním** a **Otevřít Strom**.

<!-- zdroj: app:4b1373a7 src/windows/satellite.ts MAIN_SILENCE_MS 3000, lastHeardAt, treeGone · src/windows/sat-states.ts (closed strip mainClosed, treeGone, treeLocked, SWITCHED_TOAST_MS) · src/windows/become-main.ts (zámek ifAvailable, znovunačtení jako hlavní z IndexedDB) · src/windows/window-research-menu.ts researchMainOnly · strings.ts win.mainClosed, openStrom, makeMain, treeGone, treeGoneNote, treeLocked, treeLockedNote, closeWindow, goToMain, treeSwitched · spec 079 K1.5 · prace/1112-app-okna-zaklad (stavy 1–6) -->

<a id="A6.8.3"></a>
### A6.8.3 Druhá karta aplikace

Aplikace otevřená podruhé v obyčejné kartě nebo okně prohlížeče nenačte druhou kopii stromu. Ukáže „Strom už je
otevřený v jiném okně“ s vysvětlením „Ukládá jen jedno okno, aby se úpravy navzájem nepřepisovaly. Další okna se
k němu připojí.“

- **Hranice:**
  - **Přepnout tam** přenese do popředí hlavní okno. Když to prohlížeč nedovolí, karta to řekne a dodá „Tuto kartu
    lze zavřít.“;
  - **Otevřít jako další okno** z karty udělá okno podle [A6.8](#A6.8) s Tabulkou;
  - odkaz otevřený v druhé kartě (osoba, hledání, odkazy výzkumu, soubor otevřený instalovanou aplikací) dostane
    hlavní okno právě jednou: „Odkaz se otevřel v hlavním okně.“;
  - druhá karta nic nezapíše do seznamu stromů ani do Nastavení.
- **Ovládání:** aplikace: **Přepnout tam**, **Otevřít jako další okno**.
- **Platí od:** aplikace 3.28.0

<!-- zdroj: app:4b1373a7 src/windows/window-role.ts (Web Lock strom-main ifAvailable → main, jinak second-tab) · src/windows/second-tab.ts (secondTabSatelliteKind table) · src/windows/window-link.ts (předání odkazu hlavnímu jednou) · src/windows/window-start.ts openLinkFromWindow · strings.ts win.alreadyOpen, alreadyOpenNote, switchThere, openAsWindow, switchFailed, tabCanClose, linkForwarded · CHANGELOG.cs.md 3.28.0 · spec 079 K1.6 · prace/1112-app-okna-zaklad (7d22e396) -->

<a id="A6.8.4"></a>
### A6.8.4 Co výběr v dalším okně udělá v hlavním okně

Osoba vybraná v Tabulce, na Časové ose nebo na Mapě dalšího okna se v hlavním okně vyznačí, nebo se stane jeho
středem. Určuje to skupina **Hlavní okno** v přepínači **Výběr** (od aplikace 3.31.0 **Vybraná osoba**) v hlavičce
dalšího okna.

| Volba | Co se stane v hlavním okně |
|---|---|
| **jen vyznačit** (výchozí na Časové ose a na Mapě) | osoba se vyznačí jako v režimu **jen vyznačit** ([A6.8.1](#A6.8.1)); střed zůstane |
| **zaměřit** (výchozí v Tabulce) | osoba se stane středem hlavního okna jako po **Zaměřit** u karty a strom se kolem ní překreslí, i když ji předtím nekreslil |

- **Kde:** volbu mají Tabulka, Časová osa a Mapa dalšího okna (na Mapě výběr osoby u místa; klik na samotné místo nic
  nepošle). Rodina, Potomci a Vějíř dalšího okna mění klikem vlastní střed a v hlavním okně osobu jen vyznačí.
- **Přeskakování po řádcích:** šipky i klik dělají totéž. Hlavní okno osobu vyznačí hned, střed změní až 200 ms po
  posledním výběru a jen na poslední vybranou osobu. Projití řádků šipkami tak změní střed jednou.
- **Oznámení a návrat:** dole uprostřed stromu hlavního okna stojí „Střed vybrán v dalším okně“ s tlačítkem **↶
  {jméno}** (střed před prvním výběrem) a ×. Série výběrů z jednoho okna je v historii hlavního okna jeden krok: jeden
  krok zpět (tlačítko se šipkou zpět vlevo dole, Alt+←) nebo ↶ vrátí střed, který byl před ní. Série končí vlastním krokem v hlavním okně
  (Zaměřit, Přejít na, šipka zpět nebo vpřed, jiný pohled), zavřením oznámení, přepnutím volby na **jen vyznačit** a zavřením dalšího
  okna. Přepnutí volby střed nevrací.
- **Osoba, kterou hlavní okno nekreslí** (při **jen vyznačit**): pohled Rodina, Potomci nebo Vějíř hlavního okna řekne
  „{jméno} v tomto pohledu není.“ s **Přejít na** (osoba se stane středem) a ×.
- **Hranice:**
  - hlavní okno, které sleduje agenta výzkumu, osobu jen vyznačí; střed zůstane u agenta
    ([S4.1.7](S4-research-from-the-app.md#S4.1.7)). Jednou za sérii řekne „Sleduje se agent – osoba vybraná v jiném
    okně se jen vyznačí.“; další okno má u volby „(agent)“ a v nabídce „Hlavní okno sleduje agenta – vybraná osoba se
    tam jen vyznačí.“ Po pozastavení nebo konci sledování se nic zpětně nepřepne: **zaměřit** platí od dalšího výběru;
  - osoba, která mezitím ve stromu není: střed zůstane, „Vybraná osoba už ve stromu není.“ Oznámení bez × zmizí
    po 6 s;
  - osoba, kterou Tabulka hlavního okna vynechá (filtr, hledání nebo seznam; ne připnutý řádek ani řádek ukázaný
    jen dočasně): střed zůstane, osoba se nevyznačí a oznámení bez jména „Vybraná osoba je v tomto okně skrytá.“
    zmizí po 6 s. Rodina, Potomci a Vějíř nikoho neskrývají;
  - osoba, která už je středem: nic se nestane;
  - při **vypnuto** ve skupině **Toto okno** a když hlavní okno není otevřené, je skupina **Hlavní okno** zašedlá
    s poznámkou „Nedostupné – sdílení vybrané osoby je v tomto okně vypnuté.“ nebo „Hlavní okno není otevřené.“; volba
    zůstane uložená;
  - volba platí pro jedno okno a jeho Tabulku, Časovou osu i Mapu, vydrží obnovení okna (F5); každé další okno má
    svou. Dokud se nezvolí, rozhoduje pohled: Tabulka zaměří, Časová osa a Mapa vyznačí. Zvolené **jen vyznačit**
    platí i v Tabulce a vydrží obnovení okna.
- **Ovládání:** aplikace: v hlavičce dalšího okna **Vybraná osoba ▾** → **Hlavní okno** · osoba vybraná v tomto okně: **jen
  vyznačit**, **zaměřit**. Zavřený přepínač ukazuje, co je zvolené (v úzkém okně zkráceně ikonami); celé znění má
  v bublině.
- **Platí od:** aplikace 3.30.0

<!-- zdroj: app:e7d3bb11 src/windows/follow-mode.ts SendMode mark|focus, SENDING table/timeline/map, sendModeKey (sessionStorage okna), getSendModeChoice · src/windows/sat-header.ts followControlParts (FOLLOW_LABEL_MIN_WIDTH 1280, FOLLOW_BOTH_MIN_WIDTH 1100), followSendGroupState (off, no-main, agent), sendModeName = contextMenu.focus malým písmenem, followControlAria · src/windows/satellite.ts sendMode (followSelection && sendModeAvailable), post select intent, seq · app:edaec740 src/windows/window-focus.ts WINDOW_FOCUS_DELAY_MS 200, take (seq), fire (deleted, hidden, followingAgent, focusId), run push/replace, endRun · src/windows/window-selection.ts wireMainSelection (markNotice not-in-view, VIEW_STEP_EVENT, onSendEnded), src/windows/window-start.ts mainFocusDeps (hidden: () => false, drawn family/descendants/fan) · src/ui/window-notice.ts PLAIN_NOTICE_MS 6000 · strings.ts satFollow.*, mainNotice.* · CHANGELOG.cs.md 3.30.0 · dirigent:spec/110 (rozhodnutí 18. 11. 17:35 a 17:45: „Zaměřit“ = nový střed) · app:docs/ZADANI_DEV_vyber-z-okna.md §1–§7 · app:6be873dc src/windows/follow-mode.ts defaultSendMode (table → focus, jinak mark), parseSendMode, setSendMode (ukládá focus i mark) · app:4927ccab src/ui/table-view/table-ui.ts tableHidesPerson (filtr, hledání, seznam; ne pinOutside, tempShown, sources), src/windows/window-start.ts mainFocusDeps hidden, src/windows/window-focus.ts { kind: 'hidden' }, strings.ts mainNotice (skrytá osoba), e2e/windows-send-focus.spec.ts -->

<a id="A6.8.5"></a>
### A6.8.5 Zapamatovaná okna

Další okno ([A6.8](#A6.8)), okno Přehledu výzkumu ([S4.1.6](S4-research-from-the-app.md#S4.1.6)) i okno sekce
Přehledu ([S4.1.12](S4-research-from-the-app.md#S4.1.12)) si aplikace na požádání zapamatuje pro strom. Zapamatované
okno se po spuštění aplikace a po přepnutí na ten strom vrátí na své místo. Samo se nic neukládá.

- **Zapamatovat:** ⧉ v hlavičce okna (**Nabídka okna**) nabízí **Otevřít další okno** (v okně pohledu)
  a **Pamatovat si toto okno**. Uloží se druh okna (pohled, Přehled výzkumu, sekce), místo, velikost a obrazovka
  ([A6.8.6](#A6.8.6)), pro strom, který okno ukazuje. Obsah okna (osoba, přiblížení, filtry Tabulky) se neukládá:
  okno ho dostane z hlavního okna jako po ⧉ ([A6.8](#A6.8)). Oznámení „Okno zapamatováno“.
- **Znovu a zapomenout:** zapamatované okno má v nabídce **Pamatovat si toto okno znovu** (uloží, jak okno stojí teď)
  a **Zapomenout toto okno** („Okno zapomenuto“). Posun nebo změna velikosti po zapamatování se neukládá.
- **Jedno na druh:** pro strom je zapamatované nejvýš jedno okno každého pohledu, jedno okno Přehledu a jedno okno
  každé sekce; nové zapamatování téhož druhu nahradí staré.
- **Otevření na místě:** okno zapamatovaného druhu se otevře na zapamatovaném místě, ať se otevře jakkoli (⧉,
  Ctrl+klik, nabídka dalšího okna), celé na obrazovce. Když už jedno takové okno běží, další stojí o 30 px níž
  a vpravo.
- **Po spuštění a po přepnutí stromu:** aplikace počká 2 s, až se ozvou okna, která běží, a vrátí zapamatovaná okna
  stromu, která chybějí:
  - když prohlížeč stránce povoluje vyskakovací okna, otevře je všechna sama;
  - jinak ukáže lištu „Zapamatovaná okna: Tabulka, Mapa“ (nejvýš tři názvy, pak „+ N“) s **Obnovit okna (N)**. Na
    jedno klepnutí otevře prohlížeč jen jedno okno; lišta pak nabízí **Obnovit další okno (zbývá N)** s poznámkou
    „Prohlížeč otevře na jedno klepnutí jen jedno okno. Všechna najednou je otevře, když má tato stránka povolená
    vyskakovací okna (ikona vedle adresy).“;
  - lišta zmizí po × (**Skrýt nabídku obnovení**), Esc, po otevření okna jinou cestou a po 60 s. Nabízí se jednou za
    běh aplikace a strom;
  - okna Přehledu a sekcí se vrátí jen u stromu, který Přehled výzkumu otevřít může (strom z výzkumu).
- **Přehled přinese své sekce:** otevřený Přehled výzkumu (v hlavním okně i v okně) otevře i zapamatované sekce, které
  neběží, kolik klepnutí dovolí; zbytek nabídne lišta.
- **Okno zavřené zvlášť:** zapamatované okno zavřené, zatímco hlavní okno běží dál, se vrátilo do hlavního okna: po
  dalším spuštění se neobnoví a lišta ho nepočítá. Místo, velikost a obrazovka zůstanou; ⧉ ho otevře na jeho místě
  a od té chvíle se zase obnovuje. Okno zavřené s hlavním oknem (zavření, obnovení stránky, ukončení prohlížeče)
  a obnovení samotného okna se nepočítají: po spuštění se okno vrátí.
- **Rozložení oken:** nabídka ⧉ hlavního okna má u stromu se zapamatovanými okny pod **Otevřená okna** skupinu
  **Rozložení oken**: výčet („Tabulka, Mapa · 2 okna“), **Obnovit okna (N)** (když některé chybí; otevře je v klepnutí
  jako lišta) a **Zapomenout rozložení**. To zapomene všechna zapamatovaná okna stromu; oznámení „Rozložení oken
  zapomenuto“ s **Vrátit**.
- **Hranice:**
  - rozložení patří ke stromu: jiný strom má své, nebo žádné. Drží se v tomto prohlížeči na tomto počítači, nejvýš
    pro 20 stromů (odejde strom zapsaný nejdávněji); nic nejde do stromu ani do výzkumu;
  - bez hlavního okna se okno zapamatovat nedá: položky jsou zašedlé s důvodem „Bez hlavního okna se okno zapamatovat
    nedá.“;
  - telefon, tablet, okno užší než 640 px a exportovaná aplikace (soubor HTML) okna nenabízejí ([A6.8](#A6.8)),
    a tedy ani rozložení.
- **Ovládání:** aplikace: ⧉ v hlavičce dalšího okna, okna Přehledu a okna sekce → **Pamatovat si toto okno**,
  **Pamatovat si toto okno znovu**, **Zapomenout toto okno**; ⧉ hlavního okna → **Rozložení oken** → **Obnovit okna
  (N)**, **Zapomenout rozložení**; lišta **Obnovit okna (N)** po spuštění.
- **Platí od:** aplikace 3.35.0

<!-- zdroj: app:d2281cb1 (3.35.0, commity dd4e6dfd, 5aa47a33) src/windows/window-layout.ts (LAYOUT_KEY localStorage, MAX_LAYOUT_TREES 20, LAYOUT_LIST_NAMES 3, layoutKey druh/sekce, rememberWindow nahradí, inMain, missingWindows, forgetLayout/restoreLayout) · src/windows/window-menu.ts windowMenuItems (another, remember, again, forget; rememberNoMain) · src/windows/window-restore.ts (RESTORE_WAIT_MS 2000, RESTORE_OFFER_MS 60 000, offered jednou za běh a strom, první okno bez klepnutí, continueRun, openSections, otherOpened, canOverview) · src/windows/window-registry.ts placeOf (zapamatované místo, +30 px u dalšího téhož druhu), IN_MAIN_DELAY_MS 1500, markInMain/clearInMain, leave (pagehide) · src/windows/window-controls.ts layoutSection (layoutGroup, layoutSummary, restoreWindows, forgetLayout, layoutForgotten s undo), restore.start po spuštění a změně stromu, onResearchOverviewOpened · src/main.ts overviewWindowMenuButton (isDesktopSystem) · src/ui/research-overview-ui.ts windowMenu v hlavičce okna a sekce · strings.ts win.rememberWindow, rememberAgain, forgetWindow, windowRemembered, windowForgotten, rememberNoMain, windowMenu, openAnother, restoreWindows, restoreNext, restoreLead, restoreMore, restoreOnePerClick, restoreHide, layoutGroup, layoutSummary, forgetLayout, layoutForgotten · e2e/windows-layout.spec.ts · CHANGELOG.cs.md 3.35.0 „Okna“ · dirigent:spec/162 (Otevřené 2. 12.: ručně „Pamatovat si toto okno“; Rozhodnutí: vrácené okno) · prace/1202-app-162-okna, 1202-app-162-monitor -->

<a id="A6.8.6"></a>
### A6.8.6 Zapamatované okno na jiné obrazovce

Obrazovku zapamatovaného okna aplikace zná jen s oprávněním prohlížeče ke správě oken. Sama o ně nikdy nežádá: jen
po klepnutí a větě „Prohlížeč se teď zeptá na oprávnění ke správě oken. Aplikace ho potřebuje jen k umístění okna na
druhou obrazovku.“ s **Pokračovat** a **Zrušit**. **Pokračovat** položí otázku prohlížeče, povolení dává člověk.

| Stav | Kam se okno otevře |
|---|---|
| zapamatované na obrazovce hlavního okna | tam, celé na ní |
| na jiné obrazovce, oprávnění povolené | na té obrazovce (podle jejího názvu, jinak podle místa), celé na ní |
| ta obrazovka není připojená | na obrazovce hlavního okna; po obnovení „Druhá obrazovka není připojená: 1 okno se otevřelo na této.“ |
| na jiné obrazovce, oprávnění ještě nezvolené | nejdřív věta s **Pokračovat** a **Zrušit**; po povolení na své obrazovce, po **Zrušit** na obrazovce hlavního okna |
| oprávnění odmítnuté | na obrazovce hlavního okna s větou, kde se povoluje (níž) |
| prohlížeč bez správy oken (Firefox, Safari) | na obrazovce hlavního okna, bez věty |

- **Pamatovat si toto okno** v okně mimo hlavní obrazovku se při nezvoleném oprávnění zeptá stejně. Po povolení se
  uloží i obrazovka; po **Zrušit** se okno uloží bez ní. Při odmítnutém oprávnění: „Okno zapamatováno bez obrazovky:
  bez oprávnění ke správě oken se otevře na hlavní. Povolit ho lze přes ikonu vedle adresy › Nastavení webu.“
- **⧉ u okna z jiné obrazovky** s odmítnutým oprávněním: „Bez oprávnění ke správě oken se okno otevřelo na této
  obrazovce. Povolit ho lze přes ikonu vedle adresy › Nastavení webu.“ Když prohlížeč po své otázce okno už neotevře
  (klepnutí mezitím vypršelo): „Prohlížeč po své otázce okno neotevřel: otevře ho další klepnutí.“ s **Otevřít okno**.
- **Obnovení po spuštění:** okno z jiné obrazovky s nezvoleným oprávněním neotevře aplikace bez klepnutí; lišta ho
  nabídne a klepnutí ukáže větu před otázkou. S odmítnutým oprávněním řekne lišta jednou „Oprávnění ke správě oken je
  odmítnuté. Povolit ho lze přes ikonu vedle adresy › Nastavení webu.“, nebo po obnovení „Bez oprávnění ke správě
  oken se 1 okno z druhé obrazovky otevřelo na této.“ s větou, kde se správa oken povoluje.
- **Hranice:** hlavní okno se nezapamatuje; jeho velikost a místo aplikace nemění.
- **Ovládání:** prohlížeč: ikona vedle adresy › **Nastavení webu** › správa oken; aplikace: **Pokračovat**,
  **Zrušit**, **Otevřít okno**.
- **Platí od:** aplikace 3.35.0

<!-- zdroj: app:d2281cb1 src/windows/window-screens.ts placeRemembered (here, other, missing, ask, denied, silent: bez API), findScreen podle label, clampToScreen, rememberScreenStep, offPrimaryScreen, currentScreenOf (jen granted) · src/windows/window-screen-ask.ts askScreenFirst (screenPermission, continue, cancel; SCREEN_ASK_MS 60 s), openWithScreenAsk (screenDeniedOne, screenOpenClick, openWindowNow; SCREEN_SAY_MS 10 s) · src/windows/window-restore.ts placeOf, showAsk, finish (screenMissing, screenNotAllowed + screenAllowHow), showBar (screenDenied místo restoreOnePerClick) · src/windows/window-menu.ts rememberDeps (rememberedNoScreen) · strings.ts win.screenPermission, continue, screenDenied, screenMissing, screenNotAllowed, screenAllowHow, screenDeniedOne, rememberedNoScreen, screenOpenClick, openWindowNow · e2e/windows-layout.spec.ts (dva podvržené monitory) · dirigent:spec/162 Omezení prohlížeče, Rozhodnutí 2. 12. (monitor) · prace/1202-app-162-monitor -->

<a id="A6.9"></a>
## A6.9 Průlet stromem, fotkami a domy

Průlet ukáže na celé obrazovce osoby, fotky nebo domy jednu zastávku po druhé, na televizi nebo projektoru při rodinném
setkání. Strom ani seznamy se jím nemění; po konci je pohled i ústřední osoba jako předtím.

| Druh | Odkud |
|---|---|
| **Průlet stromem (TV)** | **Akce › Pro rodinu › Průlet stromem (TV)…** otevře dialog; nabídka osoby **Průlet stromem ›** **Rod** / **Předci** / **Potomci** spustí průlet rovnou s posledními volbami; seznam osob **Promítat** |
| **Průlet po domech (TV)** | okno **Domy** **Promítat** (zobrazené domy); **Tabulka › Domy** se dvěma a více vybranými řádky: stavový řádek nebo pravé tlačítko; seznam domů **Promítat** |
| **Promítání fotek (TV)** | okno **Materiály** **Promítat** (zobrazené soubory) nebo totéž v liště výběru (vybrané); seznam materiálů **Promítat** |

- **Doporučené seznamy:** v režimu prohlížení spustí průlet seznamu i **Promítnout** v úvodu a v panelu
  **Doporučujeme prohlédnout** ([A11.11.5](A11-lists-of-people.md#A11.11.5)).
- **Co promítat** u osob: **Rod**, **Předci osoby**, **Potomci osoby**, **Osoby na obrazovce** nebo **Seznam**. U domů
  a fotek zobrazené či vybrané položky, nebo **Seznam**.
  Pod volbou stojí, kolik položek průlet má, kolik z nich je žijících, kolik se přeskočí a kolik minut bude trvat.
- **Seznam** v průletu z nabídky **Akce** a z nabídky osoby nabízí seznamy všech druhů ve skupinách **Osoby**,
  **Domy**, **Fotky a soubory**. Volba seznamu domů nebo fotek přepne dialog na průlet toho druhu i s jeho volbami.
- **Osoby, které do seznamu navrhl agent,** se počítají a promítají stejně jako potvrzené.
- **Pořadí:** rod po generacích od nejstarší; předci od osoby dozadu; potomci od osoby dolů, sourozenci podle narození;
  osoby na obrazovce od nejstarší; seznam ve svém pořadí. Každá osoba je v průletu jednou.
- **Posun:** **Automaticky** (výchozí), nebo **Na klik**: další kliknutím, mezerníkem, šipkou nebo ovladačem
  prezentace.
- **Tempo** při automatickém posunu: **Pomalé**, **Střední** (výchozí), **Rychlé**. Fotka stojí 15, 8 nebo 5 s, osoba
  při středním tempu 5 až 12 s podle délky textu.
- **Obsah a soukromí › Co ukazovat:** dialog nabídne jen to, co aspoň jedna položka má, a říká u kolika.

  | Zastávka | Výchozí | Na zapnutí |
  |---|---|---|
  | osoba | **Roky a místa**, **Povolání**, **Partner a děti**, **Příběh** | **Příbuznost**, **Dům**, **Mapa narození**, **Další fotky**, **Zápis z matriky**, **Časový pás** |
  | dům | **Kdo tu žil**, **Období** | **Kdo se tu narodil**, **Starší čísla**, **Příběh domu** |
  | fotka | **Datum** | **Jména u tváří**, **Přiblížení na tváře**, **Stáří osob**, **Dům**, **Předěly s rokem** (jen u fotek řazených podle data) |

  Jméno a portrét má osoba vždy. Z doplňků **Další fotky**, **Mapa narození**, **Dům**, **Zápis z matriky** a **Časový
  pás** ukáže zastávka nejvýš jeden, v tomto pořadí. **Úvodní snímek** s názvem průletu je zapnutý.
- **Příběh** jsou nejvýš dvě první věty vyprávění osoby, schváleného i neschváleného, bez označení. Čeká-li vedle
  schváleného vyprávění nová verze, ukáže se schválené. Osoba bez vyprávění má větu sestavenou z údajů.
- **Příběh domu** se načte z běžícího výzkumu, i když stránka domu ještě nebyla otevřená; volba se v dialogu objeví, až
  je načtený. Průlet na příběhy nečeká a bez běžícího výzkumu jde bez nich.
- **Co se neukáže nikdy:** citace, signatury, čísla výzkumu, hypotézy, poznámky a jména souborů. Údaj označený jako
  vodítko nebo jen možný se vynechá. Jméno u tváře má jen rámeček, který potvrdil člověk.
- **Žijící osoby:**

  | Volba | Co se stane |
  |---|---|
  | **Ukázat vše** (výchozí) | žijící se ukážou jako ostatní |
  | **Jen jméno a fotka** | zastávka žijící osoby má jen jméno a portrét |
  | **Vynechat** | žijící nemají zastávku a jejich jména se nepíšou ani u fotek a domů; v příbězích a titulcích stojí místo celého jména „žijící osoba (vynechána)“. Samotné křestní jméno nebo příjmení v textu zůstává a fotky, na kterých žijící jsou, také |

  Zápis z matriky, ve kterém může být žijící osoba, se neukáže při žádné volbě.
- **Let nad mapou:** mezi domy se letí nad mapou. Dům bez přesné polohy se ukáže jen ve své obci, bez bodu. Bez
  internetu jsou místo mapy obrysy zemí.
- **Fotky, které jsou jen ve výzkumu:** když výzkum běží, ukáže se celý soubor (do 40 MB), jinak náhled. Soubor bez
  obojího a soubor, který není obrázek, se přeskočí.
- **Během průletu:**

  | Co | Klávesa nebo pohyb |
  |---|---|
  | pozastavit a pokračovat | mezerník, klik myší (při **Automaticky**) |
  | další | →, Page Down; při **Na klik** i mezerník, klik a klepnutí |
  | předchozí | ←, Page Up; při **Na klik** i klepnutí do levé třetiny |
  | posun na dotykové obrazovce | tažení do strany |
  | konec | Esc, **Ukončit prezentaci** |

  Tlačítka a pořadí („4 z 21“) se ukážou pohybem myši nebo dotykem a po 3 s zmizí. Displej během průletu nezhasne.
- **Konec:** poslední snímek zůstane stát s **Znovu** a **Ukončit** a řekne, kolik fotek se nenačetlo.
- **Hranice:**
  - volby si pamatuje zařízení pro každý strom a druh průletu; v souboru HTML a v režimu prohlížení jen do zavření
    stránky;
  - průlet stromem běží v pohledu **Rodina**; z Vějíře, Časové osy a Mapy se na ni přepne a po konci vrátí;
  - se sníženým pohybem v systému se neletí a snímky se jen vymění;
  - fotka svazku se v průletu stromem neukazuje ([A12.4](A12-portrait-and-couple-photo.md#A12.4)).
- **Ovládání:** aplikace: místa v první tabulce; v dialogu **Spustit** (Enter). Na telefonu je **Promítat** u seznamu
  v ⋯, v oknech **Domy** a **Materiály** jen jako ikona.
- **Platí od:** aplikace novější než 3.41.0. Do 3.41.0 šel **Průlet stromem (TV)** jen po osobách na obrazovce, bez
  dialogu a bez voleb.

<!-- zdroj: app:79039ce6 src/slideshow-items.ts, src/ui/slideshow-dialog.ts (listGroups všech druhů, navržené osoby se počítají), src/ui/slideshow-houses.ts readHousesAhead, src/slideshow-stop.ts houseStory · strings.ts slideshow.* -->
<!-- zdroj: app:6b4f2dde, b62ffe69, c4d391d0, 34abb282, ab430142, 96d8af29, a5266d52, fe8ef202, da1880a3, f4226817, 8d5eb18e, 4c4d3539, 7a1e4444, 9afd6fa0, 0fc7cda0, 56a57c93 src/slideshow-items.ts (pořadí), src/slideshow-stop.ts (SLIDESHOW_DETAILS, SLIDESHOW_DEFAULT_DETAILS, storyLine, isTold, personStop extra, registerEntry), src/slideshow-tempo.ts, src/slideshow-prefs.ts (strom.slideshow.v1), src/slideshow-map.ts, src/ui/slideshow.ts slideshowKey, onSlideshowClick, src/ui/slideshow-dialog.ts, slideshow-files.ts, slideshow-houses.ts · strings.ts slideshow.* · SPEC.md 1225-app-056-* · dirigent:spec/056 -->
