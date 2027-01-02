<a id="S3"></a>
# S3 Co ví výzkum

Kapitola popisuje, co aplikace ukazuje o osobě z výzkumu: dialog **Co ví výzkum** s oddíly **Nad osobou**,
**Rozpory**, **Hypotézy** a **Prohledáno** a stejnojmenný oddíl panelu výzkumu. Popisuje aplikaci Strom 3.21.2
(a výzkum 1.25.2). Změny z novější verze mají u sebe její číslo.

<a id="S3.1"></a>
## S3.1 Co ví výzkum jen čte to, co výzkum poslal

Výzkum ke každé osobě přidá do rodokmenu pro aplikaci zvláštní bloky: rozpory, hypotézy, prohledané prameny
a kraj stromu nad osobou. Aplikace je jen ukazuje. Nic z nich se v aplikaci nezmění a aplikace je zpět
nepošle; žijí ve výzkumu. Hlavička dialogu nese datum výzkumu „stav k …“.

- **Odkud:** z mostu (rodokmen, který aplikace načte z běžícího výzkumu, viz [S1](S1-connecting-app-and-research.md))
  nebo ze souboru `output/tree-strom.ged`. Obojí vzniká stejným exportem výzkumu.
- **Co dialog neukazuje:**
  - stupně jistoty údajů ([R3.1](R3-verification-and-citation.md#R3.1)) a doložení
    ([R3.8](R3-verification-and-citation.md#R3.8));
  - **Čeká na vyřízení** ([R6](R6-awaiting-action.md));
  - linie a frontu jako celek ([S4](S4-research-from-the-app.md)); linie a úkoly osoby jsou jen v oddílu
    **Nad osobou** ([S3.3](#S3.3)).
- **Hranice:**
  - Rodokmen z jiného programu ani kopie bez bloků výzkumu dialog nemají.
  - Rozpory se mohou brát z novější verze výzkumu, kterou aplikace přečetla, ale ještě nenačetla
    ([S2](S2-edits-from-the-app.md)). Rozpor rozhodnutý z aplikace zmizí hned, ještě před načtením nové verze.
    Dialog se tak může lišit od načtených dat.
- **Ovládání:** aplikace: nic k nastavení. Terminál: soubor vzniká při každém zápisu výzkumu.
- **Platí od:** aplikace 3.4.0 s výzkumem 1.6.0

<!-- zdroj: app:src/ged-parser.ts:185-335 _STROM_CONFLICT/_STROM_HYPO/_STROM_SEARCHED/_STROM_EDGE, :2351-2375 _STROM_ASOF · src/ged-exporter.ts (bloky nepíše) · src/ui/research-sync-ui.ts:2908-2937 researchConflictsOf, researchConflictsShown, settledConflicts · research:src/gedcom/export.ts:760-805 known() · src/commands/output.ts:94 · src/core/live.ts (hlavička: "The app never sends them back") -->

<a id="S3.1.1"></a>
### S3.1.1 Kdy výzkum bloky posílá

Výzkum bloky přidá jen do rodokmenu pro aplikaci Strom, a jen když aplikace danou část umí ukázat. Řídí se
verzí aplikace, kterou zná.

| Část | Aplikace od | Výzkum od |
|---|---|---|
| rozpory, prohledané prameny, „stav k“ | 3.4.0 | 1.6.0 |
| **Nad osobou** | 3.6.0 | 1.9.0 |
| hypotézy s verzemi a přepínačem **Ukázat** | 3.11.0 | 1.14.0 |

- **Hranice:** neznámá verze aplikace a jiná kopie aplikace (vlastní adresa aplikace) se berou jako aktuální.
- **Platí od:** výzkum 1.6.0

<!-- zdroj: research:src/core/stromapp.ts APP_OPENS_LINKS="3.4.0", APP_SHOWS_EDGES="3.6.0", APP_SHOWS_HYPOTHESIS_LINKS="3.11.0" · src/commands/output.ts:94 appOpensLinks, appShowsEdges -->

<a id="S3.2"></a>
## S3.2 Kde se Co ví výzkum otevře

Dialog se otevře z nabídky osoby, podmenu **Výzkum → Co ví výzkum**. Položka tam je, jen když výzkum o osobě něco
ví: aspoň jeden rozpor, hypotézu, prohledaný pramen, nebo oddíl **Nad osobou**. Otevřené rozpory nese jako
počet, např. „2 rozpory“.

- **Další cesty do dialogu** (každá ho otevře u svého místa):
  - značka **rozpor ›** u pole v úpravě osoby (u data a místa narození a úmrtí, jména, pohlaví, titulu
    a přídomku): jeden rozpor rozhodnutelný stranou otevře kartu rozporu, jinak dialog;
  - nabídka osoby, blok signálů „n rozporů · n hypotéz“ s odkazem **Co ví výzkum ›**;
  - pahýl kraje výzkumu nad kartou otevře oddíl **Nad osobou** ([S3.3](#S3.3));
  - u vazby připojené jen v zobrazení **Co ví výzkum o vazbě** a popisek čáry „nedoloženo“ ([S3.5.1](#S3.5.1));
  - karta rozporu, **Víc v Co ví výzkum ›**;
  - řádek oddílu v panelu výzkumu ([S3.7](#S3.7)).
- **Hranice:**
  - Číst jde všude: na telefonu, v zamčeném rodokmenu i jen ke čtení.
  - Tlačítka, která otevírají výzkum, jsou jen na počítači (zařízení bez dotykového ukazatele), se zapnutým
    **Strom Research na tomto počítači** a jen ta, která výzkum ohlásil ([S1](S1-connecting-app-and-research.md)).
  - Samotný ostrov (rodina mimo strom) položku v nabídce nepřidá.
- **Ovládání:** aplikace: nabídka osoby → **Výzkum → Co ví výzkum**.
- **Platí od:** aplikace 3.4.0
- **Od aplikace 3.22.0:** v podmenu **Výzkum** jsou nahoře linie, ve kterých osoba je.
- **Od aplikace 3.31.0:** **Co ví výzkum** je v podmenu **Výzkum** s počtem vždy, když výzkum o osobě něco ví, i když
  blok signálů nad nabídkou (rozpory, otázka) vede do stejného dialogu. Dosud tam v takovém případě chyběl. Když by
  byl **Co ví výzkum** jedinou položkou **Výzkum** (bez podmenu, například na telefonu), hned vedle signálu se
  neopakuje.

<!-- zdroj: app:src/ui/person-research-ui.ts:140-150 personResearchKnows, markResearchConflicts · src/ui/context-menu.ts personSection · src/ui/card-signals-ui.ts · src/card-signals.ts:171-194 · src/ui/view-links-ui.ts:326 · src/renderer.ts:5479 · src/ui/research-edge-ui.ts:205, :364 · src/ui/conflict-panel-ui.ts:274 · src/ui/research-ui.ts:2119 researchLinkAvailable · HEAD context-menu.ts personInLineItems (spec 038 §5.1) · 3.31.0: app 04185a08 src/ui/context-menu.ts personResearchKnows vždy, researchRowsBesideSignals (jediná položka vedle signálu se neopakuje) · SPEC.md 1120-app-117-smazani (Přibaleno) -->

<a id="S3.3"></a>
## S3.3 Nad osobou ukazuje, kde strom končí a co dál

Oddíl je u osoby, nad kterou strom nepokračuje: nemá rodiče, má jen jednoho, nebo rodiče nedokládá žádný záznam.
Řekne, proč tu hledání stojí, a co se stane dál.

- **Proč to končí:** např. „Otec v zápisu neuveden“, „Matriky se nedochovaly“, „Známé matriky začínají 1784“,
  „Mezera v matrikách“, „Prohledáno, nenalezeno“, „Zbývá archiv“, „Prohledáno zčásti“, „Zatím nehledáno“,
  „Neznámé místo narození“, „Rodiče nejsou doloženi záznamem“. Mez linie ji nahradí:
  „Tady končí limit linie“, „Linie je pozastavená“, „Linie je ukončená“, „Nejspíš žijící, nezkoumá se“
  ([R2.1.2](R2-lines-and-queue.md#R2.1.2)).
- **Co dál:** „Agent na tom právě pracuje“, „Čeká na odpověď“, „Ve frontě jako 3.“, „Úkol přibude s dalším
  sezením“, „Čeká mimo frontu (pozastavená linie)“, „Strom už nemá co navrhnout. Teď je potřeba rozhodnout.“,
  „Nic není naplánováno“. Aplikace to počítá živě z toho, co výzkum právě dělá.
- **Časová osa „Křest 1780–1800“:** roky, kde se hledá křest, s legendou *prohledáno, nenalezeno* / *bez matrik* /
  *nehledáno* a odhadem roku narození (▲, např. „odhad 1790 ze sňatku 1815“).
- **Známé knihy narození** s přístupem: *online zdarma*, *online, přihlášení*, *badatelna*, *na žádost*,
  *nedochováno*.
- **Úkoly:** pořadí ve frontě, nebo proč stojí (*pozastavená linie*, *ukončená linie*, *rodina mimo strom*,
  *odloženo do …*); hotové pod **Zkoušené úkoly · n**.
- **Práce:** počet hledání, počet sezení agenta s cenou, „naposledy …“. V archivu sezení ani cena nejsou.
- **Hypotézy:** možné napojení na jinou osobu, rodina mimo strom („rodina mimo strom, 4 lidé“), kolik úkolů
  čeká, které úkoly hypotézu testují.
- Odkaz „2 otevřené rozpory ↓“ sjede na oddíl **Rozpory**.
- **Hranice:** „stav k …“ je v hlavičce oddílu, jen když je výzkum starší než dnešek.
- **Ovládání:** aplikace: **Nastavení → Zobrazení stromu → Kraj výzkumu** (*Vypnuto* / *K vyřízení* / *Vše*)
  řídí jen pahýly nad kartami, ne tento oddíl. Volba je jen u rodokmenu z výzkumu. *K vyřízení* chybí
  u kopie, která nemá frontu. Terminál: `strom edge`.
- **Platí od:** aplikace 3.6.0 s výzkumem 1.9.0; více rodin mimo strom od aplikace 3.13.0 s výzkumem 1.16.0

<!-- zdroj: app:src/ui/research-edge-ui.ts researchEdgeSectionHtml, :372-373 stale asOf, :445-448 sessions/cost, edgeOf · :560-600 nastavení · index.html:22496, :22540 · strings.ts researchEdge.* · research:src/core/edge.ts EDGE_MISSING, EDGE_SCOPES, EDGE_ENDS, EDGE_NEXT · CHANGELOG 3.13.0 -->

<a id="S3.3.1"></a>
### S3.3.1 Akce u Nad osobou

| Tlačítko | Kdy je | Co otevře |
|---|---|---|
| **Chat** (**Rozhodnout v chatu**, když „Teď je potřeba rozhodnout“) | vždy | rozhovor s agentem o osobě |
| **Revize osoby** | vždy | revizi osoby ve výzkumu |
| **Pokračovat v linii** | linie je pozastavená nebo ukončená | terminál s volbou linie |
| **Odpovědět** | úkol osoby čeká na odpověď | úkol ve výzkumu ([R6](R6-awaiting-action.md)) |

- **Hranice:** jen u osoby z výzkumu, jen kde výzkum odkaz ohlásil ([S3.2](#S3.2)). V archivu
  a ve výzkumu, který čeká na agenta, nejsou žádné, protože každé vede k agentovi.
- **Ovládání:** aplikace: tlačítka pod oddílem.
- **Platí od:** aplikace 3.6.0
- **Od aplikace 3.22.0:** **Pokračovat v linii** obnoví linii přímo přes most, když ho výzkum umí, bez terminálu.

<!-- zdroj: app:v3.21.2 src/ui/research-edge-ui.ts:489-506, :539-548 · HEAD research-edge-ui.ts managesDirections -->

<a id="S3.4"></a>
## S3.4 Rozpory

Oddíl **Rozpory** ukazuje rozpory osoby a rodin, kde je osoba partnerem. Otevřené jsou první, pak rozhodnuté
s řádkem „rozhodnuto: … (…)“. Pramen jde otevřít v prohlížeči pramenů. Co rozpor je, kde je vidět
a jak se rozhoduje, popisuje [R5.6](R5-conflicts.md#R5.6). Rozhodnutí stranou z aplikace popisuje
[R5.6.1](R5-conflicts.md#R5.6.1).

- **Hranice:** **Rozhodnout ve výzkumu** a **Nechat na agentovi** jsou jen u osoby z výzkumu a jen kde je výzkum
  ohlásil.
  **Nechat na agentovi** chybí v archivu a ve výzkumu, který čeká na agenta.
- **Ovládání:** viz [R5.6](R5-conflicts.md#R5.6).
- **Platí od:** aplikace 3.4.0 s výzkumem 1.6.0
- **Od aplikace 3.22.0:** rozpor vzniklý úpravou v aplikaci nese text „Úprava v aplikaci se tu liší od výzkumu;
  rozhoduje se ve výzkumu.“ (dosud vždy „Tady se rozcházejí prameny; rozhoduje se ve výzkumu.“).
- **Od aplikace 3.37.0 (výzkum 1.42.0):** rozpor z úpravy se v oddílu rozhodne přímo: volba strany, nepovinný
  **Důvod** a **Odeslat** ([R5.6.3](R5-conflicts.md#R5.6.3)), u rodičů dítěte a smazané osoby také
  ([R5.6.1](R5-conflicts.md#R5.6.1)). Nespárovaná aplikace nabídne **Spárovat a odeslat**
  ([R5.6.2](R5-conflicts.md#R5.6.2)).
- **Od aplikace 3.37.0 (výzkum 1.42.0):** rozpor mezi prameny se v oddílu rozhodne také: tvrzení nebo **Jiný závěr**,
  povinný **Důvod** a **Odeslat**; ostatní rozpory mezi prameny mají **Rozhodnout** ([R5.6.6](R5-conflicts.md#R5.6.6)).
  Rozhodnutý rozpor s důvodem má pod řádkem „rozhodnuto: …“ den, kde se rozhodlo, a důvod
  ([R5.6.7](R5-conflicts.md#R5.6.7)).

<!-- zdroj: app:src/ui/person-research-ui.ts showPersonResearchDialog (Rozpory), activeResearchNoAgent · research:src/gedcom/export.ts:760-805 · HEAD person-research-ui.ts conflictFromEdit, strings.ts conflict.editOnly · HEAD research-decide.ts conflictFromEdit -->

<a id="S3.4.1"></a>
### S3.4.1 Pramen odvolán – přezkoumat

Rozpor, který stál na prameni smazaném ve výzkumu ([R3.10](R3-verification-and-citation.md#R3.10)), má vedle
stavu štítek **přezkoumat**. Ve sloupci **Pramen** stojí u hodnoty „pramen odvolán“. Otevřený rozpor nese větu
„Pramen jedné z hodnot byl odvolán; rozpor čeká na přezkoumání.“

- Rozhodnutý rozpor se značkou se ukáže jako karta, ne jako řádek „rozhodnuto: …“, s větou „Rozhodnutí stálo i na
  odvolaném prameni; čeká na přezkoumání.“ a dvěma volbami:
  - **Rozhodnutí platí:** značku sundá přes most (jako `strom conflict keep`); rozhodnutí zůstane, jak je;
  - **Rozhodnout znovu ve výzkumu:** otevře rozhodnutí ve výzkumu jako **Rozhodnout ve výzkumu**
    ([R5.6](R5-conflicts.md#R5.6)); nové rozhodnutí značku sundá také.
- Značka je vidět v **Co ví výzkum**, na kartě rozporu se stranami, v panelu u pole v úpravě osoby a v bublině
  Tabulky. Rozpor se sám neuzavře.
- **Hranice:**
  - **Rozhodnutí platí** je jen s výzkumem, který smazání pramene umí, a s běžícím mostem. U výzkumu jen ke čtení
    řekne „Výzkum jde jen číst; rozhodnutí tu potvrdit nejde.“;
  - **Rozhodnout znovu ve výzkumu** jen tam, kde jde otevřít výzkum ([S3.2](#S3.2)), a jen u osoby z výzkumu.
- **Ovládání:** aplikace: **Co ví výzkum** → **Rozpory** → **Rozhodnutí platí** / **Rozhodnout znovu ve výzkumu**;
  terminál: `strom conflict keep X…`.
- **Platí od:** aplikace 3.31.0 s výzkumem 1.36.0

<!-- zdroj: app:801189d6 src/ui/person-research-ui.ts conflictUnderReview, reviewTagHtml, researchConflictReviewCardHtml (keepOn = conflictKeepOffered, canDecide = researchLinkAvailable + personResearchRef), keepResearchConflict · src/source-retract.ts conflictKeepOffered, keepConflict (/conflict/keep) · src/ui/conflict-decide-ui.ts, conflict-panel-ui.ts, table-view/table-research-bubble.ts · strings.ts research.review.* · research:e6bbfb40 src/commands/analysis.ts conflict keep · spec 117 §8 -->

<a id="S3.5"></a>
## S3.5 Hypotézy

Oddíl **Hypotézy** ukazuje hypotézy, které se osoby týkají: je jejich předmětem, nebo ji jmenuje některá verze.
Každá hypotéza je rozbalovací. Pod názvem je číslo a stav: *otevřená*, *rozhodnutá pro B*, *zrušená*, počet verzí
a poznámka. Otevřené jsou rozbalené.

- **Řádek verze:** písmeno a tvrzení (dlouhé se rozbalí) a co verze dělá se stromem: „ukázáno · + 2 lidí · Najít“,
  „+ 2 lidí“, „Tak to strom už vede“, „Jen text, nedá se ukázat.“, „bez vazby k osobám stromu“,
  u rozhodnuté *zvolená*, „Teď spojeno doopravdy“, „Už neplatí: …“.
- **Které hypotézy výzkum pošle:** otevřené; rozhodnuté a zrušené jen ty, jejichž verze nesou vazby, a aplikaci,
  která hypotézy rozhoduje ([S3.5.2](#S3.5.2)), i ty, které jde v aplikaci rozhodnout, také bez vazby (aby šly
  změnit a vrátit). Odvolané nikdy.
- **Kdo rozhodl:** hypotéza, kterou rozhodl agent ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)), nese
  *rozhodl agent* se dnem a **Důvod** (text rozhodnutí v jazyce výzkumu; dlouhý se rozbalí).
- **Hranice:** hypotézu jde rozhodnout z aplikace volbou verze, kterou potvrdí terminál výzkumu
  ([S3.5.2](#S3.5.2)); jinak se rozhoduje ve výzkumu ([R10.3.1](R10-people-and-hypotheses.md#R10.3.1)). Kdo
  rozhoduje, člověk, nebo agent, je volba výzkumu ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)).
- **Nabídka Rozhoduje AI:** při uložené **Rozhoduje člověk** a 10 a více otevřených hypotézách stromu stojí nad
  hypotézami věta „N otevřených hypotéz čeká na rozhodnutí člověka; při „Rozhoduje AI“ je agent rozhodne sám, každou s
  důvodem.“ Přepnutí se potvrdí přímo v aplikaci, se starším výzkumem v jeho terminálu
  ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)).
- **Ovládání:** aplikace: přepínač **Ukázat** u verze ([S3.5.1](#S3.5.1)); **Vybrat** u verze a další volby
  ([S3.5.2](#S3.5.2)); **Rozhodnout ve výzkumu**, u rozhodnuté **Změnit ve výzkumu** otevře hypotézu ve výzkumu na
  tomto počítači; **Přepnout na „Rozhoduje AI“** zapne AI po potvrzení, se starším výzkumem otevře jeho terminál;
  **Skrýt** nabídku u tohoto výzkumu skryje.
- **Platí od:** aplikace 3.11.0 s výzkumem 1.14.0 (verze, stav, **Ukázat**); seznam hypotéz od aplikace 3.4.0
- **Od aplikace 3.25.0:** *rozhodl agent* s důvodem (s výzkumem 1.29.0), **Rozhodnout ve výzkumu**, **Změnit ve
  výzkumu** a nabídka **Rozhoduje AI**.
- **Od aplikace 3.27.0:** s výzkumem 1.31.0 rozhodnutí volbou verze přímo na kartě ([S3.5.2](#S3.5.2)).

<!-- zdroj: app:src/ui/person-research-ui.ts researchHypothesesHtml · strings.ts research.hypo*, hypoByAgent, hypoReason, hypoChange, decideInResearch, viewLinks.*, hypoOfferAgent, hypoOfferSwitch, hypoOfferHide · person-research-ui.ts researchHypothesesOffer (HYPOTHESES_OFFER_MIN = 10) · research:src/gedcom/export.ts:309-325 hypothesisPeople, _BY agent / DECI / _AT (brána APP_SHOWS_HYPOTHESIS_DECIDER) · CHANGELOG 3.11.0, 3.25.0 -->

<a id="S3.5.1"></a>
### S3.5.1 Ukázat: připojeno jen v zobrazení

Přepínač **Ukázat** nakreslí verzi hypotézy do stromu jako „Připojeno jen v zobrazení“. Data rodokmenu se tím
nezmění. Verze jedné hypotézy se vylučují; zapnutá může být nejvýš jedna, nebo žádná.

- **Hranice:**
  - přepínač je jen u otevřené hypotézy a jen u verze, kterou jde nakreslit;
  - kreslí se jen v pohledech Rodina a Potomci ([A6](A6-views.md));
  - volba patří zařízení a rodokmenu; jde se zálohou všeho, ne s kopií rodokmenu;
  - s mostem jen tehdy, když výzkum vazby hypotéz posílá.
- **Ovládání:** aplikace: **Ukázat** v dialogu; u nakreslené vazby nabídka **Co ví výzkum o vazbě**.
- **Platí od:** aplikace 3.11.0 s výzkumem 1.14.0

<!-- zdroj: app:src/view-links.ts strom-view-links:{treeId}, strom-view-links-master:{treeId}, viewLinksAvailable (HYPOTHESIS_LINKS) · src/ui/view-links-ui.ts:326 · strings.ts viewLinks.state -->

<a id="S3.5.2"></a>
### S3.5.2 Rozhodnout hypotézu v aplikaci

Karta hypotézy v **Co ví výzkum** dovolí hypotézu rozhodnout: u každé verze je **Vybrat**. Každá volba otevře
terminál výzkumu, kde se potvrdí ([R10.3.3](R10-people-and-hypotheses.md#R10.3.3)); do potvrzení se v aplikaci nic
nemění.

- **Karta:** verze s **Pro:** a **Proti:** a **Zdroje (n)** (prameny, které verze jmenuje); návrh agenta („navrhuje
  agent: B“) s **Přijmout návrh B**, u zrušení **Přijmout: žádná verze neplatí**; pod verzemi **Žádná verze
  neplatí** a **Nechat otevřenou**. Verze, která připojí 50 a více osob, má pilulku („připojí 214 osob“). U verze
  může stát, co udělá se stromem: u verze, která nikoho nepřipojí, „Strom se nezmění, zapíše se jen rozhodnutí.“
  (stejná věta jako při čekání a v **Čeká na vyřízení**; při změně z verze s vazbou se neukáže, vazba ze stromu
  odejde), u verze, jejíž vazby strom už má, „Strom se nezmění, výzkum zapíše jen rozhodnutí.“ a u verze, kde stará
  vazba zůstane, „Strom se nezmění: stará vazba zůstane, stojí na ní další práce.“
- **Hypotéza bez vazby:** hypotéza, jejíž verze nikoho ke stromu nepřipojují (třeba odkud osoba přišla), se
  rozhoduje stejně. Strom se nezmění, výzkum zapíše jen rozhodnutí.
- **Čekání:** „Čeká na potvrzení ve výzkumu“ a „V terminálu výzkumu se potvrzuje (Enter = ano): rozhodnout H0001 pro
  verzi B. Pak se terminál nepovinně zeptá na důvod. Do potvrzení se tu nic nemění.“ U verze, která nikoho
  nepřipojí a neodebere ze stromu vazbu dřívějšího rozhodnutí, dodá „Strom se nezmění, zapíše se jen
  rozhodnutí.“ Po 10 minutách „Výzkum zatím
  nepotvrdil“: „Čeká se přes 10 minut. Terminál mohl zůstat zavřený; „Otevřít znovu“ se zeptá ještě jednou.“
  s **Otevřít znovu** a **Zrušit čekání**. Rozhodl-li mezitím výzkum jinak: „Ve výzkumu už rozhodnuto: A“.
- **Po potvrzení** aplikace načte novou verzi výzkumu (vazby zapsal výzkum) a strom se obnoví; oznámení „Hypotéza
  H0001 rozhodnuta: B“, na kartě „rozhodl člověk v aplikaci“. Má-li verze výzkumu i jiné změny, aplikace se zeptá
  (**Načíst**, nebo **Později**: „strom zatím zůstává beze změny“); před načtením uloží zálohu. Po rozhodnutí
  vypne aplikace **Ukázat** ([S3.5.1](#S3.5.1)) u jiných hypotéz téže osoby; po volbě verze, která nikoho
  nepřipojí, zůstanou zobrazené.
- **Rozhodnutá hypotéza:** „Platí od {den}: B“ a dřívější rozhodnutí („dřív: A, …“). **Změnit** ukáže verze znovu
  s **Vybrat** (**Zrušit změnu**; důvod změny se zeptá terminál). **Vrátit na otevřenou** řekne, co se ve stromu
  změní („Ze stromu zmizí spojení 2 osob.“, „Ve stromu se nic nezmění.“). Kde vrátit nejde, stojí místo tlačítka
  důvod („Vrátit nejde: na spojení zapsaném rozhodnutím stojí další práce (2 vazby). Jde Změnit.“) a odkaz
  **Rozhodnout ve výzkumu**.
- **Čeká na vyřízení:** hypotézy k rozhodnutí jsou ve skupině **Hypotézy k rozhodnutí** (čip **Rozhodnutí**, [S4.4](S4-research-from-the-app.md#S4.4)):
  „H0022 · otázka“, návrh agenta s **Přijmout návrh B** a **Nechat otevřenou**, nebo verze s **Vybrat**; **Víc ›**
  otevře kartu u osoby. S výzkumem, který přijímá návrhy najednou: zaškrtávátko u hypotézy s návrhem, **Vybrat vše
  s návrhem**, „Vybráno n.“ (u velkého spojení „Velké spojení: H0001 → B připojí 214 osob.“) a **Přijmout návrhy (n)**, najednou nejvýš 50 („Najednou nejvýš
  50.“). Terminál potvrdí jednou; oznámení řekne, kolik návrhů se přijalo. U hypotézy, kterou tu rozhodnout nejde:
  „Tady rozhoduje jen výzkum.“ Když žádná volba řádku strom nezmění, stojí pod ním jednou „Strom se nezmění, zapíše
  se jen rozhodnutí.“; když strom nezmění jen některé verze, stojí to u každé z nich.
- **Kraj stromu:** bublina „?“ u kraje s hypotézou má u verzí také **Vybrat**.
- **Hranice:**
  - volby jsou jen s výzkumem na tomto počítači, který je umí; na telefonu, tabletu a v prohlížeči jinde karta jen
    čte („Rozhoduje se na počítači s výzkumem.“), kopie jen ke čtení také. Na spárovaném zařízení se rozhoduje od
    aplikace 3.37.0 ([S5.12](S5-phone.md#S5.12));
  - verze, která slučuje osoby nebo dělá sourozence: „Sloučení osob se rozhoduje ve výzkumu.“;
  - se starším výzkumem karta zůstává jako dřív, s **Rozhodnout ve výzkumu** ([S3.5](#S3.5)).
- **Ovládání:** **Co ví výzkum** → **Hypotézy**: **Vybrat**, **Přijmout návrh …**, **Žádná verze neplatí**, **Nechat
  otevřenou**, **Změnit**, **Vrátit na otevřenou**; **Čeká na vyřízení** → **Hypotézy k rozhodnutí**. Volby, které otevřou
  terminál, mají jeho značku ([S4.5.1](S4-research-from-the-app.md#S4.5.1)).
- **Platí od:** aplikace 3.27.0 s výzkumem 1.31.0
- **Od aplikace 3.28.0:** **Vybrat vše s návrhem** je zaškrtávátko se třemi stavy podle hypotéz s návrhem v seznamu:
  prázdné (žádná vybraná), – (část) a ✓ (všechny). Prázdné nebo – vybere zbylé, ✓ všechny odznačí. Zůstává i při
  všech vybraných; není, když je vybráno 50 a některé ještě vybrané nejsou. Při hledání v **Čeká na vyřízení** nebo
  **Co ví výzkum** se jmenuje **Vybrat nalezené s návrhem (n)** a týká se jen nalezených
  ([S4.4.2](S4-research-from-the-app.md#S4.4.2), [S3.7.1](#S3.7.1)).
- **Od aplikace 3.37.0 (výzkum 1.42.0):** spárovaná aplikace ([R5.6.2](R5-conflicts.md#R5.6.2)) terminál
  neotevírá. Volba (**Přijmout návrh agenta: …**, verze, **Žádná verze neplatí**, **Nechat otevřenou**) se vybere,
  přidá se nepovinný **Důvod** a **Odeslat** ji zapíše hned; výsledek a co je ve stromu hned, řekne karta
  ([R10.3.3](R10-people-and-hypotheses.md#R10.3.3)). Rozhodovat jde i na spárovaném zařízení. V **Čeká na
  vyřízení** jde vybrat víc hypotéz a přijmout jejich návrhy, nebo je nechat otevřené, jednou volbou
  ([R5.6.4](R5-conflicts.md#R5.6.4)). Nespárovaná aplikace nabídne **Spárovat a odeslat**.

<!-- zdroj 3.37.0: app:3fdffb63, 59c1a428, 6f4029cf src/ui/hypothesis-decide-ui.ts · src/ui/decide-bulk-ui.ts · strings.ts research.hypoAcceptRow, conflict.send, reasonLabel, pairSend · CHANGELOG.cs.md 3.37.0 -->
<!-- zdroj: app:src/research-hypothesis-pick.ts hypothesisPickable (pick | old | remote | readonly | merge; HYPOTHESIS_DECIDE_LINK_FEATURE), HYPOTHESIS_BIG_JOIN = 50, hypothesisLinkUrl, hypothesesAcceptUrl, hypothesisChoiceStays, hypothesisCannotReopen · src/ui/person-research-ui.ts (verze s Vybrat, Pro/Proti, Zdroje, návrh, Žádná verze neplatí, Nechat otevřenou, Změnit, Zrušit změnu, Vrátit na otevřenou, nejde vrátit → Rozhodnout ve výzkumu, hypoRemote, hypoMerge) · src/ui/hypothesis-wait-ui.ts, src/research-hypothesis-wait.ts (čekání, 10 min, Otevřít znovu, Zrušit čekání; Načíst / Později se zálohou) · src/ui/hypothesis-waiting-ui.ts (Co čeká: Rozhodnout, Přijmout návrh, Nechat otevřenou, Vybrat, Víc ›, Vybrat vše s návrhem, Přijmout návrhy (n), ≤ 50, Tady rozhoduje jen výzkum.) · src/ui/research-edge-ui.ts (bublina kraje, Vybrat) · strings.ts research.hypoPick, hypoPickAria, hypoNone, hypoLeave, hypoProposal, hypoAccept, hypoAcceptNone, hypoFor, hypoAgainst, hypoSources, hypoWait, hypoWaitAsk, hypoWaitLong, hypoWaitLongText, hypoWaitAgain, hypoWaitStop, hypoChangeReason, hypoDecidedToast, hypoElsewhere, hypoByApp, hypoLoadLater, hypoLoad, hypoChangeHere, hypoChangeCancel, hypoHoldsSince, hypoBefore, hypoReopen, hypoReopenLoss, hypoReopenNone, hypoCannotReopenWork, hypoStaysNote, hypoBig, hypoInTreeNote, hypoKeepsTree, hypoMerge, hypoRemote, hypoAcceptMany, hypoSelectAll, hypoOnlyResearch, hypoAcceptMax, hypoSelected, decide · commity b6cd39f2, 92383f57, 4ed3251a, 8d7f1597, 364df0cd · spec 074 · K1.6 (verze bez vazby): app 91b16655 research-hypothesis-pick.ts hypothesisVariantLinksNobody, hypothesisChoiceKeepsTree (otevřená, zrušená, dřív zvolená verze také bez vazby, _STAYS) · src/research-hypotheses.ts (čekací text + hypoKeepsTree) · src/research-hypothesis-waiting.ts plan.keepsTree, versions[].keepsTree · src/ui/hypothesis-waiting-ui.ts hwr-keeps, hwr-version-note · src/ui/hypothesis-wait-ui.ts researchHypothesisUnlinkOthers (ne u verze bez vazby) · research c769f2eb export.ts (rozhodnuté/zrušené pickableInApp s hypothesisPick) · karta: app 7a222325 src/research-hypothesis-card.ts variantNote (noLink jen když hypothesisChoiceKeepsTree → hypoKeepsTree; hypoNoLinkNote zrušen) · CHANGELOG.cs.md 3.27.0 · 3.28.0: app:cd0030b0 src/ui/hypothesis-waiting-ui.ts hypothesisAcceptHeadEl (input checkbox, indeterminate, aria-checked mixed; all → odznačí; null bez návrhu nebo acceptSelectionFull a ne vše) · src/section-search-filter.ts bulkBoxState · strings.ts research.hypoSelectAll, live.bulkSelectFound · spec 083 K2.2, D3 v ZADANI_UIX_hledani-v-prehledu -->

<a id="S3.6"></a>
## S3.6 Prohledáno

Oddíl **Prohledáno** je tabulka hledání, která výzkum k osobě zapsal: **Záznam**, **Roky**, **Výsledek**
(*nalezeno* / *nic*). Řadí se podle prvního roku. Patří sem hledání z úkolů, jejichž předmětem osoba je.

- **Hranice:** výzkum rozlišuje víc výsledků, než aplikace ukáže. *nalezeno* je jen nalezený záznam. Všechno
  ostatní, i hledání zčásti nebo bez závěru, je *nic*. Co je hledání bez výsledku, popisuje
  [R3.6](R3-verification-and-citation.md#R3.6).
- **Ovládání:** aplikace: jen čtení. Terminál: hledání zapisuje agent.
- **Platí od:** aplikace 3.4.0 s výzkumem 1.6.0

<!-- zdroj: app:src/ui/person-research-ui.ts (Prohledáno) · src/ged-parser.ts _STROM_SEARCHED (TITL, DATE, RESN, _AT) · research:src/gedcom/export.ts:760-805 RESN found|none · strings.ts research.searched*, found, none -->

<a id="S3.7"></a>
## S3.7 Oddíl Co ví výzkum v panelu výzkumu

Panel výzkumu má oddíl **Co ví výzkum** se souhrnem „3 rozpory · 1 hypotéza“. Má řádek pro každý otevřený rozpor
(„Marie Vlková · narození: 1790 × 1791“) a pak pro každou otevřenou hypotézu („Marie Vlková · Hypotéza:
Otec z Horákova mlýna“). Klik otevře dialog osoby u daného rozporu nebo hypotézy.

- **Hranice:**
  - panel je vidět jen při živém sledování výzkumu, který neskončil a patří k otevřenému rodokmenu
    ([S4](S4-research-from-the-app.md));
  - bez otevřených rozporů a hypotéz oddíl není.
- **Ovládání:** aplikace: panel výzkumu, oddíl **Co ví výzkum**.
- **Platí od:** aplikace 3.5.0
- **Od aplikace 3.28.0:** v **Přehledu výzkumu** má oddíl nahoře štítky **Vše**, **Rozpory** a **Hypotézy**
  s počty, jen když jsou otevřené rozpory i hypotézy; jinak štítky nejsou. **Vše** ukáže rozpory nahoře
  a hypotézy pod nimi. Hromadné přijetí hypotéz ([S3.5.2](#S3.5.2)) stojí nad hypotézami (ve **Vše**
  i v **Hypotézy**), v **Rozpory** není; **Vybrat vše s návrhem** platí pro zobrazené hypotézy. Volba platí do
  zavření Přehledu, pak je zase **Vše**; nikam se neukládá. Od 10 řádků jde v oddílu hledat ([S3.7.1](#S3.7.1)).

<!-- zdroj: app:src/ui/research-overview-ui.ts appendOverviewKnows · strings.ts live.knowsTitle, live.hypothesisRow · commit 228ac6a · 3.28.0: app 4ad34832 (8a10387e) src/knows-kind.ts knowsKindChoice (štítky jen s rozpory i hypotézami), knowsKindShows · src/ui/research-overview-ui.ts appendOverviewKnows (rozpory první, hlavička přijetí nad hypotézami, v Rozporech žádná; knowsKind = 'all' při zavření), knowsKindChips · strings.ts live.knowsKindAll/Con/Hyp · spec 052 K3.1, K3.2 · ZADANI_DEV_fronta-hledani §3 -->

<a id="S3.7.1"></a>
### S3.7.1 Hledání v Co ví výzkum

V oddílu **Co ví výzkum** v **Přehledu výzkumu** je pole **Hledat osobu, rozpor, hypotézu…**. Platí pro něj totéž
co pro hledání v **Čeká na vyřízení** ([S4.4.2](S4-research-from-the-app.md#S4.4.2)): hledá aplikace sama, hned při
psaní, i bez sledování, když výzkum neběží, i v okně Přehledu; každé slovo, bez ohledu na velká písmena
a diakritiku.

- **Kdy pole je:** v rozbaleném oddílu s 10 a více řádky (otevřené rozpory a hypotézy). S napsaným textem pole
  zůstane, i když řádků ubude.
- **Co se najde:**
  - rozpor podle jména a čísla osoby (`P47`), údaje a hodnot, jak je řádek ukazuje (třeba rok `1791`);
  - hypotéza podle jména a čísla osoby, názvu a čísla hypotézy (`H22`, samotné `22`).
- **Hranice:**
  - hledání se kombinuje se štítky **Vše**, **Rozpory** a **Hypotézy** ([S3.7](#S3.7)): štítky ukazují počty
    nalezených, štítek bez shody je čárkovaný a jde dál zvolit;
  - „Nalezeno n z m“, **Nic nenalezeno.**, „V druhu Hypotézy nic nenalezeno.“ s **Hledat ve všech druzích**
    a **Zrušit hledání** jako v **Čeká na vyřízení**;
  - shoda čísla hypotézy nebo osoby má na řádku jantarový štítek;
  - přijetí návrhů najednou ([S3.5.2](#S3.5.2)): **Vybrat nalezené s návrhem (n)** vybere jen nalezené hypotézy.
    Vybrané mimo hledání zůstanou vybrané, pata řekne „Vybráno n, z toho m mimo hledání.“ s **Odznačit mimo
    hledání**; **Přijmout návrhy (n)** počítá všechny vybrané;
  - **Ověřování** pod seznamem se hledáním nemění;
  - sbalený oddíl s hledáním má v nadpisu lupu a hledaný text; ×, Escape, ↓, platnost do zavření Přehledu a telefon
    jako v [S4.4.2](S4-research-from-the-app.md#S4.4.2).
- **Ovládání:** aplikace: **Přehled výzkumu → Co ví výzkum**, pole hledání.
- **Platí od:** aplikace 3.28.0

<!-- zdroj: app:cd0030b0 src/knows-search.ts knowsSearchSource (jméno, P…, údaj a hodnoty rozporu, název hypotézy, H…), knowsSearchDoc (pn, hn), knowsSearchIndex · src/ui/research-overview-ui.ts appendOverviewKnows (fieldVisible na řádky, knowsKindChoice + chipCount, appendSearchOutcome s knowsKindCon/Hyp, hypoSearch, hypothesisKnowsAccept, searchHitTag h a p, treeVerifyBlock beze změny) · src/ui/hypothesis-waiting-ui.ts hypothesisAcceptHeadEl, hypothesisAcceptFootEl · src/section-search-match.ts, src/section-search-filter.ts, src/ui/section-search-view.ts (jako S4.4.2) · strings.ts live.knowsSearchPlaceholder, knowsSearchAria, sectionSearchFound, sectionSearchNoneKind, sectionSearchAllKinds, bulkSelectFound, bulkSelectedHidden, bulkDeselectHidden, knowsKindAll/Con/Hyp · e2e/overview-knows-search.spec.ts · CHANGELOG.cs.md 3.28.0 (e540e4b5) · spec 083 K2.1, K2.2 -->

<a id="S3.7.2"></a>
### S3.7.2 Domy v Co ví výzkum

Ve stromu s čísly domů končí oddíl **Co ví výzkum** v **Přehledu výzkumu** pruhem **Domy**. Má řádek pro každý dům
stromu, o kterém výzkum něco ví ([S10](S10-houses.md)): „Bělokamen čp. 16 · 4 držitelé · 7 obyvatel · podoba
známá“.

- **Řádek:** část s nulou chybí; „podoba známá“ jen od výzkumu, který podobu domu hlásí. Dům, o kterém výzkum nic
  neví (žádný zápis ani podoba), řádek nemá; dům výzkumu, ke kterému vedou dva domy stromu, je jen jednou. Řádky jdou
  v pořadí domů stromu (obec, číslo).
- **Klik** na řádek otevře stránku domu ([S10.3](S10-houses.md#S10.3)). **Co nevíme: 3 ›** vedle otevře stránku domu
  na oddílu, co se o domě neví.
- **Pruh** je vždy poslední, ať je oddíl seskupený jakkoli ([S3.7.3](#S3.7.3)). Souhrn oddílu počítá i domy („3 rozpory · 1 hypotéza ·
  2 domy“). Štítky ([S3.7](#S3.7)) mají i **Domy**, když je v oddílu aspoň druh vedle domů; **Vše** ukáže domy
  na konci. S **Domy** se hromadné přijetí hypotéz nenabízí.
- **Hledání** ([S3.7.1](#S3.7.1)) najde dům podle obce a čísla, staršího čísla (stromu, spojeného ručně i výzkumu)
  a jména domu.
- **Okno Přehledu:** pruh, souhrn i hledání jsou stejné i v **Přehledu výzkumu** v samostatném okně ([S4.1.6](S4-research-from-the-app.md#S4.1.6)). Klik na dům
  tam otevře jeho stránku v hlavním okně; nové načtení domů výzkumu se okna týká také.
- **Hranice:** strom bez čísel domů a výzkum bez domů (most bez funkce `house`) pruh nemají.
- **Ovládání:** aplikace: **Přehled výzkumu → Co ví výzkum → Domy**.
- **Platí od:** aplikace 3.33.0 („podoba známá“ s výzkumem 1.38.0)

<!-- zdroj: app:dd498b1f src/knows-houses.ts houseKnowsSomething (look nebo počet > 0), knowsHouseRows (řádek GET /houses s id, jednou, pořadí domů stromu; words starší čísla a jméno), knowsHouseParts (0 vynechána) · src/knows-kind.ts KNOWS_ROW_KINDS con/hyp/house, knowsKindChoice (štítky od 2 druhů) · src/knows-search.ts house · src/ui/research-overview-ui.ts appendOverviewKnows (KNOWS_HOUSES_BAND poslední, knowsSum s domy, accept null u house), unknown → stránka domu · strings.ts live.knowsHouses, knowsHousesBandAria, knowsHouseHolders, knowsHouseResidents, knowsHouseLook, knowsHouseUnknown, knowsSum · app:a82334f1 src/windows/overview-window.ts extras.houses, src/ui/overview-window-view.ts, src/ui/house-state-ui.ts (open-house, unknown; nové načtení oznámí oknu) · app:385cce37 src/house-bridge.ts summary.located, summary.look (house.located, house.lookKnown; starší výzkum = neznámo) · research:3bfe7c4f src/core/houses.ts, src/core/live.ts (summary.located, summary.look; /status house.located, house.lookKnown) · spec 145 T9 §7 -->

<a id="S3.7.3"></a>
### S3.7.3 Seskupit Co ví výzkum

Rozpory a hypotézy v oddílu **Co ví výzkum** v **Přehledu výzkumu** jdou seskupit do pásů: podle linií výzkumu,
nebo podle toho, jestli je osoba řádku ve stromu. Tlačítko **Seskupit:** se zvolenou volbou („Seskupit: Nic ▾“)
stojí v liště za štítky druhu ([S3.7](#S3.7)); když se vedle nich nevejde, zalomí se pod ně.

- **Volby:** **Nic** (výchozí: jeden seznam jako dosud), **Podle linií** a **Ve stromu a mimo strom**. Jedno
  seskupení najednou. Se zvolenou jinou volbou než **Nic** je tlačítko zvýrazněné. Na telefonu se volby otevřou
  jako list **Seskupit**.
- **Kdy volba je:** v rozbaleném oddílu s aspoň 2 řádky rozporů a hypotéz (domy se nepočítají). **Podle linií**
  jen u výzkumu s liniemi. Uložené **Podle linií** u stromu, kde linie nejsou, se ukáže jako **Nic**; uložená volba
  zůstane.
- **Podle linií:**
  - pás za každou linii výzkumu v pořadí linií výzkumu, s názvem linie (bez názvu „Linie bez názvu“); ukončená
    linie má pás s „· ukončená“;
  - řádek patří do linie své osoby stejně jako ve sloupci **Linie výzkumu** Tabulky: osoba v linii, partner osoby
    z linie, vedlejší větev přidaná k linii ([A6.7.14](A6-views.md#A6.7.14)). Řádek osoby ve více liniích je
    v každé z nich;
  - řádky bez linie (vedlejší větve nepřidané k linii, osoby mimo strom a ostatní) jsou v pásu **Bez linie**
    na konci;
  - řádek osoby mimo strom má štítek „mimo strom“, první za jantarovými štítky shody hledání.
- **Ve stromu a mimo strom:** pás **Ve stromu** a pod ním **Mimo strom**. Do **Mimo strom** patří řádek osoby,
  kterou výzkum vede jako rodinu mimo strom ([R10.4](R10-people-and-hypotheses.md#R10.4)); štítek „mimo strom“
  tu není, říká to pás. Klik na řádek otevře dialog osoby jako bez seskupení.
- **Pás:**
  - název a vpravo počet řádků; dlouhý název se zalomí a zkrátí s **víc** jako pás v **Čeká na vyřízení**
    ([S4.4](S4-research-from-the-app.md#S4.4));
  - prázdný pás není; je-li jen jeden (třeba jen **Ve stromu**), zůstane;
  - uvnitř pásu zůstává pořadí oddílu: rozpory, pak hypotézy.
- **Sbalení:** klik na pás ho sbalí nebo rozbalí. Po otevření Přehledu jsou rozbalené všechny pásy, na telefonu
  jen první. Sbalení rukou platí do zavření Přehledu. Při hledání jsou pásy rozbalené; sbalení při hledání platí jen
  pro to hledání.
- **Se štítky a hledáním:** pásy se skládají jen z řádků, které ukazují štítky druhu a hledání
  ([S3.7.1](#S3.7.1)), a počty v pásech jsou jejich počty. Hlavička hromadného přijetí návrhů
  ([S3.5.2](#S3.5.2)) stojí jednou nad prvním pásem. Pás **Domy** ([S3.7.2](#S3.7.2)) se neseskupuje a je vždy
  poslední.
- **Pamatování:** volba platí pro strom a aplikace si ji pamatuje v tomto prohlížeči i po zavření Přehledu; každý
  strom má svou, se smazáním stromu se zapomene. V okně Přehledu ([S4.1.6](S4-research-from-the-app.md#S4.1.6))
  a v druhé kartě aplikace ([A6.8.3](A6-views.md#A6.8.3)) se volba nezapíše: platí jen tam, dokud hlavní okno
  nezmění nastavení, pak platí volba uložená u stromu. Volba z hlavního okna se v okně Přehledu ukáže hned.
- **Ovládání:** aplikace: **Přehled výzkumu → Co ví výzkum → Seskupit:**.
- **Platí od:** aplikace 3.32.0

<!-- zdroj: app:bd4c02d2, 8513e1b4 src/knows-group.ts knowsGroupOptions (line jen s liniemi), knowsGroupShown (méně než 2 řádky nebo line bez linií = none, uložené se nepřepíše), knowsGroups (linie v pořadí lines, řádek v každé linii osoby, noLine poslední; tree: in, out podle research.island; prázdné vynechány), isKnowsGroup · src/ui/research-overview-ui.ts appendOverviewKnows (offerGroups = rozbaleno a rows ≥ 2, lineModel researchLinesOf, personLineIds, firstOnly = sheet a isMobile, sectionPartOpen, accept.head jednou, štítek knowsIsland jen u groupBy line, pás Domy po skupinách), knowsGroupButton (is-set, openWaitingChoice, sheet na telefonu, SettingsManager.setKnowsGroupForTree), knowsGroupsOpen.clear při zavření · src/section-search-filter.ts sectionPartOpen, toggleSectionPart · src/ui/table-view/table-research.ts personLineIds (line, partner, branch → line) · src/ui/waiting-order-ui.ts groupTitleMoreEl · src/settings.ts getKnowsGroupForTree, setKnowsGroupForTree (readOnly → localKnowsGroups), watchOtherWindows (localKnowsGroups = null), forgetLifelineDefaults (knowsGroupByTree) · src/main.ts setReadOnly (satellite, second-tab) · strings.ts live.knowsGroup, knowsGroupBtn, knowsGroupNone, knowsGroupLine, knowsGroupTree, knowsGroupNoLine, knowsGroupLineUnnamed, knowsGroupIn, knowsGroupOut, knowsIsland, knowsLineEnded, knowsGroupBandAria · strings-pl/part6.ts · e2e/research-knows-group.spec.ts · CHANGELOG.cs.md 3.32.0 · dirigent:spec/140 K1.1–K1.6, K2.1, K2.2, D1–D5, D6 · prace/1124-app-140-u4 -->
