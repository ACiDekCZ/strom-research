<a id="A11"></a>
# A11 Seznamy osob

Seznam osob drží vybrané osoby stromu pod jedním jménem, aby se s nimi dalo pracovat opakovaně: v Tabulce jako její
rozsah ([A6.7.19](A6-views.md#A6.7.19)), v exportu a jako pracovní seznam s odškrtáváním. Seznam vznikne podle
pravidla (rod, předci, potomci, linie výzkumu, filtr Tabulky, kdy osoby přibyly, vlastní pravidlo z podmínek),
z výsledků hledání nebo ručně. Kapitola popisuje aplikaci Strom 3.39.0.

<!-- zdroj: dirigent:spec/084-seznamy-osob (K1.1–K8.4, rozhodnutí 14. a 16. 11.) · app:714a8ab2..60265541 (dirigent:prace/1116-app-084-seznamy) · app:docs/ZADANI_DEV_seznamy-osob.md §1–§13, §15, §16 · app:src/person-lists.ts, src/person-lists-data.ts · app:CHANGELOG.cs.md 3.30.0 „Pojmenované seznamy osob“ · 3.32.0 vlastní pravidla: dirigent:spec/136-pravidla-seznamu (fáze 1, K1.1–K1.10) · app:a07c78b2..efc14cff (merge 78807628) · app:CHANGELOG.cs.md 3.32.0 „Vlastní pravidla seznamů“ -->

<a id="A11.1"></a>
## A11.1 Pevný, automatický a pracovní seznam

Seznam je **pevný**, nebo **automatický**. Pevný seznam drží své osoby a mění se jen ručně. Automatický seznam je
uložené pravidlo: jeho osoby se počítají vždy znovu.

| Druh | Co drží | Ručně přidat a odebrat | Ruční pořadí |
|---|---|---|---|
| **pevný** | osoby v ručním pořadí; pravidlo, ze kterého vznikl (**Vznikl z**), když nějaké má | ano | ano |
| **automatický** | jen pravidlo (**Podle**) | ne: „Obsah určuje pravidlo – ručně se nepřidává ani neodebírá.“ | ne |
| **pracovní** | pevný seznam se zapnutým **Odškrtávat hotové** ([A11.8](#A11.8)) | ano | ano |

- Druh je vidět u seznamu v přehledu (ikona a slovo **pevný**, **automatický**, **pracovní**), v detailu (štítek
  **Pevný seznam**, **Automatický seznam**, **Pracovní seznam**) a v **Rozsah** Tabulky (ikona).
- Seznam má jméno. Jméno je ve stromu jedinečné; porovnává se bez diakritiky, velikosti písmen a nadbytečných mezer.
  Obsazené jméno se neuloží: „Seznam s tímto jménem už je. Navrženo: „{jméno} (2)“.“ (další volné číslo).
- Zástupné osoby v seznamu nejsou nikdy.
- **Hranice:** seznamy se mění jen ve stromu, který jde měnit. Ve stromu jen ke čtení (exportovaná stránka HTML,
  sledovaný strom, strom uložený novější verzí aplikace, zamčený strom) jdou seznamy prohlížet a otevřít v Tabulce,
  úpravy chybí; správa má štítek **Jen ke čtení**. Zamčená osoba do seznamu přidat jde.
- Od aplikace 3.32.0 může pevný i automatický seznam stát na vlastním pravidle z podmínek ([A11.2.4](#A11.2.4)) a
  pevný seznam s pravidlem jde znovu udělat automatickým (**Udržovat podle pravidla**, [A11.2.2](#A11.2.2)).
- **Ovládání:** **Akce → Seznamy…** ([A11.3](#A11.3)).
- **Platí od:** aplikace 3.30.0; 3.32.0: vlastní pravidlo, **Udržovat podle pravidla**

<!-- zdroj: app:src/person-lists.ts listKind (dynamic → auto, checklist → work), listPersonIds (bez zástupných osob) · src/person-lists-data.ts foldListName, isListNameTaken, suggestListName · src/data.ts:2130 listsReadOnly (isReadOnly || isTreeLocked; isTreeLocked: sledovaný strom liveTreeId, isNewerData, isLocked) · src/ui/person-list-add.ts personListMenuRows (zamčená osoba ano, app:60265541) · strings.ts lists.kind.*, badge.*, rule.key, rule.origin, autoInfo, save.dup, readOnly · ZADANI_DEV §1, §16c, Q1 -->

<a id="A11.2"></a>
## A11.2 Pravidlo seznamu

Pravidlo říká, které osoby do seznamu patří. Pevný seznam ho použije jednou při vzniku, automatický pokaždé.

| Pravidlo | Koho najde | Jméno nového seznamu | Výchozí řazení |
|---|---|---|---|
| **Prázdný** | nikoho, osoby se přidají ručně | – | **Ručně** |
| **Rod** | pokrevní členy rodu ([A4](A4-surnames-and-families.md)) | **Rod** jméno rodu | **Od nejstaršího** |
| **Předci osoby** | předky vybrané osoby, **všechny generace** nebo **do N generací** | „Předci – {osoba}“ | **Po generacích** |
| **Potomci osoby** | potomky vybrané osoby, všechny generace nebo do N generací | „Potomci – {osoba}“ | **Po generacích** |
| **Linie výzkumu** | osoby linie výzkumu, stejně jako čip linie v Tabulce ([A6.7.14](A6-views.md#A6.7.14)) | název linie | **Od nejstaršího** |
| **Přidáno za období** | osoby přidané do stromu za posledních 7, 30, 90 nebo jiný počet dní ([A11.7](#A11.7)) | „Přidáno za posledních {n} dní“ | **Podle přidání** |
| filtr Tabulky | řádky Tabulky po filtru a řazení ([A11.6](#A11.6)) | název pohledu | **Ručně** (pořadí Tabulky) |
| **Vlastní pravidlo** (od aplikace 3.32.0) | osoby, které splní podmínky složené do skupin ([A11.2.4](#A11.2.4)) | píše se; ze šablony její jméno ([A11.2.10](#A11.2.10)); s jedinou podmínkou **Rodina osoby** „Rodina – {osoba}“ | **Od nejstaršího** |

- **Partneři:** rod, předci a potomci berou jen pokrevní osoby. Partner, který do rodiny přišel sňatkem, v seznamu
  není, dokud se nepřidá ručně.
- Generace jdou vybrat od 1 do 10, nebo **všechny generace**. Počet dní je 1 až 3650. Den, kdy seznam počítá, je
  první den období („za posledních 30 dní“ = dnes a 29 dní před tím).
- Jméno se mění s volbou pravidla, dokud se pole **Jméno** nepřepíše.
- Každá volba ukazuje počet osob, které by seznam dostal. Linie výzkumu je jen ve stromu s liniemi.
- **Udržovat aktuální** (výchozí vypnuto) udělá automatický seznam; jinak vznikne pevný: „Pevný seznam: osoby se
  vyberou teď a dál se mění jen ručně. Pravidlo si pamatuje pro „Doplnit podle pravidla“.“
- Od aplikace 3.32.0 je poslední volbou **Vlastní pravidlo** („složit z podmínek“): místo voleb se ukáže sestavení
  pravidla ([A11.2.4](#A11.2.4)). **Vlastní pravidlo ▾** vrátí jinou volbu; pravidlo s jedinou podmínkou, kterou
  volba zná, převezme i s nastavením. Pravidlo, které zná některá volba (jedna podmínka bez „kromě“), se uloží jako
  pravidlo té volby. **Upravit pravidlo…** seznamu s vlastním pravidlem otevře rovnou sestavení.
- Od aplikace 3.32.0 mají **Předci osoby** a **Potomci osoby** odkaz **Víc možností: rodina osoby…**: vlastní
  pravidlo s jednou podmínkou **Rodina osoby** ([A11.2.6](#A11.2.6)).
- **Ovládání:** **Seznamy → Nový seznam…** → **Podle**, **Udržovat aktuální**, **Vytvořit**; u seznamu
  **Upravit pravidlo…**. Pak se otevře správa s novým seznamem a oznámení „Seznam „{jméno}“ uložen.“ Od aplikace
  3.32.0 je vpravo na řádku **Podle** i **Začít ze šablony ▾** ([A11.2.10](#A11.2.10)).
- **Platí od:** aplikace 3.30.0; 3.32.0: **Vlastní pravidlo**, **Víc možností: rodina osoby…**

<!-- zdroj: app:src/person-lists.ts rulePersonIds (rods/ancestors/descendants přes selection().memberIds – jen pokrevní, Q2; line přes personLineRole jako čip linie; tableFilter filterRows + sortRows; added: startOfDay − (days − 1) dní), ruleLabel · src/ui/person-list-new-ui.ts PERIODS 7/30/90, MAX_GENERATIONS 10, MAX_DAYS 3650, jméno podle pravidla do přepsání, počet u volby · ZADANI_DEV §3 (výchozí řazení podle pravidla), Q2 · app:e09dcacb · strings.ts lists.new.*, keep, keepOn, keepOff, create, toast.saved, rule.* · 3.32.0: src/ui/person-list-new-ui.ts (volba custom jako poslední, customToRule při uložení, moreFamily, Upravit pravidlo… vlastního pravidla rovnou do sestavení, newPersonListTemplateHtml), src/data.ts createCustomPersonList (řazení old), strings.ts lists.new.customRule, customRuleSub, fromTemplate, moreFamily, nameFamily (app:3a7e8595) -->

<a id="A11.2.1"></a>
### A11.2.1 Doplnit podle pravidla

Pevný seznam, který vznikl z pravidla, ho může použít znovu: **Doplnit podle pravidla** přidá osoby, které pravidlo
dnes najde a v seznamu nejsou.

- Osoba ze seznamu ručně odebraná se doplněním nevrátí. Vrátí se jen ručním přidáním.
- Nové osoby přijdou na konec ručního pořadí, seřazené podle řazení seznamu (u ručního řazení **Od nejstaršího**).
- Oznámení: „Přidáno N osob podle pravidla.“ s **Zpět**; když nic nepřibude, „Seznam je úplný.“
- Pevný seznam bez pravidla (vznikl prázdný nebo z výsledků hledání) tuto volbu nemá.
- **Ovládání:** detail seznamu, řádek **Vznikl z** → **Doplnit podle pravidla**.
- **Platí od:** aplikace 3.30.0

<!-- zdroj: app:src/person-lists.ts withRuleFilled (bez personIds a removed, na konec, ruční → old), withPersonsRemoved (removed jen s pravidlem), withPersonsAdded (ruční přidání vyjme z removed) · strings.ts lists.fill, toast.filled, toast.full · ZADANI_DEV §3c -->

<a id="A11.2.2"></a>
### A11.2.2 Zmrazit automatický seznam

**Zmrazit** udělá z automatického seznamu pevný se současnými osobami v současném pořadí („Stane se pevným se
současnými osobami“). Pravidlo zůstane jako **Vznikl z**, od aplikace 3.32.0 i vlastní pravidlo.

- Oznámení „Seznam zmrazen – teď je pevný.“ s **Zpět**.
- Do aplikace 3.31.0 z pevného seznamu automatický udělat nejde. Od aplikace 3.32.0 to umí **Udržovat podle
  pravidla** („Počítá se znovu podle pravidla“) u pevného seznamu s pravidlem: seznam se zase počítá podle pravidla,
  ručně přidané a odebrané osoby, odškrtnutí a ruční pořadí se zahodí (**Ručně** se změní na **Od nejstaršího**).
  - Když je co zahodit, nejdřív se zeptá: „Udržovat podle pravidla?“ – „Seznam se bude počítat podle pravidla.
    Ručně přidané ({a}) a odebrané ({r}) osoby a ruční pořadí se zahodí.“ (ruční pořadí, jen když ho seznam má).
  - Oznámení „Seznam se počítá podle pravidla.“
  - Pracovní seznam to nejde: „Nejdřív vypnout Odškrtávat hotové“.
- **Ovládání:** **⋯** automatického seznamu → **Zmrazit**; od aplikace 3.32.0 **⋯** pevného seznamu s pravidlem →
  **Udržovat podle pravidla**.
- **Platí od:** aplikace 3.30.0; 3.32.0: vlastní pravidlo, **Udržovat podle pravidla**

<!-- zdroj: app:src/person-lists.ts withFrozen (dynamic false, personIds = listPersonIds, rule zůstává) · strings.ts lists.menu.freeze, freezeSub, toast.frozen · app:3dc8e709 · 3.32.0: src/person-lists.ts withFrozen (custom.auto false), keptByRuleLoss (added, removed, manual; null u pracovního), withKeptByRule (removed, done, checklist ven, manual → old) · src/ui/person-list-hooks.ts freezeAndChecklistRows, keepByRule (ptá se jen při ztrátě) · src/data.ts keepPersonListByRule · strings.ts lists.menu.keepByRule, keepByRuleSub, keepByRule.*, toast.keptByRule · app:5959ed63 -->

<a id="A11.2.3"></a>
### A11.2.3 Pravidlo, které už nic nenajde

Když zmizí to, na čem pravidlo stojí, seznam zůstane, jen prázdný, a řekne proč:

- „Pravidlo už nic nenajde: osoba {jméno} byla smazána.“ (předci nebo potomci smazané osoby; jméno si pravidlo
  pamatuje z doby vzniku);
- „Pravidlo už nic nenajde: rod zanikl.“;
- „Pravidlo už nic nenajde: linie byla odebrána.“
- Pod větou jsou **Upravit pravidlo…** a **Smazat seznam**.
- Od aplikace 3.32.0: vlastní pravidlo místo toho ukáže, co chybí, a podmínku s chybějícím odkazem počítá jako
  prázdnou ([A11.2.11](#A11.2.11)).
- **Platí od:** aplikace 3.30.0; 3.32.0: vlastní pravidlo

<!-- zdroj: app:src/person-lists.ts ruleBroken (person podle rule.personName, rod, line) · strings.ts lists.ruleGone, ruleGoneRod, ruleGoneLine, deleteList · ZADANI_DEV §7d -->

<a id="A11.2.4"></a>
### A11.2.4 Vlastní pravidlo: podmínky a skupiny

**Vlastní pravidlo** skládá podmínky ([A11.2.5](#A11.2.5)) do skupin. Skupina řekne, jak se její podmínky spojí:
**Platí všechny** (osoba musí splnit každou), nebo **Platí kterákoli** (stačí jedna).

- Podmínky po první začínají slovy „a zároveň“ (**Platí všechny**), nebo „nebo“ (**Platí kterákoli**).
- **kromě** u podmínky nebo skupiny ubere osoby, které ji splní. Položky s „kromě“ stojí na konci své skupiny a ubere
  se každá osoba, která splní kteroukoli z nich. První položka skupiny „kromě“ být nemůže; skupina jen z „kromě“
  nenajde nikoho.
- Skupina je položka jako podmínka: má vlastní **Platí všechny** / **Platí kterákoli** a může mít „kromě“. Pravidlo
  má nejvýš tři úrovně (celé pravidlo je první); ve třetí úrovni **+ Přidat skupinu** není.
- **Do skupiny s…** udělá z podmínky a podmínky pod ní skupinu **Platí všechny**. Dvě podmínky s „kromě“ se spojí
  do jedné skupiny „kromě“ s **Platí kterákoli** (ubere tytéž osoby).
- Řádek podmínky: spojovací slovo, jméno podmínky s nastavením, vlastní počet osob ([A11.2.9](#A11.2.9)) a **⋯**:
  **kromě** / **Zahrnout**, **Posunout výš** / **Posunout níž**, **Do skupiny s…**, **Duplikovat**, **Odebrat**.
  **⋯** skupiny: **kromě**, **Rozpustit skupinu**, **Posunout výš** / **Posunout níž**, **Odebrat skupinu**.
- Odebrání ohlásí „Podmínka odebrána.“ se **Zpět**. Ctrl+Z (⌘Z) vrátí poslední krok sestavování; změny stromu
  nevrací.
- Nová podmínka dostane výchozí nastavení ([A11.2.5](#A11.2.5)); osobou je ústřední osoba pohledu.
- **Vytvořit** (u úpravy **Uložit**) čeká na pravidlo, které jde uložit. Patička řekne proč: „Zatím žádná podmínka“,
  „Podmínka {i} není úplná“, „Skupina potřebuje podmínku bez „kromě““, nebo „Pravidlo takhle nejde uložit“ (prázdná
  skupina, víc než tři úrovně, kruh přes seznamy, [A11.2.8](#A11.2.8)).
- Zavření dialogu s rozdělaným pravidlem, ve kterém je víc než jedna upravená podmínka, se zeptá: „Zahodit rozdělané
  pravidlo?“ (**Pokračovat v úpravě** / **Zahodit**).
- **Udržovat aktuální** platí i tady: zapnuté udělá automatický seznam, vypnuté pevný s osobami, které pravidlo
  najde teď.
- **Přidat podmínku…** u seznamu s pravidlem otevře dialog pravidla s dosavadním pravidlem a s výběrem nové podmínky;
  pravidlo z volby (např. **Předci osoby**) se stane první podmínkou. Pevný seznam si nechá své osoby, změní se jen
  pravidlo **Vznikl z** (pak **Doplnit podle pravidla**, [A11.2.1](#A11.2.1)).
- **Hranice:** nejvýš tři úrovně skupin; krok zpět sestavování nejvýš 50 kroků. Meze nastavení jsou v
  [A11.2.5](#A11.2.5), výkon počítání v [A11.2.9](#A11.2.9).
- **Ovládání:** **Nový seznam…** → **Podle** → **Vlastní pravidlo**; **+ Přidat podmínku** otevře katalog podmínek
  s polem **Hledat podmínku**, **+ Přidat skupinu** skupinu s jednou podmínkou z katalogu. **⋯** pravidla: **Uložit
  jako šablonu…** ([A11.2.10](#A11.2.10)), **Vyprázdnit pravidlo**. Posun řádku: tažení za úchyt (jen myš),
  Alt+↑ / Alt+↓ nebo **⋯**. **⋯** seznamu nebo odkaz v detailu → **Přidat podmínku…** ([A11.3](#A11.3)). Na
  telefonu stojí spojovací slovo před jménem podmínky a nabídky jsou panely zdola.
- **Platí od:** aplikace 3.32.0

<!-- zdroj: app:src/person-list-rules.ts (RULE_MAX_DEPTH 3; skupina all = průnik kladných, any = sjednocení, minus sjednocení kromě; ruleIssues: incomplete, depth, empty, exceptFirst, exceptOnly, cycle), src/person-list-rule-edit.ts (canExcept: ne první položka; toggleExcept na konec skupiny; canAddGroup; groupWithNext: dvě kromě → skupina any s kromě), src/ui/person-list-rule-ui.ts (UNDO_MAX 50, UNDO_MS 6000, řádek a ⋯, Ctrl+Z, ruleBuilderStartAdd, důvod v patičce), src/ui/person-list-new-ui.ts (startWith addCondition, ruleToCustom, discard u víc než jedné upravené podmínky, primární Vytvořit / Uložit), src/data.ts setPersonListCustomRule (pevný si nechá personIds) · strings.ts lists.rules.all, any, and, or, except, include, addCondition, addGroup, intoGroup, dissolve, removeGroup, remove, removed, clear, noConditions, incomplete, needPlus, cantSave, discard.*, firstOfGroup, catalog.search, lists.addCondition, lists.up, down, menu.dup · app:3a7e8595, ffc7ff32, 5959ed63, 0bd2e438 · spec 136 K1.1, K1.2, K1.5 -->

<a id="A11.2.5"></a>
### A11.2.5 Podmínky vlastního pravidla

Katalog podmínek má skupiny **Rodina a linie**, **Život v čase**, **Místa**, **Osoba**, **Údaje** a **Ze stromu a
z Tabulky**, v pořadí tabulky.

| Podmínka | Koho najde | Výchozí nastavení a meze |
|---|---|---|
| **Rodina osoby** | osobu a její příbuzné po krocích nahoru, dolů, do šířky a přes sňatky ([A11.2.6](#A11.2.6)) | ústřední osoba; 2 nahoru, 2 dolů, jen přímá linie, jen pokrevní |
| **Předci osoby** | předky osoby jako volba **Předci osoby** ([A11.2](#A11.2)) | ústřední osoba; všechny generace nebo 1–10 |
| **Potomci osoby** | potomky osoby jako volba **Potomci osoby** | ústřední osoba; všechny generace nebo 1–10 |
| **Rod** | pokrevní členy rodu | první rod stromu |
| **Linie výzkumu** | osoby linie výzkumu | první linie |
| **Jiný seznam** | osoby jiného seznamu ([A11.2.8](#A11.2.8)) | seznam se vybere |
| **Narození v období** | rok narození, bez data narození rok křtu, v rozmezí | roky 1–2999, od, do, nebo od–do |
| **Úmrtí v období** | rok úmrtí, bez data úmrtí rok pohřbu, v rozmezí | jako u narození |
| **Sňatek v období** | rok začátku některého svazku osoby v rozmezí | jako u narození |
| **Žil v období** | osoby, které v některém roce rozmezí jistě žily; jde vybrat i století | 19. století (1801–1900) |
| **Věk při úmrtí** | věk při úmrtí jako sloupec Tabulky | do 5 let; 0–130 |
| **Žijící / zemřelý** | žijící, nebo zemřelé osoby jako čip Tabulky | žijící |
| **Místo a okolí** | narození, úmrtí, sňatek nebo bydliště v místě a jeho okolí ([A11.2.7](#A11.2.7)) | všechny čtyři události, **jen místo** |
| **Žil(a) v domě** | narození, sňatek, sčítání, bydliště nebo úmrtí v jednom domě stromu ([S10](S10-houses.md)); v aplikaci novější než 3.41.0 i v kterémkoli domě seznamu domů ([A11.13](#A11.13)) | dům nebo seznam domů se vybere; **v letech** volitelně |
| **Má dům** | totéž v kterémkoli domě stromu | bez nastavení |
| **Žil(a) v domě s historií** | totéž v domě nad prahem (2 generace nebo 30 let) | **v letech** volitelně |
| **Přiženil(a) se / přivdala se do domu** | kdo přišel do domu sňatkem | **kterýkoli dům** nebo jeden dům; **v letech** volitelně |
| **Pohlaví** | ženy, muži, nebo pohlaví neznámé | ženy |
| **Povolání** | osoby s některým z vybraných povolání | povolání se vyberou (i víc) |
| **Má údaj** | osoby, které údaj mají (**má**), nebo nemají (**nemá**) | nemá doklad nebo pramen |
| **Počet** | aspoň, nebo nejvýš N dětí, sňatků, nebo pramenů | aspoň 5 dětí; 0–999 |
| **Text ve vyprávění nebo poznámce** | text ve vyprávění, v poznámce, nebo v obojím | obojí; nejvýš 200 znaků |
| **Přidáno za období** | osoby přidané do stromu za 24 hodin, 7 dní, 30 dní, nebo od data ([A11.7](#A11.7)) | 7 dní |
| **Změněno za období** | osoby, jejichž údaje se v aplikaci změnily, za stejná období | 7 dní |
| **Uložený filtr Tabulky** | řádky uloženého pohledu Tabulky (Osoby nebo Svazky) podle kopie jeho filtru | první uložený pohled |

- Katalog nabízí jen podmínky, pro které strom má data: **Rod** jen ve stromu s rody, **Linie výzkumu** jen
  s liniemi výzkumu, **Jiný seznam** jen s víc než jedním seznamem, **Povolání** jen s povoláním, **Uložený filtr
  Tabulky** jen s uloženým pohledem Tabulky.
- **Období:** podmínka platí, jen když celé rozpětí data leží v období („kolem 1820“ je 1818–1822; „před 1850“ nemá
  začátek). Osoba bez data podmínku nesplní.
- **Žil v období:** osoba žila od konce rozpětí narození do začátku rozpětí úmrtí; bez data úmrtí „bez data úmrtí se
  počítá 90 let od narození“ (nejdéle do dneška), jen s datem úmrtí rok úmrtí, bez obou dat podmínku nesplní.
- **Má údaj:** datum narození, místo narození, datum úmrtí, místo úmrtí; doklad nebo pramen, fotku, materiál; rodiče,
  partnera, děti; vyprávění, poznámku; ve stromu z výzkumu i rozpor (nerozhodnutý rozpor výzkumu) a otevřený úkol
  výzkumu.
- **Počet:** děti jsou vlastní děti; sňatky a prameny se počítají jako ve sloupcích Tabulky.
- **Text:** „bez ohledu na velikost písmen a diakritiku“.
- **Změněno za období:** čas změny se zapíše u osoby, když se v aplikaci změní její údaje, události, citace nebo
  rodiče, a u obou partnerů, když se změní jejich svazek; nová osoba ho nemá (má údaj „přidáno“). U podmínky stojí
  „údaj o změně se zapisuje od verze 3.32 – starší úpravy se nepočítají“.
- **Podmínky domů** (od aplikace 3.33.0) jsou ve skupině **Místa** hned za
  **Místo a okolí**, jen ve stromu s čísly domů. Údaje domu jsou narození, sňatek, sčítání, bydliště a úmrtí; čísla
  jednoho domu spojená ručně jsou jeden dům. **v letech** u domu bere údaje z těch let, u **Přiženil(a) se /
  přivdala se do domu** rok sňatku (sňatek bez roku pak podmínku nesplní). Výběr domu u **Přiženil(a) se /
  přivdala se do domu** má nahoře **kterýkoli dům** a u každého domu počet osob, které se do něj přiženily nebo
  přivdaly; hledá se v něm. Náhled pod podmínkou: „Náhled: 12 osob · v domech nad prahem (2 generace nebo 30 let)“.
  Pravidlo slovy: „má dům“, „žil(a) v domě s historií v letech 1850–1900“, „přiženil(a) se nebo přivdala do domu
  Bělokamen čp. 16“; po **kromě** „osob s domem“. Dům, který ve stromu už není, je **chybí**
  ([A11.2.11](#A11.2.11)).
- **Uložený filtr Tabulky:** podmínka drží kopii filtru („kopie filtru: {pohled}“); pozdější změna pohledu Tabulky
  ji nezmění.
- **Platí od:** aplikace 3.32.0; podmínky domů aplikace 3.33.0

<!-- zdroj: 3.33.0: app:8808026a src/person-list-rules.ts hasHouseIds (history, years přes livedAtHouse), marriedIntoHouseIds (rok sňatku v letech, bez roku ven), ruleMarriedHouseChoices, condMissing marriedIntoHouse, say.hasHouse / hasHouseNot / livedInHistoryHouse / marriedIntoHouse · src/ui/person-list-rule-house.ts registerRuleCondEditor livedInHouse (group c order 1), hasHouse 2, livedInHistoryHouse 3, marriedIntoHouse 4 (available: ruleHouseChoices), ruleAnyHouse, rulePreview* · src/person-lists-data.ts (parametry v datech seznamu) · src/types.ts RuleParamsMap · strings.ts lists.rules.cond.*, catalog.head.*, say.*; houses.integration.ruleLivedIn, ruleYears, ruleAnyHouse, rulePreviewAny, rulePreviewHistory, rulePreviewMarried · spec 145 T9 §4, spec 030 §15 -->
<!-- zdroj: app:src/types.ts RuleCondName (21 podmínek) · src/person-list-rules.ts (spanInside celé rozpětí, ABOUT_YEARS 2, LIFE_YEARS_WITHOUT_DEATH 90, livedSpan, born birthOrBaptism, died deathOrBurial, married startDate svazku, count children / uCount / srcCount, has: čipy a buňky Tabulky, conflict nerozhodnutý, openTask, text fold bez diakritiky, added/changed hours 24 / days / since, gender unknown) · src/ui/person-list-rule-editors.ts ruleCatalog (skupina, pořadí, available) · src/ui/person-list-rule-cond-editors.ts (výchozí: deathAge to 5, has nemá source, count děti aspoň 5, rod první rod, line první linie, tableFilter první pohled; HAS_GROUPS, výzkum jen ve stromu z výzkumu; CHANGED_FROM 3.32) · src/person-lists-data.ts stampChangedAt · strings.ts lists.rules.cond.*, catalog.head.*, has.*, livedHint, textHint, changedFrom, filterCopy, countWhat, cmp · app:ffc7ff32, 6f3847ec, 4bc39c94 · spec 136 K1.1 -->

<a id="A11.2.6"></a>
### A11.2.6 Rodina osoby

**Rodina osoby** vezme osobu a její příbuzné po krocích ve čtyřech směrech. Osoba sama je ve výsledku vždy.

| Směr | Volby |
|---|---|
| **Nahoru** | 0–10 generací nebo **všechny**; **přes oba rodiče**, **přes otce**, **přes matku** |
| **Dolů** | 0–10 generací nebo **všechny** |
| **Do šířky** | **jen přímá linie**, **+ sourozenci**, **+ bratranci** do 1.–5. stupně nebo **všech stupňů** |
| **Manželé** | **jen pokrevní**, **+ manželé**, **+ rodiny manželů** |

- **přes otce** a **přes matku** platí v každém kroku nahoru. U dvou rodičů stejného pohlaví je otcovou stranou první
  z nich.
- **+ sourozenci** jsou sourozenci osoby i každého předka v dosahu **Nahoru**. **+ bratranci** do N. stupně jsou
  všichni potomci předků do N + 1 generací nahoru (1. stupeň jsou bratranci a sestřenice), nejvýš do dosahu
  **Nahoru**.
- **+ manželé** přidá partnery všech osob výsledku, **+ rodiny manželů** i rodiče a sourozence těchto partnerů.
- Krok vede jen přes vlastní rodiče a děti; vazba nevlastního a pěstounského rodiče se nepočítá. Zástupnou osobou krok
  projde, ve výsledku zástupná osoba není.
- **Rychlá volba** nastaví směry najednou; volba je zapnutá, jen když směry přesně odpovídají:

| Rychlá volba | Nahoru | Dolů | Do šířky | Manželé |
|---|---|---|---|---|
| **Nejbližší rodina** | 1 | 1 | + sourozenci | + manželé |
| **Předci** | všechny | 0 | jen přímá linie | jen pokrevní |
| **Potomci** | 0 | všechny | jen přímá linie | jen pokrevní |
| **Pokrevní příbuzní** | všechny | všechny | + bratranci všech stupňů | jen pokrevní |
| **Celá rodina se sňatky** | všechny | všechny | + bratranci všech stupňů | + rodiny manželů |
| **Po meči** | všechny přes otce | 0 | jen přímá linie | jen pokrevní |
| **Po přeslici** | všechny přes matku | 0 | jen přímá linie | jen pokrevní |

- Pod nastavením je podmínka slovy, např. „Rodina: {osoba}, 2 generace nahoru, 2 generace dolů“ nebo u rychlé volby
  „Nejbližší rodina: {osoba}“.
- Jediná podmínka **Rodina osoby** jen nahoru, nebo jen dolů (přes oba rodiče, jen přímá linie, jen pokrevní) se
  uloží jako pravidlo **Předci osoby** / **Potomci osoby**.
- **Ovládání:** podmínka **Rodina osoby** v katalogu; **Víc možností: rodina osoby…** u **Předci osoby** a
  **Potomci osoby** ([A11.2](#A11.2)); **Nabídka osoby → Přidat do seznamu › → Seznam z rodiny této osoby…**
  (rychlá volba **Nejbližší rodina**, [A11.5](#A11.5)).
- **Platí od:** aplikace 3.32.0
- **Od aplikace 3.36.0:** nad rychlou volbou je řádek **Kruh příbuznosti**: **Kruh 1** až **Kruh 4** a **Celá pokrevní
  rodina** ([A6.3.5](A6-views.md#A6.3.5)). Se zvoleným kruhem bere podmínka osoby kruhu; osy **Nahoru** a **Dolů**
  ukazují generace kruhu ztlumeně a **Do šířky** „podle kruhu“. Změna kterékoli osy kruh opustí a začne z os, které
  kruhu přibližně odpovídají:

| Kruh | Nahoru | Dolů | Do šířky |
|---|---|---|---|
| **Kruh 1** | 1 | 1 | + sourozenci |
| **Kruh 2** | 2 | 2 | + sourozenci |
| **Kruh 3** | 3 | 3 | + bratranci do 1. stupně |
| **Kruh 4** | 4 | 4 | + bratranci do 2. stupně |
| **Celá pokrevní rodina** | všechny | všechny | + bratranci všech stupňů |

- Volba **Manželé** zůstane, jak byla. Podmínka slovy: „Rodina: {osoba} · kruh 2“. Seznam s kruhem si přibližné osy
  nese s sebou pro starší verzi aplikace.

<!-- zdroj 3.36.0: app:2be36d6e src/ui/person-list-rule-family.ts familyAxesEditor (plr-ring nad rychlou volbou, ringChip, ringAll, na kruhu stepper muted a width 'ring' = byRing, change: familyWithRing → vlastní osy, spouses zachované) · src/lineage.ts ringApproxAxes, FAMILY_RINGS, familySet (spec.ring → ringSet) · src/person-list-rules.ts condLabel say.familyRing · strings.ts lists.rules.family.ringRow, ringChip, ringAll, byRing, say.familyRing · dirigent:spec/164 §5, O1 -->

<!-- zdroj: app:src/lineage.ts familySet (seenUp, via v každém kroku, parentInRole, siblings osoby a předků v dosahu, cousins: potomci předků do degree + 1 v dosahu up, spouses / families: rodiče a sourozenci partnerů, zástupné ven, descentParents bez nevlastních a pěstounských), FAMILY_PRESETS, familyPresetOf · src/ui/person-list-rule-family.ts (FAMILY_GEN_MAX 10, FAMILY_COUSIN_MAX 5, pořadí rychlých voleb, nápověda slovy) · src/person-list-rules.ts customToRule (family → ancestors / descendants) · src/ui/person-list-add.ts LIST_FROM_FAMILY_ACTION (FAMILY_PRESETS.closest) · strings.ts lists.rules.family.*, preset.*, say.family, say.preset, contextMenu.listFromFamily · app:ffc7ff32, 007581af · spec 136 K1.1 -->

<a id="A11.2.7"></a>
### A11.2.7 Místo a okolí

**Místo a okolí** najde osoby, které mají vybranou událost v místě nebo v jeho okolí.

- **Události:** narození (i křest), úmrtí (i pohřeb), sňatek (místo začátku svazku), bydliště; výchozí všechny čtyři.
- Místo se vybírá z míst stromu (míst narození, úmrtí, sňatku a bydliště), nejdřív ta s nejvíc osobami.
- K místu patří i jeho domy (místo s číslem domu nebo ulicí téže obce); **včetně míst pod ním** (jen když záznam
  místa ve výzkumu má místa pod sebou) přidá i ta.
- **Okolí:** **jen místo**, **5 km**, **10 km**, **25 km**, **50 km**, nebo **jiné…** (výchozí 100 km, 1–500 km).
  Okolí bere každé místo stromu, jehož poloha na Mapě je do zvolené vzdálenosti od polohy místa (vzdušnou čarou).
- Nad místy je souhrn („V okolí {km} km: N míst · M míst stromu bez polohy“) a **Ukázat místa ›**: prvních 6 míst,
  pak „… a N dalších“; místa bez polohy jsou pod „Bez polohy (nezapočítána)“ s **Doplnit polohy na Mapě ›**.
- Místo bez polohy počítá jen podle názvu („Místo nemá polohu na mapě – jen podle názvu.“); vzdálenost pak nejde
  vybrat a výběr takového místa ji vrátí na **jen místo**. Strom bez poloh míst: „Strom nemá polohy míst – okolí jde
  použít po doplnění poloh na Mapě.“
- **Hranice:** okolí nejvýš 500 km. Místo bez polohy na Mapě se do okolí nepočítá.
- **Platí od:** aplikace 3.32.0

<!-- zdroj: app:src/person-list-rules.ts NEAR_MAX_KM 500, placeIndexOf (birthPlace, baptism a birth; residence; startPlace svazku; deathPlace, burial a death), nearKeys (townKey: dům téže obce, below keysBelow, km > 0 haversineKm od geoOfKey), rulePlaceChoices (nejvíc osob první) · src/ui/person-list-rule-near.ts (KM_PRESETS 0/5/10/25/50, KM_OTHER 100, 6 míst a more, unplaced, noCoords, noneInTree) · strings.ts lists.rules.near.*, say.events · app:ffc7ff32, cbcb7673 · spec 136 K1.1 -->

<a id="A11.2.8"></a>
### A11.2.8 Jiný seznam

**Jiný seznam** vezme osoby jiného seznamu: u pevného jeho osoby, u automatického ty, které jeho pravidlo najde teď.

- Seznam, přes který by pravidlo vedlo zpět do upravovaného seznamu (i přes další seznamy), je ve výběru nedostupný
  s cestou kruhu: „vedlo by do kruhu: {A → B → A}“. Pravidlo s kruhem nejde uložit. Kruh se pozná i přes seznamy domů
  a materiálů ([A11.13](#A11.13)).
- Výběr má od 9 seznamů pole **Hledat**.
- Smazání seznamu, který jiný seznam používá, se nejdřív zeptá ([A11.3](#A11.3)); podmínka se pak ukáže jako
  „chybí“ ([A11.2.11](#A11.2.11)).
- **Hranice:** podmínka je v katalogu, jen když strom má víc než jeden seznam.
- **Platí od:** aplikace 3.32.0

<!-- zdroj: app:src/person-list-rules.ts listCycle („A → B → A“), ruleIssues cycle, condSet list (listMembers, visiting), listUsedBy · src/ui/person-list-rule-cond-editors.ts list (available: víc než jeden seznam, hledání od 9) · strings.ts lists.rules.cycle, cond.list · spec 136 K1.7 -->

<a id="A11.2.9"></a>
### A11.2.9 Počty a Ukázat ve stromu

Sestavení pravidla ukazuje počty: každá podmínka a skupina vlastní počet osob v celém stromu, patička počet celého
pravidla („Vyhovuje: N osob“, nebo „Nevyhovuje nikdo“).

- Neúplná podmínka se do počtu celého pravidla nepočítá.
- Když pravidlo s **Platí všechny** nenajde nikoho, má položka, po které výsledek klesl na nulu, značku „tady 0“.
- Počty se přepočítají 120 ms po poslední změně. Když předchozí počítání trvalo déle než 200 ms, patička nejdřív ukáže
  „Počítá se…“ s předchozím počtem („dosud N osob“).
- **Ukázat ve stromu** (vedle počtu, jen když někdo vyhovuje a pravidlo jde uložit): dialog se skryje, nezavře; ukáže
  se pohled **Rodina** (z jiného pohledu se na něj přepne) se zvýrazněnými osobami pravidla a nadpisem „Náhled
  pravidla · N osob“. **Zpět k pravidlu**, × a Esc zvýraznění ukončí, vrátí předchozí pohled a ukážou dialog, jak byl.
- **Ovládání:** na telefonu **⋯** pravidla → **Ukázat ve stromu**.
- **Platí od:** aplikace 3.32.0

<!-- zdroj: app:src/person-list-rules.ts evalRuleCounts (vlastní počet každé položky nad celým stromem, neúplné mimo celek, zeroAt jen u celku 0 a op all) · src/ui/person-list-rule-ui.ts RULE_COUNT_DEBOUNCE_MS 120, RULE_COUNT_SLOW_MS 200, ruleBuilderCountsBusy · src/ui/person-list-new-ui.ts newPersonListFootExtraHtml, newPersonListMoreRows (telefon), showNewPersonListInTree (skryté overlaye, setViewMode family, highlightGroup rulePreview), backToNewPersonList · strings.ts lists.rules.match, nobody, zeroHere, computing, previous, showInTree, preview, backToRule · app:ffc7ff32 · spec 136 K1.3, K1.4 -->

<a id="A11.2.10"></a>
### A11.2.10 Šablony seznamů

Šablona je připravené vlastní pravidlo. Nabízí se při zakládání nového seznamu: **Začít ze šablony ▾** vpravo na
řádku **Podle** (na telefonu **⋯** vlastního pravidla → **Začít ze šablony…**).

| Skupina | Šablona | Pravidlo |
|---|---|---|
| **Co ve výzkumu chybí** | **Předci bez pramene** | předci osoby a zároveň bez dokladu nebo pramene |
| | **Konce linií** | předci osoby a zároveň bez rodičů |
| | **Bez data nebo místa narození** | bez data narození nebo bez místa narození |
| | **Osoby s rozporem** | má rozpor (jen strom z výzkumu) |
| | **Rozpracované** | má otevřený úkol výzkumu (jen strom z výzkumu) |
| **Rodina a linie** | **Přímá linie po meči** | **Rodina osoby**, rychlá volba **Po meči** |
| | **Potomci do N generací** | potomci osoby, 3 generace |
| | **Z místa a okolí** | narození, úmrtí, sňatek nebo bydliště do 10 km od místa |
| | **Zemřelí v dětství** | věk při úmrtí do 5 let |
| **Vyprávění a sdílení** | **Předci bez fotky** | předci osoby a zároveň bez fotky |
| | **Žijící osoby** | žijící |
| | **Nově přidaní** | přidaní za posledních 7 dní |

- Nabídka **Šablony** má nahoře vlastní šablony (**Vlastní**), pak vestavěné po skupinách, bez počtů. Šablona, která
  potřebuje osobu nebo místo, má „vyžaduje osobu“ / „vyžaduje místo“. Šablona s podmínkou, kterou strom nenabízí
  ([A11.2.5](#A11.2.5)), v nabídce není.
- Volba šablony otevře vlastní pravidlo s jejími podmínkami a rovnou výběr první chybějící osoby nebo místa. Jméno
  seznamu je jméno šablony, po doplnění osoby nebo místa „{šablona} – {osoba}“, dokud se nepřepíše.
- Nad pravidlem stojí „Ze šablony: {šablona}“ a **Zrušit šablonu**: pravidlo se vyprázdní a jméno se zase řídí
  pravidlem.
- Pravidlo ze šablony jde upravit jako každé jiné. Seznam si pamatuje, ze které šablony vznikl ([A11.3](#A11.3));
  jméno vestavěné šablony je v jazyce aplikace.
- **Uložit jako šablonu…** (**⋯** vlastního pravidla) otevře dialog **Uložit jako šablonu** s polem **Jméno šablony**
  (výchozí jméno seznamu) a poznámkou „Osoby, místa a seznamy se v šabloně neukládají – doplní se při použití. Šablona
  se uloží v tomto zařízení a jde použít i v jiném stromu.“ Rody a linie výzkumu se také neukládají.
  - Obsazené jméno se orámuje: „Šablona s tímto jménem už je. Navrženo: „{jméno} (2)“.“; **Uložit** vezme navržené.
  - **⋯** vlastní šablony v nabídce: **Přejmenovat…** (dialog **Přejmenovat šablonu**), **Smazat** (oznámení
    „Šablona „{jméno}“ smazána.“ se **Zpět**).
- **Hranice:** šablony jen při zakládání nového seznamu, ne při úpravě pravidla ani u **Uložit jako seznam osob…**.
  Vlastní šablony patří zařízení (nastavení aplikace v tomto prohlížeči), ne stromu.
- **Platí od:** aplikace 3.32.0

<!-- zdroj: app:src/person-list-templates.ts LIST_TEMPLATES (12, skupiny missing / family / story, research jen ve stromu z výzkumu), templateRoot, listTemplateName (vestavěná podle jazyka, app:29c57b0e) · src/person-list-rules.ts stripTemplateParams (osoby, místa, seznamy, rody, linie), makeListTemplate, ruleNeeds · src/ui/person-list-new-ui.ts offeredTemplates (ruleOffered), openNewPersonListTemplates, applyNewPersonListTemplate (origin template, otevře první chybějící), dropNewPersonListTemplate, openNewPersonListTemplateActions, openListTemplateNameDialog (freeTemplateName), newPersonListMoreRows · src/types.ts ListTemplate (nastavení listTemplates, ne strom) · strings.ts lists.templates.*, lists.new.fromTemplate · app:58ad425d, 7f13e899 · spec 136 K1.9 -->

<a id="A11.2.11"></a>
### A11.2.11 Chybějící osoba, místo nebo seznam v pravidle

Když ze stromu zmizí osoba, místo, seznam, rod nebo linie výzkumu, na které vlastní pravidlo odkazuje, pravidlo
zůstane a odkaz se ukáže jako „chybí“.

- Podmínka s chybějícím odkazem se počítá jako prázdná: nenajde nikoho, s „kromě“ neubere nikoho.
- V sestavení má podmínka „{jméno} – chybí“ a její **⋯** nabídne nejdřív **Vybrat jinou osobu…** (**Vybrat jiné
  místo…**, **Vybrat jiný seznam…**, **Vybrat jiný rod…**, **Vybrat jinou linii…**).
- Automatický seznam to řekne v přehledu („automatický · Pravidlo odkazuje na chybějící osobu“, …) a v detailu
  („Pravidlo odkazuje na chybějící osobu: {jméno} – podmínka se počítá jako prázdná.“) s **Upravit pravidlo…**.
- Sloučení osob: odkaz na odebranou osobu převezme ponechaná.
- Smazání seznamu, který jiný seznam používá, se nejdřív zeptá ([A11.3](#A11.3)); **Zpět** vrátí seznam i odkazy.
- **Platí od:** aplikace 3.32.0

<!-- zdroj: app:src/person-list-rules.ts condMissing (person, place, list, rod, line), customMissing, chybějící odkaz = prázdná množina · src/ui/person-list-rule-ui.ts (gone, pickOther první v ⋯) · src/ui/person-lists-ui.ts listMissing (jen automatický), rowMeta is-warn, pl-note--warn s edit-rule · src/person-lists-data.ts onPersonsMerged (customWithPersonMerged) · strings.ts lists.rules.missing, gone, pickOther.*, missingRef.*, missingNote · app:c76a8954 · spec 136 K1.7 -->

<a id="A11.3"></a>
## A11.3 Správa seznamů: Seznamy osob

Všechny seznamy stromu jsou na jednom místě, v dialogu **Seznamy**: vlevo přehled, vpravo vybraný seznam.

- **Přehled:** každý seznam s ikonou druhu, jménem, počtem osob a řádkem pod jménem (**pevný · změněno …**,
  **automatický ·** pravidlo, **pracovní · zbývá a z b**). Řazení **Podle jména** nebo **Podle změny**. Od 9 seznamů
  je nad nimi pole **Hledat v seznamech** (bez ohledu na diakritiku).
- **Detail:** jméno (přejmenuje se na místě: klik, ✎ nebo F2; Enter uloží, Esc vrátí), štítek druhu, řádek pravidla
  (**Podle** / **Vznikl z**), souhrn ([A11.3.1](#A11.3.1)) a **Osoby v seznamu · N** s řazením ([A11.4](#A11.4)).
  U pevného seznamu × u osoby (**Odebrat ze seznamu**) a **Přidat osobu…** ([A11.5](#A11.5)). U osoby je podle
  řazení generace, datum přidání, nebo místo narození.
- Od aplikace 3.32.0 řekne řádek pravidla pravidlo slovy na nejvýš dva řádky (na telefonu čtyři), celé v popisku;
  na telefonu **Celé pravidlo ›** otevře dialog pravidla (ve stromu jen ke čtení rozbalí celý text). Vlastní pravidlo
  slovy: podmínky za sebou oddělené „ · “, každá po první se slovy „a zároveň“ nebo „nebo“, podmínky s „kromě“ na
  konci („kromě A nebo B“), skupiny v závorkách; např. „Předci: {osoba}, všechny generace · a zároveň bez dokladu
  nebo pramene“.
  - Pod pravidlem je, odkud seznam vznikl: „Ze šablony „{šablona}“ · {datum}“; u seznamu založeného ručně nic.
  - U seznamu s pravidlem je vedle **Upravit pravidlo…** / **Doplnit podle pravidla** i **Přidat podmínku…**
    ([A11.2.4](#A11.2.4)).
- **⋯ seznamu** (u řádku v přehledu i v detailu): **Otevřít v Tabulce**, **Na mapě** (od aplikace 3.31.0),
  **Přejmenovat**, **Duplikovat**,
  **Odškrtávat hotové** (pevný, [A11.8](#A11.8)) nebo **Zmrazit** (automatický, [A11.2.2](#A11.2.2)), **Exportovat ›**
  ([A11.9](#A11.9)), **Smazat**. Od aplikace 3.32.0 má seznam s pravidlem před nimi **Přidat podmínku…**
  ([A11.2.4](#A11.2.4)) a pevný seznam s pravidlem za **Odškrtávat hotové** i **Udržovat podle pravidla**
  ([A11.2.2](#A11.2.2)).
  - **Otevřít v Tabulce** zavře dialog a otevře Tabulku v rozsahu seznamu ([A6.7.19](A6-views.md#A6.7.19)).
  - **Na mapě** (i tlačítko vedle **Otevřít v Tabulce** v detailu) zavře dialog, nastaví seznam jako výběr okna
    ([A6.6](A6-views.md#A6.6)) a otevře Mapu s rozsahem **Výběr** ([A6.5.7](A6-views.md#A6.5.7)). V dalším okně to
    provede hlavní okno; bez něj je **Na mapě** nedostupné („Hlavní okno není otevřené.“).
  - **Duplikovat** udělá kopii stejného druhu se stejným pravidlem, pořadím, ručně odebranými i odškrtnutými, jménem
    „{jméno} (2)“.
  - **Smazat** se neptá: oznámení „Seznam „{jméno}“ smazán.“ s **Zpět**. Od aplikace 3.32.0 se zeptá, když seznam
    používá jiný seznam v podmínce **Jiný seznam**: „Smazat seznam „{jméno}“?“ s „Seznam má N osob; osoby ve stromu
    zůstanou.“ a „Používá ho: {seznamy}. Podmínka „Jiný seznam“ se v nich ukáže jako „chybí“.“ (nejvýš tři jména,
    pak „a další N“) a poznámkou „Smazání jde vrátit – vrátí seznam i odkazy na něj.“
- **Hranice:**
  - detail ukáže nejvýš 200 osob: „Ukázáno prvních 200 z N osob.“ s odkazem do Tabulky, kde jsou všechny;
  - každá změna seznamu je jeden krok **Zpět**; vznik (i duplikát), přejmenování, zmrazení a smazání mají zápis
    v historii změn;
  - v dalším okně aplikace ([A6.8](A6-views.md#A6.8)) se změna seznamu uloží přes hlavní okno.
- **Ovládání:** **Akce → Seznamy…**; na telefonu **Více → Seznamy**; v Tabulce **Rozsah ▾ → Spravovat
  seznamy…**. Klávesy v přehledu: ↑ ↓ výběr, Enter přejmenovat, Delete smazat, Esc zavře dialog. Na telefonu se
  přehled a seznam střídají na celé obrazovce (‹ **Zpět na seznamy**), **⋯** je panel zdola.
- **Od aplikace 3.39.0:** detail má oddíl **Upozorňovat** ([A11.11](#A11.11)); seznam se zadáním pro agenta má
  pod jménem blok **Zadání** a v **⋯** **Zadat agentovi…** nebo **Upravit zadání…** ([A11.12](#A11.12)).
- **Aplikace novější než 3.41.0:** okno i řádek nabídky se jmenují **Seznamy** (do 3.41.0 Seznamy osob) a okno drží
  i seznamy domů a materiálů. Přepínač **Vše** / **Osoby** / **Domy** / **Materiály** se ukáže, když strom seznam jiného druhu
  má ([A11.13](#A11.13)).
- **Platí od:** aplikace 3.30.0; 3.32.0: pravidlo slovy, původ seznamu, **Přidat podmínku…**, otázka před smazáním
  seznamu, který používá jiný seznam

<!-- zdroj: app:79039ce6 strings.ts manage, selection.secLists -->
<!-- zdroj: app:src/ui/person-lists-ui.ts (OVERLAY_ID person-lists-modal, SEARCH_FROM 9, LIST_DETAIL_ROWS 200, NARROW_QUERY, přejmenování klik/✎/F2, klávesy ↑↓ Enter Delete) · src/ui/person-list-hooks.ts listMenu (freezeAndChecklistRows, exportRows) · src/data.ts duplicatePersonList (structuredClone, suggestPersonListName), deletePersonList (Vrátit), storePersonList audit (personList.save, :2224 přejmenování, :2254 personList.delete, :2330 zmrazení) · index.html #actions-lists-row · src/ui/bottom-sheet.ts řádek Seznamy osob v listu Více · strings.ts menu.lists, lists.title, search, byName, byChange, changed, left, people, remove, addPerson, openTable, menu.*, large, back, toast.deleted, undo.*, audit.* · app:4acf7a09, 3dc8e709 · ZADANI_DEV §2, §16 (okna 079: WindowEditSink) · 3.31.0 Na mapě: src/ui/person-lists-ui.ts (tlačítko pl-onmap v detailu, ⋯ řádek map za open), src/ui/person-list-hooks.ts showOnMap, src/windows/window-show-on-map.ts, strings.ts lists.onMap, onMapTitle, table.onMapNoMain (app:2a578474, 39020cf1, ZADANI_DEV_vyber-osob §6) · 3.32.0: src/ui/person-lists-ui.ts (pl-rule-t s title, pl-rule-whole: edit-rule nebo whole-rule ve stromu jen ke čtení, listOriginText, add-condition, deletePersonList s listUsedBy: 3 jména a more, showConfirm danger s note), src/person-list-rules.ts customLabel (·, a zároveň / nebo, kromě na konci), src/person-lists.ts listRuleLabel, src/ui/person-list-hooks.ts freezeAndChecklistRows · strings.ts lists.wholeRule, origin.*, addCondition, deleteTitle, deletePeople, deleteUsedBy, deleteUsedNote · app:c76a8954, 5959ed63 · spec 136 K1.4, K1.7 · app:e70b5542 -->

<a id="A11.3.1"></a>
### A11.3.1 Souhrn seznamu

Detail seznamu shrne jeho osoby v dlaždicích: **osob** · **narození** (nejstarší a nejmladší rok narození, bez roků
„–“) · **s fotkou** · **s dokladem** · **s vyprávěním**; pracovní seznam navíc nejdřív **zbývá**.

- **S dokladem** je osoba s aspoň jednou citací pramene u osoby, jejích údajů, událostí nebo svazků.
- Pod dlaždicemi je odkaz „N bez dokladu ›“: otevře Tabulku v rozsahu seznamu s čipem **Bez pramene**.
- **Platí od:** aplikace 3.30.0

<!-- zdroj: app:src/person-lists.ts listSummary (birthMin/Max, photo, personEvidence sources > 0, story.text, noCite, left jen u pracovního) · src/ui/person-list-hooks.ts openInTable (noSource) · strings.ts lists.sum.* · app:211323e8 (Otevřít v Tabulce s čipem Bez pramene) · spec 084 K8.2 -->

<a id="A11.4"></a>
## A11.4 Řazení seznamu

Seznam má jedno z pěti řazení. Pořadí seznamu použije Tabulka (sloupec **#**) i export.

| Řazení | Pořadí |
|---|---|
| **Od nejstaršího** | podle data narození; bez data na konci |
| **Po generacích** | u seznamu z předků nebo potomků generace od osoby pravidla, jinak generace jako sloupec Tabulky; v generaci od nejstaršího |
| **Abecedně** | příjmení, pak jméno, podle jazyka aplikace |
| **Podle přidání** | od posledně přidaných; osoby bez údaje „přidáno“ na konci |
| **Ručně** | pořadí, které drží pevný seznam |

- **Ručně** má jen pevný seznam. U automatického je volba nedostupná: „Ruční pořadí má jen pevný seznam – Zmrazit“.
- Přepnutí na jiné řazení ruční pořadí nemaže; po návratu na **Ručně** platí, jak bylo. Nově přidaná osoba přijde
  na konec ručního pořadí.
- Každý přesun je jeden krok **Zpět**; čtečka obrazovky ho ohlásí („Přesun: … je na pozici 3 z 12.“).
- **Ovládání:** **Řazení: … ▾** nad osobami seznamu. Ruční pořadí: tažení řádku za úchyt (myš i prst), Esc tažení
  zruší; Alt+↑ / Alt+↓ na řádku; **⋯** osoby → **Posunout výš** / **Posunout níž**. Na telefonu úchyt není, jen **⋯**.
- **Platí od:** aplikace 3.30.0

<!-- zdroj: app:src/person-lists.ts sortListIds (old birthKey, gen ruleGenerations / assignGenerations, name Intl.Collator, added sestupně bez data na konec, manual), withSort (automatický bez manual), withPersonMoved, withManualOrder, withPersonsAdded (na konec) · src/ui/person-lists-ui.ts úchyt, Alt+↑/↓, Esc · strings.ts lists.sortBy, sort.*, manualOff, handle, up, down, moved · app:3dc8e709 · ZADANI_DEV §5 -->

<a id="A11.5"></a>
## A11.5 Přidat do seznamu a odebrat

Osoba jde do pevného seznamu přidat z nabídky osoby, z Tabulky, z výsledků hledání a z detailu seznamu.
Automatický seznam se ručně nemění, nabídky ho proto nenabízejí („Automatické seznamy se plní samy podle
pravidla.“).

- **Nabídka osoby → Přidat do seznamu ›:** pevné seznamy podle poslední změny, nejvýš 8, pak **Další seznamy…**;
  seznam, ve kterém osoba je, má ✓ a klik ji z něj odebere. Pod nimi **Nový seznam s touto osobou…**: dialog
  nového seznamu ([A11.2](#A11.2)), volba **Prázdný** s touto osobou; pro **Předci osoby** a **Potomci osoby** je
  předvybraná tato osoba. Na telefonu druhá stránka panelu osoby. Od aplikace 3.32.0 je pod ním i **Seznam z rodiny
  této osoby…**: dialog nového seznamu s vlastním pravidlem **Rodina osoby** této osoby v rychlé volbě **Nejbližší
  rodina** ([A11.2.6](#A11.2.6)).
- **Tabulka:** nabídka řádku → **Přidat do seznamu ›** (osoba řádku; u svazku oba partneři, u události její osoby).
  Výběr přes více řádků: **Přidat N osob do seznamu ›** a **Nový seznam s těmito osobami…**. V rozsahu pevného
  seznamu je v nabídce řádku i **Odebrat ze seznamu** ([A6.7.19](A6-views.md#A6.7.19)).
- **Výsledky hledání → Výsledky do seznamu ›:** přidá všechny výsledky, ne jen ukázané, nebo založí **Nový seznam
  z výsledků (N)…** (pevný, jméno „Hledání: {dotaz}“).
- **Detail seznamu → Přidat osobu…:** výběr osob podle jména, více najednou; osoby už v seznamu jsou šedé
  („už v seznamu“).
- Osoba už v seznamu se nezdvojí („Všechny už v seznamu „{seznam}“ jsou.“). Odebraná osoba přestane být odškrtnutá.
- Odebrání má **Zpět** v oznámení.
- **Hranice:** ve stromu jen ke čtení tyto nabídky nejsou ([A11.1](#A11.1)).
- **Platí od:** aplikace 3.30.0; 3.32.0: **Seznam z rodiny této osoby…**

<!-- zdroj: app:src/ui/person-list-add.ts MENU_LISTS 8, addTargets (pevné podle updated), personListMenuRows (✓, Další seznamy…, Nový seznam s touto osobou…, poznámka), listMenuEntries (víc osob, bez zdvojení), showAddPersonsToList (PICK_ROWS 200, inList) · src/ui/context-menu.ts getPersonMenuActions (za Hledat v archivech) · src/ui/person-list-new-ui.ts:215 (personIds → volba Prázdný s osobami; jedna osoba = osoba pravidla předků a potomků) · src/ui/table-view/table-ui.ts showTableRowMenu (toListN, tableAreaRowKeys, svazek oba partneři) · src/ui/search.ts (Výsledky do seznamu, všechny výsledky) · src/person-lists.ts withPersonsRemoved (done ven) · strings.ts contextMenu.toList, newListWith, newListWithMany, autoListsNote, moreLists, table.act.toListN, search.toList, newFromResults, lists.save.searchName, inList, addN, toast.added, removed, addedN, allIn · app:68363dbe · ZADANI_DEV §4 · 3.32.0: src/ui/person-list-add.ts LIST_FROM_FAMILY_ACTION (FAMILY_PRESETS.closest), strings.ts contextMenu.listFromFamily (app:007581af, spec 136 §12) -->

<a id="A11.6"></a>
## A11.6 Uložit pohled jako seznam

Některé pohledy jdou uložit jako seznam: jen tam, kde výběr osob dává smysl.

| Odkud | Volba | Výchozí |
|---|---|---|
| Tabulka › Osoby | **⋯** Tabulky nebo nabídka **Pohled** → **Uložit jako seznam osob…** | pevný: osoby v pořadí řádků Tabulky |
| Tabulka › Svazky | **⋯** Tabulky → **Uložit jako seznam osob…** | pevný: oba partneři každého svazku, každá osoba jednou |
| výsledky hledání | **Výsledky do seznamu ›** ([A11.5](#A11.5)) | jen pevný |
| výběr okna | **Výběr ▾**, patička **Uložit výběr jako seznam…** (rod, předci, potomci, linie výzkumu, od aplikace 3.36.0 rodina osoby; [A6.6.1](A6-views.md#A6.6.1)); do aplikace 3.30.0 jen rod: **Uložit rod {rod} jako seznam…** | automatický |
| rodina osoby na Časové ose | oddíl **Rodina** detailu osoby → **Uložit jako seznam…** ([A6.3.5](A6-views.md#A6.3.5)); od aplikace 3.36.0 | automatický |
| linie výzkumu | **⋯** linie → **Uložit jako seznam…** | automatický |

- Z Tabulky se uloží osoby po filtru a řazení; dočasně ukázané řádky ne. Ukotvený řádek mimo filtr se neuloží
  („Ukotvený řádek mimo filtr (…) se neuloží.“).
- **Udržovat podle filtru** udělá automatický seznam s kopií dnešního filtru a řazení Tabulky. Pozdější změna
  pohledu Tabulky ho nezmění. **Upravit pravidlo…** takového seznamu otevře Tabulku s jeho filtrem a v **⋯** Tabulky
  nabídne **Uložit do seznamu {jméno}**.
- **Hranice:** Události, Prameny a pohledy Rodina, Potomci, Vějíř, Časová osa a Mapa se jako seznam neukládají.
- **Platí od:** aplikace 3.30.0
- **Od aplikace 3.36.0:** rodina osoby se uloží jako seznam s jedinou podmínkou **Rodina osoby** se stejným kruhem
  nebo osami ([A11.2.6](#A11.2.6)); stavitel pravidla se neukazuje. Jméno „Rodina – {osoba} · kruh 2“, věta „17 osob
  · Rodina: {osoba} · kruh 2“. Automatický seznam se drží pravidla; pevný vezme osoby, které rodina má teď.

<!-- zdroj: app:src/ui/person-list-new-ui.ts (SAVE_ID person-list-save; zdroje table/unions/search/rod/line, pinOut, keepFilter) · src/ui/table-view/table-ui.ts saveTableAsList, saveTableRule (lists.saveRule), canSaveAsList · src/ui/rod-view.ts (rodView.saveList) · src/ui/research-directions-ui.ts:1127 directionSaveListItem · src/person-lists.ts rulePersonIds tableFilter (unions: p1, p2) · strings.ts lists.saveAs, save.*, saveRule, rodView.saveList, research.dirSaveList · app:e09dcacb, 68363dbe, 211323e8 · ZADANI_DEV §6 · spec 084 K1.4, K6.3 a · 3.31.0: src/ui/selection-picker-ui.ts saveListOptions (rod, line, selection = předci/potomci), person-list-new-ui.ts dynamic pro rod/line/selection, strings.ts selection.saveList (app:61873988, ZADANI_DEV_vyber-osob §2) · 3.36.0: app:2be36d6e src/ui/person-list-new-ui.ts saveCustom (bez stavitele), familyListName (nameFamily + timeline.ring.short), věta persons + customLabel, createCustomPersonList auto = dynamic · src/ui/selection-picker-ui.ts saveListOptions family (selectionFamilyCond) · src/ui/timeline-detail-ui.ts saveTimelineFamily · strings.ts lists.new.nameFamily, timeline.detail.famSave · dirigent:spec/164 §7, K2.2 -->

<a id="A11.7"></a>
## A11.7 Kdy osoba přibyla: Přidáno za posledních 30 dní

Od aplikace 3.30.0 si strom u každé osoby pamatuje, kdy do něj přibyla. Údaj se ručně neupravuje a v kartě osoby se
neukazuje; používá ho pravidlo **Přidáno za období**, řazení **Podle přidání**, sloupec **Přidáno** v Tabulce
([A6.7.2](A6-views.md#A6.7.2)) a seskupení v Tabulce ([A6.7.20](A6-views.md#A6.7.20)).

- **Kdy se zapíše:**
  - nová osoba v aplikaci: čas vzniku (zástupná osoba, až když z ní je skutečná osoba);
  - načtení souboru GEDCOM: den načtení;
  - sloučení stromů: čas sloučení u osob, které do stromu přišly; sloučená osoba si nechá dřívější údaj;
  - nová osoba z výzkumu: datum, které k ní uvádí výzkum, jinak čas načtení.
- Osoby z doby před 3.30.0 údaj nemají (v detailu seznamu, ve sloupci **Přidáno** a ve skupinách Tabulky „dříve“); nic
  se nedopočítává.
- **Přidáno za posledních 30 dní** je připravený automatický seznam každého stromu, i nového a načteného. Období jde
  změnit (**Upravit pravidlo…**); jméno se pak mění s obdobím, dokud se nepřejmenuje. Smazaný se už nevrátí.
  Prázdný říká „Zatím nic – údaj o přidání se zapisuje od verze 3.30.“
- **Hranice:** GEDCOM údaj nenese. Export s ochranou žijících ho u žijících vynechá
  ([S11.2](S11-protecting-living-people.md#S11.2)).
- **Platí od:** aplikace 3.30.0

<!-- zdroj: app:src/data.ts:2636 createPerson (addedAt, ne zástupná), :2847 zástupná osoba při první úpravě, :5435 mergePersons earlierAddedAt · src/ged-parser.ts:6594 stampAddedAt(origin.at) · src/merge/executor.ts:573 (mergedAt), :1962 · src/person-lists-data.ts builtinAdded30, personListsOf (i nový strom a import, personListsDropped), keepPersonListData, stampResearchTree (research.added nebo now) · src/person-lists.ts listDisplayName (jméno podle období do přejmenování) · src/ui/person-lists-ui.ts:41 ADDED_SINCE '3.30', :534 lists.earlier · src/ui/table-view/table-group.ts:238 · src/privacy.ts:373 (stripDetails žijících: delete addedAt) · strings.ts lists.builtin.added30, addedNone, earlier · ZADANI_DEV §8, Q3 · app:714a8ab2 · sloupec Přidáno app:0971647c (table.earlier) -->

<a id="A11.8"></a>
## A11.8 Pracovní seznam: Odškrtávat hotové

Pevný seznam jde použít jako pracovní: u každé osoby je zaškrtávátko a hotové osoby se odškrtnou.

- Hotová osoba je v detailu přeškrtnutá. Nad osobami je **Vše** / **Zbývá N** / **Hotovo N**, v přehledu „zbývá a
  z b“ a v souhrnu dlaždice **zbývá**.
- Odškrtnutí patří seznamu, ne osobě: duplikát seznamu ho převezme, jiný seznam ne. Odebraná osoba přestane být
  odškrtnutá.
- Vypnutí **Odškrtávat hotové** odškrtnutí nemaže; po dalším zapnutí jsou zpět.
- Odškrtnutí je krok **Zpět**, bez oznámení.
- V Tabulce v rozsahu pracovního seznamu je sloupec **Hotovo** a čipy **Zbývá** a **Hotovo** ([A6.7.19](A6-views.md#A6.7.19)).
- **Hranice:** automatický seznam odškrtávat nejde. Ve stromu jen ke čtení jsou hotové osoby vidět bez zaškrtávátek.
- **Ovládání:** **⋯** pevného seznamu → **Odškrtávat hotové** (✓); zaškrtávátko klikem nebo mezerníkem.
- **Platí od:** aplikace 3.30.0

<!-- zdroj: app:src/person-lists.ts withChecklist (vypnutí drží done), withDoneToggled, withPersonsRemoved (done ven), listSummary left · src/data.ts duplicatePersonList (done převezme) · src/ui/person-lists-ui.ts zaškrtávátka, segment · strings.ts lists.menu.work, filter.*, left, sum.left, table.col.done, table.chip.left, chip.done · app:3dc8e709, 211323e8 · ZADANI_DEV §13 · spec 084 K8.4 -->

<a id="A11.9"></a>
## A11.9 Export seznamu

Seznam jde vyvézt dvěma cestami: jako část stromu (GEDCOM, záloha JSON), nebo jako tabulku (CSV).

- **Dialog Export → Co exportovat → Seznam osob:** volba **Seznam** nabízí seznamy otevřeného stromu, které mají
  osoby. **Export GEDCOM** pak nese osoby seznamu a rodiny mezi nimi, **záloha JSON** data stromu zúžená na osoby
  seznamu. Ochrana žijících a obsah souboru platí jako u celého stromu ([S11.2](S11-protecting-living-people.md#S11.2),
  [A7.3](A7-book-pages-and-export.md#A7.3)). Ostatní formáty jsou nedostupné: „Tento formát exportuje celý strom“.
  Volba se pamatuje; seznam, který zmizel, vrátí volbu na **Celý strom**.
- **⋯ seznamu → Exportovat ›:**
  - **GEDCOM…** otevře dialog Export na tomto seznamu;
  - **CSV (pořadí seznamu)** stáhne hned tabulku osob seznamu v jeho pořadí: sloupce, jak je má Tabulka › Osoby, před
    nimi **#** (a **Hotovo** u pracovního seznamu). Soubor `{strom}_{seznam}_{RRRR-MM-DD}.csv`.
    **Od aplikace 3.33.0** nestáhne hned: otevře panel **CSV seznamu** s blokem **Ochrana žijících osob** (výchozí
    z Nastavení) a **Stáhnout CSV**; žijící jsou jako v exportu Tabulky ([A6.7.9](A6-views.md#A6.7.9)).
- **Seznamy v exportu:** záloha JSON celého stromu nese seznamy celé. Export části stromu (seznam, **Jen aktuální
  pohled**) nechá v pevných seznamech jen osoby té části; seznam, ve kterém nikdo nezbyl, vypustí. Automatické
  seznamy zůstanou celé, jejich pravidlo počítá s tím, co část má.
- Jména seznamů zůstávají v exportu i s ochranou žijících.
- **Hranice:** GEDCOM seznamy nenese, ani u celého stromu. Exportovaná stránka HTML seznamy jen ukazuje a otevře
  v Tabulce.
- **Od aplikace 3.37.0:** export GEDCOM **Ke sdílení s ostatními** s režimem **Plná data** a celým stromem nese
  seznamy celé; soubor načtený zpět do Stromu je vrátí. Export seznamu nebo části stromu, export s ochranou žijících
  a **Zpět do {program}** je dál nenesou ([S6.6](S6-tree-from-another-program.md#S6.6)).
- **Platí od:** aplikace 3.30.0

<!-- zdroj: app:src/ui/import-export.ts exportableLists (jen s osobami, podle jména), scope 'list' (neplatný seznam → tree), exportScopeList, exportPersonListJSON (exportFocusedJSON), GEDCOM podstrom (:389), option.disabled scopeWholeOnly · src/subtree.ts:153 subsetForSubtree · src/person-lists-data.ts subsetForSubtree (pevný zúžit, prázdný ven, automatický celý) · src/ui/table-view/table-ui.ts:3215 exportPersonListCsv (leadColumnsOf: # a Hotovo, shownColumns persons, tableCsvFileName) · src/ui/person-list-hooks.ts exportRows (jen seznam s osobami) · strings.ts exportMenu.scopeLabel, scopeList, listPick, backupListDesc, gedcomListDesc, scopeWholeOnly, scopeView, lists.menu.export, export.ged, export.csv · app:33fa6cd4 · dirigent:MILAN.md 35 (4) jména seznamů v exportu zůstávají · 3.33.0: app:bda4fd2c src/ui/table-view/table-ui.ts exportPersonListCsv (panel, Nastavení), strings.ts table.exportListTitle -->

<a id="A11.10"></a>
## A11.10 Seznamy v datech stromu

Seznamy jsou součástí stromu (verze dat 22): jdou se stromem do zálohy a přenosu a každá jejich změna má krok
**Zpět**.

- **Smazaná osoba** zmizí ze všech seznamů, pořadí ostatních zůstane. Oznámení smazání to řekne („Osoba … smazána,
  odebrána i z 2 seznamů.“); **Zpět** ji vrátí i do seznamů.
- **Sloučené osoby:** místo odebrané osoby převezme ponechaná; jsou-li v seznamu obě, zůstane jednou na dřívější
  pozici. Je hotová, když byla hotová kterákoli; ručně odebraná, jen když byly odebrané obě. Od aplikace 3.32.0
  převezme ponechaná osoba i odkazy vlastních pravidel.
- **Strom z výzkumu** si seznamy a údaje „přidáno“ při načtení nové verze z výzkumu ponechá, od aplikace 3.32.0 i
  vlastní pravidla, původ seznamů a čas změny osob.
- **Od aplikace 3.37.0 (výzkum 1.42.0)** jdou seznamy s odesláním do výzkumu a výzkum je vrací v každé další verzi
  stromu, proto je má i zařízení ([S2.2.4](S2-edits-from-the-app.md#S2.2.4), [S5.18](S5-phone.md#S5.18)). Při
  načtení verze z výzkumu se seznamy slučují po jednom: vyhraje novější změna, smazání platí i na druhé straně,
  seznam, který ve verzi chybí, zůstane.
- Od aplikace 3.32.0 (verze dat 26) nese seznam i vlastní pravidlo a svůj původ (šablona) a osoba čas poslední změny
  (pro **Změněno za období**).
  - Seznam s vlastním pravidlem má uložené i osoby, které pravidlo našlo při posledním uložení; aplikace, která
    vlastní pravidlo nezná, ho proto ukáže jako pevný seznam s těmito osobami.
  - Vlastní pravidlo, které aplikace celé nepřečte (z novější verze), si nechá beze změny a seznam drží jako pevný
    s uloženými osobami; aplikace, která pravidlo přečte, ho zase použije.
  - Vlastní šablony ve stromu nejsou ([A11.2.10](#A11.2.10)).
- **Hranice:** starší aplikace (od 3.19.0) otevře strom se seznamy jen ke čtení a neuloží ho, aby seznamy nezahodila
  ([A6.7.7](A6-views.md#A6.7.7)). Strom uložený aplikací 3.32.0 (verze dat 26) otevře starší aplikace jen ke čtení.
- **Od aplikace 3.39.0 (verze dat 32)** nese seznam i upozornění a poznámky osob ([A11.11](#A11.11)) a zadání,
  návrhy agenta ([A11.12](#A11.12)). Starší aplikace takový strom otevře jen ke čtení.
- **Aplikace novější než 3.41.0 (verze dat 34)** má ve stromu i seznamy domů a materiálů ([A11.13](#A11.13)).
- **Platí od:** aplikace 3.30.0; 3.32.0: vlastní pravidlo, původ seznamu a čas změny osoby v datech (verze dat 26);
  3.39.0: upozornění a seznam od agenta (verze dat 32)

<!-- zdroj: app:0a1c0a22, c34a8e7a src/ged-lists.ts _STROM_LIST, mergeAppItems (_UPD, _DEL; chybějící nic nesmaže), src/data.ts personListsDeleted · src/ui/import-export.ts wholeFile · research:9e415881, 1d553cdc src/core/apprecords.ts lists.json · spec/168 K1.1, O4 -->
<!-- zdroj: 3.39.0: app:abc71ebc src/version.ts v32 (PersonList.alert, personNotes; request, proposed v rámci v32) · CHANGELOG.cs.md 3.39.0 „Seznamy, které upozorňují na své osoby“ -->
<!-- zdroj: app:src/types.ts STROM_DATA_VERSION 22 (seznamy, addedAt; app:714a8ab2) · src/data.ts:436 sanitizePersonLists při načtení · src/person-lists-data.ts onPersonDeleted, onPersonsMerged, keepPersonListData · src/research-link.ts:1903 keepPersonListData · strings.ts lists.toast.personDeleted · src/tree-manager.ts isTreeNewer, src/data.ts isNewerData · app:714a8ab2 · ZADANI_DEV „Data a rozhraní“, §16a, §16b · 3.32.0: src/version.ts v26 (PersonList.custom, origin, customUnknown, Person.changedAt aditivně; vlastní pravidlo dynamic false s personIds), src/person-lists-data.ts sanitizeCustomRule (celé, nebo customUnknown), withCustomSnapshot, onPersonsMerged, keepPersonListData (custom, origin, changedAt), src/types.ts ListTemplate v nastavení · app:5b16c6fc, efc14cff · spec 136 K1.8 -->

<a id="A11.11"></a>
## A11.11 Seznam, který upozorňuje

Seznam může **upozorňovat** na své osoby: dostanou značku se symbolem seznamu a po najetí je vidět, proč na ně
seznam upozorňuje. Pracovní upozornění i upozornění pro obdarované jsou totéž; liší se jen tím, kde se ukáže.

- Upozorňovat může pevný, pracovní i automatický seznam, i **Přidáno za posledních 30 dní**. Automatický seznam
  (např. **Místo a okolí** s **včetně míst pod ním**, [A11.2.7](#A11.2.7)) má symbol a poznámku seznamu, poznámky
  osob ne.
- Vypnutí nic nemaže: „Upozornění vypnuto – symbol, poznámky a volby zůstávají.“ Seznam bez osob se nikde neukáže
  a v Dárku se nenabídne.
- V přehledu seznamů stojí symbol před jménem a druh má slovo **upozorňuje** („pevný · upozorňuje · změněno …“).
- Každá změna upozornění (zapnutí, symbol, poznámky, **Kde upozorňovat**, **Pro obdarované**, **Upozornit…**) je
  jeden krok **Zpět**.
- **Hranice:** ve stromu jen ke čtení ([A11.1](#A11.1)) je v detailu místo přepínače souhrn **Upozorňuje** a
  poznámky jen jako text.
- **Ovládání:** **Seznamy** → detail seznamu → přepínač **Upozorňovat**; z nabídky
  osoby **Upozornit…** ([A11.11.2](#A11.11.2)).
- **Platí od:** aplikace 3.39.0

<!-- zdroj: dirigent:spec/189-znacky-seznamu K1.1–K1.12 (K1.11 podmínka „stát (dnes)“ a „Upozornit podle státu narození“ neimplementovány: prace/1217-app-189-u3 „odloženo §12“) · app:abc71ebc, da1e3412 src/types.ts PersonListAlert, src/person-list-alerts.ts alertLists, src/ui/person-lists-ui.ts (oddíl ua-sec, rowMeta kindWord) · src/person-lists-data.ts sanitizePersonList (personNotes u automatického pryč) · strings.ts lists.alert.title, offHint, kindWord, ro, autoInfo, empty, offToast, onToast, savedToast · app:docs/ZADANI_DEV_seznam-upozornit.md §1, §18 · CHANGELOG.cs.md 3.39.0 „Seznamy, které upozorňují na své osoby“ -->

<a id="A11.11.1"></a>
### A11.11.1 Symbol, poznámky a kde upozorňovat

Upozornění má symbol, poznámku seznamu, u pevného seznamu poznámku ke každé osobě, a volby, kde se ukáže.

- **Symbol:** **Připravené symboly** ⭐ Zajímavý příběh, 🎖 Voják, 📜 Doklad, 📷 Fotka, 🏠 Dům, ❓ K ověření,
  🕯 Vzpomínka; **Jiné emoji…** (jedno emoji); **Krátký text…** (1–3 písmena nebo číslice, např. „PL“); **Bez
  symbolu** (obecná značka aplikace). Připravený symbol předvyplní prázdné jméno seznamu svým názvem.
- Vlajku jako emoji aplikace nepřijme: „Vlajky se v některých systémech ukazují jako písmena – lépe krátký text,
  např. PL.“ a nabídne **Použít krátký text „PL“**.
- **Poznámka seznamu:** co upozornění o osobách říká, nejvýš 500 znaků. **Poznámka osoby:** jen u pevného seznamu,
  pod jménem osoby v detailu (**+ Přidat poznámku**), nejvýš 300 znaků. Delší text se uloží zkrácený a aplikace to
  řekne („Poznámka uložena na 500 znacích.“).
- **Kde upozorňovat** (při práci, v režimu úprav): **Kartička ve stromu** (výchozí zapnuto) a **Tabulka** (výchozí
  vypnuto).
- **Dárek:** **Pro obdarované (Dárek a režim prohlížení)**, výchozí vypnuto. Takový seznam je v Dárku předvybraný a
  režim prohlížení ukazuje jen tyto seznamy ([A11.11.5](#A11.11.5)); ostatní upozornění jsou pracovní. U seznamu pro
  obdarované je nad osobami „Pořadí = pořadí prohlídky v Dárku“.
- **Smazaná osoba** zmizí i s poznámkou („Odebrána i ze 2 seznamů s upozorněním.“); u **sloučených osob** se
  poznámky obou v témž seznamu spojí oddělovací čarou.
- **Ovládání:** detail seznamu, oddíl **Upozorňovat**: **Symbol**, **Poznámka seznamu**, **Kde upozorňovat**,
  **Dárek**; poznámka osoby: Enter uloží, Shift+Enter nový řádek, Esc zruší.
- **Platí od:** aplikace 3.39.0

<!-- zdroj: app:da1e3412 src/ui/person-lists-ui.ts (Symbol, Poznámka seznamu, Kde, Dárek, + Přidat poznámku), src/person-list-alerts.ts presetName, flagText · src/person-lists-data.ts ALERT_NOTE_MAX 500, ALERT_PERSON_NOTE_MAX 300, onPersonDeleted, onPersonsMerged (a + „—“ + b) · src/types.ts PersonListAlert.where výchozí {card: true, table: false}, gift false · strings.ts lists.alert.presets, prepared, otherEmoji, shortText, shortTextSub, none, noneSub, flag, useText, note, where, card, table, whereHint, giftKey, gift, giftHint, orderHint, addNote, noteKeys, noteClipped, deletedIn · ZADANI_DEV_seznam-upozornit.md §2–§4, §18 -->

<a id="A11.11.2"></a>
### A11.11.2 Upozornit… z nabídky osoby

**Upozornit…** v nabídce osoby přidá osobu do seznamu s upozorněním, s poznámkou k osobě, bez cesty přes Seznamy
osob.

- Okno **Upozornit na osobu** nabízí pevné seznamy se zapnutým upozorněním (symbol, jméno, počet osob a
  **pro obdarované** nebo **pracovní**, u seznamu, kde osoba už je, „už v seznamu“). Pod nimi **Poznámka k osobě
  (volitelná)**.
- **+ Nové upozornění…:** symbol, **Název seznamu** (předvyplněný podle symbolu), **Kde** (**Kartička ve stromu**,
  **Tabulka**, **Pro obdarované**) a poznámka osoby; **Vytvořit a upozornit** založí pevný seznam s upozorněním.
  Poznámku seznamu a další volby jde doplnit v okně Seznamy.
- Osoba, která v seznamu už je: pole s její dnešní poznámkou, **Uložit**, a **Odebrat z upozornění** (odebere osobu
  ze seznamu).
- Každá akce je jeden krok **Zpět** s oznámením („{osoba}: upozornění v seznamu {seznam}“).
- **Hranice:** v režimu prohlížení a ve stromu jen ke čtení **Upozornit…** v nabídce není.
- **Ovládání:** nabídka osoby (klik na kartičku; na telefonu spodní list) → **Upozornit…**
- **Platí od:** aplikace 3.39.0

<!-- zdroj: app:da1e3412 src/ui/person-list-add.ts personListAlertRow (listsReadOnly, isBrowse) · src/ui/person-list-alert-ui.ts (jen !listIsAuto && alert.on) · strings.ts lists.alert.menu, dlgTitle, pickMeta, inList, newAlert, listName, whereShort, newHint, personNote, highlight, createHighlight, save, remove, toast, removedToast · ZADANI_DEV_seznam-upozornit.md §5 · spec 189 K1.8 (V1) -->

<a id="A11.11.3"></a>
### A11.11.3 Značka na kartičce, bublina a panel

Osoba ze seznamu s upozorněním na kartičce má v levém horním rohu štítek se symboly svých seznamů.

- **Štítek:** nejvýš 2 symboly a „+k“ (úzká kartička 1 symbol). Pořadí: seznamy pro obdarované první, pak pracovní,
  uvnitř podle jména. Při oddálení zůstane jen tečka s prvním symbolem.
- **Bublina** po najetí (jen myš): **Upozornění**, za každý seznam symbol, název, poznámka seznamu na jeden řádek a
  poznámka osoby; nejvýš 3 seznamy, pak „a další k“; „Klik: podrobnosti“.
- **Panel** po kliknutí na štítek (na telefonu spodní list): záložka pro každý seznam, hlavička se symbolem a
  názvem, „1 z 3“ a **‹ ›** na předchozí a další osobu seznamu v jeho pořadí (strom se posune na osobu). Pod ní
  celá poznámka seznamu, jméno a roky osoby a její poznámka („Bez poznámky k osobě.“).
  - Při práci: **Upravit poznámku** na místě, **Zvýraznit ve stromu**, **Otevřít seznam**, **Odebrat ze seznamu**;
    u automatického seznamu poznámka osoby ani odebrání nejsou.
  - V režimu prohlížení: **Otevřít osobu**.
  - Esc zavře, ← → listuje osobami.
- **Sbalená větev:** záložka sbalených rodičů, sourozenců nebo dětí ukáže symbol (u více seznamů obecnou značku) a
  počet osob s upozorněním ve sbalené části; bublina záložky jmenuje první tři („S upozorněním: …“). Klik větev
  rozbalí a otevře panel na první z nich.
- Klik na kartičku mimo štítek vybírá osobu jako dosud. Tisk, obrázek a plakát značku nemají.
- **Ovládání:** detail seznamu → **Kde upozorňovat** → **Kartička ve stromu**
- **Platí od:** aplikace 3.39.0

<!-- zdroj: app:da1e3412 src/person-list-alerts.ts alertLists (gift první, pak localeCompare jména), alertPillHtml (2 symboly + „+k“, úzká 1), alertDotHtml, alertTipHtml (3 seznamy, more, click) · src/renderer.ts alertBranchHtml (seznam 1: symbol, víc: obecná značka; jména 3 + a další), klik ua-branch (rozbalí, openAlertPanel první) · src/ui/person-list-alert-ui.ts openAlertPanel · strings.ts lists.alert.head, more, click, pos, prev, next, noPersonNote, editNote, highlightTree, openList, removeFromList, openPerson, branch, branchLine · ZADANI_DEV_seznam-upozornit.md §6–§9 · dirigent:prace/1217-app-189-u3 (zjednodušení §9) -->

<a id="A11.11.4"></a>
### A11.11.4 Upozornění v Tabulce

U seznamu s volbou **Tabulka** ukáže Tabulka symboly za jménem osoby (nejvýš 2 a „+k“); najetí ukáže bublinu,
klik panel jako na kartičce ([A11.11.3](#A11.11.3)).

- Sloupec **Upozornění** (skupina osoby, ve výchozím stavu skrytý): symbol a název prvního seznamu s poznámkou osoby
  a „+k“. Řadí se podle počtu seznamů, pak podle názvu.
- Osoby jednoho seznamu ukáže rozsah Tabulky na seznam ([A6.7.19](A6-views.md#A6.7.19)).
- **Ovládání:** detail seznamu → **Kde upozorňovat** → **Tabulka**; sloupec **Upozornění** ve výběru sloupců
  Tabulky.
- **Platí od:** aplikace 3.39.0

<!-- zdroj: app:da1e3412 src/ui/table-view/table-columns.ts tableAlerts (where table; v prohlížení gift), alertCell (sortKey počet + název), sloupec alert (group person, width 340) · src/person-list-alerts.ts alertCellSymsHtml, alertColumnText · strings.ts table.col.alert „Upozornění“, lists.alert.column · dirigent:prace/1217-app-189-u3 (D7: sloupec není ve výchozím pohledu) · ZADANI_DEV_seznam-upozornit.md §10 -->

<a id="A11.11.5"></a>
### A11.11.5 Doporučujeme prohlédnout: režim prohlížení a Dárek

V režimu prohlížení ([A9.9](A9-using-the-app.md#A9.9)), v uloženém HTML a v aplikaci z Dárku se ukazují jen seznamy
**Pro obdarované**, jen ke čtení; pracovní seznamy nejsou vidět.

- **Doporučujeme** v liště (se symbolem prvního seznamu pro obdarované a počtem osob; na telefonu řádek
  **Doporučujeme prohlédnout (n)** v listu **Více**) otevře panel **Doporučujeme prohlédnout**: za každý seznam
  název, poznámka a osoby s roky a poznámkou; klik na osobu posune strom a otevře panel osoby.
- **Prohlédnout N osob ▶** spustí prohlídku: karta dole ukáže seznam, „2 z 7“, jméno, roky, poznámku osoby (u první
  osoby seznamu i poznámku seznamu) a u osoby ve více seznamech „také“ s dalšími symboly. Každý krok zaměří osobu
  a rozbalí její větev; **‹ Předchozí**, **Další ›**, **Konec prohlídky** (← → a Esc). Konec vrátí zaměření, kde
  bylo.
- **Pořadí:** seznamy pro obdarované podle jména, osoby v pořadí seznamu (ruční řazení, [A11.4](#A11.4)); osoba
  ve více seznamech jen jednou, u prvního.
- **V Dárku** stojí u osoby i její vztah k obdarovanému („praprastrýc Terezy“), spočítaný při vytvoření Dárku;
  ve vlastním stromu v režimu prohlížení vztah není. Úvodní list Dárku má oddíl se stejným názvem
  ([A7.9.4](A7-book-pages-and-export.md#A7.9.4)).
- **Hranice:** bez seznamu pro obdarované s osobami tlačítko není. V Dárku chráněná žijící osoba nemá značku,
  poznámku ani místo v prohlídce ([A7.9.3](A7-book-pages-and-export.md#A7.9.3)).
- **Ovládání:** detail seznamu → **Dárek** → **Pro obdarované (Dárek a režim prohlížení)**; v prohlížení
  **Doporučujeme**.
- **Platí od:** aplikace 3.39.0
- **Od aplikace 3.40.0:**
  - **pořadí:** v aplikaci z Dárku stojí seznamy v pořadí, které zvolil dárce ([A7.9.3](A7-book-pages-and-export.md#A7.9.3)),
    a panel to říká („…, v pořadí, jak je vybral dárce.“). Režim prohlížení drží pořadí seznamů v datech; v úpravách
    jsou seznamy dál podle názvu;
  - panel s více seznamy nabízí prohlídku každého seznamu zvlášť i **Prohlédnout vše · n ▶**; prohlídka si pamatuje,
    kde skončila ([A11.11.6](#A11.11.6));
  - soubor v režimu prohlížení začne úvodem s doporučenými seznamy ([A9.9.4](A9-using-the-app.md#A9.9.4)); ⭐
    **Doporučujeme** se po zavření úvodu na chvíli zvýrazní.
- **Aplikace novější než 3.41.0:** doporučené jsou i seznamy domů a materiálů **Pro obdarované** ([A11.13](#A11.13)),
  v úvodu i v panelu; počet u **Doporučujeme** je zahrnuje. Tlačítko je i bez seznamu osob. V uloženém HTML jsou dál
  jen seznamy osob.
  - **Promítnout** u každého seznamu spustí jeho průlet rovnou, s posledními volbami a bez dialogu
    ([A6.9](A6-views.md#A6.9)). Úvod nebo panel zůstane pod ním otevřený a po konci se vrátí fokus na tlačítko;
  - **Otevřít ›** u seznamu domů otevře okno **Domy** jen s domy seznamu, u seznamu materiálů okno **Materiály**;
  - prohlídku mají dál jen seznamy osob.

<!-- zdroj Promítnout: app:a870f20d, 963e9154 src/ui/person-list-alert-ui.ts recommended, recommendActs, recommendStartHtml, playRecommended, openRecommendedItems, src/ui/browse-start-ui.ts · strings.ts lists.alert.recommendPlay, recommendOpen · dirigent:spec/203 K3.1–K3.3 -->
<!-- zdroj: app:da1e3412 src/ui/person-list-alert-ui.ts (recommend: jen isBrowse, tourSteps: seznamy v pořadí alertLists, osoba jednou s notes všech, listNote u první), src/person-list-alerts.ts alertIndex mode browse (jen gift) · app:3b635a9e src/gift-alerts.ts (V3 relations při tvorbě), startAlertTour (konec vrátí obdarovaného), D3 vztah ne ve vlastním stromu · strings.ts lists.alert.recommend, recommendAria, recommendTitle, recommendRow, recommendLead, tourStart, tourEnd, tourPrev, tourNext, tourClose, tourAlso, tourPos · ZADANI_DEV_seznam-upozornit.md §11, §14 · dirigent:prace/1217-app-189-u4 (pořadí prohlídky = pořadí panelu: pro obdarované, pak podle názvu) -->

<!-- zdroj 3.40.0: app:dfa25986 src/person-list-alerts.ts (pořadí podle režimu: prohlížení pořadí dat, úpravy podle názvu), src/ui/person-list-alert-ui.ts (řádek seznamu s vlastní prohlídkou, tourAll) · strings.ts lists.alert.recommendLead, tourAll · app:06caefdd src/ui/rec-light.ts (⭐ po zavření úvodu) · CHANGELOG.cs.md 3.40.0 „Darování rodokmenu“ -->

<a id="A11.11.6"></a>
### A11.11.6 Prohlídka po seznamech a pokračování

Prohlídka doporučených osob ([A11.11.5](#A11.11.5)) jde po jednom seznamu nebo po všech a pamatuje si, kde skončila.

- **Rozsah:** panel **Doporučujeme prohlédnout** s více seznamy má u každého seznamu **Prohlédnout ▶** (prohlídka jen
  toho seznamu) a hlavní tlačítko **Prohlédnout vše · n ▶**; s jedním seznamem **Prohlédnout N osob ▶**. Karta
  prohlídky jmenuje svůj seznam tlačítkem s ▾ (**Seznam prohlídky**): volí **Všechny seznamy · n** nebo jeden seznam
  (menu, na telefonu list). Pod ním „1 z n“ a pruh s dílem za každý seznam zvoleného rozsahu. Když jsou mezi
  doporučenými i seznamy domů nebo materiálů (aplikace novější než 3.41.0), má hlavní tlačítko místo
  **Prohlédnout vše · n ▶** text **Prohlédnout N osob ▶**: prohlídka jde jen po osobách.
- **Karta:** jméno, roky, vztah (v Dárku), poznámka seznamu a osoby; poznámka delší než 4 řádky (na telefonu 2) je
  sbalená s **Celá poznámka** / **Kratší**. **Otevřít osobu** a **Vyprávění** (když ho osoba má) otevřou okno nad
  kartou; karta se schová a po zavření okna se vrátí na stejném kroku. **Zmenšit kartu** dá kartu do jednoho řádku
  (‹ › ⌃), **Zvětšit kartu** zpět. Poslední krok má jediné hlavní **Konec prohlídky**; v souboru v režimu prohlížení
  i **Co dalšího tu jde ›** zpět do úvodu ([A9.9.4](A9-using-the-app.md#A9.9.4)).
- **Klávesy a gesta:** ← → a PageUp PageDown (předchozí, další), Home End (první, poslední), Esc (zavírá vrstvy po
  jedné, pak prohlídku); ne nad okny, nabídkami a poli. Na telefonu přejetí prstem.
- **Pokračování:** kde prohlídka skončila, se pamatuje v tomto prohlížeči pro strom a rozsah (jeden seznam, nebo
  všechny). Panel pak nabídne „Minule až po N. osobu.“ s **Pokračovat od N ▶** a **Od začátku**; prohlídka spuštěná
  od začátku má na kartě **Pokračovat od N**. Nabízí se jen místo za první a před poslední osobou; konec u poslední
  osoby místo zapomene. Místo drží osoba; když v rozsahu už není, její pořadí; jinak se nic nenabídne.
- **Během prohlídky:** klik na osobu v panelu nebo na značku seznamu na kartě stromu posune prohlídku na tu osobu
  (osoba mimo rozsah přepne na všechny seznamy).
- **Odkaz do prohlídky:** adresa aplikace s `#tour=<seznam>` nebo `#tour=all` spustí prohlídku, jakmile je strom
  nakreslený, bez úvodu, a z adresy ji odebere; neznámý seznam otevře aplikaci jako bez něj. Takové odkazy má úvodní
  stránka Dárku ([A7.9.4](A7-book-pages-and-export.md#A7.9.4)).
- **Odkaz do průletu** (aplikace novější než 3.41.0): `#play=<seznam>` stejně spustí průlet doporučeného seznamu.
- **Telefon a tablet:** karta stojí nad spodní lištou, na telefonu nejvýš 40 % výšky s lištou v jednom řádku
  (**Konec** · ‹ · **Další ›**) a ⭐ s počtem v horní liště; na telefonu na šířku je karta panelem vpravo.
- **Ovládání:** v prohlížení ⭐ **Doporučujeme** → **Doporučujeme prohlédnout** → **Prohlédnout ▶**, **Prohlédnout
  vše · n ▶**, **Pokračovat od N ▶**, **Od začátku**; na kartě tlačítko seznamu s ▾.
- **Platí od:** aplikace 3.40.0

<!-- zdroj: app:dfa25986 src/ui/person-list-alert-ui.ts (řádek seznamu tourList, tourAll, tlačítko seznamu s ▾ menu / list na telefonu, tourScopeAll, pruh po seznamech), src/browse-start.ts tourHashScope (#tour=<seznam>|all, neznámý nic), person-list-alert-ui.ts (spuštění po nakreslení, adresa odebrána) · app:3fc1954f src/person-list-alerts.ts AlertTourPlace, parseAlertTourPlaces, alertTourPlaceIndex (osoba, jinak index, jinak nic), alertTourResumeIndex (po první a před poslední), src/ui/person-list-alert-ui.ts tourPlacesKey (localStorage na strom), tourResumeOf, karta (openPerson, story.readerTitle, tourNoteMore 4/2 řádky, tourMin/tourMax, poslední krok tourEnd, klávesy ← → PageUp PageDown Home End Esc, přejetí, inert pod oknem, telefon 40vh, na šířku panel vpravo) · app:06caefdd browseStart.whatNext na posledním kroku souboru · strings.ts lists.alert.tourStart, tourAll, tourList, tourScopeAll, tourScopeHead, tourResume, tourResumeLink, tourRestart, tourLast, tourNoteMore, tourNoteLess, tourMin, tourMax, tourEnd, tourEndShort, openPerson · CHANGELOG.cs.md 3.40.0 „Darování rodokmenu“ · dirigent:prace/1221-app-darek-pruvodce (ZADANI_DEV_prohlidka-seznamu.md) -->

<a id="A11.12"></a>
## A11.12 Seznam od agenta

Seznam jde zadat agentovi výzkumu slovy („Vojáci 1. světové války s doloženým pramenem“). Agent projde strom a do
pevného seznamu přidá osoby, na které zadání sedí, každou s důvodem a pramenem. Seznam pak jde dál upravovat ručně.

- Zadání zůstává u seznamu; seznam není automatický, ale jde kdykoli doplnit znovu (**Doplnit podle zadání**,
  [A11.12.3](#A11.12.3)).
- Osoby od agenta mají značku **AI** (de **KI**), dokud je člověk nepotvrdí ([A11.12.2](#A11.12.2)).
- Agent ve stromu nic jiného nemění; ručně odebrané osoby nevrací.
- Seznam zadává jen člověk, nikdy agent ([A11.12.4](#A11.12.4)).
- **Hranice:** potřebuje Strom Research 1.44.0 nebo novější s agentem (ne Archiv Stromu ani výzkum, který na agenta
  čeká), počítač s výzkumem a strom, který jde měnit. Se starším výzkumem se akce nenabízí. Když výzkum neběží, je
  nabídnutá šedě: „Seznam od agenta jde zadat, když výzkum běží.“
- **Ovládání:** **Seznamy** → **Nový seznam…** → **Zadání pro agenta**; ⋯ pevného seznamu → **Zadat
  agentovi…** (seznam se zadáním: **Upravit zadání…**); terminál `strom list`.
- **Platí od:** aplikace 3.39.0, výzkum 1.44.0

<!-- zdroj: dirigent:spec/190-seznamy-od-agenta K1.1, K1.2, W2, W3, W5, W6 (W4 popis seznamu a odhad délky zatím ne: rozhodnutí 17. 12., prace/1217-app-190-u4 „Navazuje“) · app:102d8393, ae228731, 93f96358, 814353ad src/ui/person-list-agent-ui.ts listAgentGateOf (agent, onComputer, LISTS_AGENT_FEATURE, deviceAllows, readOnly; offRun), listAgentMenuMode (ne automatický), src/ui/person-list-agent-detail.ts · strings.ts lists.agent.tile, tileSub, offRun, menuGive, menuEdit, reqHint, proposedSr · app:e702cb3b (odznak KI/AI podle jazyka) · research:f895fdf4, e8e4f34e (`strom list`, druh úkolu list) · CHANGELOG.cs.md 3.39.0, research CHANGELOG.cs.md 1.44.0 „Seznamy a odpovědi z aplikace Strom“ -->

<a id="A11.12.1"></a>
### A11.12.1 Zadání a úkol ve frontě výzkumu

Zadání se napíše v okně **Nový seznam…** na dlaždici **Zadání pro agenta** („agent vybere osoby podle popisu“).

- **Které osoby má seznam obsahovat:** zadání slovy, nejvýš 2 000 znaků (počítadlo od 1 600). **Vzory** vloží
  hotové zadání: **Vojáci 1. světové války**, **Narození v obci bez pramene**, **Emigranti do Ameriky**, **Ženy bez
  rodného příjmení**.
- Jméno seznamu se odvodí ze zadání, když se nenapíše. Na dlaždici jde rovnou zapnout **Upozorňovat** se symbolem
  a volbami ([A11.11](#A11.11)), takže seznam je hned připravený do Dárku.
- **Vytvořit seznam** zadá úkol: „Úkol zadán. Seznam „{jméno}“ vznikne, až ho agent zpracuje.“ Úkol jde ve frontě
  výzkumu první. Do té doby je seznam v přehledu okna Seznamy se stavem **čeká ve frontě** nebo **agent pracuje**:
  „Seznam vznikne, až ho agent zpracuje; přijde s další synchronizací stromu. Do té doby si ho pamatuje jen tato
  aplikace.“
- Ve **Frontě** výzkumu má úkol řádek „Seznam „{jméno}“: {zadání}“ s **Otevřít seznam ›**. Zahozený úkol: „Úkol
  zahozen – seznam „{jméno}“ nevznikne.“ (**Zpět** ho vrátí).
- Když agent seznam přinese: „Seznam „{jméno}“ od agenta: N osob, ke kontrole k“ s **Otevřít ›**. Seznam má
  v detailu pod jménem „Vytvořil agent · {datum}“.
- Tlačítko je šedé s důvodem: výzkum neběží, chybí zadání, zadání je delší než 2 000 znaků, seznam s tímto jménem
  už je, seznam je příliš velký, výzkum teď agenta nemá. Zaneprázdněný výzkum aplikace zkusí znovu („Výzkum je
  zaneprázdněný – další pokus za {s} s.“, **Nezkoušet znovu**).
- **Hranice:** úkol zadává jen počítač s výzkumem; na zařízení ([S5](S5-phone.md)) jde zadání jen upravit („Doplnit
  jde na počítači s výzkumem.“). Agent doplňuje jen pevný seznam.
- **Ovládání:** **Seznamy** → **Nový seznam…** → **Zadání pro agenta** → **Vytvořit seznam**; ⋯ seznamu →
  **Zadat agentovi…** / **Upravit zadání…** (**Jen uložit**, **Uložit a doplnit**); terminál `strom list task`.
- **Platí od:** aplikace 3.39.0, výzkum 1.44.0

<!-- zdroj: app:ae228731, cdfe4deb src/ui/person-list-agent-ui.ts (LIST_REQUEST_MAX 2000, LIST_REQUEST_COUNT_FROM 1600 briefCountText, listAgentWhy pořadí důvodů, listAgentErrorView, insertListTemplate, newListAgentDefaultName deriveListName, alertBlockHtml, pendingListsShown, listQueueRowText) · src/ui/person-list-agent-detail.ts computerOnly · strings.ts lists.agent.reqLabel, tplLabel, tpl, create, whyEmpty, whyTaken, whyOver, whyOff, whyLarge, whyAgent, errBusy, errBusyStop, toastSent, stQueued, stRunning, pendLead, toastArrived, open, queueRow, openList, toastDropped, saveOnly, saveAndFill, computerOnly, errAuto · lists.origin.agent · research: `strom help list task` („as a task first in the queue“) -->

<a id="A11.12.2"></a>
### A11.12.2 Návrhy agenta: Ke kontrole a Potvrdit

Osoby, které přidal agent, jsou návrhy: v detailu seznamu mají za jménem značku **AI**, pod jménem důvod (poznámka
osoby) s prameny stromu, o které se opírá, a **✓ Potvrdit**.

- **Ke kontrole n** ukáže jen nepotvrzené návrhy; **Potvrdit vše (n)** je potvrdí najednou (jeden krok **Zpět**).
- Úprava poznámky navržené osoby ji potvrdí.
- Detail ukazuje **Zadání** (dva řádky, **Celé zadání ›**) a „Zadáno {datum} · agent naposledy {datum}“.
- Agent nikoho nenašel: „Agent zatím nenašel žádnou osobu, na kterou zadání sedí.“
- **Hranice:** důvod je nejvýš 300 znaků i s názvy pramenů, nejvýš 5 pramenů. Mimo okno Seznamy se značka **AI**
  neukazuje. Dárek, **Poslat rodině** a výstupy, které chrání žijící, nesou seznam bez zadání a bez návrhů, jako
  hotový pevný seznam; záloha drží obojí.
- **Ovládání:** detail seznamu: **✓ Potvrdit**, **Ke kontrole n**, **Potvrdit vše (n)**; terminál `strom list show`.
- **Platí od:** aplikace 3.39.0, výzkum 1.44.0

<!-- zdroj: app:93f96358 src/ui/person-list-agent-detail.ts (§6: značka AI za jménem, ✓ Potvrdit, důvod = poznámka osoby s prameny, filtr Ke kontrole, Potvrdit vše; mimo Seznamy osob značka nikde) · src/data.ts:3121 potvrzení jedním krokem Zpět, :3263 úprava poznámky navržené osoby ji potvrdí · src/person-lists-data.ts withoutAgentWork (Dárek, sdílení, chráněné výstupy; záloha drží) · strings.ts lists.agent.reqKey, reqMeta, wholeReq, proposedTitle, confirm, filterReview, confirmAll, toastConfirmed, noneFound · research:prace/1217-vyzkum-190-u1 (poznámka ≤ 300 grafémů, prameny ≤ 5) · spec 190 W3, rozhodnutí 17. 12. N2 -->

<a id="A11.12.3"></a>
### A11.12.3 Doplnit podle zadání a Ručně odebráno

**Doplnit podle zadání** pustí agenta znovu nad uloženým zadáním: přidá jen nové osoby; osoby v seznamu i ručně
odebrané zůstanou, jak jsou.

- Osoba odebraná ručně ze seznamu se zadáním nebo s návrhy agenta se zapamatuje: oznámení „… Agent ji do seznamu
  znovu nepřidá.“ Detail má odkaz **Ručně odebráno: n ›** se seznamem těchto osob a **Vrátit do seznamu**;
  „Doplnit podle zadání ani podle pravidla je nevrátí.“
- Výsledek doplnění: „{seznam}: agent přidal N osob“, nebo „{seznam}: agent nenašel další osoby“.
- Otevřený úkol seznamu ukáže místo **Doplnit podle zadání** svůj stav. Zadání se znovu nezadá, dokud je úkol ve
  frontě („Zadání uloženo; úkol seznamu už je ve frontě.“).
- **Upravit zadání…**: nové zadání platí pro další doplňování.
- **Ovládání:** detail seznamu → **Zadání** → **Doplnit podle zadání**; ⋯ seznamu → **Upravit zadání…**;
  terminál `strom list task "{seznam}"`.
- **Platí od:** aplikace 3.39.0, výzkum 1.44.0

<!-- zdroj: app:814353ad, ae847bdd src/data.ts removePersonsFromList (toastRemovedAgent u seznamu s request nebo proposed) · src/ui/person-list-agent-detail.ts (otevřený úkol místo Doplnit) · strings.ts lists.agent.fill, fillHint, toastRemovedAgent, removedLink, removedTitle, removedLead, putBack, toastPutBack, toastAdded, toastNone, toastAgain, editLead · research: `strom help list task` („the same task while it is open, else a new one“), list.removed · spec 190 K1.2, W2 -->

<a id="A11.12.4"></a>
### A11.12.4 Seznamy v terminálu: strom list

Výzkum zná seznamy aplikace a agent s nimi pracuje příkazy `strom list`.

| Příkaz | Co dělá |
|---|---|
| `strom list ls` | seznamy: počet osob, zadání, řádky navržené agentem |
| `strom list show <seznam>` | kdo v seznamu je a proč (poznámka, návrh nebo člověk), kdo byl ručně odebrán, zadání |
| `strom list create <jméno>` | nový prázdný pevný seznam (`--request` zadání; jen člověk) |
| `strom list add <seznam> P…` | přidá osoby s důvodem (`--why`, nejvýš 300 znaků) a pramenem (`--source S…`) |
| `strom list remove <seznam> P…` | odebere osoby |
| `strom list note <seznam> P… "<text>"` | poznámka osoby v seznamu (`""` ji smaže) |
| `strom list task [<seznam>]` | zadání seznamu jako úkol první ve frontě (`--new <jméno> --request "<slova>"`) |

- **Hlídá kód:**
  - řádky agenta jsou návrhy, dokud je člověk nepotvrdí; agent musí dát důvod;
  - agent nepřepíše poznámku člověka, neodebere osobu, kterou přidal člověk, a osobu, kterou člověk odebral,
    znovu nepřidá;
  - automatický seznam agent jen čte;
  - `strom list task` a `strom list create --request` odmítne každému agentovi (v sezení i v jeho terminálu):
    zadání je slovo člověka. V Archivu Stromu se úkol seznamu nezadá;
  - jméno seznamu je ve výzkumu jedinečné (bez ohledu na velikost písmen a diakritiku), zadání nejvýš 2 000 znaků;
  - osoba v seznamu se zapíše jen, když ve stromu je, pramen jen existující (S…).
- Seznamy jdou mezi aplikací a výzkumem běžnou synchronizací ([A11.10](#A11.10)).
- **Ovládání:** terminál `strom list …`; podrobnosti `strom help list <příkaz>`.
- **Platí od:** výzkum 1.44.0

<!-- zdroj: research:f895fdf4, 5dd025bc, e8e4f34e src/commands (strom list ls|show|create|add|remove|note|task), `strom help list` a `strom help list <příkaz>` · dirigent:prace/1217-vyzkum-190-u1 Výsledek (model hrozby: list.by-person, list.removed, list.auto, list.session, list.agent, list.large; poznámka ≤ 300, název ≤ 120, zadání ≤ 2000, osoba jen existující P…, prameny S… ≤ 5) · prace/1217-vyzkum-190-u1-opravy (list task a create --request odmítne každého agenta, isAgent) · research:CHANGELOG.cs.md 1.44.0 -->

<a id="A11.13"></a>
## A11.13 Seznamy domů a materiálů

Vedle osob jde do seznamu dát i domy ([S10](S10-houses.md)) nebo soubory z okna **Materiály**
([A3.5.1](A3-evidence-in-the-app.md#A3.5.1)). Seznam má vždy jen jeden druh položek. Je **pevný**, nebo **automatický**:
automatický se udržuje sám podle pravidla. Odškrtávání ani zadání pro agenta nemá.

- **Vznik:** **Nový seznam…** v okně **Seznamy** má řádek **Druh**. Nebo **Do seznamu…** u domu či souboru: klik na
  seznam položku přidá, u jedné položky druhý klik ji odebere; u více položek se přidají ty, které v seznamu chybí.
- **Pravidlo** se skládá stejně jako vlastní pravidlo seznamu osob: skupiny **Platí všechny** / **Platí kterákoli**
  a „kromě“ ([A11.2.4](#A11.2.4)). Začít jde i hotovou volbou (**Domy rodu**, **Domy lidí ze seznamu**, **S obrázkem**;
  **Materiály rodu**, **Materiály lidí ze seznamu**). Podmínky:

  | Seznam | Podmínky |
  |---|---|
  | domy | lidé u domu (rodu, linie výzkumu, seznamu osob nebo jedna osoba; volitelně aspoň N osob a období) · **Někdo se do něj přiženil** · **Má údaj** (obrázek, poloha, příběh, historie z výzkumu, vlastní název; má, nebo nemá) · **Dům s historií** · **Počet** osob nebo generací · **Obec nebo okolí** · **Doložen v období** · **Konkrétní dům** · **Jiný seznam domů** · **Text v názvu** |
  | materiály | lidé u materiálu (rodu, linie výzkumu, seznamu osob nebo jedna osoba) · **Bez osoby** · **Patří k domu** (kterýkoli dům, jeden dům nebo seznam domů) · **Druh** · **Dávka** · **Datum v období** (celé rozpětí data leží v období; bez data nepatří) · **Přidáno za období** · **Konkrétní soubor** · **Jiný seznam materiálů** · **Text v názvu nebo popisu** (název, jméno souboru, složka, poznámky) |

- **Udržovat aktuální** udělá seznam automatický; vypnuté (výchozí) vybere položky jednou a **Doplnit podle pravidla**
  je později doplní. Položka, která pravidlu začne nebo přestane odpovídat, v automatickém seznamu sama přibude nebo
  zmizí. Skrytý soubor v něm není nikdy.
- **Ručně se automatický seznam neplní.** Jednu položku navíc přidá podmínka **Konkrétní dům** / **Konkrétní soubor**
  s „nebo“, vyřadí ji „kromě“. ⋯ → **Zmrazit** z něj udělá pevný se současným obsahem; **Udržovat podle pravidla** ho vrátí.
- **Odkaz na jiný seznam:** domy i materiály umějí odkázat na seznam osob, materiály i na seznam domů a osoby na
  seznam domů (**Žil(a) v domě**, [A11.2.5](#A11.2.5)). Pravidlo, které by vedlo do kruhu, nejde uložit, ani když kruh vede přes
  seznamy různých druhů.
- **Co ví výzkum:** příběh a historii domu a materiály výzkumu zná jen výzkum. Polohu, obrázek a název domu bere
  pravidlo ze stromu i z výzkumu. Dokud aplikace potřebný údaj z výzkumu nenačte nebo výzkum není připojený, ukazuje
  seznam poslední uložený obsah, místo počtu může být „–“ a zmrazit nejde. Ve stromu bez výzkumu platí poloha, obrázek
  a název ze stromu.
- **Obec nebo okolí** s okolím v km měří od bodu, na kterém dům kreslí mapa: bod od člověka, jinak z výzkumu, a teprve
  bez bodu obec. Dům s bodem mimo okruh do seznamu nepatří, i když je jeho obec v okruhu.
- **Uložit filtr jako seznam…** v oknech **Materiály** a **Domy** udělá z nastaveného filtru pravidlo; **Udržovat
  aktuální** je tu předem zapnuté. Jde to jen u filtru, který pravidlo vyjádří přesně: jinak je volba nedostupná a řekne,
  která část filtru vadí (v okně **Domy** např. hledání nebo domy předků).
- **Řazení:** domy **Ručně**, **Podle obce a čísla**, **Abecedně**; materiály **Ručně**, **Podle data**, **Abecedně**.
  První ruční přesun přepne řazení na ruční.
- **Poznámka** k položce má nejvýš 300 znaků.
- **Seznam domů může upozorňovat:** domy ze seznamu dostanou symbol a poznámku na stránce domu, v okně **Domy** a v
  Tabulce. Klik na symbol otevře poznámku a ‹ › přejde na další dům seznamu.
- **Seznam materiálů** značku u souborů nikde nedává; jeho symbol a poznámka jsou jen pro Dárek a režim prohlížení.
- **Pro obdarované (Dárek a režim prohlížení)** v oddílu **Upozorňovat** má seznam domů i materiálů, výchozí vypnuto.
  Takový seznam je v Dárku předvybraný ([A7.9.3](A7-book-pages-and-export.md#A7.9.3)) a mezi doporučenými jde otevřít
  i promítnout ([A11.11.5](#A11.11.5)).
- **Položka, která ve stromu už není,** v seznamu zůstane se slovy „Ve stromu už není“ a **Odebrat**. Odebraný soubor
  se nikdy nenahradí jiným souborem téhož jména.
- **Smazání seznamu** domy ani soubory nemaže.
- **Hranice:**
  - nejvýš 1500 položek a 256 KiB na pevný seznam; automatický, který dává víc, zmrazit nejde;
  - seznamy nese plná záloha JSON a plný GEDCOM; uložená stránka HTML nikdy. Dárek nese jen vybrané seznamy s
    upozorněním, jako pevné a jen s tím, co v něm je ([A7.9.3](A7-book-pages-and-export.md#A7.9.3)). Seznam osob,
    jehož pravidlo vede na seznam domů, jde do HTML a do Dárku jako pevný, s osobami, které má v té chvíli;
  - strom s takovým seznamem (verze dat 34) otevře starší aplikace jen ke čtení;
  - výzkum seznamy uchová a vrátí beze změny ([S2.2.4](S2-edits-from-the-app.md#S2.2.4)). `strom list ls` a `strom
    list show` je ukážou, automatický s obsahem z posledního odeslání z aplikace; osobu ani úkol k nim výzkum nepřidá.
    Upravují se jen v aplikaci.
- **Promítat** v detailu seznamu osob, domů i materiálů (na telefonu v ⋯) otevře průlet v pořadí seznamu
  ([A6.9](A6-views.md#A6.9)).
- **Ovládání:** **Akce → Seznamy…**. **Do seznamu…**: ⋯ domu v okně **Domy**, dlaždice galerie a ⋯ stránky domu,
  **Tabulka › Domy** (i víc vybraných); v okně **Materiály** lišta výběru, ⋯ souboru a prohlížeč. Seznam materiálů:
  **Otevřít v Materiálech** nebo filtr **Seznam**. **Uložit filtr jako seznam…**: okno **Materiály** → **Seznam ▾**
  (na telefonu **Filtry** → **Seznam**), okno **Domy** → **⋯**.
- **Platí od:** aplikace novější než 3.41.0; uložení ve výzkumu novějším než 1.46.0

<!-- zdroj: app:f4c77953 src/ui/person-list-alert-detail.ts itemAlertSectionHtml (giftHint) · app:3a47985b src/item-list-rules.ts askedOfResearch, NO_HOUSE_RESEARCH, hiddenOut (hNear: bod mapy, jinak obec), src/map-houses.ts mapHouseLocation · strings.ts lists.rules.unknownHint · dirigent:spec/203, spec/202 -->
<!-- zdroj: app:eb3a44b6 src/item-list-rules.ts, src/item-list-rules-media.ts, src/item-list-filter-rule.ts, src/lists-out.ts withListsPinned · strings.ts lists.items, lists.rules.h, lists.rules.m · research:f9a18dee src/core/apprecords.ts autoOf · dirigent:spec/202 -->
<!-- zdroj: app:1b6a738a, 1dac9cec, 68ed44bf, 7f5ab520, e70b5542, 3f6bd287, 34b9a3ca, 357a91da src/item-lists.ts (ITEM_SORTS, MAX_LIST_ITEMS 1500, MAX_LIST_BYTES 256 KiB), src/list-kinds.ts, src/version.ts v34 · strings.ts lists.items · research:9fb92de1 (lists.kinds) · dirigent:spec/191 -->
