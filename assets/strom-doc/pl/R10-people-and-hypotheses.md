<a id="R10"></a>
# R10 Osoby: identyfikacja, imiona i hipotezy

Jak badanie rozpoznaje, że wpis należy do poszukiwanej osoby, co robi z dwoma wpisami jednej osoby, jak prowadzi
konkurujące wyjaśnienia (hipotezy) i jak zapisuje imiona i nazwiska oraz osoby, które wpis wymienia. Opisuje badanie
1.27.0 i aplikację Strom 3.23.0; zmiany z nowszej wersji mają przy sobie jej numer. Przy zasadach rozróżnia się, czego **pilnuje kod**, a co jest tylko **zasadą
metodyki**.

<a id="R10.1"></a>
## R10.1 Imiennik to nie poszukiwana osoba

Wpis należy do poszukiwanej osoby tylko wtedy, gdy wskazuje ją coś więcej niż imię i nazwisko. Dwie osoby o tym samym
imieniu i nazwisku w jednej wsi to rzecz zwyczajna.

- **Tylko metodyka:**
  - osobę wyznacza rok, miejsce, numer domu, zawód, mąż lub żona i rodzice. Większość przypadków rozstrzyga nazwisko
    rodowe matki;
  - dwa wpisy, które temu samemu imieniu i nazwisku dają innych rodziców (inną matkę), to **dwie osoby**, także w tym
    samym domu i z tym samym imieniem ojca. Różnicy nie tłumaczy się błędem pisarza i nie rozstrzyga się jej większością
    ([R5.1.1](R5-conflicts.md#R5.1.1));
  - poszukiwana osoba to ta, którą wymienia wpis o jej własnej rodzinie. Pozostałe to osobne osoby;
    „ta sama kobieta?” to hipoteza ([R10.3](#R10.3)) z tym, co by ją rozstrzygnęło;
  - źródło spoza ksiąg metrykalnych (gazeta, księga adresowa, internet): wystarczy, gdy zgadza się imię i nazwisko,
    miejsce i czas **oraz jeszcze jedna dana** (dom, zawód, mąż lub żona, wiek, krewny). W przeciwnym razie hipoteza.
- **Dlaczego:** dwie osoby o tym samym imieniu i nazwisku w jednej wsi to rzecz zwyczajna; nazwisko rodowe matki
  rozstrzyga większość przypadków (metodyka).
- **Obsługa:** terminal (agent). Aplikacja pokazuje hipotezy przy osobie w **Co wie badanie → Hipotezy**
  ([S3.5](S3-what-the-research-knows.md#S3.5)).
- **Obowiązuje od:** badanie 1.0.0; źródło spoza ksiąg metrykalnych 1.10.0

<!-- zdroj: research:assets/method/core.md "A namesake is not your person" · research:assets/method/link.md krok 4 "Identify" · research:assets/method/enrich.md "Your person, not a namesake" (od v1.10.0) -->

<a id="R10.2"></a>
## R10.2 Dwa wpisy jednej osoby: scalenie

Gdy okaże się, że dwa wpisy w badaniu to jedna osoba, scala się je. Drugi wpis nie znika: zostaje wycofany z notatką,
z którą osobą go scalono.

- **Pilnuje kod** (`strom person merge <zostaje> <drugi> --reason "…"`):
  - scalenie wymaga powodu;
  - imiona i nazwiska, dane, notatki, rodziny i wszystkie odwołania (zadania, hipotezy, chrzestni…) przechodzą na
    osobę, która zostaje;
  - dane się nie scalają: dwa urodzenia po scaleniu to nadal dwa urodzenia. strom zwraca uwagę, które dane są teraz
    podwójnie; lepszą zachowuje się z cytatem, drugą wycofuje się z powodem;
  - odmawia scalenia osób różnej płci (gdy żadna nie ma płci nieznanej), partnerów jednej rodziny, przodka
    z potomkiem i osób z **innymi rodzicami**. Gdy to ci sami rodzice w dwóch wpisach, najpierw scala się rodziny
    (`strom family merge`).
- **Tylko metodyka:** osobę z przejętego drzewa genealogicznego, która jest już w badaniu badana, scala się **do**
  badanej osoby; ta zachowuje swoje dowody ([R11.3](R11-material-from-the-user.md#R11.3)).
- **Dlaczego:** strom nigdy nie wybiera po cichu między dwiema danymi: która obowiązuje, rozstrzyga dowód. Drugą
  wycofuje się z powodem, więc zostaje widoczne, co gdzie stało.
- **Obsługa:** terminal: `strom person merge`, `strom family merge`. Możliwe duplikaty w drzewie zgłasza aplikacja
  w Kontroli drzewa ([A5.6](A5-tree-check.md#A5.6)).
- **Obowiązuje od:** badanie 1.0.0

<!-- zdroj: research:src/commands/people.ts person merge (description, SINGLE_KINDS) · research:src/core (mergePersons: merge.needs-reason, sex, partners, ancestor, different birth parents) · research:assets/method/intake.md krok 5 -->

<a id="R10.3"></a>
## R10.3 Hipoteza: konkurujące wyjaśnienia

Gdy akty dopuszczają więcej wyjaśnień (czyje to dziecko, czy to dwa wpisy jednej osoby, czy to małżeństwo), badanie
nie wybiera po cichu. Zapisuje hipotezę: pytanie i jego wersje A, B, C… z tym, co przemawia za każdą, a co przeciw.

- **Pilnuje kod:**
  - hipoteza ma co najmniej dwie wersje i dotyczy co najmniej jednej osoby lub wpisu (`--about`);
  - litera wersji należy do jednego twierdzenia na zawsze. Nowe twierdzenie dostaje kolejną wolną literę, użytej
    litery nie używa się ponownie. Wersję można dodać tylko do otwartej hipotezy;
  - wersja może powiedzieć, co by połączyła: dziecko z rodziną lub rodzicami, dwa wpisy jednej osoby, parę,
    rodzeństwo. W drzewie nic się przez to nie łączy; połączenie zapisuje się dopiero po rozstrzygnięciu hipotezy.
- **Tylko metodyka:** to, co by hipotezę rozstrzygnęło, jest zadaniem (`strom task add … --about H…`), a nie dygresją
  w innym zadaniu. Połączenie wersji zapisuje się tylko wtedy, gdy twierdzenie mówi o nim bez wątpliwości; imiennik
  zostaje poza nim.
- **Obsługa:** terminal: `strom hypothesis add "<pytanie>" --about P… --variant "…" --variant "…"`,
  `hypothesis argue`, `hypothesis variant`, `hypothesis link`, `hypothesis show`, `hypothesis list`. Aplikacja pokazuje
  wersje i pozwala je narysować w drzewie tylko w widoku ([S3.5](S3-what-the-research-knows.md#S3.5),
  [S3.5.1](S3-what-the-research-knows.md#S3.5.1)).
- **Obowiązuje od:** badanie 1.0.0; połączenia wersji i nowa wersja otwartej hipotezy 1.14.0

<!-- zdroj: research:src/commands/analysis.ts hypothesis add ("at least two --variant", "--about is required"), variant (VARIANT_LABEL, nextLabel, "a letter is never used twice"), link (description) · research:assets/method/core.md "Say what a hypothesis would connect" -->

<a id="R10.3.1"></a>
### R10.3.1 Rozstrzygnięcie hipotezy

Hipotezę rozstrzyga się na rzecz jednej wersji albo porzuca, gdy żadnej nie da się rozstrzygnąć. Kto ją rozstrzyga,
określa wybór badania ([R10.3.2](#R10.3.2)): **Rozstrzyga AI** (agent rozstrzyga sam, tylko na podstawie cytowanego
aktu; domyślnie, gdy wybór nie jest zapisany) albo **Rozstrzyga człowiek** (agent tylko proponuje rozstrzygnięcie).
Człowiek rozstrzyga w terminalu albo w aplikacji Strom wyborem wersji, który potwierdzi terminal badania
([R10.3.3](#R10.3.3)).

- **Pilnuje kod:**
  - przy **Rozstrzyga człowiek** rozstrzygnięcie to krok człowieka. Gdy `strom hypothesis decide` uruchomi agent
    (także wewnątrz `strom batch`), strom je odrzuca;
  - agent proponuje rozstrzygnięcie: wersję i tekst rozstrzygnięcia (`strom hypothesis propose`) albo porzucenie
    (`--abandon`). Nowa propozycja zastępuje poprzednią. Na odpowiedź się nie czeka, praca idzie dalej;
  - propozycja czeka w **Co czeka** w grupie **Hipotezy do rozstrzygnięcia** ([R6.3.4](R6-awaiting-action.md#R6.3.4)):
    człowiek rozstrzyga zgodnie z propozycją, inaczej (inna wersja albo żadna, z powodem) albo zostawia hipotezę bez
    zmian. Nieprzyjęta propozycja zostaje w notatce hipotezy;
  - przy **Rozstrzyga człowiek** w tej samej grupie czeka też otwarta hipoteza bez propozycji, w terminalu i w
    aplikacji Strom, która rozstrzyga hipotezy ([S3.5.2](S3-what-the-research-knows.md#S3.5.2)): człowiek rozstrzyga
    ją sam (wersja albo żadna) albo zostawia ją otwartą. Hipoteza zostawiona otwarta pojawi się w Co czeka znowu, gdy
    agent zaproponuje, jak ją rozstrzygnąć;
  - rozstrzygnięcie i propozycja wymagają tekstu rozstrzygnięcia (`--decision`); porzucenie to `--abandon`;
  - hipotezę, której wersje mówią, co by połączyły, rozstrzyga się i proponuje tylko z podaną wersją (`--variant B`).
    Bez niej strom odrzuca i niczego nie zapisuje;
  - rozstrzygnąć ponownie (także ponownie zaproponować) można tylko z powodem (`--reason`). Poprzednie rozstrzygnięcie
    zostaje w notatce hipotezy, także z tym, że rozstrzygnął je agent. Rozstrzygnięta i porzucona hipoteza oferuje
    w menu **Zmienić rozstrzygnięcie**;
  - to, co łączy rozstrzygnięcie człowieka (dziecko rodziny, para), strom zapisuje od razu, w tym samym kroku
    ([R10.3.3](#R10.3.3)). To, czego nie dało się zapisać, oraz źródła wybranej wersji, których nie cytuje żadna dana
    jej osób, agent dostaje na początku następnej pracy jako pierwsze zadanie.
- **Tylko metodyka:** agent proponuje rozstrzygnięcie, gdy akty wskazują na jedną wersję, i mówi to człowiekowi
  jednym zdaniem. Rozstrzygniętą hipotezę, którą obali nowy akt, agent proponuje ponownie z powodem. To, co agent
  wstrzymał, dopóki osoba była tylko hipotezą, zapisuje przy osobie, gdy hipoteza jest rozstrzygnięta.
- **Dlaczego:** nowe rozstrzygnięcie wymaga powodu, bo rozstrzygnięcia zmieniają się jawnie: poprzednie zostaje
  czytelne, a nowe mówi, co je zmieniło (zwykle nowy akt).
- **Obsługa:** terminal: menu `strom` → **Co czeka** → **Hipotezy do rozstrzygnięcia** → **Rozstrzygnąć zgodnie
  z propozycją**, **Rozstrzygnąć inaczej**, **Zostawić bez zmian (propozycja nieprzyjęta)**; przy otwartej hipotezie
  bez propozycji **Rozstrzygnąć**, **Zostawić otwartą**; przy rozstrzygniętej albo porzuconej **Zmienić
  rozstrzygnięcie** (tekst i powód obowiązkowe). Ten sam ekran jest w przeglądzie osoby: **Rozszerz badanie** →
  **Przegląd osoby** → **Hipotezy o osobie (n)**. Poleceniem `strom hypothesis decide H… --proposed`, `--keep-open`
  albo `--variant B --decision "…"` (ponownie z `--reason "…"`). Agent: `strom hypothesis propose H… --variant B
  --decision "…"`. Aplikacja: **Co wie badanie** → hipoteza → **Wybierz** przy wersji
  ([S3.5.2](S3-what-the-research-knows.md#S3.5.2)); ze starszym badaniem **Rozstrzygnij w badaniu**, przy
  rozstrzygniętej **Zmień w badaniu** ([S3.5](S3-what-the-research-knows.md#S3.5)).
- **Obowiązuje od:** badanie 1.0.0; wypis niezapisanych źródeł 1.12.0
- **Od badania 1.28.0:** rozstrzyga tylko człowiek, agent proponuje; podanej wersji pilnuje kod (wcześniej tylko
  metodyka). Hipotezy, które wcześniej rozstrzygnął agent, zostają takie, jakie były.
- **Od badania 1.29.0:** kto rozstrzyga, jest wyborem badania ([R10.3.2](#R10.3.2)); bez zapisanego wyboru
  rozstrzyga AI, także w badaniu założonym wcześniej. Co czeka oferuje też otwarte
  hipotezy bez propozycji (**Rozstrzygnąć**, **Zostawić otwartą**) i menu **Zmienić rozstrzygnięcie**. Do 1.28.0
  otwartej hipotezy bez propozycji w Co czeka nie było i rozstrzygało się ją tylko poleceniem `strom hypothesis
  decide`.
- **Od aplikacji 3.25.0:** **Rozstrzygnij w badaniu** i **Zmień w badaniu** w **Co wie badanie**, gdzie oferuje je
  badanie na tym komputerze.
- **Od badania 1.31.0:** powiązania rozstrzygnięcia człowieka strom zapisuje od razu; wcześniej zapisywał je agent
  podczas swojej następnej pracy. Hipotezę można rozstrzygnąć także w aplikacji Strom 3.27.0 ([R10.3.3](#R10.3.3)).

<!-- zdroj: research:src/commands/analysis.ts hypothesis propose, hypothesis decide (person: …, agentMay, --proposed, --keep-open bez návrhu → leftOpen, againNeedsReason, decidedVariant, "earlier … by the agent") · src/cli/main.ts:288 def.person && isAgent && !def.agentMay · src/commands/batch.ts (def.agentMay) · src/core/waiting.ts (hypotheses, hypothesesOpen, TERMINAL_ONLY) · src/cli/menu-waiting.ts decideHypothesis (proposed / open / decided: ui.wait.hypothesis.change) · src/cli/menu-research.ts:532 ui.review.hypotheses · src/core/hypolinks.ts decidedToRecord, sourcesNotOnPeople · src/brief/brief.ts "Decided by the user — record it on the tree first" · assets/lang/cs.json wait.group.hypotheses, ui.wait.hypothesis.*, ui.review.hypotheses · research:assets/method/core.md "The user decides a hypothesis" · assets/method/recording.md "is proposed again" · CHANGELOG.cs.md 1.28.0, 1.29.0 · research 1.28.0 = commit 94a593db · app:src/strings.ts research.decideInResearch, research.hypoChange · CHANGELOG.cs.md 3.25.0 · výzkum 1.31.0: src/core/hypolinks.ts writeDecision (vazby child/partners zvolené verze hned), decidedToRecord (zbytek agentovi), sourcesNotOnPeople (jen zvolená verze) · src/core/waiting.ts hypothesesApp (i aplikaci, priority -1 bez návrhu, !leftOpen) · commity 7a8f4b53, 8e27fa5c, 06cca755 · CHANGELOG.cs.md 1.31.0 -->

<a id="R10.3.2"></a>
### R10.3.2 Kto rozstrzyga hipotezy: człowiek czy AI

Wybór badania **Kto rozstrzyga hipotezy** określa, kto rozstrzyga hipotezę. **Rozstrzyga AI** jest domyślne: agent
rozstrzyga sam, gdy tylko cytowany akt wskazuje na jedną wersję; jego rozstrzygnięcie jest oznaczone, a człowiek może
je w każdej chwili zmienić. **Rozstrzyga człowiek**: agent tylko proponuje, a rozstrzygnięcie czeka w **Co czeka**.
Powrót do rozstrzygania przez człowieka: `strom config set hypotheses.decide person`.

W badaniu nowszym niż 1.46.0 ten sam wybór obowiązuje też dla zadań do ponownej oceny
([R2.2.5](R2-lines-and-queue.md#R2.2.5)) i nazywa się **Kto rozstrzyga hipotezy i zadania do ponownej oceny**, tak samo
w aplikacji nowszej niż 3.41.0. Wybór zapisany wcześniej dla hipotez obowiązuje też dla zadań. Przełączenie nie zmienia
niczego już rozstrzygniętego, a propozycje, które już czekają, rozstrzyga człowiek.

- **Pilnuje kod:**
  - bez zapisanego wyboru rozstrzyga AI: w nowym badaniu, w badaniu założonym wcześniej (do wersji 1.28.0 tego wyboru
    nie było), przy ustawieniach bez terminala i gdy ustawienia uruchomi agent. Zapisany wybór (**Rozstrzyga
    człowiek** i **Rozstrzyga AI**) zostaje. Przełączenie nie zmienia już rozstrzygniętych hipotez;
  - ustawienia początkowe (`strom setup`) proponują jako pierwsze **Rozstrzyga AI (zalecane)** ze zdaniem „Zalecane:
    rozstrzyga AI – badanie toczy się dalej, a hipotezy nie czekają; każde jej rozstrzygnięcie jest oznaczone i można
    je zmienić.” Enter przyjmuje je bez dalszego potwierdzenia. Wybrane **Rozstrzyga człowiek** zapisuje się, a
    kolejne `strom setup` proponuje je jako obecny wybór;
  - gdzie zapisane jest **Rozstrzyga człowiek**, **Rozstrzyga AI** włącza ponownie tylko człowiek: w terminalu, gdzie
    pytanie wyjaśnia, co to znaczy, i wymaga drugiego tak, albo w aplikacji na komputerze z badaniem po potwierdzeniu
    pytania **Czy AI ma rozstrzygać hipotezy i zadania do ponownej oceny?** (**Włącz**; aplikacja nowsza niż 3.41.0,
    badanie nowsze niż 1.46.0). Zapisany wybór można usunąć (`strom config unset hypotheses.decide`) tylko w
    terminalu, też z drugim tak, bo bez niego rozstrzyga AI. Agentowi strom odmawia obu; z telefonu ani innego
    urządzenia tego wyboru zmienić nie można. Powrót do **Rozstrzyga człowiek** jest możliwy w każdej chwili, bez
    potwierdzenia;
  - przy zapisanym **Rozstrzyga człowiek** i 10 lub więcej otwartych hipotezach drzewa aplikacja w **Co wie badanie**,
    sekcja **Hipotezy**, jednym zdaniem proponuje przełączenie: „N otwartych hipotez czeka na rozstrzygnięcie
    człowieka; przy „Rozstrzyga AI” agent rozstrzyga je sam, każdą z uzasadnieniem.” **Przełącz na „Rozstrzyga AI”**
    pokazuje to samo pytanie i po potwierdzeniu włącza wybór wprost w aplikacji; ze starszym badaniem otwiera badanie
    w terminalu, gdzie wybór potwierdza się drugim tak. **Ukryj** ukrywa propozycję dla tego badania na stałe (w tej
    przeglądarce). Propozycja jest tylko przy badaniu na tym komputerze, które zna ten wybór i oferuje link do badania
    ([S3.5](S3-what-the-research-knows.md#S3.5));
  - wybór obowiązuje dla badań na tym komputerze. Badanie może mieć własny (`--for-tree`); wybór z aplikacji zapisuje
    się tylko temu badaniu;
  - agent rozstrzyga tylko wersję, którą wspiera cytowane źródło badania (S…). Bez niego strom odrzuca i oferuje
    propozycję (`strom hypothesis propose`);
  - wersję, która dołączyłaby do drzewa gałąź 10 i więcej osób spoza drzewa, agent rozstrzyga tylko z dwoma
    cytowanymi źródłami i bez zastrzeżenia przeciw niej; inaczej tylko ją proponuje;
  - rozstrzygnięcia człowieka agent nigdy nie zmienia; gdy obali je nowy akt, proponuje je ponownie
    ([R10.3.1](#R10.3.1));
  - hipotezę, której nie da się rozstrzygnąć, agent porzuca z tekstem rozstrzygnięcia;
  - rozstrzygnięcie agenta niesie oznaczenie i dzień. Terminal: przy hipotezie **Rozstrzygnął agent (dzień).**,
    w przeglądzie zmian „H… rozstrzygnął agent: …” i „H… odłożył agent: …”. Aplikacja: **Co wie badanie** →
    **rozstrzygnął agent** z dniem i uzasadnieniem;
  - to, co łączy rozstrzygnięcie agenta, agent zapisuje w drzewie od razu;
  - gdy rozstrzygnięcie agenta zmieni człowiek, oznaczenie znika, a poprzednie rozstrzygnięcie zostaje w notatce
    hipotezy;
  - w Archiwum Strom tego wyboru nie ma.
- **Tylko metodyka:** agent mówi człowiekowi jednym zdaniem, co rozstrzygnął.
- **Obsługa:** terminal: ustawienia początkowe `strom setup`, krok **Kto rozstrzyga hipotezy – niepewne powiązania
  osób?** (tylko gdy ustawienia robi człowiek w terminalu; bez terminalu pytania nie ma i obowiązuje zapisany wybór,
  bez niego **Rozstrzyga AI**; zalecenie jest tylko tutaj, menu Ustawienia proponuje obecny wybór); menu
  **Ustawienia** → **Język, agent, model, co agent może sam, opowieści… (kreator ustawień)** → **Kto rozstrzyga
  hipotezy: …**; `strom config set hypotheses.decide person|agent [--for-tree]`, obowiązującą wartość pokazuje `strom
  config where`. Powrót do rozstrzygania przez człowieka: `strom config set hypotheses.decide person`. Aplikacja:
  **Badanie** → **Więcej** → **Badanie dla tego drzewa…** → **Kto rozstrzyga hipotezy**: **Rozstrzyga człowiek**
  zapisuje się do badania od razu, **Rozstrzyga AI** po potwierdzeniu w aplikacji (**Włącz**), ze starszym badaniem w
  jego terminalu (**Potwierdź w badaniu**). Wiersz pojawia się tylko z badaniem, które zna ten wybór. Propozycja w
  **Co wie badanie** → **Hipotezy**: **Przełącz na „Rozstrzyga AI”**, **Ukryj**.
- **Obowiązuje od:** badanie 1.29.0, aplikacja 3.25.0

<!-- zdroj (zapnutí v aplikaci): research:42170e9a src/core/live.ts POST /hypotheses, /handover/decide {confirmed} (decide.app), src/commands/setup.ts decidedInApp, src/core/device-allow.ts · app:7bfc10d2 src/ui/handover-decide-setting-ui.ts agentDecidesHere, confirmAgentDecides, person-research-ui.ts switchHypothesesOfferHere · dirigent:spec/201 K3.12 -->
<!-- zdroj (úkoly k přehodnocení): research:6a3a7d2f assets/lang/cs.json ui.setup.hypotheses, ui.settings.hypotheses, ui.link.hypotheses.agent.done · app:b2a8e554 strings.ts hypoDecideTasksTitle, hypoDecideTasksDesc, hypoDecideTasksNotRetro -->
<!-- zdroj: research:src/core/config.ts:301 hypotheses.decide (choices person|agent, tree: true), hypothesesDecide · src/commands/setup.ts:1203 requireHuman (ui.consent.hypotheses.agent), :1686 help config set · src/cli/wizard.ts 5c (ctx.interactive && !isAgent) · src/cli/menu-settings.ts:87 hypothesesStep · src/commands/analysis.ts agentMayDecide (hypothesis.user, hypothesis.evidence, hypothesis.branch), citedInSupport · src/core/kin.ts BIG_BRANCH=10, branchJoined · src/core/model.ts:730 decidedByAgent, decidedAt · src/core/changelog.ts:360 · src/core/live.ts:2039 /status.hypotheses, :4647 POST /hypotheses (person hned, agent 403 hypotheses.link) · src/core/links.ts:112 · assets/lang/cs.json ui.setup.hypotheses, ui.hypotheses.decide.*, ui.settings.hypotheses, ui.consent.hypotheses.agent, ui.wait.hypothesis.byAgent, log.hypothesis.decide.agent, log.hypothesis.abandon.agent · CHANGELOG.cs.md 1.29.0 · app:src/strings.ts research.hypoDecideTitle/Person/Agent, hypoDecideConfirm(Link), hypoByAgent, hypoReason, research.treeSettings · src/ui/research-tree-settings-ui.ts · CHANGELOG.cs.md 3.25.0 · spec 060 K1.1–K1.5, K2.1 · výchozí AI (výzkum 1.29.0): research:src/core/config.ts hypothesesDecide (=== person ? person : agent), getDefault hypotheses.decide agent · src/commands/setup.ts syncDecisions/layerChange (agent nebo unset tam, kde je person → requireHuman) · src/cli/wizard.ts 5c (was = stored === person ? 0 : 1; druhé ano jen při uloženém person; person uloženo; ui.setup.model.recommended, ui.setup.hypotheses.recommended) · src/cli/menu-settings.ts hypothesesStep (bez doporučení) · CHANGELOG.cs.md 1.29.0 „Kde nic zvoleno není, rozhoduje AI“ · spec 060 K1.9 · nabídka: app:src/ui/person-research-ui.ts HYPOTHESES_OFFER_MIN = 10, researchHypothesesOffer (HYPOTHESES_DECIDE_FEATURE, hypothesesDecide === person, isOpenHypothesis celého stromu, activeResearchLink hypotheses decide=agent), hideHypothesesOffer (localStorage na výzkum) · strings.ts research.hypoOfferAgent, hypoOfferSwitch, hypoOfferHide · spec 060 K1.6–K1.8 -->

<a id="R10.3.3"></a>
### R10.3.3 Hipoteza rozstrzygnięta w aplikacji Strom

Hipotezę, której wersje łączą tylko dziecko z rodziną albo dwie osoby jako parę albo nikogo nie łączą z drzewem
(na przykład skąd osoba przybyła), można rozstrzygnąć także w aplikacji Strom
([S3.5.2](S3-what-the-research-knows.md#S3.5.2)). Sama aplikacja niczego nie zapisuje: wybór
otwiera terminal badania, który zapyta jednym zdaniem i zapisze rozstrzygnięcie jako rozstrzygnięcie człowieka.
Powiązania wybranej wersji są w drzewie od razu.

- **Pilnuje kod:**
  - odnośnik z aplikacji niesie tylko numer hipotezy, co ma się stać (rozstrzygnąć na rzecz wersji, żadna wersja nie
    obowiązuje, zostawić otwartą, przywrócić jako otwartą, przyjąć propozycje) i literę wersji, żadnego tekstu.
    Terminal zapyta „Prośba z aplikacji Strom: rozstrzygnięcie hipotezy H0001: prawdziwy jest wariant B – …”
    i „Kontynuować?” (Enter = tak), potem o powód: „Dlaczego? (Enter = „rozstrzygnięte w aplikacji Strom: wariant B”,
    0 = bez zmian)”;
  - rozstrzygnięcie jest rozstrzygnięciem człowieka z uwagą „rozstrzygnięte w aplikacji Strom” i dniem; agent nie może
    go podjąć z aplikacji. Już rozstrzygniętą hipotezę terminal nazwie („H0001 jest rozstrzygnięta: prawdziwy jest
    wariant A …”) i zapyta o zmianę;
  - powiązania wybranej wersji strom zapisuje w tym samym kroku, z cytatem pierwszego źródła, które wspiera wersję:
    „W drzewie od razu: …”. To, czego drzewo nie przyjmie, poda jako „Nie zapisano w drzewie: …” z powodem (ma już
    rodziców biologicznych w rodzinie …; dotychczasowe powiązanie zostaje, opiera się na nim dalsza praca; powstałoby
    koło wśród przodków) i „To, czego nie zapisano w drzewie, agent wpisze podczas swojej następnej pracy.” To samo
    dotyczy rozstrzygnięcia w terminalu i w Co czeka;
  - wersja, która nikogo nie łączy, zapisuje tylko rozstrzygnięcie; potwierdzenie powie to z góry („Drzewo się nie
    zmieni.”). Terminal pominie to zdanie, gdy wybór usunąłby z drzewa powiązanie wcześniejszego rozstrzygnięcia;
  - **zmiana** na inną wersję i **żadna wersja nie obowiązuje** przy rozstrzygniętej hipotezie usuwają to, co zapisało
    poprzednie rozstrzygnięcie; **przywrócenie jako otwartej** (`--reopen`) usuwa zapis i otwiera hipotezę („Usunięto
    z drzewa: …”);
  - **dalsza praca** na powiązaniu to zmiana rodziny powiązania po zapisie (dziecko, dana, cytat, partnerzy),
    scalenie rodziny albo osób powiązania i nowa rodzina z osobami powiązania; własne dane, imiona i cytaty osób pracą
    nie są. Rozstrzygnięcia, na którego zapisie opiera się dalsza praca, nie można cofnąć: „Na tym, co rozstrzygnięcie
    hipotezy H0001 zapisało w drzewie, opiera się już dalsza praca (powiązania: 2); odnośnik go nie cofnie. Zmieni je
    wybór innego wariantu.” Przy zmianie takie powiązanie zostaje, a nowe się nie zapisuje; terminal powie to
    z góry („Dotychczasowe powiązanie zostaje w drzewie, opiera się na nim dalsza praca: …; nowe nie zostanie
    zapisane: …”), a domyślna odpowiedź to nie;
  - nie można cofnąć także rozstrzygnięcia, którego powiązania drzewo ma, ale nie zapisało ich to rozstrzygnięcie
    (na przykład zapisał je agent): „Rozstrzygnięcie hipotezy H0001 jest już zapisane w drzewie (powiązania: 2);
    odnośnik go nie cofnie. Zmieni je wybór innego wariantu.” Zamiast **Przywróć jako otwartą** aplikacja powie
    „Przywrócić się nie da: połączenie jest już zapisane w drzewie badania (2 powiązania). Można zmienić.”;
  - dwóch zapisów jednej osoby (`same`) i rodzeństwa bez rodziców (`siblings`) nie rozstrzyga się z aplikacji, nawet
    gdy taka jest tylko jedna wersja hipotezy: „H0001 nie da się rozstrzygnąć wyborem w aplikacji; rozstrzyga się
    tutaj, na pełnym ekranie.”;
  - wersja, która dołączy do drzewa 50 i więcej osób, poda w potwierdzeniu liczbę („Tym samym do drzewa dołącza 214
    osób.”);
  - propozycje agenta można przyjąć naraz, najwyżej 50 hipotez jednym potwierdzeniem: terminal je wypisze
    („Propozycje agenta do przyjęcia:”), pominięte wymieni („Pominięte:”: brak propozycji, rozstrzyga się tutaj)
    i powie „✓ Rozstrzygnięto zgodnie z propozycją: n.”
- **Granice:** aplikacja oferuje wybór tylko badaniu, które go umie (funkcje `hypothesis.decide.link`
  i `hypotheses.accept.link` w `/status` mostu); inaczej zostaje **Rozstrzygnij w badaniu**. Kto rozstrzyga hipotezy,
  określa dalej wybór badania ([R10.3.2](#R10.3.2)). Powiązania rozstrzygnięcia człowieka strom zapisuje od razu także
  w Archiwum Strom.
- **Obsługa:** aplikacja: **Co wie badanie** → **Hipotezy** i **Czeka na załatwienie** → **Hipotezy do rozstrzygnięcia**
  ([S3.5.2](S3-what-the-research-knows.md#S3.5.2)). Terminal: odnośnik `strom-research://hypothesis?…` otworzy badanie
  z pytaniem; `strom hypothesis decide H… --reopen --reason "…"` przywróci rozstrzygnięcie jako otwarte.
- **Obowiązuje od:** badanie 1.31.0 z aplikacją 3.27.0
- **Od badania 1.42.0 (aplikacja 3.37.0):** ze sparowaną aplikacją ([R5.6.2](R5-conflicts.md#R5.6.2)) hipotezę
  rozstrzyga się bez terminala, w dwóch krokach jak sprzeczność ([R5.6.3](R5-conflicts.md#R5.6.3)):
  - opcje jedna pod drugą: **Przyjąć propozycję agenta: B – …**, wersje, **Żadna wersja nie obowiązuje** i **Pozostaw
    otwartą**; pod wybraną nieobowiązkowy **Powód** (przy **Pozostaw otwartą** tylko „Nic nie zostanie zapisane;
    hipoteza zniknie z „Czeka na załatwienie” i pozostanie otwarta.”), potem **Wyślij**;
  - badanie zapisuje rozstrzygnięcie człowieka i powiązania wybranej wersji tak samo jak po potwierdzeniu
    w terminalu. Aplikacja podaje wynik: „Rozstrzygnięto: B – ….” i „W drzewie od razu: Josef Horák jako dziecko
    rodziny ….”, albo „Nie zapisano w drzewie: … (ma już rodziców z urodzenia w rodzinie …). Agent zapisze to przy
    swojej następnej pracy.”;
  - zmiana, przy której stare powiązanie zostaje, najpierw się zatrzymuje: „Stare powiązanie pozostanie w drzewie:
    nowe nie zostanie zapisane, zapisze się tylko decyzja.” z **Mimo to zdecydować**;
  - **Przywróć jako otwartą** nadal potwierdza terminal badania, tylko na komputerze z badaniem. Na urządzeniu od
    aplikacji 3.44.0 (badanie 1.49.0) potwierdza je okno **Przywrócić hipotezę jako otwartą?** z nieobowiązkowym
    powodem;
  - kilka hipotez naraz: [R5.6.4](R5-conflicts.md#R5.6.4); na urządzeniu tak samo ([S5.12](S5-phone.md#S5.12)).

<!-- zdroj 1.42.0: research:5bff8324, 92cd689d src/core/decide.ts device/hypothesis/H (decide | abandon | keep-open; _STAYS → 409 hypothesis.stays, confirm: stays; odpověď wrote/notWritten: merge, siblings, parents, ancestor, other; reopen 403 device.computer-only) · /status features hypothesis.stays, hypothesis.wrote · app:3fdffb63, 59c1a428 src/ui/hypothesis-decide-ui.ts · src/research-hypothesis-card.ts (reopen dál odkazem) · strings.ts research.hypoAcceptRow, hypoLeaveLine, hypoStaysWarn, hypoDecideAnyway, hypoResultDecided, hypoResultChild, hypoResultNotWritten, hypoNotWrittenWhy · dirigent:spec/174 rozhodnutí 5 -->
<!-- zdroj: research:src/core/links.ts (hypothesis do=decide|abandon|keep-open|reopen, variant; hypotheses do=accept, ids ≤ 50) · assets/lang/cs.json ui.link.asks, ui.link.what.hypothesis.pick/repick, ui.link.hypothesis.why, pick.default, repick.default, isDecided, notInApp, joins, recorded, work, treeSame, ui.hypothesis.tree.now/off/notNow/stays, ui.hypothesis.why.parents/kept/ancestor/merge/siblings, ui.hypothesis.decided.links, ui.link.accept.list/skipped/skip.*/done · src/core/hypolinks.ts writeDecision, undoDecision, workOnLink (rodina vazby po zápisu, sloučení, nová rodina; ne vlastní údaje osob), reopenBlock (tree: vazby zvolené verze ve stromu, které rozhodnutí nezapsalo; work), changeKeeps, pickableInApp (každá vazba každé verze child nebo partners, i verze bez vazby; c769f2eb, spec 074 K1.6) · src/cli/menu-links.ts (treeSame: verze bez vazby a nic z dřívějšího zápisu ve stromu; menu-links.ts:784 recorded) · src/gedcom/export.ts (rozhodnuté a zrušené pickableInApp pro aplikaci s hypothesisPick) · app:strings.ts research.hypoCannotReopenTree · src/commands/analysis.ts hypothesis decide --from-app (rozhodnutí člověka, ne agenta), --reopen, decidedIn app · ui.link.go · src/core/live.ts /status features hypothesis.decide.link, hypotheses.accept.link · src/core/stromapp.ts APP_DECIDES_HYPOTHESES · assets/method/core.md (rozhodnutí člověka je ve stromu hned) · commity 7a8f4b53, 8e27fa5c, 06cca755, d4c6da07 · CHANGELOG.cs.md 1.31.0 „Hypotéza rozhodnutá v aplikaci Strom“ · spec 074 K1.5 -->

<a id="R10.3.4"></a>
### R10.3.4 Przeniesienie dziecka po rozstrzygnięciu hipotezy

Rozstrzygnięta wersja może przypisywać dziecko do rodziny, podczas gdy dziecko ma rodziców z urodzenia w innej
rodzinie. Takiego powiązania drzewo wcześniej nie zapisywało („Nie zapisano w drzewie: … (ma już rodziców z urodzenia
w rodzinie …)”, [R10.3.3](#R10.3.3)). Teraz dziecko można przenieść: zostaje wyjęte z rodziny dotychczasowych rodziców
z urodzenia i zapisane w rodzinie, którą wymienia wersja, z cytatem pierwszego źródła wersji. Przeniesienie to jedna
zmiana, która należy do rozstrzygnięcia.

- **Pilnuje kod:**
  - **rozstrzyga człowiek:** strom proponuje przeniesienie i czeka na słowo człowieka. Rozstrzygnięcie powie „P…
    można przenieść z rodziny F… do rodziny F…:” z poleceniem, a **Co czeka** ma pozycję „Przenieść P… do rodziny F…
    (H…, wariant B)” z opcjami **Przenieść do rodziny F…** i **Zostawić, gdzie jest**. **Zostawić, gdzie jest**
    zamknie propozycję i ta już się nie pokaże;
  - **rozstrzyga agent** (wybór **Rozstrzyga AI**, [R10.3.2](#R10.3.2)): przeniesie sam jako część rozstrzygnięcia.
    **Co czeka** tylko ogłosi „P… przeniesione z rodziny F… do rodziny F… według H… (wariant B)” z **Cofnąć:
    z powrotem do rodziny F…** (dziecko z powrotem, rozstrzygnięcie zostaje) i **Zostawić tak** (pozycja zniknie);
  - ponowne otwarcie hipotezy albo inne rozstrzygnięcie zwróci dziecko tam, gdzie należało;
  - przeniesienie zostanie odrzucone i nic się nie zapisze, gdy rodzice dziecka w międzyczasie się zmienili,
    propozycja już nie obowiązuje, dziecko byłoby w nowej rodzinie własnym przodkiem albo dziecka lub rodzica nowej
    rodziny nie ma już w badaniu;
  - **chrzest:** jeśli rozstrzygnięcie człowieka opiera się na chrzcie (źródło rodzaju chrzest albo źródło, które
    cytuje chrzest w drzewie), którego nie cytuje żadne urodzenie ani chrzest dziecka, strom utworzy zadanie
    „Zapisać chrzest z S… przy P…”.
- **W aplikacji:** karta rozstrzygniętej hipotezy powie „P… ma rodziców biologicznych w rodzinie F…. Rozstrzygnięcie
  B przypisuje go do rodziny F….” z **Przenieś do rodziny F…** i **Zostaw**. **Przenieś** jeszcze zapyta: „…
  przestanie być dzieckiem rodziny F… i stanie się dzieckiem rodziny F…. Cofnąć można, ponownie otwierając hipotezę
  H….” Przeniesienie wykonane przez agenta ma w **Czeka na załatwienie** wiersz „Przeniesiono wg hipotezy H… – B: …”
  z **Cofnij** i **Zachowaj**. To samo działa na telefonie i innych urządzeniach. Odmowy: „Nie przeniesiono: …”,
  „Nie cofnięto: …”.
- **Obsługa:** terminal: `strom hypothesis move H… --person P… --to F… [--from F…]` (przenieść), `--keep` (zostawić;
  przy przeniesieniu przez agenta zostawić przeniesione), `--undo` (cofnąć przeniesienie agenta); menu **Co czeka**.
  Aplikacja: karta hipotezy, **Czeka na załatwienie**.
- **Obowiązuje od:** badanie 1.44.0 z aplikacją 3.39.0; starsza aplikacja dostanie w **Co czeka** pozycję
  z poleceniem.

<!-- zdroj: research:4c1cb722, a90b6686 src/core/hypolinks.ts (moveOffer, moveByDecision, agentMoves, undoMove, MOVE_IS_USERS, baptismTasks HYPOTHESIS_BAPTISM_ORIGIN), src/core/decide.ts (POST device/hypothesis/H/move do: move|keep|undo; move.changed, move.none, move.refused), src/commands/analysis.ts hypothesis move · src/core/waiting.ts W-M, W-MV (kind move, moved; APP_SHOWS_MOVE) · assets/lang/cs.json ui.hypothesis.move.offer, ui.waiting.move, ui.waiting.moved, ui.wait.move.*, ui.wait.moved.*, ui.decide.refused.move*, hypothesis.baptism.* · strom help hypothesis move · app:9e7a0199, fc5d2c76 src/ui/hypothesis-move-ui.ts, src/child-move.ts · strings.ts research.childMove.* · CHANGELOG.cs.md 1.44.0, 3.39.0 -->

<a id="R10.4"></a>
## R10.4 Rodzina poza drzewem czeka na udokumentowane powiązanie

Rodziny znalezionej w aktach, której z drzewem nie łączy żadne udokumentowane powiązanie, nie bada się dalej: ani jej
rodziców, ani dzieci. Najpierw trzeba udokumentować, że należy do drzewa.

- **Tylko metodyka:** agent zapisuje hipotezę, która przyłączyłaby rodzinę do osoby drzewa (`--about` osoba drzewa),
  i zadanie, które ją zweryfikuje i wymienia ją (`--about H…`). Rodzinę poza drzewem bada dalej tylko na prośbę
  użytkownika.
- **Pilnuje kod:** kolejka wstrzymuje pozostałe zadania o ludziach poza drzewem. Wracają same, gdy powiązanie zostanie
  zapisane ([R2.2.3](R2-lines-and-queue.md#R2.2.3)).
- **Dlaczego:** praca nad rodziną, która do drzewa nie należy, to praca stracona; rozstrzyga powiązanie, nie imię
  i nazwisko (metodyka „The tree first, then above it”).
- **Obsługa:** terminal: `strom task list --off-tree`. Aplikacja pokazuje rodzinę poza drzewem przy osobie w **Nad
  osobą** ([S3.3](S3-what-the-research-knows.md#S3.3)).
- **Obowiązuje od:** badanie 1.9.0

<!-- zdroj: research:assets/method/core.md "The tree first, then above it" · research:src/commands/tasks.ts --off-tree (od v1.9.0) -->

<a id="R10.5"></a>
## R10.5 Imiona i nazwiska osoby

Osoba może mieć więcej imion i nazwisk: z urodzenia, po ślubie, zakonne, inne. Każde ma swój wpis. Imiona i nazwiska
zapisuje się tak, jak stoją w akcie; ujednolica się tylko daty.

- **Pilnuje kod:**
  - rodzaje imienia i nazwiska: z urodzenia (`birth`), po ślubie (`married`), zakonne (`religious`), inne (`alias`),
    bez rodzaju;
  - pełne imię i nazwisko z aktu uzupełnia imię bez nazwiska („Marie”) i osoba pokazuje się potem pod nim. To samo
    imię i nazwisko podane ponownie tylko dodaje cytat;
  - kobieta pokazuje się pod nazwiskiem rodowym; nazwisko po ślubie zostaje obok;
  - z kilku nazwisk po ślubie obecne jest to z ostatniego małżeństwa albo to, które użytkownik wybrał w aplikacji.
    Pozostałe zostają nazwiskami po ślubie; plik dla aplikacji podaje obecne jako ostatnie
    ([A4.6.1](A4-surnames-and-families.md#A4.6.1), [A4.6.2](A4-surnames-and-families.md#A4.6.2));
  - tytuł pisany razem z imieniem i nazwiskiem („inż.”, „dr”, „mł.”) trafia do przedrostka lub przyrostka
    (`--prefix`, `--suffix`), nie do imienia ani nazwiska;
  - **imię i nazwisko, pod którym osoba się pokazuje** (rozwiedziona kobieta z powrotem przy nazwisku rodowym), to
    wybór użytkownika, nie dana z aktu: `strom name primary`. Tożsamość osoby (poprawa imienia i nazwiska, parowanie)
    zostaje przy imieniu i nazwisku z urodzenia.
- **Tylko metodyka:**
  - stopień lub urząd, który podaje wpis, jest daną (`TITL`, `OCCU`), nie częścią imienia i nazwiska;
  - dziecko, którego wpis nie nazywa (martwo urodzone, zmarłe nieochrzczone), nie ma imienia; zamiast imienia nie pisze
    się opisu;
  - osoba, którą słabszy akt nazwał inaczej, zachowuje to imię i nazwisko jako wariant; właściwe oznacza się jako
    główne. Nic się nie usuwa;
  - imię i nazwisko odczytane tylko częściowo: [R8.6](R8-reading-scans.md#R8.6).
- **Dlaczego:** opis zamiast imienia („martwo urodzony syn”) aplikacja i GEDCOM pokazywałyby i wyszukiwały jako
  imię, a parowanie imion brałoby go za imię. To, że dziecko zmarło bez imienia, jest daną (zgon, notatka).
- **Obsługa:** terminal: `strom name add P… "Marie /Vlková/" --kind birth --cite S…`, `strom name primary P…
  "…"` (`--clear` przywraca imię i nazwisko z urodzenia). Formy nazwiska w aplikacji:
  [A4.5](A4-surnames-and-families.md#A4.5), [A4.6](A4-surnames-and-families.md#A4.6).
- **Obowiązuje od:** badanie 1.0.0; przedrostek i przyrostek 1.13.0; imię i nazwisko, pod którym osoba się pokazuje,
  1.27.0; nienazwane dziecko 1.27.0; obecne nazwisko po ślubie 1.36.0
- **Od badania 1.38.0:** za opis zamiast imienia uchodzi tylko imię, które w całości jest jedną grupą w nawiasie
  („(dziecko)”, „[syn]”). Nawiasy między słowami są częścią imienia: „(Jan) Josef (Karel) Horák” zostaje tak, jak
  jest zapisane, przy przejęciu drzewa, `strom person add`, `strom name add` i synchronizacji z aplikacji; tak samo
  jak w aplikacji ([A2.3](A2-loading-a-family-tree.md#A2.3)).
- **Od badania 1.44.0:** `strom name primary P… "Marie /Vlková/" --both` pokazuje osobę pod oboma nazwiskami jako
  jednym, najpierw po ślubie, potem rodowe ([A4.6.3](A4-surnames-and-families.md#A4.6.3)); tylko przy nazwisku po
  ślubie. Oba nazwiska zostają osobno. `strom person show` pokaże w nagłówku „Marie Vlková Horáková”, a przy nazwisku
  „główne: oba nazwiska”; `strom export gedcom --for standard` poda jako pierwsze nazwisko oba nazwiska, rodowe i po
  ślubie obok niego.

<!-- zdroj 1.44.0: research:fbd59980 src/commands/people.ts name primary --both (jen kind married), person show, src/gedcom/export.ts (standard: NAME s oběma, TYPE birth/married) · `strom help name primary` · research CHANGELOG.cs.md 1.44.0 · dirigent:spec/192 K1.8 -->
<!-- zdroj: research:src/core/model.ts NAME_KINDS · research:src/commands/people.ts name add (description), name primary (od v1.27.0), TITLE_OPTIONS (od v1.13.0) · research:assets/method/recording.md "The names a record gives", "A child the record does not name" (od v1.27.0), "People named wrongly by the weaker record" · research:assets/method/intake.md krok 4 · aktuální jméno po sňatku: research:5476514e src/core/married.ts marriedInOrder, src/gedcom/export.ts, src/core/sync.ts name.now (spec 010 K4.1, K4.2) · 1.38.0: research:fb240b4d src/core/people.ts notAName (jedna skupina v závorce; K055) -->

<a id="R10.5.1"></a>
### R10.5.1 Błędne imię i notatka zostają wycofane

Imienia i nazwiska ani notatki, które okażą się błędne, się nie usuwa. Wycofuje się je z powodem i zostają tylko
w historii.

- **Pilnuje kod:**
  - wycofane imię i nazwisko znika ze wszystkiego, co imiona pokazuje, czyta lub paruje: `strom person show`, dane dla
    agenta, GEDCOM (aplikacja nie pokaże go po wczytaniu drzewa), wyszukiwanie i parowanie;
  - imię i nazwisko, pod którym osoba się pokazuje, można wycofać tylko wtedy, gdy osoba ma jeszcze inne. Literówkę
    w nim poprawia się poleceniem `strom person edit --name`;
  - wycofanego imienia i nazwiska nie można dodać ponownie; przywraca je `strom name restore` z powodem;
  - notatkę poprawia się (`strom note edit`) lub wycofuje (`strom note retract`) z powodem; przywraca ją `strom note
    restore`.
- **Obsługa:** terminal: `strom name retract P… "Josef /Horák/" --reason "…"`, `strom person show P… --history`.
- **Obowiązuje od:** badanie 1.18.0

<!-- zdroj: research:src/commands/people.ts name retract (description), name restore, name add ("name.retracted"), note edit/retract/restore (od v1.18.0) · GitHub issue strom-research #3 -->

<a id="R10.5.2"></a>
### R10.5.2 Na ile pewne jest imię i nazwisko

Imię i nazwisko osoby ma stopień pewności jak dana ([R3.1](R3-verification-and-citation.md#R3.1)):
**Udokumentowane**, **Prawdopodobne**, **Możliwe** albo **Wskazówka**. Stopień daje akt, który osobę wymienia i który
imię i nazwisko cytuje.

- **Pilnuje kod:**
  - stopień zapisuje się z cytatem: `strom cite P… S… --status …` daje cytat imieniu i nazwisku osoby, a stopień
    imieniu i nazwisku; `strom name add … --cite S… --status …` innemu imieniu i nazwisku; `strom person add … --cite
    S… --name-status …` imieniu i nazwisku nowej osoby (`--status` przy `person add` nadal dotyczy urodzenia
    i zgonu);
  - **Udokumentowane** tylko według aktu oryginalnego z informacją pierwotną, tak samo jak przy danej
    ([R3.2](R3-verification-and-citation.md#R3.2)). Odpis, indeks lub drzewo genealogiczne zostają odrzucone;
  - cytat bez `--status` daje imieniu i nazwisku bez stopnia **Prawdopodobne**, gdy chodzi o akt z badania: źródło
    o jakości 2 lub 3, które nie jest indeksem ani dziełem pochodnym ani źródłem z aplikacji Strom, którego badanie
    nie przeczytało. Inaczej imię i nazwisko stopnia nie dostaje;
  - imię i nazwisko nie ma stopnia **Obalone**: inne imię i nazwisko to sprzeczność ([R5](R5-conflicts.md)) albo
    kolejne imię i nazwisko osoby;
  - stopień może mieć każde imię i nazwisko osoby. Potwierdzenie przez człowieka, weryfikację przez agenta i numer dla
    mostu (`P….N`) ma tylko imię i nazwisko tożsamości osoby: z urodzenia albo pierwsze bez rodzaju
    ([R10.5](#R10.5)), nie to, pod którym osoba się pokazuje. Tylko ono liczy się do znacznika karty w aplikacji
    ([S7.10](S7-reliability-and-verification.md#S7.10));
  - imienia i nazwiska, które człowiek potwierdził według skanu, agent nie zmieni: inny stopień od agenta zostaje
    odrzucony, cytat bez `--status` przechodzi. Imię i nazwisko, które człowiek sam zapisał, zostaje bez stopnia,
    tak jak jest;
  - zmiana słów imienia i nazwiska kończy jego potwierdzenie i weryfikację.
- **Tylko metodyka:** akt, który osobę wymienia (chrzest, ślub, zgon), dokumentuje też jej imię i nazwisko. Agent
  cytuje je tak, jak stoi w akcie (`--quote`): **Udokumentowane**, gdy sam przeczytał akt w oryginale;
  **Prawdopodobne**, gdy akt pisze to samo imię w innym języku („Joannes” dla „Jan”). Inne imię i nazwisko to nie
  stopień, lecz sprzeczność albo kolejne imię i nazwisko (`strom name add`).
- **Weryfikacja imienia i nazwiska:** zadanie weryfikacji urodzenia lub chrztu, którego akt cytuje też imię
  i nazwisko, bierze je ze sobą: agent czyta ten sam akt i porównuje także imię i nazwisko. Imienia i nazwiska
  potwierdzonego przez człowieka albo już udokumentowanego się nie bierze. Samo imię i nazwisko weryfikuje się tylko
  na prośbę człowieka (aplikacja, `strom verify facts --fact P….N`). Wartości imienia i nazwiska weryfikacja nigdy
  nie zmienia ([S7.7](S7-reliability-and-verification.md#S7.7)).
- **Obsługa:** terminal: `strom cite P… S… --quote "…" --status proven|probable|possible|lead`, `strom name add P…
  "…" --cite S… --status …`, `strom person add … --cite S… --name-status …`, `strom person show P…` (stopień imienia
  i nazwiska), `strom verify done P….N --proven|--kept`, potwierdzenie przez człowieka `strom verify confirm P….N
  [--undo]`. Aplikacja: [S7.10](S7-reliability-and-verification.md#S7.10).
- **Dlaczego:** dopóki imię i nazwisko nie miało stopnia, imię i nazwisko z przejętego drzewa zostawało na zawsze
  **Z drzewa**, nawet gdy agent udokumentował urodzenie i zgon z ksiąg metrykalnych, i znacznik osoby w drzewie mówił
  przez to mniej, niż wie badanie (spec 066 P5).
- **Obowiązuje od:** badanie 1.36.0

<!-- zdroj: research:6a266761 src/core/namestatus.ts (nameEid P….N, parseNameStatus NAME_STATUSES bez disproven, namesThePerson: !retracted, !isWeak, app jen s reading, quay ≥ 2; usersName confirmed nebo origin user; nameStatusAfter: asked → checkStatus, jinak probable; refuseConfirmedName event.confirmed jen primaryName) · src/core/model.ts:39 NAME_STATUSES · src/core/actions.ts:271-331 person add --name-status ("a status of a name needs the record that names the person"), :783 cite, :854-861 name add · src/core/people.ts:191 primaryName (bez druhu nebo birth), currentName · research:8b92b3ae src/core/verify.ts:19-21, 243-256 nameAlong (BIRT/BAPM/CHR se stejným pramenem, ne confirmed, ne proven), src/commands/verify.ts:70-78 verify facts --fact P….N · assets/method/recording.md:43-52 (cite P… --quote --status proven; probable jinojazyčný tvar; jiné jméno rozpor/name add) · assets/lang/cs.json verify.search.done.name · CHANGELOG.cs.md 1.36.0 „Jména – jak jistá a po sňatku“ · dirigent:spec/066 K6.2, K6.4 · app:docs/ZADANI_VYZKUM_stav-jmena.md Odpověď výzkumu -->

<a id="R10.5.3"></a>
### R10.5.3 Pewność imion i nazwisk w starszych badaniach

Badanie założone przed wersją 1.36.0 cytuje przy imionach i nazwiskach akty, ale imiona i nazwiska nie mają stopnia.
Poprawka **Pewność imion i nazwisk** raz go im dolicza z cytatów, które już są w badaniu.

- **Pilnuje kod:**
  - poprawka przebiega sama raz, przy pierwszym uruchomieniu nowej wersji po kopii zapasowej badania i przy
    uruchomieniu mostu; także w Archiwum Strom. Nowe badanie jej nie uruchamia;
  - imię i nazwisko bez stopnia, które cytuje akt z badania (jakość 2 lub 3, nie indeks ani dzieło pochodne), dostaje
    **Prawdopodobne**. Nigdy **Udokumentowane**: to daje tylko nowy odczyt oryginału (weryfikacja albo cytat
    z `--status proven`);
  - cytat, który przyniósł import (przejęte drzewo, źródło, z którego imię i nazwisko przyszło, źródło z aplikacji
    Strom, którego badanie nie przeczytało), stopnia nie daje;
  - imię i nazwisko potwierdzone lub zapisane przez człowieka się nie zmienia;
  - zmienia się tylko stopień: żadne imię i nazwisko, cytat ani źródło. To jeden krok historii z powodem, bezpłatny,
    nic nigdzie się nie wysyła;
  - `strom fixes undo name-status` stopień znów zdejmuje; imię i nazwisko, które od poprawki się zmieniło, zostawia.
- **W aplikacji:** aplikacja sama niczego nie przekształca; stopień imienia i nazwiska bierze tylko z pliku badania
  ([S7.10](S7-reliability-and-verification.md#S7.10)).
- **Obsługa:** terminal: `strom fixes` (lista poprawek), `strom fixes show name-status`, `strom fixes undo
  name-status`.
- **Obowiązuje od:** badanie 1.36.0

<!-- zdroj: research:6a266761 src/core/namestatusfix.ts (NAME_STATUS_SINCE 1.36.0, NAME_STATUS_SETTLED, NAME_STATUS_FIX_FILE quality/name-status.json, importsCitation: Source.imported, origin.source, was.cites, app bez reading; researchRecords namesThePerson; nameStatusFixes: !status, !usersName; settleNameStatus první start po záloze, start mostu, i archiv; undo jen nezměněná) · src/core/links.ts LINK_FIX_IDS name-status · assets/lang/cs.json ui.fixes.name-status.* · dirigent:spec/066 K6.5 · app:docs/ZADANI_VYZKUM_stav-jmena.md „Starší stromy“ -->

<a id="R10.6"></a>
## R10.6 Osoby wymienione we wpisie

Wpis wymienia więcej osób niż osobę główną: chrzestnych, świadków, akuszerkę, udzielającego ślubu, zgłaszającego,
rodziców i dziadków. Wszystko, co wpis o nich mówi, zapisuje się od razu przy pierwszym odczycie.

- **Tylko metodyka:**
  - każdy w roli trafia do zdarzenia jako rola i imię i nazwisko, a to, co wpis o nim mówi, w nawiasie: „chrzestny: Jan
    Horák (gospodarz, Lhota nr 12)”. Ksiądz to udzielający ślubu lub chrzczący;
  - z osobą drzewa osobę w roli łączy się tylko wtedy, gdy mówi to wpis. To samo imię i nazwisko nie wystarcza;
  - to, co wpis mówi o każdej wymienionej osobie (zawód, miejsce zamieszkania, numer domu), staje się jej daną z datą
    wpisu, także u dziadków. Wpis, który wymienia rodziców (chrzest wnuka), jest dla nich informacją wtórną
    ([R3.2.1](R3-verification-and-citation.md#R3.2.1));
  - miejsce to tylko miejscowość; numer domu trafia do własnego pola.
- **Dlaczego:** chrzestni i świadkowie bywają krewnymi i dokumentują kolejne powiązanie; według zawodu i domu szuka się
  osoby dalej. Ponowne otwarcie tej samej strony kosztuje więcej niż zapisanie wszystkiego od razu (metodyka).
- **Obsługa:** terminal: `strom event add … --with "godparent:…" --house 13`. Aplikacja: powtarzający się chrzestny
  we Wskazówkach Kontroli drzewa ([A5.5](A5-tree-check.md#A5.5)).
- **Obowiązuje od:** badanie 1.0.0

<!-- zdroj: research:assets/method/recording.md "Everyone the entry names in a role", "What the entry says about each person", "A place is the municipality only" · research:assets/method/core.md "Extract everything the first time" · research:assets/method/link.md krok 6 -->
