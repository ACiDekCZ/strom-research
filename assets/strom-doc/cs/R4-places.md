<a id="R4"></a>
# R4 Místa

Jak výzkum ztotožňuje místa z údajů, kdy místo dostane polohu na mapě a co o místě rozhoduje člověk. Popisuje
výzkum 1.25.2 a aplikaci Strom 3.21.2. Změny z novější verze mají u sebe její číslo.

<a id="R4.1"></a>
## R4.1 Místo dostane polohu, jen když je jisté

Výzkum určuje, která obec daného jména to je, z kontextu záznamů: fara, okres, roky. Špatné místo je horší než žádné.
Proto má ztotožnění tři stupně a souřadnice dostane jen jisté místo.

- **Jisté:** fara, okres a roky záznamů souhlasí s jedinou obcí. Místo dostane souřadnice, názvy a příslušnost.
- **Pravděpodobné:** výzkum navrhne 1 až 3 kandidáty a rozhodne člověk v Čeká na vyřízení (viz [R4.5](#R4.5)).
- **Nelze určit:** místo zůstane mimo mapu. Výzkum zapíše, proč to nejde a co by rozhodlo.
- **Hranice:** nejvýš 3 kandidáti. Důvod a „co by rozhodlo“ mají každý nejvýš 300 znaků. Výzkum hledá od levného
  k dražšímu: nejdřív strom a jeho prameny, potom pravidla zápisu, web až nakonec. K vyhledávání jdou jen názvy míst,
  far a okresů, nikdy jména osob ani data jejich života.
- **Ovládání:** aplikace: stav místa **Zatím nehledáno**, **Ve frontě výzkumu**, **Výzkum hledá…**, **K potvrzení**,
  **Výzkum neurčil**, **Podezřelá poloha**; zdroj polohy **Určil výzkum**; v detailu **Proč tady**, **Co by
  rozhodlo**, **Zdroj** · terminál: `strom place identify`, `strom place propose`, `strom place unlocated` (příkazy
  agenta)
- **Platí od:** výzkum 1.25.0, aplikace 3.21.0
- **Od aplikace 3.37.0:** stavy se jmenují **Zatím nehledáno** (dřív **Zatím není na mapě**), **Výzkum hledá…**
  (**Hledá se…**), **Výzkum neurčil** (**Neurčeno**), **Podezřelá poloha** (**Ověřit**) a **Potvrdil výzkum**
  (**Ověřeno výzkumem**). Okno **Místa** je řadí podle toho, kdo je na řadě ([A6.5.10](A6-views.md#A6.5.10)).

<!-- zdroj: research:src/commands/placeid.ts:80 identify, :124 unlocated (why/needs ≤300), :144 propose (candidate 1–3) · research:src/brief/places.ts (tři stupně, web až nakonec) · research:assets/lang/cs.json ui.link.places.private · app:src/strings.ts cs places (v3.21.2 :9897) -->

<a id="R4.1.1"></a>
### R4.1.1 Stejné jméno, jiné místo

Obcí stejného jména bývá víc. Rozliší je fara a okres ze záznamů, ne jméno samo. Smyšlený příklad: rodina Horákových
žila „v Lhotě“; z matriky je známa fara, a ta ukáže, která Lhota to je.

- **Hranice:** záznam jiného místa blíž než 1,5 km výzkum nesmí přehlédnout. Buď jde o jedno místo a záznamy spojí,
  nebo výslovně řekne, že jde o jiné místo (část obce, soused). Spojit jde jen záznamy do 1,5 km a poloha zadaná
  člověkem má přednost. Záznamy dál od sebe výzkum nespojí a zeptá se člověka. Jméno, které nesou dva záznamy,
  se musí zadat identifikátorem místa (L0012).
- **Ovládání:** terminál: `strom place identify --separate <L…>`, `strom place merge <L…> --into <L…>`
- **Platí od:** výzkum 1.25.2

<!-- zdroj: research:src/core/placeid.ts NEAR_KM=1.5 (:575), mergePlaces, errors place.near / place.far · research:src/commands/placeid.ts:80 --separate, :203 merge · CHANGELOG.cs.md 1.25.2 -->

<a id="R4.1.2"></a>
### R4.1.2 Nedohledané místo se vrátí samo

Místo, které nešlo určit, výzkum zařadí znovu, když o něm strom ví víc: přibude údaj s citací, příslušnost nebo
nadřazené místo. Člověk o to žádat nemusí.

- **Hranice:** takové místo neběží přednostně, protože ho nezařadil člověk (viz [R4.4](#R4.4)).
- **Platí od:** výzkum 1.25.0

<!-- zdroj: research:src/core/placeid.ts contextOf, requeue of unlocated (K2.3) · placesFirst counts only entries queued by the person · CHANGELOG.cs.md 1.25.0 -->

<a id="R4.2"></a>
## R4.2 Názvy a příslušnost místa

První název místa je dnešní úřední název v jazyce země, kde místo dnes leží. Staré názvy, názvy v jiných jazycích
a jiné zápisy z pramenů jsou u místa vedle něj, s jazykem a roky. Příslušnost říká, kam místo patřilo: fara, obec,
okres a další, vždy s roky od–do.

- **Hranice:** jiný název má jazyk a roky; jeden rok znamená, že název je v tom roce doložen. Druhy příslušnosti:
  fara, civilní správa, diecéze, panství, okres, kraj, stát, jiné. Odebrat jde jen název, který není první a který
  už žádný údaj nepíše. Chybnou příslušnost výzkum odebere jen s důvodem.
- **Ovládání:** aplikace: v detailu místa **Dnes**, **Dřív**, **Jiné jméno**, **Jiný zápis**; štítky **hlavní tvar**,
  **jiný zápis**, **starý název**, **jiné jméno** · terminál: `strom place identify|verify --name --alt
  <název@jazyk:od-do> --form --jurisdiction <druh:název:od-do>`, `strom place names <L…> --drop <název> --why`
- **Platí od:** výzkum 1.25.0; dnešní název jako první a `strom place names` od výzkumu 1.25.2

<!-- zdroj: research:src/core/placeid.ts todayName, parseJurisdiction, dropPlaceNames · research:src/core/places.ts JURISDICTIONS = parish, civil, diocese, manor, district, county, state, other · research:src/commands/placeid.ts:167 verify, :258 names · research:src/brief/places.ts (today's name rule) · app:src/strings.ts cs places tags/detail -->

<a id="R4.2.1"></a>
### R4.2.1 Jak údaje zapisují místo

V údaji je místem obec. Ulice a číslo domu patří do zvláštního pole domu. Když údaje zapisují místo jinak, výzkum
změnu jen navrhne a člověk ji potvrdí otázkou **Návrh zápisu**.

- **Hranice:** už zapsaný dům se nepřepisuje. Přepis pramene se nemění v žádném případě.
- **Ovládání:** aplikace: Čeká na vyřízení, **Návrh zápisu**, **Ano** / **Ne** · terminál: **Zapsat údaje takto** /
  **Nechat údaje, jak jsou**; `strom place rewrite --propose`, `--house`
- **Platí od:** výzkum 1.25.0

<!-- zdroj: research:src/commands/placeid.ts:225 rewrite · app:src/strings.ts formExplain · research:src/cli/menu-waiting.ts:523–560 (v1.25.2) -->

<a id="R4.3"></a>
## R4.3 Polohu zadanou člověkem výzkum nemění

Poloha, kterou člověk umístil ručně, patří člověku. Výzkum ji nepřesune, nesmaže ani neoznačí jako nedohledanou.
Když záznamy říkají něco jiného, zeptá se v Čeká na vyřízení otázkou **Rozpor polohy**.

- **Hranice:** ruční poloha je každá poloha bez záznamu o tom, kdo ji určil, a každá poloha z aplikace. Výzkum u ní
  smí jen potvrdit, že záznamy souhlasí, nebo zapsat, že to nejde rozhodnout. Přitom zapíše názvy a příslušnost,
  souřadnice nechá. Odpověď **Ponechat** platí, dokud se poloha nezmění; na stejný rozpor se výzkum znovu neptá.
  Hromadné vyřízení ruční polohy nepřijme za člověka (viz [R4.5](#R4.5)).
- **Ovládání:** aplikace: původ **Umístěno ručně**, **Umístit ručně v mapě**; text „Ruční polohu výzkum nemění,
  jen se zeptá v Čeká, když najde rozpor.“ · terminál: původ „zadáno ručně“; `strom place verify --ok|--undecided`,
  `strom place propose --conflict` (příkazy agenta)
- **Platí od:** výzkum 1.25.0, aplikace 3.21.0
- **Od aplikace 3.37.0:** aplikace u polohy rozlišuje zdroj (**Umístěno ručně**, **Vybráno z mapy**, **Mapa
  (OpenStreetMap)** a další, [A6.5.9](A6-views.md#A6.5.9)) a pamatuje si, co mapa nenašla
  ([A6.5.11](A6-views.md#A6.5.11)). Výzkum dostane dál jen souřadnice: zdroj polohy ani **Mapa nenašla** do něj
  nejdou, a proto pro něj zůstává ruční každá poloha z aplikace, i ta, kterou vybrala mapa sama.

<!-- zdroj 3.37.0: app:da29d24a e2e/places-zero-send.spec.ts (zdroj a placesMissed nejsou změna pro výzkum) · src/research-changes.ts:533 (místa jen souřadnice) · src/data.ts markPlacesMissed (mimo otisk) -->
<!-- zdroj: research:src/core/placeid.ts personsHand (:714), proposePlace kept → place.kept · research:src/commands/sources.ts place edit ~:976 (agent refused on personsHand) · research:src/core/sync.ts:3401 byPerson · research:assets/lang/cs.json ui.wait.place.by.person · app:src/strings.ts whoHand, pvHand -->

<a id="R4.4"></a>
## R4.4 Fronta míst

Místa ke ztotožnění zařazuje člověk. Zařazení samo nic nezapíše a agent při něm nepracuje. Výzkum frontu zpracuje v sezeních po oblastech, kde
oblast je archiv většiny pramenů místa.

- **Hranice:** nejvýš 15 míst na sezení, malé oblasti jdou spolu. Napřed jdou místa, u kterých aplikace hlásí
  **Podezřelá poloha** (do aplikace 3.37.0 **Ověřit**),
  potom podle času zařazení. Jedno zařazení má nejvýš 5000 míst. Místo už na mapě se zařazuje jen k prověření.
  Místo, na kterém právě běží sezení, nejde zařadit ani vyřadit. Odhad trvání se ukáže hned, odhad ceny až po 3 změřených
  sezeních. Úkol míst zařazených člověkem je krátká práce, která jde napřed (klíč 5 v
  [R2.2](R2-lines-and-queue.md#R2.2)). Úkol nepatří k žádné linii, proto nikdy není práce mimo linie.
- **Ovládání:** aplikace: **Dohledat ve výzkumu**, **Prověřit ve výzkumu**, **Zrušit zařazení**, **Spustit teď**,
  **Dohledat všechna mimo mapu (n)**, **Prověřit všechny polohy (n)** · terminál: úkol „Ztotožnit místa údajů
  ve frontě (n)“; `strom place queue [--all] [--check]`, `strom place unqueue [--all]`
- **Platí od:** výzkum 1.25.0, aplikace 3.21.0; sezení po oblastech od výzkumu 1.25.2
- **Od aplikace 3.37.0:**
  - **Prověřit všechna přiřazení (n)** se jmenuje **Prověřit všechny polohy (n)** („Výzkum prověří polohy na mapě,
    napřed podezřelé. Nejdřív náhled.“). Prověření vynechá polohy od člověka: **Umístěno ručně**, **Vybráno
    z mapy** a **Rozhodnuto ve výzkumu** (dřív jen ruční);
  - **Dohledat ve výzkumu** a **Dohledat všechna mimo mapu** berou i místa **Mapa nenašla**
    ([A6.5.11](A6-views.md#A6.5.11));
  - **Dohledat ve výzkumu** a **Prověřit ve výzkumu** mají odznak AI (práce agenta přes most), **Zrušit zařazení**
    ne. Na telefonu tyto kroky nejsou, jen odpovědi v Čeká.

<!-- zdroj: research:src/core/placeid.ts BATCH_MAX=15 (:31), REQUEST_MAX=5000, BATCH_MINUTES, MEASURED_MIN=3, PLACE_FLAGS, queueOrder (:225), raisePlacesTask (priority 5, level enrich), placesFirst · research:src/core/queue.ts rankTasks first (v1.25.2 :142–280) · research:src/commands/placeid.ts:283 queue, :320 unqueue · app:src/place-check.ts PLACE_FAR_KM=60 -->
<!-- zdroj 3.37.0: app:0f9f5c38, 1f5c4013 (ověřeno na 9acab771) src/research-link.ts (places-queue a places-check bridgeAgent, places-unqueue none, device zakázáno) · src/place-identity.ts bulk check bez hand/pick/decided, bulkLookPreview missed jako none · strings.ts places.research.checkAll, lookAll, menuCheckSub -->

<a id="R4.4.1"></a>
### R4.4.1 Kdy aplikace hlásí Podezřelou polohu

Aplikace sama, bez výzkumu, označí polohu, která do stromu nesedí. Nic na ní nemění.

- **Hranice:** místo leží dál než 60 km od všech ostatních míst rodiny v rozmezí ±20 let; záznam výzkumu jmenuje jinou
  faru nebo okres; nalezený popis je ulice nebo část obce; hledání našlo víc obcí toho jména. Poloha s odpovědí
  **Ponechat** a poloha potvrzená výzkumem se nehlásí, dokud se nepohnou.
- **Ovládání:** aplikace: stav **Podezřelá poloha**, na mapě bod s **!**, v detailu osoby **! Podezřelé**;
  **Ponechat**, **Změnit polohu**, **Prověřit ve výzkumu** ([A6.5.9](A6-views.md#A6.5.9),
  [A6.5.12](A6-views.md#A6.5.12)).
- **Platí od:** aplikace 3.21.0; hranice 60 km od aplikace 3.21.1
- **Od aplikace 3.37.0:** stav se jmenuje **Podezřelá poloha** (dřív **Ověřit**), na mapě „Podezřelá poloha: …“
  s důvodem. Ulici nebo část obce a víc obcí toho jména aplikace nehlásí ani u polohy **Vybráno z mapy** (dřív jen
  u ruční polohy).

<!-- zdroj: app:src/place-check.ts:1–31 PLACE_FAR_KM=60, PLACE_YEARS=20 · app CHANGELOG.cs.md 3.21.1 · 3.37.0: app:43f85293, d18e3f8d src/place-check.ts:300–304 (label a multi ne u hand ani pick) · strings.ts places.state.check, onMap.checkMark, dialog.dCheck -->

<a id="R4.5"></a>
## R4.5 Otázky k místům v Čeká na vyřízení

Na otázky k místům odpovídá jen člověk, v aplikaci nebo v terminálu. Agent na ně neodpovídá. Otázky jsou tří druhů:
**Kde je** (kandidáti), **Rozpor polohy** (poloha na mapě proti záznamům) a **Návrh zápisu** (jak údaje zapisují místo).

| Odpověď (aplikace) | Terminál | Co se stane |
|---|---|---|
| **Je to A** (B, C) | jméno kandidáta | Místo dostane polohu kandidáta jako ruční polohu. |
| **Žádný z nich** | **Žádné z nich** | Místo zůstane mimo mapu. |
| **Nevím** | **Nelze říct** | Místo zůstane mimo mapu. |
| **Ponechat** | **Ponechat polohu na mapě** | Poloha zůstane a na stejný rozpor se výzkum znovu neptá. |
| **Ano** / **Ne** | **Zapsat údaje takto** / **Nechat údaje, jak jsou** | Údaje se přepíšou, nebo zůstanou. |

- **Hranice:** **Žádný z nich** a **Nevím** výzkum přijme jen u otázky **Kde je**. Odpověď se nezapíše, když se
  otázka mezitím změnila; aplikace pak Čeká obnoví. **Přijmout všechny navržené (n)** vezme u otázky **Kde je**
  kandidáta A, u rozporu polohy polohu ponechá. **Ponechat všechny (n)** ponechá polohu u rozporů. Hromadné
  přijetí vynechá ruční polohy; ty jdou jednotlivě nebo **Ponechat všechny**. Jeden krok **Zpět** vrátí celé hromadné vyřízení. Pořadí otázek mezi ostatními
  věcmi v Čeká popisuje [R6](R6-awaiting-action.md).
- **Ovládání:** aplikace: okno **Čeká na vyřízení · Místa**, skupina **Místa**, **Odpovědět**, **Po oblastech:** ·
  terminál: **Co čeká → Místa ke ztotožnění**; `strom place answer <L…> --take c1|c2|c3|keep|unknown|none|yes|no|first`
  s `--dry` a `--expect`
- **Platí od:** výzkum 1.25.0, aplikace 3.21.0
- **Od výzkumu 1.26.0:** malá mapa u otázky ukazuje jen body otázky a vzdálenost od návrhu (aplikace 3.22.0).
- **Od výzkumu 1.26.0:**
  - terminál říká slovy aplikace **Nevím** a **Žádný z nich**;
  - **Nevím** jde i u **Rozporu polohy** (poloha zůstane, otázka zmizí, výzkum se může zeptat znovu) a u **Návrhu
    zápisu** (údaje zůstanou, jak jsou). Aplikace 3.22.0 ho tam nabídne jen s výzkumem 1.26.0. **Žádný z nich**
    zůstává jen u otázky **Kde je**;
  - **Přijmout všechny navržené (n)** (`--take first`) vezme kandidáta A i u rozporu polohy. Ručně zadanou polohu
    nepřepíše nikdy: takový rozpor vynechá.
- **Od aplikace 3.37.0:**
  - u otázky **Kde je** stojí „Výzkum navrhuje kandidáty, rozhoduje člověk.“ a kandidáti mají odznak **◆ Návrh
    výzkumu**;
  - u **Rozporu polohy** je současná poloha se značkou zdroje ([A6.5.9](A6-views.md#A6.5.9)). U polohy od člověka
    navíc „Ruční polohu výzkum nezmění, rozhoduje člověk.“;
  - **Přijmout všechny navržené (n)** vynechá v aplikaci všechny polohy od člověka: **Umístěno ručně**, **Vybráno
    z mapy** i **Rozhodnuto ve výzkumu** („Polohy umístěné nebo vybrané člověkem (n) se nemění: ty jdou jen
    jednotlivě nebo Ponechat všechny.“).

- **Od aplikace 3.40.0 (výzkum 1.45.0):**
  - otázka k místu říká, koho a kterých let se její údaje týkají: „Týká se 4 osob · 1890–1935“, u jedné osoby „Týká
    se osoby“ s jejím jménem jako odkazem. Výzkum posílá osoby a roky zvlášť; řádek se starším výzkumem není;
  - balení historie výzkumu ustoupí zápisu, takže odpověď na ně nečeká minuty;
  - když je výzkum přesto zaneprázdněný a řekne čím, tlačítko odpočítává („Znovu za 4 s“), pod kandidátem stojí
    „Výzkum má rozdělanou práci: jiná odpověď. Odpověď se pošle znovu sama.“ a tatáž odpověď odejde znovu sama, jak
    výzkum dovolí, nejvýš do 2 min. Bez údaje, co výzkum drží (starší výzkum), aplikace odpověď odmítne jako dřív.

<!-- zdroj 3.40.0: app:cf4aa826 (placeAboutOne, placeAboutMany z persons/years/person), 5633def2, b3c13976 (holding → busyWaitLine, busyRetrying, znovu sama nejvýš 2 min; bez holding jako dřív), 4f6643f5 · research:f29cb7ae waiting.place.persons (on prázdné, persons, person, years), a1e478d0, 6e0491b3 (zámek kompaktace ustoupí zápisu, 503 s holding, busy.holding) · CHANGELOG.cs.md 3.40.0 „Práce s výzkumem“, výzkum 1.45.0 „Odpovědi bez čekání“ -->
<!-- zdroj: research:src/commands/placeid.ts:345 answer (person only) · research:src/core/placeid.ts PLACE_TAKES, answerOne ~:1195 · research:src/core/waiting.ts:395–420 (v1.25.2) wait.group.places · research:src/cli/menu-waiting.ts:523–560 · app:src/waiting-places.ts placeQuestionChoices :40, bulkAcceptable :140, bulkKeepable, placeAreas · app:src/strings.ts waiting.* · app CHANGELOG.cs.md 3.22.0 · 1.26.0: research:src/core/placeid.ts answerOne (first: locating.by person vynechá; unknown u conflict a form), cs.json ui.wait.place.unknown/none (commit fe59fb40) · app:src/waiting-places.ts PLACES_UNKNOWN_ALL_SINCE, ui/waiting-places-ui.ts:645 take first -->
<!-- zdroj 3.37.0: app:9bf77959 (ověřeno na 9acab771) src/waiting-places.ts conflictOrigin (geoOrigin, originOfBy), isHandConflict (isPersonOrigin), bulkAcceptable · src/ui/waiting-places-ui.ts (who, candBadge, handNote, odznak zdroje) · strings.ts waiting.who, candBadge, handNote, places.research.pvHand -->

<a id="R4.5.1"></a>
### R4.5.1 Vrácení kroku

Každý krok u míst jde vrátit: odpověď, odebraný název, úklid fronty i jednorázovou opravu záznamů míst. Vrácení je
věc člověka.

- **Hranice:** posledních 20 kroků, každý zvlášť podle svého identifikátoru. Krok nejde vrátit, když se místo od té
  doby změnilo.
- **Ovládání:** aplikace: **Zpět** · terminál: `strom place undo <krok>`
- **Platí od:** výzkum 1.25.2 (ve výzkumu 1.25.0 jen poslední krok)

<!-- zdroj: research:src/core/placeid.ts UNDO_KEPT=20 (:102), undoPlaces · research:src/commands/placeid.ts:399 undo (person only) · CHANGELOG.cs.md 1.25.0 / 1.25.2 -->

<a id="R4.6"></a>
## R4.6 Místa z jiných výzkumů na tomto počítači

Výzkum nepřebírá souřadnice ani údaje z jiných stromů. Převezme jen přiřazení místa k regionu dějin a záznamy
jiných výzkumů ukáže agentovi jako návrh.

- **Hranice:** výzkum 1.24.0 převezme přiřazení k regionu dějin, jen když ho mají všechny výzkumy stejně. Stejné místo
  je to, které leží do 2 km, má stejnou faru, nebo stejný okres či kraj; dál než 5 km je to jiné místo. Z rodiny se
  nic nepřesouvá. Výzkum 1.25.0 ukáže při ztotožnění faru, okres a souřadnice místa z jiného výzkumu. Agent je
  použije jen tam, kde souhlasí fara nebo okres.
- **Ovládání:** terminál: `strom history adopt --dry-run` (jen se zapnutými dějinami)
- **Platí od:** výzkum 1.24.0 (regiony), výzkum 1.25.0 (návrh při ztotožnění)

<!-- zdroj: research:src/core/placeadopt.ts SAME_KM=2, OTHER_KM=5 · research:src/brief/places.ts othersRecords · research:src/core/placeid.ts PLACE_BY (adopted never written) · CHANGELOG.cs.md 1.24.0 (l.114), 1.25.0 (l.77) -->

<a id="R4.7"></a>
## R4.7 Dějiny míst

Dějiny míst jsou doložené události v místech, kde rodina žila. Hledají se jen tehdy, když je člověk zapne.
Výzkum k tomu přiřadí místa k regionům dějin.

- **Hranice:** úkol dějin přijde na řadu jen občas: zhruba každé 5. sezení (výchozí), řídce zhruba každé 10., nebo jen
  když jiná práce nezbývá (klíč 3 v [R2.2](R2-lines-and-queue.md#R2.2)).
  Přiřazení míst k regionům a místo, o které člověk požádal, jdou před
  výzkumem. Dějiny místa zahrnují místo a okolí zhruba do 10 km. Úkol dějin agent bere jen při `strom run` nebo
  `strom task next --history`, v rozhovoru sám ne. Místo, které nejde přiřadit, se označí jako nedohledané.
- **Ovládání:** aplikace: **Dějiny míst**, **Najít dějiny místa a okolí…**, **Přiřadit region**, stavy **Dějiny místa:
  čeká**, **Dějiny místa: hledá se**, **Výzkum místo nedohledal** · terminál: **Nastavení → Samostatná práce agenta →
  Dějiny**; `strom config set experiments.history on`, `strom history place <L…>`,
  `strom history map "<místo>" --region <id>[:<od>-<do>]` (jednou za každý region, ke kterému místo patřilo) nebo
  `--unlocated --why "…"`, `strom history list --event <id>` (jedna událost dějin)
- **Platí od:** výzkum 1.22.0; `history list --event` 1.33.0
- **Od výzkumu 1.42.0:** dějiny jdou plánovat jako úkoly fronty ([R4.7.1](#R4.7.1), [R4.7.2](#R4.7.2)), výzkum
  může hledat jen naplánované ([R4.7.3](#R4.7.3)) a víc událostí jde smazat, obnovit nebo skrýt najednou
  ([R4.7.4](#R4.7.4)). Totéž z aplikace: okno **Dějiny míst** ([S4.8](S4-research-from-the-app.md#S4.8)).

<!-- zdroj: research:src/core/pastevents.ts PACE_EVERY (:2621), experiments.historyPace · research:src/core/placehistory.ts · research:src/commands/history.ts place, map --unlocated, adopt · research:assets/lang/cs.json ui.alone.title, ui.alone.history · app:src/strings.ts history.* (v3.21.2 :13121–13235) · CHANGELOG.cs.md 1.22.0 (l.229) · 1.33.0: research:926375ea history list --event · c50f80f5 history map bez --region (nápověda celého řádku) · strom help history map, history list -->

<a id="R4.7.1"></a>
### R4.7.1 Úkoly dějin ve frontě

Dějiny se hledají v úkolech fronty výzkumu. Každý úkol patří k jednomu regionu nebo jednomu místu; aplikace u
regionu a místa ukáže jeho úkol s číslem (T…) a stavem.

| Úkol | Co hledá | Kdy vznikne sám |
|---|---|---|
| hledání regionu | dějiny regionu v letech, kdy v něm žil někdo ze stromu | při zapnutých dějinách regionů, když region ještě hledaný není |
| doplnění let | roky regionu, které hledání ještě neprošlo (strom se rozrostl do dalších let) | u hotového regionu, když přibudou roky |
| doplnění druhů | druhy událostí, které se k hledání přidaly ([A6.3.2](A6-views.md#A6.3.2)) | po přidání druhu |
| dějiny místa a okolí | místo a okolí zhruba do 10 km | jen s **Dějinami míst samy** ([R4.7.3](#R4.7.3)) |
| přiřazení míst | místa údajů k regionům | vždy, když jsou místa bez regionu |

- **Hranice:**
  - úkol dějin přijde na řadu podle frekvence dějin (klíč 3 v [R2.2](R2-lines-and-queue.md#R2.2)): zhruba každé
    5. sezení, řídce každé 10., nebo jen když jiná práce nezbývá; úkol **jako první** jde napřed ([R4.7.2](#R4.7.2));
  - úkol, který člověk zrušil, výzkum sám znovu nezaloží; region nebo místo pak čeká, až ho člověk naplánuje,
    vrátí do fronty nebo požádá o nové hledání. Úkol zrušený agentem takovou váhu nemá;
  - **Dějiny míst samy** nezaloží úkol místa, jehož poslední úkol byl zrušený (kýmkoli), dokud o místo člověk znovu
    nepožádá.
- **Ovládání:** aplikace: řádek regionu a místa v okně **Dějiny míst** ([S4.8.3](S4-research-from-the-app.md#S4.8.3)),
  **Fronta** s druhem **Dějiny** ([S4.2.4](S4-research-from-the-app.md#S4.2.4)) · terminál: `strom task list --kind history`,
  `strom history status`
- **Platí od:** výzkum 1.42.0 (zrušený úkol se sám nezaloží; úkoly u regionu a místa v aplikaci); úkoly dějin
  výzkum 1.22.0

<!-- zdroj: research:65cf0c95 src/core/pastevents.ts raiseHistoryTasks (:3236 droppedBy person ≥ redo → nic), src/core/model.ts:998 Task.droppedBy, src/commands/tasks.ts:2071 (drop člověkem → droppedBy person), src/core/placehistory.ts raisePlaceTasks (:736 jen historyPlacesAuto a ne planned; dropped kýmkoli ≥ redo → nic), src/core/live.ts:3142 droppedOf · app:strings.ts history.taskWhat (hledání regionu, doplnění let, doplnění druhů, dějiny místa a okolí), queueBackMapping · CHANGELOG.cs.md výzkum 1.42.0 „Dějiny podle plánu člověka“ -->

<a id="R4.7.2"></a>
### R4.7.2 Naplánovat, jako první, odložit, zrušit

Hledání dějin regionu nebo místa jde naplánovat jako úkol. Úkol pak jde dát jako první, odložit nebo zrušit
jako jiné úkoly fronty.

- **Naplánovat** zařadí úkol na běžné místo ve frontě. Úkol vznikne i tam, kde ho člověk dřív zrušil, a i když
  výzkum hledá jen naplánované. Živý úkol (čeká, běží, odložený) zůstane, nový nepřibude.
- **Jako první** dá úkol na začátek celé fronty, hned za úkol, který právě běží (víc úkolů jako první: nejnovější
  první); vezme ho příští sezení. **Zpět na běžné místo** ho vrátí.
- **Odložit:** do data nebo bez data, s důvodem nebo bez něj. **Vrátit do fronty** ho vrátí.
- **Zrušit úkol** zruší jen ten úkol: region nebo místo zůstává a jde kdykoli znovu naplánovat. **Nehledat** je
  jiná volba: region se u stromu vůbec nehledá, ani doplnění let a druhů; nalezené zůstává.
- **Hranice:**
  - hotový region nebo místo se znovu hledá jen na výslovné slovo (`--redo`); nalezené zůstává. Bez něj výzkum
    odmítne (aplikace: „Hledání je už hotové.“);
  - místo bez regionu naplánovat nejde: nejdřív přiřadit region (`strom history assign`). Dějiny místa z karty
    místa v aplikaci ([R4.7](#R4.7)) region nepotřebují;
  - úkol, který už běží, pořadí, odklad ani zrušení nemění;
  - plánování je slovo člověka: agent ho nedává.
- **Ovládání:** aplikace: ⋯ regionu a místa v okně **Dějiny míst** ([S4.8.4](S4-research-from-the-app.md#S4.8.4)) ·
  terminál: `strom history plan --region <id>` (`--gaps`: jen neprohledané roky), `strom history plan --place <L…>`,
  `--first` (jako první), `--redo` (znovu hotové); `strom history first <region>`; `strom task order <T…> --default`
  (zpět na běžné místo), `strom task park <T…>`, `strom task drop <T…>`, `strom task wake <T…>`
- **Platí od:** výzkum 1.42.0; `strom history first` výzkum 1.22.0 (od 1.42.0 jako první v celé frontě)

<!-- zdroj: research:65cf0c95 src/commands/history.ts plan (planRegion, planPlace; --region, --place, --gaps, --first, --redo), 73939b73 src/core/queue.ts (own next i pro úkoly dějin, víc next nejnovější první), askFirst, askPlace firstInQueue, planPlace bez regionu → history.region (nápověda strom history assign), skrytá --without-region jen pro POST /history/place · src/core/live.ts:7469 (úkol i po zrušení, i v planned) · strom help history plan, history first · app:strings.ts history.errTaskDone „Hledání je už hotové.“, taskRunning, taskCancelHint, skipHint · dirigent:spec/171 O4, O-E, prace/1206-vyzkum-171-n1n3 N1, N3 -->

<a id="R4.7.3"></a>
### R4.7.3 Co výzkum hledá sám: Automaticky, nebo Jen co naplánuji

Volba `experiments.historyMode` určuje, jestli výzkum dějiny hledá sám, nebo jen to, co člověk naplánuje.

| Volba | Co výzkum hledá |
|---|---|
| **Automaticky** (`auto`, výchozí) | regiony, jejich neprohledané roky a druhy, s **Dějinami míst samy** i místa, podle frekvence dějin |
| **Jen co naplánuji** (`planned`) | jen naplánované úkoly ([R4.7.2](#R4.7.2)); místa k regionům dál přiřazuje sám |

- **Dějiny míst samy** (`experiments.historyPlaces`): výzkum sám vybírá místa s nejvíc osobami stromu (jen místa
  s polohou, nejvýš 3 rozpracovaná najednou) a hledá jejich dějiny a okolí. Platí jen při volbě **Automaticky**.
- **Hranice:**
  - přepnutí na **Jen co naplánuji** úkoly, které už jsou ve frontě, nezruší; zrušit jdou ve **Frontě**;
  - naplánované úkoly berou místo ve frontě podle frekvence dějin, kromě úkolu jako první;
  - na **Jen co naplánuji** smí přepnout kdokoli (i agent); zpět na **Automaticky** a zapnout **Dějiny míst samy**
    jen člověk (hledání čerpá sezení);
  - volba platí pro všechny výzkumy na tomto počítači, s `--for-tree` jen pro jeden strom; hodnota stromu vyhrává.
- **Ovládání:** aplikace: **Hledání ▾** v okně **Dějiny míst** ([S4.8.5](S4-research-from-the-app.md#S4.8.5)) ·
  terminál: **Nastavení → Samostatná práce agenta → Dějiny → Co se hledá**; `strom config set experiments.historyMode planned`,
  `strom config set experiments.historyPlaces on`
- **Platí od:** výzkum 1.42.0; `experiments.historyPlaces` výzkum 1.22.0

<!-- zdroj: research:65cf0c95, 84e429e7 src/core/config.ts:278, :434–436 experiments.historyMode (auto | planned; planned je kohokoli, auto zpět jen člověka; --for-tree, hodnota stromu vyhrává), historyMode() :1096 · src/core/placehistory.ts:736 raisePlaceTasks (AUTO_OPEN, coords, řazení podle počtu osob) · src/core/live.ts:7563–7580 POST /experiments {historyMode} · research:assets/lang/cs.json ui.history.menu.mode „Co se hledá“, ui.history.mode.auto/planned, ui.consent.history.mode · app:strings.ts history.modeAutoNote, modePlannedNote, placesSelfNote (app:104ddd51: „s polohou na mapě … nejvýš 3 rozpracovaná najednou … Místo se zrušeným úkolem sám znovu nevybere.“), planOnlyQueued, pacePlanned · prace/1206-vyzkum-171-most „Jak vyzkoušet“ 3 (menu Dějiny [4] Co se hledá) -->

<a id="R4.7.4"></a>
### R4.7.4 Smazat, obnovit a skrýt víc událostí najednou

Událost dějin jde smazat, obnovit, skrýt a znovu ukázat po jedné i po celých skupinách.

| Příkaz | Co zasáhne |
|---|---|
| `strom history delete <událost> …` | vybrané události (nejvýš 500, i ze souboru `--events-from`) |
| `strom history delete --region <id>` | všechny události katalogu regionu |
| `strom history delete --place <L…>` | dějiny místa a okolí a místní události z pramenů u místa; událost regionu nikdy |
| `strom history restore <událost> …`, `--all` | vybrané nebo všechny události, které člověk smazal |
| `strom history hide` / `show <události> --tree` nebo `--place <místo>` | víc událostí v celém stromu nebo u místa (nejvýš 500) |
| `strom history hide` / `show --region <id>` | vše z regionu |

- **Hranice:**
  - událost regionu nebo místa se maže z jeho katalogu, který sdílí každý výzkum na tomto počítači: zmizí ze všech
    stromů. Místní událost z pramenů (L…) zmizí jen z tohoto stromu;
  - smazanou událost výzkum znovu nezapíše, dokud ji člověk neobnoví; tentýž druh a roky jen ze stránky na jiné
    adrese. Katalog takto vyprázdněný se znovu nehledá (nové hledání: `strom history plan --redo`);
  - smazání celého regionu nebo místa se v terminálu člověka ptá s počtem událostí; bez terminálu (skript) jen
    s `--yes`, jinak se nic nesmaže. Agent mazat nesmí, ani s `--yes`;
  - `restore --all` obnoví bez otázky; skrývání se neptá (jde vrátit);
  - událost, kterou vzal zpět výzkum (`strom history retract`), není smazaná člověkem: obnova ji nechá, jak je;
  - neznámá událost v seznamu se ohlásí, ostatní se provedou.
- **Ovládání:** aplikace: **Vybrat** v detailu regionu a místa, **Smazat vše u regionu…**, **Smazat vše u místa…**,
  záložky **Skryté** a **Smazané** ([S4.8.2](S4-research-from-the-app.md#S4.8.2)) · terminál: příkazy v tabulce
- **Platí od:** výzkum 1.42.0; mazání a obnova po jedné události výzkum 1.22.0

<!-- zdroj: research:65cf0c95 src/commands/history.ts delete, restore, hide, show (--region, --place, --events-from, nejvýš 500, refuseDeleted), 8d378474 (bez TTY jen --yes, rc 3; agent rc 4; most posílá --yes sám; restore --all bez otázky; hide/show bez otázky) · strom help history delete, restore, hide, show · CHANGELOG.cs.md výzkum 1.42.0 „Víc událostí najednou“, 1.22.0 (smazaná událost se znovu nezapíše) -->
