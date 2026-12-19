<a id="S12"></a>
# S12 Práce s agentem, který ovládá obrazovku

Agent s ovládáním počítače (computer use) nebo s nástroji stránky v prohlížeči může otevírat aplikaci Strom a weby
archivů jako člověk. Strom takového agenta nehlídá ani nedoporučuje: na obrazovce ho od člověka nerozezná. Kapitola
říká, co z ručních úkolů výzkumu ([R6](R6-awaiting-action.md)) jde na obrazovce udělat a co zůstává člověku. Jak
s ovládáním počítače zachází agent výzkumu sám, říkají [R12.10](R12-where-the-agent-works.md#R12.10)
a [A9.4](A9-using-the-app.md#A9.4).

<!-- zdroj: dirigent:analyza/2026-12-14-aplikace-pro-computer-use/pruzkum.md (S3, otázka 5 „ano“), analyza/2026-12-14-spec-186-smysl/analyza.md (bod 4, doporučení C, K-docs), prace/_drobnosti/doc.md (14. 12., Milan) · research:src/agents/files.ts AGENTS.md „## When you have computer use“ -->

<a id="S12.1"></a>
## S12.1 Co Strom hlídá a co ne

`strom` odmítne příkaz vyhrazený člověku agentovi, kterého pozná: agentovi, který ho spouští ve své příkazové řádce
([R6.6](R6-awaiting-action.md#R6.6), [R12](R12-where-the-agent-works.md)). Agent, který kliká v aplikaci Strom nebo
v menu výzkumu, vypadá jako člověk a tahle zábrana na něj nedosáhne: Strom pak jedná, jako by to udělal člověk.

- **Hranice:**
  - ovládání počítače strom nevypíná ani nezapíná ([R12.10](R12-where-the-agent-works.md#R12.10));
  - pravidla archivů platí stejně i tam, kde Strom nehlídá: úroveň, tempo, „jen ručně“
    ([R9.1](R9-archives.md#R9.1)).
- **Hlídá kód:** jen příkazy `strom` od agenta, kterého pozná; na obrazovce nic.
- **Ovládání:** nic. Terminál: `strom doctor`, řádek **prohlížeč desktopových aplikací**.
- **Platí od:** výzkum 1.29.0

<!-- zdroj: research:src/cli/main.ts (def.person && isAgent → requireHuman) · src/commands/setup.ts requireHuman (okno systému, které agent nevidí) · src/core/which.ts detectAgent · R12.10 (ovládání počítače strom nehlídá) · dirigent:analyza/2026-12-14-spec-186-smysl/analyza.md bod 4 (v GUI agent vypadá jako člověk, isAgent obejde) -->

<a id="S12.2"></a>
## S12.2 Co jde na obrazovce udělat

- **Najít úkol:** odkaz `?tree=…&research=…&show=waiting&task=T…` otevře položku úkolu s detailem
  ([S1.2.1](S1-connecting-app-and-research.md#S1.2.1)). Číslo úkolu stojí na konci řádku údajů v detailu
  ([S4.4](S4-research-from-the-app.md#S4.4)) a je stejné jako ve výzkumu: `strom task list --state waiting`,
  `strom task show T…` (odkaz, kniha, čísla snímků, složka úkolu).
- **Výsledek akce:** hláška po akci sama zmizí; co se u položky udělalo, zůstane jako tichý řádek, dokud se přehled
  nezavře („Odpovězeno 14:02 · úkol se vrátil do fronty“, [S4.4](S4-research-from-the-app.md#S4.4)).
- **Snímky do složky úkolu:** soubory uložené pod číslem snímku (`40.jpg`) do složky úkolu (`inbox/<B… název
  knihy>`, **Otevřít složku** v aplikaci i v terminálu) převezme strom sám: s mostem do aplikace hned, jinak při
  dalším sezení; úkol se vrátí do fronty ([R9.6](R9-archives.md#R9.6), [R9.9](R9-archives.md#R9.9)). Jen z archivu
  s úrovní **dovoleno** ([R9.1](R9-archives.md#R9.1)).
- **Hranice:** odkaz na úkol, číslo úkolu a tichý řádek jen v aplikaci, která je má; snímky z archivu jiné úrovně
  ukládá člověk ([S12.3](#S12.3)).
- **Ovládání:** aplikace: **Čeká na vyřízení**; terminál: `strom task list --state waiting`, `strom task show T…`,
  `strom media add --inbox --waiting`.
- **Platí od:** aplikace 3.39.0 (odkaz na úkol, číslo úkolu, tichý řádek); složka úkolu od výzkumu 1.27.0

<!-- zdroj: app:4d689f7c src/deep-link.ts (task), src/ui/research-overview-ui.ts (taskNo, waitingDone), src/waiting-done.ts · research:src/core/inboxsettle.ts (soubory převzaté, až se dopíší), src/commands/tasks.ts task show, task list --state waiting · R9.9 kroky 4–5 · dirigent:prace/_drobnosti/doc.md 14. 12. („co smí: uložit snímky do složky úkolu, archivy allowed“) -->

<a id="S12.3"></a>
## S12.3 Co zůstává člověku

Tyto kroky výzkum agentovi odmítá, nebo je podmínky archivu či služby dovolují jen člověku. Na obrazovce je Strom
nezastaví, a proto zůstávají člověku:

| Krok | Proč | Kde |
|---|---|---|
| **Odpovědět** na úkol, ověření webu (**Co tam je?**), rozhodnutí rozporů a hypotéz | odpověď a rozhodnutí jsou jen člověka | [R6.6](R6-awaiting-action.md#R6.6) |
| **Zkusit znovu přes agenta** | vrátit úkol agentovi smí jen člověk | [R6.7.3](R6-awaiting-action.md#R6.7.3) |
| svolení archivu (**Svolení…**) a další souhlasy a nastavení člověka | svolení je jen člověka | [R9.2](R9-archives.md#R9.2) |
| odeslání dopisu nebo e-mailu, platba, **Odesláno** | jen na slovo člověka | [R6.6](R6-awaiting-action.md#R6.6) |
| přihlášení k webu a ověření „nejsem robot“ (CAPTCHA) | přihlášení a kontrolu chce archiv od člověka | [R9.9](R9-archives.md#R9.9) |
| snímky z archivu **jen ručně** nebo **zakázáno** a z webu jen přes prohlížeč člověka | podmínky archivu | [R9.1](R9-archives.md#R9.1) |
| snímek z pouličního panoramatu (Street View, Mapy.com) | služby stahování obrázků žádným nástrojem nedovolují | [S10.3.6](S10-houses.md#S10.3.6) |

- **Hranice:** Strom tu nic nezamyká ani nezpomaluje: agent na obrazovce tyto kroky provést může a Strom to
  nepozná.
- **Hlídá kód:** nic na obrazovce. V příkazové řádce agenta tytéž kroky `strom` odmítne
  ([S12.1](#S12.1)).
- **Ovládání:** aplikace: **Čeká na vyřízení**; terminál: menu **Co čeká**.
- **Platí od:** aplikace 3.39.0, výzkum 1.44.0

<!-- zdroj: R6.6 (jen člověk: odpověď, ověření webu, svolení, rozhodnutí; Odesláno jen na slovo člověka), R6.7.3 (task wake --retry jen člověk), R9.1 (úrovně), R9.9 (přihlášení a kontrola člověka) · research:e859671f strom help house manual (panorama: žádný nástroj) · dirigent:prace/_drobnosti/doc.md 14. 12. (co ne: odpovědi, Zkusit znovu, svolení, odeslání, přihlášení, CAPTCHA, archivy jen ručně, panoramata; Strom computer use nehlídá), analyza/2026-12-14-spec-186-smysl/analyza.md otázka 2 -->
