# Jak Strom funguje

**Čeština** · [English](../en/README.md) · [Deutsch](../de/README.md) · [Polski](../pl/README.md)

Podle čeho rozhoduje výzkum (agent a příkaz `strom`) a aplikace Strom: pravidla, přesné hranice, pořadí a místo,
kde se co ovládá. Pro genealogy a pokročilé výzkumníky. Každá kapitola a každé pravidlo má trvalé číslo, na které
jde odkazovat (např. R2.3). Pojmy vysvětluje [rejstřík pojmů](../REJSTRIK.md), všechna čísla jsou v
[rejstříku čísel](../CISLA.md).

Části R (výzkum), A (aplikace) a S (aplikace a výzkum spolu) jsou schválené a jejich čísla jsou trvalá.

## R Výzkum

- [R1 Výzkum v kostce](R1-research-in-brief.md): jak výzkum pracuje jako celek, na jedné stránce
- [R2 Linie a fronta](R2-lines-and-queue.md): na čem agent pracuje a v jakém pořadí
- [R3 Ověřování a citace](R3-verification-and-citation.md): stupně jistoty, co musí platit pro Doložené, prameny a vodítka, náboženství jako údaj
- [R4 Místa](R4-places.md): ztotožnění míst, názvy a příslušnost, co rozhoduje člověk
- [R5 Rozpory](R5-conflicts.md): jak rozpor vzniká, kdo ho rozhoduje, co agent nepřepíše
- [R6 Čeká na vyřízení](R6-awaiting-action.md): co výzkum potřebuje od člověka a kde se to vyřizuje
- [R7 Kdy a jak dlouho agent pracuje](R7-when-the-agent-works.md): sezení, časový limit, podmínka běhu, limit předplatného
- [R8 Hledání a čtení záznamů ve skenech](R8-reading-scans.md): kniha, snímky přes stahovač, čtenáři, vlastní čtení, zápis nálezu a jistota
- [R9 Archivy: co smí agent a co udělá člověk](R9-archives.md): druhy archivů, svolení, prohlížeč agenta, dávky snímků, čekání na snímky, co udělá člověk
- [R10 Osoby: ztotožnění, jména a hypotézy](R10-people-and-hypotheses.md): jmenovci, sloučení dvou záznamů, hypotézy, rodina mimo strom, jména osoby
- [R11 Podklady od uživatele](R11-material-from-the-user.md): soubory a texty od uživatele, doklad a vodítko, převzatý rodokmen, dávka z aplikace
- [R12 Kde agent pracuje a co strom hlídá](R12-where-the-agent-works.md): terminál, aplikace Claude, ChatGPT (Codex) a OpenCode, Antigravity a Grok Build, samostatný běh: co strom kde hlídá a co udělá člověk
- [R13 Nahlásit problém: `strom error`](R13-reporting-a-problem.md): jeden soubor ZIP k odeslání, co v něm je a co ne, který problém a jaký příkaz, údaje osob jen se souhlasem, agent a nahlášení problému
- [R14 Pečeť a celistvost výzkumu](R14-seal-and-integrity.md): co nesedí s pečetí a cesty dál (`strom repair`, `strom seal adopt`, `strom seal accept`), přijetí výzkumu tak, jak je, když se ztratila jeho historie, historie starší než výzkum, `strom repair` se ptá člověka a `strom repair undo`

## A Aplikace Strom

- [A1 Aplikace v kostce](A1-the-app-in-brief.md): jak aplikace pracuje jako celek, na jedné stránce
- [A2 Načtení rodokmenu (GEDCOM)](A2-loading-a-family-tree.md): co se ze souboru GEDCOM načte, co ne, QUAY, značky `_STROM`, opakovaný import
- [A3 Doložení v aplikaci](A3-evidence-in-the-app.md): prameny, citace, výřezy, přílohy, materiály a kde chybí doklady
- [A4 Rody a příjmení](A4-surnames-and-families.md): rod a zakladatel, přivdaní, ženské tvary příjmení, hledání jmen
- [A5 Kontrola stromu](A5-tree-check.md): co aplikace ve stromu hlídá, s jakými prahy, a Není chyba
- [A6 Pohledy a výběr osob](A6-views.md): Rodina, pořadí sňatků, Potomci, Časová osa, Vějíř, Mapa, rod v pohledu, Tabulka, pohled v samostatném okně a průlet stromem, fotkami a domy
- [A7 Kniha, stránky a export](A7-book-pages-and-export.md): kniha rodu, stránky, uložené HTML, darovat rodokmen osoby, rozsah exportu Rodokmen osoby
- [A8 Sloučení stromů](A8-merging-trees.md): průvodce sloučením souboru, stromu nebo výběru do stromu, párování osob, historie a odvolání sloučení
- [A9 Ovládání aplikace](A9-using-the-app.md): kde co je, čitelné názvy prvků, úpravy při sledování výzkumu, agent v aplikaci, dolní lišta na telefonu a tabletu, klávesové zkratky, režim prohlížení
- [A10 Jedna událost u více osob](A10-shared-events.md): společná událost domácnosti (Spolu s), Sjednotit, Spojit do jedné události, kmotři a svědci v životě osoby, sloučení a starší stromy
- [A11 Seznamy osob](A11-lists-of-people.md): pevný, automatický a pracovní seznam, pravidla, vlastní pravidlo z podmínek, rodina osoby, šablony seznamů, Udržovat podle pravidla, Zmrazit, ruční řazení, Přidat do seznamu, Uložit jako seznam, údaj „přidáno“, odškrtávání hotových, export seznamu
- [A12 Portrét a fotka svazku](A12-portrait-and-couple-photo.md): editor výřezu portrétu, originál se štítkem Portrét, Upravit výřez, Jako portrét…, fotka svazku a portréty z ní, kde se ukážou, export, GEDCOM a verze dat 24
- [A13 Statistiky stromu](A13-tree-statistics.md): okno Statistiky, témata, rozsah a období narození, proklik do Tabulky, export CSV, domy
- [A14 Správa stromů a změna struktury](A14-trees-and-structure.md): Správa stromů, rozpracovaná sloučení, Změnit strukturu…, nový strom z výběru, kopie celého stromu, rozdělení, spojení do jiného stromu

## S Aplikace a výzkum spolu

- [S1 Propojení aplikace a výzkumu](S1-connecting-app-and-research.md): most výzkumu, druhy stromů, sledování živě, verze
- [S2 Úpravy z aplikace ve výzkumu](S2-edits-from-the-app.md): kdy a co se posílá, co výzkum zapíše (i pořadí sňatků) a co nepřijme
- [S3 Co ví výzkum](S3-what-the-research-knows.md): rozpory, hypotézy, prohledáno, domy, seskupení a Nad osobou v aplikaci
- [S4 Výzkum řízený z aplikace](S4-research-from-the-app.md): panel a přehled výzkumu, deník výzkumu, fronta, linie, akce do terminálu
- [S5 Výzkum z jiného zařízení](S5-phone.md): telefon, tablet nebo další počítač v domácí síti s výzkumem v aplikaci Strom; zapnutí, párování, co jde ze zařízení, agent, bez spojení, aktualizace, soukromí; stránka telefonu
- [S6 Strom z jiného programu](S6-tree-from-another-program.md): rodokmen z MyHeritage, Gramps, FamilySearch a programů pro Windows: co se načte, značky spolehlivosti, údaje z rodokmenu jako vodítka, karta Co teď, zálohy, export zpět, opakovaný import, e-mail osoby jako kontakt, údaje z rodokmenu ○○ i ve výzkumu a otázka „Přišlo to z rodokmenu?“
- [S7 Spolehlivost údajů a ověření podle originálů](S7-reliability-and-verification.md): značky u údajů a na kartičce, Ověřit u údaje, u osoby a ve stromu, ověřování ve frontě výzkumu, Potvrdit podle skenu, co jde s mostem a bez něj
- [S8 Kde jsou data](S8-where-the-data-are.md): co je jen v prohlížeči, co je ve výzkumu a v Archivu Stromu, fotky a přílohy stromu ve výzkumu, ukazatel Jen v prohlížeči, fotky, které se nepodařilo načíst, balík a odebrání stromu
- [S9 Vyzkoušet na ukázce](S9-trying-the-sample.md): ukázka z webu a ze souboru bez instalace, štítek Ukázka, novější ukázka, malá ukázka bez sítě, ukázkový výzkum `strom demo` a jeho smazání
- [S10 Domy](S10-houses.md): dům podle obce a čísla, čísla v čase, okno Domy a stránka domu, mapa a poloha, vyžádání historie domu, nastavení Historie domů, jak agent zkoumá dům, podoba domu a fotky ve výstupech, dohledání portrétu domu, poloha domu před obrázkem, obrázky pro soukromé použití, vlastní rešerše, rozhovor o domě, domy v knize a ve stránkách, poloha domu ve výstupech, vyprávění o domě, příkazy `strom house`
- [S11 Ochrana žijících osob](S11-protecting-living-people.md): kdo je žijící, režimy ochrany, výchozí ochrana z Nastavení, výstupy ven a pro sebe, chráněný soubor a jeho import, `strom export gedcom --living`
- [S12 Práce s agentem, který ovládá obrazovku](S12-an-agent-that-controls-the-screen.md): co Strom u agenta na obrazovce hlídá a co ne, odkaz na úkol, snímky do složky úkolu, co zůstává člověku

Licence: [CC BY 4.0](../LICENSE). Texty je možné sdílet a upravovat s uvedením zdroje.
