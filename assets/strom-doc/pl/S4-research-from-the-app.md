<a id="S4"></a>
# S4 Badanie sterowane z aplikacji

Co z badania pokazuje aplikacja i co można z niej uruchomić w badaniu: bieżącą pracę, kolejkę, linie i działania,
które otwierają badanie. Opisuje aplikację Strom 3.21.2 (i badanie 1.25.2). Zmiany z nowszej wersji mają przy sobie jej numer.

<a id="S4.1"></a>
## S4.1 Panel i Przegląd badania pokazują bieżącą pracę

Przy śledzeniu badania ([S1](S1-connecting-app-and-research.md)) aplikacja pokazuje mały panel **Badanie na żywo ze
Strom Research**, a z niego większy **Przegląd badania**. Oba tylko czytają. To, co pokazują, badanie wysyła przez
most.

- **Granice:**
  - Panel: **Trwa praca**, **Czeka na załatwienie**, **Ostatnie zmiany** (5 najnowszych, link **Wszystkie zmiany
    w przeglądzie ›**), **W kolejce** (3 zadania), a pod tym liczba sesji agenta w tym miesiącu.
  - Gdy panel jest wyższy niż okno, zwija się sam najpierw **W kolejce**, potem zmiany, potem **Trwa praca**.
    **Czeka na załatwienie** nigdy nie zwija się sam. Sekcja, którą zwinął lub rozwinął człowiek, zostaje taka, jaka
    jest.
  - Przegląd, sekcje w tej kolejności: podsumowanie (**Stan**, **Ostatnie 24 h**, **Ten miesiąc** z liczbą sesji),
    **Teraz**, **Czeka na załatwienie** (tylko gdy coś czeka), **Linie** ([S4.3](#S4.3)), **Przebieg**, **Kolejka**
    ([S4.2](#S4.2)), **Co wie badanie** ([S3](S3-what-the-research-knows.md)). **Kolejka** i **Co wie badanie** są
    na początku zwinięte.
  - **Przebieg** łączy kroki po 15 minut, pokazuje najwyżej 20 kroków.
  - Przegląd jest na szerokim oknie (od 1280 px) panelem bocznym obok drzewa, na tablecie warstwą nad drzewem, na
    telefonie całym ekranem. Na telefonie panel staje się paskiem, a stuknięcie otwiera przegląd.
  - Bez śledzenia panel pokazuje ostatnie znane **Czeka na załatwienie** ze zdaniem **Stan na …. Badanie teraz nie
    działa.**
- **Obsługa:** aplikacja: panel, przyciski **⤢ Otwórz przegląd** i **Zakończ śledzenie**; menu **Badanie → Przegląd
  badania**.
- **Obowiązuje od:** aplikacja 3.5.0
- **Od aplikacji 3.22.0:** każdą sekcję można rozwinąć, zwinąć lub ukryć, a wybór obowiązuje dla panelu i przeglądu
  ([S4.1.2](#S4.1.2)). **Czeka na załatwienie** nie rozwija się samo nawet przy nowej pozycji.
- **Od badania 1.38.0:** zmiana ustawienia badania (z aplikacji, z menu i z terminala) stoi w **Przebieg**
  i **Ostatnie zmiany** z nazwą i wartością w języku badania („Wyłączono w badaniu: Pytanie przed sortowaniem
  materiałów”, „Zmieniono ustawienie badania: … – …”, „Przywrócono domyślne ustawienie badania: …”), już nie jako
  klucz (`sort.confirm`). Klucz, którego strom nie nazywa, zostaje jak dotąd.
- **Od aplikacji 3.27.0:** z badaniem 1.31.0 wiersz w **Teraz** pokazuje przy zadaniu, które nie należy do żadnej
  linii, dlaczego się nad nim pracuje: przy zadaniu, które linii tylko pomaga, której i jak („pomaga linii Przodkowie:
  Jan Horák · łączy ludzi z drzewem”; dalej „pytanie linii”, „według agenta”, „małżonek przodka”, „gałąź …”), przy
  zadaniu poza liniami jego gałąź („poza liniami · gałąź Josef Horák”, pod nagłówkiem **Poza liniami** tylko „gałąź
  Josef Horák”). Co pomaga linii, mówi [R2.3](R2-lines-and-queue.md#R2.3). Wiersze **Trwa praca** w małym panelu
  mówią to samo; pod nagłówkiem linii tylko jak, bez jej nazwy.
- **Od aplikacji 3.27.0:** **Przegląd badania** otwiera się także bez śledzenia ([S4.1.5](#S4.1.5)): w menu
  **Badanie** jest zawsze pierwszy, drugie jest **Śledź na żywo**, podczas śledzenia na jego miejscu **Zakończ
  śledzenie**; w Archiwum Strom **Śledź na żywo** nie ma. Z **Przeglądu drzewa** otwiera go **Badanie ›** w nagłówku
  **Na czym się skupić**. Przycisk **⤢ Otwórz przegląd** w małym panelu jest tylko podczas śledzenia.
  - Podsumowanie pokazuje tylko włączone części ([S4.1.2](#S4.1.2)): **Ostatnie 24 h** osoby i źródła, **Ten miesiąc**
    liczbę sesji. Koszt (kwotę i odczyt skanów) pokaże dopiero po włączeniu, inaczej nawet w tekście po najechaniu.
    Pod małym panelem stoi „Agent w tym miesiącu: 4 sesje”, kwota, oba albo nic.
  - W wierszu linii w sekcji **Linie** stoi przy pracy tylko „trwa praca”, gdy sekcja **Teraz** jest widoczna
    (rozwinięta i zwinięta); całe „Teraz: …” jest w tekście po najechaniu. Przy ukrytym **Teraz** wiersz mówi
    „Teraz: …” w całości.
- **Od aplikacji 3.28.0:** na komputerze Przegląd otwiera się także w osobnym oknie ([S4.1.6](#S4.1.6)). Od
  aplikacji 3.30.0 mały panel obok tego okna ma tylko nagłówek i **Trwa praca**.
- **Od aplikacji 3.28.0:** mały panel pamięta na tym urządzeniu, czy jest zwinięty: jeden wybór dla wszystkich
  badań, domyślnie rozwinięty. Przejmuje go odświeżenie strony, nowe śledzenie i panel innego badania; zapisuje go
  tylko strzałka panelu. Otwarty Przegląd nie rozwija już panelu za sobą. Telefon wyboru nie czyta ani nie zapisuje
  (pasek otwiera przegląd jak dotąd). Bez pamięci przeglądarki (okno prywatne) obowiązuje do zamknięcia strony.
- **Od aplikacji 3.31.0:** na telefonie trzymanym poziomo rozwinięty panel śledzonego badania zwija się do paska,
  gdy pojawi się wskaźnik wczytywania zdjęć **Zdjęcia k / n** ([S1.4.1](S1-connecting-app-and-research.md#S1.4.1)) albo powiadomienie (nie pigułka **Cofnij** ani
  potwierdzenie ustawienia w centrum). Sam się ponownie nie rozwinie, nawet gdy wskaźnik albo powiadomienie
  zniknie; rozwija go stuknięcie w nagłówek. Zwinięcie nie jest zapamiętywane jako wybór urządzenia. Na komputerze,
  tablecie i telefonie trzymanym pionowo nic się nie zmienia.
- **Od aplikacji 3.31.0 z badaniem 1.36.0:** **Trwa praca** i **Teraz** pokazują także agenta, który pracuje
  bezpośrednio w badaniu („Claude Code – praca bezpośrednia”). Przy pracy, która trzyma zadanie
  ([R7.9](R7-when-the-agent-works.md#R7.9)), stoi „ostatnio 14:31; zwolni się najpóźniej o 15:01” (ostatnio tylko
  wtedy, gdy różni się od początku; przy procesie na tym komputerze bez czasu zwolnienia). Przebieg, który czeka na
  archiwum z ograniczeniami ([R9.13](R9-archives.md#R9.13)), ma stan „Wstrzymano · czeka na archiwum … (najdłużej
  do 14:40)”. Ze starszym badaniem wszystko jest jak wcześniej.
- **Od aplikacji 3.31.0 z badaniem 1.36.0:** przy kilku przebiegach **Teraz** ma blok dla każdego przebiegu; każdy
  się śledzi i zatrzymuje osobno ([S4.1.8](#S4.1.8)).
- **Od aplikacji 3.32.0 z badaniem 1.37.0:** gdy agent zapisuje skany księgi przez swoją przeglądarkę
  ([R9.5](R9-archives.md#R9.5)), przy zadaniu jego wiersza stoi „agent zapisuje skany (k z n)”: w panelu na żywo,
  w **Teraz** z jednym przebiegiem, w wierszu linii, w bloku przebiegu i przy liniach. Bez paska postępu; liczba
  rośnie ze skanami. Takiego zadania nie ma w **Czeka na załatwienie** ani w liczbach
  ([R6.2.1](R6-awaiting-action.md#R6.2.1)). Ze starszym badaniem wiersze są jak dotąd.
- **Od aplikacji 3.34.0:** **Przebieg** w przeglądzie i **Ostatnie zmiany** w panelu to jedna sekcja **Dziennik**
  ([S4.1.9](#S4.1.9)) w miejscu **Przebiegu**. Panel pod nagłówkiem **Dziennik** pokazuje dalej 5 najnowszych zmian;
  odnośnik **Cały dziennik w przeglądzie ›** otwiera przegląd z rozwiniętym Dziennikiem. Na telefonie odnośnik do
  przeglądu nazywa się **Dziennik i kolejka**. Z badaniem 1.39.0 Dziennik w przeglądzie ma cztery widoki; gdzie
  badanie ich nie oferuje, pokazuje tylko dawny **Przebieg** (widok **Zmiany**). Bez mostu sekcji nie ma.

<!-- zdroj: 3.34.0: app:3801a9c2 src/ui/research-ui.ts drawChanges (titul live.diary.title, PANEL_CHANGES, odkaz live.diary.allDiary → showOverviewDiary, canExpandLivePanel) · src/ui/research-overview-ui.ts sections.changes (appendOverviewDiarySection jen !fromTree; bez diaryOffered jen Změny) · app:4a0a3d93 src/ui/phone-research-ui.ts renderPhoneResearch deviceResearch.moreOverview · strings.ts live.diary.title, allDiary, deviceResearch.moreOverview · CHANGELOG.cs.md 3.34.0 „Deník výzkumu“ -->
<!-- zdroj: 1.38.0: research:1.38.0 src/core/changelog.ts, src/core/phrases.ts · cs.json log.setting.on, log.setting.off, log.setting.to, log.setting.default, log.setting.name.* · CHANGELOG.cs.md 1.38.0 „Materiál roztříděný jednou, nastavení výzkumu slovy“ -->
<!-- zdroj: app:v3.21.2 src/ui/research-ui.ts:223 PANEL_CHANGES, (3.28.0: app 8da3f11e MINI_OPEN_KEY strom-research-mini-open, miniPanelFolded, rememberMiniPanelFolded, ne na telefonu; otevřený Přehled panel nerozbalí), :227 AUTO_FOLD, :3326 appendQueueSection(…, 3), renderLivePanel, renderIdleResearchPanel · src/ui/research-overview-ui.ts:5 (≥1280), :51 FOLDED_BY_DEFAULT, :53 GROUP_MS, :59 MAX_STEPS, :74, :309-311 · strings.ts live.overviewTitle, research.panelLabel, research.stop, research.atWork, research.queue · 3.27.0 Teď: app 4e4f6d8c src/research-link.ts WORKING_HELPS_FEATURE (working.helps), sanitizeWorking (helps jen s linií, branch) · src/ui/research-offline-ui.ts workingWhyText (helps → qWhyHelps + qWhyHow / qWhyHowBranch; větev mimo linie → qWhyOutBranch, ve skupině qWhyHowBranch) · src/ui/research-overview-ui.ts (Teď: důvod místo názvu linie) · strings.ts live.qWhyHelps, qWhyHow.*, qWhyHowBranch, qWhyOutBranch · spec 036 K1.8 · malý panel: app 2c018779 src/ui/research-ui.ts, research-directions-ui.ts (pod nadpisem linie jen jak) · 3.27.0 spec 057: app f05fff8e src/ui/research-actions-ui.ts overviewRows (research-item-overview první; stop při sledování, jinak followLive, ne bez agenta), src/ui/tree-actions.ts researchOverview · 8d564b35 src/ui/tree-overview.ts treeOverviewResearchLinkHtml (live.researchLink v záhlaví focus) · 28bbebeb src/ui/live-section-prefs.ts TOP_DEFAULTS (month.price false), research-overview-ui.ts appendOverviewSummary, strings.ts live.spendSessions, spendAmount · 87a6ea88 live.dirWorkedOn · strings.ts live.openOverview · 3.31.0: app 7be40d24 src/ui/landscape-panel-fold.ts (MQ_PHONE_LANDSCAPE, jen rozbalený panel, images nebo toast message, nerozbalí se sám, nepamatuje se) · SPEC.md 1120-app-108-diry · spec 116 · 3.31.0 spec 127: app:f89b5166, 040e42e6 src/research-holds.ts workingHoldText, waitsText, src/ui/research-ui.ts pausedText (statePaused · waitsArchive), workingHoldEl, src/ui/research-overview-ui.ts:921, src/research-link.ts features task.holds, archive.holds · strings.ts live.holdLast, holdFreeBy, waitsArchive · research cs.json who.agent · 3.32.0: app:7a10c93f (working[].saving jen s working.saving: kniha, dvě celá čísla, saved ≤ of) strings.ts live.workingSaving · research:81de7cdb src/core/live.ts working[].saving, feature working.saving -->

<a id="S4.1.1"></a>
### S4.1.1 Śledź agenta w drzewie

Drzewo może samo przechodzić do osoby, nad którą agent właśnie pracuje (pierwsza niewstrzymana praca w sekcji
**Teraz**).

- **Granice:** najwyżej jedno przejście na 8 s. Gdy drzewo jest oddalone bardziej niż do 0,55, przybliża się do 0,8.
  Przesunięcie drzewa, wybór innej osoby lub inny widok przerywa śledzenie (**Wróć do agenta**); po 20 s bez dotyku
  wraca samo. Wybór zapamiętuje się dla urządzenia.
- **Obsługa:** aplikacja: **Przegląd badania → Śledź agenta w drzewie** / **Przestań śledzić**.
- **Obowiązuje od:** aplikacja 3.5.0
- **Od aplikacji 3.24.0:** śledzić można także w wachlarzu i na mapie ([S4.1.3](#S4.1.3)); przesunięcie mapy wstrzymuje je tak samo.
- **Od aplikacji 3.30.0:** ◎ **Przestań śledzić** zatrzymuje przeskoki tylko w oknie, w którym zostanie kliknięte;
  inne okna śledzą dalej, każde we własnym widoku ([S4.1.7](#S4.1.7)).
- **Od aplikacji 3.30.0:** łuk wokół portretu osoby, nad którą pracuje agent, jest widoczny także obok oznaczeń
  badania na karcie ([S4.4.1](#S4.4.1)).

<!-- zdroj: app:src/ui/live-follow-ui.ts:7, :26 ZOOM_FAR, :27 ZOOM_READABLE, :32 gap 8000 / idle 20_000 · strings.ts live.followOn, live.followOff · 3.30.0: spec 097 O1, O3, ZADANI_DEV §6 (◎ v hlavním okně další okna nevypne) · oblouk vedle značek: app:16cba085 src/card-signals.ts showAgent -->

<a id="S4.1.2"></a>
### S4.1.2 Dostosowanie panelu

Każda sekcja śledzenia badania ma jeden wybór: **Rozwinięta**, **Zwinięta** albo **Ukryta**. Wybór obowiązuje dla
panelu i przeglądu.

- **Granice:**
  - sekcje: **Trwa praca** (w przeglądzie **Teraz**), **Czeka na załatwienie**, **Ostatnie zmiany** (w przeglądzie
    **Przebieg**), **W kolejce** (w przeglądzie **Kolejka**) i tylko w przeglądzie **Linie** oraz **Co wie badanie**;
  - sekcja bez wyboru (**domyślna**) pokazuje się jak wcześniej: panel zwija, co się nie mieści (**zwinięta, brak
    miejsca**), przegląd ma zwinięte sekcje **Kolejka** i **Co wie badanie**. Sekcji z wyborem panel sam nie zwija;
  - kliknięcie nagłówka sekcji to trwały wybór (rozwinąć / zwinąć);
  - wybór zapamiętuje się na tym urządzeniu dla wszystkich drzew, nic się nie synchronizuje. Wcześniejsze ręczne
    zwinięcie sekcji przejmuje się jeden raz;
  - **Przywróć domyślne** usuwa wszystkie wybory. Przywrócenie domyślnych i ukrycie sekcji z jej menu można przez
    chwilę cofnąć (**Cofnij**). Gdy ukryte są wszystkie sekcje, panel mówi **Wszystkie sekcje są ukryte.**
- **Czeka na załatwienie zwinięte lub ukryte:**
  - nowa pozycja sekcji nie rozwija. Nagłówek pokazuje liczbę i **N nowych**; wyróżnione, gdy jest wśród nich
    decyzja lub zgoda (**w tym decyzja lub zgoda**);
  - ukryte zostawia etykietę **Czeka N** w nagłówku panelu, w podsumowaniu zwiniętego panelu, w pasku na telefonie
    i w przeglądzie. Kliknięcie pokazuje sekcję w przeglądzie, dopóki przegląd się nie zamknie (**Ukryta sekcja,
    widoczna do zamknięcia przeglądu.**).
- **Obsługa:** aplikacja: **⋯ → Dostosuj panel…** w nagłówku panelu i przeglądu; prawy przycisk albo długie
  naciśnięcie na nagłówku sekcji (także klawisz Menu lub Shift+F10); **Ustawienia → Śledzenie badania**. Na
  telefonie jako panel wysuwany od dołu.
- **Obowiązuje od:** aplikacja 3.22.0
- **Od aplikacji 3.27.0:** **Dostosuj panel** ma dwie karty, takie same w oknie, w panelu wysuwanym od dołu na
  telefonie (zamyka go **Gotowe**) i w **Ustawienia → Śledzenie badania**:
  - **Sekcje i kolejność:** wszystkie sześć sekcji na jednej liście i w jednej kolejności dla panelu i przeglądu
    (panel pomija **Linie** i **Co wie badanie**). Każdy wiersz ma wybór **Rozwinięta** / **Zwinięta** / **Ukryta**
    (ukryty wiersz „ukryta”). Wiersz przesuwa się strzałkami ↑ ↓ (na skrajach nie działają), Alt+↑ / Alt+↓,
    przeciąganiem za ⠿ (Esc anuluje przeciąganie; na telefonie uchwytu nie ma) albo w menu sekcji **Przesuń w górę**
    / **Przesuń w dół**. Czytnik ekranu powie nowe miejsce („… przeniesiono na pozycję 2 z 6.”). Domyślna kolejność:
    **Trwa praca** (**Teraz**), **Czeka na załatwienie**, **Linie**, **Ostatnie zmiany** (**Przebieg**), **W kolejce**
    (**Kolejka**), **Co wie badanie**. Gdy panel się nie mieści, zwija sekcje od dołu tej kolejności;
  - **Na górze:** **Stan** jest zawsze widoczny („zawsze widoczny”). **Ostatnie 24 h** (części **osoby**,
    **źródła**) i **Ten miesiąc** (części **sesje**, **koszt**) mają każdy przełącznik i swoje części; kafelek
    z obiema wyłączonymi częściami znika. **Koszt** jest domyślnie wyłączony („Koszt widać dopiero po włączeniu.”).
    Na telefonie **Ten miesiąc** jest szary („Na telefonie niewidoczny.”). **Śledzenie w** można ukryć („Tylko
    podczas śledzenia na żywo.”), śledzenie działa wtedy w widoku wybranym wcześniej;
  - stopka: **Przywróć domyślne** przywraca stany sekcji, kolejność i **Na górze** (koszt znów ukryty), bez pytania,
    z powiadomieniem „Przywrócono domyślne” i **Cofnij** przez 8 s; **Wszystkie ustawienia śledzenia ›** otwiera
    Ustawienia. Ukrycie sekcji bezpośrednio w oknie **Dostosuj panel** nie jest ogłaszane, ukrycie z menu sekcji tak
    („Sekcja ukryta”, **Cofnij**);
  - wybory obowiązują na tym urządzeniu dla wszystkich drzew, dla panelu i Przeglądu badania, ze śledzeniem i bez
    niego. Wcześniej zapisane wybory zostają.
- **Od aplikacji 3.34.0:** **Ostatnie zmiany** i **Przebieg** to jedna sekcja **Dziennik** ([S4.1.9](#S4.1.9)),
  a **Sekcje i kolejność** ma znów sześć wierszy. Wiersz **Dziennik** stoi w miejscu **Ostatnie zmiany**
  (**Przebieg**); otwarty z przeglądu i w **Ustawienia → Śledzenie badania** ma uwagę „w panelu: Dziennik (ostatnie
  zmiany)”. Wcześniejsze wybory przejmuje się raz: Dziennik jest ukryty tylko wtedy, gdy ukryte były i **Przebieg**,
  i dawny **Dziennik badań**; gdy ukryty był tylko **Przebieg**, Dziennik nie ma wyboru (rozwinięty); w innym razie
  obowiązuje wybór **Przebiegu**. Wiersz **Dziennik badań** znika z kolejności. **Przywróć domyślne** zapomina też
  widok domyślny Dziennika ([S4.1.11](#S4.1.11)).

<!-- zdroj: 3.34.0: app:1bbfeb5c src/ui/live-section-prefs.ts PREF_KEYS, DEFAULT_ORDER (diary za changes), completeOrder · src/ui/live-section-edit.ts sectionTitle diary → live.diary.editTitle, sectionAlias onlyInOverview · src/ui/research-overview-ui.ts FOLDED_BY_DEFAULT (queue, knows), offeredKeys · strings.ts live.diary.editTitle, live.onlyInOverview · app:3801a9c2 src/ui/live-section-prefs.ts PREF_KEYS (šest, diary → changes), záznam v3 migratedRecord (changes hidden jen s diary hidden, jinak bez volby; diary z pořadí pryč) · src/ui/live-section-edit.ts sectionTitle changes → live.diary.title, panelNote · app:4c12716c resetLiveSections zapomene diaryDefaultRecord · strings.ts live.diary.title, panelNote · CHANGELOG.cs.md 3.34.0 -->
<!-- zdroj: app:src/ui/live-section-prefs.ts SECTION_PREFS_KEY, PREF_KEYS, OVERVIEW_KEYS, OLD_PANEL_KEY · src/ui/live-section-edit.ts · src/ui/live-section-edit-ui.ts · src/ui/research-ui.ts:282 waitingHeadInfo, :312 waitingChip, :3180 toggle, :3215 resetLiveSections, :3225 hideLiveSection · src/ui/research-overview-ui.ts:376 shownOnce · strings.ts live.editPanel(Menu), sectionExpanded/Collapsed/Hidden/Default, resetDefaults, autoFoldedNote, allHidden, waitingShort, importantHint, shownOnce, settings groupResearchFollow · commity c4b1dcc, a56232a · spec 044 K1–K5 · 3.27.0: app 28bbebeb src/ui/live-section-prefs.ts DEFAULT_ORDER, TOP_KEYS, TOP_DEFAULTS (záznam v2: pořadí, nahoře; v1 se čte beze změny) · 0b090a80 src/ui/live-section-edit-ui.ts (Sekce a pořadí / Nahoře, ⠿ ne v listu, Alt+↑↓, Escape tažení, Hotovo) · src/ui/research-ui.ts resetLiveSections (RESTORED_TOAST_MS 8000, live.undo), hideLiveSection (hiddenToast, undo.undo) · strings.ts live.groupSections, groupTop, alwaysShown, topDay, partPersons, partSources, topMonth, partSessions, partPrice, priceHelp, monthPhoneNote, topFollowIn, followInHelp, moveUp, moveDown, movedSr, allFollowSettings, settingsNote, restoredToast, hiddenToast, done · spec 057 K1.1–K1.7, K2.1 -->

<a id="S4.1.3"></a>
### S4.1.3 Śledzenie w wachlarzu i na mapie

Śledzenie agenta ([S4.1.1](#S4.1.1)) działa w Rodzinie, w wachlarzu i na mapie. Przełącznik **Śledzenie w** zmienia
widok, a śledzenie zostaje włączone. Wachlarz się przy tym nie porusza, tylko oznacza, gdzie się pracuje; mapa
pokazuje miejsce pracy pierścieniem.

- **Wachlarz:**
  - środkiem wachlarza jest **Osoba w centrum uwagi** sprzed włączenia śledzenia (domyślnie), **Osoba domyślna** albo
    **Wybrana osoba** (dla jednego drzewa). Nigdy nie jest to osoba, nad którą agent pracuje. **Przypiąć jako środek**
    zatrzymuje osobę jako środek, **Odpiąć środek** ją puszcza; nowy środek przenika się w 150 ms;
  - osoba, nad którą się pracuje, ma obrys w kolorze sesji i mignie dwa razy, gdy praca się przesunie i gdy śledzenie
    przejdzie do wachlarza. Wąski wycinek dostaje znacznik poza wachlarzem;
  - osoba poza wachlarzem dostaje etykietę **Praca poza wachlarzem:** przy najbliższej osobie wachlarza, w tej
    kolejności: mąż albo żona, rodzeństwo, przodek za krawędzią wachlarza, przy potomku środek, inaczej pierwszy przodek
    do 12 pokoleń wstecz.
- **Mapa:**
  - miejsce pracy ma pierścień w kolorze sesji: pełny pierścień to **miejsce wpisu** (miejsce źródła, nad którym agent
    pracuje, gdy badanie je wysyła), przerywany to **miejsce osoby** (pierwsze miejsce z położeniem z urodzenia,
    zamieszkania, ślubu, zgonu). Nigdy nie jest to siedziba archiwum;
  - pierścień raz pulsuje, gdy śledzenie przejdzie na mapę. Mapa przesuwa się tylko wtedy, gdy miejsce pierwszej sesji
    jest poza widokiem, a mapa nie jest wstrzymana. Ręczne przesunięcie mapy ją wstrzymuje (**Przesuwanie mapy
    wstrzymane**) do **Powrót do agenta**;
  - miejsce bez położenia pokazuje u góry wiersz „… – bez położenia na mapie” z **Otwórz w Miejscach** (do aplikacji
    3.37.0 **Wyszukać położenie**), a na komputerze z badaniem **Ustal w badaniu** ([A6.5.2](A6-views.md#A6.5.2));
    osoba bez miejsca „… – bez miejsca”;
  - legenda **Znaczenie wyróżnień** objaśnia pierścienie, ślad i pusty znacznik.
- **Ślad sesji:** w Rodzinie, wachlarzu i na mapie osoby i miejsca, nad którymi się pracowało, bledną z wiekiem:
  najwyżej ostatnie 8 zmian, żadna starsza niż 60 minut. Na mapie to puste pierścienie, miejsca jednej sesji łączy
  kropkowana linia (nie na telefonie). Ślad można wyłączyć.
- **Granice:**
  - gdy działa kilka sesji, każda ma numer (widoczny od dwóch) i kolor: pierwsza główny, kolejne akcentowy;
  - praca nad ślubem jest śledzona przy parze: w centrum uwagi jest mąż, inaczej żona;
  - ustawienia obowiązują na tym urządzeniu dla wszystkich drzew, wybrana osoba tylko dla swojego drzewa. Na
    telefonie widok jest uproszczony.
- **Obsługa:** aplikacja: przy śledzeniu **Śledzenie w** (Rodzina, Wachlarz, Mapa); **Ustawienia → Śledzenie
  badania** → **Śledzenie agenta w** (używane przy włączeniu śledzenia i przy **Powrót do agenta**), **Środek
  wachlarza przy śledzeniu** (**Wybrać osobę**, **Zmienić**), **Ślad sesji w Rodzinie, wachlarzu i na mapie**;
  w wachlarzu **Przypiąć jako środek** / **Odpiąć środek**.
- **Obowiązuje od:** aplikacja 3.24.0
- **Od aplikacji 3.25.0:** legenda mapy mówi „Pusty znacznik: miejsce bez osoby wśród pokazanych miejsc”, a miejsce
  pracy bez osoby na mapie „na razie bez osoby na mapie” (wcześniej „poza zakresem mapy”).
- **Od aplikacji 3.30.0:** **Śledzenie agenta w** dotyczy tylko okna głównego; inne okna śledzą w widoku, który
  pokazują ([S4.1.7](#S4.1.7)). Na komputerze z myszą (okno szersze niż 640 px) mówi to pomoc w Ustawieniach:
  „Dotyczy okna głównego przy włączeniu śledzenia i przy Powrót do agenta. Inne okna śledzą we własnym widoku.”

<!-- zdroj: app:src/ui/live-follow-ui.ts (hlavička, followIn) · src/live-follow-prefs.ts · src/live-follow-targets.ts TRAIL_MAX=8, TRAIL_MAX_AGE_MS=60 min, fanCenter, sessionNumbers, sessionTone · src/live-follow-map.ts · src/fan-follow-anchor.ts MAX_UP=12 · src/ui/fan-follow-ui.ts · src/ui/map-follow-ui.ts PAN_MARGIN=64, PAN_MS=400, telefon bez čáry · strings.ts settings.groupResearchFollow, researchFollowNote, followView(Help), followFanCenter*, followTrail(Help); live.followIn, mapPaused, legendTitle, legendTrail, legendRecord, legendPerson, legendOut; fan.pin, unpin, centerLabel, workOutside; map workRecord, workPerson, outScope, noCoords, noPlace, locate · CHANGELOG.cs.md 3.24.0, 3.25.0 · spec 043 · 3.30.0: app:e7e79873 src/ui/live-section-edit-ui.ts (isMouseWide → settings.followViewHelpWindows) · src/breakpoints.ts MQ_MOUSE_WIDE · spec 097 O5, ZADANI_DEV §8 -->

<a id="S4.1.4"></a>
### S4.1.4 Zmiany z badania bez migania

Zmiana z badania pojawia się w drzewie od razu, bez przerysowania całego ekranu. Karty, które zostają, trzymają swoje
miejsce; to, co przybyło, ubyło albo się zmieniło, pokazuje się krótko ruchem.

- **Granice:**
  - zostające karty przesuwają się płynnie (320 ms). Nowa osoba wyrasta ze swojej linii, a wzdłuż linii przebiega
    światło; usunięta cofa się do swojej linii; scalona osoba spływa w tę, która zostaje (po tym samym nazwisku,
    urodzeniu ±1 rok, wspólnym rodzicu albo partnerze); zmieniona karta ma obrys w kolorze sesji;
  - ruchem pokazuje się najwyżej 12 nowych kart; przy ponad 60 zmienionych osobach ruch jest pomijany, a zmiany
    pokazują się od razu. Na telefonie i tablecie czasy są krótsze (×0,875);
  - nowa osoba poza widokiem dostaje znacznik przy krawędzi („Dodano poza widokiem: …”, 4 s). Powiększenie ani osoba
    w centrum uwagi się nie zmieniają. Czytnik ekranu ogłasza zmiany;
  - wyłączony **Ruch przy wczytywaniu zmian** i ograniczenie ruchu w systemie pokazują zmiany od razu, tylko
    wyróżnione („W systemie włączono ograniczenie ruchu, dlatego zmiany pojawiają się bez ruchu.”).
- **Obsługa:** aplikacja: **Ustawienia → Śledzenie badania → Ruch przy wczytywaniu zmian** (domyślnie włączony).
- **Od aplikacji 3.32.0:** osoba zastępcza „?”, która przy wczytaniu dostała nowe ID, nie jest ani nowa, ani usunięta:
  nie ogłasza jej ani znacznik przy krawędzi, ani czytnik ekranu; ogłaszane są tylko prawdziwe osoby. Dotyczy to też
  stanu po wysłaniu do badania i po cofnięciu scalenia.
- **Obowiązuje od:** aplikacja 3.24.0

<!-- zdroj: app:src/live-transition.ts LIVE (move 320 ms, maxAnimatedNew=12, maxChangedForScene=60, ×0.875 touch), src/live-diff.ts (merge guess: surname, birth ±1, parent/partner) · strings.ts settings.liveMotion, liveMotionHelp, liveMotionReduced, edgeAdded · CHANGELOG.cs.md 3.24.0 · spec 055 · 3.32.0: app:6c90cc34 (134 V-N6: realPeople, zástupná „?“ s novým ID se nehlásí) -->

<a id="S4.1.5"></a>
### S4.1.5 Przegląd badania bez śledzenia

**Przegląd badania** można otworzyć przy każdym drzewie z badania także bez śledzenia. Drzewo nie przełącza się przy
tym na wersję badania, nie blokuje się i można je dalej edytować. Co Przegląd pokaże, zależy od tego, czy most
badania odpowiada.

- **Most odpowiada** (badanie na tym komputerze działa): Przegląd pokaże to samo co podczas śledzenia (kafelki
  i wszystkie sekcje) z regularnego zapytania do mostu; pod **Stan** „odświeżono …”. **Czeka na załatwienie** i zarządzanie
  liniami działają przez most. Pod nagłówkiem stoi „Drzewo przełączy się na wersję badania i nie będzie można go
  edytować.” z przyciskiem **Śledź na żywo**. Gdy agent w międzyczasie zacznie pracować, nad tym stoi „Agent zaczął”,
  a przycisk jest wyraźniejszy; samo nic się nie przełącza. W Archiwum Strom tego paska nie ma.
- **Most nie odpowiada:**
  - **Stan** „Badanie nie działa” z **Włącz** (gdzie badania nie da się włączyć z aplikacji, stoi tam, jak je
    uruchomić);
  - **Czeka na załatwienie** tak, jak badanie ostatnio podało je na tym urządzeniu, ze „stan na …”; starsze niż 7 dni się
    nie pokazuje;
  - **Linie** z pliku drzewa: nazwa i liczba osób, nic o pracy nad nimi; **Co wie badanie** i w stopce **Gdzie brakuje
    dowodów: N osób ›**;
  - sekcji **Teraz**, **Przebieg** i **Kolejka** nie ma; jeden wiersz je wymienia, np. „Teraz, Przebieg i Kolejka:
    po włączeniu badania.” (ukryte sekcje pomija; gdy ukryte są wszystkie trzy, wiersza nie ma). Gdy tylko most odpowie,
    Przegląd przerysuje się sam.
- **Telefon** nie pyta mostu: **Stan** „Tylko z drzewa” i „Pracę agenta widać na komputerze z badaniem.” W poziomie
  stan zostaje na górze, a sekcje przewijają się pod nim.
- **Gdzie indziej w aplikacji:** bez śledzenia pracę agenta i kolejkę, gdy most odpowiada, pokazuje też widok Tabela
  ([A6.7.14](A6-views.md#A6.7.14)).
- **Obsługa:** aplikacja: **Badanie → Przegląd badania**; **Przegląd drzewa → Na czym się skupić → Badanie ›** (przy
  drzewie bez osób w nagłówku okna); na telefonie i tablecie w działaniach drzewa, grupa **Badanie**; w Przeglądzie
  **Śledź na żywo**.
- **Obowiązuje od:** aplikacja 3.27.0
- **Od aplikacji 3.28.0:** gdy most odpowiada, **⋯** przy zadaniu w **Kolejce** zmienia jego miejsce jak podczas
  śledzenia: **Zrób jako następne** z **Cofnij** ([S4.2.2](#S4.2.2)), a gdzie badanie je oferuje, **Na koniec**
  i **Przywróć domyślne** ([S4.2](#S4.2)). Tak samo w wynikach wyszukiwania ([S4.2.1](#S4.2.1)) i w osobnym oknie
  Przeglądu ([S4.1.6](#S4.1.6)), gdzie robi to główne okno. Zapisuje to most badania; śledzenie się nie zaczyna,
  drzewo się nie przełącza i można je dalej edytować. Kolejka zaraz potem wczytuje się z badania, bez czekania na
  regularne zapytanie. Bez mostu (Przegląd z drzewa, telefon) nic się nie zmienia.
  Tak samo Przegląd bez śledzenia pyta most o stan zaraz po każdym zapisie przez most: w **Czeka na załatwienie**
  odpowiedź, **Dodaj plik**, **Wysłano** i **Przywróć do załatwienia**, odpowiedź na pytania o miejsca i o rosnącą
  gałąź; w **Linie** założenie, edycja, przeniesienie, wstrzymanie, zakończenie i wznowienie linii; rozstrzygnięcie
  sprzeczności, cofnięcie wartości oraz weryfikacja lub potwierdzenie danej przez most. Okno Przeglądu
  ([S4.1.6](#S4.1.6)) dostaje nowy stan od okna głównego, które robi zapis.
- **Od aplikacji 3.28.0:** Przegląd badania bez śledzenia da się zamknąć przyciskiem ⤡ i ×; panel badania, który był widoczny obok niego,
  po zamknięciu Przeglądu pokaże się znowu. **Zakończ śledzenie** w otwartym Przeglądzie tylko kończy śledzenie,
  a Przegląd zostaje otwarty bez śledzenia; zakończenie, które aplikacja robi sama (na przykład przełączenie do
  archiwum), go zamyka. Przełączenie na inny widok zamyka Przegląd bez śledzenia jak ⤡; Przegląd śledzonego badania
  zostaje.

<!-- zdroj: app:f05fff8e, 48573de6 src/ui/research-overview-ui.ts renderResearchOverview (source live | bridge | tree; fromTree vynechá working, changes, queue), appendOverviewStateOff (notRunning, turnOn / researchLiveStartHow; telefon phoneTreeOnly, phoneWhy), overviewFollowStrip (activeResearchAgentless → bez pruhu; agentStarted, followNote), appendOverviewWaitingAsOf (asOf), appendOverviewSkeletonLines, appendOverviewFoot (missingLink) · src/research-overview-source.ts BRIDGE_ONLY_SECTIONS, afterTurnOnKeys, skeletonLines (_STROM_DIRECTION, místa osob) · src/research-device.ts WAITING_MAX_AGE_MS = 7 dní · src/ui/research-ui.ts OverviewViewing (refreshedAt, agentStarted, waitingAt) · src/ui/tree-actions.ts researchOverview · 8d564b35 src/ui/tree-overview.ts treeOverviewResearchLinkHtml (sekce focus, bez osob v záhlaví) · strings.ts live.followNote, agentStarted, notRunning, turnOn, afterTurnOn, refreshedAgo, asOf, phoneTreeOnly, phoneWhy, researchLink, missingLink, treeOverview focus · CHANGELOG.cs.md 3.27.0 · spec 057 K1.8–K1.12 · 3.28.0: app:bb6c0d07 src/ui/research-ui.ts researchSession (sledovaný, jinak prohlížený přes most), openLiveTaskMenu, researchStatusAfterWrite / statusAfterWriteWay (bez sledování hned askResearchBridge, jen počítač), src/ui/research-offline-ui.ts taskMenuOrders (queue.next; queue.own last, default), changeTaskOrder, writeTaskOrder · CHANGELOG.cs.md 3.28.0 (c04a7199) · spec 052 K5.1, K5.6; spec 057 §7 · prace/1113-app-jako-dalsi-bez-sledovani · app:3c751bea src/ui/research-ui.ts researchStatusAfterWrite (Čeká: sent, unsent, odpověď, soubor; linie; větev), researchViewedStatusAfterWrite, viewedWriteSession (jen prohlížený přes most, ne sledovaný, ne ze stromu) · research-waiting-write-ui.ts, research-directions-ui.ts, direction-form-ui.ts, research-offline-ui.ts, research-sync-ui.ts, verify-ui.ts, waiting-places-ui.ts · e2e/overview-write-unfollowed.spec.ts (do 3 s, okno bez dotazu na most) · strings.ts live.waitingWrite.sent, unsent, file · spec 083 · prace/1113-app-hledani-v-prehledu bod 2 · od 3.28.0 zavření a Ukončit sledování: app commit 3f2e19f8 (panel výzkumu skrytý pod Přehledem bez sledování, Ukončit sledování nechá Přehled otevřený, jiný pohled ho zavře) -->

<a id="S4.1.6"></a>
### S4.1.6 Przegląd badania w osobnym oknie

Na komputerze **Przegląd badania** można otworzyć w osobnym oknie, na przykład na drugim monitorze. Okno tylko
pokazuje: stan badania wysyła mu okno główne, a to, co zrobi się w oknie, wykonuje okno główne. Z mostem badania
okno nie rozmawia.

- **Gdzie to działa:** przy drzewie z badania, ze śledzeniem i bez niego ([S4.1.5](#S4.1.5)), na tych samych
  warunkach co widok w oknie ([A6.8](A6-views.md#A6.8)): komputer, okno szersze niż 640 px.
- **Układ:** podsumowanie na całą szerokość, pod nim sekcje w kolumnach według szerokości okna:
  - poniżej 1100 px jedna kolumna jak Przegląd w oknie głównym, od 1100 px dwie, od 1600 px trzy. Do mniejszej liczby
    kolumn okno wraca dopiero 24 px poniżej progu, żeby przeciąganie krawędzi nie migało;
  - kolumna ma najwyżej 660 px szerokości, kolumny stoją pośrodku i każda przewija się sama;
  - sekcje idą w kolejności Przeglądu (**Dostosuj panel**, [S4.1.2](#S4.1.2)) i dzielą się na kolumny po kolei tak,
    żeby najwyższa kolumna była jak najniższa. Trzy kolumny, z których jedna miałaby mniej niż jedną piątą wysokości,
    to dwie;
  - podział zmienia się przy zmianie liczby kolumn, przy zwinięciu, rozwinięciu, ukryciu lub przeniesieniu sekcji
    i po **Wczytaj więcej** w **Kolejce**; nowe dane z badania ani pisanie go nie zmieniają;
  - długa sekcja (z polem wyszukiwania albo z więcej niż 8 wierszami) ma w kolumnie przyklejoną głowę: nagłówek, pole
    wyszukiwania, chipy i liczba znalezionych zostają na górze, wiersze przewijają się pod nimi;
  - przy zmianie szerokości przez próg zostaje rozpoczęte wyszukiwanie, kursor i sekcja, która była na widoku;
  - ustawienia sekcji ([S4.1.2](#S4.1.2)) obowiązują także w oknie.
- **Nagłówek okna:** „{drzewo} · Przegląd badania”, pod nim nazwa badania, po prawej zależnie od stanu **Śledź na
  żywo** albo zakończenie śledzenia, i ⋯. Bez ⤡, × i **Śledzenie w**.
- **Akcje:** pokazanie osoby w drzewie, odpowiedź w **Czeka na załatwienie**, zarządzanie liniami, miejsce zadania
  w kolejce, wyszukiwanie w **Kolejce** ([S4.2.1](#S4.2.1)), **Śledź na żywo** i jego zakończenie, **Włącz**,
  a w sekcji **Weryfikacja** **Zatrzymaj** i **Zweryfikuj dane w drzewie…**
  ([S7.5](S7-reliability-and-verification.md#S7.5)) wykonuje okno główne. Wyszukiwanie i strony kolejki czyta okno
  główne ze swojego mostu i wynik wysyła oknu. Po akcji, której wynik widać w oknie głównym (na przykład pokazanie
  w drzewie albo okno dialogowe **Zweryfikuj dane w drzewie**, które otwiera się w oknie głównym), okno prosi
  o przeniesienie okna głównego na wierzch; po **Zatrzymaj** nie. Wyszukiwanie w **Czeka na załatwienie** i **Co wie badanie**
  ([S4.4.2](#S4.4.2), [S3.7.1](S3-what-the-research-knows.md#S3.7.1)) okno filtruje samo.
- **Wyróżnienie:** to, co drzewo w oknie głównym właśnie wyróżnia, okno pokazuje podświetleniem przycisku tej grupy:
  **Pokaż w drzewie** przy linii w **Teraz** i w **Linie**, liczba znalezionych osób linii i **Pokaż zmienione
  w drzewie** w **Przebiegu** (od aplikacji 3.34.0 w **Dzienniku**). Po zakończeniu wyróżnienia lub zamknięciu okna
  głównego nic nie jest podświetlone. Gdy filtr **Przebiegu** (**Dziennika**) ponownie wyróżni zmienione osoby, okno główne nie przechodzi na wierzch; filtr bez osób kończy
  wyróżnienie w oknie głównym.
- **Stany okna:**

| Stan | Co okno pokazuje |
|---|---|
| śledzone na żywo | to samo co Przegląd podczas śledzenia |
| nieśledzone, most odpowiada | to samo co Przegląd bez śledzenia ([S4.1.5](#S4.1.5)) z paskiem **Śledź na żywo** |
| badanie nie działa | „Badanie nie działa · widać to, co jest w drzewie” z **Włącz**; **Czeka na załatwienie** z pamięci ze „stan na …” |
| okno główne przełączyło się na drzewo bez badania | „To drzewo nie ma badania”, „Okno główne przełączyło się na drzewo {drzewo}, które nie ma badania.” i **Zamknij okno**; po powrocie do drzewa z badaniem okno wraca samo |
| okno główne jest zamknięte | pasek „Okno główne jest zamknięte · stan z {czas}, tylko do odczytu”, ostatni stan, akcje wyszarzone; **Otwórz Strom** ([A6.8.2](A6-views.md#A6.8.2)) |
| drzewo usunięte albo zablokowane | jak widok w oknie ([A6.8.2](A6-views.md#A6.8.2)) |

- **Granice:** dopóki okno Przeglądu jest otwarte, okno główne własnego Przeglądu nie rysuje; otwarty zamyka się
  po otwarciu okna. Mały panel badania zostaje. **⤢ Otwórz przegląd**, **Badanie → Przegląd badania** i pozycja
  w menu ⧉ wtedy tylko przenoszą okno Przeglądu na wierzch („Przegląd badania jest w osobnym oknie · kliknięcie
  przeniesie je na wierzch”). Po zamknięciu okna wszystko jest jak wcześniej.
- **Od aplikacji 3.30.0:** dopóki okno Przeglądu jest otwarte, mały panel w oknie głównym na komputerze (okno
  szersze niż 1024 px) pokazuje tylko nagłówek i **Trwa praca**. **Czeka na załatwienie**, **Ostatnie zmiany**
  i **W kolejce** są w oknie Przeglądu.
  - sekcja **Trwa praca** jest zawsze rozwinięta, także gdy w **Dostosuj panel** ([S4.1.2](#S4.1.2)) jest zwinięta
    albo ukryta; wybór się zachowuje i obowiązuje znowu po zamknięciu okna. Gdy agent nie pracuje, stoi tam „Teraz
    nie trwa żadna praca”;
  - etykiety **Czeka N** w nagłówku, etykiet czekających pozycji i nowych zmian w podsumowaniu zwiniętego panelu ani
    „Wszystkie sekcje są ukryte.” wtedy nie ma. Paski pod nagłówkiem (na przykład **Śledzenie w**) i liczba sesji pod
    panelem zostają;
  - panel sam się nie zwija; gdy **Trwa praca** się nie mieści, przewija się;
  - po zamknięciu okna Przeglądu panel jest cały, a sekcje są zwinięte i rozwinięte jak wcześniej. Przy zwężeniu
    okna do 1024 px i mniej panel jest cały, po poszerzeniu znowu tylko **Trwa praca**;
  - **⤢** w panelu przenosi okno Przeglądu na wierzch;
  - telefon, tablet, zakończone śledzenie i panel bez śledzenia są bez zmian.
- **Obsługa:** aplikacja: ⧉ w nagłówku Przeglądu (między ⋯ a ⤡); ⧉ **Otwórz w nowym oknie** obok przełącznika
  widoków → **Przegląd badania**.
- **Od aplikacji 3.34.0:** **Dziennik** ([S4.1.9](#S4.1.9)) jest także w oknie Przeglądu. Okno przejmuje z głównego
  okna widok, okres z wczytanymi dniami, filtry (linię, rodzaje, archiwum lub miejsce, osobę), rozwinięte sesje
  i listy, więc pokazuje to samo bez ponownego wczytania. Kolejne dni, starsze zmiany i wyszukiwanie w całym badaniu
  czyta główne okno ze swojego mostu i wysyła je do okna. Kliknięcie osoby pokaże ją w drzewie w głównym oknie. Okno
  węższe niż 440 px pokazuje Dziennik wąsko jak telefon ([S4.1.9](#S4.1.9)).
- **Od aplikacji 3.35.0:** w oknie przeglądu można też każdą sekcję otworzyć w osobnym oknie ([S4.1.12](#S4.1.12)).
  W nagłówku okna przeglądu jest ⧉ z **Zapamiętaj to okno** ([A6.8.5](A6-views.md#A6.8.5)); zapamiętane okno
  przeglądu po uruchomieniu wraca na swoje miejsce. Przegląd otwarty w oknie głównym lub w oknie otwiera też
  zapamiętane sekcje.
- **Obowiązuje od:** aplikacja 3.28.0; 3.30.0: mały panel obok okna tylko z **Trwa praca**

<!-- zdroj: app:4b1373a7 src/windows/overview-window.ts (research-state bez adresy a tokenu mostu, OVERVIEW_ACTION_IDS, OVERVIEW_ACTIONS_TO_MAIN, 6g) · src/windows/overview-main.ts · src/ui/research-overview-ui.ts OVERVIEW_WINDOW_COLS_MIN 1100, WINDOW_LEFT (working, waiting, directions), overviewMode 'window', overviewWindowButton (jen canOpenWindows, ne sheet), canOpenResearchOverview · index.html html.window-overview (bez ⤡, ×, ⧉, Follow in) · src/windows/window-controls.ts renderMenu (overview: focusOverviewWindow / openInNewWindow) · strings.ts win.overviewHead, overviewOffNote, noResearch, noResearchNote, overviewInWindow, mainClosed · CHANGELOG.cs.md 3.28.0 · spec 079 P3 (K3), ZADANI_DEV §6 · prace/1113-app-okna-prehled (8a7575f0..4387a662) · app:3c2fde77 src/ui/overview-window-view.ts readQueuePage přes akci queue-list do hlavního okna (okno most nevolá) · app:3f9a5ca4 overview-window-view.ts treeVerifyNow (extras.verify), verifyStop → verify-stop, showVerifyBulkDialog → verify-bulk; evidenceHighlightNow (extras.highlight), endEvidenceHighlight → highlight-end, startPersonHighlight quiet · src/ui/research-ui.ts lightsGroup, markOverviewLit (is-lit, aria-current; nic při zavřeném hlavním okně) · research-overview-ui.ts lightsGroup direction (show-in-tree v Teď), changed (showChanged) · research-directions-ui.ts lightsGroup direction (dirShow), direction-found (dirFoundPersons) · strings.ts verify.section, bulkRow, stop, live.showInTree, dirShow, showChanged · spec 079 K3 · prace/1113-app-dorovnani-052-okna (2876d570..27f0bafb) · app:7f307c74 src/overview-columns.ts OVERVIEW_WINDOW_COLS_2 1100, OVERVIEW_WINDOW_COLS_3 1600, OVERVIEW_COLS_HYSTERESIS 24, OVERVIEW_SMALL_COLUMN 0.2, OVERVIEW_COLUMN_MAX 660, partitionContiguous, planOverviewColumns · src/ui/overview-columns-ui.ts (souhrn a pruhy nad sloupci, každý sloupec se posouvá sám, nové rozdělení jen při změně sloupců, sbalení, skrytí, přesunu, Načíst další; lepkavá hlava: pole nebo > 8 řádků; fokus, výběr v poli a oddíl na očích při změně šířky) · e2e/windows-overview-columns.spec.ts · CHANGELOG.cs.md 3.28.0 (e540e4b5) · spec 083 U3 · prace/1113-app-hledani-v-prehledu · 3.30.0: app:965e83f8 src/ui/live-panel-working-only.ts livePanelWorkingOnly (okno Přehledu, isDesktop > 1024 px, ne ukončené), livePanelDrawnSections (jen working), livePanelNothingAtWork · src/ui/research-ui.ts (třída working-only, bez štítků waiting a nových změn, bez samoskládání; overviewWindowOpenChanged, placeLivePanel při přechodu 1024 px; openResearchOverview → focusOverviewWindow) · strings.ts live.nothingAtWork · e2e/windows-overview-panel.spec.ts · CHANGELOG.cs.md 3.30.0 „Panel výzkumu vedle okna Přehledu“ · spec 079 U9 (rozhodnutí 27, 16. 11.) · dirigent:test/vysledek-1116-app-079-panel.md · 3.34.0: app:db4f595a src/ui/research-ui.ts overviewWindowOpenChanged → diaryHandover, diaryViewHandover (extras.diary), src/ui/overview-window-view.ts applyDiaryHandover, applyDiaryViewHandover, setDiaryRemote diary-read · e2e/research-diary.spec.ts „⧉ takes the day…“ · app:28b9dd11 (období a filtry do okna), 258353f8 (hledání v celém výzkumu přes hlavní okno), d1bec16e (log-read), 4a0a3d93 (pod 440 px úzký) · src/ui/research-diary-ui.ts diaryViewHandover (view, toggled, allShown, expanded, lineFilter, kinds, place, person) -->

<a id="S4.1.7"></a>
### S4.1.7 Śledzenie agenta w innych oknach

Podczas śledzenia badania ([S1.4](S1-connecting-app-and-research.md#S1.4)) agenta śledzi też każde inne okno drzewa
([A6.8](A6-views.md#A6.8)), każde we własnym widoku. Jedno okno można odłączyć i w międzyczasie oglądać w nim coś
innego; pozostałe okna śledzą dalej. Wszystkie okna są przy tym tylko do odczytu.

- **Kiedy:** gdy okno główne śledzi badanie na żywo. Dołącza każde inne okno, także otwarte przed włączeniem
  śledzenia (bez odświeżenia) albo dopiero w jego trakcie. Inne okno nie łączy się z mostem badania: stan agenta
  wysyła mu okno główne, bez adresu mostu.
- **Widok:** okno śledzi w widoku, który właśnie pokazuje. **Śledzenie agenta w** ([S4.1.3](#S4.1.3)) dotyczy tylko
  okna głównego, a **Powrót do agenta** nie przełącza widoku innego okna.
  - **Rodzina**, **Wachlarz**, **Mapa:** przeskok za agentem, znaczniki, ślad i legenda jak w oknie głównym
    ([S4.1.1](#S4.1.1), [S4.1.3](#S4.1.3));
  - **Tabela:** wiersz agenta ([A6.7.18](A6-views.md#A6.7.18));
  - **Potomkowie**, **Oś czasu:** bez przeskoków, mówi to pasek. Przesuwanie w nich nie wstrzymuje śledzenia. Po
    przełączeniu na Rodzinę, Wachlarz lub Mapę okno od razu przeskakuje do agenta.
- **Pasek pod nagłówkiem okna** mówi, jak okno śledzi (ikoną i tekstem). Ostatni jest zawsze **Przejdź do okna
  głównego**.

| Stan okna | Pasek | Przyciski |
|---|---|---|
| śledzi | „Śledzenie agenta · tylko do odczytu”; w Potomkach i na Osi czasu „Śledzenie agenta · w tym widoku bez przeskoków · tylko do odczytu” | **Odłącz to okno** |
| śledzi, agent nie pracuje nad nikim z tego drzewa | „Agent teraz nie pracuje · tylko do odczytu” | **Odłącz to okno** |
| wstrzymane | „Śledzenie wstrzymane · tylko do odczytu” | **Powrót do agenta**, **Odłącz to okno** |
| odłączone | „To okno nie śledzi agenta · tylko do odczytu” | **Śledź agenta** |
| połączenie z mostem przerwane | „Połączenie z badaniem przerwane · ponawianie” (bursztynowo) | **Odłącz to okno**, w odłączonym oknie **Śledź agenta** |

- **Wstrzymanie:** ręczne przesunięcie, powiększenie lub wybór osoby w oknie (w Tabeli przewinięcie lub kliknięcie
  w wiersze) wstrzymuje śledzenie tylko w tym oknie. Przywraca je **Powrót do agenta** albo wraca samo po 20 s bez
  dotyku. Wstrzymanie pokazuje pasek; pływającej etykiety wstrzymania ani „Przesuwanie mapy wstrzymane” inne okno nie
  ma. Wstrzymanie w oknie głównym nie wpływa na inne okna, a wstrzymanie w innym oknie nie wpływa na okno główne ani
  na pozostałe okna. Odświeżenie okna (F5) wstrzymanie anuluje.
- **Odłączenie:** **Odłącz to okno** zatrzymuje przeskoki za agentem w tym oknie; okno można swobodnie przeglądać
  i zostaje tylko do odczytu. Znaczniki agenta (karta osoby, nad którą trwa praca, wiersz agenta w Tabeli, znaczniki
  i ślad w Wachlarzu i na Mapie) w nim zostają. **Śledź agenta** ponownie dołącza okno i od razu przeskakuje do
  agenta. Odłączenie przetrwa odświeżenie okna (F5) i zostaje zapomniane wraz z końcem śledzenia.
- **Wybór z innego okna:** śledzące okno, które nie jest wstrzymane, osobę wybraną w innym oknie tylko zaznacza, także
  przy **Wybrana osoba** → **To okno**: **przełączaj** ([A6.8.1](A6-views.md#A6.8.1)); centrum zostaje przy agencie. Tabela
  zaznacza wiersz tej osoby, ale do niego nie przewija. Przeskok za agentem nie jest wysyłany innym oknom jako wybór
  osoby. Wstrzymane i odłączone okno kieruje się wyborem **To okno** jak poza śledzeniem. Wybór wysłany do okna głównego
  z **ustaw w centrum** okno główne śledzące agenta tylko zaznacza ([A6.8.4](A6-views.md#A6.8.4)).
- **Koniec:**
  - ◎ **Przestań śledzić** w oknie głównym zatrzymuje przeskoki tylko w oknie głównym; inne okna śledzą dalej;
  - **Zakończ śledzenie** (panel badania, menu **Badanie**, menu osoby) i koniec sesji kończą śledzenie we wszystkich
    oknach: pasek znika, drzewo znów można edytować, odłączenie zostaje zapomniane, a każde inne okno to zgłasza
    („Śledzenie badania zakończone · drzewo można edytować”).
- **Zamknięcie okna głównego podczas śledzenia:** jedno z innych okien samo staje się oknem głównym i śledzenie trwa
  w nim.
  - Zamknięcie rozpoznaje się po 3 s bez wiadomości od okna głównego ([A6.8.2](A6-views.md#A6.8.2)). Odświeżenie okna
    głównego (F5) niczego z tego nie uruchamia;
  - kolejność: najpierw okna, które śledzą agenta (śledzące i wstrzymane), potem odłączone; w każdej grupie od
    najstarszego okna. Okno Przeglądu badania ([S4.1.6](#S4.1.6)) głównym nie zostaje. Każde okno w kolejności czeka
    o 400 ms dłużej niż poprzednie i głównym zostaje tylko jedno;
  - to okno pokazuje „Okno główne zamknięte · śledzenie trwa w tym oknie…”, wczytuje się ponownie jako główne z tym
    samym widokiem i z ◎ włączonym, jeśli był włączony w zamkniętym oknie głównym. Pozostałe okna zgłaszają
    „Śledzenie przejęło inne okno” i zostają takie, jakie były (odłączone zostaje odłączone);
  - gdy ta przeglądarka nie ma zapisanego adresu mostu badania, żadne okno nie zostaje głównym, a okna pokazują „Nie
    można wznowić śledzenia · okno główne zamknięte” z **Ustaw jako główne** i **Otwórz Strom**
    ([A6.8.2](A6-views.md#A6.8.2));
  - bez śledzenia obowiązuje [A6.8.2](A6-views.md#A6.8.2) bez zmian.
- **Granice:** inne okna są tylko na komputerze ([A6.8](A6-views.md#A6.8)); telefon i tablet są bez zmian. Okno
  główne nie pokazuje, ile okien śledzi.
- **Obsługa:** aplikacja: na pasku innego okna **Odłącz to okno**, **Śledź agenta**, **Powrót do agenta**,
  **Przejdź do okna głównego**; w oknie głównym ◎ **Przestań śledzić** i **Zakończ śledzenie**.
- **Obowiązuje od:** aplikacja 3.30.0

<!-- zdroj: app:9cec9c30 (od 3714c539) src/windows/agent-follow-state.ts AgentFollow attached/paused/detached, agentFollowKey (sessionStorage jen detached), setLive (konec sezení zapomene odpojení), detach, attach, setPaused · src/windows/agent-state.ts, agent-mirror.ts, src/ui/agent-window-ui.ts (stav agenta z hlavního okna bez adresy a tokenu mostu, K1.3) · src/windows/sat-states.ts SatStrip, liveStrip (lost › paused › detached › idle › attachedNoJump › attached), STRIP_ICON, AMBER, writeStrip (tlačítka, goToMain poslední) · src/main.ts noJump (descendants, timeline) · src/ui/live-follow-ui.ts (další okno: pohled okna, Zpět pohled nepřepne, bez štítku pauzy ani mapPaused, pauza jen v okně, návrat po 20 s) · src/windows/window-selection.ts (připojené okno výběr jen vyznačí; skok agenta se nerozesílá) · src/windows/takeover.ts TAKEOVER_STEP_MS 400, takeoverOrder (sledující, pak odpojená; okno bez vlastního sledování ne), hasBridge (storedResearchBridge) · src/windows/become-main.ts, window-start.ts (◎ jako v zavřeném hlavním okně) · strings.ts win.agentAttached, agentAttachedNoJump, agentIdle, agentPaused, agentDetached, detach, attach, bridgeLost, followEnded, takingOver, takenOver, takeoverFailed, goToMain; live.followOff, followBack; research.stop · CHANGELOG.cs.md 3.30.0 „Sledování agenta ve všech oknech“ · spec 097 K1.1–K1.4, K2.1–K2.6, Rozhodnutí 16. 11. O1–O5, dotazy 3–5, 8 · app:docs/ZADANI_DEV_sledovani-ve-vsech-oknech.md §1–§4, §6, §7; ZADANI_UIX dotazy 10, 12 · prace/1116-app-097-sledovani-okna -->

<a id="S4.1.8"></a>
### S4.1.8 Teraz z kilkoma przebiegami

Przy badaniu, które potrafi przebiegi linii ([R7.10](R7-when-the-agent-works.md#R7.10)), sekcja **Teraz**
w **Przeglądzie badania** pokazuje jeden blok dla każdego przebiegu: przebieg całej kolejki i przebieg każdej linii
osobno. Każdy przebieg można śledzić i zatrzymać osobno.

- **Blok przebiegu:**
  - nagłówek: znak linii, jej nazwa i numer (G…), przy przebiegu całej kolejki **Cała kolejka**; po prawej stan:
    **pracuje**, **uruchamia się…**, **czeka na limit subskrypcji do 14:00**, **czeka na archiwum do 14:40**, **czeka
    na przeglądarkę archiwum** („Przeglądarkę archiwum ma teraz inny przebieg; ten poczeka, aż się zwolni.”),
    **czeka na pobieranie**, **czeka do …**, **kończy – agent dopisuje znalezione**, **zakończył o 11:52**;
  - pod nagłówkiem agent, od kiedy i jak długo, i ostatni krok (osoba – zadanie) jak dotąd ([S4.1](#S4.1));
  - przebieg całej kolejki, obok którego linie mają własne przebiegi: „Pomija: Przodkowie Jana Horáka, Potomkowie
    Marie Vlkovej”. Gdy właśnie kończy zadanie linii, która w międzyczasie dostała własny przebieg: „Dokończy T0103
    linii …, potem ją pominie.”;
  - zakończony przebieg zostaje w **Teraz** 60 s ze stanem **zakończył o …**. Pod nim, tylko przy końcu przez limit,
    **Wyczerpał się limit subskrypcji.**, a przy błędzie **Agent zakończył się błędem; szczegóły są w terminalu
    badania.**; przy przebiegu linii także **Linię znowu bierze cała kolejka.** Potem blok znika. Nowe otwarcie
    aplikacji zakończonych bloków nie pokazuje.
- **Kolejność bloków:** najpierw przebieg całej kolejki, potem przebiegi linii w kolejności linii
  ([R2.1.4](R2-lines-and-queue.md#R2.1.4)). Nagłówek sekcji to „Teraz · agenci: 3”; podsumowanie **Stan** przy dwóch
  i więcej przebiegach „Pracuje agentów: 3” i ewentualnie „1 czeka na limit do 14:00”. Od aplikacji 3.32.0 liczy się
  także przebieg, który czeka na archiwum, przeglądarkę archiwum albo pobieranie: wtedy tylko „1 czeka” (bez
  godziny).
- **Akcje bloku:**
  - **Pokaż w drzewie**: osoby linii, przy przebiegu całej kolejki osoba, nad którą pracuje agent;
  - **Śledź ten przebieg** / **● Śledzony**: tylko przy dwóch i więcej przebiegach i włączonym śledzeniu;
  - **Zatrzymaj** („Dokończy rozpoczęte zadanie i nie zacznie kolejnego”): od razu przez most, bez terminala, przy
    pracującym albo czekającym przebiegu; podczas zapisu **Zatrzymywanie…**, przy odmowie **Nie udało się zatrzymać
    agenta.** Znaczenie jest takie jak `strom run stop` ([R7.10.2](R7-when-the-agent-works.md#R7.10.2));
  - **Dokończ i zakończ**: otwiera terminal badania i prosi ten przebieg, by dokończył i się zakończył
    ([R7.3](R7-when-the-agent-works.md#R7.3)); przy pracującym przebiegu i przy przebiegu czekającym na przeglądarkę
    archiwum albo pobieranie. Przebieg czekający na limit albo archiwum go nie ma;
  - kończący się przebieg ma tylko **Pokaż w drzewie**. Zatrzymanie jednego przebiegu nie zmienia pozostałych;
    zatrzymać wszystkich naraz się nie da.
- **Śledzenie:** śledzi się jeden przebieg. Domyślny jest pierwszy niewstrzymany przebieg w kolejności **Teraz**;
  nowy przebieg śledzenia nie przełącza. Gdy śledzony przebieg się zakończy, śledzi się znowu domyślny.
  - w drzewie przy dwóch i więcej przebiegach jest pigułka **Śledzony: Przodkowie Jana Horáka ▾** z menu **Śledź
    przebieg** (numer i nazwa bloku, pod nimi agent i osoba; czekający przebieg szary ze swoim stanem; na końcu
    **Przestań śledzić**);
  - osoby wszystkich przebiegów są oznaczone jak dotąd ([S4.1.1](#S4.1.1)); śledzony przebieg ma pierwszy kolor
    śledzenia, pozostałe drugi. Zamiast numeru sesji niosą oznaczenie przebiegu: znak linii i numer bloku w **Teraz**
    („↑ 2”), przebieg całej kolejki tylko numer;
  - inne okna drzewa ([S4.1.7](#S4.1.7)) śledzą ten sam przebieg co okno główne.
- **Telefon:** bloki i stany są takie same, bez **Zatrzymaj**, **Dokończ i zakończ** i wyboru śledzonego przebiegu;
  pigułka mówi tylko, który przebieg jest śledzony, i oznaczone są tylko osoby śledzonego przebiegu.
- **Od aplikacji 3.35.0** (z badaniem 1.40.0) przebieg ma zamiast **Dokończ i zakończ** przycisk **Zakończ teraz**
  („Agent zapisze, co znalazł do zadania, i przebieg się zakończy”), od razu przez most, bez terminala, także na
  urządzeniu ([S5.12](S5-phone.md#S5.12)):
  - przy pracującym przebiegu, przebiegu czekającym na przeglądarkę archiwum albo pobieranie i przebiegu, który ma
    już zatrzymać się po dokończeniu zadania; także przy jedynym przebiegu całej kolejki bez bloków;
  - najpierw pyta: „Zakończyć przebieg teraz?” – „Rozpoczęte zadanie zostanie w kolejce.” – **Zakończ teraz** albo
    **Niech działa dalej**;
  - kończący się przebieg mówi, na czym się zakończy: „Zatrzyma się po zakończeniu zadania T0388 (…)” po
    **Zatrzymaj**, „Kończy teraz; zadanie T0388 (…) zostaje w kolejce” po **Zakończ teraz**. Przebieg, który ma
    zatrzymać się po zadaniu, można jeszcze zakończyć od razu;
  - znaczenie jest takie jak `strom run stop <run-…> --finish` ([R7.10.2](R7-when-the-agent-works.md#R7.10.2)); ze
    starszym badaniem zostaje **Dokończ i zakończ** przez terminal.
- **Granice:** przy starszym badaniu albo przy jedynym przebiegu całej kolejki **Teraz** jest jak dotąd.
- **Obsługa:** aplikacja: **Przegląd badania → Teraz**; pigułka **Śledzony:** w drzewie. Terminal:
  `strom run stop <run-…> [--finish]`.
- **Obowiązuje od:** aplikacja 3.31.0 (badanie 1.36.0); **Zakończ teraz** aplikacja 3.35.0 (badanie 1.40.0)
- **Od aplikacji 3.38.0 (badanie 1.43.0):**
  - czas „od” w wierszu agenta to początek sesji, która właśnie pracuje; początek przebiegu stoi obok z liczbą jego
    sesji („przebieg od 09:51 · 62 sesji”), w panelu, w **Teraz**, przy linii i na telefonie. Starsze badanie podaje
    tylko początek przebiegu;
  - blok przebiegu podaje agenta, model i dokładność („Codex · gpt-6 · wyższa”; na telefonie bez dokładności, całość
    w opisie wiersza). Przebieg uruchomiony z jednorazowym wyborem ([S4.2.3](#S4.2.3)) ma etykietę **jednorazowo**
    („Uruchomiono inaczej niż domyślnie (…).”). Starsze badanie podaje tylko agenta;
  - przebieg, który się zakończył, bo agent nie przyjął modelu ([R7.1.1](R7-when-the-agent-works.md#R7.1.1)), mówi
    „Uruchomienie zakończone: Codex nie zna modelu gpt-6 lub teraz go nie uruchomi.” z **Uruchom z domyślnym**
    (oznaczenie AI i terminal). Otwiera uruchomienie tego samego zakresu (cała kolejka albo linia) z domyślnym
    agentem i modelem, nigdy nie uruchamia od razu; na sparowanym telefonie go nie ma.

<!-- zdroj: app:9eac48c2 src/research-runs-text.ts (working[].sessionSince, runs[].sessions), strings.ts live.runSince · app:ff308d09 src/research-runs-text.ts runWithText (agent · model · důkladnost; telefon bez důkladnosti, title), runOnceTag + runOnceTitle, src/ui/research-overview-ui.ts runEndedModel + runWithDefault (why model, stejný rozsah, nikdy hned) · strings.ts live.runOnceTag, runOnceTitle, runEndedModel, runWithDefault · research:198013dc, 006d84be src/core/live.ts runs[].modelName, effort, chosen, runsEnded[].why model -->

<!-- zdroj: app:a85c48b3 src/ui/research-overview-ui.ts overviewEndNowButton (finishable, finishing+stop), finishRunNow, runEndsOnText · src/research-runs-write.ts · src/research-link.ts run-finish, RUN_FINISH_FEATURE · src/ui/phone-research-ui.ts · strings.ts live.runEndNow, runEndNowHint, runEndNowAsk, runEndNowText, runEndNowKeep, runStopsAfter, runEndsNow · research:fd3172b6 src/core/live.ts POST runs/stop {finish: true} (run.finish) · src/core/liveruns.ts stop, taskText · dirigent:spec/157 K3.3 -->
<!-- zdroj: 3.32.0: app:f09e9722 src/research-runs-text.ts runsWaitingText (stateAgentsWaitingAny, když některý běh nečeká na limit) · app:4de0835a src/research-runs.ts (run.lines, RUN_ENDED_MS 60 s, orderRuns obecný první a linie v pořadí, runCount, noteEndedRuns jen v paměti) · src/ui/research-overview-ui.ts vykreslení bloku (runStateWorking/Starting/Limit/Archive/Waiting/WaitingUntil/Browser/Download/Finishing/Ended, runBrowserNote, runSkips, runFinishesThen, runEndedText jen limit|error, runAfterStop), overviewRunActions (Ukázat ve stromu; Sledovat tento běh jen ≥ 2 běhy a sledování, ne telefon; Zastavit s run.stop u working|waiting, ne telefon; Dokončit a skončit finish?run= u working a čekání na prohlížeč nebo stahování) · src/ui/live-follow-ui.ts pilulka followRunPill, followRunMenu, followOff · strings.ts live.nowAgents, stateAgents, stateAgentsWaiting, runWhole, run*, followRun* · app:docs/ZADANI_DEV_beh-po-liniich.md §3, §4, §7, Kolo 2 C2 · dirigent:spec/126 K2.1, K2.2, K2.5, prace/1121-app-126-linie, 1122-app-126-kolo2 · research: /status runs[], runsEnded[] (POST runs/stop) -->

<a id="S4.1.9"></a>
### S4.1.9 Dziennik badań

W **Przeglądzie badania** w miejscu dawnego **Przebiegu** jest sekcja **Dziennik**: co badanie robiło i znalazło,
dzień po dniu albo za dłuższy okres ([S4.1.10](#S4.1.10)). Dane przysyła most badania, jak dla `strom diary`
([R1.11](R1-research-in-brief.md#R1.11)); sekcja tylko czyta, bez AI i bez terminala.

- **Kiedy ma widoki:** badanie oferuje dziennik (badanie 1.39.0) i odpowiada przez most, ze śledzeniem i bez niego
  ([S4.1.5](#S4.1.5)). Przy starszym badaniu, przy badaniu bez agenta albo czekającym na agenta
  ([R7.8](R7-when-the-agent-works.md#R7.8), [R7.8.1](R7-when-the-agent-works.md#R7.8.1)), w Archiwum Strom, po końcu
  śledzenia albo utracie połączenia i w przykładzie ([S9](S9-trying-the-sample.md)) Dziennik pokazuje tylko
  **Zmiany**, bez przełącznika. Bez mostu (Przegląd tylko z drzewa) sekcji nie ma; wiersz „…: po włączeniu
  badania.” ją wymienia.
- **Widoki:** przełącznik nad okresem; strzałki, Home i End przełączają. Przełączenie niczego nie wczytuje i zostawia
  okres, filtry i rozwinięte sesje.
  - **Co się stało** (domyślny): **Znaleziono** z liczbą nowych osób i informacji; pod tym **Nowe osoby** (lata,
    „jeszcze nie ma w drzewie”) i **Uzupełniono u znanych osób** (przy rodzinie oboje partnerzy). Przy informacji
    rodzaj, data, miejsce, pewność i gdzie ją znaleziono (księga · archiwum · skan, w innym razie tytuł zapisu);
    gdy wszystkie informacje osoby znaleziono w tym samym miejscu, stoi ono raz przy osobie. Dalej **Źródła**
    i **Opowieści** z czasem (za okres dzień i czas), **Szukano bez skutku** (to samo pytanie w tej samej księdze raz
    z „2×”, nierozstrzygnięte „bez jasnego wyniku”), **Oczekuje** (zadanie, na co czeka, księga, skany, adresat)
    i **Dalej** (następny krok każdej linii). Bez znaleziska „Nie znaleziono nic nowego.”, a gdy nie szukano bez
    skutku i nic nie czeka, **Sesje ›**;
  - **Według osób:** **Osoby** · N, wiersz na osobę z jej informacjami, źródłami, opowieściami, wyszukiwaniami bez
    skutku i czekającymi zadaniami; najpierw najwięcej informacji, potem najwięcej pozycji, potem nazwisko. Rodzina
    to jeden wiersz „A & B” przy pierwszym partnerze. **Bez osoby** · N ma to, co nie dotyczy nikogo;
  - **Sesje:** wiersz to zadanie (bez zadania pierwsze zdanie podsumowania, w innym razie „Sesja bez zadania”), jak
    się skończyło i czas („09:00–09:40”, trwająca „od 13:05 · trwa”). Kliknięcie rozwija podsumowanie, **Gdzie
    szukano** (pytanie, wynik, księga · archiwum · skany; 5 wyszukiwań, potem „i N kolejnych wyszukiwań”), **Nowe
    osoby**, **Nowe dane**, **Następny krok:** i **Otwórz zadanie w badaniu** (znak terminala, [S4.5.1](#S4.5.1)).
    Sama rozwija się trwająca sesja, a w dniu z najwyżej 3 sesjami pierwsza zakończona ze znaleziskiem. Przy dwóch
    i więcej liniach sesje stoją pod nagłówkami linii; pokazuje się 10 sesji, potem **Pokaż N kolejnych sesji**;
  - **Zmiany:** dawny **Przebieg** ([S4.1](#S4.1)): dla dzisiaj ostatnie 24 h, dla starszego dnia albo okresu zmiany
    tych dni, za okres według dni („… · N zmian”); to, co starsze, pokazuje badanie (**Starsze zmiany są
    w badaniu**).
- **Liczby:** w **Co się stało** i **Według osób** na końcu, w **Sesjach** na górze: sesje, zadania ukończone
  i odłożone, nowe osoby i dane; zerowe pominięte. Koszt tylko z włączoną częścią **Ten miesiąc** › **koszt**
  w **Dostosuj panel** ([S4.1.2](#S4.1.2)) i nie na telefonie; „≥”, gdy któraś sesja nie podała kosztu („Niektóre
  sesje nie podały kosztu”).
- **Długie listy:** do 12 wierszy całe, w innym razie 10 i „i N więcej ▸” / „mniej ▴”; informacje osoby do 6 całe,
  w innym razie 5. **Według osób** pokazuje 10 osób i 5 pozycji osoby. Nagłówki liczą pokazane wiersze; pusta część
  się nie pokazuje.
- **Osoby:** osoba z drzewa jest odnośnikiem, kliknięcie pokaże ją w drzewie. **Pokaż zmienione w drzewie**
  wyróżni osoby, które pokazuje widok ze swoimi filtrami.
- **Telefon i wąskie okno:** na telefonie i w oknie Przeglądu węższym niż 440 px ([S4.1.6](#S4.1.6)) pod wierszem
  okresu jest jeden wiersz przewijany w bok z widokami, liniami i rodzajami; **Wyczyść filtry** i **Pokaż zmienione
  w drzewie** pod nim; menu jako panel wysuwany od dołu. Telefon nie pokazuje kosztu ani **Otwórz zadanie
  w badaniu**.
- **Gdy się nie wczyta:** „Dziennik się nie wczytał.” albo „Badanie jest zajęte, dziennik się nie wczytał.”
  ze **Spróbuj ponownie**. Podczas wczytywania dotychczasowa treść zostaje przyciemniona, po chwili z „Wczytywanie
  dziennika…”. Linia, która zniknęła z badania: „Linii nie ma już w badaniu.”
- **Granice:** żaden widok nie ma zdań dnia ze `strom diary`. Daty informacji aplikacja zapisuje jak gdzie indziej
  w swoim języku. Widok, okres, filtry i rozwinięte pozycje obowiązują, dopóki Przegląd jest otwarty; nowe otwarcie
  zaczyna od widoku domyślnego ([S4.1.11](#S4.1.11)).
- **Obsługa:** aplikacja: **Przegląd badania → Dziennik**; w małym panelu **Cały dziennik w przeglądzie ›**; sekcję
  można rozwinąć, zwinąć, ukryć i przesunąć w **Dostosuj panel** ([S4.1.2](#S4.1.2)). Terminal: `strom diary`.
- **Obowiązuje od:** aplikacja 3.34.0, badanie 1.39.0
- **Od aplikacji 3.35.0 (domy, badanie 1.40.0, [R1.11](R1-research-in-brief.md#R1.11)):**
  - **Co się stało** ma część **Domy**: pozycje domu znalezione w okresie razem przy domu (najpierw dom z największą
    liczbą pozycji), przy każdej rodzaj (**numer domu**, **położenie**, **właściciel**, **mieszkaniec**,
    **wydarzenie**, **budynek**, **mapa**, **tylko w czytelni**, **obraz**, **nazwa terenowa**), przy wydarzeniu
    data przed tekstem i gdzie ją znaleziono; gdy wszystkie pozycje domu znaleziono w tym samym miejscu, stoi ono raz
    przy domu;
  - **Według osób** ma grupę **Domy**: pozycje domu, wyszukiwania bez skutku i czekające zadania sesji o domu oraz
    opowieści o domu; nic z tego nie stoi pod **Bez osoby**;
  - **Sesje** pokazują domy sesji i wszystkie jej pozycje domu, także **nie wiadomo**, **przeszukano** i **ręcznie**;
    **Co się stało** i **Według osób** tylko znalezione. Dom jest odnośnikiem do swojej strony (**Otwórz dom: …**);
    dom, którego drzewo nie ma na liście domów: „… nie ma na liście domów drzewa.” Szkielet miejscowości nie ma
    odnośnika;
  - adres internetowy pozycji (tylko http i https) otwiera się w nowym oknie;
  - bez badania 1.40.0 Dziennik nie pokazuje domów, poza tym bez zmian.
- **Od aplikacji 3.35.0:** otwarty Dziennik pokaże dzisiejszą pracę, gdy tylko badanie zgłosi zmianę przez most,
  także bez śledzenia.

<!-- zdroj: app:1bbfeb5c, db4f595a src/research-diary.ts (DIARY_FEATURE diary, diaryOffered: features, ne ended, ne lostSince, ne agentless, ne inShowcase; diaryDayLabel; noteDiaryLive DIARY_REFRESH_MS 800) · src/ui/research-diary-ui.ts (DIARY_SESSIONS_SHOWN 10, DIARY_SEARCHES_SHOWN 5, LOADING_SHOWN_MS 150, sessionWhat, sessionState, sessionSpan, diaryCountsText, openByDefault, cena topPrefs month.price a ne sheet, Otevřít úkol researchLinkMark('task') ne sheet, diaryWho notInTree) · app:3801a9c2 jeden oddíl Deník (sections.changes → appendOverviewDiarySection jen !fromTree; bez diaryOffered jen Změny; přepínač pohledů segment, šipky/Home/End; Sezení bez vět dne; Změny = Průběh) · src/research-overview-source.ts afterTurnOnKeys (BRIDGE_ONLY_SECTIONS changes) · app:48420a42, a58d8078 src/research-diary-found.ts diaryFound, appendDiaryFound (Nalezeno, Nové osoby, Doplněno u známých osob, Prameny, Vyprávění, Marně se hledalo 2×, Čeká se, Dál, nothingNew + toSessions; seznamy 12/10, údaje 6/5) · app:95755781 appendDiaryByPerson (Osoby, Bez osoby, pořadí, 10 osob, 5 položek; Sezení po dnech) · app:239481ab where z mostu, partneři, awaits, sources/stories ze sezení · app:78a47820 datum údaje v jazyce aplikace · app:9e11b5d3 · app:4a0a3d93, 42f0ef11, affc8741 úzké rozvržení (NARROW_WINDOW 440, telefon list), e2e/research-diary-phone.spec.ts · strings.ts live.diary.*, live.olderInResearch, live.showChanged, live.afterTurnOn · research:6d54d6b5, 04be7cd0 src/core/live.ts GET diary, AGENT_FEATURES diary · e2e/research-diary*.spec.ts · CHANGELOG.cs.md 3.34.0 „Deník výzkumu“ · dirigent:spec/142 příběhy 5 a 6 · 3.35.0: app:d02fbce4, 89b28bff src/research-diary-found.ts, src/research-diary.ts, src/ui/research-diary-ui.ts (diary.houses, kind.houses, housesHead, houseKind, houseOpen, houseMissing; Co se stalo a Podle osob jen nalezené, Sezení vše; adresa ↗ v novém okně jen http/https; kostra obce bez odkazu) · 548a4b2e (dnešek znovu po změně přes most i bez sledování) · CHANGELOG.cs.md 3.35.0 · dirigent:spec/145 T11 -->

<a id="S4.1.10"></a>
### S4.1.10 Dziennik: okres i filtry

Nad widokiem Dziennika ([S4.1.9](#S4.1.9)) jest wiersz okresu: ‹ okres ›, przycisk rodzaju okresu („Dzień ▾”)
i **Dzisiaj**, gdy okres nie kończy się dzisiaj. Filtry pod nim zawężają każdy z czterech widoków.

- **Okres** (menu „Okres”):
  - **Dzień** (domyślny): „Dzisiaj”, „Wczoraj”, w innym razie dzień tygodnia i data (z rokiem, gdy nie jest
    tegoroczny); dzisiaj to dzisiaj badania, tak jak je poda most. ‹ (**Poprzedni dzień pracy**) i › (**Następny
    dzień pracy**) przeskakują dni bez pracy, z wybraną linią dni pracy tej linii;
  - **Tydzień** to 7 dni, a **Miesiąc** 30 dni, nie kalendarzowe; **Od–do…** otwiera okienko z **Od** i **Do**
    („Najwyżej 92 dni naraz.”; „Od musi być przed Do.”), **Pokaż** i **Anuluj**. ‹ › (**Poprzedni okres**,
    **Następny okres**) przesuwają o 7 dni, 30 dni albo o długość od–do, nigdy poza dzisiaj;
  - **Od ostatniego śledzenia** tylko przy drzewie śledzonym na tym urządzeniu: od chwili, gdy śledzenie się
    skończyło albo Przegląd zamknięto podczas śledzenia, bez sesji sprzed niej i bez ‹ ›. Chwila jest trzymana na tym
    urządzeniu (najwyżej 200 drzew), nic się nie synchronizuje;
  - powyżej 92 dni nic się nie wczytuje: „Dziennik pokazuje najwyżej 92 dni naraz; … ma N dni.” z **Pokaż
    ostatnie 92 dni**;
  - dzień bez pracy: „Tego dnia nie prowadzono badań.” z **Ostatni dzień pracy: … ›**; okres bez pracy: „W …
    nie pracowano.” i ostatni dzień pracy przed nim; badanie bez dnia pracy: „Dziennik nie ma jeszcze żadnego
    dnia.”;
  - zwinięta sekcja ma w nagłówku okres, liczbę sesji i nowych osób albo „bez pracy”.
- **Wczytywanie:** okres czyta się naraz, z badaniem, które podaje okres, jednym zapytaniem, w innym razie po 31
  dni. Wczytane dni nie czytają się ponownie, dopóki Przegląd jest otwarty; podczas śledzenia pokazane dzisiaj
  wczytuje się ponownie 0,8 s po każdej zmianie w badaniu. Zmiany starszego dnia albo okresu, do których nie sięga
  ostatnie 500 zmian, aplikacja czyta z badania stronami, najwyżej 6; ponownie dopiero po nowej zmianie w badaniu.
  Badanie, które ich nie podaje, ma nad **Zmianami** „Zmiany od … – badanie podaje ostatnie 500.”
- **Filtry:**
  - linia: chipy **Wszystko** i linii z liczbami (**Dziennik według linii**), tylko gdy są co najmniej dwie;
  - rodzaj: **Osoby**, **Domy** (od aplikacji 3.35.0, badanie 1.40.0), **Źródła**, **Opowieści**, **Bez skutku**,
    **Oczekuje** z liczbami; włączyć można kilka naraz, rodzaj bez niczego jest przerywany;
  - **Archiwum lub miejsce ▾**: menu **Archiwa**, **Księgi** i **Miejsca** (w każdym najwyżej 30), powyżej 12 pozycji
    **Szukaj na liście** (tylko w nazwach);
  - osoba: menu imienia (prawy przycisk, długie naciśnięcie, Shift+F10, klawisz Menu) ma **Pokaż w drzewie**
    i **Tylko ta osoba**; wybrana osoba to pigułka z ×. Rodzinę znajdzie też po partnerze;
  - liczby przy chipach obowiązują przy pozostałych filtrach; **Wyczyść filtry** czyści wszystkie; nic: „Nic dla
    filtrów: …”.
- **Obsługa:** aplikacja: **Przegląd badania → Dziennik**, wiersz okresu i filtry; to samo w oknie Przeglądu
  ([S4.1.6](#S4.1.6)).
- **Obowiązuje od:** aplikacja 3.34.0 (badanie 1.39.0)
- **Od aplikacji 3.38.0:** w widoku **Zmiany** rodzaj **Domy** liczy też zmiany, które wymieniają dom, na przykład
  opowieść o domu; zostaje ona też pod **Opowieści**. Kliknięcie **Domy** je pokaże.

<!-- zdroj: app:53d6d993 src/research-diary.ts (periodDays, periodReads po 31 dnech, DIARY_RANGE_MAX 92, shiftPeriod, periodLast, diaryPeriodLabel), src/live-last-followed.ts (strom-live-last-followed, nejvýš 200 stromů) · app:eb2b238d, 28b9dd11, 3ac66c2c src/ui/research-diary-ui.ts (řádek období, live.diary.period, periodItem, prevPeriod/nextPeriod, backToday, periodTooLong, periodLast, periodEmpty, changesSince; appendDiaryControls: čipy linií lineFilter jen ≥ 2, druhy DIARY_KINDS více najednou, prázdný --empty, Archiv nebo místo placeArchives/Books/Places po 30, placeSearch nad 12, personOnly/personShow, pilulka ×, clearFilters, filtersNone; diaryFilterCounts) · src/ui/research-diary-range.ts (rangeNote, rangeError, rangeShow, rangeCancel) · app:239481ab (diary.range jedním dotazem, odmítnuté po dnech, brief nikdy) · app:d1bec16e src/research-period-log.ts (/log?since=&until=, cut, LOG_PERIOD_PAGES 6, znovu po pohybu hlavy) · strings.ts live.diary.* · e2e/research-diary-period.spec.ts · CHANGELOG.cs.md 3.34.0 · dirigent:spec/142 §19, §20, D4 -->
<!-- zdroj: 3.38.0: app:a572fddd src/research-diary-found.ts (změna nese domy, které jmenuje: značka [A…] nebo záznam vyprávění „Story: A…“; druh houses je drží vedle vlastního druhu, čip počítá, co klik ukáže; K5.7) · e2e/research-diary.spec.ts · CHANGELOG.cs.md 3.38.0 „Domy v deníku výzkumu“ -->

<a id="S4.1.11"></a>
### S4.1.11 Dziennik: wyszukiwanie i widok domyślny

Dziennik można przeszukać w pokazanym okresie i w całym badaniu. Widok, z którym Dziennik się otwiera, można zapisać.

- **Wyszukiwanie w okresie:** pole „Szukaj w dzienniku” pod wierszem okresu (na telefonie lupa z **Zamknij**
  i kropką, gdy tekst szuka). Zawęża wszystkie cztery widoki do tego, co zawiera wszystkie słowa, bez względu na
  wielkość liter i znaki diakrytyczne. Zaznacza trafienia; liczba mówi „Znaleziono n z m”. Nic: „Nic dla „…”
  w ….” z **Szukaj w całym badaniu** i **Wyczyść wyszukiwanie**.
- **W całym badaniu:**
  - z badaniem, które oferuje wyszukiwanie ([R1.11](R1-research-in-brief.md#R1.11)): **W całym badaniu** · N, wiersz z
    rodzajem (osoba, dane, wyszukiwanie, zadanie, od aplikacji 3.35.0 także dom) i tekstem; kliknięcie otwiera ten dzień
    z tym samym wyszukiwaniem. Najwyżej 50 najnowszych („Pokazano najnowsze 50; trafień było więcej.”). Nowy tekst szuka
    się ponownie po 0,6 s bez pisania; tekst wbrew regule: „W całym badaniu szuka się tekstu o długości 1–200 znaków z
    literą lub cyfrą.”;
  - w innym razie **Szukaj imion w całym badaniu**: **Imiona w całym badaniu**, najwyżej 8 osób, z uwagą „Tylko
    imiona osób (najwyżej 8); wyszukiwania w danych, księgach i zadaniach całego badania jeszcze nie ma.”;
  - nic: „Także w całym badaniu nic dla „…”.” Okno Przeglądu zleca wyszukiwanie oknu głównemu
    ([S4.1.6](#S4.1.6)).
- **Widok domyślny:**
  - bez wyboru **Co się stało**, **Dzień**, bez filtrów;
  - **Ustaw jako domyślne** (tylko gdy pokazany widok nie jest domyślny) i **Przywróć domyślne** (tylko gdy zapisany
    różni się od domyślnego aplikacji) są w menu okresu i w ⋯ sekcji. Tam stoi „Domyślnie: …” albo „Wyświetlany widok
    jest domyślny: …”;
  - zapisanie ogłasza „Zapisano domyślny widok dziennika” z **Cofnij** przez 6 s;
  - dla wszystkich drzew trzyma się widok, rodzaj okresu (Od–do jako ostatnie N dni) i rodzaje; dla tego drzewa
    linia, osoba i archiwum albo miejsce;
  - trzyma się na tym urządzeniu, nic się nie synchronizuje ani nie trafia do drzewa. Linia, która zniknęła
    z badania, i osoba, której nie ma w drzewie, są po cichu pomijane. **Od ostatniego śledzenia** bez śledzenia na
    tym urządzeniu zaczyna jako dzień. **Przywróć domyślne** w **Dostosuj panel** ([S4.1.2](#S4.1.2)) zapomina widok
    domyślny.
- **Obsługa:** aplikacja: **Przegląd badania → Dziennik**, pole wyszukiwania; menu okresu i ⋯ sekcji.
- **Obowiązuje od:** aplikacja 3.34.0 (wyszukiwanie w całym badaniu z badaniem 1.39.0)

<!-- zdroj: app:258353f8, e16d0ea5 src/research-diary-search.ts (askWholeSearch, WHOLE_SEARCH_PAUSE_MS 600, wholeQueryOk, diary.search, jinak people.search nejvýš 8, 400 diary.q) · src/ui/research-diary-ui.ts (noteDiarySearch tokenize, diaryHit, markDiaryHits, viewRows → live.sectionSearchFound) · strings.ts live.diary.searchPlaceholder, searchClose, searchNone, searchWhole, searchWholeNames, searchWholeHead, searchWholeNote, searchWholeFound, searchWholeMore, searchWholeNone, searchWholeLoading, searchWholeBad, matchKind, matchOpen · app:4c12716c src/ui/diary-default.ts (APP_DIARY_DEFAULT found/day/bez filtrů, diaryDefault check line/person, setDiaryDefaultForTree), src/ui/live-section-prefs.ts záznam v3 d, resetLiveSections · strings.ts live.diary.setDefault, restoreDefault, defaultIs, defaultShown, defaultSaved, periodLastDays · src/ui/research-diary-ui.ts showToast(defaultSaved, 6000) · e2e/research-diary-search.spec.ts, e2e/research-diary-default.spec.ts · research:c696ed2e src/core/diarysearch.ts DIARY_SEARCH_MAX 50 · CHANGELOG.cs.md 3.34.0 · dirigent:spec/142 §21, §22 · 3.35.0: app:d02fbce4 src/research-diary-search.ts, strings.ts matchKind.house -->

<a id="S4.1.12"></a>
### S4.1.12 Sekcja przeglądu badania w osobnym oknie

Na komputerze każdą sekcję Przeglądu badania oprócz podsumowania u góry można otworzyć osobno w oknie, na przykład
**Dziennik** albo **Czeka na załatwienie** obok drzewa. Okno sekcji tylko pokazuje, jak okno całego przeglądu
([S4.1.6](#S4.1.6)): stan wysyła mu główne okno, a to, co się zrobi w oknie, wykonuje główne okno. Z mostem badania
okno nie rozmawia i niczego nie zapisuje.

- **Gdzie:** ⧉ **Otwórz w oknie** w nagłówku sekcji (przed ?) i ta sama pozycja w menu sekcji, przy sekcjach
  **Teraz**, **Czeka na załatwienie**, **Dziennik**, **Kolejka**, **Linie** i **Co wie badanie**. W przeglądzie
  w głównym oknie i w oknie przeglądu, ze śledzeniem i bez niego, na tych samych warunkach co okno przeglądu (komputer,
  okno szersze niż 640 px).
- **Okno sekcji:** u góry nazwa sekcji z jej liczbą, pod nią „{drzewo} · Przegląd badania · {badanie}”, po prawej
  podsumowanie i chipy sekcji, ⧉ (**Zapamiętaj to okno**, [A6.8.5](A6-views.md#A6.8.5)) oraz ?. Bez podsumowania
  przeglądu, śledzenia i ⋯. Sekcja jest zawsze rozwinięta, także gdy w **Dostosuj panel** ([S4.1.2](#S4.1.2)) jest
  zwinięta albo ukryta. Pusta sekcja to mówi („W kolejce nic nie ma.”, „Na razie brak sprzeczności, hipotez i domów.”).
- **Działania i dane:** jak w oknie przeglądu: **Dziennik** przy otwarciu zabiera dzień i widok, kolejne dni, strony
  **Kolejki** i wyszukiwanie czyta główne okno ze swojego mostu.
- **Na miejscu sekcji** w przeglądzie (w głównym oknie i w oknie przeglądu) zostaje wiersz „{sekcja} jest w osobnym
  oknie · kliknięcie przeniesie je na wierzch”. Sekcja ukryta w międzyczasie nie ma wiersza; okno zostaje.
- **Jedno okno na sekcję:** drugie ⧉ przy tej samej sekcji i kliknięcie wiersza tylko przenoszą okno na wierzch.
  Różne sekcje mogą być w oknach jednocześnie.
- **Zamknięcie okna** przywraca sekcję na jej miejsce w przeglądzie (na chwilę się podświetli) z jej stanem.
- **Rozmiar i miejsce:** 480 × 800 px obok okna, z którego je otwarto, każde kolejne przesunięte o 32 px; albo miejsce,
  gdzie okno tej samej sekcji na tym urządzeniu ostatnio stało przy zamknięciu, gdy leży w całości na ekranie.
  Zapamiętane okno sekcji ([A6.8.5](A6-views.md#A6.8.5)) otwiera się na zapamiętanym miejscu i wraca z Przeglądem
  badania i po uruchomieniu.
- **Główne okno:** odświeżenie (F5) i zamknięcie działają jak przy oknie przeglądu: po odświeżeniu okna sekcji
  zostają i znów dostają stan; po zamknięciu pokazują ostatni stan z **Otwórz Strom** ([A6.8.2](A6-views.md#A6.8.2)).
  Okno, które przeglądarka zablokowała, aplikacja zgłasza z **Spróbuj ponownie**.
- **Granice:** mały panel badania, telefon i tablet nie oferują sekcji w oknie. Podsumowanie u góry (stan, ostatnie
  24 h, ten miesiąc) do okna nie idzie. Ukryta sekcja nie otwiera się w oknie.
- **Obsługa:** aplikacja: Przegląd badania → nagłówek sekcji → ⧉ **Otwórz w oknie** albo menu sekcji → **Otwórz
  w oknie**; wiersz „… jest w osobnym oknie”.
- **Obowiązuje od:** aplikacja 3.35.0

<!-- zdroj: app:90fa00df, 16ce8c3a src/ui/research-overview-ui.ts (windowsHere: ne sheet, ne okno sekce, canOpenWindows; sectionAwayRow, overviewSectionHead, appendEmptySection) · src/ui/live-section-edit-ui.ts (položka Otevřít v okně v nabídce sekce) · src/ui/live-section-edit.ts sectionTitle overview · src/windows/overview-window.ts openSectionWindow, focusSectionWindow, sectionWindowsOpen · src/windows/overview-main.ts sectionWindowKeys, sectionsChanged · src/windows/section-window-place.ts SECTION_WINDOW_SIZE 480 × 800, SECTION_BOUNDS_KEY · strings.ts win.sectionOpen, sectionAway, sectionWindowTitle, sectionHeadSub, live.queueEmptyWindow, knowsEmptyWindow · e2e/windows-section.spec.ts · CHANGELOG.cs.md 3.35.0 „Přehled výzkumu“ · dirigent:spec/161 K1.1–K1.8, P2 · prace/1202-app-161-sekce-okno -->

<a id="S4.2"></a>
## S4.2 Kolejka w aplikacji

Aplikacja pokazuje początek kolejki badania w kolejności, w jakiej bierze ją agent
([R2.2](R2-lines-and-queue.md#R2.2)). Cała kolejka zostaje w badaniu.

- **Granice:**
  - Panel pokazuje 3 zadania (**W kolejce**), przegląd 20 (**Kolejka**). Resztę pokazuje wiersz **i N kolejnych
    w badaniu**, który otwiera badanie.
  - Przy dwóch i więcej działających liniach zadania można filtrować według linii (**Kolejka według linii**).
  - Zadanie poza liniami ma uwagę: **Czeka do zakończenia pracy linii · nie pomaga żadnej linii**, **Niepodejmowane
    · praca poza liniami jest wyłączona** albo dlaczego pomaga linii (**Pomaga linii: pytanie linii**, **Pomaga
    linii: łączy ludzi z drzewem**, **Pomaga linii, według agenta**). Zasady są w
    [R2.3](R2-lines-and-queue.md#R2.3).
  - Menu zadania **Opcje zadania**: **Odłóż** i **Porzuć**; przy odłożonym zadaniu **Przywróć**. Każda z nich otwiera
    terminal badania i tam się potwierdza ([S4.5](#S4.5)).
  - **Od aplikacji 3.35.0** (z badaniem 1.40.0) **Odłóż**, **Porzuć** i **Przywróć** zapisują zadanie od razu przez
    most, bez terminala, także na urządzeniu ([S5.12](S5-phone.md#S5.12)); tak samo jak `strom task park`, `drop`
    i `wake`, z uzasadnieniem w języku badania, odłożenie bez daty ([R6.7.2](R6-awaiting-action.md#R6.7.2)). Potem
    powiadomienie **Odłożono**, **Usunięto z kolejki** albo **Z powrotem w kolejce** z **Cofnij** (przywraca albo
    znowu odkłada). Odmowa mówi przy zadaniu: „Agent właśnie pracuje nad tym zadaniem; odłożyć ani usunąć go nie
    można, dopóki nie skończy.”, „Zadanie nie jest już tam, gdzie było; kolejka pokazuje obecny stan.” albo przy
    zadaniu odłożonym z powodu decyzji o archiwum „Odłożono z powodu decyzji o archiwum: wróci wraz z tą decyzją, na
    komputerze z badaniem.” Zadanie, które czeka na odpowiedź człowieka, wraca odpowiedzią w **Czeka na
    załatwienie**.
- **Obsługa:** aplikacja: panel, sekcja **W kolejce**; **Przegląd badania**, sekcja **Kolejka**; przy zadaniu **⋯**.
- **Obowiązuje od:** aplikacja 3.5.0. Uwagi przy zadaniach poza liniami od 3.21.0 (badanie 1.25.0).
- **Od aplikacji 3.22.0:** z badaniem 1.26.0 każde zadanie ma wiersz, dlaczego stoi tam, gdzie stoi
  ([R2.4](R2-lines-and-queue.md#R2.4)).
  **Zrób jako następne** i **Na koniec** (oraz **Przywróć domyślne**) zmieniają miejsce zadania bezpośrednio
  z aplikacji, bez terminala ([R2.3.1](R2-lines-and-queue.md#R2.3.1)); przy zadaniu, nad którym pracuje agent, nie
  da się tego zrobić. Kolejkę czyta się stronami: **Wczytaj więcej** dodaje 50 zadań, lista trzyma najwyżej 300,
  resztę zawęża filtr linii lub gałęzi.
  Etykieta gałęzi (**Gałąź … K**) zawęża całą kolejkę do zadań gałęzi; **Pokaż całą kolejkę** ją usuwa.
- **Od aplikacji 3.27.0:** z badaniem 1.31.0 kolejka w aplikacji jest w tej samej kolejności, w jakiej zadania bierze
  `strom run` i jak pokazuje je menu badania przed nim ([R2.2](R2-lines-and-queue.md#R2.2)): przy kolei opowieści na
  górze jest jedna opowieść, a w kolejce są też zadania historii. Zadanie ma za tekstem cichą etykietę **opowieść**
  albo **historia** (w **W kolejce**, w **Kolejce**, przy odłożonych zadaniach i w zadaniach gałęzi); zadanie bez niej
  wygląda jak wcześniej. Bez śledzenia kolejkę pokazuje Przegląd ([S4.1.5](#S4.1.5)) i Tabela, gdy most odpowiada.
- **Od aplikacji 3.28.0:** z badaniem 1.32.0 w **Kolejce** można szukać ([S4.2.1](#S4.2.1)), dać zadanie jako
  następne i cofnąć to ([S4.2.2](#S4.2.2)) oraz poprosić o pracę agenta nad kolejką ([S4.2.3](#S4.2.3)). Rozwinięta
  **Kolejka** ma wtedy liczbę zadań w nagłówku („Kolejka · 1240”) zamiast po prawej. Ze starszym badaniem Kolejka
  jest jak wcześniej.
- **Od aplikacji 3.31.0 z badaniem 1.36.0:** zadanie w kolejce, które trzyma inna sesja, ma uwagę „Zadanie trzyma
  Claude Code (sesja N0040) od 14:05, ostatnio 14:31; zwolni się najpóźniej o 15:01.” Zadanie, z którego archiwum
  z ograniczeniami korzysta teraz inna sesja, ma „Z archiwum … korzysta teraz inne badanie (od 14:05, ostatnio
  14:31); zwolni się najpóźniej o 15:01.”; zamiast „inne badanie” może stać „sesja N0040”, „inna sesja” albo
  „zbiorcze pobieranie”. Gdy na archiwum dłużej czeka inna praca: „Na archiwum … dłużej czeka inna praca; kolej
  najpóźniej o 15:01.” Uruchomienie zadania, które trzyma inna sesja, badanie odrzuca
  ([R7.9](R7-when-the-agent-works.md#R7.9), [R9.13](R9-archives.md#R9.13)). Ze starszym badaniem bez uwag.
- **Od aplikacji 3.31.0 z badaniem 1.36.0:** zadania linii z własnym przebiegiem
  ([R7.10](R7-when-the-agent-works.md#R7.10)) i zadania, które jej pomagają, nie stoją bez filtra w numerowanych
  wierszach. Na ich miejscu nad wierszami stoi jeden wiersz na linię: znak, nazwa linii, liczba zadań, „robi je własny
  agent linii (Claude)” i **Pokaż ›** (filtr linii). Liczba w **Kolejce** i w etykiecie **Wszystkie linie** oraz
  numery porządkowe obejmują tylko zadania dla przebiegu całej kolejki. W filtrze takiej linii jej zadania są
  ponumerowane w jej kolejności, a nad nimi stoi „Nad tą linią pracuje własny agent (Claude, od 10:42). Cała kolejka
  ją pomija.” Praca poza liniami, gałęzie i historia miejsc zostają przy przebiegu całej kolejki. Na telefonie
  **Kolejka** jest taka sama.
- **Od aplikacji 3.38.0 (badanie 1.43.0):** pod chipami linii stoi wiersz **Filtr ▾** z rodzajami zadań i stanem
  ([S4.2.4](#S4.2.4)); przez **Wybierz** można zmienić kolejność lub stan kilku zadań naraz i cofnąć to jednym
  **Cofnij** ([S4.2.5](#S4.2.5)); wyszukiwanie znajduje zadanie także po miejscu w kolejce ([S4.2.1](#S4.2.1)).
  Agenta, model i dokładność dla jednego przebiegu oferuje okno **Praca nad kolejką** ([S4.2.3](#S4.2.3)); wiersz
  własnego przebiegu linii i zdanie filtra linii podają agenta i model.
- **Od aplikacji 3.44.0 (badanie 1.49.0):** odłożone zadanie, które strom sam próbuje ponownie, mówi dlaczego i kiedy
  (niezapisane skany, brak połączonej przeglądarki, archiwum, które nie odpowiada;
  [R6.7.5](R6-awaiting-action.md#R6.7.5)). Przy niezapisanych skanach jest przycisk **Zapisz ręcznie**: otwiera to samo okno
  co zadanie czekające na skany ([S4.4.7](#S4.4.7)), a po zapisaniu zadanie jest znów w kolejce.

<!-- zdroj 3.44.0: app:ee3dfac70, 5c16e678a, 79e621d18 src/research-holds.ts laterText · strings.ts live.laterByHand -->
<!-- zdroj: app:a85c48b3 src/ui/research-offline-ui.ts changeTaskState, taskStateRefusedText (queue.doing, queue.state, queue.none, queue.permission), taskStateOffered · src/research-directions-write.ts QUEUE_STATE_FEATURE · strings.ts live.taskStateToast, taskStateDoing, taskStateWas, taskStatePermission, dirUndo · research:fd3172b6 src/core/live.ts queueWrite {do: park|drop|wake} · dirigent:spec/157 K1.4 -->
<!-- zdroj: app:v3.21.2 src/ui/research-ui.ts:308 queueNoteText, :3373 appendQueueSection · research-overview-ui.ts:311 (20) · strings.ts research.queue, research.park/drop/wake, research.queueMore, research.queueOffLast, research.queueOffNever, research.queueHelps · HEAD src/research-queue-pages.ts:19 QUEUE_PAGE, :28 QUEUE_ROWS_CAP · src/ui/research-ui.ts:3884 taskDoNext/taskDoLast · strings.ts live.taskDoing, live.queueLoadMore, live.queueCapNote, live.branchQueueChip, live.branchQueueChipClear · 3.27.0: app 2ee3718d (queue[].kind ze /status i ze stránek fronty, jiná hodnota zahozena) strings.ts live.queueKind · research 5f48cdaf src/core/queue.ts RUN_TURNS, runOrder (most /status queue[], GET /queue, menu před strom run), kind story|history · 3.28.0: app 4ad34832 src/ui/research-ui.ts appendQueueSection (counted: queueTitleCount místo summary, když je pole nebo akce záhlaví) · spec 052 · 3.31.0 spec 127: app:f89b5166 src/research-holds.ts heldByText, archiveHeldText, queueHoldText (linie vynechána), src/ui/research-ui.ts queueHoldNote · strings.ts live.heldByTask, archiveHeld, archiveHolderOther, archiveHolderFetch, archiveHolderOwn, archiveHolderSession, archiveHeldWaiting · app:docs/ZADANI_VYZKUM_rezervace.md Odpověď aplikace -->

<a id="S4.2.1"></a>
### S4.2.1 Wyszukiwanie w kolejce

W **Kolejce** w **Przeglądzie badania** (także w jego osobnym oknie, [S4.1.6](#S4.1.6)) jest pole **Szukaj zadania, osoby, archiwum…**. Szuka badanie w całej
kolejce, także poza wczytanymi stronami; aplikacja wysyła mu tylko szukany tekst ([R2.2](R2-lines-and-queue.md#R2.2)).

- **Kiedy pole jest:** w rozwiniętej **Kolejce**, z badaniem, którego most umie szukać i odpowiada, i tylko gdy
  w kolejce jest co najmniej jedno zadanie (także odłożone). Ze starszym badaniem pola nie ma, a Kolejka jest jak
  wcześniej.
- **Co się znajduje:**
  - numer zadania (`T0815`, `t815`, `815`): to zadanie jako pierwsze, potem zadania, w których tekście jest ten numer;
  - numer osoby (`P12`): zadania dotyczące tej osoby;
  - inny tekst: zadania, które mają każde słowo w tekście zadania, w imionach i nazwiskach jego osób, w księdze,
    sygnaturze, archiwum lub miejscu albo w numerze zadania lub osoby; bez względu na wielkość liter i znaki
    diakrytyczne. Wyniki są w kolejności kolejki.
- **Granice:**
  - szuka się 300 ms po ostatnim wpisanym znaku, wysyła się najwyżej 100 znaków; puste pole przywraca kolejkę;
  - etykiety linii i gałęzi ([S4.2](#S4.2)) łączą się z wyszukiwaniem: wynikiem są zadania etykiety, które pasują do
    tekstu. Liczby w etykietach pozostają liczbami kolejki;
  - wiersz wyniku to wiersz kolejki (miejsce w kolejce, tekst, **⋯**) z szarym numerem zadania. Wyróżnione jest tylko
    dopasowanie numeru zadania lub osoby („P0108 Jan Horák”), dopasowanie tekstu nie. Odłożone zadania są na końcu
    z miejscem „–” i etykietą **odłożone**;
  - nad wynikami stoi ich liczba („Znaleziono 12 zadań”). Bez wyniku **Nic nie znaleziono.** i **Wyczyść
    wyszukiwanie**, z etykietą linii także **Szukaj we wszystkich liniach**;
  - numer zadania, którego już nie ma w kolejce: „T0815 nie ma już w kolejce (gotowe).”, stan **gotowe**, **czeka na
    decyzję**, **odłożone** albo **porzucone**;
  - więcej niż 50 wyników: **Wczytaj więcej** po 50, najwyżej 300 wierszy jak w kolejce;
  - most nie odpowiada albo jest zajęty: **Wyszukiwanie nie powiodło się, badanie nie odpowiada.** albo **Badanie jest
    zajęte, wyszukiwanie jest teraz niedostępne.** i **Spróbuj ponownie**; tekst w polu zostaje;
  - gdy kolejka zmieni się w trakcie wyszukiwania, wynik odświeża się sam; tekst i kursor w polu zostają;
  - wyszukiwanie obowiązuje, dopóki się go nie wyczyści (×, Escape w polu, **Wyczyść wyszukiwanie**) albo dopóki nie
    zamknie się Przeglądu. Szukany tekst nie jest nigdzie zapisywany.
- **Obsługa:** aplikacja: **Przegląd badania → Kolejka**, pole wyszukiwania; w małym panelu pod **W kolejce** link
  **Szukaj w kolejce…**: otwiera Przegląd, rozwija **Kolejkę** tylko do jego zamknięcia (zapisany wybór sekcji się nie
  zmienia) i ustawia kursor w polu. Na telefonie, gdzie panel staje się paskiem, linku nie ma.
- **Obowiązuje od:** aplikacja 3.28.0 (badanie 1.32.0)
- **Od aplikacji 3.38.0 (badanie 1.43.0):** pole mówi **Szukaj tekstu, ID, osoby lub pozycji…**. Sama liczba (`12`)
  albo liczba z krzyżykiem (`#12`) daje jako pierwsze zadanie na 12. miejscu całej kolejki, także przy filtrze linii,
  rodzaju lub stanu ([S4.2.4](#S4.2.4)); jego miejsce w kolejce jest wyróżnione jako zgodność. Za nim `12` znajduje
  jak dotąd zadanie `T0012` i zadania z liczbą w tekście, `#12` tylko zadania, które mają w tekście „#12”. Ze starszym
  badaniem pole szuka jak dotąd.

<!-- zdroj: app:541558fc src/ui/queue-search-ui.ts (queue.searchPos → queueSearchPhPos, zvýraznění pos), strings.ts live.queueSearchPhPos · research:e7b9840a src/core/live.ts searchQueue (q=12 | %2312: úkol na místě 12 první, match pos), BRIDGE_FEATURES queue.searchPos -->

<!-- zdroj: app:4ad34832 (8a10387e) src/ui/queue-search-ui.ts QUEUE_SEARCH_PAUSE_MS 300, queueSearchOffered (queue.search, queuePaged, queue/queueMore/queueCounts next+parked), resetQueueSearch (zavření Přehledu), Escape · src/research-queue-pages.ts QUEUE_QUERY_MAX 100, QUEUE_PAGE 50, QUEUE_ROWS_CAP 300, QUEUE_ELSEWHERE_STATES · src/ui/research-ui.ts appendQueueSection (searchable jen v Přehledu, ne při sbalení), appendQueueSearchResult (štítek + q, queueSearchBusy/Err, dirRetry), řádek výsledku (live-queue-num „–“, research-queue__match id/person, queueTagDeferred), live-queue-search-link (canExpandLivePanel) · src/ui/research-overview-ui.ts openQueueSearch (unfoldOverviewSection queue do zavření) · strings.ts live.queueSearch*, queueState, queueTagDeferred, queueTitleCount, dirRetry · research 1.32.0 src/core/live.ts searchQueue (TASK_NUMBER, PERSON_NUMBER, každé slovo v jednom poli, pořadí fronty, elsewhere) · spec 052 K1.1–K1.7 · ZADANI_DEV_fronta-hledani §1, §2; D1 (bez řádku pole) · app:08268b9f strings.ts live.queueSearchInDir, queueSearchNoneDir, queueSearchAllDirs (linie) · app:3c2fde77 okno Přehledu (queue-list) · spec 052 K1.1 -->

<a id="S4.2.2"></a>
### S4.2.2 Zrób jako następne i Cofnij

Zadanie można z aplikacji wysłać na kolej jako następne, bez terminala. Rozpoczętej pracy agent nie przerywa: zadanie
przychodzi na kolej po niej ([R2.3.1](R2-lines-and-queue.md#R2.3.1)).

- **Granice:**
  - **Zrób jako następne** („Przyjdzie kolej po zadaniu w toku”) to pierwsza pozycja w **⋯** przy zadaniu w **Kolejce**,
    w wynikach wyszukiwania ([S4.2.1](#S4.2.1)) i w **W kolejce** małego panelu, bez oznaczenia. Stoi w miejscu
    dotychczasowego **Zrób jako następne** (wybór **od razu**); **Na koniec** i **Przywróć domyślne** zostają przy
    badaniu, które je oferuje ([S4.2](#S4.2));
  - nie jest oferowane przy zadaniu, które już jest pierwsze, nad którym pracuje agent albo które jest odłożone;
  - działa ze śledzeniem i bez niego: w **Przeglądzie badania** otwartym bez śledzenia ([S4.1.5](#S4.1.5)), gdy most
    badania odpowiada; śledzenie się nie zaczyna, a drzewo pozostaje edytowalne. Po zmianie kolejka od razu
    wczytuje się z badania;
  - zadanie przesuwa się na pierwsze miejsce, jego wiersz krótko się wyróżni i przy tekście ma etykietę **jako
    następne**, dopóki nie przyjdzie jego kolej. Z kilku zadań jako następne pierwsze jest ostatnio oznaczone; etykietę
    mają wszystkie. Wyszukiwanie zostaje;
  - powiadomienie z numerem zadania („T0103 jako następne”) i **Cofnij** stoi 6 s. **Cofnij** stawia zadanie
    dokładnie na pierwotne miejsce, także z jego pierwotnym wyborem; wiersz jest na tym miejscu zaraz po odpowiedzi
    badania, także w osobnym oknie przeglądu ([S4.1.6](#S4.1.6));
  - gdy agent tymczasem wziął zadanie: **Agent właśnie pracuje nad tym zadaniem; jego miejsca nie można teraz
    zmienić.** i kolejka się odświeża. Gdy most nie odpowiada: **Badanie nie odpowiada, kolejność się nie zmieniła.**
    i **Spróbuj ponownie**;
  - nic się nie potwierdza: nic się nie uruchamia ani nie płaci;
  - na telefonie menu jest panelem wysuwanym od dołu jak inne panele aplikacji (uchwyt, przyciemnione okno pod nim)
    z numerem i tekstem zadania na górze; stuknięcie w przyciemnione okno lub Escape go zamyka.
- **Obsługa:** aplikacja: przy zadaniu **⋯ → Zrób jako następne**, w powiadomieniu **Cofnij**. Terminal: `strom task
  order T… --next`, `--restore` ([R2.3.1](R2-lines-and-queue.md#R2.3.1)).
- **Obowiązuje od:** aplikacja 3.28.0 (badanie 1.32.0)

<!-- zdroj: app:623d9c77 (8a10387e) src/ui/research-offline-ui.ts queueNextOffered (queue.next, most odpovídá), queueNextFor (state next, ne pozice 1, ne práce agenta), doTaskNext (toast queueMoved 6000 ms, queueUndo → restoreTaskPlace {do: restore, was}), taskOrderRefusedToast (taken → taskDoing, bridge → queueBridgeErr + dirRetry), QUEUE_FLASH_MS 1600 · src/ui/research-ui.ts openLiveTaskMenu (nextOn: queueNext místo taskDoNext; taskOrderOffered: last, default; list na telefonu ≤ 640 px s titulem), markQueueNextRow (queueTagNext) · strings.ts live.queueNext, queueNextHint, queueTagNext, queueMoved, queueUndo, queueBridgeErr, taskDoing · research 1.32.0 rankTasks (naposledy zvolený první) · spec 052 K5.1, K5.3, K5.4, K5.6 · ZADANI_DEV_fronta-hledani §4 · app:2876d570 placeQueueItemInLists (odpověď restore: pos, own, why), strings.ts live.queueMoved(id) · app:7dc924ee list ⋯ = bottom-sheet (úchyt, ztmavení, Escape) · app:3f9a5ca4 Vrátit v okně Přehledu · spec 052 K5.4 · app:bb6c0d07 bez sledování přes most (researchSession, taskMenuOrders, researchStatusAfterWrite) · spec 057 §7 -->

<a id="S4.2.3"></a>
### S4.2.3 Praca nad kolejką…

Z aplikacji można poprosić o samodzielną pracę agenta nad kolejką. Aplikacja niczego nie uruchamia: otwiera terminal
badania, ten pokazuje, co się uruchomi, i uruchamia to dopiero po **tak** ([R7.1.2](R7-when-the-agent-works.md#R7.1.2)).
Praca agenta zużywa subskrypcję AI.

- **Kiedy jest oferowana:** z mostem, który odpowiada, przy badaniu, które zgłosiło link do pracy, z agentem (nie
  w Archiwum Strom ani w badaniu, które czeka na agenta), tylko tam, gdzie aplikacja otwiera linki badania
  ([S4.5](#S4.5)); nie na telefonie. Gdy agent pracuje albo trwa przebieg, działania nie ma; w nagłówku **Kolejki**
  jest zamiast niego **● Trwa praca ›**, które rozwija **Teraz** i przechodzi do **Dokończ i zakończ**.
- **W sekcji Teraz:** gdy agent nie pracuje i nie trwa żaden przebieg, **Praca nad kolejką…** z tym samym
  oznaczeniem, oknem i warunkami oferuje też sekcja **Teraz** w **Przeglądzie badania**, także w jego osobnym
  oknie. Gdy agent pracuje, w **Teraz** zostaje tylko **Dokończ i zakończ**. Zamknięcie okna przywraca fokus na
  przycisk w **Teraz**.
- **Okno Praca nad kolejką:**
  - **Automatycznie** (domyślnie): „Agent bierze zadanie za zadaniem, dopóki pozwala limit subskrypcji.” Gdy badanie
    zgłasza, że bramka subskrypcji (warunek, [R7.4](R7-when-the-agent-works.md#R7.4)) nie jest ustawiona, stoi pod tym
    **Praca automatyczna wymaga ustawionej bramki subskrypcji; terminal zaproponuje ustawienie.** Wybór zostaje;
  - **Tylko 5 zadań**: liczba 1–100, domyślnie 5. Praca kończy się po tylu załatwionych zadaniach; liczy się też
    zadanie, które kończy się czekaniem, odłożeniem lub porzuceniem. Tylko z badaniem, które to umie; w przeciwnym
    razie jest tylko **Automatycznie**;
  - **Jako pierwsze**: zadanie oznaczone jako następne ([S4.2.2](#S4.2.2)), w przeciwnym razie pierwsze zadanie
    kolejki;
  - **Kolejne (n)** pod zadaniem **Jako pierwsze** rozwija kolejne zadania kolejki w kolejności badania: najpierw
    zadanie oznaczone jako następne, potem według miejsca w kolejce; zadań odłożonych i zadań poza liniami, które
    nie są podejmowane, w nim nie ma. Nad nimi stoi **W kolejności w kolejce** i „Agent nie musi brać ich dokładnie
    w tej kolejności.” Wiersz to numer i tekst zadania z etykietą **jako następne** i rodzajem zadania; z miejscami
    w kolejce wiersze są numerowane „2.”, „3.”. Pod nimi „i jeszcze N zadań w kolejce” z **Przegląd badania ›**
    (rozwija **Kolejkę**) albo „Kolejka może mieć więcej zadań.” Rozwiniętą listę zwija **Ukryj kolejne**. Liczba
    w **Tylko 5 zadań** nie zmienia listy; każde otwarcie okna zaczyna się zwinięte, a bez kolejnych zadań przycisku
    nie ma;
  - gdy badanie to zgłasza, długość sesji i bramka („Sesja najwyżej 3 godz. · bramka subskrypcji: …”);
  - **Anuluj** i **Otwórz terminal** (oznaczenie AI i terminal) ze zdaniem **Uruchomienie potwierdza terminal badania.
    Pracę zatrzymuje Ctrl-C w jego oknie lub „Dokończ i zakończ” w sekcji Teraz.**
- **Obsługa:** aplikacja: **Praca nad kolejką…** po prawej w nagłówku rozwiniętej **Kolejki** w **Przeglądzie
  badania**; menu **Badanie → Praca nad kolejką…** ([S4.5.2](#S4.5.2)). Terminal: `strom run --tasks N`,
  `strom run --loop` ([R7.1](R7-when-the-agent-works.md#R7.1)).
- **Obowiązuje od:** aplikacja 3.28.0 (badanie 1.32.0); w sekcji **Teraz** i **Kolejne (n)** od aplikacji 3.29.0
- **Od aplikacji 3.30.0:** po **Otwórz terminal** w **Teraz** stoi **Uruchamianie pracy nad kolejką…** z „Agent
  uruchomi się w terminalu badania.”, a oba przyciski **Praca nad kolejką…** mówią, że praca się uruchamia, i niczego
  nie otwierają ponownie. Wiersz znika, gdy tylko badanie potwierdzi link ([S4.5.4](#S4.5.4)) albo zacznie się sesja
  lub przebieg; wtedy zastępuje go wiersz sesji. Bez potwierdzenia w ciągu 30 s **Teraz** pyta **Praca nad kolejką
  się nie rozpoczęła?** („Terminal nie odezwał się w ciągu 30 s.”) ze **Spróbować ponownie** i radą, a przyciski są
  znów wolne.
- **Od aplikacji 3.31.0 z badaniem 1.36.0:** gdy linie mają własne przebiegi
  ([R7.10](R7-when-the-agent-works.md#R7.10)):
  - **Praca nad kolejką…** jest zajęta (**● Trwa praca ›**) tylko podczas przebiegu całej kolejki, nie podczas
    przebiegów linii;
  - przy pełnej liczbie przebiegów ([S4.4.12](#S4.4.12)) przycisk jest niedostępny z „Pracują 3 agenci, ustawienia nie
    pozwalają na więcej.” i **Ustawienia ›**; w menu **Badanie** pozycja jest szara z tym samym wyjaśnieniem;
  - okno pokazuje kolejkę bez zadań linii z własnym przebiegiem, a pod zadaniem z **Jako pierwsze** „Pominie linię
    Przodkowie Jana Horáka (pracuje nad nią własny agent).”; gdy jakiś przebieg już pracuje, także „Pracuje już
    1 agent. Zużycie subskrypcji się sumuje.”
- **Od aplikacji 3.38.0 (badanie 1.43.0):** okno ma blok **Agent**, zwinięty do domyślnego agenta, modelu
  i dokładności z ustawień badania („Claude Code · według ustawień agenta (domyślny)”, [S4.4.17](#S4.4.17)):
  - **Zmień** rozwija wybory **Agent**, **Model** i **Dokładność** jeden pod drugim. Inny agent przynosi swój domyślny
    model i dokładność; agent bez wyboru dokładności nie ma wiersza **Dokładność**. Dokładności idą od najniższej
    („szybka”, „zwykła”, „wyższa”, „najwyższa”), ostatnia to „według ustawień agenta”. Gdy zainstalowany Codex jest
    starszy, niż wymaga model, stoi „Zainstalowany Codex jest starszy, może nie znać tego modelu.” z poleceniem
    aktualizacji; uruchomić można dalej;
  - wybór inny niż domyślny dotyczy tylko tego przebiegu: „Tylko dla tego uruchomienia; domyślne bez zmian.”,
    z etykietą **jednorazowo**; **Domyślne** przywraca wybór. Link do terminala niesie tylko to, co różni się od
    domyślnego, a terminal mówi to przed uruchomieniem ([R7.1.2](R7-when-the-agent-works.md#R7.1.2));
  - agenci, którzy tu teraz nie działają, są niedostępni z powodem. Gdy nie działa domyślny: „Domyślny Codex jest
    teraz niedostępny: … Wybrano Claude Code.” Gdy wybrany agent przestanie działać przy otwartym oknie, **Otwórz
    terminal** czeka ze zdaniem „Codex jest teraz niedostępny: … Można wybrać innego agenta.”; gdy nie działa żaden:
    „Żaden agent nie jest teraz dostępny; uruchomienia nie da się rozpocząć.”;
  - ze starszym badaniem okno jest jak dotąd.

<!-- zdroj: app:9cf43b22, 34accb13 (8a10387e) src/ui/queue-work-dialog.ts queueWorkOffer (live, ne phone/sheet, ne noAgent, linkAvailable work, work.link; busy sessions|runs → 'busy'), queueWorkHead (queue-work-busy → showOverviewNowFinish), queueWorkCounted (run.tasks), queueWorkFirst (own next, pos 1), queueWorkSessionLine, WORK_TASKS_DEFAULT 5, noGate (work.gate === null) · src/research-link.ts WORK_TASKS_MIN/MAX, WORK_LINK_FEATURE, RUN_TASKS_FEATURE · src/ui/research-ui.ts queueHeadAction (jen rozbalená Fronta) · src/ui/research-overview-ui.ts showOverviewNowFinish · strings.ts live.queueWork*, queueWorkingLink · spec 052 K6.1, K6.2, K6.4, K6.6 · ZADANI_DEV_fronta-hledani §5; D6 (řádek sezení i bez brány) · 3.29.0: app:a0a66d45 Teď nabízí Pracovat na frontě… (bez práce agenta a běhu; okno přehledu; fokus zpět) · 3c8f4128 src/ui/queue-work-dialog.ts Další (n) (pořadí: ruční další, místo ve frontě; bez odložených a mimo linie, které se neberou; queue.page; zbytek, Přehled výzkumu ›; sbalené při otevření) · strings.ts live.queueWorkMore, queueWorkLess, queueWorkByQueue, queueWorkByQueueHint, queueWorkRest, queueWorkRestUnknown, queueWorkOverview, queueTagNext · 3.30.0: app:574e7ef9 src/ui/queue-start.ts (QUEUE_START_MS 30 s, důkaz handoff nebo sezení/běh, silent → queueNotStarted, proven bez sezení zmizí potichu) · src/ui/research-overview-ui.ts (live-now-starting, terminalSilent) · strings.ts busy.queueStarting, queueStartingSub, queueNotStarted, terminalSilent -->
<!-- zdroj: app:48f56205, 212fdb4d src/ui/queue-work-dialog.ts (run-with-view jen s run.choose a work.choices; starší výzkum: lineRunAgent/lineRunAgentKept), src/ui/run-with-view.ts (runChange, runReset, runOnce, runOnceTag, runAgentDown, runDefaultDown, runNoAgent; oldCodex + CODEX_UPDATE), src/run-choices.ts RUN_CHOOSE_FEATURE, sortEfforts (none < minimal < low < medium < high < xhigh < max, '' podle nastavení agenta) · strings.ts live.lineRunAgent, lineRunAgentDefault, runChange, runReset, runOnce, runOnceTag, runAgentDown, runDefaultDown, runNoAgent, read.thorough, read.bySettings, read.oldCodex, queueWorkOpenTerm · research:198013dc src/core/live.ts /status work.choices, odkaz work agent=, model=, effort= · dirigent:spec/181 -->

<a id="S4.2.4"></a>
### S4.2.4 Kolejka według rodzaju zadania

Przy badaniu, które przy zadaniach podaje rodzaj pracy, **Kolejka** w Przeglądzie badania ma pod chipami linii rząd
**Rodzaj zadania**: chip dla każdego rodzaju, który ma zadanie w kolejce, z liczbą („Weryfikacja 12”). Rodzaj ustala
badanie ([R2.2](R2-lines-and-queue.md#R2.2)).

- **Rodzaje** w tej kolejności: **Weryfikacja**, **Polecenia**, **Metryki**, **Spis ludności**, **Materiał**,
  **Miejsca**, **Źródła poza metrykami**, **Zapytania**, **Opowieści**, **Historia**, **Domy**, **Inne**. **Domy** są
  od aplikacji 3.33.0 z badaniem 1.38.0, **Polecenia** (zadania z poleceniem człowieka, [S4.9](#S4.9)) od aplikacji
  3.37.0 z badaniem 1.42.0.
- **Granice:**
  - wybrany chip zawęża kolejkę do zadań tego rodzaju i pokazuje ×; drugie kliknięcie wybór anuluje („Pokaż wszystkie
    rodzaje zadań”). Wybrany rodzaj zostaje w rzędzie także z zerem, gdy zniknie jego ostatnie zadanie;
  - filtr łączy się z linią lub gałęzią i z wyszukiwaniem w kolejce ([S4.2.1](#S4.2.1)): „Znaleziono 12 zadań · rodzaj
    Weryfikacja”; bez wyniku „Wśród zadań rodzaju Weryfikacja nic nie znaleziono.” z **Szukaj we wszystkich rodzajach
    zadań**;
  - wybór obowiązuje dla badania, przy którym powstał, dopóki nie zostanie anulowany albo śledzenie się nie skończy;
  - przy starszym badaniu rząd się nie pokazuje, a kolejka jest jak dotąd;
  - **Spis ludności** jest tylko przy badaniu, które oferuje spisy ludności ([R9.12](R9-archives.md#R9.12)); zadania
    spisu nie są wtedy pod **Inne**. Odłożonych zadań spisu ([R9.12.4](R9-archives.md#R9.12.4)) w kolejce nie ma.
- **Z sekcji Weryfikacja:** wiersz „Czeka na weryfikację” w Co wie badanie › **Weryfikacja**
  ([S7.5](S7-reliability-and-verification.md#S7.5)) ma **Pokaż w kolejce**. Otwiera **Kolejkę** w Przeglądzie badania
  zawężoną do **Weryfikacja**. Zostaje w aplikacji i nie ma oznaczenia.
- **Obsługa:** aplikacja: **Przegląd badania** → **Kolejka** → rząd **Rodzaj zadania**; Co wie badanie ›
  **Weryfikacja** → **Pokaż w kolejce**. Terminal: `strom task list --kind verify` ([R2.2](R2-lines-and-queue.md#R2.2)).
- **Obowiązuje od:** aplikacja 3.31.0, badanie 1.36.0
- **Od aplikacji 3.38.0 (badanie 1.43.0):** rzędu chipów **Rodzaj zadania** nie ma. Pod chipami linii stoi wiersz
  **Filtr ▾** (z wybranymi wartościami „Filtr · 2”), który otwiera **Filtr kolejki**:
  - grupa **Rodzaj zadania** (rodzaje powyżej, z liczbami) i grupa **Stan**: **Jako następne** (zadania oznaczone jako
    następne, [S4.2.2](#S4.2.2)) i **Odłożone**. W obrębie grupy obowiązuje „lub”, między grupami i z linią „i”;
  - z badaniem 1.43.0 można wybrać kilka rodzajów i kilka linii naraz (chipy linii są wtedy przełącznikami). Ze
    starszym badaniem tylko jeden rodzaj i jedna linia; grupa rodzajów ma w nagłówku „jeden naraz”;
  - wybrane wartości stoją obok **Filtr ▾** z × („Usuń z filtra: Metryki”) i **Wyczyść filtr**. Etykiety w wierszu
    zadania (rodzaj, **jako następne**, linia) są przyciskami: kliknięcie („Filtruj: Metryki”) dodaje wartość do
    filtra;
  - gdy nic nie pasuje do filtra: „Żadne zadanie nie pasuje do filtra.” z **Wyczyść filtr**. Filtr łączy się
    z wyszukiwaniem ([S4.2.1](#S4.2.1)) i z wyborem ([S4.2.5](#S4.2.5));
  - filtr przetrwa odświeżenie kolejki i obowiązuje też w osobnym oknie Przeglądu (ono ma własny); kończy się
    zamknięciem Przeglądu albo końcem śledzenia i nigdzie się nie zapisuje;
  - na telefonie **Filtr kolejki** to dolny arkusz także z liniami, z **Gotowe** i **Pokaż 12 zadań**;
  - **Pokaż w kolejce** z **Weryfikacji** i z Historii otwiera Kolejkę z filtrem na ten rodzaj.

<!-- zdroj: app:56f75413 src/ui/queue-filter-ui.ts (Filtr ▾, popover/list, druhy + Stav own=next / parked, queue.kinds: více druhů a linií z counts, bez něj jeden; tagFilter u štítků řádku; queueFilterEmpty; bridge.base, okno Přehledu vlastní; konec zavřením Přehledu nebo sledování), src/research-queue-pages.ts (kind=a,b research=a,b own=next) · strings.ts live.queueFilter, queueFilterCount, queueFilterClear, queueFilterEmpty, queueFilterOne, queueFilterDialog, queueFilterLines, queueFilterState, queueStateNext, queueStateParked, queueFilterShow, queueFilterDone, queueFilterRemove, tagFilter · research:c46f167c src/core/live.ts GET /queue kind= a research= čárkou, counts, own=next; BRIDGE_FEATURES queue.kinds, queue.ownNext · dirigent:spec/180 K3 -->

<a id="S4.2.5"></a>
### S4.2.5 Kilka zadań naraz i jedno Cofnij

W **Kolejce** w **Przeglądzie badania** można wybrać kilka zadań i zmienić naraz ich kolejność lub stan, bez
terminala. Całą zmianę cofa jedno **Cofnij**.

- **Wybór:**
  - **Wybierz** w wierszu filtra ([S4.2.4](#S4.2.4)) stawia przed każdym zadaniem pole wyboru i zmienia się
    w **Gotowe**, które kończy wybór. Zadania, nad którym pracuje agent albo które trzyma inna sesja, wybrać nie
    można;
  - Shift wybiera zakres w kolejności, w jakiej zadania stoją na ekranie; spacja zaznacza, ↑ i ↓ przechodzą do
    kolejnego wiersza;
  - **Wybierz wszystko (n)**, przy filtrze **Wybierz wszystko, co pokazuje filtr (n)**, wybiera pokazane zadania.
    **Wybierz wszystkie 640** wczytuje kolejne strony kolejki, najwyżej 300 zadań: „Wybrano pierwsze 300 z 640.”
    albo „Wybrano wczytane zadania (120 z 640).”;
  - wybrane zadania zostają wybrane także po zmianie filtra: pasek mówi „w tym 2 poza filtrem” z **Odznacz poza
    filtrem**.
- **Pasek pod listą:** liczba wybranych, **Wyczyść wybór** i działania w stałej kolejności, każde z liczbą zadań,
  których dotyczy: **Zrób jako następne**, **Na koniec**, **Przywróć domyślne**, **Z powrotem do kolejki** (tylko
  z odłożonym zadaniem w wyborze), **Odłóż**, **Porzuć…**. Działanie, które nie dotyczy żadnego wybranego zadania,
  jest niedostępne, a pod paskiem stoi dlaczego: „Z 5 zaznaczonych: 2 już jako następne, 1 odłożone (tylko Z powrotem
  do kolejki i Porzuć), nad 1 pracuje agent”. **Porzuć…** pyta „Porzucić 5 zadań?” („Zadania znikną z kolejki.
  „Cofnij” je przywróci.”). Badanie, które nie umie odłożyć i porzucić przez most: „Te badania nie odkładają ani nie
  porzucają przez most; pojedynczo przez ⋯.”
- **Zapis:**
  - z badaniem 1.43.0 jedna zmiana badania dla wszystkich zadań, w kolejności listy
    ([R2.3.1](R2-lines-and-queue.md#R2.3.1)); **Zrób jako następne** stawia wybrane przed oznaczonymi wcześniej jako
    następne, w kolejności, w jakiej stały. Ze starszym badaniem aplikacja zapisuje zadanie po zadaniu (jako następne
    od ostatniego do pierwszego, żeby kolejność została) i czeka, gdy badanie jest zajęte; pasek mówi „Zapisywanie
    3 z 12…” z **Zatrzymaj**;
  - zadanie, nad którym w międzyczasie zaczął pracować agent, zostaje pominięte;
  - koniec podaje jeden dymek: „12 zadań jako następne”, „… na końcu”, „… w domyślnej kolejności”, „Odłożono …”,
    „Porzucono …”, „… z powrotem w kolejce”, ewentualnie z „Pominięto 2: agent nad nimi pracuje” albo „1 nie powiodło
    się”;
  - zadania, które się nie zapisały, zostają wybrane z powodem przy wierszu: „10 gotowe, 2 niezapisane – powód jest
    w wierszu. Zaznaczone zostają tylko one.” Gdy most przestanie odpowiadać: „Zapisano 4 z 12, potem most badań
    przestał odpowiadać. Reszta pozostaje zaznaczona.” ze **Spróbuj ponownie**.
- **Cofnij:** jedno **Cofnij** w dymku przywraca każdemu zadaniu jego miejsce i stan, jakie były (odłożone także
  z datą i powodem). Ze starszym badaniem aplikacja cofa zadanie po zadaniu działaniem odwrotnym (odłożone zadanie
  wraca bez daty). Postęp: „Cofanie… 3 z 12”, na końcu **Cofnięto** albo „Cofnięto 10 z 12 · 2 nie powiodło się”.
  Inna zmiana zadania z jego **⋯** anuluje ostatnie **Cofnij**.
- **Telefon:** długie przytrzymanie zadania (pół sekundy, bez przesuwania palca) zaczyna wybór od niego; **Wybierz**
  zostaje. Pasek jest na dole z głównym działaniem (**Zrób jako następne**, inaczej pierwsze działanie, które coś
  zmienia) i **Więcej ▾**: dolny arkusz z liczbą wybranych i pozostałymi działaniami; niedostępne są szare
  z powodem, **Porzuć…** w kolorze niebezpieczeństwa. Na telefonie trzymanym poziomo pasek jest jednym wierszem.
- **Granice:**
  - wybór przetrwa odświeżenie kolejki; zadanie, które z kolejki zniknęło, z wyboru wypada. Kończy się **Gotowe**,
    zamknięciem Przeglądu albo końcem śledzenia;
  - osobne okno Przeglądu ([S4.1.6](#S4.1.6)) ma własny wybór i zapisuje przez główne okno;
  - w przykładzie **Wybierz** jest niedostępne.
- **Obsługa:** aplikacja: **Przegląd badania → Kolejka → Wybierz**. Terminal: `strom task bulk next|last|default|park|
  drop|wake T… T…`, `strom task bulk restore` ([R2.3.1](R2-lines-and-queue.md#R2.3.1)).
- **Obowiązuje od:** aplikacja 3.38.0; jedna zmiana i jedno cofnięcie z badaniem 1.43.0

<!-- zdroj: app:20d0e97d, fd0ce865, c2f20d88 src/ui/queue-pick-ui.ts (Vybrat/Hotovo, Shift rozsah, mezerník, ↑/↓, pickAll/pickAllShown, queuePickAll do 300, queuePickOutside + pickOutsideClear, actLabel pořadí, bulkWhy*, bulkNoState, bulkDropTitle/Text, runQueueBulkWrites, bulkSaving + bulkStop, bulkDone, bulkSkipped*, bulkFailed, bulkPartial, bulkBridgeLost + dirRetry, Zpět undoQueueBulkWrites bulkReverting/Reverted/RevertedPart; dlouhý stisk 500 ms, pohyb > 8 px, Další ▾ list), src/research-queue-bulk.ts QUEUE_BULK_FEATURE (POST /queue {do, tasks[]} po 500; restore {was}) · strings.ts history.pick, pickDone, pickAll, pickAllShown, picked, pickClear, pickOutsideClear, history.taskWake, live.queuePick*, bulk* · research:c46f167c src/commands/tasks.ts task bulk, src/core/live.ts POST /queue (jeden commit), BRIDGE_FEATURES queue.bulk · 04c655e5 restore {state, until?, reason?, by?} · dirigent:spec/180 K1.1–K1.6 -->

<!-- zdroj: dirigent:spec/065-spolehlivost-a-znovu-overeni K7.4 · app:53ef9cbe src/ui/queue-kind-ui.ts (queueKindChips: jen druhy s úkolem v pevném pořadí, vybraný i s 0; queueKindRow aria-pressed, ×, taskKindClear; volba pro bridge.base) · src/research-link.ts QUEUE_KIND_FEATURE queue.kind, QUEUE_TASK_KINDS · src/research-queue-pages.ts (kind= s linií, větví a q) · src/ui/research-ui.ts queueSearchInKind, queueSearchNoneKind, queueSearchAllKinds · src/ui/verify-person-ui.ts verifyRowsHtml (pendingQueue, bez značky), showOverviewQueueKind('verify') · strings.ts live.taskKinds, taskKindLabel, taskKindClear, queueSearchFound, verify.pendingQueue · research:7116bb60 src/core/taskkind.ts, GET /queue?kind=, queueCounts.kind · CHANGELOG.cs.md 3.31.0 · sčítání: app:6edc7dc7 src/research-link.ts QUEUE_TASK_KINDS (census za records), CENSUS_FEATURE · domy: app:8c0888c5 (v3.33.0) QUEUE_TASK_KINDS house, research:cc83c7f4 (1.38.0) taskkind.ts house · pokyny: app:ad159e8c…ffb56015 QUEUE_TASK_KINDS instruction za verify, strings.ts live.taskKinds.instruction, research:7520279b taskkind.ts instruction · src/research-queue-pages.ts queuePageQuery (kind=census jen s funkcí census, other + known=census) · strings.ts live.taskKinds.census · research:c7b117cd src/core/taskkind.ts (census, KINDS_065, kindMatches known) -->

<a id="S4.3"></a>
## S4.3 Linie w aplikacji

Przegląd pokazuje linie badania ([R2.1](R2-lines-and-queue.md#R2.1)): co na którą czeka i dokąd doszła. W aplikacji
3.21.2 linie tylko się czyta; każdą zmianę potwierdza się w terminalu badania.

- **Granice:**
  - Sekcja **Linie · aktywne: N** jest tylko przy dwóch i więcej liniach albo przy jednej linii, gdy działa też
    praca poza nią (wiersz **Poza liniami**). Wstrzymane i zakończone linie są zwinięte pod **Wstrzymane
    i zakończone · N**.
  - Wiersz linii: rodzaj (↑ przodkowie, ↓ potomkowie, ⌕ pytanie), nazwa, osoba, liczba zadań i co czeka na załatwienie.
    Linia bez pracy ma **Nic nie czeka, można ją zakończyć.**
  - Szczegóły linii: znani przodkowie według pokoleń, kiedy ostatnio nad nią pracowano, **Pracuj nad tą linią**
    (rozmowa z agentem, nie w Archiwum Strom) i **Pokaż w drzewie**.
  - Menu **Akcje linii**: **Wstrzymaj**, **Zakończ**, **Uruchom ponownie**. Każde otwiera terminal, który mówi, co
    się stanie, i pyta o powód ([R2.1.2](R2-lines-and-queue.md#R2.1.2)).
  - Na telefonie menu brakuje: **Nic nie czeka · zakończyć można w badaniu na komputerze**.
  - Przy dwóch i więcej liniach panel dzieli pracę według linii i można wybrać jedną linię; według niej filtruje się
    kolejka.
- **Obsługa:** aplikacja: **Przegląd badania → Linie**, przy linii **⋯**.
- **Obowiązuje od:** aplikacja 3.5.0 (badanie 1.8.0). Podział panelu według linii od 3.13.1.
- **Od aplikacji 3.22.0:** z badaniem 1.26.0 linie zmienia się bezpośrednio w aplikacji ([S4.3.1](#S4.3.1)). Wiersz
  linii pokazuje, nad czym teraz trwa praca (**Teraz: …**), i granice (**do N pokoleń**, **przed …** (rok); przy
  linii wstrzymanej nie). Szczegóły linii mówią, co linia znalazła w ostatnich dniach (**Ostatnie N dni:** sesje,
  osoby, źródła); osoby pokazują w drzewie. Zakończone linie są zwinięte na końcu (**Zakończone · N**). W wąskim
  oknie i na telefonie przegląd jest panelem wysuwanym: zamiast uchwytu kolejności strzałki ▲▼.
- **Od aplikacji 3.31.0 z badaniem 1.36.0:** każda linia może dostać własnego agenta, **Uruchom agenta na tej linii**
  ([S4.3.3](#S4.3.3)). Wiersz linii z własnym przebiegiem mówi „Agent pracuje: Claude” z odnośnikiem **W Teraz ›**,
  który rozwinie **Teraz** i podświetli blok przebiegu ([S4.1.8](#S4.1.8)). Rozmowa **Pracuj nad tą linią** ma
  podpowiedź „Rozmowa z agentem o linii w terminalu”.
- **Od aplikacji 3.33.0 z badaniem 1.38.0:** gdy badanie podaje przy czekających pozycjach ich linię, liczba
  w wierszu linii jest odnośnikiem („2 czekają na załatwienie ›”, także w wąskim oknie i na telefonie). Otwiera
  **Czeka na załatwienie** zawężone do tej linii ([S4.4](#S4.4)). Bez pozycji tej linii albo ze starszym badaniem
  liczba jest tekstem jak dotąd.
- **Z badaniem 1.49.0:** liczba zadań linii potomków i pytania jest niższa: linia bierze tylko zadania swoich osób,
  a z zadań o domach, księgach, źródłach i miejscach te, które im służą ([R2.1.3](R2-lines-and-queue.md#R2.1.3)).
  W linii potomków przybywają szukania, które badanie zaproponowało samo ([R2.1.6](R2-lines-and-queue.md#R2.1.6)).
- **Od aplikacji 3.44.0:** z badaniem 1.49.0 linia ma pole **Własna notatka**: „Tylko dla człowieka: agent jej nie
  dostaje i zostaje w badaniu.” ([R2.1.7](R2-lines-and-queue.md#R2.1.7)). Cofnięcie przywraca jej poprzednią treść.

<!-- zdroj 3.44.0: app:a1fc646c7 · research:3820c7df -->
<!-- zdroj: app:e4360924 src/ui/research-directions-ui.ts directionWaitingEl (scopedWaiting kind line → odkaz dirWaitingOpen, jinak dirWaiting), openWaitingScope · src/research-waiting.ts WaitingScope, scopedWaiting (w.research) · strings.ts live.dirWaitingOpen, dirWaiting · research:1bc0d87c src/core/waiting.ts (research u položky) -->
<!-- zdroj: app:v3.21.2 src/ui/research-directions-ui.ts:156 linesMulti, :350-353 appendOverviewDirections, :385 canDo, :528 dirWork · strings.ts live.dirTitle, live.dirOutside, live.dirInactive, live.dirWork · research:v1.25.2 assets/lang/cs.json ui.link.what.direction.pause/done/resume · 3.22.0: research-directions-ui.ts:703 dirEnded, :852 dirNow, :878 dirFoundIn, :720 sheet; strings.ts live.dirLimitGen, dirLimitBefore, dirFound* -->

<a id="S4.3.1"></a>
### S4.3.1 Zarządzanie liniami z aplikacji

Z badaniem, które to potrafi, aplikacja zapisuje zmiany linii bezpośrednio przez most. Terminal się nie otwiera i za
nic się nie płaci.

- **Granice:**
  - **+ Nowa linia** (formularz **Nowa linia**: **Rodzaj** Przodkowie / Potomkowie / Pytanie, **Osoba**,
    **Pytanie** albo **Co wiadomo o osobie (dla agenta)**, **Nazwa**, **Ogranicz…**). **Pytanie** jest tylko przy rodzaju
    Pytanie i jest wymagane; przy Przodkach i Potomkach jest zamiast niego **Co wiadomo o osobie (dla agenta)**.
    Przełączenie rodzaju zachowuje napisany tekst (do aplikacji 3.41.0 pytanie było przy wszystkich rodzajach, przy
    Przodkach i Potomkach nieobowiązkowe). Założenie nic nie kosztuje, a agent zaczyna pracę nad linią przy
    następnym uruchomieniu. Nowa linia idzie na koniec kolejności.
  - **Edytuj**: rodzaju i osoby zmienić nie można (inna osoba = nowa linia). Edycja obowiązuje od następnego wyboru
    zadania.
  - Kolejność linii: przeciąganiem, strzałkami lub **Przenieś na początek**. Pod listą jest napisane, jak badanie
    traktuje kolejność: **Badanie poświęca najwięcej czasu liniom na górze, pozostałe nie stoją.** albo **Badanie
    bierze linie po kolei.**
  - **Wstrzymaj** i **Uruchom ponownie** można cofnąć (**Cofnij**). **Zakończ…** pyta i przyjmuje nieobowiązkowy
    powód.
  - Gdy taka sama linia już jest, formularz to mówi (**Linia … już działa.**) i proponuje **Pokaż ją** albo
    **Załóż mimo to**.
  - **Szukaj przodków** i **Szukaj potomków** przy osobie otwierają ten formularz.
  - Tylko do odczytu: w Archiwum Strom (**Archiwum: linie tylko do odczytu.**), na telefonie (**Linie można zmieniać
    w Stromie na komputerze, na którym działa badanie.**) i gdy badanie nie działa (**Badanie nie działa. Linie
    będzie można zmienić, gdy zacznie działać.**).
  - Badanie starsze niż 1.26.0: działania zostają w terminalu (**Badanie zarządza liniami z aplikacji od wersji
    1.26.0.**).
  - Gdy badanie odrzuci zapis (na przykład jest zajęte), aplikacja nic nie zmienia i proponuje **Spróbuj ponownie**.
- **Obsługa:** aplikacja: **Przegląd badania → Linie**, **+ Nowa linia**, przy linii **⋯**; menu osoby
  **Badanie ›**.
- **Obowiązuje od:** aplikacja 3.22.0 (badanie 1.26.0)
- **Od aplikacji 3.31.0 z badaniem 1.36.0:** nowa linia wewnątrz szerszej linii
  ([R2.1.5](R2-lines-and-queue.md#R2.1.5)): formularz **Nowa linia** mówi „Nowa linia leży wewnątrz linii Przodkowie
  Jana Horáka. Osoby z niej pozostają też w szerszej linii.” i proponuje zaznaczone „Przenieść tu 7 otwartych zadań
  z linii Przodkowie Jana Horáka (o osobach tej linii)” (przy kilku szerszych liniach „z szerszych linii”). Po
  założeniu z przeniesieniem zostaje 10 s powiadomienie „Założono linię. Przeniesiono 7 zadań.” z **Cofnij
  przeniesienie** i **Pracuj nad tą linią**. **Cofnij przeniesienie** (**Cofanie…**) cofa tylko przeniesienie, linia
  zostaje: „Przeniesienie cofnięte · 7 zadań z powrotem w szerszej linii”; gdy zadania się w międzyczasie zmieniły,
  **Nie ma czego cofnąć.** Bez przeniesienia (pole niezaznaczone, nie ma czego przenosić, starsze badanie)
  powiadomienie jest jak dotąd; na telefonie bez **Pracuj nad tą linią**.
- **Od aplikacji 3.33.0:** w wyborze **Osoba** (**Wyniki**, **W centrum**, **Ostatnie**) wiersz bez lat albo
  z imieniem, które ma też inny wiersz, dostaje pod imieniem szary wiersz, kto to jest. Próbuje się po kolei: rodzice
  („syn: …”, „córka: …”), partner („⚭ …”), miejsce urodzenia, zamieszkania albo zawód i na końcu pokolenie od osoby
  w centrum („pokolenie −2”, „pokolenie w centrum”). W grupie tego samego imienia to pierwsza dana, której nie ma żaden
  inny wiersz grupy; gdy takiej nie ma, pierwsza znana, a bez danych „brak innych danych”. Tylko dane, które drzewo już
  pokazuje; długi wiersz się skraca, a cały jest w podpowiedzi.

<!-- zdroj (pole podle druhu): app:145cba1b src/ui/direction-form-ui.ts (asks, known), src/direction-form.ts switchKindTexts · strings.ts live.dirKnown, dirQuestionRequired -->
<!-- zdroj: app:HEAD src/ui/research-directions-ui.ts:372 DIRECTIONS_WRITE_SINCE, :628 · src/research-directions-write.ts createDirection, editDirection, setDirectionState, writeDirectionOrder · src/ui/research-actions-ui.ts:1015-1024, :1067 openDirectionForm · strings.ts live.dirNew, dirFormNew, dirFree, dirEditFree, dirLocked, dirOrderWeight, dirOrderStrict, dirArchive, dirPhoneOnly, dirBridgeDown, dirOldResearch, dirBusy, dirRetry, dirDupActive, dirShowIt, dirAnyway · research:src/core/live.ts /directions · 3.33.0: app:878ea5e8 src/person-disambiguation.ts personHints, hintLine, generationsFrom · src/ui/direction-form-ui.ts renderDirectionFormPicks · strings.ts personPicker.distJob, distGeneration, distChild, distNone -->

<a id="S4.3.2"></a>
### S4.3.2 Praca poza liniami według gałęzi

Przy dwóch i więcej liniach przegląd pokazuje pracę poza liniami według gałęzi. Opcje
z [R2.3](R2-lines-and-queue.md#R2.3) i [R2.3.1](R2-lines-and-queue.md#R2.3.1) można ustawić bezpośrednio z aplikacji.

- **Granice:**
  - Dla całego badania: **Jak jest podejmowana praca poza liniami**: **Od czasu do czasu**, **Na końcu**,
    **Normalnie**, **Nigdy**.
  - Wiersz gałęzi: osoba gałęzi, związek z linią (**przy linii …**), liczba zadań, **rośnie**, **własny wybór**.
  - Kliknięcie gałęzi pokazuje jej pierwsze zadania z miejscem w kolejce (**W kolejce · pierwsze K z N**,
    **I. w kolejce**) i odnośnik **Wszystkie N zadań w kolejce ›**. Gdy zadania gałęzi stoją za wczytaną częścią
    kolejki: **Zadania gałęzi stoją dalej w kolejce (N).**
  - Dla gałęzi: **Podejmowana:** **Od czasu do czasu** / **Na końcu** / **Normalnie** (wybór badania ma
    **(domyślne)**), **Dodaj do linii …** (najbliższa linia pierwsza), **Załóż linię z tej gałęzi**, **Nie badaj**
    (zadania opuszczają kolejkę, nic nie jest usuwane), **Przywróć domyślne**. Gałęzie niebadane są razem
    (**Nie jest badana · N gałęzi**).
  - Pytania o rosnące gałęzie ([R2.3.2](R2-lines-and-queue.md#R2.3.2)) są w **Czeka na załatwienie**: dodać do linii
    (przy linii wstrzymanej **Dodaj do linii … (wstrzymana)**), założyć linię, **Zostaw bez zmian**, nie badać. Bez
    odpowiedzi gałąź jest podejmowana dalej jak dotąd.
  - Okno **Badanie dla tego drzewa…**, grupa **Praca poza liniami**: wybór dla całego badania (**Od czasu do czasu**:
    „Około 1 zadanie poza liniami na K zadań linii.”), **Proponuj linie dla rosnących gałęzi**, **Gałęzie
    z własnym wyborem** i zadania z ręczną kolejnością. Od aplikacji 3.27.0 wstęp grupy mówi, co pomaga linii
    i zawsze idzie z nią: „pytanie linii, dołączenie osób do kogoś z linii lub do jego partnera, powód podany przez
    agenta” ([R2.3](R2-lines-and-queue.md#R2.3)).
  - Wybór badania obok nagłówka **Poza liniami** (np. „na końcu”) otwiera **Badanie dla tego drzewa…** na grupie
    **Praca poza liniami** z wybraną kartą, także bez śledzenia i z osobnego okna przeglądu (okno dialogowe otwiera się
    w oknie głównym). Przy Archiwum Strom i przy badaniu, które czeka na agenta, tej grupy nie ma i wybór jest tylko
    tekstem. Etykieta gałęzi nie jest odnośnikiem: rozwija gałąź jak cały jej nagłówek.
- **Obsługa:** aplikacja: **Przegląd badania**, sekcja pracy poza liniami, przy gałęzi **⋯** (**Opcje gałęzi**);
  **Badanie dla tego drzewa…**.
- **Obowiązuje od:** aplikacja 3.22.0 (badanie 1.26.0); wybór przy **Poza liniami** bez śledzenia i z okna przeglądu
  od aplikacji 3.29.0

<!-- zdroj: app:HEAD src/ui/research-offline-ui.ts:3, :104 (caps.offLineBranches, ≥2 linie) · src/research-directions-write.ts setBranchMode, setOffLineTree, answerBranchWaiting · strings.ts live.offModeLink, live.offModeCap, live.branchAddPick, live.branchCreate, live.branchNever, live.branchReset · research-offline-ui.ts:202-228 growingBranchLine, :542 branch choices, :680 branchQueueBeyond, :740 pick · strings.ts live.dirNear, branchGrows, branchOwnChoice, branchQueueHead, branchQueuePos, branchAllTasks, branchTaken, branchDefaultTag, branchAdd(Paused), branchNeverGroup, waitBranchLeave, waitBranchHint, setOutTitle, setOutOcc, setSuggest, setOwnChoice, setManualTasks, menu treeSettings · spec 038 K7 · 3.27.0: strings.ts live.setOutIntro (app 4e4f6d8c, spec 036 K1.8) · 3.29.0: app:70d50162 research-offline-ui.ts openOffLineSettings bez sledování (prohlížený strom), overview-window offline-settings → hlavní okno · 0a00fb2b research-tree-settings-ui.ts offLineSettingsOffered (archiv, čeká na agenta: text, ne odkaz) -->

<a id="S4.3.3"></a>
### S4.3.3 Uruchom agenta na tej linii

Przy każdej aktywnej linii można poprosić o własny przebieg: agenta, który bierze tylko zadania tej linii
([R7.10](R7-when-the-agent-works.md#R7.10)). Aplikacja niczego nie uruchamia: otwiera terminal badania w nowym oknie,
a ten uruchamia przebieg ([R7.10.4](R7-when-the-agent-works.md#R7.10.4)). Praca agenta zużywa subskrypcję AI.

- **Gdzie:** szczegóły linii, przycisk **Uruchom agenta na tej linii** (oznaczenie AI i terminal) ze zdaniem „Agent
  sam bierze zadania tej linii (7 w kolejce), w nowym oknie terminala.”; menu **⋯** przy linii, pozycja przed
  **Pracuj nad tą linią** (podpowiedź „Agent sam bierze zadania linii”).
- **Linia z przebiegiem:** w szczegółach zamiast przycisku „● Agent pracuje · Claude · od 10:42” i **W Teraz ›**;
  w menu pozycji nie ma. Drugi przebieg tej samej linii nie jest możliwy.
- **Gdy się nie da:** przycisk i pozycja zostają, niedostępne, z powodem:
  - „Linia jest wstrzymana.” (obok zostaje **Uruchom ponownie**);
  - „W kolejce linii nic nie ma.”;
  - „Pracują 3 agenci, ustawienia nie pozwalają na więcej.” z **Ustawienia ›** ([S4.4.12](#S4.4.12));
  - „Na tym komputerze nie jest zainstalowany agent, którego badanie może uruchomić.”;
  - „Nad drzewem pracuje agent uruchomiony starszą wersją badania; obok niego agent linii się nie uruchomi. Będzie
    można, gdy on skończy.”;
  - w innym wypadku „Teraz nie da się uruchomić agenta na tej linii.”
  Przy zakończonej linii akcji nie ma.
- **Okno Uruchom agenta na linii:** w nagłówku znak, nazwa i numer linii.
  - **Agent** (tylko gdy badanie zna dwóch i więcej agentów): wybór agenta, domyślny z „(domyślny)”, pod nim „Wybór
    zostaje zapamiętany dla tej linii.” Wstępnie wybrany jest agent, z którym linia pracowała ostatnio, inaczej
    domyślny agent badania;
  - **Automatycznie** („Agent bierze zadanie za zadaniem tej linii, dopóki pozwala limit subskrypcji.”) albo **Tylko
    5 zadań**, **Jako pierwsze** i **Kolejne (n)** jak w [S4.2.3](#S4.2.3), tylko z kolejki linii; pod nimi
    „i jeszcze 12 zadań linii w kolejce”;
  - gdy jakiś przebieg już pracuje: „Pracuje już 1 agent. Zużycie subskrypcji się sumuje.” Niczego to nie blokuje;
  - **Anuluj** i **Uruchom** (oznaczenie AI i terminal) ze zdaniem „Agent zacznie w nowym oknie terminala. Pracę
    zatrzymuje Ctrl-C w jego oknie lub „Dokończ i zakończ” w sekcji Teraz.” Gdy linia w międzyczasie zostanie
    zablokowana, **Uruchom** jest niedostępne z powodem.
- **Po Uruchom:** **Teraz** od razu pokazuje „Uruchamianie… · Przodkowie Jana Horáka (G0002)” z „Agent uruchomi się
  w nowym oknie terminala badania.”; bez odpowiedzi w ciągu 30 s „Przebieg linii się nie uruchomił? · Przodkowie Jana Horáka” ze
  **Spróbować ponownie** jak w [S4.2.3](#S4.2.3).
- **Granice:** tylko przy badaniu, które potrafi przebiegi linii, z mostem, który odpowiada, i z agentem; nie
  w Archiwum Strom, nie w badaniu czekającym na agenta i nie na telefonie (tam przebiegi tylko widać,
  [S4.1.8](#S4.1.8)).
- **Obsługa:** aplikacja: **Przegląd badania → Linie**, szczegóły linii albo **⋯**. Terminal: `strom run
  --research G…`, menu **Pozwól agentowi pracować samodzielnie** ([R7.10](R7-when-the-agent-works.md#R7.10)).
- **Obowiązuje od:** aplikacja 3.31.0 (badanie 1.36.0)
- **Od aplikacji 3.33.0 z badaniem 1.38.0:** linia z pustą kolejką, której zadania czekają w **Czeka na
  załatwienie**, zamiast „W kolejce linii nic nie ma.” podaje, dlaczego stoi: „Linia stoi: 3 zadania czekają na
  załatwienie ›”, a gdy wszystkie czekają na skany, „Linia stoi: 3 zadania czekają na obrazy ›”. W szczegółach linii
  to odnośnik do **Czeka na załatwienie** zawężonego do tej linii ([S4.4](#S4.4)); w menu **⋯** stoi jako powód przy
  niedostępnej pozycji. W wąskim oknie i na telefonie (przegląd jako arkusz) szczegóły tej akcji nie mają.
- **Od aplikacji 3.38.0 (badanie 1.43.0):** blok **Agent** w oknie jest taki sam jak w **Praca nad kolejką**
  ([S4.2.3](#S4.2.3)): domyślny agent, model i dokładność badania, **Zmień** tylko dla tego przebiegu. Przy linii nic
  się nie zapamiętuje; zdania „Wybór zostaje zapamiętany dla tej linii.” nie ma. Wiersz i szczegóły linii
  z przebiegiem podają agenta i model („● Agent pracuje: Codex · gpt-6 · od 10:42”), szczegóły także etykietę
  **jednorazowo**. Ze starszym badaniem okno jest jak dotąd.

<!-- zdroj: app:e4360924 src/ui/research-directions-ui.ts lineRunOffer (block empty + scopedWaiting kind line → held s waiting; waitingForImages → lineRunStandsImages), lineRunControl (odkaz research-direction__run-waiting → openWaitingScope) · strings.ts live.lineRunStands, lineRunStandsImages · e2e/live-runs.spec.ts -->
<!-- zdroj: app:4de0835a src/ui/research-directions-ui.ts (managedDirectionDetail blok běhu, openManagedDirectionMenu položka před dirWork, managedDirectionMeta lineRunWorkingMeta + lineRunInNow, lineRunWhy) · src/research-runs.ts lineRunBlock (ended, running, canStart/why z mostu, paused > empty > limit), atRunLimit · src/ui/queue-work-dialog.ts showLineRunDialog, syncLineRunDialog (lineRunKicker, lineRunAgent, lineRunAgentDefault, lineRunAgentKept, lineRunAutoHint, lineRunRest, runsAddUp, lineRunStart, lineRunConfirm) · beginRunWork (work?research=G&agent=), lineRunStarting, lineRunStartingSub, lineRunNotStarted · strings.ts live.lineRun*, runsLimitReached, runsSettingsLink, dirWorkHint · app:docs/ZADANI_DEV_beh-po-liniich.md §1, §2, Kolo 2 B · dirigent:spec/126 K2.1, K2.2, K2.4, K2.7, K2.8 · research: researches[].run/canStart/why/agent, agents[] -->

<a id="S4.3.4"></a>
### S4.3.4 Propozycje linii

Na końcu sekcji **Linie** w **Przeglądzie badania** jest zwinięty wiersz **Propozycje linii (N)** z propozycjami
badania ([R2.3.3](R2-lines-and-queue.md#R2.3.3)): „Badanie proponuje je z danych drzewa tam, dokąd nie prowadzi żadna
linia. Założenie nic nie kosztuje.” Każda propozycja ma rodzaj (przodków lub potomków), osobę z latami, dlaczego
(„3 przodków bez rodziców, pokolenia 4–6”, „gałąź poza liniami: 12 zadań, +6 osób”) i szacunek („około 5 zadań”).

| Działanie | Co robi |
|---|---|
| **Załóż** | zakłada linię z propozycji; dymek z **Pracuj nad tą linią** |
| **Edytuj i załóż…** | otwiera formularz nowej linii wypełniony propozycją („Z propozycji: …”) |
| **✕** (**Zamknij propozycję**) | od razu zamyka propozycję, dymek „Propozycja zamknięta. Wróci tylko, gdy w gałęzi coś się zmieni.” z **Cofnij** |
| **Załóż wszystkie…** | podgląd („Na końcu kolejności zostaną założone 3 linie:”, linia, która już działa, „zostanie pominięta”), potem linie jedna po drugiej; bez **Cofnij** |

- **Granice:**
  - **Zamknięte (N)** pod listą: „Zamknięta propozycja wraca sama najwcześniej po 30 dniach i tylko przy dużej
    zmianie w gałęzi (dwa razy więcej przodków bez rodziców lub zadań, nowe pokolenie).”; **Przywróć do propozycji**
    przywraca ją od razu. Propozycja, która wróciła sama, ma powód („od zamknięcia: +2 przodków bez rodziców”).
  - Propozycja gałęzi to ta sama propozycja co w **Czeka na załatwienie** ([S4.3.2](#S4.3.2)): co się rozstrzygnie
    w jednym miejscu, znika z drugiego; **Cofnij** przywraca obie.
  - Linia, która już istnieje: „Nie założono linii.” z **Pokaż ją**. Propozycja, która w międzyczasie przestała
    obowiązywać: „Propozycja jest już nieaktualna: drzewo się w międzyczasie zmieniło.” Częściowa odmowa **Załóż
    wszystkie…** zostaje w oknie z listą niezałożonych.
  - Bez propozycji i w archiwum wiersza nie ma. Gdy most nie działa, ostatnie propozycje zostają do odczytu („stan na
    14:05”), bez działań i bez **Załóż wszystkie…**.
  - Telefon: **Załóż** i arkusz **⋯** (**Edytuj i załóż…**, **Zamknij propozycję**, **Pokaż w drzewie**); urządzenie,
    które nie może zakładać linii, propozycje tylko czyta.
- **Obsługa:** **Przegląd badania › Linie › Propozycje linii (N)** · terminal `strom research suggest`
  ([R2.3.3](R2-lines-and-queue.md#R2.3.3)).
- **Obowiązuje od:** aplikacja 3.39.0 (badanie 1.44.0)

<!-- zdroj: app:5997b4fe src/research-suggest.ts (/status.suggest, directions.suggest, nejvýš 5, POST directions/suggest/<S…>, ?closed=1) · deb0e4a1, 2bb2aa97, 1039053e, f2b3996e src/ui/research-directions-ui.ts · strings.ts directions.sugRow, sugIntro, sugWhyOpen, sugWhyBranch, sugEstimate, sugCreate, sugEditCreate, sugClose, sugFrom, sugToastClosed, sugGone, sugClosed, sugClosedNote, sugReopen, sugBack*, sugAll*, sugAsOf, sugCloseItem, dirNotCreated · app:ee8531f4 · CHANGELOG.cs.md 3.39.0 „Navržené linie“ · dirigent:spec/183 -->

<a id="S4.4"></a>
## S4.4 Czeka na załatwienie w aplikacji

Panel i przegląd pokazują tę samą listę co badanie ([R6.1](R6-awaiting-action.md#R6.1)). Co można załatwić
w aplikacji, a co tylko w badaniu, mówi [R6.5](R6-awaiting-action.md#R6.5).

- **Granice:** pod listą jest napisane, gdzie się odpowiada: **Odpowiada się w badaniu. Drzewo zaktualizuje się samo
  po odpowiedzi.**, przy pytaniach o miejsca **Na pytania o miejsca odpowiada się tutaj.**, przy obu **Na pytania
  o miejsca odpowiada się tutaj, na pozostałe w badaniu.** Pozycji tylko dla terminala aplikacja nie dostaje
  ([R6.1.1](R6-awaiting-action.md#R6.1.1)).
- **Z drzewa:** karta osoby, na którą coś czeka, ma znacznik **!** (podpowiedź: **Kliknięcie: odpowiedz**).
  Kliknięcie w niego i pozycja **Odpowiedz · N czeka** w menu osoby robią to samo:
  - gdy na osobę czeka jedna pozycja, otworzy się jej odpowiedź tak samo jak przyciskiem w jej wierszu w panelu;
  - gdy czeka ich więcej, otworzy się panel w sekcji **Czeka na załatwienie** z pozycjami osoby na górze, wyróżnionymi.
    Na telefonie, przy zwiniętej lub ukrytej sekcji i przy otwartym przeglądzie zostaną wyróżnione w **Przeglądzie
    badania**;
  - gdy na żadną pozycję osoby (nawet na jedyną) nie można tu odpowiedzieć, panel otworzy się tak samo, a pod każdą
    pozycją stoi **Tutaj nie można odpowiedzieć: odpowiada się w badaniu, na komputerze, na którym jest
    zainstalowane.** Kliknięcie nigdy nie zostaje bez reakcji;
  - nowa wersja opowieści otworzy porównanie;
  - na urządzeniu dotykowym menu osoby ma zamiast **Odpowiedz · N czeka** pozycję **Czeka na załatwienie · N ›**:
    wyróżni pozycje osoby, a odpowiada się z ich wierszy.
  - gdy karta ma dwa lub trzy oznaczenia, kliknięcie zaproponuje, co otworzyć ([S4.4.1](#S4.4.1)).
- **Hipotezy:** z badaniem, które umie je rozstrzygać w aplikacji, hipotezy do rozstrzygnięcia są w grupie
  **Hipotezy do rozstrzygnięcia** (chip **Decyzje**), także z przyjęciem propozycji agenta naraz ([S3.5.2](S3-what-the-research-knows.md#S3.5.2)).
- **Aplikacja nowsza niż 3.41.0:** sprzeczność ze zmiany w aplikacji można rozstrzygnąć od razu w wierszu: pokazuje
  obie wartości i przyciski **Zachowaj z aplikacji** i **Przejmij z badania**. Dotyczy to Przeglądu badania, panelu,
  osobnego okna i telefonu.
- **Obsługa:** aplikacja: panel, sekcja **Czeka na załatwienie**; menu **Badanie → Czeka na załatwienie**; znacznik **!** na
  karcie i **Odpowiedz · N czeka** w menu osoby.
- **Obowiązuje od:** aplikacja 3.4.0. Pytania o miejsca od badania 1.25.0. Znacznik **!** i **Odpowiedz · N czeka**
  działają tak od aplikacji 3.26.0. Hipotezy od aplikacji 3.27.0 z badaniem 1.31.0. Kilka oznaczeń na karcie od
  aplikacji 3.27.0 ([S4.4.1](#S4.4.1)).
- **Od aplikacji 3.28.0:** w **Przeglądzie badania** sekcja ma od 10 pozycji pole wyszukiwania ([S4.4.2](#S4.4.2)).
- **Od aplikacji 3.37.0 (badanie 1.42.0):** z badaniem, które je aplikacji wysyła, pod chipem **Decyzje** są także
  sprzeczności ze zmian. Sparowana aplikacja rozstrzyga sprzeczności i hipotezy bezpośrednio w wierszu albo kilka
  naraz: pola wyboru, **Zaznacz wszystkie sprzeczności** / **Zaznacz wszystkie hipotezy**, wybór dla zaznaczonych,
  nieobowiązkowy **Powód** i **Rozstrzygnij** ([R5.6.4](R5-conflicts.md#R5.6.4)).
- **Od aplikacji 3.37.0 (badanie 1.42.0):** bez terminala można także:
  - sprawdzenie witryny: w otwartej pozycji **Co tam jest?** z trzema opcjami, **Notatka dla badania (opcjonalna)**
    i **Wyślij odpowiedź** (niesparowana aplikacja **Sparuj i wyślij**), w panelu, w **Przeglądzie badania**, w jego
    osobnym oknie i na urządzeniu; po wysłaniu pozycja znika ([R6.2.2](R6-awaiting-action.md#R6.2.2));
  - propozycję brzmienia transkrypcji: **Zdecydować przy źródle** otwiera podgląd źródła z propozycją
    ([R3.4.1](R3-verification-and-citation.md#R3.4.1));
  - przy sprzeczności stoją strony („Z aplikacji: … · W badaniu: …”), przy osobie, której już nie ma w drzewie, jej
    imię i nazwisko oraz rok urodzenia ([R5.6.1](R5-conflicts.md#R5.6.1));
  - sprzeczność między źródłami (w Archiwum Strom i w badaniu, które czeka na swojego agenta) z twierdzeniami „… · …”
    i „pojedynczo” zamiast pola wyboru; kliknięcie otwiera jej kartę w **Co wie badanie**
    ([R5.6.7](R5-conflicts.md#R5.6.7)).

  Tylko z badaniem, które to umie; przy starszym zostaje odnośnik do terminala.
- **Od aplikacji 3.30.0:** w **Przeglądzie badania** sekcję można posortować od najnowszych albo najstarszych pozycji
  ([S4.4.3](#S4.4.3)).
- **Od aplikacji 3.30.0 z badaniem 1.35.0:** pozycje można pogrupować według księgi, z kolejnością **Najwięcej zadań**
  i podsekcją **Szybciej dzięki pobraniu** ([S4.4.4](#S4.4.4), [S4.4.5](#S4.4.5)); ustawienia ksiąg w oknie **Badanie
  dla drzewa** ([S4.4.6](#S4.4.6)).
- **Od aplikacji 3.30.0:** grupy i otwarta pozycja (także przy badaniu bez ksiąg):
  - każda grupa (miejsce, archiwum, urząd, księga) stoi we własnym pasku z pełną nazwą, pod nim dane i działania
    grupy (przy archiwum te z **Strona archiwum ↗**, **Czat**, **Wysłano** i **Treść wszystkich zapytań**, które
    badanie oferuje). Nazwa zawija się najwyżej na 3 wiersze (na telefonie, w małym panelu i w wąskiej kolumnie okna
    Przeglądu na 4); dłuższa kończy się „…” i odnośnikiem **więcej**, który rozwija nazwę i nie zwija grupy
    (**mniej** znów ją skraca). Pozycje grupy wiszą pod paskiem na pionowej linii. Lista bez grup i śródtytuł **Bez
    księgi** linii nie mają;
  - otwarta pozycja pokazuje swój tekst cały i tylko raz, w swoim wierszu. Treść zaczyna się blokiem **Czeka na**
    z pełnym zleceniem ręcznego kroku, tak jak napisało je badanie (adresy w tekście są odnośnikami). Tekst dłuższy
    niż 10 wierszy (na telefonie w poziomie 3) kończy się „…” i **więcej** / **mniej**. Drugi wiersz bloku,
    **Adresat**, mówi, do kogo idzie prośba. Pozycja, która czeka tylko na człowieka, bloku nie ma. Pod blokiem stan
    skanów, osoba · kierunek i działania;
  - tekst „czeka na” ma do 1500 znaków (wcześniej aplikacja przycinała go do 120). Mały panel pokazuje go w wierszu
    na 2 wiersze, cały po najechaniu;
  - pozycja rodzaju **Internet** ma w otwartej treści **Otwórz stronę ↗** i obok adres strony (nie na telefonie);
  - pozycja czekająca na skany zaczyna się blokiem **Dostarczyć** z krokami ([S4.4.7](#S4.4.7)).
- **Od aplikacji 3.30.0 z badaniem 1.35.0:** zadanie, którego czekanie na skany nie jest zapisane tak, jak potrzebuje
  tego strom, ma oznaczenie, a w otwartej pozycji poprawkę w jednym kroku ([S4.4.8](#S4.4.8), [S4.4.9](#S4.4.9)).
- **Od aplikacji 3.32.0 z badaniem 1.37.0:** pozycja, którą można zwrócić agentowi, ma wiersz **Teraz** i przycisk
  **Spróbuj ponownie przez agenta**, pasek archiwum **Spróbuj ponownie wszystkie przez agenta**
  ([S4.4.14](#S4.4.14)).
- **Od aplikacji 3.33.0 z badaniem 1.38.0:** **Wysłano** pyta o dzień, a wysłana pozycja ma **Zmień datę
  wysłania** ([R6.7](R6-awaiting-action.md#R6.7)).
- **Od aplikacji 3.33.0 z badaniem 1.38.0:** co czeka przy linii i przy osobie:
  - **Czeka na załatwienie** można zawęzić do jednej linii lub jednej osoby: z wiersza linii i z „Linia stoi: … ›”
    ([S4.3](#S4.3), [S4.3.3](#S4.3.3)), przy osobie przyciskiem „Czeka na załatwienie · 2 ›” na stronie osoby
    w sekcji **Dla badaczy**. Nad listą stoi etykieta „Linia: Przodkowie Jana Horáka ✕” lub „Osoba: Jan Horák ✕”
    (✕ = **Usuń filtr**);
  - zawężenie działa przed wyborem rodzaju, fazy, miejsca i wyszukiwaniem. Trwa, dopóki nie zdejmie go ✕ albo nie
    zamknie się przegląd; okno przeglądu ([S4.1.6](#S4.1.6)) bierze je od okna głównego. Gdy w zawężeniu nic nie
    czeka: „Teraz nic tu nie czeka.”;
  - zadanie o kilku osobach liczy się przy każdej z nich: znacznik **!** na karcie, liczba w **Odpowiedz · N czeka**
    i pozycje osoby. Dotąd tylko zadanie o jednej osobie. Osoba scalona jako duplikat liczy się przy tej, w którą
    weszła; osoba wycofana nie;
  - przycisk na stronie osoby jest tylko w aplikacji i tylko przy śledzeniu badania na żywo. Zamyka stronę i otwiera
    przegląd z pozycjami osoby w obu fazach;
  - ze starszym badaniem (bez linii i osób przy pozycjach) wszystko jak dotąd.
- **Od aplikacji 3.38.0:** znacznik **!** i **Odpowiedz · N czeka** pokazują najpierw w aplikacji, co czeka przy
  osobie. Terminal badania otworzy dopiero przycisk w wierszu pozycji, nigdy kliknięcie **!**:
  - jedna pozycja, którą aplikacja załatwi sama (propozycja brzmienia transkrypcji, pytanie o miejsce, nowa wersja
    opowieści, plik odłożony z księgi …), otworzy swoją odpowiedź jak dotąd;
  - wszystko inne idzie do **Przeglądu badania**, zawsze gdy przegląd potrafi badanie pokazać: badanie jest śledzone
    na żywo, przegląd jest otwarty także bez śledzenia albo most badania odpowiada (przegląd otworzy się bez
    śledzenia, [S4.1.5](#S4.1.5));
  - jedna pozycja, na którą odpowiada się tylko w terminalu badania: **Przegląd badania** otworzy się przy tej
    pozycji w sekcji **Czeka na załatwienie**. Pozycja jest wyróżniona, otwarta z całym tekstem i blokiem **Czeka
    na** i przewinięta w pole widzenia; wybór rodzaju, wyszukiwanie lub zawężenie, które by ją ukryły, zostaną zdjęte.
    Terminal otworzy dopiero **Odpowiedz** w jej wierszu ze znakiem terminala ([S4.5.1](#S4.5.1)). Wcześniej terminal
    otwierał się od razu;
  - więcej pozycji: **Przegląd badania** zawęzi się do osoby etykietą „Osoba: Jan Horák ✕”. Miejsca i obie fazy
    (**Do załatwienia** i **Czeka na odpowiedź**) są rozwinięte, a wyróżnione są wszystkie pozycje osoby, także
    zadania o kilku osobach. Przy osobie, której badanie nie zna, otworzy się panel jak dotąd;
  - pytanie o rosnącą gałąź rozstrzygną przyciski w przeglądzie także bez śledzenia; zapisze je most badania
    ([S4.3.2](#S4.3.2));
  - gdy przegląd nie potrafi badania pokazać (most nie odpowiada i przegląd nie jest otwarty), otworzy się panel
    z wyróżnionymi wierszami osoby jak dotąd. Wyróżniony wiersz pozycji dla terminala ma **Odpowiedz** ze znakiem
    terminala tam, gdzie da się otworzyć odnośnik do badania;
  - tak samo zachowuje się menu osoby, **Czeka na załatwienie · N ›** na urządzeniu dotykowym, telefon i znacznik
    w kolejnym oknie aplikacji. Gdy **Przegląd badania** lub sekcja **Czeka na załatwienie** są w osobnym oknie,
    pozycje pokażą się i wyróżnią tam ([S4.1.6](#S4.1.6), [S4.1.12](#S4.1.12)).
- **Od aplikacji 3.38.0 (badanie 1.43.0):**
  - przycisk „Czeka na załatwienie · 2 ›” na stronie osoby jest także bez śledzenia, gdy most badania na tym
    komputerze odpowiada: otwiera przegląd zawężony do osoby. Most, który nigdy nie odpowiedział, przycisku nie daje;
  - chipy sekcji można wybierać po kilka, a pod nimi jest wiersz **Filtr ▾** z miejscem i etapem
    ([S4.4.16](#S4.4.16)); chip **Archiwa i urzędy** nazywa się **Listy**;
  - zadanie, które chce wycofać fakt lub rekord, ma nad polem odpowiedzi **Tak, wycofać** i **Nie, zostawić**
    ([S4.9.6](#S4.9.6)).
- **Od aplikacji 3.39.0:**
  - otwarta pozycja zadania ma na końcu wiersza danych dyskretnie numer zadania (`T0412`, podpowiedź **Numer
    zadania**), ten sam co w badaniu (`strom task show`);
  - to, co człowiek zrobił przy pozycji, a badanie przyjęło, zostaje po zniknięciu komunikatu jako dyskretny wiersz,
    dopóki przegląd nie zostanie zamknięty: „Odpowiedziano 14:02 · zadanie wróciło do kolejki”, „Zwrócono agentowi
    14:02 · zadanie wróciło do kolejki”, „Skany dodane 14:02 · zadanie wróciło do kolejki” (innego dnia także dzień).
    Pozycja, która zniknęła, ma wiersz na górze sekcji (**Właśnie załatwione**: co to było, numer zadania i co się
    stało); przy wysłanej pozycji, która czeka na odpowiedź, stoi w jej szczegółach „Zapisano jako wysłane 14:02 ·
    czeka na odpowiedź”. Dla jednego badania najwyżej 20 wierszy, przy pozycji tylko ostatni; cofnięcie akcji wiersz
    usuwa. Wiersze są tylko w głównym oknie, nie w osobnym oknie przeglądu ([S4.1.6](#S4.1.6));
  - odnośnik `?…&show=waiting&task=T…` otworzy pozycję zadania ze szczegółami
    ([S1.2.1](S1-connecting-app-and-research.md#S1.2.1)).
- **Od aplikacji 3.40.0:** pod **Decyzjami** w **Przeglądzie badania** nie ma ramki „Czeka na”: na co pozycja czeka,
  stoi w jednym przygaszonym wierszu pod jej nagłówkiem, a „całe badanie” tylko raz. Pytanie o miejsce mówi, kogo
  i których lat dotyczy ([R4.5](R4-places.md#R4.5)). Sekcja kończy się odnośnikami **Zadania dla agenta**
  ([S4.4.19](#S4.4.19)).
- **Aplikacja nowsza niż 3.41.0 (badanie nowsze niż 1.46.0), badanie z dwiema i więcej liniami:** praca na liniach jest
  pierwsza, a praca poza liniami stoi z boku:
  - wiersz i szczegóły mówią, do której linii zadanie należy lub której pomaga, przy pozostałych gałąź;
  - nagłówek sekcji i fazy liczy pracę na liniach i osobno **+ N poza liniami**. Liczby w menu i przy chipach to tylko
    praca na liniach;
  - praca poza liniami jest na końcu swojej grupy zwinięta pod **Poza liniami (N)**. W kolejności według czasu, przy
    wyszukiwaniu i przy zawężeniu do jednej osoby pozycje stoją na swoim miejscu. Grupy tylko z pracą poza liniami są
    za pozostałymi;
  - mały panel nie pokazuje pozycji poza liniami, ma do nich odnośnik;
  - **Pokaż gałąź ›** w szczegółach (tylko na komputerze) otwiera **Linie** i na 10 sekund podświetla gałąź.

<!-- zdroj: app:78bdac63 strings.ts waitingOffLineFold, waitingOffLineMore, waitingShowBranch, src/ui/research-overview-ui.ts · research:94e3711c feature waiting.offLine -->
<!-- zdroj: app:4d689f7c src/ui/research-overview-ui.ts (taskNo v meta řádku detailu, waitingDoneGoneEl na vrcholu oddílu, waitingDoneLineEl jen sent v detailu; clearWaitingDone při zavření), src/waiting-done.ts (WAITING_DONE_MAX 20, jedna poznámka na položku, forgetWaitingDone), src/ui/research-waiting-write-ui.ts noteWaitingDone (answered, retried, images při woken, sent) · strings.ts live.waitingTask.taskNo, doneList, done.* · e2e/waiting-done-line.spec.ts -->
<!-- zdroj: app:7cbdb386 src/person-page.ts waitingOpen (i bez sledování, researchBridgeUp), src/ui/person-page-ui.ts (openWaitingScope person) -->
<!-- zdroj: 3.38.0 (1209): app:5fd52189 src/ui/research-ui.ts showPersonWaitingItems (live, jinak overviewDrawsResearch: viewing nebo researchBridgeUp; jinak showPersonWaiting) · src/ui/research-overview-ui.ts openWaitingScope (sledovaný, jinak overviewViewing; neotevřený → openResearchOverview; group: i phase: pryč), sectionPartOpen fáze při scope person · src/research-waiting.ts waitingGroupOpenByDefault(person) · src/ui/research-offline-ui.ts answerGrowingBranch, changeBranchMode, showBranchTasks přes researchSession · app:74110722 src/research-device.ts noteResearchWaiting (personIds), src/ui/overview-window-view.ts setWindowWaitingFocus (extras.waitingFocus) · strings.ts live.waitingPhaseTodo, waitingPhaseSent · e2e/card-waiting-answer.spec.ts · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1209-app-drobnosti-338, 338b -->
<!-- zdroj: 3.38.0: app:43112f04 src/ui/card-signals-ui.ts answerPersonWaiting (jedna položka bez terminal → go; jinak showPersonWaitingItems) · src/ui/waiting-task-ui.ts waitingAnswerAction → { go, terminal } (is-terminal akce řádku; answerResearchTask terminal kromě researchTaskAnswersInApp: import, houseStory s domem) · src/ui/research-ui.ts showPersonWaitingItems (živé sezení stromu, ne prohlížení; 1 položka → showOverviewWaitingItem; víc → openWaitingScope person jen s researchPersonRef, jinak showPersonWaiting), panel: Odpovědět s researchLinkMark('task') i u waitingFocusIds · src/ui/research-overview-ui.ts showOverviewWaitingItem (okno Přehledu nebo okno sekce → revealWaitingInWindows), revealOverviewWaitingItem (filtr, hledání, scope pryč; detail; scrollIntoView) · src/ui/context-menu.ts signal-waiting-list · src/ui/sat-research-main.ts · e2e/card-waiting-answer.spec.ts · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1208-app-znacka-ceka -->
<!-- zdroj: app:e4360924 src/research-waiting.ts WaitingScope (line/person), waitingInScope, scopedWaiting, waitingNames (person + personIds) · src/ui/research-overview-ui.ts štítek waitingScopeLine/waitingScopePerson, waitingScopeClear, waitingScopeNone (scope před druhy, fázemi, místy a hledáním) · src/ui/overview-window-ui.ts, overview-window-view.ts (okno se ptá hlavního) · src/ui/research-ui.ts researchCardInfo, todoWaiting (person a personIds jednou) · src/ui/person-page-ui.ts (research:waiting → closePersonPage, openWaitingScope kind person) · src/person-page.ts waitingOpen (jen groups.research, c.app) · src/research-link.ts persons · strings.ts live.waitingScope*, personPage waitingOpen · e2e/card-waiting-answer.spec.ts · research:1bc0d87c src/core/waiting.ts personsOf (subject, pořadí, bez duplicit; mergedInto, retracted vynechán; bez nich pole chybí), src/core/live.ts BRIDGE_FEATURES waiting.persons · app:6112d1eb (den odeslání) -->
<!-- zdroj: app:7d7c0783 src/ui/research-overview-ui.ts overviewWaitingGroupHead, overviewWaitingBookHead (pás .research-overview__waiting-grouphead, akce skupiny v pásu, ul.is-grouped; bez skupin a Bez knihy bez linky), src/ui/waiting-order-ui.ts groupTitleMoreEl (strop GROUP_TITLE_LINES 3, telefon, panel a úzký sloupec 4; víc/méně stav title:<skupina>, stopPropagation), src/ui/research-ui.ts (panel: pás, víc, is-grouped), appendWaitingWebHost, strings.ts live.titleMore, titleLess, waitingWebHostAria · app:1176f465 overviewWaitingRow (text celý v řádku, detail ho neopakuje), overviewWaitingOnBox (waitsOnUser → bez bloku; appendLinkedText; waitingOnMoreEl 10 / na šířku 3 řádky; waitingToLabel Adresát), strings.ts live.waitingOnLabel, waitingToLabel · app:96b35bbd src/research-link.ts sanitizeWaiting MAX_WAITING_ON 1500, panel .live-waiting-on 2 řádky + title · CHANGELOG.cs.md 3.30.0 · dirigent:prace/1117-app-knihy-zahlavi, 1117-app-cekana-cely-text · app:docs/ZADANI_DEV_knihy-zahlavi.md §1–§3 -->

<!-- zdroj: app:v3.21.2 src/ui/research-ui.ts renderLivePanel (waiting) · strings.ts research.answerWhere, research.answerHere, research.answerMixed · app:7cf409bd src/ui/card-signals-ui.ts answerPersonWaiting (vyprávění → porovnání; 1 položka → waitingAnswerAction; jinak showPersonWaiting, why jen když žádná nejde), personSignalsMenuHtml (dotyk: menuWaiting → signal-waiting-list) · src/ui/research-ui.ts showPersonWaiting (telefon, sbalený/skrytý oddíl, otevřený přehled → přehled), waitingWhyEl · src/research-waiting.ts personWaiting, panelWaiting (focus první) · src/ui/waiting-task-ui.ts waitingAnswerAction · src/card-signals.ts ACTION_GLYPH waiting '!' · strings.ts card.menuAnswer, card.menuWaiting, card.tipClickAnswer, live.waitingNoAnswerHere · e2e/card-waiting-answer.spec.ts · hypotézy: app:src/ui/hypothesis-waiting-ui.ts (commit 8d7f1597), research:src/core/waiting.ts hypothesesApp · app:d46a72f6, 9e7f77e8, dbb1e946 -->

<a id="S4.4.1"></a>
### S4.4.1 Kilka oznaczeń na karcie osoby

Karta osoby ma w rogu portretu (zdjęcia lub inicjałów) najwyżej jedno oznaczenie badania każdego rodzaju: **!** (coś
czeka, [S4.4](#S4.4)), **≠** (sprzeczność źródeł, [R5](R5-conflicts.md)) i **?** (otwarte pytanie). Z jednym
oznaczeniem karta zachowuje się jak wcześniej. Dwa lub trzy oznaczenia stoją jedno za drugim jako jeden przycisk.

- **Granice:**
  - kolejność oznaczeń: czeka › sprzeczność › pytanie; z przodu, gdzie stoi pojedyncze oznaczenie, jest najpilniejsze,
    tylne są bez znaku. Pokazują się tylko rodzaje włączone w **Ustawienia → Karta osoby → Na karcie pokazuj**
    (**Czeka na załatwienie**, **Sprzeczności w źródłach**, **Otwarte pytania**);
  - podpowiedź po najechaniu ma wiersz na każde oznaczenie (co czeka z tekstem pierwszego zadania, sprzeczności
    i hipotezy, pytanie), a pod nimi „Kliknięcie: wybór, co otworzyć”. Czytnik ekranu słyszy, co czeka („Czeka 3,
    2 sprzeczności, 1 hipoteza, 1 pytanie”);
  - kliknięcie otwiera przy oznaczeniach małe okno z imieniem i latami osoby (czytnik ekranu: „{imię}: co czeka”)
    i wyborami: **Odpowiedz · N czeka** z tekstem pierwszego zadania (na urządzeniu dotykowym **Czeka na załatwienie
    · N ›**), **Porównaj** (nowa wersja opowieści), **Co wie badanie · … ›** (sprzeczności, hipotezy i pytanie jako
    jeden wybór), **Śledź badanie ›** (agent pracuje nad osobą). Wybory zostają w aplikacji, żaden nie ma oznaczenia
    badania ([S4.5.1](#S4.5.1));
  - tylko sprzeczność i pytanie dają jeden wybór: kliknięcie od razu otwiera **Co wie badanie** („Kliknięcie: co wie
    badanie”);
  - okno stoi pod oznaczeniami, przy prawej lub dolnej krawędzi okna odwrotnie, a gdzie nie mieści się nigdzie, na
    górze i przewija się. Zamyka je kliknięcie obok (nic więcej nie robi), drugie kliknięcie w oznaczenia, Esc, wybór,
    przesunięcie lub przybliżenie drzewa, zmiana rozmiaru okna i przerysowanie drzewa. Na telefonie (do 640 px) to
    panel wysuwany od dołu z wierszami 48 px, zamyka go stuknięcie obok lub przeciągnięcie w dół; na tablecie
    i telefonie w poziomie okno z wierszami 44 px;
  - klawiatura: Enter, spacja lub strzałka w dół na oznaczeniach otwiera okno na pierwszym wyborze, strzałki chodzą
    w kółko, Home i End, Enter wybiera, Esc wraca na oznaczenia, Tab idzie dalej;
  - karta bez portretu (**Szczegóły kart → Kompaktowe**) ma zamiast oznaczeń dwie kropki. Przy oddaleniu drzewa
    poniżej 0,55 każda karta, w każdych **Szczegółach kart**, ma zamiast oznaczeń jedną kropkę. Wydruk drzewa nie ma
    oznaczeń.
- **Obsługa:** aplikacja: kliknięcie w oznaczenia w rogu portretu; **Ustawienia → Karta osoby → Na karcie pokazuj**.
- **Obowiązuje od:** aplikacja 3.27.0
- **Od aplikacji 3.30.0:** agent przy osobie i oznaczenia są widoczne razem:
  - obracający się łuk wokół portretu osoby, nad którą pracuje agent, jest widoczny także obok jednego lub kilku
    oznaczeń; oznaczenia zostają w rogu. Karta bez portretu ma zamiast łuku pierścień wokół kropki oznaczenia;
  - czytnik ekranu słyszy jedno i drugie, co czeka, i „badanie tej osoby w toku”;
  - menu osoby z oznaczeniem oferuje także **Śledź badanie ›**;
  - znak ✓ po zakończonej pracy agenta pokazuje się tylko na karcie bez oznaczenia;
  - podgląd karty w **Ustawienia → Karta osoby** pokazuje łuk i oznaczenie razem.

<!-- zdroj: app:16461aca, 85c1f704, abf7620f src/card-signals.ts ACTION_ORDER (waiting, conflict, question), presentActions (zapnuté v Na kartě ukázat), stackChoices (waiting, story, knows, agent), ACTION_GLYPH · src/card-signal-marks.ts cardActionMarksHtml (stoh n2/n3, tečky), stackAriaLabel, stackTipHtml (tipClickChoose / tipClickKnows), stackMenuItemsHtml (menuAnswer / dotyk menuWaiting, story.compare, menuKnows, menuAgent; bez značky výzkumu), placeStackMenu · index.html .card-signal-stack, #tree-canvas.zoom-far (src/zoom.ts ZOOM_FAR = 0.55; index.html:13732-13741 jedna tečka u všech Detailů karet, e2e/card-signals.spec.ts:353), body.view-mode-print bez značek, compact dvě tečky · strings.ts card.stackLabel, stackWaiting, stackMenuLabel, tipClickChoose, cardDensity.cardWaiting, cardConflict, cardQuestion, compact · CHANGELOG.cs.md 3.27.0 „Více značek na kartě“ · dirigent:prace/1111-app-karta-vice-znacek · 3.30.0: app:16cba085 src/card-signals.ts showAgent i se značkou, doneSince jen bez značky · src/renderer.ts (oblouk vedle značky, kompaktní kroužek kolem tečky, aria-label obojí) · src/ui/card-fields-ui.ts náhled · src/ui/card-signals-ui.ts signal-agent (card.menuAgent) · strings.ts card.ariaAgent, card.menuAgent · CHANGELOG.cs.md 3.30.0 „Agent při práci i vedle odznaku“ · spec 109 -->

<a id="S4.4.2"></a>
### S4.4.2 Wyszukiwanie w Czeka na załatwienie

Sekcja **Czeka na załatwienie** w **Przeglądzie badania** ma pole **Szukaj osoby, miejsca, archiwum, zadania…**.
Aplikacja szuka sama w pozycjach, które już ma, i nic nie wysyła do badania. Filtruje od razu przy pisaniu, także bez
śledzenia, gdy badanie nie działa (pozycje, które badanie podało ostatnio, [S4.1.5](#S4.1.5)), i w oknie Przeglądu
([S4.1.6](#S4.1.6)).

- **Kiedy pole jest:** w rozwiniętej sekcji z 10 i więcej pozycjami, pod nagłówkiem sekcji i nad chipami rodzaju.
  Z wpisanym tekstem pole zostaje, nawet gdy pozycji ubędzie.
- **Co się znajdzie:** pozycje, które mają każde wpisane słowo (w dowolnej kolejności; słowa dzieli spacja, przecinek
  albo średnik) w tym, co pokazuje ich wiersz, szczegół albo nagłówek grupy:
  - tekst pozycji i na co czeka;
  - imiona i nazwiska oraz numery osób (`P47` i `P0047`);
  - numer zadania (`T0815`, `t815`) i hipotezy (`H22`); sama liczba (`815`) znajdzie zadanie z tym numerem,
    w przeciwnym razie hipotezę, w przeciwnym razie tekst (na przykład rok);
  - nazwa grupy (miejsce, archiwum, urząd), adres archiwum przy zezwoleniu i do kogo idzie list.
- **Zgodność tekstu:** bez względu na wielkość liter i znaki diakrytyczne; ß, ł, đ, ø, æ i œ znajdą się też jako ss,
  l, d, o, ae i oe (`grosshof` znajdzie „Großhof”). Słowo z 5 i więcej znakami znajdzie też słowa, które zaczynają
  się jak ono bez ostatniego znaku (`bialy` znajdzie „Białe”).
- **Granice:**
  - chipy rodzaju (**Decyzje**, **Obrazy**, **Listy**…; do aplikacji 3.38.0 **Archiwa i urzędy**) pokazują liczbę
    znalezionych; rodzaj bez zgodności jest przerywany i można go dalej wybrać. Szuka się w wybranych rodzajach;
  - nad listą „Znaleziono 12 z 40” (z pozycji wybranego rodzaju). Bez wyniku **Nic nie znaleziono.**, w wybranym
    rodzaju „W rodzaju Obrazy nic nie znaleziono.” z **Szukaj we wszystkich rodzajach**, oraz **Wyczyść
    wyszukiwanie**;
  - fazy (**Do załatwienia**, **Czeka na odpowiedź**) i grupy ze zgodnością się rozwijają, bez zgodności się nie
    pokazują. To, co zwinie się podczas wyszukiwania, obowiązuje tylko dla tego wyszukiwania; po wyczyszczeniu pola
    wraca ręczne rozwinięcie;
  - zgodność numeru osoby, zadania lub hipotezy ma przy wierszu bursztynową etykietę („P0108 Jan Horák”); zgodność
    tekstu nie jest wyróżniana;
  - hipotezy w grupie **Hipotezy do rozstrzygnięcia**: głowa wyboru **Wybierz znalezione z propozycją (n)** wybiera
    tylko znalezione. Wybrane poza wyszukiwaniem zostają wybrane, a stopka to mówi („Wybrano 5, w tym 2 poza
    wyszukiwaniem.”) z **Odznacz poza wyszukiwaniem**. **Przyjmij propozycje (n)** liczy wszystkie wybrane
    ([S3.5.2](S3-what-the-research-knows.md#S3.5.2));
  - zwinięta sekcja z wpisanym wyszukiwaniem ma w nagłówku zamiast podsumowania lupę i szukany tekst;
  - starsze badanie bez rodzajów i grup: szuka się w wierszach, jak idą po sobie;
  - × albo Escape czyści pole (Escape w pustym polu zamyka Przegląd), ↓ przechodzi do pierwszego wiersza, czytnik
    ekranu powie liczbę po krótkiej przerwie. Tekst obowiązuje do zamknięcia Przeglądu i nigdzie się nie zapisuje;
  - telefon: pole ma 44 px wysokości; po stuknięciu w pole sekcja przesuwa się pod nagłówek Przeglądu, a Przegląd
    kończy się nad klawiaturą, więc znalezione jest między polem a klawiaturą.
- **Obsługa:** aplikacja: **Przegląd badania → Czeka na załatwienie**, pole wyszukiwania.
- **Obowiązuje od:** aplikacja 3.28.0

<!-- zdroj: app:8cbada1c src/section-search-match.ts foldSearch2 (ß ł đ ø æ œ), tokenize (mezera, čárka, středník; p/t/h + číslo, samotné číslo), matchDoc (každé slovo; n: úkol, hypotéza, text), textMatches (≥ 5 znaků bez posledního na začátku slova), fieldVisible (≥ 10 nebo text) · src/ui/section-search.ts (×, Escape: nejdřív hledání, prázdné pole zavře Přehled; ↓; searchOpen se vymaže s textem; zavření Přehledu text zahodí) · app:9ebf7f2c src/section-search-filter.ts searchSection, chipCount, sectionPartOpen, toggleSectionPart, sheetOverKeyboard · src/ui/section-search-view.ts mountSectionSearch, paintSearchChip (čárkovaný), appendSearchOutcome (sectionSearchFound, queueSearchNone, sectionSearchNoneKind + sectionSearchAllKinds, queueSearchCancel), searchHitTag, searchSummaryEl (lupa a text), bindSheetSearch, keepSheetOverKeyboard · src/ui/research-overview-ui.ts appendOverviewWaiting (pole jen v rozbaleném oddílu, starší výzkum bez skupin), waitingSearchDoc (what, on, osoby, person, partner, task, hypo, group.name / otázky k místům, host, to), overviewWaitingRow (hit t, p) · app:cd0030b0 src/ui/hypothesis-waiting-ui.ts hypothesisAcceptHeadEl (bulkSelectFound), hypothesisAcceptFootEl (bulkSelectedHidden, bulkDeselectHidden), hwr-id hit h · strings.ts live.waitingSearchPlaceholder, waitingSearchAria, sectionSearchFound, sectionSearchNoneKind, sectionSearchAllKinds, bulkSelectFound, bulkSelectedHidden, bulkDeselectHidden, sectionSearchQuoted, waitingPhaseTodo, waitingPhaseSent, waitingChips · e2e/overview-waiting-search.spec.ts · CHANGELOG.cs.md 3.28.0 (e540e4b5) · spec 083 K1.1–K1.3 · prace/1113-app-hledani-v-prehledu (pole 44 px na telefonu) -->

<a id="S4.4.3"></a>
### S4.4.3 Kolejność w Czeka na załatwienie

Sekcję **Czeka na załatwienie** w **Przeglądzie badania** można posortować także według tego, od kiedy pozycja czeka.
Nowo dodana pozycja jest wtedy na górze i nie gubi się między miejscami i grupami.

- **Kolejność:**
  - **Zalecana** (domyślna): kolejność badania według faz, miejsc i linii jak dotąd;
  - **Najnowsze na górze** i **Najstarsze na górze**: według czasu, od kiedy pozycja czeka, tak jak go wysłało
    badanie. Sortuje się w każdej fazie (**Do załatwienia** i **Czeka na odpowiedź**). Ten sam czas zachowuje
    kolejność badania, pozycje bez czasu są w obu kierunkach na końcu.
- **Grupy** (przełącznik obok kolejności, tylko przy kolejności według czasu i przy badaniu z grupami według
  miejsc):
  - włączone: sortuje się wewnątrz grup, a każde miejsce stoi tam, gdzie jego najnowsza (albo najstarsza) pozycja;
    także **Pozostałe** i **Miejsca**, które przy kolejności **Zalecana** stoją na końcu. Nagłówek miejsca pokazuje
    czas swojej pierwszej pozycji;
  - wyłączone: każda faza jest jedną listą, a każdy wiersz ma etykietę swojego miejsca (cała nazwa w tekście po
    najechaniu).
- **Czas przy wierszu** (tylko przy kolejności według czasu): do godziny względnie („25 min temu”), dziś godzina
  („08:30”), „wczoraj”, w tym roku dzień („4.11”), wcześniej dzień i rok („6.10.2025”). Czas sam się odświeża.
- **Etykieta „nowe”** (przy każdej kolejności): pozycje do załatwienia, których na tym urządzeniu jeszcze nie było
  widać w rozwiniętej sekcji **Czeka na załatwienie** (ten sam zapis co **N nowych**, [S4.1.2](#S4.1.2)). Etykieta
  zostaje do zamknięcia Przeglądu; zwinięte miejsce powie „nowe: 2”. Drzewo, na które na tym urządzeniu jeszcze nikt
  nie patrzył, nie ma nic nowego.
- **Granice:**
  - wybór kolejności jest od dwóch pozycji w sekcji;
  - kolejność i przełącznik **Grupy** zapamiętują się na tym urządzeniu dla wszystkich drzew (za pierwszym razem
    **Zalecana**, **Grupy** włączone); inne okno tego samego urządzenia, także okno Przeglądu ([S4.1.6](#S4.1.6)),
    się dostosuje;
  - kolejność obowiązuje także z wyszukiwaniem ([S4.4.2](#S4.4.2)) i chipami rodzaju. Głowa i stopka wyboru hipotez
    przy wyłączonych grupach dotyczą hipotez całej fazy;
  - obowiązuje w Przeglądzie (jako panel boczny i nad drzewem), w oknie Przeglądu i na telefonie. Mały panel jest bez
    zmian (poza badaniem z księgami, [S4.4.4](#S4.4.4)).
- **Z badaniem, które zna księgi** (badanie 1.35.0): przełącznik **Grupy** jest wyborem **Archiwum** | **Księga** |
  **Bez grup**, a kolejność ma czwartą możliwość **Najwięcej zadań** ([S4.4.4](#S4.4.4)).
- **Od aplikacji 3.32.0 z badaniem 1.37.0:** kolejność **Najbardziej pomocne**: według tego, ile załatwienie
  pozycji da badaniu. Do każdej pozycji, za którą stoją zadania, badanie wysyła wynik i powód
  ([R6.4.1](R6-awaiting-action.md#R6.4.1)):
  - najwyższy wynik na górze; równy wynik zachowuje kolejność badania, pozycje bez wyniku (opowieści, sprzeczności,
    miejsca…) są na końcu;
  - grupy jak przy kolejności według czasu: każde miejsce stoi tam, gdzie jego pozycja, która najbardziej pomoże;
    wyłączone grupy dają jedną listę;
  - powód badania stoi cicho pod wierszem, tylko w tej kolejności („nowe pokolenie: rodzice osoby Jan Horák · linia
    prosta · odblokuje 3 zadania”); w Przeglądzie, w oknie Przeglądu, na telefonie i w małym panelu z księgami.
    Długie słowo bez spacji łamie się w wierszu;
  - wybór jest zapamiętywany jak inne kolejności. Starsze badanie wyniku nie wysyła i wyboru nie ma; zapamiętane
    **Najbardziej pomocne** pokazuje się tam jako **Zalecana**, a wybór pozostaje zapamiętany.
- **Obsługa:** aplikacja: **Przegląd badania → Czeka na załatwienie**, przycisk „⇅ Zalecana ▾” za chipami rodzaju
  (w oknie Przeglądu w przyklejonej głowie sekcji) z menu **Zalecana** · **Najnowsze na górze** · **Najstarsze na
  górze**, na telefonie panel wysuwany **Kolejność**; przełącznik **Grupy**.
- **Obowiązuje od:** aplikacja 3.30.0

<!-- zdroj: app:f3bb5631 src/research-waiting.ts WaitingOrder, WAITING_ORDERS, waitingSince (at), sortWaitingByTime (stejný čas v pořadí výzkumu, bez času na konci), phaseRows (recommended = groupWaiting; skupiny podle první položky, Ostatní a Místa také; bez skupin FLAT_GROUP), waitingPhases (todo i sent) · src/live-time.ts formatWaitingSince (do hodiny relativně, dnes čas, včera, den, den s rokem) · src/ui/waiting-order-ui.ts WAITING_ORDER_KEY strom-live-overview-waiting-order, WAITING_GROUPS_KEY, storedWaitingOrder, watchWaitingOrderStorage (storage event), noteWaitingNew (todoWaiting, waitingSeen; strom bez záznamu nic nového), waitingSideEl, waitingGroupTagEl, ORDER_ICON · src/ui/research-overview-ui.ts overviewWaitingOrderEl (total >= 2; přepínač role switch jen v časovém pořadí a se skupinami; list na telefonu isPhoneBar / sheet) · src/ui/overview-columns-ui.ts (lepkavá hlava v okně) · src/ui/hypothesis-waiting-ui.ts (hlava a pata za fázi) · src/ui/live-section-prefs.ts waitingSeen, noteWaitingSeen · strings.ts live.waitingOrder, waitingOrderRec, waitingOrderNew, waitingOrderOld, waitingGroups, waitingNewTag, waitingNewCount, waitingSinceYesterday, waitingOtherGroup, places.waiting.group · e2e/overview-waiting-order.spec.ts · CHANGELOG.cs.md 3.30.0 „Pořadí v Čeká na vyřízení“ · spec 083 K5.1–K5.4, rozhodnutí H1–H5 · dirigent:test/vysledek-1116-app-103-odkazy-083-razeni.md · 3.32.0: app:5979d5c4 src/research-waiting.ts (gain: nejvyšší skóre, stejné v pořadí výzkumu, bez gain na konci; skupiny jako časové pořadí), src/research-link.ts (waiting[].gain jen s waiting.gain), src/ui/waiting-order-ui.ts, src/ui/research-overview-ui.ts (důvod pod řádkem jen v pořadí gain), f4050b1c (zalomení dlouhého slova) · strings.ts live.waitingOrderGain · research:44d3f750 src/core/waitgain.ts · dirigent:spec/105 K4.1 -->

<a id="S4.4.4"></a>
### S4.4.4 Czeka na załatwienie według księgi

Z badaniem, które zna księgi ([R6.8](R6-awaiting-action.md#R6.8)), pozycje **Czeka na załatwienie** można pogrupować
według księgi, której potrzebują. Przy księdze widać, ile zadań na nią czeka, co z niej można pobrać i gdzie zapisać
skany.

- **Grupy** (wybór obok kolejności):
  - **Archiwum**: grupy jak dotąd (miejsca, archiwa, **Pozostałe**, [S4.4.3](#S4.4.3));
  - **Księga**: w każdej fazie najpierw grupy ksiąg, potem pozostałe pozycje w grupach archiwów pod śródtytułem
    **Bez księgi** (tylko gdy jakaś księga jest). Księga pozycji to księga, na którą pozycja czeka, w przeciwnym razie
    jedyna księga, w której zadanie pracuje;
  - **Bez grup**: jedna lista (tylko przy kolejności według czasu, jak wyłączone **Grupy**).

  W kolejności **Zalecana** jest wybór **Archiwum** | **Księga**; grupy ksiąg stoją według swojej pierwszej pozycji,
  w kolejności według czasu według czasu pierwszej pozycji.
- **Kolejność Najwięcej zadań:** grupy są zawsze księgami (wybór grup znika).
  - na górze księgi do pobrania (brakuje im skanów albo liczba skanów nie jest znana), pod nimi księgi całe na
    dysku. W każdej części księgi idą od tej, której potrzebuje najwięcej zadań, przy równości więcej czekających,
    potem numer księgi. Tak samo jest posortowane **Szybciej dzięki pobraniu** ([S4.4.5](#S4.4.5));
  - gdy faza ma obie części, nad nimi stoją śródtytuły „Do pobrania · 2 księgi” i „Całe na dysku · 1 księga” (liczby
    w fazie). Przy jednej części śródtytułu nie ma;
  - pod kolejnością stoi zdanie „Na górze księgi, którym brakuje skanów: ich pobranie załatwia najwięcej zadań naraz.
    Księgi całe na dysku są niżej.” W menu kolejności **Najwięcej zadań** ma drugi wiersz „księgi do pobrania na
    górze”;
  - wewnątrz księgi pozycje są w kolejności **Zalecana**. Pozycje bez księgi są na końcu w grupach archiwów.
- **Pasek księgi** (jak pasek każdej grupy, [S4.4](#S4.4)):
  - tytuł księgi (z latami) cały, zawinięty, najwyżej na 3 wiersze (4 na telefonie) i **więcej**. Po prawej
    etykieta **Księga**, **nowe: N** przy zwiniętej księdze i liczba pozycji. Po najechaniu tytuł, archiwum i ile
    zadań potrzebuje księgi (w tym odłożone);
  - drugi wiersz: archiwum, całe;
  - trzeci wiersz: „12 zadań” (ile zadań potrzebuje księgi) · „3 czekają” · „+M w kolejce” (zadania księgi, które
    nie czekają) · „2 odłożone” · skany („240 skanów · na dysku 12 · brak 228”, księga cała na dysku „240 skanów ·
    cała na dysku”) · „N plików do przejęcia” (pliki, które leżą w folderze księgi i jeszcze nie zostały przejęte)
    · „strona archiwum wymaga logowania”. „W kolejce” i „odłożone” tylko powyżej zera. W kolejności **Najwięcej
    zadań** pogrubione są liczba zadań i „brak N”;
  - działania pod danymi: co można pobrać według warunków archiwum ([R6.8.1](R6-awaiting-action.md#R6.8.1)) – „Do
    pobrania cała księga · N skanów”, „Do pobrania skany 31–36 · 6 skanów” albo „Do pobrania wybrane skany …”;
    **Strona archiwum ↗**; **Otwórz folder księgi** (folder księgi w folderze współdzielonym, badanie otwiera go bez
    terminala i w razie potrzeby tworzy, [R6.8.2](R6-awaiting-action.md#R6.8.2)); **Czat** (nie na telefonie).
    Kliknięcie w działanie nie zwija księgi;
  - księga, której badanie nie wysłało w przeglądzie ksiąg: tylko tytuł (albo numer księgi), etykieta i liczba.
- **Wyszukiwanie** ([S4.4.2](#S4.4.2)) znajduje pozycje także według tytułu i archiwum ich księgi.
- **Mały panel:** przycisk kolejności i „Grupy: Księga ▾” z menu; pasek księgi tylko z tytułem (najwyżej 4 wiersze
  i **więcej**) i „N czeka”, pozycje na linii, śródtytuł **Bez księgi**; działania ksiąg są tylko w **Przeglądzie
  badania**. Liczby pozycji są takie same jak dotąd.
- **Granice:**
  - wybór **Księga** i kolejność **Najwięcej zadań** są tylko z badaniem, które wysyła księgi, i nie w Archiwum Strom
    ani w badaniu, które czeka na agenta. W przeciwnym razie wszystko wygląda jak wcześniej, a zapisany wybór
    **Księga** lub **Najwięcej zadań** pokazuje się jako **Archiwum** i **Zalecana**, bez nadpisania;
  - wybór grup zapamiętuje się na tym urządzeniu razem z kolejnością ([S4.4.3](#S4.4.3)).
- **Obsługa:** aplikacja: **Przegląd badania → Czeka na załatwienie**, obok przycisku kolejności przełącznik **Grupy**
  (**Archiwum** | **Księga** | **Bez grup**); na telefonie (także w poziomie) i w małym panelu przycisk
  „Grupy: Księga ▾” z menu (na telefonie panel wysuwany). Kolejność „⇅ … ▾” › **Najwięcej zadań**.
- **Księgę pozycji** określa badanie: czekające zadanie należy do księgi, którą trzeba przeszukać
  ([R6.8.4](R6-awaiting-action.md#R6.8.4)).
- **Obowiązuje od:** badanie 1.35.0, aplikacja 3.30.0

<!-- zdroj: app:7d7c0783 src/research-books.ts bookMetaParts (tasks · waiting · inQueue >0 · parked >0 · obrázky · pending · login), bookHeadImagesPieces (missing 0 → wholeOnDisk), research-overview-ui.ts overviewWaitingBookHead (archiv na vlastním řádku, akce v pásu, books.folderBook), research-ui.ts appendPanelWaitingBooks (název 4 řádky + víc, is-grouped) · app:1176f465 src/research-books.ts sortBooksMost (bookWholeOnDisk napřed false, pak tasks ↓, waiting ↓, číslo), research-waiting.ts phaseRows (part download / disk jen při obou částech, počty ve fázi), research-overview-ui.ts :1200 order-note books.mostNote, :1236 books.toDownload / onDiskAll, is-key (tasks, missing), table-headmenu.ts sub books.orderMostSub · strings.ts live.books.tasks, parked, wholeOnDisk, folderBook, toDownload, onDiskAll, mostNote, orderMostSub · research:8d19d4f6 src/core/books.ts bookOfTask (waitTarget) · ZADANI_DEV_knihy-zahlavi.md §1, §2, §4 -->
<!-- zdroj: app:224a1358, 7c39e663 src/ui/waiting-order-ui.ts shownWaitingGroups (most → book; book bez knih → archive; none v doporučeném → archive), waitingGroupModesFor, storedWaitingGroupMode (klíč přepínače Skupiny) · src/research-waiting.ts phaseRows (by book, afterBooks, most: sortBooksMost, uvnitř doporučené) · src/research-books.ts booksOn, bookOfItem, bookMetaParts, bookImagesText, bookOfferText (whole/range/selected), bookHeadTitle, bookWebUrl, sortBooksMost · src/ui/research-overview-ui.ts overviewWaitingBookHead (štítek Kniha, nové, počet, meta, is-key u most), overviewWaitingBookActions (nabídka, Web archivu, Otevřít složku book?do=folder, Chat), waitingGroupsChoiceEl (segment, compact/sheet) · src/ui/research-ui.ts appendPanelWaitingBooks (malý panel: název, N čeká, Bez knihy, akce jen v přehledu) · research:b1749433 src/core/live.ts /status books (feature books; ne archiv ani čekání na agenta), bookOfTask · strings.ts live.books · dirigent:spec/105-co-nejvic-pomuze U5, K5.1 · app:docs/ZADANI_DEV_knihy-ukolu.md §1–§2 -->

<a id="S4.4.5"></a>
### S4.4.5 Szybciej dzięki pobraniu

Księgi, których potrzebuje dość zadań i na które nic nie czeka, aplikacja proponuje do pobrania osobno. Skany
zapisane w folderze księgi agent czyta z dysku, szybciej i taniej. Nic na nie nie czeka, dlatego nie liczą się do
pozycji.

- **Co tam jest:** księgi, które badanie proponuje ([R6.8](R6-awaiting-action.md#R6.8): co najmniej `books.minTasks`
  zadań, coś można pobrać) i na które nie czeka żadne zadanie. Księga, na którą coś czeka, jest na liście jako grupa
  ([S4.4.4](#S4.4.4)). Kolejność jak **Najwięcej zadań**.
- **Podsekcja** **Szybciej dzięki pobraniu · N ksiąg** stoi na dole pod **Czeka na odpowiedź**, za pierwszym razem
  zwinięta:
  - zdanie „Skany zapisane w folderze księgi agent czyta z dysku – szybciej i taniej. Nic na nie nie czeka.”
    i odnośnik **Ustawienia…** (otwiera **Badanie dla drzewa** na grupie **Księgi**, [S4.4.6](#S4.4.6));
  - wiersz księgi: tytuł; archiwum · „N zadań w kolejce” · skany · „N plików do przejęcia” · logowanie; co można
    pobrać · **Strona archiwum ↗** · **Otwórz folder**. Kliknięcie w tytuł rozwija szczegóły: **Zadania** (w tym
    odłożone), **Folder**, **Dostęp**;
  - księgi ponad listę tylko liczbą: „i N kolejnych ksiąg jest w badaniu” (cała lista w terminalu,
    `strom task books`).
  - **od aplikacji 3.35.0** wiersz księgi mówi, jak ją pobrać: „Pobieranie: cała księga naraz · ZIP · po
    zalogowaniu” albo „Pobieranie: skan po skanie” ([R6.8.1](R6-awaiting-action.md#R6.8.1)). Przy archiwum, które
    oferuje całą księgę, szczegóły mają wiersz **Cała księga**: „do pobrania” / „nie do pobrania”, z „(według
    warunków archiwum)”, gdy człowiek nic nie ustawił, i **Ustawienia…**, które otwierają grupę **Księgi**
    ([S4.4.6](#S4.4.6)).
- **Granice:**
  - tylko z chipem rodzaju **Wszystko** i **Obrazy**; z wyszukiwaniem tylko księgi, których tytuł lub archiwum się
    zgadza;
  - pusta podsekcja się nie pokazuje. Pokazuje się także wtedy, gdy nic nie czeka (pod pustą sekcją);
  - nie liczy się do liczby sekcji, podsumowania, „Czeka N” ani małego panelu.
- **Mały panel:** pod listą wiersz „Szybciej dzięki pobraniu · N ksiąg ⤢”, który otwiera **Przegląd badania**
  z rozwiniętą podsekcją.
- **Obsługa:** aplikacja: **Przegląd badania → Czeka na załatwienie → Szybciej dzięki pobraniu**. Terminal:
  `strom task books` ([R6.8](R6-awaiting-action.md#R6.8)).
- **Obowiązuje od:** badanie 1.35.0, aplikacja 3.30.0

<!-- zdroj: app:bc8fc5fd src/research-books.ts urgentBooks (offer && waiting === 0, sortBooksMost), urgentBooksShown (filtr all/images, hledání název a archiv) · src/ui/research-overview-ui.ts appendOverviewBooksOffer (sectionPartOpen urgent, výchozí zavřený; urgentText, Nastavení… → openBooksSettings; more), overviewUrgentBookRow (detail Úkoly, Složka, Přístup) · src/ui/research-ui.ts renderLivePanel panelUrgent (showOverviewBooksOffer) · strings.ts live.books.urgent* · research:b1749433 src/core/live.ts booksStatus (offer, more) · ZADANI_DEV_knihy-ukolu.md §3, §5 -->

<a id="S4.4.6"></a>
### S4.4.6 Badanie dla drzewa › Księgi

Ustawienia ksiąg badania ([R6.8.3](R6-awaiting-action.md#R6.8.3)) można zmienić także w aplikacji. Zapisują się
przez most do badania, więc obowiązują tak samo jak w terminalu.

- **Grupa Księgi** (za **Czytaniem dokumentów**, w stanie zwiniętym podsumowanie „od 5 zadań · bez pierwszeństwa”):
  - **Księga proponowana od tylu zadań**: liczba całkowita od 1 do 999. Zapisuje się po opuszczeniu pola albo
    Enterze. Inna wartość pokazuje „Liczba całkowita od 1 do 999.” i nic się nie wysyła; puste pole przywraca
    zapisaną wartość. Wartość domyślna ma „(domyślnie)”, odnośnik **Przywróć domyślne (5)** ją przywraca;
  - **Pierwszeństwo pobranej księgi** (przełącznik): po zadaniu księgi, która jest na dysku, kolejka bierze następne
    zadanie tej samej księgi, najwyżej 5 sesji z rzędu ([R2.2.4](R2-lines-and-queue.md#R2.2.4)).
- **Zapis:** od razu po zmianie „Zapisywanie w badaniu…”, potem „Badanie potwierdziło. Dotyczy też zmian
  w terminalu.” Zajęte badanie: „Badanie jest teraz zajęte, nic się nie zmieniło.” i **Spróbuj ponownie**. Bez mostu
  grupa jest wyciszona. Zmiana z terminala przerysowuje okno, ale nie pole, w które właśnie się pisze.
- **Cała księga do pobrania** (od aplikacji 3.35.0 z badaniem 1.40.0): przy każdym archiwum, którego warunki oferują
  całą księgę naraz ([R6.8.5](R6-awaiting-action.md#R6.8.5)), wybór **Tak** | **Nie** | **Według warunków
  archiwum**. Opis: „Według warunków archiwum całą księgę można pobrać naraz. Gdy konto w archiwum jeszcze tego nie
  umożliwia, ‚Nie’ przełącza instrukcje jego ksiąg na pobieranie skan po skanie. Dotyczy wszystkich ksiąg archiwum
  na tym komputerze.”
  - pod wyborem warunki archiwum („Archiwum oferuje całą księgę naraz (jeden plik ZIP, po zalogowaniu).”) oraz kiedy
    i gdzie wybór ustawiono („Ustawiono {data} w aplikacji.” albo „w terminalu”);
  - zapisuje się tylko wyborem człowieka (kliknięcie albo strzałki wewnątrz wyboru);
  - gdy oczekujące zadania archiwum podają odwrotny sposób pobierania: „2 oczekujące zadania archiwum podają odwrotny
    sposób pobierania.” i **Poprawić zadania archiwum (2)**. Otwiera podgląd **Co się zmieni · 2 zadania** z kolumnami
    **Teraz** i **Po poprawce** („cała księga naraz” albo „skan po skanie: …”), zadania, które zostają bez zmian,
    osobno (**Co zostaje**), i zdaniem „Pierwotny tekst zadania zostaje pod nowym wierszem; poprawkę można cofnąć.”
    **Poprawić (2)** zapisuje („Poprawiono: 2 zadania”); gdy zadania w międzyczasie się zmieniły, podgląd wczytuje się
    ponownie i to mówi. Potem **Cofnąć poprawkę (N)** („Poprawka została cofnięta.”; zadanie, które zmieniło się od
    poprawki, zostaje bez zmian);
  - Escape albo **Anuluj** zamyka podgląd bez zapisu; podczas „Zapisywanie w badaniu…” przyciski są niedostępne;
  - od badania 1.42.0 grupa po wyborze, poprawce i cofnięciu poprawki od razu pokazuje nowy stan (wybór, liczbę zadań
    z odwrotnym sposobem pobierania, **Cofnąć poprawkę**), nigdy stanu sprzed zapisu;
  - tylko na komputerze z badaniem: urządzenie nie ma ani przełącznika, ani poprawki. Odłożony plik księgi można od
    aplikacji 3.44.0 (badanie 1.49.0) załatwić także z urządzenia.
- **Granice:** tylko z badaniem, które wysyła księgi; nie w Archiwum Strom ani w badaniu, które czeka na agenta. Gdy
  badanie w międzyczasie przełączy się na Archiwum Strom, grupa znika. **Cała księga do pobrania** tylko z badaniem,
  które zna przełącznik; w przeciwnym razie nic nowego się nie pokazuje.
- **Obsługa:** aplikacja: **Badanie → Więcej → Badanie dla tego drzewa… → Księgi**, albo **Ustawienia…**
  w **Szybciej dzięki pobraniu** ([S4.4.5](#S4.4.5)). Terminal: [R6.8.3](R6-awaiting-action.md#R6.8.3),
  [R6.8.5](R6-awaiting-action.md#R6.8.5).
- **Obowiązuje od:** badanie 1.35.0, aplikacja 3.30.0; **Cała księga do pobrania** badanie 1.40.0, aplikacja 3.35.0

<!-- zdroj: research:90583779 src/core/livestatus.ts forget(wait) (po /books/whole a /books/fix čeká /status na nový stav), src/core/live.ts archive s fix a undoable · dirigent:spec/105 U7 -->
<!-- zdroj: app:d3347e3f, 9e638576 src/ui/research-tree-settings-ui.ts (Celá kniha ke stažení, náhled opravy, Escape/Zrušit, razítko, Vrátit opravu), src/ui/books-setting-view.ts (segment, šipky), src/research-link.ts POST books/whole, books/fix, src/history-bridge.ts (books/whole a books/fix jen počítač), src/ui/research-overview-ui.ts (Stažení: …, Celá kniha) · strings.ts researchTree.whole.* (title, desc, yes, no, byTerms, terms, own, fixHint, fix, undo, changes, toWhole, toImages, now, after, remains, note, confirm, fixed, undone, undoChanged, changed), live.books.get, detailWhole, wholeHave · CHANGELOG.cs.md 3.35.0 „Celá kniha archivu“ -->
<!-- zdroj: app:224a1358 src/ui/books-setting-view.ts (pole, (výchozí), Vrátit výchozí, přepínač) · src/ui/research-tree-settings-ui.ts showResearchTreeSettings group books, booksBody, překreslení mimo fokus · src/research-link.ts booksSettings, POST books (400 books.body, 409 directions.archive → skupina zmizí, 503 research.busy) · strings.ts researchTree.booksGroup, booksSum, minTasks*, sameBook*, resetDefault, booksOk, booksBusyErr, booksRetry · research:b1749433 src/core/live.ts POST /books · ZADANI_DEV_knihy-ukolu.md §4 -->

<a id="S4.4.7"></a>
### S4.4.7 Pozycja czekająca na skany

Otwarta pozycja, która czeka na skany, najpierw mówi, co dostarczyć i dokąd, a potem pokazuje kroki w kolejności,
w jakiej się je wykonuje. Wynikiem są pliki w folderze, a nie odpowiedź.

- **Których pozycji dotyczy:** zadanie czekające na skany (rodzaj **Obrazy**) i zadanie czekające na internet,
  któremu badanie dało folder księgi ([R6.8.4](R6-awaiting-action.md#R6.8.4)); tylko gdy skany można dodać przez
  most. Pozostałe pozycje są bez zmian.
- **Blok Dostarczyć** (na początku treści, przed **Czeka na**, [S4.4](#S4.4)): zdanie, które skany jako pliki i do
  którego folderu, na przykład „Skany 112–113 jako pliki (JPG lub PNG) do folderu księgi …” z tytułem księgi:
  - numery są te, których jeszcze brakuje; bez znanych numerów zdanie numerów nie ma („Skany jako pliki (JPG lub
    PNG) do folderu księgi …”);
  - folder księgi, gdy badanie ma go na liście ksiąg z folderem, a odnośnik do badania umie go otworzyć;
    w przeciwnym razie „… do folderu zadania”. Zdanie wymienia zawsze ten folder, który otwiera krok ②.
- **Kroki** (komputer i tablet), między nimi strzałki:
  1. **Strona archiwum ↗**: strona pozycji, w przeciwnym razie strona księgi albo jej archiwum;
  2. **Otwórz folder księgi** (badanie otwiera go bez terminala, [R6.8.2](R6-awaiting-action.md#R6.8.2)),
     w przeciwnym razie **Otwórz folder** zadania (otwiera badanie w terminalu, z oznaczeniem terminala);
  3. **Dodaj skany**: jedyne główne działanie, otwiera miejsce do przesłania skanów.

  Kroku, którego stąd nie da się wykonać, nie ma, a następny bierze jego numer. Strzałka nigdy nie przechodzi do
  innego wiersza niż krok, do którego prowadzi. Poniżej 380 px szerokości kroki są jeden pod drugim, bez strzałek.
  Przy dodawaniu skanów i pisaniu odpowiedzi kroki się chowają.
- **Pod blokiem:** stan skanów, miejsce do przeciągnięcia, osoba · kierunek i odnośnik **Skanów nie da się
  uzyskać…**. Otwiera on pole **Dlaczego skanów nie da się uzyskać** z podpowiedzią „Tu należy wpisać, dlaczego
  skanów nie da się dostarczyć lub czego brakuje w archiwum. Odczyt wpisu tu nie należy: badanie samo odczyta
  skany.” Wysłanie przywraca zadanie do kolejki jak każda odpowiedź ([R6.7](R6-awaiting-action.md#R6.7)). Pozostałe
  działania (**Omów z agentem** i inne, które badanie oferuje) są pod **⋯**.
- **Telefon:** tylko blok **Dostarczyć** ze zdaniem i „Skany zapisuje się na komputerze.”, bez kroków. **Skanów nie
  da się uzyskać…** otwiera panel wysuwany odpowiedzi z tym samym nagłówkiem i podpowiedzią.
- **Mały panel:** okno **Dodaj skany** zaczyna się tym samym blokiem z krokami jeden pod drugim; miejsce do
  przesłania pod nim jest ostatnim krokiem.
- **Obsługa:** aplikacja: **Przegląd badania → Czeka na załatwienie**, kliknięcie w pozycję ze skanami; w małym
  panelu **Dodaj skany**.
- **Obowiązuje od:** aplikacja 3.30.0
- **Od aplikacji 3.32.0 z badaniem 1.37.0:** przy zadaniu, które można zwrócić agentowi, pod blokiem stoją wiersz
  **Teraz** i **Spróbuj ponownie przez agenta**; jako główne działanie sprawia, że krok **Dodaj skany** jest
  obrysowany ([S4.4.14](#S4.4.14)).
- **Od aplikacji 3.33.0:** zadanie, które nie zna liczby skanów, ma przy stanie skanów zdanie „Zadanie nie zna
  liczby skanów. Gdy są wszystkie, „Wszystkie skany dodane” przywróci je do kolejki.” i obok **Skanów nie da się
  uzyskać…** przycisk **Wszystkie skany dodane**. Wysyła on badaniu stałą odpowiedź „Wszystkie skany są przesłane.”,
  z **Uwaga (opcjonalnie)**, a zadanie wraca do kolejki jak po każdej odpowiedzi
  ([R6.7](R6-awaiting-action.md#R6.7)); na telefonie otwiera się we własnym arkuszu. Przycisk jest tylko tam, gdzie
  most przyjmuje odpowiedzi; inaczej zdanie brzmi tylko „Zadanie nie zna liczby skanów.” Zadanie, które zna swoją
  liczbę, wraca jak dotąd samo, gdy tylko zapisane są wszystkie skany.

<!-- zdroj: 3.33.0: app:b274a925 src/ui/waiting-task-ui.ts, src/ui/waiting-answer-form.ts, src/research-waiting.ts · strings.ts waitingTask.unknownHint, unknownHintNoAnswer, allImages, allImagesText, allImagesNote · CHANGELOG.cs.md 3.33.0 Výzkum a materiály -->
<!-- zdroj: app:449e6962, 429839f0 src/ui/waiting-task-ui.ts waitingTakesImages (waitingActions images přes most), waitingAnswerTexts (answerImagesLabel, answerImagesHint), waitingDeliverEl (věta deliverSentence, phone → deliverPhone bez kroků, kroky deliverSteps web → folder → images, krok ② books.folderBook přes odkaz book jen s book.folder, jinak openFolder task?do=folder se značkou, ③ haveImages waiting-action--primary → openWaitingImages, deliver-pair šipka s krokem, is-column), panel dialog (column, upload: true, title haveImages) · src/research-waiting.ts waitingForImages (images, web s inbox), waitingDeliver (chybějící čísla jen u detail full; kniha jen ze seznamu se složkou), deliverSentence, deliverWebUrl (w.url, jinak bookWebUrl), deliverSteps · src/ui/research-overview-ui.ts appendWaitingTaskActions deliver (answer → link-button cannotGet, ostatní pod ⋯, na telefonu nic pod ⋯) · strings.ts live.waitingTask.deliverLabel, deliverBook, deliverTask, deliverBookAny, deliverTaskAny, deliverPhone, stepAria, cannotGet, answerImagesLabel, answerImagesHint · e2e/waiting-images.spec.ts, overview-waiting-books.spec.ts · ZADANI_DEV_knihy-zahlavi.md §5 · dirigent:prace/1117-app-knihy-zahlavi (D12, D13) -->

<a id="S4.4.8"></a>
### S4.4.8 Zadanie, które nie jest zapisane tak, jak trzeba

Badanie sprawdza przy czekających zadaniach, czy czekanie na skany jest zapisane tak, jak potrzebuje tego strom:
skany jednej księgi badania, jedna księga na zadanie ([R6.9](R6-awaiting-action.md#R6.9)). Gdy nie jest, zapisane
skany nie przywrócą zadania do kolejki. Aplikacja przy takiej pozycji pokazuje ustalenie i proponuje poprawkę
w jednym kroku. Pozycja czeka dalej, liczby się nie zmieniają.

- **Oznaczenie:** wiersz pozycji ma przed nazwą trójkąt ostrzegawczy z wykrzyknikiem (dymek i czytnik ekranu
  **Zadanie nie jest zapisane tak, jak trzeba**). W małym panelu jest tylko oznaczenie (**Zadanie nie jest zapisane
  tak, jak trzeba – otwiera się w przeglądzie**).
- **Blok w otwartej pozycji** (**Przegląd badania**, także w jego osobnym oknie): pod tekstem czekania i stanem
  skanów, nad działaniami pozycji, nagłówek **Zadanie nie jest zapisane tak, jak trzeba** i zdanie, co jest źle:

  | Ustalenie badania | Zdanie |
  |---|---|
  | skany tylko w tekście | **Skany zapisane tylko tekstem, bez księgi – zapisane skany nie wznowią zadania.** |
  | kilka ksiąg w jednym czekaniu | **Czeka na skany z kilku ksiąg**, z nieznaną księgą **; jednej z nich badanie nie zna.** |
  | księga, której badanie nie zna | **Badanie nie zna księgi – zadanie nie ma folderu na skany.** |
  | brakuje folderu | **Brakuje folderu na skany – poprawka go utworzy.** |

  Gdy badanie nie proponuje poprawki, a ma agenta, zdanie kończy się **Agent dodaje księgę do badania.** Ustalenie,
  którego aplikacja nie zna, ma tylko nagłówek.
- **Działania bloku:**
  - **Poprawić**, tylko gdy badanie proponuje poprawkę całą lub częściową: pokazuje podgląd poprawki
    ([S4.4.9](#S4.4.9));
  - **Omów z agentem** (oznaczenie AI i terminal, [S4.5.1](#S4.5.1)) otwiera rozmowę o zadaniu: agent dostaje
    ustalenie i proponuje poprawkę. Tylko przy badaniu z agentem, nie na telefonie. Przy pozycji z ustaleniem tego
    działania nie ma pod **⋯**;
  - **Pozostawić bez zmian** zapisuje od razu, bez podglądu, że czekanie jest właściwe tak, jak jest. Ustalenie znika,
    a powiadomienie **Ustalenie nie jest już proponowane** ma przez 8 s **Cofnij**. Badanie zaproponuje ustalenie
    ponownie, gdy czekanie zadania się zmieni.
- **Granice:**
  - badanie niedostępne (śledzenie się skończyło lub most nie odpowiada): **Poprawić** i **Pozostawić bez zmian** nie
    działają, a pod nimi stoi **Badanie jest niedostępne – poprawki nie można teraz zapisać.**;
  - ustalenie, które w międzyczasie zniknęło: powiadomienie **Ustalenie jest już nieaktualne – zadanie jest zapisane
    poprawnie.**;
  - kliknięcie tuż po przesunięciu wierszy (inne ustalenie zostało poprawione lub zniknęło) nic nie robi, żeby nie
    trafić w inną pozycję;
  - badanie bez tej kontroli: pozycje są jak dotąd, bez oznaczenia i bloku.
- **Obsługa:** aplikacja: **Przegląd badania → Czeka na załatwienie**, kliknięcie w pozycję z oznaczeniem. Terminal:
  `strom task audit` ([R6.9](R6-awaiting-action.md#R6.9)).
- **Obowiązuje od:** aplikacja 3.30.0, badanie 1.35.0

<!-- zdroj: app:929d7813, ed7f7a04, 287ebc72, 01a1e760 src/research-audit.ts TASKS_AUDIT_FEATURE tasks.audit, auditExplain (text; books + BooksUnknown; unknown; folder; agentAdds jen fix none s agentem; neznámý druh jen nadpis) · src/ui/waiting-task-ui.ts waitingAuditShown, waitingAuditMarkEl (trojúhelník, title), waitingAuditEl (auditFix jen fix ≠ none, discuss s researchLinkMark task chat jen s agentem a ne sheet, auditKeep), keepWaitingAudit (toast auditKept 8000 ms, Vrátit → unkeep), waitingAuditGone (auditGone), auditResearchUnavailable (ended, lostSince), shiftHeld · src/ui/research-overview-ui.ts:1899 značka v hlavičce, :2088 blok v detailu, :2192 a :2462 chat ne pod ⋯ · src/ui/research-ui.ts panel auditMarkPanel · strings.ts live.waitingAudit.* · CHANGELOG.cs.md 3.30.0 „Kontrola úkolu“ · ZADANI_DEV_kontrola-ukolu.md · dirigent:spec/109 K1.4–K1.6, prace/1117-app-109-kontrola (D1 složka, D2 neznámý kód) · app:cf12b70d auditKindBooks „z více knih“ -->

<a id="S4.4.9"></a>
### S4.4.9 Podgląd poprawki i Cofnij

**Poprawić** niczego od razu nie zapisuje. Najpierw pokazuje, co poprawka zmieni, a zapisuje dopiero drugim
**Poprawić** pod podglądem.

- **Podgląd** (w miejscu działań bloku; **Wczytywanie podglądu…**, dopóki badanie go nie przyśle):
  - **Co się zmieni**: **To zadanie** „będzie czekać na skany 112–113 z księgi …”, „będzie czekać na skany z księgi …;
    numery skanów nie są znane” lub „zostanie utworzony folder …”; **Nowe zadanie** dla każdej kolejnej księgi („dla
    skanów … z księgi …”, „dla księgi …”; przy księdze, której nie ma w badaniu, „księgi nie ma w badaniu, nowe
    zadanie dalej czeka jako tekst”);
  - **Co zostaje**: czego poprawka nie zrobi, na przykład „Księgi … brakuje w badaniu – agent ją uzupełni.” Przy
    pierwszej takiej księdze jest **Omów z agentem**;
  - pod podglądem „Poprawka zmienia tylko to, na co czeka zadanie, i można ją cofnąć.” i **Anuluj** · **Poprawić**.
    **Anuluj** lub Esc zamyka podgląd i zwraca fokus na **Poprawić** w bloku. Otwarty jest zawsze tylko jeden
    podgląd.
- **Po zapisaniu** (**Poprawianie…**): powiadomienie **Poprawiono** z **Cofnij** na 8 s. Gdy skany już leżą
  w folderze i zadanie ma je wszystkie, **Poprawiono – skany są już zapisane, zadanie jest kontynuowane.** **Cofnij**
  wycofuje poprawkę bez podglądu (**Cofnięto – zadanie czeka jak wcześniej.**). Gdy zadanie w międzyczasie się
  zmieniło, **Cofnięcie nie jest już możliwe – zadanie w międzyczasie się zmieniło.** Po zniknięciu powiadomienia
  poprawkę można cofnąć tylko w terminalu (`strom task audit T… --unfix`, [R6.9.1](R6-awaiting-action.md#R6.9.1)).
- **Granice:**
  - podgląd dotyczy zadania takiego, jakie było, gdy się pokazał. Gdy zadanie w międzyczasie się zmieniło:
    **Zadanie w międzyczasie się zmieniło.** **Podgląd nie odpowiada aktualnemu stanowi.** z **Wczytać ponownie**.
    Inne odmowy stoją pod podglądem: **Badanie właśnie zapisuje – ponowna próba będzie możliwa za chwilę.**,
    **Badanie jest zablokowane – poprawki nie można teraz zapisać.**, **Brak miejsca na dysku badania – poprawka nie
    została zapisana.**;
  - na telefonie (do 640 px) podgląd jest panelem wysuwanym od dołu z **Anuluj** · **Poprawić** na dole, bez **Omów
    z agentem**;
  - w osobnym oknie **Przeglądu badania** powiadomienie pokazuje okno główne.
- **Obsługa:** aplikacja: **Poprawić** w bloku **Zadanie nie jest zapisane tak, jak trzeba**; **Cofnij**
  w powiadomieniu.
- **Obowiązuje od:** aplikacja 3.30.0, badanie 1.35.0

<!-- zdroj: app:929d7813, ed7f7a04, 287ebc72, 01a1e760 src/ui/waiting-task-ui.ts openWaitingAuditFix (GET waiting/<T>/fix, auditLoading, jeden náhled), náhled (auditChanges, auditThisTask, auditNewTask, auditRemains, chat u první knihy, ne sheet; auditFixNote), confirmWaitingAuditFix (auditBusy, expect = stamp), writeWaitingAuditFix (toast auditFixed / auditFixedWoke 8000 ms, Vrátit = waitingWrite.undo), undoWaitingAuditFix (unfix, auditUndone, auditUndoFailed), cancelWaitingAuditFix (Esc, fokus na audit-fix), auditErrorText (409 auditErr409 + auditReload, 503, locked, disk), AUDIT_SHEET_ID (telefon) · src/research-audit.ts auditChangeLines (wait-images, wait-book, folder, split), auditLeftLines · src/research-link.ts postWaitingAudit (do fix/unfix/keep/unkeep, expect) · strings.ts live.waitingAudit.* · ZADANI_DEV_kontrola-ukolu.md §2 · dirigent:prace/1117-app-109-kontrola (D3 texty náhledu z op/images/title, D5 Vrátit jen v toastu) -->

<a id="S4.4.10"></a>
### S4.4.10 Badanie dla drzewa › Spisy ludności

Spisy ludności jako źródło badania ([R9.12](R9-archives.md#R9.12)) można włączać i wyłączać także w aplikacji. Zapis
idzie przez most od razu po kliknięciu, w obu kierunkach, i jest decyzją człowieka w aplikacji: okno systemu się nie
pokazuje.

- **Grupa Źródła** z przełącznikiem **Spisy ludności** i zdaniem „Badanie może używać spisów ludności jako źródła:
  gospodarstwo domowe w jednym roku pokazuje, kto mieszkał razem i skąd kto pochodził. Większość archiwów spisy tylko
  wyświetla, dlatego arkusze dostarcza się zwykle ręcznie jako zrzuty ekranu.”
- **Granice:**
  - tylko przy badaniu, które oferuje spisy ludności; przy starszym badaniu grupy nie ma. Nie w Archiwum Strom ani
    w badaniu, które czeka na agenta; gdy badanie w międzyczasie przełączy się na Archiwum Strom, grupa znika;
  - po kliknięciu nowy stan pokazuje się od razu, przerywany i zablokowany, dopóki badanie nie potwierdzi zapisu;
  - wyłączone z odłożonymi zadaniami ([R9.12.4](R9-archives.md#R9.12.4)): pod wierszem „Odłożone: 3 zadania spisu.
    Wrócą po włączeniu.”;
  - bez mostu przełącznik jest nieaktywny: „Badanie nie działa. Zmienić to będzie można, gdy zacznie działać.”;
  - odmowa podaje powód pod wierszem, a przełącznik zostaje, jak był (np. „Badanie jest teraz zajęte. Za chwilę będzie
    można spróbować ponownie.”, zablokowane badanie, pełny dysk).
- **Obsługa:** aplikacja: **Badanie → Więcej → Badanie dla tego drzewa… → Źródła → Spisy ludności**. Terminal:
  [R9.12](R9-archives.md#R9.12).
- **Obowiązuje od:** badanie 1.36.0, aplikacja 3.31.0

<!-- zdroj: app:6edc7dc7 src/research-link.ts CENSUS_FEATURE census, LiveCensus {on, held}, sanitizeCensus · src/history-bridge.ts postBridgeCensus, censusReply (held, invalid, archive 409 census.archive, busy, locked, full) · app:80d6358c src/ui/research-tree-settings-ui.ts renderResearchCensusRow (jen s funkcí census, ne archiv ani výzkum bez agenta, gone po 409; pend přerušovaně a zamčeno; censusHeld jen vypnuto a held > 0; bez mostu storiesBridgeDown), setResearchCensus · strings.ts history.censusSection, censusTitle, censusDesc, censusHeld, storiesBridgeDown, errBusy · e2e/research-census.spec.ts · research:c7b117cd src/core/live.ts POST /census (config set census --for-tree v prostředí aplikace, bez okna) · CHANGELOG.cs.md 3.31.0 „Sčítání lidu z výzkumu“ · dirigent:spec/106 K1.1, K1.4 -->

<a id="S4.4.11"></a>
### S4.4.11 Badanie dla drzewa › Materiały: pliki agent przejrzy sam

To, czy pliki wysłane do badania agent przejrzy sam ([R11.6](R11-material-from-the-user.md#R11.6)), można włączać
i wyłączać także w aplikacji. Zapis idzie przez most od razu po kliknięciu, w obu kierunkach, i jest decyzją
człowieka w aplikacji.

- **Grupa Materiały** z przełącznikiem **Pliki wysłane do badania agent przejrzy sam** i zdaniem „Pliki wysłane do
  badania (partie, pojedyncze pliki, skany źródeł) dostają zadania dla agenta: przypisuje je do osób, nazywa je
  i zakłada źródła. Zużywa subskrypcję lub kredyt. Wyłączone: pliki czekają w Materiałach i są sortowane tylko na
  żądanie.” Domyślnie jest wyłączony.
- **Granice:**
  - tylko przy badaniu, które oferuje to ustawienie; przy starszym badaniu grupy nie ma i obowiązują dotychczasowe
    teksty. Nie w Archiwum Strom ani w badaniu, które czeka na agenta; gdy badanie w międzyczasie przełączy się na
    Archiwum Strom, grupa znika;
  - po kliknięciu nowy stan pokazuje się od razu, przerywany i zablokowany, dopóki badanie nie potwierdzi zapisu;
  - bez mostu przełącznik jest nieaktywny: „Badanie nie działa. Zmienić to będzie można, gdy zacznie działać.”;
  - odmowa podaje powód pod wierszem, a przełącznik zostaje taki, jak ma go badanie (zajęte lub zablokowane badanie,
    zapis trzyma ktoś inny, pełny dysk);
  - przełącznik dotyczy tego drzewa; to samo ustawienie dotyczy także zdjęć z telefonu ([S5.4](S5-phone.md#S5.4)).
- **Aplikacja nowsza niż 3.41.0 (badanie nowsze niż 1.46.0):** zamiast grupy **Materiały** jest **Przetwarzanie
  materiałów agentem**. Dotychczasowe ustawienie zostaje, jak było; ze starszym badaniem wiersze są jak dotąd.
  - **Kiedy:** **Tylko po kliknięciu** (pliki poczekają w Materiałach) albo **Samo po przesłaniu** (zużywa subskrypcję
    lub kredyt bez dodatkowego pytania; tytuły i powiązania zapisują się od razu, ramki czekają jako propozycja). To
    dotychczasowa opcja, że pliki przejrzy agent sam.
  - **Co:** tytuł, data i przypisanie zawsze; **Osoby i domy na zdjęciach** można włączyć (`regions.auto`). Według
    tego wypełnia się z góry okno **Przetwórz agentem…** ([A3.5.8](A3-evidence-in-the-app.md#A3.5.8)).
  - **Przy ręcznym uruchomieniu:** **Podać koszt przed ręcznym uruchomieniem** ([S4.4.13](#S4.4.13)).
- **Obsługa:** aplikacja: **Badanie → Więcej → Badanie dla tego drzewa… → Materiały → Pliki wysłane do badania agent
  przejrzy sam**. Terminal: [R11.6](R11-material-from-the-user.md#R11.6).
- **Obowiązuje od:** badanie 1.36.0, aplikacja 3.31.0

<!-- zdroj: app:74d06317 src/ui/research-tree-settings-ui.ts renderResearchIntakeRow (features intake.auto, /status.intake, researchAgentlessFor, storiesBridgeDown, pend), setResearchIntake (POST /intake, archive → gone, busy, held, locked, full) · src/research-link.ts postBridgeIntake · strings.ts history.intakeSection, intakeTitle, intakeDesc · research:src/core/live.ts POST /intake (intake.body, intake.archive), /status intake · dirigent:spec/130 K2.1 · app:69260176, 320d40c7 -->

<a id="S4.4.12"></a>
### S4.4.12 Badanie dla drzewa › Najwyżej agentów naraz

W oknie **Badanie dla tego drzewa…** pod wyborem agenta jest wiersz **Najwyżej agentów naraz**: ile przebiegów może
naraz pracować nad drzewem, przebieg całej kolejki i przebiegi linii razem
([R7.10.1](R7-when-the-agent-works.md#R7.10.1)).

- **Granice:**
  - pole z **−** i **+**, od 1 do pułapu, który podaje badanie (10); pod nim „Domyślnie 3. Liczy się też praca nad
    całą kolejką.”;
  - zmniejszenie aplikacja zapisuje od razu przez most. Zmniejszenie poniżej liczby trwających przebiegów żadnego nie
    zatrzyma; nowe się nie uruchomią;
  - zwiększenie z aplikacji nie jest możliwe: wartość wraca, a wiersz mówi „Zwiększyć można tylko w terminalu
    badania.” z poleceniem `strom config set run.parallel 4` do skopiowania;
  - przy pełnej liczbie są niedostępne **Uruchom agenta na tej linii** ([S4.3.3](#S4.3.3)) i **Praca nad kolejką…**
    ([S4.2.3](#S4.2.3)), a odnośnik **Ustawienia ›** otwiera to okno przy tym wierszu. Trwające przebiegi się nie
    zmieniają;
  - wiersza nie ma przy starszym badaniu (obowiązuje 3), w Archiwum Strom i przy badaniu czekającym na agenta.
- **Obsługa:** aplikacja: **Badanie → Więcej → Badanie dla tego drzewa… → Najwyżej agentów naraz**. Terminal:
  `strom config set run.parallel <n>`.
- **Obowiązuje od:** aplikacja 3.31.0 (badanie 1.36.0)
- **Aplikacja nowsza niż 3.41.0 (badanie nowsze niż 1.46.0):** zwiększenie oferuje przycisk **Zwiększ do N** ze zdaniem
  „Teraz obowiązuje N. Zwiększenie potwierdza terminal badania.” Otwiera terminal, w którym człowiek je potwierdza
  ([R7.10.1](R7-when-the-agent-works.md#R7.10.1)). Ani telefon, ani agent liczby nie zwiększy.

<!-- zdroj: app:78bdac63 strings.ts runsMaxRaiseTo, runsMaxNow · research:94e3711c run.limitLink -->
<!-- zdroj: app:4de0835a src/ui/research-tree-settings-ui.ts renderResearchRunsRow (pod dl.research-tree-agent; bez run.limit, v archivu a bez agenta se nekreslí; RUN_LIMIT_MIN 1, cap z výzkumu), setResearchRunsMax (POST settings/runs, 403 runs.raise → runsMaxRaise + příkaz) · src/research-runs.ts atRunLimit · strings.ts research.runsMax, runsMaxHint, runsMaxRaise, live.runsLimitReached, runsSettingsLink · research:src/core/live.ts runsLimitWrite, src/core/liveruns.ts runLimits (cap 10) · app:docs/ZADANI_DEV_beh-po-liniich.md §5 · dirigent:spec/126 K2.3 -->

<a id="S4.4.13"></a>
### S4.4.13 Badanie dla drzewa › Materiały: porządkowanie agentem bez pytania

W grupie **Materiały** okna **Badanie dla tego drzewa…** jest przełącznik **Porządkowanie agentem bez pytania**
([R11.5.3](R11-material-from-the-user.md#R11.5.3)). Wyłączyć go można w aplikacji od razu, włączyć w aplikacji po
potwierdzeniu albo w terminalu badania.

- **Przełącznik:** „Uporządkuj agentem… nie podaje kosztu przed każdym porządkowaniem; nadal startuje tylko po
  kliknięciu. Każde porządkowanie zużywa subskrypcję lub kredyt. Dotyczy tego drzewa.” Domyślnie jest wyłączony;
  pokazuje to, co mówi badanie.
- **Granice:**
  - wyłączenie aplikacja zapisuje przez most od razu, bez pytania;
  - włączenie najpierw pyta: **Porządkować agentem bez pytania?** „Porządkowanie nie prosi wtedy za każdym razem
    o potwierdzenie kosztu i zużywa subskrypcję lub kredyt agenta AI bez dodatkowego pytania. Dotyczy tego drzewa.”
    z **Włącz**. **Anuluj** nic nie zapisuje i przełącznik zostaje wyłączony. Po **Włącz** badanie zapisuje
    `sort.confirm no` dla tego badania, a do dziennika mostu jedną linię, że pytanie wyłączyła aplikacja Strom na tym
    komputerze;
  - włączyć z aplikacji można tylko w aplikacji na komputerze z badaniem i przy badaniu, które to oferuje. Inaczej
    badanie włączenie odrzuca: przełącznik zostaje wyłączony, a pod nim stoi „Nie włączono. Polecenie dla terminalu
    badania:” z poleceniem `strom config set sort.confirm no --for-tree` do skopiowania. Zdanie znika, gdy tylko
    badanie powie, że jest włączone. Badanie, które włączenia z aplikacji nie oferuje, ma w opisie przełącznika także
    zdanie „Włączyć można tylko w terminalu badania.”, a aplikacja wtedy wcześniej nie pyta;
  - włączony: okno **Uporządkuj agentem…** nie podaje kosztu; porządkowanie nadal startuje tylko jego przyciskiem,
    a etykieta AI i liczba plików zostają ([A3.5.8](A3-evidence-in-the-app.md#A3.5.8));
  - tylko z badaniem, które oferuje to ustawienie; nie w Archiwum Strom ani przy badaniu, które czeka na agenta. Bez
    mostu przełącznik jest nieaktywny jak przy **Pliki wysłane do badania agent przejrzy sam** ([S4.4.11](#S4.4.11)).
- **Aplikacja nowsza niż 3.41.0 (badanie nowsze niż 1.46.0):** przełącznik nazywa się **Podać koszt przed ręcznym
  uruchomieniem** i jest odwrócony: włączony znaczy to samo, co dotąd wyłączone **Porządkowanie agentem bez pytania**.
  Wyłączenie pyta **Uruchamiać bez podawania kosztu?** z **Nie podawać** i jest możliwe tylko na komputerze z
  badaniem; włączyć można skądkolwiek.
- **Obsługa:** aplikacja: **Badanie → Więcej → Badanie dla tego drzewa… → Materiały → Porządkowanie agentem bez
  pytania**. Terminal: `strom config set sort.confirm no|ask --for-tree`.
- **Obowiązuje od:** aplikacja 3.32.0 (badanie 1.37.0)

<!-- zdroj: app:7674ee44 src/ui/research-tree-settings-ui.ts sortConfirm, showSort (SORT_CONFIRM_FEATURE, /status.sort, ne bez agenta), setResearchSortConfirm (POST /settings/sort ask hned; 403 sort.raise → příkaz, přepínač vypnutý, dokud status neřekne no; bez mostu storiesBridgeDown) · src/research-link.ts postBridgeSortConfirm · src/ui/material-sort-ui.ts (no: bez ceny, jen tlačítkem, štítek AI a počet) · strings.ts history.sortConfirmTitle, sortConfirmDesc, sortConfirmRaise · research:5520e0ac src/core/live.ts POST /settings/sort (403 sort.raise {command}, 409 sort.archive), /status sort · dirigent:spec/102 U8 · zapnutí z aplikace: app:e02c706d switchResearchConfirm (s SORT_CONFIRM_APP_FEATURE showConfirm sortConfirmAskText/Title, confirmSwitchOn; Zrušit nic), raiseNote (403 sort.raise → sortConfirmRaise + příkaz), bez sort.confirm.app sortConfirmTerminalOnly a bez dialogu · strings.ts history.sortConfirmAskTitle, sortConfirmAskText, confirmSwitchOn · research:ce89202a src/core/live.ts sortConfirmWrite (lowersFrom: jen fetch prohlížeče na tomto počítači, jinak 403 sort.raise {command}), noteLive ui.live.unasked.sort · BRIDGE_FEATURES sort.confirm.app · dirigent:spec/123 P2 K2.1–K2.6 · app:69260176, 320d40c7 -->

<a id="S4.4.14"></a>
### S4.4.14 Spróbuj ponownie przez agenta

Pozycja, którą badanie pozwala zwrócić agentowi ([R6.7.3](R6-awaiting-action.md#R6.7.3)), mówi, dlaczego czeka teraz,
i ma przycisk **Spróbuj ponownie przez agenta**. Grupa archiwum z kilkoma takimi pozycjami zwraca je naraz.

- **Wiersz Teraz** (otwarta pozycja, zamiast uwagi o przeglądarce): **Teraz:** i powód według badania:
  - „Przeglądarka agenta wstrzymała pobieranie z … Po zezwoleniu na automatyczne pobieranie w profilu przeglądarki
    agenta agent zapisze je sam.” (bez znanej strony „… ze strony archiwum …”);
  - „Zapisywanie skanów zatrzymało się; sesja agenta zakończyła się w połowie.”;
  - „Przeglądarka agenta jest teraz gotowa; agent sam zapisze skany.”;
  - „Strona jest w przeglądarce archiwum, z której nie da się zapisać skanów: agent tylko odczyta je z ekranu,
    żaden skan nie zostanie zapisany.”;
  - rozszerzenie niepodłączone: „Z rozszerzeniem Claude in Chrome agent zapisałby skany sam. Po podłączeniu
    rozszerzenia zadanie można zwrócić agentowi.” i na komputerze odnośnik do rozszerzenia; agent bez przeglądarki:
    „Z Claude Code i rozszerzeniem Claude in Chrome agent zapisałby skany sam.”;
  - pozycja już zwrócona, która znów czeka, kończy się „– ponowiono 18:40, znów wstrzymane” (albo „znów czeka”);
    czas dziś, „wczoraj 18:40”, w przeciwnym razie z dniem i miesiącem.
- **Przycisk pozycji:** **Spróbuj ponownie przez agenta** z liczbą skanów, których zadaniu brakuje („· 2 skany”), przy
  stronie tylko do odczytu z ekranu „· tylko odczyt”; bez znanej liczby bez liczby.
  - Jest głównym działaniem, gdy agent może kontynuować od razu (wstrzymane pobieranie, zatrzymane zapisywanie,
    gotowa przeglądarka, odczyt z ekranu); krok **Dodaj skany** bloku **Dostarczyć** ([S4.4.7](#S4.4.7)) jest wtedy
    tylko obrysowany. Przy niepodłączonym rozszerzeniu albo agencie bez przeglądarki jest obrysowany obok głównego
    działania.
  - Przy bloku **Dostarczyć** stoi pod wierszem **Teraz**, w przeciwnym razie wśród działań pozycji.
  - Kliknięcie zwraca zadanie od razu, bez potwierdzenia: pozycja znika, a powiadomienie mówi „Zwrócono agentowi –
    zajmie się nim jako następnym.” (badanie właśnie pracuje), w przeciwnym razie „Zwrócono agentowi – pierwsze
    w kolejce; agent zajmie się nim przy następnym uruchomieniu.”
  - Odmowa stoi w wierszu pozycji: „Zadanie czeka teraz na coś innego; nie zwrócono.”, „Zadania nie można już
    zwrócić.”, „Badanie teraz nie odpowiada; nic nie zwrócono.”
- **Limit:** pozycja zwrócona 3× w ciągu 24 godzin ma zamiast przycisku „Można zwrócić agentowi ponownie jutro 9:12
  – 3 próby w ciągu 24 godzin.”
- **Grupa archiwum:** w pasku archiwum ([S4.4](#S4.4)) z co najmniej dwiema pozycjami, które można zwrócić teraz,
  stoi **Spróbuj ponownie wszystkie przez agenta (N zadań, M skanów)**, także przy zwiniętej grupie:
  - liczby dotyczą całej grupy, nie tylko pozycji, które pokazuje wyszukiwanie. Gdy któraś pozycja nie podaje liczby
    skanów, stoi „co najmniej M skanów”; gdy wszystkie są tylko do odczytu z ekranu, „tylko odczyt”; bez znanych
    skanów tylko „(N zadań)”. Pozycje przy limicie są za przyciskiem: „· 1 dopiero jutro 9:12”;
  - kliknięcie otwiera na miejscu pytanie „Zwrócić agentowi 2 zadania (5 skanów)? Trafią od razu na początek
    kolejki.” z **Zwróć** i **Anuluj** (także Esc). **Zwróć** zwraca naraz wszystkie pozycje grupy, które można
    zwrócić, albo żadnej; powiadomienie „Zwrócono agentowi: 2 zadania, od razu w kolejce.”, przy odmowie „Nic nie
    zwrócono: …”, a przycisk zostaje;
  - gdy dwie lub więcej pozycji grupy czeka z tego samego powodu, wiersz **Teraz** stoi raz w pasku, a pozycje go nie
    mają.
  - W grupach według księgi i przy pytaniach o miejsca przycisku grupy nie ma.
- **Telefon:** tylko wiersz **Teraz** i zdanie „Zwrot agentowi jest możliwy w aplikacji na komputerze.” (przy limicie
  zdanie limitu), bez przycisków; każda pozycja ma własny wiersz **Teraz**.
- **Granice:** tylko w **Przeglądzie badania** i jego osobnym oknie ([S4.1.6](#S4.1.6)), nie w małym panelu; tylko
  z badaniem, które umie zwrot. Ze starszym badaniem pozycja nie ma ani wiersza **Teraz**, ani przycisku. Agent
  przycisku nie uruchamia: zwraca tylko człowiek ([R6.6](R6-awaiting-action.md#R6.6)).
- **Obsługa:** aplikacja: **Przegląd badania → Czeka na załatwienie**, otwarta pozycja, **Spróbuj ponownie przez
  agenta**; w pasku archiwum **Spróbuj ponownie wszystkie przez agenta** · terminal: **Co czeka** → **Zwrócić
  agentowi** ([R6.7.3](R6-awaiting-action.md#R6.7.3)).
- **Obowiązuje od:** aplikacja 3.32.0 (badanie 1.37.0)
- **Od aplikacji 3.34.0 z badaniem 1.39.0:** badanie oferuje zwrot także przy pozycjach **Internet**, sprawdzeniu
  strony i **Inne** przy archiwum, do którego może przeglądarka agenta ([R6.7.3](R6-awaiting-action.md#R6.7.3)).
  Taka pozycja ma działania pozycji strony: najpierw **Spróbuj ponownie przez agenta**, potem odpowiedź, strona
  i czat; wiersz **Teraz** stoi nad działaniami. Bez połączonego rozszerzenia **Spróbuj ponownie przez agenta** jest
  obrysowane, za odpowiedzią. Na sprawdzenie strony odpowiada się w terminalu. To samo dotyczyłoby pozycji **List**
  i **Rodzina**, badanie jednak nie oferuje im zwrotu. Na telefonie, ze starszym badaniem i przy pozycji bez zwrotu
  działania zostają jak dotąd; decyzje nie mają ich nigdy.

<!-- zdroj: app:c4efff9e src/research-waiting.ts RETRY_OTHER_KINDS (other, letter, family), waitingRetryOtherKind (ctx.retry, ne phone, writes.retry, w.retry), waitingActions ANSWER_ORDER [retry, answer, web, chat, folder] (check: answer v terminálu; no-extension: retry za answer) · src/__tests__/research-waiting-retry.test.ts „another kind with retry (K1.6)“ · e2e/waiting-retry.spec.ts · research:165dd211 src/core/retry.ts retryOf (web, check, other u archivu přes prohlížeč; ne letter, family) · CHANGELOG.md 3.34.0 „Retry with the agent“ · dirigent:spec/089 K1.6 -->
<!-- zdroj: app:c574752a, 3c6a554d, 75b71f5a src/research-waiting.ts waitingRetryReason (held/heldNoHost, stopped, ready, screen, no-extension waitNoExt + afterExt + extLink, agent-without-browser waitAgent, again → againHeld/againWaits), retryWhenText (dnes, včera, zítra, den a měsíc), waitingRetryCount, waitingRetryLimitText, waitingRetryMain (ne no-extension/agent-without-browser), waitingActions ctx.retry (jen přehled, ne telefon, w.retry.can), waitingGroupRetry (n, atLeast, readOnly, later), groupRetry*Text, waitingGroupRetryReason (≥ 2, stejné why+host) · src/ui/research-overview-ui.ts waitingRetryEl (Teď, limit, telefon R.phone, tlačítko primary/secondary), waitingRetryOffered (ne sheet, can, writes.retry), waitingGroupRetryOffer (ne sheet, ne kniha, ne místa, offer.n < 2 → nic, celá skupina s.waiting), waitingGroupRetryNow (ne telefon), browserNote jen bez w.retry · src/ui/waiting-task-ui.ts waitingDeliverEl retryMain (③ obrysová) · src/ui/research-waiting-write-ui.ts retryWaitingItem (doneRunning/doneIdle podle běhu, limit → can false, waitingRetryRefusedText) · src/ui/overview-window-ui.ts waiting-agent-retry, waiting-group-agent-retry · src/research-link.ts WAITING_RETRY_FEATURE · strings.ts live.waitingRetry, research.browser.waitNoExt, waitAgent · e2e/waiting-retry.spec.ts, waiting-retry-group.spec.ts · dirigent:prace/1124-app-089-zkusit-znovu (Výsledek, odchylky sub1–sub3), spec/089 K1.1–K3.1 -->

<a id="S4.4.15"></a>
### S4.4.15 Badanie dla drzewa › Uruchamianie agenta: start agenta bez potwierdzenia

W grupie **Uruchamianie agenta** okna **Badanie dla tego drzewa…** jest przełącznik **Start agenta bez
potwierdzenia**: ustawienie tego komputera `run.confirm` ([S4.5.5](#S4.5.5)) z aplikacji. Wyłączyć go można od
razu, włączyć po potwierdzeniu.

- **Przełącznik:** „Akcje aplikacji, które uruchamiają agenta, startują w terminalu badania bez potwierdzenia. Każde
  uruchomienie zużywa subskrypcję lub kredyt. Dotyczy wszystkich badań na tym komputerze.” Domyślnie jest wyłączony;
  pokazuje to, co mówi badanie.
- **Granice:**
  - dotyczy wszystkich badań na tym komputerze, nie tylko tego drzewa;
  - wyłączenie aplikacja zapisuje przez most od razu, bez pytania (`strom config unset run.confirm`);
  - włączenie najpierw pyta: **Uruchamiać agenta bez potwierdzenia?** „Akcje aplikacji, które uruchamiają agenta AI,
    startują wtedy w terminalu badania bez pytania i zużywają subskrypcję lub kredyt AI. Dotyczy wszystkich badań na
    tym komputerze.” z **Włącz**. **Anuluj** nic nie zapisuje i przełącznik zostaje wyłączony. Po **Włącz** badanie
    zapisuje `run.confirm no`, a do dziennika mostu jedną linię, że pytanie wyłączyła aplikacja Strom na tym
    komputerze;
  - włączyć można tylko w aplikacji na komputerze z badaniem. Inaczej badanie włączenie odrzuca: przełącznik zostaje
    wyłączony, a pod nim stoi „Nie włączono. Polecenie dla terminalu badania:” z poleceniem
    `strom config set run.confirm no` do skopiowania;
  - co potem uruchamia się bez pytania, a co nadal pyta, decyduje badanie ([S4.5.5](#S4.5.5)); pytanie z ceną
    w pieniądzach zostaje;
  - tylko z badaniem, które oferuje to ustawienie; nie w Archiwum Strom ani przy badaniu, które czeka na agenta. Bez
    mostu przełącznik jest nieaktywny jak przy **Pliki wysłane do badania agent przejrzy sam** ([S4.4.11](#S4.4.11)).
- **Obsługa:** aplikacja: **Badanie → Więcej → Badanie dla tego drzewa… → Uruchamianie agenta → Start agenta bez
  potwierdzenia**. Terminal: [S4.5.5](#S4.5.5).
- **Obowiązuje od:** aplikacja 3.32.0 (badanie 1.37.0)

<!-- zdroj: app:e02c706d src/ui/research-tree-settings-ui.ts runConfirm (RUN_CONFIRM_FEATURE, /status.work.confirm, ne bez agenta), renderResearchIntakeRow (fieldset runConfirmSection), switchResearchConfirm (vypnout hned; zapnout showConfirm runConfirmAskText/Title, confirmSwitchOn; Zrušit nic), setResearchRunConfirm (raise → raiseNote sortConfirmRaise + příkaz; archive → řádek pryč; bez mostu storiesBridgeDown) · src/history-bridge.ts postBridgeRunConfirm · strings.ts history.runConfirmSection, runConfirmTitle, runConfirmDesc, runConfirmAskTitle, runConfirmAskText, confirmSwitchOn, sortConfirmRaise · research:ce89202a src/core/live.ts POST /settings/run (ask: config unset run.confirm; no: jen fetch prohlížeče na tomto počítači, jinak 403 run.raise {command: strom config set run.confirm no}; 409 run.archive), noteLive ui.live.unasked.run · BRIDGE_FEATURES run.confirm · dirigent:spec/123 P2 K2.1–K2.6 -->

<a id="S4.4.16"></a>
### S4.4.16 Filtr w Czeka na załatwienie

Sekcję **Czeka na załatwienie** w **Przeglądzie badania** można zawęzić jak Kolejkę ([S4.2.4](#S4.2.4)): według
sekcji, miejsca i etapu. Filtruje sama aplikacja w pozycjach, które już ma.

- **Sekcje:** chipy **Decyzje**, **Obrazy**, **Listy**, **Rodzina**, **Internet**, **Inne** są przełącznikami; można
  wybrać kilka naraz (pozycja jednej z nich, „lub”). **Wszystko** wybór anuluje. Wybór sekcji jest zapamiętywany na
  tym urządzeniu jak dotąd.
- **Filtr ▾:** pod chipami stoi wiersz z kolejnością po lewej ([S4.4.3](#S4.4.3)) i **Filtr ▾**, który oferuje:
  - **Miejsce**: archiwum, urząd lub inne miejsce, pod którym pozycje stoją w grupach, z liczbami;
  - **Etap**: **Do załatwienia** i **Czeka na odpowiedź**.

  W obrębie grupy obowiązuje „lub”, między grupami i z sekcjami „i”. Grupy z jedną wartością się nie oferuje. Wybrane
  wartości stoją w wierszu z × i **Wyczyść filtr**. Na telefonie filtr to dolny arkusz **Filtr: Czeka na
  załatwienie** z **Pokaż 5 pozycji**.
- **Granice:**
  - gdy nic nie pasuje do filtra: „Nic oczekującego nie pasuje do filtra.” z **Wyczyść filtr**;
  - **Szybciej dzięki pobraniu** ([S4.4.5](#S4.4.5)) jest tylko bez wybranego miejsca i etapu;
  - rodzaj przy wierszu pozycji to słowo chipu (**Listy** także przy jednym liście), a kliknięcie dodaje jego sekcję
    do wyboru;
  - miejsce i etap przetrwają odświeżenie przeglądu i obowiązują też w osobnym oknie Przeglądu; kończą się
    zamknięciem Przeglądu albo końcem śledzenia i nigdzie się nie zapisują. Zawężenie do linii lub osoby
    ([S4.4](#S4.4)) i wyszukiwanie ([S4.4.2](#S4.4.2)) łączą się z filtrem.
- **Obsługa:** aplikacja: **Przegląd badania → Czeka na załatwienie**, chipy sekcji i **Filtr ▾**.
- **Obowiązuje od:** aplikacja 3.38.0

<!-- zdroj: app:5e62cf6f src/ui/waiting-filter-ui.ts (WAITING_FILTER_KEY strom-live-overview-waiting-filter, seznam oddílů; místo a fáze pro bridge.base, konec zavřením Přehledu nebo sledování, neukládají se), src/research-waiting.ts waitingSectionsOf, narrowWaiting, waitingPlaceTags (jen dvě a více hodnot), waitingPhase · strings.ts live.waitingChips (letter Dopisy), waitingKinds, waitingPlace, waitingPhase, waitingFilterDialog, waitingFilterEmpty, waitingFilterShow, queueFilter, queueFilterClear · dirigent:spec/180 K2.1–K2.3 -->

<a id="S4.4.17"></a>
### S4.4.17 Badanie dla drzewa › Agent, model i dokładność

W oknie **Badanie dla tego drzewa…** można wybrać domyślnego agenta, model i dokładność, z którymi badanie pracuje:
samodzielna praca, przebiegi linii, rozmowa i praca uruchomiona z aplikacji. Wybór zapisuje się od razu przez most,
bez terminala ([R12.11](R12-where-the-agent-works.md#R12.11)).

- **Wiersze:** pod wierszem **Agent** wybory **Model** i **Dokładność**:
  - **Agent** jest wyborem tylko przy dwóch i więcej agentach, których badanie zna na tym komputerze; inaczej zostaje
    tekstem. Agent, który tu nie działa, jest niedostępny z powodem („nie ma go na tym komputerze”, „tylko aplikacja,
    bez wiersza poleceń”, „teraz niedostępny”). Domyślny agent, który teraz nie działa, zostaje wybrany ze zdaniem
    „Domyślny Codex jest teraz niedostępny: … Uruchomienia z aplikacji zaproponują innego agenta.”;
  - **Model** i **Dokładność** oferuje badanie dla wybranego agenta; dokładności od najniższej („szybka”, „zwykła”,
    „wyższa”, „najwyższa”), ostatnia „według ustawień agenta”. Agent bez wyboru dokładności nie ma wiersza
    **Dokładność**. Inny agent przynosi swój model i dokładność;
  - przełącznik **Tylko dla tego drzewa** (włączony, gdy drzewo ma własną wartość) ze zdaniem „Dotyczy wszystkich
    drzew na tym komputerze i kolejnych uruchomień z aplikacji i z terminala. Trwające uruchomienia kończą się bez
    zmian.”, włączony „Dotyczy tylko tego drzewa; pozostałe zachowują swoje domyślne. Trwające uruchomienia kończą
    się bez zmian.”
- **Granice:**
  - każda zmiana zapisuje się od razu; podczas zapisu wybory są zablokowane, potem „Zapisano: …”. Odmowa przywraca
    pierwotną wartość z powodem pod nią; zajęte badanie oferuje **Spróbuj ponownie**. Bez mostu wybory są
    niedostępne;
  - zapisywać może tylko aplikacja na komputerze z badaniem. Na urządzeniu ([S5](S5-phone.md)) wiersze są tekstem ze
    zdaniem „Domyślnego agenta, model i dokładność można zmienić na komputerze …”;
  - wyższa dokładność szybciej zużywa subskrypcję; wybiera ją tylko człowiek
    ([R12.11](R12-where-the-agent-works.md#R12.11));
  - wybór dla jednego przebiegu jest w oknie uruchomienia i nie zmienia domyślnego ([S4.2.3](#S4.2.3));
  - ze starszym badaniem okno pokazuje agenta tekstem jak dotąd.
- **Obsługa:** aplikacja: **Badanie → Więcej → Badanie dla tego drzewa…**, wiersze **Agent**, **Model**,
  **Dokładność**, **Tylko dla tego drzewa**. Terminal: `strom agents use <agent> --model … --effort … [--for-tree]`
  ([R12.11](R12-where-the-agent-works.md#R12.11)).
- **Obowiązuje od:** aplikacja 3.38.0 (badanie 1.43.0)
- **Aplikacja nowsza niż 3.41.0 (badanie nowsze niż 1.46.0):** grupa **Drugi czytający skany** włącza drugi, niezależny
  odczyt skanów przez innego agenta lub model ([R8.3](R8-reading-scans.md#R8.3)):
  - **Wyłączone** (domyślnie), **Przy niepewności** (drugi raz tylko skany, których pierwszy odczyt jest niepewny lub
    nie pasuje do drzewa) i **Zawsze** (każdy skan, z którego zapisuje się dane; zużywa najwięcej). Do tego agent,
    model i dokładność, **Przy zadaniach weryfikacji zawsze** (tylko przy **Przy niepewności**) i **Tylko dla tego
    drzewa**;
  - zapisuje się od razu; pierwsze włączenie czeka na wybór agenta. Czytający, który teraz nie może czytać, zostaje
    wybrany z podanym powodem, a badanie na razie trwa bez dodatkowej kontroli;
  - włączyć lub zmienić go można tylko na komputerze z badaniem, nie na urządzeniu. W Archiwum Strom i przy badaniu bez
    agenta grupy nie ma;
  - kto czytał skan i czy odczyty są zgodne, stoi przy źródle pod transkrypcją („Czytał …, niezależnie … · Odczyty są
    zgodne.”). Do eksportów to nie trafia.
- **Aplikacja nowsza niż 3.42.0 (badanie nowsze niż 1.47.0):** pod drugim czytającym jest przełącznik **Więcej pytań
  w jednym odczycie**, domyślnie wyłączony. Włączyć można tylko na komputerze z badaniem, wyłączyć także na telefonie.
  Co daje i ile kosztuje: [R8.3.8](R8-reading-scans.md#R8.3.8).

<!-- zdroj: app:78bdac63 src/ui/second-reader-view.ts, src/second-reader-text.ts, strings.ts secondGroup, secondOff, secondSmart, secondAlways, secondVerify, secondWait, secondHeld, secondRaise, whoBoth, whoAgree · research:94e3711c feature druhého čtenáře -->
<!-- zdroj: app:e49ea768, 795d1b55, 212fdb4d src/ui/research-tree-settings-ui.ts renderResearchAgentRows (agentSelect jen se 2+ agenty, model a effort výběry, bez effort řádku, scope přepínač; zařízení: text + agentOnPc), pickResearchAgentDefault, setResearchAgentDefault (POST settings/agent, zamčeno, agentSaved, odmítnutí zpět s důvodem, busy → dirRetry), src/ui/agent-default-view.ts · strings.ts install.agentRowLabel, read.colModel, read.colThorough, read.thorough, read.bySettings, research.agentForTree, agentScopeAll, agentScopeTree, agentWhyMissing, agentWhyCli, agentWhyOther, agentDefaultDown, agentSaved, agentOnPc · research:198013dc src/core/live.ts POST <token>/settings/agent {agent, model?, effort?, for: all|tree} (jen aplikace v prohlížeči na tomto počítači; zařízení 403), /status work.choices · dirigent:spec/181 -->

<a id="S4.4.18"></a>
### S4.4.18 Odpowiedź w aplikacji

List, pytanie do rodziny i inne zapytanie, które czekają na odpowiedź, można odpowiedzieć wprost w aplikacji, bez
terminala. **Odpowiedz** jest przy nich pierwszym działaniem; w **Przeglądzie badania** formularz jest w szczegółach
pozycji od razu rozwinięty.

| Część formularza | Co pokazuje |
|---|---|
| pytanie badania | całe brzmienie nad polem (trzy wiersze, **więcej** / **mniej**), do kogo i kiedy poszło |
| pole | nagłówek według rodzaju: **Odpowiedź urzędu lub archiwum**, **Odpowiedź w sprawie listu**, **Co powiedziała rodzina**, **Odpowiedź do zadania**; najwyżej 4000 znaków |
| pliki | **Dodaj plik**: pod polem nazwa, rozmiar i usunięcie; idą przed tekstem i stają się materiałami osób zadania ([R6.7.1](R6-awaiting-action.md#R6.7.1)) |
| zdanie | „Odpowiedź zapisze się przy zadaniu, a zadanie wróci do kolejki jako pierwsze. Agent zajmie się nią przy następnej pracy.” (przy starszym badaniu bez „jako pierwsze” i z „Później nie da się jej zmienić.”) |
| przyciski | **Wyślij odpowiedź**, **Przetwórz teraz**, **Anuluj**; pozostałe działania pozycji jako odnośniki pod formularzem |

- **Po wysłaniu:** dymek „Odpowiedziano · zadanie T0012 jest pierwsze w kolejce” z **Kolejka ›** (pokazuje wiersz
  zadania w **Kolejce**). Zadanie idzie na początek kolejki, za zadania, które człowiek przesunął do przodu przed nim
  ([R6.7.4](R6-awaiting-action.md#R6.7.4)).
- **Przetwórz teraz:** wysyła odpowiedź i otwiera okno uruchomienia na właśnie to zadanie („z odpowiedzią z 14:05”);
  agent zaczyna w terminalu badania ([S4.2.3](#S4.2.3)). Gdy agent pracuje, a kolejny przebieg nie może się zacząć,
  robi zamiast tego **Zrób jako następne** ([S4.2.2](#S4.2.2)).
- **Kolejka:** zadanie z odpowiedzią, której agent jeszcze nie przejął, ma zamiast „następne” etykietę
  **Odpowiedziano** i wiersz „Odpowiedziano 14:05 w aplikacji · agent się nią zajmie” (albo „na urządzeniu …”,
  „w badaniu”); w **Przeglądzie badania** pod nim tekst odpowiedzi. Pod wierszem i w jego **⋯** są:
  - **Edytuj odpowiedź**: „Poprawka zastąpi odpowiedź. Zadanie zostaje na swoim miejscu w kolejce.” Pełne brzmienie
    wypełnia tylko przy odpowiedzi wysłanej w tym oknie, inaczej początek („Zapisana odpowiedź jest dłuższa; tu jest
    tylko jej początek.”);
  - **Cofnij**: „Odpowiedź zostanie usunięta, a zadanie znów będzie czekać.” Tylko tam, gdzie badanie na to pozwala
    („Tej odpowiedzi nie da się cofnąć, można ją tylko edytować.”).
- **Strona osoby i Tabela:** zadanie osoby z odpowiedzią pokazują w sekcji badania („Odpowiedziano · agent się nią
  zajmie” z tekstem), z **Edytuj odpowiedź** i **Cofnij**; czekające zadanie osoby ma za tekstem **Odpowiedz**. Tabela
  pokazuje przy osobie tylko z zadaniami z odpowiedzią pusty pierścień, a w dymku sekcję **Odpowiedziano**.
- **Odpowiedź w międzyczasie gdzie indziej:** formularz ją pokazuje („Zadanie ma już odpowiedź (12.3., 14:05):”)
  z **Zastąp tą** i **Zostaw** („Wpisany tekst zostaje; „Zostaw” zapisze go jako szkic.”).
- **Granice:**
  - Gdy tylko agent przejmie zadanie, odpowiedzi nie da się już edytować ani cofnąć („Agent już pracuje nad
    odpowiedzią; nie da się jej teraz zmienić ani cofnąć.”), etykieta znika, a odpowiedź zostaje.
  - Gdy odpowiedź zmieniła się w międzyczasie gdzie indziej, nic się nie zapisze („Odpowiedź zmieniono tymczasem
    gdzie indziej; nic nie zapisano.”).
  - Nie w zapisanej stronie, w drzewie tylko do odczytu ani w trybie przeglądania. Sprawdzenie witryny i zgoda
    archiwum mają własne wybory ([R6.2.2](R6-awaiting-action.md#R6.2.2), [R6.3.1](R6-awaiting-action.md#R6.3.1)).
  - Starsze badanie (bez edycji odpowiedzi) zapisze odpowiedź jak wcześniej: bez pierwszego miejsca w kolejce, bez
    etykiety i bez edycji.
  - Tablet, wąskie okno i telefon poziomo mają formularz w arkuszu od dołu, przyciski jeden pod drugim.
- **Telefon i inne urządzenia:** ekran **Badanie** odpowiada tak samo (nagłówek i przykład według rodzaju, pytanie
  badania, zdanie o kolejce) przez bramkę badania; **Przetwórz teraz** tylko, gdy urządzenie może uruchamiać agenta.
  Sekcja **Odpowiedziano** pod **Czeka** pokazuje zadania kolejki z odpowiedzią z **Edytuj odpowiedź** i **Cofnij**,
  gdy urządzenie może zmieniać odpowiedzi ([S5](S5-phone.md)).
- **Obsługa:** **Przegląd badania › Czeka na załatwienie**, mały panel, **!** na karcie osoby, strona osoby, Tabela ›
  **Odpowiedz** · **Kolejka** › **Edytuj odpowiedź**, **Cofnij** · terminal: `strom task wake T… --answer "…"
  --first`, `strom task answer` ([R6.7.4](R6-awaiting-action.md#R6.7.4)).
- **Obowiązuje od:** aplikacja 3.39.0 (badanie 1.44.0)
- **Od aplikacji 3.40.0 (badanie 1.45.0):** **Edytuj odpowiedź** przy odpowiedzi skróconej w **Kolejce** najpierw
  wczytuje z badania jej całe brzmienie („Wczytywanie całej odpowiedzi…”); do tego czasu **Zapisz** nie działa. Gdy
  całe brzmienie nie jest dostępne (starsze badanie, błąd odczytu), zapisać nie można wcale: „Cała odpowiedź nie jest
  tu dostępna. Zapisanie skróciłoby ją, dlatego zapisać nie można.” Odpowiedź nigdy więc nie skróci się po cichu.
  Telefon i inne urządzenia wczytują całe brzmienie tylko przez bramkę badania, która na to urządzeniu pozwala.

<!-- zdroj 3.40.0: app:8515b576 (GET tasks/<T…>/answer, waiting.answer.whole, Uložit zamčené do načtení, bez funkce nebo při chybě uložit nejde; strings answerEditLoading, answerEditMissing) · 148f713f telefon jen s waiting.answer.whole v device.actions · research:1df9c09a, c6ca1109 · CHANGELOG.cs.md 3.40.0, výzkum 1.45.0 „Celá odpověď“ -->
<!-- zdroj: app:2d740be7 src/research-waiting-write.ts (waiting.answer.edit, X-Strom-Answer-Follows, 409 waiting.answered, editWaitingAnswer, WAITING_ANSWER_MAX 4000) · c463bc2c, 16ae77ac src/ui/waiting-answer-form.ts (askMore/askLess, soubory, answerReplace/answerKeep) · 561fecdf stránka osoby · ab3d7781 /status.queue answered (výňatek 200 znaků), undoWaitingAnswer · c75dfc1b Fronta answeredTag, answeredLine, answerEdit, answerEditCut, answerUndo, answerTaken · 1debe8b7 stránka osoby, Tabulka · a876e8e5 processNow, answerWith · 8e13407b, aa1dadf7 zařízení · strings.ts live.waitingTask.answerLabel*, answerPh*, answerHintFirst, answerNoEdit, answeredToast, answeredQueue, answeredElsewhere, answerKeepDraft, answerEditHint, answerUndoConfirm, answerNoUndo, answerChangedMeanwhile · app:ee8531f4 · CHANGELOG.cs.md 3.39.0 „Odpověď na úkol v aplikaci“ · dirigent:spec/185 -->

<a id="S4.4.19"></a>
### S4.4.19 Zadania dla agenta

Sekcja **Czeka na załatwienie** w **Przeglądzie badania** kończy się odnośnikami **Zadania dla agenta (wszystkie)**
i **Zadania dla agenta (pierwsze 10)**. Otwierają na nowej karcie zwykły tekst (Markdown) dla agenta AI, złożony
w chwili kliknięcia, z tą samą kolejnością i grupami co w aplikacji, także z filtrem i wyszukiwaniem.

- **Co tekst zawiera:** badanie, liczby („Do załatwienia: 12 · czeka na odpowiedź: 3”) i przy każdym zadaniu jego
  kod, co jest potrzebne, na co czeka, adresata, osobę, kierunek, witrynę, księgę, skany (żądane, zapisane,
  brakujące), folder, co dostarczyć, od kiedy czeka albo kiedy odszedł, przy pytaniu o miejsce możliwości, przy
  hipotezie jej wersje. Na końcu „Jak odpowiedzieć”: w aplikacji przy tym zadaniu, przy liście, pytaniu do rodziny
  i innym zapytaniu także `strom task sent T…` w terminalu badania.
- **Zadanie ręczne** (badanie 1.45.0 i nowsze) mówi, gdzie szukać, krok po kroku w numerowanej kolejności, i kiedy
  jest wykonane („Wykonane, gdy”).
- **Decyduje człowiek:** zgoda archiwum, sprawdzenie witryny, przejęcie, import, sprzeczność, opowieść i prośba
  o wycofanie niosą „Decyduje człowiek.”; agent zostawia je człowiekowi.
- **Granice:** **(pierwsze 10)** podaje pierwsze dziesięć zadań do załatwienia; **(wszystkie)** także to, co czeka na
  odpowiedź. Pusta sekcja daje „Nic nie czeka na załatwienie.” Odnośniki są też w osobnym oknie Przeglądu, nie na
  telefonie ani na urządzeniu w sieci domowej.
- **Obsługa:** aplikacja: **Przegląd badania › Czeka na załatwienie** › **Zadania dla agenta (wszystkie)**, **Zadania
  dla agenta (pierwsze 10)**.
- **Obowiązuje od:** aplikacja 3.40.0 (gdzie szukać i kiedy wykonane z badaniem 1.45.0)

<!-- zdroj: app:18148b0c src/ui/research-overview-ui.ts (odkazy na konci Čeká na vyřízení, nová karta, Markdown v okamžiku kliknutí, pořadí a skupiny jako v aplikaci i s filtrem a hledáním; ne na telefonu ani zařízení), strings.ts agentTasks.* (linkAll, linkFirst, counts, listedAll, listedFirst, intro, human, answer, none) · 7b823215 where (číslovaně), doneWhen z waiting.detail · research:6cb5243a waiting.detail (where, doneWhen) · CHANGELOG.cs.md 3.40.0 „Práce s výzkumem“, výzkum 1.45.0 „Přehlednější Co čeká“ -->

<a id="S4.5"></a>
## S4.5 Działania, które otwierają badanie

Większość działań badania w aplikacji to link `strom-research://`. Link otwiera terminal badania na tym samym
komputerze. Terminal mówi, o co prosi aplikacja, i pyta. Bez potwierdzenia w terminalu nic się nie zapisze ani nie
zapłaci. Wyjątkiem jest tylko praca agenta w ramach subskrypcji lub kredytu AI, gdy ten komputer jest tak ustawiony
([S4.5.5](#S4.5.5)).

- **Granice:**
  - Działanie jest widoczne tylko na komputerze (nie na urządzeniu dotykowym), tylko gdy badanie zgłosiło link i tylko
    gdy włączone jest **Strom Research na tym komputerze**.
  - Link niesie tylko numery rekordów i stałe wartości, żadnych imion ani nazwisk ani dowolnego tekstu.
  - Terminal zaczyna od **Prośba z aplikacji Strom: … / Badanie: …** i pyta **Kontynuować?** Przy pracy
    agenta dopisuje **Agent pracuje w ramach subskrypcji lub kredytu AI swojego konta.**, przy zlecaniu zadań
    **Badanie zapisze zadania dla agenta – teraz niczego się nie szuka i za nic się nie płaci.** Przy
    **Uruchamianie agenta z aplikacji Strom: bez potwierdzenia** praca agenta uruchamia się bez pytania
    ([S4.5.5](#S4.5.5)).
  - Archiwum Strom i badanie, które czeka na agenta, odrzucają pracę agenta (rozmowa, sprawdzenie, szukanie,
    miejsca, dzieje).
  - Gdy taka sama aktywna linia już jest, **Szukaj przodków** tylko mówi **Taka linia badania już jest: „…” –
    agent ją kontynuuje.**
  - Element, którym otwarto link, mówi **Otwieranie badania…** (przy pracy agenta **Otwieranie agenta…**, przy linku
    bez terminala **Wczytywanie…**), dopóki badanie nie potwierdzi, że link przejęło ([S4.5.4](#S4.5.4)), najwyżej
    10 s (praca nad kolejką 30 s, [S4.2.3](#S4.2.3)). Drugie kliknięcie w tym czasie niczego ponownie nie otwiera.
    Bez potwierdzenia element się zwalnia, a pod nim stoi **Terminal się nie otworzył?** ze **Spróbować ponownie**
    i radą **Jeśli nic się nie otworzyło, trzeba uruchomić Strom Research.** Przy linku bez terminala stoi **Jeśli
    nic się nie stanie, Strom Research jeszcze nie działa.** Badanie starsze niż 1.35.0 nie umie potwierdzić
    przejęcia: bez nowej sesji agenta element po 10 s zwalnia się po cichu, bez zdania.
  - Systemowego okna przeglądarki, które pyta przed otwarciem linku, aplikacja nie widzi. Potwierdzone późno samo
    usuwa zdanie po limicie ([S4.5.4](#S4.5.4)).
- **Obsługa:** aplikacja: **Ustawienia → Dane i prywatność → Strom Research na tym komputerze**.
- **Obowiązuje od:** aplikacja 3.4.0 (badanie 1.6.0). Odrzucenie w Archiwum Strom od badania 1.14.0, przy czekaniu
  na agenta od 1.15.0. Czekanie na otwarcie od aplikacji 3.30.0; do 3.29.0 aplikacja nie wiedziała, czy terminal się
  otworzył, i pokazywała tylko powiadomienie **Otwieranie badania…** z radą.

<!-- zdroj: app:v3.21.2 src/ui/research-ui.ts researchLinkAvailable, launchResearchLink, :841 onComputer · strings.ts research.linksSetting, research.openingQuietHint · index.html linksSetting · research:v1.25.2 src/commands/links.ts:128 refusedHere, :153 inTerminal, :351 ui.research.exists · src/core/links.ts (hlavička) · assets/lang/cs.json ui.link.asks, ui.link.go, ui.link.cost, ui.link.tasks, ui.archive.refuse, ui.waiting.refuse · 3.30.0: app:574e7ef9, f63cc742 src/ui/research-ui.ts launchResearchLink → src/ui/research-open-busy.ts openResearchBusy (openingResearch / openingAgent / generic podle značky, BUSY_TIMEOUTS.terminal 10 s, queueWork 30 s, notOpened + notOpenedHint, bez terminálu research.openingQuietHint, retry) · strings.ts busy.* · CHANGELOG.cs.md 3.30.0 „Tlačítka, která čekají“ · ZADANI_DEV_tlacitka-cekani.md §3.1 · app:c3e09951 (79a05311) research-open-busy.ts unprovable → tichý konec u výzkumu bez handoffs (n1 N2) -->

<a id="S4.5.1"></a>
### S4.5.1 Oznaczenia działań

Każde działanie badania ma jedno z trzech oznaczeń według tego, co otwiera.

| Oznaczenie | Co się stanie | Działania |
|---|---|---|
| bez oznaczenia | nic nie otwiera terminala | **Śledź na żywo**, wycinek i oryginał w przeglądarce, wczytanie drzewa |
| terminal | terminal pokazuje lub pyta; kliknięciem nic się nie płaci | **Otwórz badanie**, wysłanie zmian, **Sprawdź ponownie…**, **Szukaj przodków**, **Odłóż**, **Porzuć**, akcje linii, **Dokończ i zakończ**, **Cofnij ostatnie wysłanie**, ustawienia, **Kontrola badania** |
| AI i terminal | praca agenta, płaci za nią subskrypcja AI | **Kontynuuj z agentem**, **Zapytaj agenta**, **Pracuj nad tą linią**, rozmowa o zadaniu lub sprzeczności, badanie miejsc, dzieje miejsca |

- **Granice:** przy pracy agenta element przy otwieraniu mówi **Otwieranie agenta…** ([S4.5](#S4.5)). Rozmowa może
  zamiast terminala otworzyć aplikację agenta, gdy badanie jest tak ustawione.
- **Obowiązuje od:** aplikacja 3.21.0. Do 3.29.0 aplikacja przy otwieraniu pracy agenta pokazywała powiadomienie
  **Otwieranie agenta…** z **Pytania zadaje się agentowi. Praca agenta zużywa subskrypcję AI.**
- **Od aplikacji 3.28.0:** **Praca nad kolejką…** i w jej oknie **Otwórz terminal** mają oznaczenie AI i terminal
  ([S4.2.3](#S4.2.3)). Wyszukiwanie w kolejce, **Zrób jako następne** i **Cofnij** są bez oznaczenia: idą przez most
  i nic nie otwierają ([S4.2.1](#S4.2.1), [S4.2.2](#S4.2.2)).

<!-- zdroj: app:v3.21.2 src/research-link.ts:66 RESEARCH_LINK_MARKS, researchLinkMark (task do=chat, conflict do=agent, experiment do=off, fixes paid) · strings.ts research.openingAgent, research.openingAgentHint · research:v1.25.2 src/commands/links.ts:373 whereToTalk · 3.28.0: app 9cf43b22 researchLinkMark('work') u queue-work-btn, research-item-queue-work, Otevřít terminál; ZADANI_DEV_fronta-hledani „Značení akcí“ · 3.30.0: app:574e7ef9 research-open-busy.ts busy.openingAgent na prvku; research.openingAgentHint se už nepoužívá -->

<a id="S4.5.2"></a>
### S4.5.2 Gdzie są działania

- **Menu Badanie** (tylko na komputerze, nie przy zablokowanym drzewie): na górze najwyżej 6 pozycji: **Czeka na
  załatwienie**, **Kontynuuj z agentem**, **Przegląd badania** lub **Śledź na żywo**, **Otwórz badanie**, wysłanie
  zmian. Pod tym **Wczytaj nową wersję**, **Narzędzia badania**, **Cofnij ostatnie wysłanie** (najwyżej sprzed 7 dni)
  i ustawienia badania. Na dole jest **kontynuacja w badaniu na tym komputerze. Nic nie zostanie zapisane ani
  opłacone bez potwierdzenia w nim.**
- **Narzędzia badania**: grupy **Przegląd**, **Zlecenie pracy**, **Uruchomienie agenta**. W 3.21.2 jest w nich tylko
  **Kontrola badania**.
- Menu osoby **Badanie ›** (tylko przy osobie, którą badanie zna): **Sprawdź ponownie…** (okno z zakresem: tylko
  osoba, z rodziną, z przodkami; **Kontynuacja w terminalu badania, gdzie zadania są widoczne i zatwierdzane. Za
  darmo.**), **Szukaj przodków**, **Szukaj potomków**, **Zapytaj agenta**.
- **Przegląd badania → Teraz**: przy pracującym agencie **Dokończ i zakończ**
  ([R7.3](R7-when-the-agent-works.md#R7.3)).
- W Archiwum Strom brakuje wszystkiego, co potrzebuje agenta, także **Śledź na żywo**.
- **Obowiązuje od:** aplikacja 3.4.0; górnych 6 pozycji od 3.14.0, **Narzędzia badania** od 3.19.0, **Dokończ
  i zakończ** od 3.5.0
- **Od aplikacji 3.28.0:**
  - w menu **Badanie** pod **Kontynuuj z agentem** jest pozycja **Praca nad kolejką…** ([S4.2.3](#S4.2.3)), gdy jest
    oferowana. Gdy na górze jest więcej niż 6 pozycji, do **Więcej działań** przenosi się jako pierwsze **Otwórz
    badanie**;
  - w **Teraz** działania stoją pod tekstem każdej sesji, w jednym wierszu: **Pokaż w drzewie** · **Dokończ
    i zakończ**. Na telefonie jest tylko **Pokaż w drzewie**.

<!-- zdroj: app:v3.21.2 src/ui/research-actions-ui.ts:152 UNDO_MAX_AGE_MS, :158 FIRST_LEVEL_MAX, :300 researchMenuShown, :435 tools, :1000 personResearchActions · src/research-link.ts:115 RESEARCH_TOOL_GROUPS, :132 RESEARCH_TOOL_ACTIONS · research-overview-ui.ts:811, :870 finishSession · strings.ts research.footerFull, research.tools.*, research.reviewWhere, research.continueAgent · 3.28.0: app 9cf43b22 src/ui/research-actions-ui.ts research-item-queue-work za research-item-chat (queueWorkMenuOffered), FIRST_LEVEL_MAX 6: research-item-open do more · 623d9c77 src/ui/research-overview-ui.ts overviewNowActions (now-actions pod textem: showInTree · finishSession, finish ne v sheet), overviewNowLine (každé sezení svůj řádek) · ZADANI_DEV_fronta-hledani §6 (varianta A) -->

<a id="S4.5.3"></a>
### S4.5.3 Otwarcie zadania w kolejce

**Otwórz zadanie T…** otwiera zadanie w kolejce w terminalu badania. Terminal pokazuje zadanie i pyta, co z nim teraz.

- **Granice:**
  - terminal pokazuje **Zadanie T… jest w kolejce: agent weźmie je, gdy przyjdzie jego kolej.**, **Dlaczego: …**
    i **Gotowe, gdy: …** i pyta **Co teraz?**:
    - **Przejść je z agentem (…) teraz, w rozmowie**: najpierw pyta i mówi, ile kosztowały tu podobne sesje, albo że
      tego jeszcze nie wiadomo;
    - **Przesunąć je w kolejce do przodu (najwyższy priorytet)**: priorytet 5; jeśli zadanie już go ma, nic się nie
      dzieje;
    - **Zostawić je w kolejce bez zmian**;
  - Enter lub 0 niczego nie zapisuje. Z zadaniem, nad którym agent właśnie pracuje, nic się nie dzieje;
  - zadanie, które czeka na człowieka, otwiera swoje dotychczasowe pytanie.
- **Obsługa:** aplikacja: **Otwórz zadanie T…** (oznaczenie terminal) po utworzeniu zadania z nowego odczytu i w wierszu
  przy źródle ([R8.8.3](R8-reading-scans.md#R8.8.3)). Terminal: `strom chat --task T…` bierze zadanie z kolejki od razu
  do rozmowy.
- **Obowiązuje od:** badanie 1.29.0, aplikacja 3.25.0
- **Od badania 1.36.0:** przy **Uruchamianie agenta z aplikacji Strom: bez potwierdzenia** rozmowa zaczyna się bez
  pytania tylko wtedy, gdy cena podobnych sesji nie jest jeszcze znana. Ze znaną ceną pyta dalej ([S4.5.5](#S4.5.5)).

<!-- zdroj: research:c2a690ea src/cli/menu-links.ts (odkaz task bez do, úkol open) · assets/lang/cs.json ui.link.open.title/why/done/pick/chat/ahead/keep/already/kept/busy/estimate/estimate.none, ui.chat.task.open.say · strom help chat (--task: „a task in the queue (open): gone through now, taken up in the conversation“) · commit 9bd14e84 · test/cli/link-open-task.test.ts · dirigent:prace/1107-vyzkum-drobnosti-ukoly/karta.md Výsledek (Popis chování 7; klik v aplikaci neověřen) · app:6bd8609e strings.ts read.openTaskN, src/__tests__/read-source-state-view.test.ts:75 (researchLinkMark task) -->

<a id="S4.5.4"></a>
### S4.5.4 Badanie potwierdza przejęty link

Badanie mówi aplikacji, że przejęło link: terminal się uruchomił albo działanie, które terminala nie potrzebuje, jest
wykonane. Aplikacja przestaje więc od razu czekać i odzywa się tylko wtedy, gdy nic się nie otworzyło
([S4.5](#S4.5)).

- **Pilnuje kod:**
  - aplikacja daje każdemu linkowi badania nowy numer przekazania (`&handoff=<uuid>`). Badanie przyjmuje tylko numer
    w postaci UUID; inną wartość po cichu pomija i wykonuje link jak bez niej. Z numeru nigdy niczego się nie
    uruchamia;
  - `strom link open` zapisuje numer do `.strom/handoffs/` w każdej kopii badania tego drzewa na komputerze. Przy
    linku, który otwiera terminal, od razu, gdy terminal się uruchomi, przed pierwszym pytaniem. Przy linku bez
    terminala (wycinek, skany, księga, śledzenie i inne) dopiero po wykonanym działaniu;
  - numer nie zostaje zapisany, gdy terminala nie udało się otworzyć, przy odrzuconym linku (nieznane badanie,
    archiwum, okno z komunikatem) ani przy linku do nowego badania z drzewa aplikacji (`new?app=…`): ten nie ma
    jeszcze badania ani mostu. Systemowe okno przeglądarki zamknięte bez otwarcia w ogóle nie uruchamia strom;
  - most badania podaje w `GET /status` (`handoffs`, także z `parts=1`) numery linków przejętych w ostatniej minucie,
    najnowsze pierwsze, najwyżej 64; starsze numery i ich pliki znikają. Czyta je przy każdym zapytaniu, nie dopiero
    gdy zmieni się stan badania. Dotyczy to także Archiwum Strom i badania, które czeka na agenta;
  - aplikacja po przekazaniu linku pyta most co sekundę aż do limitu. Potwierdzenie, które przyjdzie w ciągu minuty
    po limicie (okno przeglądarki potwierdzone późno), usuwa zdanie **Terminal się nie otworzył?**;
  - most, który na zapytanie sprzed niecałych 30 s nie odpowiedział, uchodzi za niedostępny: zdanie pokazuje się od
    razu, bez czekania;
  - ten sam link otwarty ponownie w ciągu 400 ms nic nie robi.
- **Granice:**
  - badanie bez potwierdzenia (starsze niż 1.35.0): za potwierdzenie uchodzi nowa sesja agenta. W przeciwnym razie
    element po limicie zwalnia się po cichu, bez zdania **Terminal się nie otworzył?**: aplikacja nie rozpozna, czy
    terminal się uruchomił. Most, który nie odpowiada, mówi to zdanie także tutaj. Praca nad kolejką ma własny dowód
    i zdanie ([S4.2.3](#S4.2.3));
  - link do nowego badania (`new?app=…`) kończy się po limicie po cichu; dalej aplikacja czeka, aż badanie przejmie
    drzewo;
  - bez działającego mostu nic się nie zgłasza, a zapisany plik sam wygasa.
- **Obsługa:** aplikacja: każde działanie z oznaczeniem terminal lub AI i terminal ([S4.5.1](#S4.5.1)). Terminal:
  `strom link open '<link>'`.
- **Obowiązuje od:** aplikacja 3.30.0, badanie 1.35.0

<!-- zdroj: research:fbae81fc src/core/handoffs.ts (HANDOFF tvar UUID, HANDOFF_MS 60 s, HANDOFF_MAX 64, handoffsNow úklid, noteHandoff) · src/core/links.ts parseLink (handoff malými písmeny, jiná hodnota vynechána), linkText · src/commands/links.ts link open noteTaken (tty hned; bez terminálu done: true; researchesWithId) · src/core/live.ts withHandoffs (/status i parts=1, mimo stav), BRIDGE_FEATURES handoffs · test/cli/link-handoffs.test.ts · CHANGELOG.cs.md 1.35.0 (odkaz aplikace Strom … výzkum aplikaci potvrdí) · app:574e7ef9, f63cc742 src/ui/research-open-busy.ts (handoffProven: handoffs s feature handoffs, jinak nové sezení; OPEN_ASK_MS 1000, OPEN_LATE_ASK_MS 2000, OPEN_LATE_WATCH_MS 60 s, OPEN_REPEAT_MS 400, bridgeDown 30 s, quietLimit new?app=) · src/research-link.ts HANDOFFS_FEATURE · app:docs/ZADANI_VYZKUM_tlacitka-cekani.md „Odpověď výzkumu“ · app:c3e09951 (79a05311) src/ui/research-open-busy.ts unprovable (poslední status bez feature handoffs → quietEnd: po limitu bez věty a bez pozdního hlídání; most dole → věta hned; opts.proof fronty beze změny) · dirigent:prace/1118-app-tlacitka-n1 (N2, Milan 18. 11.) -->

<a id="S4.5.5"></a>
### S4.5.5 Uruchamianie agenta z aplikacji bez potwierdzenia

Ustawienie tego komputera **Uruchamianie agenta z aplikacji Strom** decyduje, czy terminal przed pracą agenta, o którą
poprosiła aplikacja, zapyta **Kontynuować?** Domyślnie jest **z potwierdzeniem**: terminal mówi, o co prosi
aplikacja, że agent pracuje w ramach subskrypcji lub kredytu AI, i czeka na tak ([S4.5](#S4.5)). **Bez potwierdzenia**
praca agenta uruchamia się od razu, a terminal mówi o tym jedną linią: **▶ Uruchamianie bez potwierdzenia
(badanie …): …** i gdzie pytanie włącza się z powrotem.

- **Pilnuje kod:**
  - bez pytania uruchamiają się tylko działania, które uruchamiają agenta w ramach subskrypcji lub kredytu AI:
    rozmowa z agentem (także o osobie lub linii), rozmowa o zadaniu w kolejce ([S4.5.3](#S4.5.3)) lub w **Czeka na
    załatwienie**, sprzeczność pozostawiona agentowi ([R5.6](R5-conflicts.md#R5.6)), praca nad kolejką
    ([R7.1.2](R7-when-the-agent-works.md#R7.1.2)) i ustalanie miejsc;
  - nadal pytane są:
    - pytanie, które podaje cenę w pieniądzach: szacunek przy zadaniu w kolejce, ustalanie miejsc ze zmierzoną ceną
      sesji;
    - każdy link, który otwiera agent lub skrypt bez terminala człowieka;
    - wysłanie prośby, zgody archiwów i hostów (`strom allow`), usuwanie, zlecanie zadań agentowi i dzieje miejsca;
    - warunek samodzielnej pracy (`run.gate`): praca nad kolejką pyta go jak dotąd
      ([R7.4](R7-when-the-agent-works.md#R7.4), [R7.4.1](R7-when-the-agent-works.md#R7.4.1));
  - gdy w badaniu działa już inna sesja lub przebieg, nic więcej się nie uruchomi, także bez potwierdzenia;
  - ustawienie dotyczy wszystkich badań na tym komputerze, nie jednego drzewa. W Archiwum Strom menu go nie oferuje;
  - **bez potwierdzenia** włącza tylko człowiek: terminal mówi, co jest nadal pytane, i chce drugiego tak (Enter =
    nie). Gdy ustawienie zmienia agent lub polecenie bez terminala, człowieka pyta okno systemu; bez okna strom
    ustawienie odrzuca. Powrót do **z potwierdzeniem** może zrobić każdy, bez pytania;
  - aplikacja Strom pokazuje je i zmienia w oknie **Badanie dla tego drzewa…** przełącznikiem **Start agenta bez
    potwierdzenia** ([S4.4.15](#S4.4.15)); włączenie wymaga tam potwierdzenia w oknie aplikacji i działa tylko na
    komputerze z badaniem. Wartość pokazuje `strom config` i raport `strom error`
    ([R13](R13-reporting-a-problem.md#R13)).
- **Obsługa:** terminal: menu **Ustawienia** → **Język, agent, model, co agent może sam, opowieści… (kreator
  ustawień)** → **Uruchamianie agenta z aplikacji Strom: …** → **Pytać przed uruchomieniem (domyślnie)** lub
  **Uruchamiać bez potwierdzenia**; `strom config set run.confirm no`, z powrotem `strom config unset run.confirm`.
  Obowiązującą wartość pokazuje `strom config where`. Aplikacja: [S4.4.15](#S4.4.15).
- **Obowiązuje od:** badanie 1.36.0; 1.37.0 (aplikacja 3.32.0): włączyć i wyłączyć można także z aplikacji Strom na
  tym komputerze

<!-- zdroj: research:8aa0f374 src/core/config.ts run.confirm (ask|no, tree: false, env žádná), Settings.runConfirm · src/cli/menu-links.ts asksToStart (priced || runConfirm !== no || !ctx.interactive || isAgent → asks; jinak ui.link.noconfirm) u openTask (priced = taskEstimate), waitingDo chat, placesRun (priced = est.session.usd || fronta), workRun, workOn · src/commands/links.ts conflict do=agent, chat (direction/person) · placeSearch dál asks (placeCost), review/research ui.link.tasks dál asks · src/commands/setup.ts setUserSetting run.confirm no → requireHumanYes (ui.consent.run.confirm), FALLBACKS run.confirm ask · src/cli/context.ts requireHuman (terminál → humanYes, jinak okno systému, jinak odmítnutí) · src/cli/menu-settings.ts runConfirmStep (ui.runconfirm.*, ui.runconfirm.about; jen !archive), unset pro ask · src/core/report.ts CONFIG_PLAIN runConfirm · cs.json ui.settings.runconfirm, ui.runconfirm.*, ui.link.noconfirm · strom help link · CHANGELOG.cs.md 1.36.0 „Agent z aplikace Strom bez potvrzení“ · test/cli/run-confirm.test.ts, test/cli/gates.test.ts · spec 123 K1.1–K1.5 (K1.4 bez zápisu do logu výzkumu: rozhodnutí dirigenta 20. 11.) -->

<a id="S4.6"></a>
## S4.6 Co jest tylko w terminalu

Aplikacja pokazuje i prosi, terminal rozstrzyga. Co wymaga zgody człowieka lub kosztuje pieniądze, potwierdza się
zawsze w terminalu badania, nawet gdy zaczyna się kliknięciem w aplikacji.

- **Granice:**
  - Tylko w terminalu: uruchomienie samodzielnej pracy agenta i jej granice ([R7.1](R7-when-the-agent-works.md#R7.1)),
    warunek, wybór agenta, ustawienia kolejki i pozycje **Tylko tutaj w terminalu**
    ([R6.1.1](R6-awaiting-action.md#R6.1.1)).
  - Potwierdza się w terminalu: wszystko z oznaczeniem terminal lub AI ([S4.5.1](#S4.5.1)), w 3.21.2 także akcje
    linii i kolejki. Od badania 1.36.0 pracę agenta bez ceny w pieniądzach można uruchamiać bez potwierdzenia
    ([S4.5.5](#S4.5.5)); włącza to tylko człowiek: w terminalu albo od aplikacji 3.32.0 z badaniem 1.37.0 po
    potwierdzeniu w aplikacji na komputerze z badaniem ([S4.4.15](#S4.4.15)).
  - Na telefonie linków nie ma; odpowiada się w badaniu na komputerze ([S5](S5-phone.md)). Od badania 1.38.0
    (aplikacja 3.33.0) urządzenie z badaniem w aplikacji Strom uruchamia agenta w terminalu na komputerze
    ([S5.13](S5-phone.md#S5.13)).
- **Obowiązuje od:** aplikacja 3.4.0 (badanie 1.6.0)
- **Od aplikacji 3.22.0:** z badaniem 1.26.0 bez terminala działają linie ([S4.3.1](#S4.3.1)), praca poza liniami
  według gałęzi ([S4.3.2](#S4.3.2)) i miejsce zadania w kolejce ([S4.2](#S4.2)).
- **Od aplikacji 3.28.0:** z badaniem 1.32.0 o samodzielną pracę agenta nad kolejką można poprosić z aplikacji
  ([S4.2.3](#S4.2.3)). Uruchamia ją terminal badania dopiero po potwierdzeniu
  ([R7.1.2](R7-when-the-agent-works.md#R7.1.2)); warunek i jego ustawienie zostają w terminalu.
- **Od aplikacji 3.37.0 (badanie 1.42.0):** sprzeczności ze zmian i hipotezy rozstrzyga aplikacja sparowana
  z badaniem bez terminala; sparowanie potwierdza człowiek kodem z okna badania ([R5.6.2](R5-conflicts.md#R5.6.2)).
  Przywrócenie hipotezy jako otwartej zostaje w terminalu. Sprzeczność między źródłami rozstrzyga aplikacja
  twierdzeniem albo własnym wnioskiem i powodem ([R5.6.6](R5-conflicts.md#R5.6.6)); przy starszym badaniu zostaje
  w terminalu.

- **Od aplikacji 3.37.0 (badanie 1.42.0):** bez terminala także sprawdzenie witryny
  ([R6.2.2](R6-awaiting-action.md#R6.2.2)) i propozycja brzmienia transkrypcji przy źródle
  ([R3.4.1](R3-verification-and-citation.md#R3.4.1)). Sparowanie można włączyć i usunąć w panelu badania
  ([R5.6.2](R5-conflicts.md#R5.6.2)).
- **Aplikacja nowsza niż 3.41.0 (badanie nowsze niż 1.46.0):** bez terminala także droga archiwum
  ([R9.2.1](R9-archives.md#R9.2.1)), przekazanie zadania i przyjęcie wyniku ([R2.5.4](R2-lines-and-queue.md#R2.5.4));
  na komputerze z badaniem po potwierdzeniu także włączenie **Rozstrzyga AI**
  ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2), [R2.5.6](R2-lines-and-queue.md#R2.5.6)).

<!-- zdroj 3.37.0: app:982ba692, e45c6855 src/research-decide.ts decideMode · research:c8e74f30 src/core/live-here.ts · dirigent:spec/174 rozhodnutí 1, 5 · spec 175: app:5d40004f, research:5d187c35 -->
<!-- zdroj: research:v1.25.2 src/core/links.ts (hlavička: nic se nezapíše bez slova člověka v terminálu) · src/core/live.ts (hlavička mostu) · app:v3.21.2 src/research-link.ts:66 · HEAD src/research-directions-write.ts · 3.28.0: app 9cf43b22 src/ui/queue-work-dialog.ts (aplikace nic nespouští, odkaz work) · spec 052 K6.2 (cesta terminál) -->

<a id="S4.7"></a>
## S4.7 Wyszukiwanie w badaniu z aplikacji

Wyszukiwanie w drzewie ([A9.10](A9-using-the-app.md#A9.10)) sięga przez most także do badania drzewa. To, co badanie
znajdzie, a drzewo tego nie ma, pokazuje grupa **W badaniach** pod grupami drzewa; opowieści i historia domu, który
drzewo zna, dochodzą do grup **Opowieści** i **Domy** z „· wraz z badaniami”.

- **Kiedy grupa jest:** tylko przy drzewie z badaniem, którego most właśnie odpowiada i umie szukać (badanie 1.41.0
  i nowsze), i tylko gdy zapytanie szuka także innych typów niż osoby (słowo z trzech znaków, wyrażenie
  w cudzysłowie, numer). Inaczej grupy brak bez zdania: w trybie przeglądania, w oknie bez własnego mostu i na
  urządzeniu w sieci domowej ([S5.8](S5-phone.md#S5.8)).
- **Co się pokazuje:**
  - rekordy badania w podgrupach w kolejności **Zadania**, **Wyszukiwania**, **Wejścia i transkrypcje**, **Lekcje**,
    **Sesje**, potem pozostałe (badania, zbiory rekordów, archiwa) bez nagłówka; na liście pod polem po 3 w każdej
    podgrupie;
  - wiersz ma numer i tytuł rekordu, pole i fragment;
  - rekordów, które drzewo ma samo (osoby, rodziny, źródła, materiały, hipotezy, sprzeczności, miejsca), z badania
    nigdy się nie pokazuje; znajduje je drzewo;
  - wiersz „W plikach badań: 4 wiersze › strom grep”, gdy tekst mają też pliki badania (`inputs/`, `notes/`).
- **Czekanie:**
  - badanie pyta się 300 ms po ostatnim znaku; nowy znak anuluje poprzednie zapytanie;
  - stan pod chipami: „Trwa wyszukiwanie w badaniach…”, a gdy badanie nie odpowie w czasie albo odmówi, „Badania nie
    odpowiedziały.” ze **Spróbuj ponownie**. Grupy drzewa na badanie nie czekają;
  - pierwsze zapytanie po połączeniu z mostem czeka najwyżej 15 s (badanie dopiero buduje indeks), kolejne najwyżej
    4 s;
  - z każdego typu przychodzi najwyżej 20 wierszy dla listy i 50 dla panelu **Wyniki wyszukiwania**; zapytanie ma
    najwyżej 200 znaków.
- **Dokąd prowadzi kliknięcie:**
  - opowieść lub historia domu, który drzewo zna: strona domu w części opowieści lub historii;
  - zadanie czekające na człowieka: **Czeka na załatwienie** w **Przeglądzie badania** ([S4.4](#S4.4));
  - inne zadanie: **W kolejce ›** otwiera wyszukiwanie w **Kolejce** ([S4.2](#S4.2));
  - pozostałe rekordy: **Otwórz w badaniach** otwiera terminal badania z rekordem ([S4.5](#S4.5));
  - wiersz plików: terminal badania ze `strom grep`.
- **W badaniu:**
  - szuka jak `strom find` ([R1.13](R1-research-in-brief.md#R1.13)), we własnym wątku: most w tym czasie dalej
    odpowiada; indeks rekordów trzyma dla ostatniego stanu badania i po zmianie czyta tylko zmienione rekordy;
  - zapytanie, na które aplikacja już nie czeka, się zatrzymuje; wątek kończy się po 10 minutach bez zapytania;
  - to, czego się szuka, nigdzie się nie zapisuje (ani do zapisu mostu);
  - odwołanych rekordów się nie przeszukuje; Archiwum Strom nie daje sesji, lekcji i zadań; zajęte badanie zapytanie
    odrzuca.
- **Obsługa:** pole **Szukaj w drzewie…** na pasku narzędzi; typ **W badaniach** wśród chipów.
- **Obowiązuje od:** aplikacja 3.36.0, badanie 1.41.0

<!-- zdroj: app:cc8fc500 src/research-find.ts (FIND_TYPES, FIND_TIMEOUT_MS 4000, FIND_FIRST_TIMEOUT_MS 15000, FIND_DEBOUNCE_MS 300, FIND_LIMIT_LIST 20, FIND_LIMIT_PANEL 50, FIND_SUBS task/search/input/lesson/session/other, sortFindReply: TREE_TYPES a TREE_LETTERS nikdy, dům stromu story/timeline do Vyprávění a Domů) · src/ui/fulltext-research-ui.ts ftResearchBase (ne isBrowse, ne isBridgelessWindow, aktivní výzkum, researchBridgeUp, findFeature; zařízení v domácí síti ne), openFtResearchHit (dům → openHouse section story/timeline, úkol čekající → Čeká na vyřízení, úkol → Fronta, ostatní open&show, soubory open&grep) · src/fulltext/fulltext-research-rows.ts FT_RES_SUB_LIMIT 3, ftResNoteHtml (researchPending, researchFailed + busy.retry) · src/person-picker.ts renderFt (dotaz jen při ftQueryReady) · strings.ts search.ft.group.inres, res.*, inclResearch, researchPending, researchFailed, openInResearch, inQueue, files, busy.retry · research:f8f65d02, b38a5073, 7f516092 src/core/live.ts GET /find (q 1…200, limit 1…50 výchozí 20, bez odvolaných, archiv bez session/lesson/task, 503 research.busy, nezapisuje se, zařízení 403) · src/core/livefind.ts (vlastní vlákno, rejstřík pro commit, jen změněné záznamy, zastavené dotazy, FIND_IDLE_MS) · src/core/find.ts FIND_NOT_IN_ARCHIVE, matchQuery opts.live · CHANGELOG.cs.md výzkumu 1.41.0 „Aplikace hledá ve výzkumu“ · dirigent:spec/165 §7, U3 -->

<a id="S4.8"></a>
## S4.8 Historia miejsc z aplikacji

Okno **Historia miejsc** pokazuje, co badanie znalazło o historii regionów i miejsc drzewa, i tym zarządza: ukryć,
usunąć, przywrócić, zaplanować wyszukiwanie i kolejność jego zadań w kolejce. Zasady badania:
[R4.7](R4-places.md#R4.7).

- **Granice:**
  - przełącznik **Historia regionów** / **Historia miejsc**; zakładki **Regiony**, **Miejsca**, **Ukryte**,
    **Usunięte**;
  - wydarzenie historii to nie dane drzewa: ani ukrycie, ani usunięcie drzewa nie zmienia;
  - działanie, którego działające badanie nie obsługuje, w oknie się nie pokazuje;
  - pracę agenta (AI) mają tylko **Zaplanuj** i włączenie **Historii miejsc samej**; pozostałe działania idą przez most
    i niczego nie otwierają ([S4.5.1](#S4.5.1)).
- **Obsługa:** aplikacja: menu i legenda historii na osi czasu życia osoby → **Zarządzaj historią miejsc ›**
  ([A6.3](A6-views.md#A6.3)); mapa historii → miejsce; **Historia: … ›** w **Kolejce** ([S4.8.3](#S4.8.3))
- **Obowiązuje od:** aplikacja 3.17.0 (okno, zakładki, **Znajdź najpierw**, **Nie szukaj dla tego drzewa**,
  **Przypisz region**); aplikacja 3.37.0 z badaniem 1.42.0 (szczegóły miejsca, wybór, zadania, **Wyszukiwanie**)

<!-- zdroj: app:31ff572d…2f7c4345 src/ui/history-manage-ui.ts openHistoryManage (tab regions/places/hidden/deleted, site:, region), src/ui/history-card-ui.ts:563, :580, :950 manageOpen, src/ui/history-map-ui.ts:502 · strings.ts history.manage, manageOpen, switchRegions, switchPlaces, tabRegions, tabPlaces, tabHidden, tabDeleted · features history.tasks, history.plan, history.drop.keep, history.delete.bulk, history.hide.bulk, experiments.historyMode, experiments.historyPlaces.on · CHANGELOG.cs.md 3.37.0 „Správa dějin míst“ · dirigent:spec/171 K1–K8, ZADANI_DEV_sprava-dejin-2 -->

<a id="S4.8.1"></a>
### S4.8.1 Szczegóły miejsca

Wiersz miejsca otwiera jego szczegóły: nagłówek (regiony, liczba osób i wydarzeń), wiersz **Historia miejsca
i okolic:** ze stanem (**bez wyszukiwania**, **gotowe** z datą) i wydarzenia miejsca w grupach według pochodzenia.

| Grupa | Co w niej jest |
|---|---|
| **Historia miejsca i okolic** | wydarzenia, które badanie znalazło dla miejsca i okolic do 10 km |
| **Historia regionu …** | wydarzenia regionów, do których miejsce należy, z latami („… należy do regionu w latach 1850–1918”) i odnośnikiem **Cały region ›** |
| **Ze źródeł badania** | lokalne znaleziska ze źródeł badania przy miejscu |

- **Granice:**
  - filtr **Pochodzenie**: **wszystkie**, **historia miejsca i okolic**, **region …**, **ze źródeł badania**;
  - usunięcie wydarzenia regionu ze szczegółów miejsca pyta (**Usunąć wydarzenie regionu?**): wydarzenie znika przy
    wszystkich miejscach regionu i ze wszystkich drzew na tym komputerze. Drugi wybór to **Tylko ukryj przy
    miejscu …**;
  - usunięte wydarzenie przywraca zakładka **Usunięte**.
- **Obsługa:** aplikacja: okno **Historia miejsc** → **Miejsca** → wiersz miejsca
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0

<!-- zdroj: app:31ff572d, 40a7bbc5, b8a79b3c src/ui/history-manage-ui.ts (site:<key>, skupiny podle původu) · strings.ts history.siteSub, siteMeta, siteOwnLine, siteStateNone, siteStateDone, groupPlace, groupRegion, groupLocal, groupRegionYears, wholeRegion, filterOrigin, originAll, originPlace, originRegion, originLocal, deleteRegionFromSiteTitle, deleteRegionFromSite, hideAtPlaceOnly · dirigent:spec/171 K1 -->

<a id="S4.8.2"></a>
### S4.8.2 Wybór wielu wydarzeń: ukryć, usunąć, przywrócić

**Wybierz** w szczegółach regionu lub miejsca, w **Ukrytych** i w **Usuniętych** przełącza listę na wybór.

- **Wybór:** **Wybierz wszystko (n)**, z filtrem **Wybierz wszystko, co pokazuje filtr (n)**; **Wybrano n**,
  **Wyczyść wybór**, **Odznacz poza filtrem**; **Gotowe** kończy wybór.
- **Ukryj:** w szczegółach regionu **Ukryj w tym drzewie**, w szczegółach miejsca **Ukryj przy miejscu …** albo
  **Ukryj…** z wyborem **Przy miejscu …** / **W całym tym drzewie**. Ukrycie nie pyta i można je cofnąć (**Pokaż
  ponownie wybrane**).
- **Usuń…** pyta z liczbą (**Usunąć n wydarzeń?**): wydarzenia regionu idą z katalogu regionu i znikają ze wszystkich
  drzew na tym komputerze; lokalne wydarzenia ze źródeł tylko w tym drzewie. Badanie nie szuka ich ponownie.
- **Usuń wszystko z regionu…**: cały katalog regionu; historię regionu można później zaplanować ponownie.
  **Usuń wszystko przy miejscu…**: historia miejsca i okolic oraz znaleziska ze źródeł; wydarzenia regionów zostają
  (usunąć je można tylko przez wybranie albo ukryć przy miejscu).
- **Przywróć:** w **Usuniętych** **Przywróć wybrane** i **Przywróć wszystko (n)**.
- **Granice:**
  - jedno działanie zapisuje cały wybór naraz (najwyżej 500 wydarzeń, [R4.7.4](R4-places.md#R4.7.4));
  - gdy części nie da się usunąć, aplikacja mówi „Usunięto k z n; …”, a nieusunięte zostają wybrane;
  - badanie nie działa: ukrycie zapisze się, gdy zacznie działać (do tego czasu tylko w tej przeglądarce); usuwać
    można tylko przy działającym badaniu ([S4.8.7](#S4.8.7)).
- **Obsługa:** aplikacja: **Wybierz** w szczegółach regionu i miejsca, w **Ukrytych** i **Usuniętych**
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0

<!-- zdroj: app:f3244345, 57e0f549 src/ui/history-manage-ui.ts (pick, jedno volání pro výběr) · strings.ts history.pick, pickDone, pickAll, pickAllShown, picked, pickClear, pickOutsideClear, pickHideTree, pickHidePlace, pickHide, pickHideAtPlace, pickHideWholeTree, pickDelete, deleteNTitle, deleteNBody, deleteNLocal, deleteAllRegion, deleteAllPlace, deleteAllRegionBody, deleteAllPlaceBody, deleteAllPlaceKeep, deletedPartly, pickNoBridge · research:65cf0c95 (nejvýš 500) · dirigent:spec/171 K2 -->

<a id="S4.8.3"></a>
### S4.8.3 Zadania historii w oknie i w Kolejce

Wiersz regionu i miejsca pokazuje zadanie historii w kolejce badania: numer (T…), rodzaj (**wyszukiwanie regionu**,
**uzupełnianie lat**, **uzupełnianie rodzajów**, **historia miejsca i okolic**) i stan.

| Stan | Tekst w wierszu |
|---|---|
| czeka w kolejce | **W kolejce · n. w kolejności** |
| jako pierwsze | **W kolejce · następna sesja** |
| odłożone | **Odłożono do …** / **Odłożono** |
| anulowane | **Zadanie anulowane** |
| gotowe | data z **ostatnio** |

- **Granice:**
  - kilka zadań przy jednym regionie: pierwsze w wierszu, kolejne jako „+n”; szczegóły regionu mają blok **Zadania
    w kolejce · n**;
  - nagłówek okna podsumowuje „W kolejce: n zadań historii · w toku: r”;
  - kliknięcie numeru zadania (**Otwórz w Kolejce badania**) zamyka okno i otwiera **Kolejkę** z tym zadaniem;
  - zadanie historii w **Kolejce** ma drogę z powrotem, w wierszu i w ⋯ zadania: **Historia: … ›** (region),
    **Historia miejsca: … ›** (miejsce), **Przypisanie miejsc ›**.
- **Obsługa:** aplikacja: okno **Historia miejsc**, **Kolejka** ([S4.2](#S4.2))
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0

<!-- zdroj: app:058020c1, 520ee55b, 6c48126f src/ui/history-manage-ui.ts:333–342 (cesta zpět), :1353 openQueueSearch · strings.ts history.taskTitle, taskPos, taskNextSession, taskParked, taskParkedNoDate, taskDropped, taskLast, taskWhat, tasksTitle, queueSummary, queueBackRegion, queueBackPlace, queueBackMapping · dirigent:spec/171 K3 -->

<a id="S4.8.4"></a>
### S4.8.4 Zaplanować i działania zadania

⋯ regionu lub miejsca oferuje działania według stanu jego zadania ([R4.7.2](R4-places.md#R4.7.2)).

| Stan | Działania |
|---|---|
| bez zadania | **Zaplanuj** (AI, zadanie na zwykłym miejscu w kolejce), **Zaplanuj jako pierwsze** (AI, przy najbliższej sesji badania) |
| czeka w kolejce | **Jako pierwsze**, **Odłóż ›** (**Na tydzień**, **Na miesiąc**, **Bez daty**, **Powód (opcjonalnie)**), **Anuluj zadanie…** |
| jako pierwsze | **Z powrotem na zwykłe miejsce** |
| odłożone | **Z powrotem do kolejki** |
| trwa | tylko zdanie „Zadanie właśnie trwa: kolejności, odłożenia ani anulowania nie można już zmienić.” |
| regionu się nie szuka | **Szukaj ponownie** |

- **Granice:**
  - region planuje się od razu: komunikat z numerem zadania i „mniej więcej za k sesji” (pozycja w kolejce bez zadań,
    nad którymi właśnie trwa praca) oraz **Cofnij**, które zadanie od razu anuluje. Przy zadaniu, na które kolej
    przyjdzie jako następne (także **Zaplanuj jako pierwsze** za zadaniem, które właśnie biegnie), komunikat mówi „przy
    najbliższej sesji”. To samo dotyczy miejsca;
  - miejsce planuje się z potwierdzeniem **Zaplanować historię miejsca … i okolic?**: okolice, szacunek (jedna sesja,
    mniej więcej minuty, korzysta z subskrypcji agenta AI badania) i pole wyboru **Jako pierwsze**;
  - **Anuluj zadanie…** pyta: badanie samo zadania ponownie nie założy, region można zaplanować w każdej chwili. Żeby
    regionu nie szukać wcale, w ⋯ jest **Nie szukaj dla tego drzewa**;
  - miejsce bez regionu: „Historię miejsca można zaplanować, gdy miejsce zostanie przypisane do regionu.”; region,
    w którym w jego latach nikt z drzewa nie mieszkał: „… nie ma czego szukać.”; gotowe wyszukiwanie: „Wyszukiwanie
    jest już gotowe.” (ponownie tylko z terminala, [R4.7.2](R4-places.md#R4.7.2));
  - gdy zadanie w międzyczasie zaczęło trwać, menu się zamyka („Zadanie … w międzyczasie się rozpoczęło; menu zostało
    zamknięte.”).
- **Obsługa:** aplikacja: ⋯ w wierszu regionu, miejsca i zadania
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0

<!-- zdroj: app:104ddd51 src/history-manage.ts planSessions(pos, atWork), tasksAtWork (status working) · strings.ts history.toastPlannedRegion, toastPlannedPlace (k 1: „při nejbližším sezení“), placesSelfNote -->
<!-- zdroj: app:20c4be61, 2b93ed45, 2f7c4345 src/ui/history-manage-ui.ts (menu podle stavu, :1702 toastPlannedRegion s undo → setTaskState drop), src/ui/history-place-ui.ts:124–160 (planPlaceTitle, placeCost, planFirstCheck) · src/research-link.ts:4027 historyPlaceEstimate · strings.ts history.plan, planFirst, planHint, planFirstHint, taskNext, taskNextHint, taskDefault, taskPark, parkWeek, parkMonth, parkNoDate, parkReason, taskWake, taskCancel, cancelTaskBody, cancelTaskNot, taskRunning, toastPlannedRegion, undo, errUnlocated, errNobody, errTaskDone, taskChanged · ZADANI_DEV_sprava-dejin-2 (tabulka akcí podle stavu) · dirigent:spec/171 K4 -->

<a id="S4.8.5"></a>
### S4.8.5 Wyszukiwanie: Automatycznie czy Tylko zaplanowane

Ramka **Wyszukiwanie** w nagłówku okna podsumowuje, jak badanie szuka historii (np. „automatycznie, czasem · regiony
i miejsca · wszystkie 9 rodzajów”), a po otwarciu to zmienia ([R4.7.3](R4-places.md#R4.7.3)).

- **Szukaj:** **Automatycznie** (badanie szuka samo, według częstotliwości) / **Tylko zaplanowane** (badanie nie szuka
  niczego, czego tu nie zaplanowano; miejsca do regionów nadal przypisuje samo).
- Po przełączeniu na **Tylko zaplanowane** aplikacja mówi, ile zadań historii zostaje w kolejce, z **Pokaż zadania
  historii w kolejce**; nagłówek mówi potem „Badanie szuka tylko historii zaplanowanej tutaj.”
- **Historia miejsc sama**, **Włącz** (AI): „Badanie samo wybiera miejsca z położeniem na mapie i największą liczbą
  osób (najwyżej 3 w toku naraz) i szuka ich historii i okolic. Miejsca z anulowanym zadaniem samo ponownie nie
  wybiera.” ([R4.7.3](R4-places.md#R4.7.3), [R4.7.1](R4-places.md#R4.7.1)).
- **Granice:** ustawienia wyszukiwania można zmieniać tylko na komputerze z badaniem; zapisują się od razu do ustawień
  tylko tego badania (`--for-tree`, [R4.7.3](R4-places.md#R4.7.3)).
- **Obsługa:** aplikacja: okno **Historia miejsc** → **Wyszukiwanie**
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0

<!-- zdroj: app:3cf4c20e, 3fe90110 src/ui/history-manage-ui.ts (searchSet) · strings.ts history.searchSet, setSumAuto, setSumPlanned, setSumBoth, setSumKinds, modeLabel, modeAuto, modePlanned, modeAutoNote, modePlannedNote, planOnlyQueued, planOnlyShow, switchPlacesSelf, placesSelfNote, switchOn, pacePlanned, managePlanned, searchSetDevice · research:84e429e7 src/core/live.ts:7572–7581 POST /experiments {historyMode}, {historyPlaces} → config set … --for-tree · dirigent:spec/171 K5 -->

<a id="S4.8.6"></a>
### S4.8.6 Historia miejsca w zakładce Miejsca i na karcie osoby

Każde miejsce ma stan własnej historii: **Historia miejsca:** **bez wyszukiwania**, **w kolejce**, **jako pierwsza**,
**trwa wyszukiwanie**, **gotowe · n**, **nic udokumentowanego**, **czeka**, **zadanie anulowane**, **po przypisaniu
do regionu**.

- **Zakładka Miejsca:** filtr **Historia miejsca:** **wszystkie**, **bez wyszukiwania (n)**, **zaplanowane (n)**,
  **gotowe (n)**. Historii miejsca i okolic szuka się przy zaplanowanych miejscach; samodzielnie tylko z włączoną
  **Historią miejsc samą**.
- **Karta osoby:** wiersz **Historia miejsc osoby:** z gotowymi i zaplanowanymi miejscami osoby i ich stanem, „k z n
  gotowe lub w kolejce” i odnośnikiem **n miejsc bez historii ›**. Otwiera on **Miejsca osoby bez historii miejsca**,
  każde z **Zaplanuj historię miejsca…** (potwierdzenie z szacunkiem kosztu, [S4.8.4](#S4.8.4)).
- **Obsługa:** aplikacja: okno **Historia miejsc** → **Miejsca**; karta osoby
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0

<!-- zdroj: app:23636997, 93b7fd8b src/ui/history-manage-ui.ts (places filter), src/ui/history-card-ui.ts (personPlaces) · strings.ts history.placeLine, placeLineNone…placeLineUnlocated, placesHowNote, placesFilterLabel, placesFilterAll, placesFilterNone, placesFilterPlanned, placesFilterDone, personPlaces, personPlacesMissing, personPlacesShort, personPlacesMenu, planPlaceItem, planPlaceItemHint · dirigent:spec/171 K6 -->

<a id="S4.8.7"></a>
### S4.8.7 Urządzenie, archiwum, badanie niedziałające lub starsze

- **Granice:**
  - na urządzeniu można ukrywać, usuwać, przywracać i zmieniać kolejność zadań, od aplikacji 3.44.0 (badanie 1.49.0)
    także wyszukać historię miejsca i **Zaplanuj**; **Wyszukiwanie** i **Historia miejsc sama** tylko na komputerze
    (do tego czasu także **Zaplanuj**: „Planować można tylko na komputerze z badaniem.”, [S5.12](S5-phone.md#S5.12));
  - badanie jako archiwum: „Badanie jest archiwum: historii się w nim nie szuka ani nie planuje. Ukrywać i usuwać
    można.”;
  - badanie bez podłączonego agenta: „Planować będzie można, gdy agent zostanie podłączony.”; ukrywać i usuwać można;
  - badanie nie działa: okno pokazuje ostatni znany stan („Stan na …”) ze znacznikiem **Badanie wyłączone · Włącz**
    ([S1.11](S1-connecting-app-and-research.md#S1.11)) i można tylko ukrywać; ukrycie zapisze się, gdy badanie zacznie działać;
  - starsze badanie, które nie usuwa zbiorczo: wybrane można ukryć, usuwać pojedynczo w ⋯ wydarzenia; zadania
    i **Wyszukiwanie** się nie pokazują.
- **Obsługa:** aplikacja: okno **Historia miejsc**
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0

<!-- zdroj: app:90781add, a90ae34d src/research-link.ts:324, :381 (history-plan, history-mode, history-places-self na zařízení false), :590 hide · strings.ts history.planOnComputer, manageArchive, planWaitAgent, pickNoBridge, pickOlder, statusAsOf, manageNoBridge, manageNoBridgeNote · src/history-manage.ts:1333 · dirigent:spec/171 K7, K8, O-B -->

<a id="S4.9"></a>
## S4.9 Zadanie dla agenta

Agentowi badania można z aplikacji zlecić zadanie własnymi słowami, z materiałami, których dotyczy, albo bez nich: na
przykład „Opracować rysunek drzewa genealogicznego Horáków, osoby uzupełnić w drzewie”. Zadanie idzie w kolejce na
przód, agent przy nim tylko uzupełnia, a po zakończeniu widać, co w drzewie zmienił; jego zmiany można cofnąć
w całości. Zasady badania: [R11.8](R11-material-from-the-user.md#R11.8).

- **Granice:**
  - **Zadanie dla agenta…** (oznaczenie AI, bez terminala) jest tylko przy badaniu z podłączonym agentem, które umie
    zadanie z poleceniem, na komputerze z badaniem i przy drzewie, które można edytować. Nie ma go Archiwum Strom,
    badanie, które czeka na agenta, telefon i inne urządzenia, tryb przeglądania ani drzewo tylko do odczytu.
    Szerokość okna nie decyduje;
  - gdy badanie nie działa, pozycja w Materiałach jest wyszarzona („Zadanie dla agenta można zlecić, gdy badanie
    działa.”), a w Kolejce jej nie ma;
  - aplikacja niczego nie uruchamia: zadanie weźmie agent przy najbliższej pracy nad kolejką;
  - ze starszym badaniem działanie się nie pokazuje.
- **Obsługa:** aplikacja: okno **Materiały** → zaznaczenie → **Zadanie dla agenta…** (w wąskim oknie albo gdy się
  nie mieści, w ⋯ paska zaznaczenia jako pierwsze); szczegóły materiału → **Zadanie dla agenta…**; **Przegląd
  badania** → **Kolejka** → nagłówek → **Zadanie dla agenta…** (gdy się nie mieści, w ⋯ **Więcej działań kolejki**),
  także przy pustej kolejce. Osobne okno Przeglądu otwiera okno zadania w oknie głównym. Terminal:
  `strom task add "<polecenie>" --instruction` ([R11.8](R11-material-from-the-user.md#R11.8)).
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0

<!-- zdroj: app:ad159e8c…ca76c362, ffb56015 src/ui/agent-task-ui.ts agentTaskGate (agent, onComputer, features task.instruction, researchDeviceAllows agent-task, ne isReadOnly; bridgeUp → on, jinak offRun), agentTaskSelWhy, src/ui/materials-window.ts (lišta výběru, ⋯), detail materiálu, research-overview-ui.ts (nadpis Fronty, headMore, queueEmpty) · strings.ts agentTask.act, offRun, headMore, queueEmpty, helpVersion · CHANGELOG.cs.md 3.37.0 „Úkol pro agenta a vypnutý výzkum na první pohled“ · research:7520279b src/core/live.ts POST /tasks, features task.instruction, task.undo · dirigent:spec/173 K1.1–K1.7 -->

<a id="S4.9.1"></a>
### S4.9.1 Okno Zadanie dla agenta

Okno **Zadanie dla agenta** ma pod nagłówkiem „Zadanie ogólne” albo „N materiałów dołączonych”, pole **Polecenie dla
agenta**, dołączone materiały i zdanie, gdzie zadanie trafi w kolejce.

- **Polecenie:** obowiązkowe, najwyżej 2 000 znaków; licznik („1 736 / 2 000”) pokazuje się od 1 600 znaków. Pod polem
  stoi: „Agent tylko uzupełnia: niczego nie nadpisuje ani nie usuwa, odmienną informację zapisuje jako alternatywę lub
  hipotezę z cytatem. Polecenie nie zmienia uprawnień badania.”
- **Materiały:** **Dołączone materiały · N** z podglądami; × usuwa materiał z zadania. Naraz można dołączyć najwyżej
  100 materiałów („Naraz można dołączyć najwyżej 100 materiałów.”). Dołączyć można także materiał, którego propozycja
  porządkowania została już przyjęta. Nie zostaje dołączony, a okno to mówi:
  - plik, który jest tylko w drzewie („N plików jest tylko w drzewie i nie zostanie dołączonych.”);
  - plik drzewa genealogicznego („Plik drzewa nie zostanie dołączony.”);
  - ukryty plik („N ukrytych plików nie zostanie dołączonych.”).

  Z Kolejki zadanie zleca się bez materiałów: „Materiały dołącza się w oknie Materiały: zaznaczenie › Zadanie dla
  agenta…”. Materiał, który badanie w międzyczasie ukryło lub usunęło, badanie odrzuca; w oknie zostaje wyszarzony.
- **Gdzie zadanie trafi:**
  - agent pracuje: „Zadanie przyjdzie zaraz po tym, nad którym agent pracuje.”;
  - agent nie pracuje: „Zadanie będzie pierwsze w kolejce.”;
  - czekają wcześniej wydane polecenia: „Zadanie przyjdzie po wcześniej wydanym poleceniu, przed pozostałymi zadaniami
    w kolejce.” (przy kilku poleceniach z ich liczbą).
- Dalej okno mówi „To, co agent otworzy, trafia do dostawcy modelu.” i „Zużywa subskrypcję lub kredyt.”; drugiego
  zdania nie, gdy badanie porządkuje bez pytania ([R11.5.3](R11-material-from-the-user.md#R11.5.3)).
- **Zlecenie zadania** (także Ctrl+Enter, ⌘+Enter). Escape z napisanym poleceniem pyta „Odrzucić polecenie?”
  („Napisane polecenie nie zostanie zachowane.”) z **Pisanie dalej** i **Odrzucenie**. Gdy badanie zadanie odrzuci,
  okno pokazuje jego zdanie, a polecenie zostaje.
- **Po zleceniu** powiadomienie z **W kolejce ›**:
  - „Zadanie zlecone. Przyjdzie zaraz po bieżącym zadaniu.”;
  - „Zadanie zlecone. Przyjdzie po wcześniej wydanych poleceniach.”;
  - „Zadanie zlecone. Agent weźmie je przy najbliższej pracy nad kolejką.”, gdzie to możliwe, z **Praca nad
    kolejką…** ([S4.2.3](#S4.2.3)).

  Gdy zadanie się zakończy, powiadomienie mówi, co przybyło („Zadanie dla agenta gotowe: 4 osoby, 5 relacji,
  3 dane.”), z **Zmiany zadania** ([S4.9.3](#S4.9.3)).
- **Obsługa:** aplikacja: okno **Zadanie dla agenta**
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0

<!-- zdroj: app:src/ui/agent-task-ui.ts agentTaskSplit (treeOnly, treeFile, hidden), agentTaskLeftNotes, agentTaskCountText (AGENT_TASK_COUNT_FROM 1600), agentTaskWhereText (whereAfter, whereBusy, whereIdle), agentTaskRefusalText, agentTaskRefusedIds (task.material), :287 sortAsksCost, :421 toastAfter/toastBusy/toastIdle + queueWork · src/agent-task-bridge.ts AGENT_TASK_MAX_MATERIALS 100 · src/research-link.ts TASK_INSTRUCTION_MAX 2000 · strings.ts agentTask.*, materials.agentSort.privacy, cost · research:7520279b src/core/instruction.ts (2 000 znaků, 100 materiálů, task.material) · dirigent:spec/173 K1.2–K1.4 -->

<a id="S4.9.2"></a>
### S4.9.2 Zadanie w Kolejce i w Materiałach

- **Kolejka:** zadanie z poleceniem ma etykietę **Polecenie**, a w rzędzie **Rodzaj zadania** chip **Polecenia**
  ([S4.2.4](#S4.2.4)). Drugi wiersz: liczba materiałów i „Zlecone w aplikacji …” albo „Zlecone w terminalu …”.
  **Całe polecenie** rozwija tekst polecenia z podglądami materiałów (**Mniej** go zwija); materiał, którego nie ma
  już w badaniu: „Materiału „…” nie ma już w badaniu.” Zadanie z przodu ma etykietę „jako następne” i ⋯ zadania jak
  inne zadania ([S4.2.2](#S4.2.2)). Etykietę **Polecenie** ma zadanie także w **Teraz**.
- **Zakończone zadania dla agenta (N):** pod kolejką zadania z poleceniem, które zakończyły się w ostatnich 14 dniach,
  ze stanem i **Zmiany zadania**. Stany: czeka, trwa, gotowe, czeka na decyzję, odłożone, anulowane, nie powiodło się,
  zmiany cofnięte.
- **Dziennik:** sesja zadania z poleceniem ma etykietę **Polecenie** i **Zmiany zadania**.
- **Materiały:** materiał dołączony do zadania ma na podglądzie i na liście (jako pierwszą) etykietę „Zadanie agenta:
  czeka” (trwa, gotowe, cofnięte, odłożone, anulowane); przy kilku zadaniach ich liczbę. Szczegóły materiału mają
  wiersz **Zadania dla agenta**: stan i czas, polecenie z **Całe polecenie**, przy czekającym zadaniu **Usunięcie
  z kolejki**, przy zakończonym **Zmiany zadania**, przy cofniętym „Zmiany cofnięte …”.
- **Granice:** zadania pliku i zakończone zadania aplikacja pokazuje z 14 dni; otwarte zadania zawsze.
- **Obsługa:** aplikacja: **Przegląd badania** → **Kolejka**, **Dziennik**; okno **Materiały**. Terminal:
  `strom task list --kind instruction`, `strom task show T…`.
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0
- **Od aplikacji 3.38.0:** na liście Materiałów etykieta zadania agenta stoi w kolumnie **Osoby** we własnym wierszu
  nad osobami; stan jest zawsze cały, w wąskim oknie skraca się tylko początek etykiety.

<!-- zdroj: app:src/ui/agent-task-ui.ts (listAgentTasks days 14, showQueueTask), src/agent-task-bridge.ts:53 (GET /material tasks 14 dní), :368 listAgentTasks · src/research-link.ts QUEUE_TASK_KINDS instruction · strings.ts agentTask.kind, mats, madeApp, madeTerm, whole, less, gone, doneHead, st, showChanges, tag, tagSt, tagMore, tasksRow, dropQ, undoneAt, live.taskKinds.instruction · research:7520279b GET /tasks?days=1…90, /status queue[].instruction, GET /material tasks · dirigent:spec/173 K1.5, K1.6 -->
<!-- zdroj: 3.38.0: app:6ba7d597 src/ui/materials-window.ts (řádek seznamu: mw-li-persons, štítek úkolu na vlastním řádku, stav celý, zkracuje se jen úvod) · strings.ts materials colPersons · e2e/agent-task-dialog.spec.ts „The task tag in a list row“ · CHANGELOG.cs.md 3.38.0 „Materiály jako seznam“ -->

<a id="S4.9.3"></a>
### S4.9.3 Co zmieniło zadanie

**Zmiany zadania** otwiera przegląd **Co zmieniło zadanie**: „Zadanie dla agenta · zakończone … · N zmian” i zmiany
w grupach.

- **Grupy** w tej kolejności, puste się nie pokazują: **Dodane osoby**, **Dodane relacje**, **Uzupełnione dane
  i wydarzenia**, **Alternatywy**, **Źródła**, **Hipotezy**, **Miejsca**, **Utworzone zadania**. Osoba ma etykietę
  **żyjąca**, dana zapisana jako wskazówka etykietę **trop**. Alternatywa pokazuje obie dane: „obecnie: … · z materiału:
  …”. Po 10 wierszach grupy **Więcej (n) ▸**.
- Pod przeglądem: „Zmiany są w badaniu; drzewo przejmie je przy następnej aktualizacji.” Zadanie bez zmian: „Zadanie
  zakończyło się bez zmian w drzewie.”
- Po cofnięciu: „Zmiany cofnięte …. Przegląd pozostaje do odczytu.”
- **Obsługa:** aplikacja: **Zmiany zadania** w **Kolejce**, w **Zakończonych zadaniach dla agenta**, w **Dzienniku**,
  w szczegółach materiału i w powiadomieniu o końcu zadania. Terminal: `strom task show T…`.
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0

<!-- zdroj: app:src/ui/agent-task-ui.ts (přehled změn, more po 10), src/agent-task-bridge.ts GET /tasks/<T…>/changes · strings.ts agentTask.chTitle, chSub, groups, living, lead, alt, pending, none, undoneTop, more · research:7520279b, 4614407f src/core/taskchanges.ts (groups persons, families, facts, sources, hypotheses, conflicts, places, tasks; prázdné vynechány) · dirigent:spec/173 K1.6 -->

<a id="S4.9.4"></a>
### S4.9.4 Cofnięcie zmian zadania

**Cofnięcie zmian zadania…** w przeglądzie zmian cofa naraz wszystko, co zadanie zrobiło. Najpierw pokazuje podgląd.

- **Podgląd:** „Cofnąć zmiany zadania?”, „Cofnięte zostaną wszystkie zmiany zadania:” z liczbami i „Przed cofnięciem
  badanie zapisze kopię zapasową.”; **Cofnięcie zmian**. Po cofnięciu powiadomienie „Zmiany zadania cofnięte.”
- **Zmiany oparte na zadaniu:** gdy na zmianach zadania od tego czasu coś się oparło (inna sesja, człowiek, wysyłka
  z drzewa zmieniły te same rekordy albo wymieniają to, co zadanie dodało), podgląd zamiast liczb pokazuje „Na zmianach
  zadania oparły się kolejne”, najwyżej 5 takich zmian (co i kto: „w aplikacji”, „w terminalu”, „agent”, „wysłane
  z drzewa”) i „i N kolejnych”, a pod nimi „Dlatego zmian nie da się teraz cofnąć. Będzie to możliwe po cofnięciu lub
  ręcznym poprawieniu kolejnych zmian (w aplikacji Strom lub w terminalu).” **Cofnięcie zmian** jest wtedy wyłączone;
  połowicznie nie wraca nic. Osobę, którą drzewo zna, zmiana wymienia z imienia i nazwiska tak, jak pokazuje je
  drzewo, nie numerem badania; osoba, której drzewo nie zna, zostaje numerem.
- **Granice:**
  - tylko zakończone zadanie, które jeszcze nie zostało cofnięte, na komputerze z badaniem, od aplikacji 3.44.0
    (badanie 1.49.0) także na urządzeniu (wcześniej tam „Cofnięcie jest możliwe na komputerze z badaniem.”); gdy
    badanie nie działa, przycisk jest wyszarzony („Zmiany zadania można cofnąć, gdy badanie działa.”);
  - cofnięcia cofnięcia aplikacja nie oferuje; jest możliwe w terminalu `strom history back <head>`
    ([R11.8.2](R11-material-from-the-user.md#R11.8.2));
  - zadanie, które jeszcze się nie zaczęło, niczego nie zapisało: wystarczy usunąć je z kolejki.
- **Obsługa:** aplikacja: **Co zmieniło zadanie** → **Cofnięcie zmian zadania…**. Terminal: `strom task undo T…`,
  `--yes`.
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0

<!-- zdroj: app:0d0ed82a src/ui/agent-task-ui.ts agentTaskBlockedWhat ([P…]/P… → jméno osoby, neznámá zůstane), 4810b3b7 strings.ts agentTask.uDepNote · 556d5036 helpVersion odebráno -->
<!-- zdroj: app:src/ui/agent-task-ui.ts agentTaskUndoGate (task.undo), náhled GET /tasks/<T…>/undo, blocked[] po 5 (uDepMore), by.via app/terminal, byAgent, bySend · strings.ts agentTask.undo, undoOff, undoPhone, uTitle, uLead, uBackup, uGo, uDepTitle, byApp, byTerminal, byAgent, bySend, uDepMore, uDepNote, uRunErr, toastUndone · research:4614407f, 4c379ef6, 72ea02ae src/core/taskundo.ts (task.undo.blocked, running, done, state, inbox, unsaved; blocked[].what, by.via) · dirigent:spec/173 K1.7, V5 -->

<a id="S4.9.5"></a>
### S4.9.5 Zadanie dla agenta na urządzeniu

Na telefonie i innym sparowanym urządzeniu zadania dla agenta można czytać (etykiety przy materiałach, wiersze
w **Kolejce**, **Zakończone zadania dla agenta**, przegląd **Co zmieniło zadanie**), zlecać i cofać ich zmiany
([S4.9.4](#S4.9.4)). Zlecone zadanie trafia tylko do kolejki; agenta nie uruchamia.

- **Granice:** do aplikacji 3.43.0 i badania 1.48.0 zadania na urządzeniu można tylko czytać.
- **Obsługa:** urządzenie: **Kolejka**, **Materiały**, **Zmiany zadania**, **Cofnięcie zmian zadania…**
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0; zlecanie i cofanie od aplikacji 3.44.0 z badaniem 1.49.0

<!-- zdroj 1.49.0: app:c733ec9f src/research-link.ts DEVICE_ALLOWS agent-task: tasks.add, agent-task-undo: tasks.undo · research:5d3b09fe src/core/device-allow.ts · dirigent:spec/157 U7 -->
<!-- zdroj: app:src/ui/agent-task-ui.ts agentTaskReadOn (i na zařízení, ne viewMode), agentTaskGate (researchDeviceAllows agent-task), undoPhone · research:7520279b, 5ab372d2 (GET /tasks… zařízení, POST /tasks a /undo jen počítač, device.computer-only) · dirigent:spec/173 K1.7, spec 157 -->

<a id="S4.9.6"></a>
### S4.9.6 Tak / Nie: wycofanie faktu lub rekordu

Zadanie z poleceniem człowieka tylko uzupełnia ([R11.8.1](R11-material-from-the-user.md#R11.8.1)). Gdy coś w badaniu
wydaje mu się błędne (źle odczytane imię, kolumna formularza wzięta za fakt), pyta, czy może to wycofać
([R11.8.3](R11-material-from-the-user.md#R11.8.3)). Pytanie czeka w **Czeka na załatwienie** jak inne pytania
zadania.

- **Odpowiedź:** nad polem odpowiedzi stoi „Zadanie chce wycofać: E0012, P0047” i dwa przyciski:
  - **Tak, wycofać** wysyła jako odpowiedź słowo badania na tak („tak” w języku badania), tak samo jak napisana
    odpowiedź;
  - **Nie, zostawić** wysyła słowo na nie.

  Pole zostaje: odpowiedź można też napisać własnymi słowami. Na takie pytanie odpowiada się w aplikacji, nawet gdy na
  zadania tego rodzaju odpowiada się zwykle w terminalu badania.
- **Gdzie:** **Przegląd badania**, okno małego panelu, arkusz na telefonie i urządzenie (jego Przegląd; ekran
  **Badanie** na urządzeniu, gdy tylko badanie wysyła do niego pozycję).
- **Po odpowiedzi:** przegląd **Co zmieniło zadanie** ([S4.9.3](#S4.9.3)) mówi „Wycofanie dozwolone: E0012” albo
  „Wycofanie niedozwolone: E0012”.
- **Granice:** zadanie bez takiego pytania i starsze badanie: odpowiedź jak dotąd, bez przycisków.
- **Obsługa:** aplikacja: **Czeka na załatwienie**, pozycja zadania → **Tak, wycofać** / **Nie, zostawić**. Terminal:
  **Co czeka**, odpowiedź na zadanie.
- **Obowiązuje od:** aplikacja 3.38.0 (badanie 1.43.0)

<!-- zdroj: app:74a931f5 src/ui/waiting-task-ui.ts (task.takeBack: takeBackAsks, takeBackYes/No posílají wait.yes/wait.no přes POST waiting/<T…> {do: answer}; pole zůstává; odpovídá se v aplikaci i u druhu z terminálu), src/ui/agent-task-changes-ui.ts takeBackAllowed/takeBackRefused · strings.ts live.waitingTask.takeBackAsks, takeBackYes, takeBackNo, agentTask.takeBackAllowed, takeBackRefused · research:5dea253d, fbbdd9e8 src/core/takeback.ts takeBackWords (první slovo assets/terms/answers.json v jazyce výzkumu), takeBackWait, src/core/live.ts /status waiting[].wait, GET /tasks/<T…> wait, takeBack {asked, allowed}, BRIDGE_FEATURES task.takeBack -->
