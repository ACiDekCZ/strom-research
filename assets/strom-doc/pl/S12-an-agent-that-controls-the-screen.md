<a id="S12"></a>
# S12 Praca z agentem, który steruje ekranem

Agent ze sterowaniem komputerem (computer use) albo z narzędziami strony w przeglądarce może otwierać aplikację Strom
i strony archiwów jak człowiek. Strom takiego agenta nie pilnuje ani nie poleca: na ekranie nie odróżni go od
człowieka. Rozdział mówi, co z ręcznych zadań badania ([R6](R6-awaiting-action.md)) da się zrobić na ekranie, a co
pozostaje człowiekowi. Jak ze sterowaniem komputerem obchodzi się sam agent badania, mówią
[R12.10](R12-where-the-agent-works.md#R12.10) i [A9.4](A9-using-the-app.md#A9.4).

<!-- zdroj: dirigent:analyza/2026-12-14-aplikace-pro-computer-use/pruzkum.md (S3, otázka 5 „ano“), analyza/2026-12-14-spec-186-smysl/analyza.md (bod 4, doporučení C, K-docs), prace/_drobnosti/doc.md (14. 12., Milan) · research:src/agents/files.ts AGENTS.md „## When you have computer use“ -->

<a id="S12.1"></a>
## S12.1 Czego Strom pilnuje, a czego nie

`strom` odrzuci polecenie zastrzeżone dla człowieka agentowi, którego rozpozna: agentowi, który uruchamia je w swoim
wierszu poleceń ([R6.6](R6-awaiting-action.md#R6.6), [R12](R12-where-the-agent-works.md)). Agent, który klika
w aplikacji Strom albo w menu badania, wygląda jak człowiek i ta zapora do niego nie sięga: Strom działa wtedy tak,
jakby zrobił to człowiek.

- **Granice:**
  - sterowania komputerem strom nie wyłącza ani nie włącza ([R12.10](R12-where-the-agent-works.md#R12.10));
  - zasady archiwów obowiązują tak samo także tam, gdzie Strom nie pilnuje: poziom, tempo, „tylko ręcznie”
    ([R9.1](R9-archives.md#R9.1)).
- **Pilnuje kod:** tylko polecenia `strom` od agenta, którego rozpozna; na ekranie nic.
- **Obsługa:** nic. Terminal: `strom doctor`, wiersz **przeglądarka aplikacji desktopowych**.
- **Obowiązuje od:** badanie 1.29.0

<!-- zdroj: research:src/cli/main.ts (def.person && isAgent → requireHuman) · src/commands/setup.ts requireHuman (okno systému, které agent nevidí) · src/core/which.ts detectAgent · R12.10 (ovládání počítače strom nehlídá) · dirigent:analyza/2026-12-14-spec-186-smysl/analyza.md bod 4 (v GUI agent vypadá jako člověk, isAgent obejde) -->

<a id="S12.2"></a>
## S12.2 Co można zrobić na ekranie

- **Znaleźć zadanie:** odnośnik `?tree=…&research=…&show=waiting&task=T…` otworzy pozycję zadania ze szczegółami
  ([S1.2.1](S1-connecting-app-and-research.md#S1.2.1)). Numer zadania stoi na końcu wiersza danych w szczegółach
  ([S4.4](S4-research-from-the-app.md#S4.4)) i jest taki sam jak w badaniu: `strom task list --state waiting`,
  `strom task show T…` (odnośnik, księga, numery skanów, folder zadania).
- **Wynik akcji:** komunikat po akcji sam zniknie; to, co zrobiono przy pozycji, zostaje jako dyskretny wiersz, dopóki
  przegląd nie zostanie zamknięty („Odpowiedziano 14:02 · zadanie wróciło do kolejki”,
  [S4.4](S4-research-from-the-app.md#S4.4)).
- **Skany do folderu zadania:** pliki zapisane pod numerem skanu (`40.jpg`) w folderze zadania (`inbox/<B… tytuł
  księgi>`, **Otwórz folder** w aplikacji i w terminalu) strom przejmie sam: z mostem do aplikacji od razu, inaczej
  przy następnej sesji; zadanie wraca do kolejki ([R9.6](R9-archives.md#R9.6), [R9.9](R9-archives.md#R9.9)). Tylko
  z archiwum z poziomem **dozwolone** ([R9.1](R9-archives.md#R9.1)).
- **Granice:** odnośnik do zadania, numer zadania i dyskretny wiersz tylko w aplikacji, która je ma; skany z archiwum
  innego poziomu zapisuje człowiek ([S12.3](#S12.3)).
- **Obsługa:** aplikacja: **Czeka na załatwienie**; terminal: `strom task list --state waiting`, `strom task show T…`,
  `strom media add --inbox --waiting`.
- **Obowiązuje od:** aplikacja 3.39.0 (odnośnik do zadania, numer zadania, dyskretny wiersz); folder zadania od badania
  1.27.0

<!-- zdroj: app:4d689f7c src/deep-link.ts (task), src/ui/research-overview-ui.ts (taskNo, waitingDone), src/waiting-done.ts · research:src/core/inboxsettle.ts (soubory převzaté, až se dopíší), src/commands/tasks.ts task show, task list --state waiting · R9.9 kroky 4–5 · dirigent:prace/_drobnosti/doc.md 14. 12. („co smí: uložit snímky do složky úkolu, archivy allowed“) -->

<a id="S12.3"></a>
## S12.3 Co pozostaje człowiekowi

Tych kroków badanie agentowi odmawia albo warunki archiwum czy serwisu pozwalają na nie tylko człowiekowi. Na ekranie
Strom ich nie zatrzyma i dlatego pozostają człowiekowi:

| Krok | Dlaczego | Gdzie |
|---|---|---|
| **Odpowiedz** na zadanie, sprawdzenie strony (**Co tam jest?**), rozstrzygnięcie sprzeczności i hipotez | odpowiedź i decyzja należą tylko do człowieka | [R6.6](R6-awaiting-action.md#R6.6) |
| **Spróbuj ponownie przez agenta** | zwrócić zadanie agentowi może tylko człowiek | [R6.7.3](R6-awaiting-action.md#R6.7.3) |
| zgoda archiwum (**Zgoda…**) i inne zgody i ustawienia człowieka | zgoda należy tylko do człowieka | [R9.2](R9-archives.md#R9.2) |
| wysłanie listu lub e-maila, płatność, **Wysłano** | tylko na słowo człowieka | [R6.6](R6-awaiting-action.md#R6.6) |
| logowanie na stronie i sprawdzenie „nie jestem robotem” (CAPTCHA) | logowania i sprawdzenia archiwum wymaga od człowieka | [R9.9](R9-archives.md#R9.9) |
| skany z archiwum **tylko ręcznie** lub **zakazane** oraz ze strony tylko przez przeglądarkę człowieka | warunki archiwum | [R9.1](R9-archives.md#R9.1) |
| zrzut z panoramy ulicy (Street View, Mapy.com) | serwisy nie pozwalają pobierać zdjęć żadnym narzędziem | [S10.3.6](S10-houses.md#S10.3.6) |

- **Granice:** Strom niczego tu nie blokuje ani nie spowalnia: agent na ekranie może te kroki wykonać, a Strom tego
  nie rozpozna.
- **Pilnuje kod:** nic na ekranie. W wierszu poleceń agenta te same kroki `strom` odrzuci ([S12.1](#S12.1)).
- **Obsługa:** aplikacja: **Czeka na załatwienie**; terminal: menu **Co czeka**.
- **Obowiązuje od:** aplikacja 3.39.0, badanie 1.44.0

<!-- zdroj: R6.6 (jen člověk: odpověď, ověření webu, svolení, rozhodnutí; Odesláno jen na slovo člověka), R6.7.3 (task wake --retry jen člověk), R9.1 (úrovně), R9.9 (přihlášení a kontrola člověka) · research:e859671f strom help house manual (panorama: žádný nástroj) · dirigent:prace/_drobnosti/doc.md 14. 12. (co ne: odpovědi, Zkusit znovu, svolení, odeslání, přihlášení, CAPTCHA, archivy jen ručně, panoramata; Strom computer use nehlídá), analyza/2026-12-14-spec-186-smysl/analyza.md otázka 2 -->
