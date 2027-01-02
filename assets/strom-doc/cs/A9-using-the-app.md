<a id="A9"></a>
# A9 Ovládání aplikace

Kde co v aplikaci Strom je, jak se prvky jmenují a co zůstává člověku. Platí stejně pro člověka, pro čtečku
obrazovky i pro agenta, který stránku čte nástroji prohlížeče. Popisuje aplikaci Strom 3.25.0 a výzkum 1.29.0; hledání ve stromu ([A9.10](#A9.10)) aplikaci 3.36.0 a výzkum 1.41.0; zadávání osob ([A9.11](#A9.11) až
[A9.13](#A9.13)) aplikaci 3.38.0.

<!-- zdroj: dirigent:spec/063-computer-use-usnadnit K1.1, K1.3, K1.4, K1.5 · test/vysledek-063-pruzkum.md kolo 2 (A1–A7) · app:CHANGELOG.cs.md 3.25.0 -->

<a id="A9.1"></a>
## A9.1 Kde co je

Aplikace ukazuje okolí jedné osoby ([A1.3](A1-the-app-in-brief.md#A1.3)). Co se týká osoby, je v nabídce osoby;
co se týká celého stromu, je v liště a v menu **Akce**.

| Úkol | Kde v aplikaci | Pravidlo |
|---|---|---|
| najít osobu nebo cokoli ve stromu | pole **Hledat ve stromu…** v liště (do aplikace 3.35.0 **Hledat osobu...**) | [A9.10](#A9.10), [A4.8](A4-surnames-and-families.md#A4.8) |
| nabídka osoby | klik na kartu osoby, nebo Enter na kartě; na dotykovém zařízení dlouhý stisk karty otevře spodní panel se stejnými akcemi; v režimu prohlížení čtecí detail osoby | [A6.1](A6-views.md#A6.1), [A9.9.1](#A9.9.1) |
| Co ví výzkum o osobě | nabídka osoby → **Výzkum → Co ví výzkum** | [S3.2](S3-what-the-research-knows.md#S3.2) |
| prameny osoby | nabídka osoby → **Prameny** | [A3.6](A3-evidence-in-the-app.md#A3.6) |
| prameny stromu | **Akce → Prameny** | [A3.1](A3-evidence-in-the-app.md#A3.1) |
| upravit osobu | nabídka osoby → **Upravit** | [S2](S2-edits-from-the-app.md), při sledování [A9.3](#A9.3) |
| pohled Mapa a další pohledy | přepínač pohledů v liště; na telefonu, tabletu a v okně do 1024 px dolní lišta a **Více → Pohled** | [A6](A6-views.md), [A9.5](#A9.5) |
| celý strom v řádcích, export CSV a XLSX | **Tabulka** v přepínači pohledů; na telefonu, tabletu a v okně do 1024 px **Tabulka** na dolní liště | [A6.7](A6-views.md#A6.7) |
| seznamy osob (pevné, automatické, pracovní) | **Akce → Seznamy…**; na telefonu **Více → Seznamy** | [A11](A11-lists-of-people.md) |
| výřez portrétu, fotka svazku | úprava osoby → **Vybrat fotku**, **Upravit výřez**; úprava osoby → **Spravovat vztahy** → řádek **Fotka**; od aplikace 3.31.0 i **Portrét z fotky…** v záhlaví úpravy osoby a na stránce osoby bez portrétu, na stránce osoby ⋯ **Změnit portrét…** | [A12](A12-portrait-and-couple-photo.md) |
| sbalit minimapu nebo legendu stromu | ouško nad minimapou; **◯** v legendě | [A9.6](#A9.6) |
| celá obrazovka (telefon a tablet) | **Více → Celá obrazovka**; na iPhonu v Safari **Více → Celá obrazovka…** | [A9.5](#A9.5) |
| pohled nebo Přehled výzkumu v samostatném okně (na počítači) | ⧉ **Otevřít v novém okně** vedle přepínače pohledů; Ctrl+klik (macOS ⌘+klik) na záložku pohledu; ⧉ v liště Tabulky a v hlavičce Přehledu | [A6.8](A6-views.md#A6.8), [S4.1.6](S4-research-from-the-app.md#S4.1.6) |
| podklad mapy | **Zobrazit mapu** u upozornění, že se podklad načítá z openstreetmap.org | [A9.4](#A9.4) |
| místa mimo mapu | stavový pruh mapy → **⌖ Najít N míst na mapě**, **Dohledat ve výzkumu**, **Místa**; ve výzkumu oddíl **Čeká na vyřízení** | [A6.5.2](A6-views.md#A6.5.2), [A6.5.10](A6-views.md#A6.5.10), [R4.5](R4-places.md#R4.5) |
| práce výzkumu | panel výzkumu, **⤢ Otevřít přehled**; menu **Výzkum → Přehled výzkumu** | [S4.1](S4-research-from-the-app.md#S4.1) |
| co čeká na člověka | panel, oddíl **Čeká na vyřízení**; menu **Výzkum → Čeká na vyřízení** | [S4.4](S4-research-from-the-app.md#S4.4) |
| sledování výzkumu | **Sledovat živě**; konec **Ukončit sledování** | [S1.4](S1-connecting-app-and-research.md#S1.4), [A9.3](#A9.3) |
| posílání úprav do výzkumu | **Výzkum → Další → Výzkum u tohoto stromu… → Posílat úpravy** | [S2.2](S2-edits-from-the-app.md#S2.2) |
| pravidla a pojmy | **Akce → Jak Strom funguje** | [A1.7](A1-the-app-in-brief.md#A1.7) |
| zpět na výchozí osobu stromu | ⌂ na začátku **Zaměřeno na**; klávesa H | [A6.1.6](A6-views.md#A6.1.6), [A9.8](#A9.8) |
| akce, která chvíli trvá | stav na tlačítku (kolečko a co se děje); dlouhá akce v oznámení s průběhem | [A9.7](#A9.7) |
| strom jen ke čtení, bez úprav, kontrol a akcí výzkumu | **Akce → Prohlížení**; **Nastavení › Zobrazení stromu › Režim prohlížení pro tento strom**; na telefonu **Více → Prohlížení**; zpět **Upravovat** v liště | [A9.9](#A9.9) |

- **Hranice:**
  - položky výzkumu jsou jen u stromu z výzkumu; tlačítka, která výzkum otevírají, jen na počítači, kde výzkum
    běží ([S3.2](S3-what-the-research-knows.md#S3.2));
  - aplikace se s výzkumem spojí odkazem z terminálu, `strom app` ([S1.2](S1-connecting-app-and-research.md#S1.2)).
- **Ovládání:** jak v tabulce.
- **Platí od:** aplikace 3.25.0 (souhrn; každé místo platí od verze ve svém pravidle); 3.36.0: pole **Hledat ve stromu…**

<!-- zdroj: app:index.html search input (search.placeholder; od 3.36.0 app:cc8fc500 src/ui/search.ts search.placeholderTree) · src/renderer.ts card.onclick → UI.showContextMenu, klávesy Enter/Space · src/ui/bottom-sheet.ts (dlouhý stisk, menu.sectionView) · SPEC.md Long-press → bottom sheet · strings.ts search.placeholder, mobileMenu.more, menu.sectionView, map.tilesNotice, map.tilesNoticeOk, research.stop · cesty z pravidel A3.1, A3.6, A6, A6.5.2, A11 (od 3.30.0, index.html #actions-lists-row, bottom-sheet.ts sheet-lists), A12 (od 3.30.0, app:88859da2 person-modal.ts, 9a47896e relationships-panel.ts; tlačítka otočení fotky přesunuta do editoru), S1.4, S2.2, S3.2, S4.1, S4.4, A1.7 · okna: A6.8, S4.1.6 (app:4b1373a7 src/windows/window-controls.ts) · dolní lišta a Celá obrazovka: A9.5 (app:4b1373a7, commit bb5e4d12) · akce, která trvá: A9.7 (app:2d01dffd src/ui/busy.ts) · režim prohlížení: A9.9 (app:37a1d381 src/ui/browse-mode-ui.ts, src/ui/person-read-ui.ts) -->

<a id="A9.2"></a>
## A9.2 Prvky mají čitelný název

Každý ovládací prvek má název, který přečte čtečka obrazovky i nástroj prohlížeče, který čte stránku. Vzhled se tím
nemění.

- **Hranice:**
  - tlačítka jen s ikonou mají název: zvětšení, filtry, zpět a vpřed, otočení fotky (od aplikace 3.30.0 v editoru
    výřezu portrétu, [A12.1](A12-portrait-and-couple-photo.md#A12.1)), náhled, seznam u hledání osoby
    (**Zobrazit seznam**), propojený soubor, odkaz na zdroj místa (**Otevřít zdroj**) a další;
  - zavřené dialogy a menu se nečtou: nejsou ve stromu přístupnosti ani v tom, co nástroj prohlížeče na stránce
    najde;
  - spodní panel během vysouvání nebere klik ani ťuknutí, aby se netrefila jiná položka;
  - s omezeným pohybem (nastavení systému) se menu, oznámení a spodní panel ukážou bez animace;
  - zašedlá položka se přečte i se svým důvodem, ale nic nespustí ([A9.3](#A9.3)).
- **Ovládání:** nic: platí samo. Omezený pohyb: nastavení systému.
- **Platí od:** aplikace 3.25.0

<!-- zdroj: app:commity c641f7b8 (aria-label ikonových prvků, e2e a11y-names), 76f08f6a + 322b08c3 (zavřené dialogy a menu mimo strom přístupnosti, spodní panel inert při vysouvání, prefers-reduced-motion), 4a8b4fed · strings.ts personPicker.showList, places…dSourceOpen · CHANGELOG.cs.md 3.25.0 „Čtečky obrazovky“ · dirigent:test/vysledek-063-pruzkum.md A1–A3 -->

<a id="A9.3"></a>
## A9.3 Úpravy během sledování výzkumu

Strom, který se sleduje živě, je jen pro čtení ([S1.4](S1-connecting-app-and-research.md#S1.4)). Aplikace ukáže,
proč úprava nejde a jak sledování ukončit.

- **Hranice:**
  - během sledování ukáže nabídka osoby zašedlé **Upravit** s důvodem **Během sledování výzkumu jen ke čtení.**
    a hned pod ním **Ukončit sledování**. Platí na počítači i na telefonu;
  - **Ukončit sledování** v nabídce osoby ukončí sledování stejně jako tlačítko v panelu výzkumu;
  - po ukončení sledování se aplikace hned jednou zeptá **Jak posílat úpravy do výzkumu?**, když se u stromu ještě
    neptala a výzkum běží a úpravy přijímá ([S2.2](S2-edits-from-the-app.md#S2.2)).
- **Ovládání:** aplikace: nabídka osoby → **Ukončit sledování**; panel výzkumu → **Ukončit sledování**.
- **Platí od:** aplikace 3.25.0
- **Od aplikace 3.33.0:** v režimu prohlížení sledování běží dál, ale bez panelu výzkumu; místo nabídky osoby je
  čtecí detail bez **Upravit** a **Ukončit sledování**. Pod řádkem **Prohlížení** stojí **Strom sleduje výzkum.**
  ([A9.9.1](#A9.9.1)).

<!-- zdroj: app:src/ui/context-menu.ts (edit-following disabled + note, live-stop link), src/ui/bottom-sheet.ts (aria-disabled), src/ui/research-sync-ui.ts researchAskSendModeAfterFollow · strings.ts contextMenu.editFollowing, research.stop, treeSettings.askTitle · commity ffed0d42, cc26c35a, cf0352cd · CHANGELOG.cs.md 3.25.0 „Úpravy během sledování výzkumu“ · dirigent:spec/063-computer-use-usnadnit K1.4 · 3.33.0: app:37371241 src/ui/research-ui.ts (isBrowse → live-panel pryč, syncLiveFollow dál), index.html #actions-browse-follow, context-menu.ts větev isBrowse · dirigent:spec/153 K1.3 -->

<a id="A9.4"></a>
## A9.4 Agent v aplikaci

Agent, který aplikaci Strom ovládá, ji ovládá nástroji stránky v prohlížeči, stejně jako ji čte čtečka obrazovky.
Akce výzkumu jdou spolehlivěji příkazem `strom`. Strom nikde nedoporučuje ovládání počítače zapnout
([R12.10](R12-where-the-agent-works.md#R12.10)).

- **Hranice:**
  - nástroje stránky mají vestavěný prohlížeč aplikace Claude a Claude in Chrome. Ovládání počítače v aplikaci Claude
    prohlížeč jen čte (snímek obrazovky): klikat a psát v něm nejde ([R12.10](R12-where-the-agent-works.md#R12.10));
  - most do aplikace Strom agentovi zůstává zavřený: agent pracuje se stránkou, ne s mostem
    ([R12.2](R12-where-the-agent-works.md#R12.2));
  - souhlas s podkladem mapy (**Zobrazit mapu**), otázka **Jak posílat úpravy do výzkumu?** a další volby
    a nastavení člověka zůstávají člověku.
- **Jen metodika:** agent klikne na prvek podle odkazu, který mu dal nástroj hledání na stránce, ne podle souřadnic,
  a počká, až spodní panel dojede, než klikne znovu. Akce výzkumu dělá příkazem `strom` ve své příkazové řádce;
  v aplikaci jen to, co příkaz nemá. Na volbu člověka nekliká: řekne, co na člověka čeká.
- **Ovládání:** nic: platí pokyny ve složce výzkumu (`AGENTS.md`).
- **Platí od:** výzkum 1.29.0; aplikace 3.25.0

<!-- zdroj: research:src/agents/files.ts AGENTS.md „## When you have computer use“ (page tools, click by the reference find gives, never by coordinates, wait until a sliding panel has stopped; Claude's computer use only looks at browsers; research through strom; consent or setting left to the person: map's OpenStreetMap, how edits are sent) · CHANGELOG.cs.md 1.29.0 · src/core/browser.ts + src/core/bridgeguard.ts (most odmítnut) · dirigent:test/vysledek-063-pruzkum.md kolo 1 (úrovně), kolo 2 (klik přes ref z find spolehlivý, klik podle souřadnic během vysouvání trefil jinou položku; souhlas Zobrazit mapu nekliknut; místo mimo mapu v Čeká na vyřízení) · spec/063-computer-use-usnadnit K1.2, K1.3, K1.5 -->

<a id="A9.5"></a>
## A9.5 Dolní lišta na telefonu a tabletu

Na telefonu, tabletu a v okně do 1024 px má aplikace místo přepínače pohledů dolní lištu. Ostatní pohledy a akce
jsou v listu **Více**.

- **Dolní lišta:** **Rodina** | **Potomci** | **＋** (přidat osobu; jen ve stromu, který jde upravit) | **Tabulka** |
  **Více**. Otevřená Rodina, Potomci nebo Tabulka se zvýrazní na liště; otevřený Vějíř, Mapa nebo Časová osa
  zvýrazní **Více**.
- **Více → Pohled:** **Vějíř** | **Mapa** | **Časová osa**. Na telefonu je pod nimi řádek **Výběr**
  ([A6.6.1](A6-views.md#A6.6.1)) v Rodině, Potomcích a Vějíři každého stromu s osobami; v Časové ose, Mapě a Tabulce
  ne. Do aplikace 3.30.0 tam byla volba rodu, jen když ji strom nabízel.
- **Celá obrazovka:** v listu **Více** je **Celá obrazovka**, při celé obrazovce **Ukončit celou obrazovku**.
  Lišty prohlížeče pak nezabírají místo.
  - Nabízí se jen tam, kde prohlížeč celou obrazovku stránce dovolí, a jen v režimu dolní lišty. Telefon otočený
    na šířku ji má jako čtvrtou dlaždici v řádku **Pohled**.
  - Na iPhonu nebo iPadu, kde prohlížeč celou obrazovku stránce nedovolí (Safari na iPhonu), je místo ní
    **Celá obrazovka…** s nápovědou: Strom přidaný na plochu (**Sdílet → Přidat na plochu**) se otevírá bez lišt
    prohlížeče, ale má vlastní oddělené úložiště; strom se do něj dostane exportem a importem. Aplikace spuštěná
    z plochy řádek nemá.
  - Když prohlížeč celou obrazovku odmítne, okno zůstane, jak je.
- **Od aplikace 3.33.0:** list **Více** má řádek **Prohlížení** pod **Vrátit** a **Znovu**. V režimu prohlížení je
  **Prohlížení** první, bez **Vrátit**, **Znovu**, **Strom:**, výzkumu a importu; dolní lišta je bez **＋**
  ([A9.9.1](#A9.9.1), [A9.9.2](#A9.9.2)).
- **Ovládání:** dolní lišta; **Více → Pohled**; **Více → Celá obrazovka**.
- **Platí od:** aplikace 3.28.0 (do 3.27.0 měla dolní lišta místo **Tabulky** **Časovou osu** a Tabulka byla
  ve **Více → Pohled**)

<!-- zdroj: app:4b1373a7 index.html #bottom-bar (bb-view-family, bb-view-descendants, bottom-bar-fab edit-only, bb-view-table, bb-view-more) · src/ui/misc.ts:530–533 (active: table na liště; fan, map, timeline → Více) · src/breakpoints.ts isTabletOrMobile (≤ 1024 px), isPhoneBar, MQ_PHONE_LANDSCAPE · src/ui/bottom-sheet.ts blok 5 (Pohled: fan, map, timeline; rodRow jen isPhoneBar, ne timeline/map/table; fullscreenRow jen isTabletOrMobile, na šířku čtvrtá dlaždice) · src/ui/fullscreen.ts fullscreenOffer (fullscreenEnabled → enter/exit; iOS a ne standalone → ios-hint; jinak nic), toggleFullscreen (odmítnutí: okno beze změny) · src/file-copy.ts isIosDevice · src/pwa.ts isStandaloneDisplay · strings.ts mobileMenu.fullscreen, fullscreenExit, fullscreenIos, fullscreenIosText, menu.sectionView, viewModeSwitch.* · commit bb5e4d12 (dřív bb-view-timeline a v Pohledu Tabulka) · dirigent:spec/082-tester-3.28 K1.1, K1.3 · prace/1112-app-tester-328-telefon · 3.33.0: app:539a937f src/ui/bottom-sheet.ts browseSheetRow, showMoreMenuSheet (browse), index.html body.browse-mode .bottom-bar-fab · dirigent:spec/153 K2.2 -->

<a id="A9.6"></a>
## A9.6 Minimapa a legenda stromu jdou sbalit

Minimapu a legendu stromu jde sbalit, aby nezakrývaly strom. Zařízení si volbu pamatuje pro všechny stromy.
Sbalení není vypnutí: zda se prvek ukazuje vůbec, dál rozhodují nastavení **Minimapa** a **Legenda stromu**.

- **Minimapa** (počítač a tablet, pohledy Rodina a Potomci, když je strom větší než okno):
  - na horní hraně bloku s minimapou je ouško: ⌄ sbalí minimapu (**Sbalit minimapu**), sbalená má ouško se značkou
    minimapy (**Rozbalit minimapu**). S myší je ouško vidět jen při najetí na blok nebo při zaměření klávesnicí,
    na dotyku vždy;
  - sbalená minimapa se skryje a nekreslí; tlačítka přiblížení zůstanou na svém místě;
  - výchozí je rozbaleno. Telefon minimapu nemá.
- **Legenda stromu:**
  - **◯** legendu sbalí do čipu „◯ Legenda“ a čip ji zase rozbalí. Tlačítkem je první část pilulky (při najetí se
    změní na ⌄, **Sbalit legendu**) a v panelu se značkami kartiček celá hlavička „◯ Legenda ⌄“;
  - výchozí je rozbaleno. Tah myší po legendě mimo tlačítko dál posouvá strom;
  - sbalený čip má tečku, když pohled ukazuje druh značky kartičky, který legenda na tomto zařízení ještě rozbalená
    neukázala; čtečka obrazovky čte „Legenda, nová značka“. Po rozbalení tečka zmizí;
  - **telefon** (na výšku i na šířku): legenda je vždy čip. Klepnutí ji otevře jako list zespodu (na šířku jako
    panel vpravo) s nadpisem „◯ Legenda“ a **Hotovo**. Zavře ho **Hotovo**, klepnutí vedle, tažení dolů (na šířku
    doprava) a Esc. Po obnovení stránky se sám neotevře a volbu zařízení telefon nečte ani nepíše;
  - od aplikace 3.30.0 ukazuje legenda vedle prstenců pohlaví i **Značení linií** ve zvoleném tvaru
    ([A6.1.5](A6-views.md#A6.1.5)).
- **Hranice:** bez úložiště prohlížeče (soukromé okno) platí volba do zavření stránky.
- **Ovládání:** ouško nad minimapou; **◯** v legendě, čip „◯ Legenda“. Vypnutí: nastavení **Minimapa**, **Legenda
  stromu**.
- **Platí od:** aplikace 3.28.0
- **Od aplikace 3.31.0:** na telefonu (na výšku i na šířku) **Nastavení** řádek **Minimapa** nemá, protože se tam
  minimapa neukazuje.

<!-- zdroj: app:f5d56ed3 src/ui/minimap.ts readMinimapOpen (strom-minimap-open, výchozí otevřeno), setMinimapFold (ouško jen když je minimapa nabízená), updateMinimap (isMinimapEnabled, mobil a telefon na šířku bez minimapy, STANDALONE_VIEWS, sbaleno: display none, nic se nekreslí) · src/ui/tree-legend.ts readTreeLegendOpen (strom-tree-legend-open, výchozí otevřeno), readTreeLegendSeen / noteTreeLegendSeen (strom-tree-legend-seen), syncTreeLegendFold (tečka, aria-label title + newMark, telefon vždy čip), openTreeLegendSheet (Hotovo = tour.done, klepnutí vedle, tažení 80 px dolů / doprava na šířku, nečte ani nepíše volbu), paměť bez úložiště · src/ui/misc.ts updateLegendMarks (data-marks: story-own, story-other, action, cross) · src/storage-keys.ts TREE_UI_STORAGE_KEYS · index.html .minimap-toggle (hover / pointer coarse), #tree-legend .tree-legend-toggle, pointer-events · strings.ts minimap.title, collapse, expand, settingLabel; legend.title, collapse, expand, newMark; settings legendLabel · app d78ba58b · dirigent:prace/1113-app-drobnosti-1112 · ZADANI_DEV_drobnosti-1112 §2 · 3.31.0: app:8bbd45cb index.html #minimap-setting-row skrytý při max-width 640px nebo telefonu na šířku · dirigent:prace/1122-app-mobil-drobnosti -->

<a id="A9.7"></a>
## A9.7 Akce, která chvíli trvá

Tlačítko nebo odkaz, jehož akce chvíli trvá, ukazuje, že pracuje, a skončí jednou zprávou: povedlo se, nebo proč ne.
Druhé kliknutí mezitím nic znovu nespustí.

- **Hranice:**
  - prvek se zamkne hned po kliknutí. Druhé kliknutí, Enter ani mezerník nic znovu nespustí. Prvek nezešedne,
    drží si barvu i fokus klávesnice a nemění šířku;
  - stav se ukáže až po 120 ms, aby krátké akce neblikaly, a zůstane vidět aspoň 300 ms: kolečko a slova, co se
    děje. Sloveso se změní na „… se…“ (**Poslat** → **Posílá se…**), jinak stojí **Načítá se…**; odkaz do terminálu
    říká **Otevírá se výzkum…** ([S4.5](S4-research-from-the-app.md#S4.5)). Při omezeném pohybu (nastavení
    systému) místo kolečka stojí tři tečky;
  - odkaz v textu a položka nabídky si text nechají a kolečko stojí za ním. Tlačítko jen s ikonou (⋯, ✕) má kolečko
    místo ikony ve stejné velikosti. Akce z nabídky, která se po kliknutí zavře, nechá stav na řádku, ke kterému
    patří (úkol, linie, materiál); bez takového řádku ho nese oznámení;
  - seznam nebo prvek, který se během práce překreslí (dotaz na most každou sekundu), stav drží bez přerušení: nový
    prvek ho má hned, takže mezitím nejde kliknout znovu;
  - úspěch tam, kde výsledek jinak vidět není, ukáže na prvku na 2 s fajfku se slovem (**Zapsáno**, **Uloženo**);
  - neúspěch je věta hned pod prvkem s **Zkusit znovu**. Když prvek mezitím zmizel (zavřené menu nebo dialog),
    řekne totéž oznámení; oznámení o chybě se samo nezavře a má ✕. Okno prohlížeče s hláškou se nepoužívá.
    „Nic se nenašlo“ chyba není: stojí neutrální věta a **Hledat jinak** ([A9.7.4](#A9.7.4));
  - každá akce má časový limit podle toho, na co čeká: dotaz na výzkum 15 s, zápis do výzkumu 30 s, načtení nebo
    poslání stromu 120 s, otevření terminálu 10 s, práce na frontě 30 s, služba na internetu 10 s na dotaz; další
    limity jsou v [A9.7.4](#A9.7.4). Výpočet v prohlížeči limit nemá;
  - na telefonu a tabletu platí totéž. List s nabídkou akcí se po volbě zavře hned a stav nese řádek.
- **Ovládání:** nic: platí samo.
- **Platí od:** aplikace 3.30.0, v celé aplikaci: odkazy do terminálu, **Poslat**, předání stromu výzkumu, načtení
  verze z výzkumu, přepnutí stromu, **Pracovat na frontě…**, **Text všech dotazů**, tlačítka v oznámeních, položky
  nabídek, odkazy a ikony, zápisy do výzkumu ([A9.7.2](#A9.7.2)), výpočty a soubory ([A9.7.3](#A9.7.3)). Do 3.29.0
  měla některá místa vlastní kolečko, jiná nic, a prvek, který pracoval, se ztlumil.
- **Od aplikace 3.38.0 (výzkum 1.43.0):** u načtení verze z výzkumu počítá limit 120 s jen ticho výzkumu; dokud
  výzkum strom skládá, načtení čeká ([S1.4](S1-connecting-app-and-research.md#S1.4)).

<!-- zdroj: app:2d01dffd, 7b69dba9, 574e7ef9, 6ee5a7f7, f63cc742, 3f841191, 1473151c, d2bdabac, c02df469, 6093a386, 58539c82 src/ui/busy.ts (runBusy: zámek 0 ms aria-disabled, BUSY_SHOW_MS 120, BUSY_MIN_MS 300, BUSY_DONE_MS 2000, šířka v jedné buňce .bl, bez ztlumení, konec věta .busy-msg + retry, prvek pryč → toast, BUSY_TIMEOUTS bridge 15 s, write 30 s, tree 120 s, terminal 10 s, queueWork 30 s, network 10 s, local bez limitu; reducedMotion tři tečky) · strings.ts busy.generic, sending, openingResearch, done.written, done.saved, retry · CHANGELOG.cs.md 3.30.0 „Tlačítka, která čekají“ · app:docs/ZADANI_DEV_tlacitka-cekani.md §1, §10, §13.1 (fáze 0–1) · dirigent:prace/1118-app-tlacitka-a · fáze 2–4: app:79a05311 (00fd19b6..2e1ec36f, 727f2fa7) src/ui/busy.ts trailsSpinner (a, .link, menuitem: kolečko za textem), iconOnly (kolečko místo ikony), rowOf (§4: stav na řádku), toastWhenGone, MutationObserver přenos stavu na překreslený prvek (727f2fa7, dřív kontrola co 400 ms); 00852929 jediné .busy-spin, ztlumení pracujících pryč; ZADANI_DEV §4, §5, §10.1, §11.1 · BUSY_TIMEOUTS.satellite 10 s a busy.mainWindowSilent v kódu jsou, ale žádné místo je nepoužívá: nepopsáno (nález) · dirigent:prace/1118-app-tlacitka-b, 1118-app-tlacitka-n1 -->

<a id="A9.7.1"></a>
### A9.7.1 Dlouhá akce: průběh v oznámení

Akce, která trvá déle, ukazuje svůj průběh v oznámení: co se právě děje a jak dlouho to trvá.

- **Hranice:**
  - oznámení s průběhem se ukáže, když akce běží déle než 3 s, nebo když prvek, který ji spustil, zmizel. Má
    název, krok („2 z 5“), od 10 s čas („· 12 s“) a po dvojnásobku obvyklé doby, nejdřív po 20 s, **Trvá déle
    než obvykle.** Úspěch ukáže souhrn s fajfkou na 4 s;
  - **Zrušit** má jen akce, kterou jde opravdu zrušit. Zápis do výzkumu zrušit nejde. Zavření dialogu akci
    nezruší;
  - předání stromu výzkumu ukazuje kroky (**Ukládá se záloha**, **Vytváří se GEDCOM**, **Výzkum přebírá strom**,
    načítání) a dialog jde nechat běžet s **Pokračovat na pozadí**;
  - přepnutí stromu napřed pošle do výzkumu neodeslané úpravy otevřeného stromu (**Před přepnutím se posílají úpravy
    do výzkumu…**), nejdéle 15 s. Když se do té doby neposlaly, strom se nepřepne: **Přepnutí se nepodařilo: úpravy se
    do 15 s neposlaly. Strom zůstal otevřený.** se **Zkusit znovu**;
  - během načtení verze z výzkumu, předání a přepnutí stromu úpravy stromu počkají: pokus o úpravu nic nezmění
    a oznámení řekne proč (**Strom se teď načítá z výzkumu – úpravy půjdou po načtení.**, **Strom se teď přepíná –
    úpravy půjdou po přepnutí.**). Prohlížení a hledání jdou dál;
  - práce po částech ukazuje, kde je: kniha rodu v novém okně **Připravuje se kniha…** s „kapitola 3 z 12“ a v hlavním
    okně oznámení s průběhem; „Vytvořit 3 stromy“ při rozdělení „Vytváří se strom 2 z 3: …“; šifrování všech stromů
    „Šifruje se strom 2 z 5…“; načtení velkého souboru počet osob, které už přečetlo;
  - průběhy dávky, nahrávání snímků, čtení dokumentu, obrazů pramenů a dohledání míst na mapě vypadají stejně: jeden
    pruh, vpravo „k z n“, akce vpravo dole;
  - odchod ze stránky, zatímco se posílá do výzkumu nebo načítá strom, prohlížeč napřed potvrdí. Když se stránka
    zavřela během zápisu, po dalším otevření řekne **Před zavřením se posílalo do výzkumu – výsledek není známý.**
    se **Zjistit**.
- **Ovládání:** aplikace: **Zrušit**, **Pokračovat na pozadí**, **Zjistit**, **Zkusit znovu** v oznámení.
- **Platí od:** aplikace 3.30.0
- **Od aplikace 3.44.0 (výzkum 1.49.0), předání velkého stromu:**
  - velký strom zapisuje výzkum minuty. Okno to řekne a jde zavřít; práce pokračuje. Po novém načtení stránky se
    aplikace na konec předání zeptá výzkumu sama;
  - když výzkum při přebírání přestane odpovídat, aplikace řekne, že zatím neví, jestli strom má, a až výzkum poběží,
    bude předání samo pokračovat;
  - po nepovedeném předání je strom v aplikaci beze změny a není s výzkumem spojený. **Začít výzkum** ho předá znovu do
    téhož výzkumu, který zůstal prázdný. Prázdný výzkum strom s lidmi nikdy nenahradí.

<!-- zdroj 3.44.0: app:cefbec85b, 3d64b578d, 3a6569cb6 · strings.ts adoptLongNote, adoptBackground · research:5717a36b, b07ed641, e2cd4d24 -->
<!-- zdroj: app:2d01dffd, 3f841191, 1473151c, d2bdabac src/ui/toast.ts showProgressToast (ELAPSED_FROM_MS 10 s, TAKING_LONG_MIN_MS 20 s a 2× usualMs, SUMMARY_MS 4000, cancel jen kde jde) · src/ui/busy.ts BUSY_LONG_TOAST_MS 3000 · src/ui/adopt-progress.ts, research-adopt-ui.ts (kroky adoptBackup, adoptGedcom, adoptTaking, loadingTree; adoptBackground) · src/ui/tree-edit-lock.ts (load, adopt, switch; editsWaitLoad, editsWaitAdopt, editsWaitSwitch) · src/ui/busy-leave.ts (beforeunload při send, adopt, load; strom.busy.pending → unknownAfterLeave + findOut) · strings.ts busy.* · app:docs/ZADANI_DEV_tlacitka-cekani.md §2 · fáze 2–4: app:79a05311 src/ui/tree-switch-busy.ts (TREE_SWITCH_SEND_MS 15 s, beforeSwitchSend, switchNotSent, retry) · src/ui/book-ui.ts (nové okno book-window.ts preparingBook, chapterK, showProgressToast) · src/ui/split-ui.ts, split-families-ui.ts creatingTreeK · src/ui/encryption-ui.ts encryptingK · db6f48cd src/ui/in-parts.ts, import-export.ts (GED po částech, počet osob) · de144a3e jeden pruh .bar + .prog „k z n“ (dávka, snímky k úkolu, čtení dokumentu, obrazy pramenů, dohledání míst) · ZADANI_DEV §2.3, §2.6, §2.8, §3.4, §8 -->

<a id="A9.7.2"></a>
### A9.7.2 Zápis do výzkumu, který se ukáže hned

Řádek, přepínač nebo volba, které zapisují do výzkumu, ukážou změnu hned. Dokud ji výzkum nepotvrdí, je u nich vidět,
že se ukládá; odmítnutí změnu vrátí a řekne proč.

- **Hranice:**
  - přesun nebo změna řádku (položka v **Čeká na vyřízení** → **Odesláno** a zpět, přesunutá linie v pořadí) je hned
    na novém místě. Do potvrzení stojí na konci řádku kolečko a „ukládá se“, řádek se neztlumí. Po potvrzení
    značka zmizí, bez fajfky;
  - odmítnutí vrátí řádek na původní místo, podbarví ho na 10 s a v řádku stojí věta s důvodem a **Zkusit znovu**.
    Fokus, který byl v řádku, přejde na větu. Řádek, který mezitím není vidět (zavřený přehled, sbalená sekce),
    řekne odmítnutí oznámením;
  - přepínač, který zapisuje (druhy a hledání dějin, nastavení výzkumu u stromu, **Výzkum zapnutý**), ukáže nový
    stav hned, čárkovaně orámovaný a zamčený. Po 120 ms pod ním stojí **Ukládá se…** (**Zapíná se…**,
    **Vypíná se…**), po 5 s **Čeká na výzkum**. Odmítnutí vrátí přepínač a u něj stojí věta „Nezměněno: <důvod>“
    se **Zkusit znovu**, bez oznámení;
  - **Výzkum zapnutý** čeká na most nejdéle 30 s. Pak se přepínač vrátí a stojí **Výzkum se do 30 s neozval. Je
    potřeba spustit Strom Research.** s příkazem do terminálu a **Zkusit znovu**
    ([S1.9](S1-connecting-app-and-research.md#S1.9));
  - filtr fronty se přepne hned a seznam pod ním říká **Načítají se úkoly…**, dokud nepřijde odpověď;
  - **Vrátit** v oznámení: oznámení nezmizí, ukáže **Vrací se…** a pak „Vráceno.“, nebo „Nevráceno:
    <důvod>“ se **Zkusit znovu**. Druhé kliknutí mezitím nic nespustí.
- **Ovládání:** nic: platí samo. **Zkusit znovu** u věty.
- **Platí od:** aplikace 3.30.0. Do 3.29.0 řekla odmítnutí jen oznámení a přepínač další kliky tiše zahodil.

<!-- zdroj: app:79a05311 src/ui/research-waiting-write-ui.ts (startWaitingRows announce savingRow, endWaitingRows: vrácení, podbarvení 10 s, věta v řádku, sayWaitingRowRefused fokus na větu, řádek mimo → showWaitingRefused toast) · src/ui/research-directions-ui.ts, research-overview-ui.ts savingRow · src/ui/switch-pend.ts (data-pend, aria-busy, aria-disabled, BUSY_SHOW_MS 120, PEND_WAIT_MS 5000 waitingResearch, odmítnutí: přepínač zpět + věta role=alert + retry, bez toastu; uživatelé history-kinds-ui, history-manage-ui, history-ui, person-research-ui, research-live-ui, research-offline-ui, research-tree-settings-ui) · src/ui/research-live-ui.ts START_CONFIRM_MS 30 s, researchLiveTimedOut liveSilent + COMMAND_START + retry · src/ui/research-ui.ts queueLoadingStatus (live.queueLoading) · src/ui/toast.ts (reverting, undone, notUndone, SUMMARY_MS 4000, a901c925 akce oddělené) · strings.ts busy.savingRow, saving, turningOn, turningOff, waitingResearch, notChanged, liveSilent, reverting, undone, notUndone · ZADANI_DEV_tlacitka-cekani §4, §6, §7 · dirigent:prace/1118-app-tlacitka-b (díl 1–2b) -->

<a id="A9.7.3"></a>
### A9.7.3 Výpočet a soubory v aplikaci

Co počítá jen prohlížeč (rozvržení stromu, mapa, kontrola, kniha, export) a co čte nebo ukládá soubor, ukazuje stav
stejně jako akce, která čeká na výzkum. Stav se vykreslí dřív, než výpočet začne, takže okno nevypadá zamrzle.

- **Hranice:**
  - rozvržení stromu (**Ukázat ve stromu**, **Další osoba ›**, volba, která strom překreslí) a mapa celého stromu
    zakryjí plochu překryvem se slovy **Počítá se rozvržení…** nebo **Počítá se mapa…**. Překryv se ukáže po 120 ms
    a zůstane aspoň 300 ms; rychlé přepočty neblikají. **Přehled stromu** má stejné časy;
  - tlačítko, které spustí delší výpočet (kontrola stromu, párování při slučování, export tabulky, plakát), říká, co
    dělá („Kontroluje se 2 400 osob…“, „Analyzuje se…“). U velkého stromu se stav ukáže hned, bez 120 ms;
  - během systémového okna pro výběr souboru (import, záloha, **Přidat soubor**) žádný stav není; prvek je jen
    zamčený proti druhému otevření okna. Zrušený výběr prvek hned uvolní;
  - po výběru stav nese název souboru („Načítá se rodina-horakova.ged…“) a pak počet osob. Soubor, který nejde
    přečíst, končí větou u prvku **Soubor nejde přečíst: není to GEDCOM ani záloha Stromu.** s **Vybrat jiný
    soubor**;
  - uložení do souboru se napřed zeptá systémovým oknem, kam uložit, a stav ukáže až po něm (**Ukládá se záloha…**
    nebo **Ukládá se soubor…** s počtem osob a fotek). Šifrování a odemčení stromu mají vlastní stav (**Šifruje
    se…**, **Odemyká se…**).
- **Ovládání:** nic: platí samo.
- **Platí od:** aplikace 3.30.0. Do 3.29.0 ukazovala stav výpočtu jen některá místa a nečitelný soubor ohlásilo okno
  prohlížeče.

<!-- zdroj: app:79a05311 src/ui/canvas-busy.ts (překryv .canvas-busy, nextPaint, BUSY_SHOW_MS 120, BUSY_MIN_MS 300, layout, mapCalc) · c8f8203e, 0c16ef20 Přehled stromu 120/300 ms, volby vzhledu pod překryvem · src/ui/busy.ts runHeavy (heavy, atOnce 'now') · 71fedb93 Kontrola stromu checkingPeople, fcb108b0 párování merge.analyzing, 095a3499 export tabulky, 24149806 plakát, cea9e4ec odhad knihy · src/ui/file-pick.ts (bez stavu během systémového dialogu, zámek proti dvojímu otevření, zrušení → hned zpět, loadingFile, FileUnreadableError → fileUnreadable + pickOther, bez alertu) · src/ui/encryption-ui.ts exportSaveStep (savingBackup / savingFile + filePeople, filePhotos), encryptingK, unlocking · strings.ts busy.layout, mapCalc, checking, analyzing, loadingFile, fileUnreadable, pickOther, savingBackup, savingFile, encrypting, unlocking · ZADANI_DEV_tlacitka-cekani §8, §9 · dirigent:prace/1118-app-tlacitka-b (díl 4–6b) -->

<a id="A9.7.4"></a>
### A9.7.4 Když výzkum nebo služba mlčí

Místa, která dřív čekala bez konce nebo mlčela, mají limit. Po něm řeknou, co se stalo, a nabídnou **Zkusit znovu**.

- **Hranice:**
  - seznam chybějících snímků, posudek možných duplicit, načtení a zápis dějin a podklady mapy čekají nejdéle 15 s.
    Posudek pak řekne pod hlavičkou skupiny **Výzkum neodpověděl – posudek se nenačetl.**, dějiny „Výzkum
    neodpověděl do 15 s.“, mapa v rohu **Mapové podklady se nenačetly.**, vše se **Zkusit znovu**;
  - hledání místa na internetu čeká 10 s na dotaz a rozliší, proč odpověď nepřišla: **Služba není dostupná (chyba
    sítě).**, „Služba neodpověděla do 10 s.“, nebo **Služba teď odmítá další dotazy (limit dotazů). Další pokus půjde
    později.** Dohledání míst na mapě se pak zastaví s větou a **Zkusit znovu**; zbylá místa nejsou označená jako
    nenalezená;
  - prázdný výsledek hledání není chyba: stojí neutrálně a s **Hledat jinak**;
  - výzkum, který neběží: **Výzkum neběží. Je potřeba spustit Strom Research.**; výzkum, který právě zapisuje jiný
    úkol: **Výzkum teď zapisuje jiný úkol. Další pokus půjde za chvíli.**
- **Ovládání:** aplikace: **Zkusit znovu**, **Hledat jinak**.
- **Platí od:** aplikace 3.30.0. Do 3.29.0 seznam chybějících snímků čekal bez limitu, posudek duplicit bez mostu
  mlčel a hledání místa bez odpovědi řeklo „nenalezeno“.

<!-- zdroj: app:79a05311 src/research-images.ts MISSING_LIST_TIMEOUT_MS 15 s (c69425d0, i pro export) · src/quality-bridge.ts, src/ui/duplicate-verdicts-ui.ts (ea76fa71: 15 s, treeManager.verdictsSilent pod hlavičkou skupiny + retry) · src/history-bridge.ts HISTORY_READ_TIMEOUT_MS 15 s, HISTORY_WRITE_TIMEOUT_MS · src/ui/history-manage-ui.ts, history-ui.ts, history-kinds-ui.ts errTimeout · src/ui/map-tiles.ts TILE_TIMEOUT_MS 15 s, tilesFailed · src/geocode.ts GEOCODE_TIMEOUT_MS 10 s, GeocodeFailure network|timeout|limit · src/ui/busy.ts serviceFailText (errNetwork, serviceTimeout, serviceLimit) · src/ui/places-find-ui.ts (věta ve výsledcích, searchOther), src/ui/map-ui.ts (70d3368b: běh se zastaví, zbylá místa ne „nenalezena“) · strings.ts busy.errOffline, errBusy, errTimeout, errNetwork, serviceTimeout, serviceLimit, searchOther, tilesFailed · ZADANI_DEV_tlacitka-cekani §10.2, §10.3 · dirigent:prace/1118-app-tlacitka-b (díl 7) -->

<a id="A9.8"></a>
## A9.8 Klávesové zkratky

Klávesy hlavního okna aplikace na počítači. Na Macu platí ⌘ místo Ctrl.

| Klávesa | Co udělá | Kde a kdy | Pravidlo |
|---|---|---|---|
| Esc | zavře dialog nebo nabídku navrchu | všude | – |
| Alt+← / Alt+→ | předchozí / další ústřední osoba | mimo Tabulku; v Tabulce skoky přes jména | [A6.7.16](A6-views.md#A6.7.16) |
| Ctrl+F, / | kurzor do **Hledat ve stromu…** (do aplikace 3.35.0 **Hledat osobu...**) | / jen mimo textové pole | [A9.10](#A9.10) |
| Ctrl+S | **Uložit do souboru** | ne u zamčeného stromu a v kopii jen ke čtení | [S8](S8-where-the-data-are.md) |
| Ctrl+Z; Ctrl+Shift+Z nebo Ctrl+Y | **Vrátit**; **Znovu** | mimo textové pole | – |
| Delete, Backspace | smazat ústřední osobu (po potvrzení) | Rodina a Potomci, mimo textové pole; ne u zamčené osoby a ve stromu jen ke čtení | – |
| + nebo =; −; 0 | přiblížit; oddálit; výchozí přiblížení | mimo textové pole | – |
| H | zaměřit výchozí osobu | Rodina, Potomci, Vějíř; mimo textové pole a otevřenou nabídku | [A6.1.6](A6-views.md#A6.1.6) |
| ⌘1 (Mac), Ctrl+1 (Windows, Linux) | totéž co H, i z textového pole | jen když ji prohlížeč aplikaci předá | [A6.1.6](A6-views.md#A6.1.6) |
| Enter na kartě | úprava osoby | karta s fokusem; v režimu prohlížení a v kopii jen ke čtení nabídka osoby | [A9.14](#A9.14) |
| mezerník, klávesa nabídky, Shift+F10 na kartě | nabídka osoby | karta s fokusem | [A9.14](#A9.14) |
| Shift+Enter ve výsledcích hledání | úprava zvýrazněné osoby | **Hledat ve stromu…** | [A9.14](#A9.14) |

- **Hranice:**
  - s otevřeným dialogem platí jen Esc a klávesy dialogu;
  - ⌘1 / Ctrl+1 bere v kartě prohlížeče obvykle prohlížeč (první karta);
  - od aplikace 3.33.0 v režimu prohlížení Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y a Delete či Backspace na kartě nic
    nezmění a ukážou **V režimu prohlížení se strom nemění.** s **Upravovat**; Ctrl+S ve vlastní aplikaci uloží
    do souboru dál ([A9.9](#A9.9));
  - Tabulka, okna a dialogy mají ještě vlastní klávesy, u svých pravidel (například [A6.7.15](A6-views.md#A6.7.15),
    [A11](A11-lists-of-people.md)).
- **Ovládání:** klávesnice; aplikace přehled kláves nemá, zkratku ⌂ uvádí jeho bublina.
- **Platí od:** aplikace 3.30.0 (přehled; každá zkratka platí od verze ve svém pravidle, H a ⌘1 / Ctrl+1 od 3.30.0); 3.36.0: Ctrl+F a / do pole **Hledat ve stromu…**; 3.38.0: Enter, mezerník, klávesa nabídky a Shift+F10 na kartě, Shift+Enter ve výsledcích hledání

<!-- zdroj 3.38.0: app:e63f16f7 src/renderer.ts klávesy karty (Enter úprava, Space, ContextMenu, Shift+F10 nabídka; režim prohlížení a kopie jen ke čtení Enter nabídka), strings.ts tooltipFoot · 7f9e656b src/ui/misc.ts toolbarSearchPicker (tužka edit, Shift+Enter) -->
<!-- zdroj: 3.36.0: app:cc8fc500 src/ui/misc.ts:1551, :1589 (toolbarSearchPicker), strings.ts search.placeholderTree, shortcutAriaTree -->
<!-- zdroj: app:401eaca4 src/ui/misc.ts keydown (Esc a dialogStack; dialog otevřený → return; Alt+←/→ goBack/goForward, v Tabulce ne; Ctrl/⌘+F a „/“ toolbarSearchPicker.focusInput; ⌘S / Ctrl+S saveTreeCopy, ne isViewMode/isLocked; defaultFocusKey H a mod1 + defaultFocusKeyHeld; typing → return; Ctrl/⌘+Z, Shift+Z, Y; Delete/Backspace confirmDelete jen family/descendants, ne isReadOnly, ne isPersonLocked; + = − 0 ZoomPan) · app:b6df0770 spec 111 §6, §8 (přehled v aplikaci ne) · 3.33.0: app:33079eb9 src/ui/misc.ts Delete/Backspace isBrowse → guardEdit, performUndo, performRedo guardEdit -->

<a id="A9.9"></a>
## A9.9 Režim prohlížení

Režim **Prohlížení** ukazuje strom jako hotový rodokmen ke čtení: bez úprav, kontrol a akcí výzkumu. Data stromu se
tím nemění. Režim není ochrana dat, jen jednodušší pohled; žijící chrání ve výstupech ochrana žijících
([S11](S11-protecting-living-people.md)).

- **Hranice:**
  - skryté úpravy: přidat, upravit, smazat a přetáhnout osobu, **＋** na kartách a na dolní liště, **Vrátit**
    a **Znovu**, úpravy domů, pramenů, materiálů a seznamů, import, upuštění souboru, sloučení a v přepínači stromů
    **Nový strom** a **Správa stromů** (zůstávají jen stromy k přepnutí). Formulář úpravy osoby se neotevře;
    úprava řádku v Tabulce otevře čtecí detail ([A9.9.1](#A9.9.1));
  - skryté kontroly a jejich značky: **Kontrola stromu** se neotevře ani klávesou nebo odkazem
    ([A5](A5-tree-check.md)); karty nemají značky stavu údajů, zámku, signálů ani agenta; **Přehled stromu** je bez
    oddílů **Na co se zaměřit** a **Kvalita dat**; Tabulka bez sloupců kontrol ([A9.9.1](#A9.9.1));
  - skryté akce výzkumu: tlačítko a nabídka **Výzkum**, panel výzkumu a každé tlačítko, které něco do výzkumu
    posílá. Co strom od výzkumu už má, zůstává vidět; strom, který výzkum sleduje živě, ho sleduje dál
    ([A9.9.1](#A9.9.1));
  - prázdné karty „?“ (zástupné osoby) se na obrazovce nekreslí. Zůstává jen ústřední osoba a „?“, ze kterého visí
    zobrazené dítě, aby žádná čára nezůstala bez konce. Výstupy (kniha, stránky, export) je mají jako dřív;
  - karty mají stejnou velikost jako v úpravách, takže se rozložení stromu nepohne;
  - klávesa nebo akce, která by strom měnila (Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y, Delete a Backspace na osobě, upuštění
    souboru), nic nezmění a ukáže oznámení **V režimu prohlížení se strom nemění.** s tlačítkem **Upravovat**:
    poprvé hned, pak nejvýš jednou za 5 s ([A9.8](#A9.8));
  - výstupy zůstávají: **Export…**, **Plakát…**, **Kniha rodu**, stránky, uložení a tisk stránky osoby
    a stránky domu, vše s ochranou žijících jako jinde ([S11](S11-protecting-living-people.md)). Tisk z aplikace je
    v režimu prohlížení bez značek kontrol a agenta;
  - zapnutí ani vypnutí není úprava stromu: nezapíše se do historie **Vrátit** a **Znovu** a po **Upravovat** jde
    vrátit, co bylo předtím.
- **Ovládání:** viz [A9.9.2](#A9.9.2); soubor, který se v režimu otevře sám: [A9.9.3](#A9.9.3).
- **Platí od:** aplikace 3.33.0
- **Od aplikace 3.36.0:** režim prohlížení ukazuje spolehlivost údajů. Karty mají značku stavu údajů (i v tisku)
  a její slova jsou ve jménu karty pro čtečku obrazovky; bublina stavu je ke čtení, bez akcí výzkumu. Značky
  zámku, signálů a agenta zůstávají skryté. Štítky spolehlivosti zůstávají v **Prameny** osoby a v pramenu
  ([A9.9.1](#A9.9.1)), ★ a spolehlivost u pramenů stránky osoby taky ([A7.6](A7-book-pages-and-export.md#A7.6)).

<!-- zdroj 3.36.0: app:e6a827c5 src/renderer.ts (značka stavu v režimu prohlížení, aria), index.html (tisk), src/ui/status-tip.ts (bez akcí výzkumu), src/ui/person-sources-ui.ts, src/ui/sources.ts (štítky spolehlivosti) · dirigent:spec/166 C11 -->

<!-- zdroj: app:37a1d381 src/ui/browse-mode-ui.ts (guardEdit, noticeBrowseBlocked NOTICE_GAP_MS 5000, syncBrowseState body.browse-mode), src/data.ts isBrowse, isReadOnly (isFrozen || isBrowse), beginMutation odmítá, saveData a sledování výzkumu přes isFrozen; index.html body.browse-mode (edit-only, toolbar-buttons, research-menu-wrap, add-btn, rel-link-icon, lock-icon, card-status-mark, card-signal*, card-agent*, card-done, bottom-bar-fab) · 33079eb9 klávesy a upuštění (misc.ts keydown guardEdit, research-ui.ts initFileDrop) · 1781fd61 src/layout/pipeline/placeholders.ts (bez „?“ kromě fokusu a „?“ s vybraným dítětem), renderer.ts (velikost karet beze změny) · ae207f3a tree-health-dialog-ui.ts (guardEdit check), tree-overview.ts BROWSE_HIDDEN focus, quality · 9f7f3641 src/ui/browse-screens-ui.ts (beforeprint view-mode-print) · tree-management.ts updateTreeSwitcher (jen stromy) · strings.ts viewMode.blocked, viewMode.edit, viewMode.browseDesc · CHANGELOG.cs.md 3.33.0 „Darovat rodokmen a Prohlížení“ · dirigent:spec/153 K1.1–K1.5 -->

<a id="A9.9.1"></a>
### A9.9.1 Co zůstává ke čtení

Na místě úprav jsou věci ke čtení.

| Místo | V režimu prohlížení |
|---|---|
| klik na kartu, Enter nebo mezerník na kartě, dlouhý stisk; **Detail osoby** ve Vějíři | **čtecí detail osoby** místo nabídky osoby: záhlaví jako na stránce osoby (portrét nebo iniciály, jméno, údaje), první jedna až dvě celé věty vyprávění (nejvýš 220 znaků) s **Číst dál**, rodiče, manžel, manželka nebo partner a děti (klik na jméno zaměří tu osobu) a tlačítko **Stránka osoby**. Pod nimi **Zaměřit**, **Vyprávění**, **Prameny** a **Materiály** s počtem (jen když osoba nějaké má), **Zjistit vztah…**, **Co ví výzkum** (jen když o osobě výzkum něco vede) a řádky, které mění jen pohled (rodiče, sourozenci, děti a další partneři tady, výběr). Bez **Upravit**, **Výzkum ›**, archivů, **Přidat do seznamu**, **Darovat rodokmen…**, značek a kontroly osoby. Na počítači a tabletu plovoucí panel vedle karty, na telefonu list; Esc ho zavře |
| stránka osoby ([A7.6](A7-book-pages-and-export.md#A7.6)) | bez **Upravit**, změny portrétu a výřezu, bez tlačítek výzkumu, **Čeká na vyřízení · N ›**, značky rozdílu proti výzkumu a **Kontrola osoby ›**. Oddíl **Pro badatele** zůstává jako text. Ve vlastní aplikaci zůstává **Darovat rodokmen…** (dárek je nový soubor, strom se nemění). Uložení a tisk jako jinde |
| **Prameny** osoby a stromu, prohlížeč pramene | jen ke čtení: bez úpravy, smazání a přidání pramene, citování, hledání pramene ve výzkumu, přidání výřezu a materiálu, bez obrázků z výzkumu a štítků spolehlivosti; řádek pramene otevře prohlížeč jen ke čtení. **Prameny** v nabídce **Akce** ve vlastní aplikaci i v dárku a souboru HTML ([A9.9.3](#A9.9.3)), jen když strom nějaký pramen má |
| **Vyprávění** | ke čtení: bez schválení konceptu a porovnání nové verze |
| **Co ví výzkum** ([S3.2](S3-what-the-research-knows.md#S3.2)) | rozpory s hodnotami a prameny, hypotézy jako text a prohledané prameny; bez rozhodnutí rozporu, přenechání agentovi, nabídky hypotéz, čekání a fronty |
| nabídka **Akce** (⋯) | v tomto pořadí: **Prohlížení**, **Výročí**, **Seznamy…**, **Materiály**, **Prameny**, **Export…**, **Pro rodinu ›** (**Darovat rodokmen…** jen ve vlastní aplikaci, **Kniha rodu**, stránky, **Plakát…**, **Průlet stromem (TV)…**, [A6.9](A6-views.md#A6.9)), **Přehled stromu**, **Jak Strom funguje**, **Nastavení**. Bez **Strom:** a **Výzkum** |
| Tabulka ([A6.7](A6-views.md#A6.7)) | bez sloupců skupin **Kontroly** a **Spolehlivost a výzkum**, sloupců úplnosti a značek v buňkách; uložený pohled, který je má, je jen nezobrazí a po **Upravovat** je ukáže zase. Řádky ani buňky nejdou upravit, pohled ani pravidlo uložit; sloupce, filtry a řazení jdou měnit jen pro tuto chvíli. Klik na úpravu řádku otevře čtecí detail |
| **Přehled stromu** | hlavička a oddíly kromě **Na co se zaměřit** a **Kvalita dat** |
| Domy, Materiály, Mapa | **Domy**: ⋯ u domu nabídne jen **Stránka domu**, bez otázek a akcí výzkumu, bod domu nejde posunout, **Uložit stránku domu** zůstává; **Materiály**: bez přidání, upuštění, hromadných akcí, třídění agentem a čipů kontroly; **Mapa**: bez hledání a potvrzování poloh a bez **Míst** |
| **Statistiky**, **Výročí**, **Seznamy…**, kniha a stránky | ke čtení a export; kniha bez porovnání vyprávění |
| strom, který výzkum sleduje živě ([S1.4](S1-connecting-app-and-research.md#S1.4)) | sledování běží dál a strom se překresluje; panel výzkumu a značky agenta se nezobrazí. V nabídce **Akce** (na telefonu v listu **Více**) je pod **Prohlížení** tlumená věta **Strom sleduje výzkum.** bez akcí |
| prázdný strom | jen **Strom je prázdný.** a **Upravovat**; bez přidání osoby, importu, ukázky a výzkumu |
| **Nastavení** | bez nastavení výzkumu (**Výzkum na tomto počítači**, **Sledování výzkumu**, volby okraje výzkumu a odkazů pohledu ve **Zobrazení stromu**), **Dějiny v časové ose života**, **Experimentální funkce**, **Uložená pravidla importu**, **Šifrovat data**, **Historie změn** a **Našeptávání duplicit**. Vzhled, jazyk, karty a vějíř zůstávají |

- **Hranice:** na telefonu ve vlastní aplikaci má list **Více** v režimu prohlížení nahoře řádek **Prohlížení**,
  pak to, co strom čte (seznamy, materiály, **Pro rodinu ›**, **Export…**, **Přehled stromu**), **Pohled**,
  **Statistiky** a nastavení; bez **Vrátit** a **Znovu**, **Strom:**, výzkumu a importu ([A9.5](#A9.5)).
- **Ovládání:** jak v tabulce.
- **Platí od:** aplikace 3.33.0
- **Od aplikace 3.36.0:** **Prameny** osoby a prohlížeč pramene mají štítky spolehlivosti i v režimu prohlížení
  ([A9.9](#A9.9)). Čtecí detail osoby má partnery v pořadí sňatků, děti a sourozence podle narození
  ([A6.1.7](A6-views.md#A6.1.7)).

<!-- zdroj 3.36.0: app:e6a827c5 · app:57e4ae9d src/ui/person-read-ui.ts (partnersInMarriageOrder, inBirthOrder) · dirigent:spec/166 C11, N5, C17 -->

<!-- zdroj: app:a39839fe src/ui/person-read-ui.ts (showPersonReadDetail, personReadHeadHtml, storyLead STORY_LEAD_MAX 220, familyHtml, detailAsSheet MQ_MOBILE/MQ_PHONE_LANDSCAPE), src/ui/context-menu.ts getPersonMenuActions větev isBrowse (focus, story, sources, materials, relationship, research-knows, inPlace, rodRows), showContextMenu → showPersonReadDetail, bottom-sheet.ts showPersonBottomSheet(read), keyboard-access.ts, fan-view.ts · 73ab67d1 src/person-page.ts ctx.browse (bez differs, waiting, health, researchItems), person-page-ui.ts (Darovat ve vlastní aplikaci) · 73ab67d1, dbc7bdbe src/ui/sources.ts, person-sources-ui.ts (bez Najít pramen, štítků spolehlivosti, citační lišty), čtečka vyprávění bez schválení a porovnání · 37371241 src/ui/person-research-ui.ts (bez akcí), research-actions-ui.ts, research-ui.ts (sledování běží, bez live-panel), index.html #actions-browse-follow, viewMode.follows · ae207f3a + e8557654 src/ui/table-view/table-columns.ts checkColumn (checks, rel, *Comp), columnKept, table-ui.ts (bez Úplnosti, Pokrytí, uložení pravidla; úprava řádku → detail) · 9f7f3641 tree-management.ts syncBrowseActionsMenu (Výročí · Seznamy · Materiály · Prameny) · 2a20cbd5 isSourcesMenuOffered (i soubor v režimu, vw-file-row) · 42682773 sources.ts sourcesReadOnly (isReadOnly: bez tužky, koše, Přidat pramen, obrázků z výzkumu, řádku rozdělení), showAddSourceModal/showEditSourceModal canEditSources, index.html body.browse-mode #research-menu-row, #actions-tree-wrap, #actions-export-reminder; houses-ui.ts, materials-window.ts, map-ui.ts, story-compare-ui.ts · index.html #vw-empty viewMode.empty, body.browse-mode #settings-modal (research-edge-settings, view-links-settings, history-*, settings-group-research-live, -follow, settings-experiments, merge-rules-row, encryption-toggle, audit-log-toggle, suggest-duplicates-toggle) · 539a937f + 8d026704 bottom-sheet.ts showMoreMenuSheet (browse, readTree, sheet-stats, sheet-browse-follow) · strings.ts viewMode.readMore, personPage.menu, contextMenu.*, treeOverview sekce focus, quality, table skupiny checks, rel · dirigent:spec/153 K1.1–K1.4 -->

<a id="A9.9.2"></a>
### A9.9.2 Zapnout a vypnout

Ve vlastní aplikaci se režim zapíná pro jeden strom a strom si ho pamatuje. Jiný strom se otevře ve svém stavu.

- **Zapnout:** v nabídce **Akce** (⋯) první řádek **Prohlížení** s popisem „Strom jen ke čtení: bez úprav, kontrol
  a akcí výzkumu.“; v **Nastavení › Zobrazení stromu** první řádek **Režim prohlížení pro tento strom** („Platí pro
  strom „…“.“); na telefonu v listu **Více** řádek **Prohlížení** pod **Vrátit** a **Znovu**. Všechna tři místa
  ukazují týž stav. Po zapnutí oznámení **Prohlížení zapnuto – úpravy, kontroly a akce výzkumu jsou skryté.**
- **Stav v liště:** štítek s okem **Prohlížení** a vedle něj **Upravovat**. Klik na štítek otevře bublinu s popisem
  a **Upravovat**. Na telefonu je v liště jen oko; klepnutí otevře list **Prohlížení** s **Upravovat**.
- **Vypnout:** **Upravovat** jedním klikem, bez hesla a bez potvrzení; také řádek **Prohlížení** v nabídce **Akce**,
  v listu **Více** nebo v Nastavení a **Upravovat** v oznámení. Pak oznámení **Úpravy zapnuty.**
- **Hranice:**
  - nenabízí se v ukázkovém stromu (štítek **Ukázka**, [S9](S9-trying-the-sample.md)), který má ukázat i úpravy;
  - přepíná se jen v hlavním okně. Pohled v samostatném okně ([A6.8](A6-views.md#A6.8)) převezme stav hlavního
    okna;
  - v uloženém HTML bez přepínače ([A7.7](A7-book-pages-and-export.md#A7.7)) se nenabízí; takový soubor je jen ke
    čtení, dokud se neuloží do prohlížeče (lišta **Soubor zatím jen ke čtení**).
- **Ovládání:** aplikace: **Akce › Prohlížení**; **Nastavení › Zobrazení stromu › Režim prohlížení pro tento
  strom**; telefon: **Více › Prohlížení**; lišta: **Upravovat**.
- **Platí od:** aplikace 3.33.0

<!-- zdroj: app:37a1d381 src/tree-manager.ts isViewModeTree, setViewModeTree (TreeMetadata.viewMode, mimo historii Zpět), src/ui/browse-mode-ui.ts browseOffered (ne SettingsManager.isReadOnly, ne ukázka treeSampleKind, soubor jen s isBrowseFromFile), setBrowse, leaveBrowse, showBrowseStateBubble (na telefonu showBrowseStateSheet), syncBrowseSettingRow; index.html #actions-browse-row, #view-mode-tree-row, #vw-mode-group, #vw-edit-btn · 539a937f bottom-sheet.ts browseSheetRow (pod Zpět/Znovu, v režimu první), showBrowseStateSheet · src/windows/satellite.ts, window-registry.ts (stav hlavního okna) · strings.ts viewMode.browse, browseDesc, edit, onToast, offToast, settingLabel, settingHint, settingTree, banner, settings.groupTree · dirigent:spec/153 K2.2–K2.4, rozhodnutí 28. 11. -->

<a id="A9.9.3"></a>
### A9.9.3 Dárek a soubor HTML v režimu prohlížení

Aplikace v dárku ([A7.9](A7-book-pages-and-export.md#A7.9)) se otevře v režimu prohlížení vždy, uložené HTML
([A7.7](A7-book-pages-and-export.md#A7.7)) jen se zapnutým přepínačem **Otevřít v režimu prohlížení**.

- **Uvítání** souboru, který rodokmen posílá: **Doplnit, co vím** (přejde do úprav) a hlavní **Prohlížet**
  (zůstane v režimu), pod nimi **Změny zůstanou jen v tomto prohlížeči.**
- **Upravovat** (v liště, v bublině i v oznámení) má u souboru tip **Změny zůstanou jen v tomto prohlížeči.**
  Uloží strom do tohoto prohlížeče jako nový strom bez režimu prohlížení a zapne úpravy (**Úpravy zapnuty. Změny
  zůstanou jen v tomto prohlížeči.**). Když strom z téhož souboru už v prohlížeči je, zeptá se okno
  uložené kopie ([A9.9.5](#A9.9.5)).
- Bublina stavu (na telefonu list) nabízí u souboru navíc **Uložit do tohoto prohlížeče**: strom se uloží
  a režim prohlížení mu zůstane, dokud ho obdarovaný nevypne. Uložený strom se příště otevře ve svém stavu.
  **Přejít na stromapp.info ↗** otevře aplikaci na webu.
- **Hranice:**
  - u souboru se v liště neukazuje **Jen v prohlížeči** ani propojený soubor; nabídka **Akce** nemá **Darovat
    rodokmen…**; **Prameny** v ní jsou ke čtení, když strom nějaký pramen má ([A9.9.1](#A9.9.1));
  - na telefonu má list **Více** u souboru **Statistiky** jako vlastní řádek pod dlaždicemi pohledů;
  - starší dárek a soubor bez přepínače se otevřou jako dřív: jen ke čtení s lištou **Soubor zatím jen ke čtení**
    a s uvítáním **Jen se podívat** / **Doplnit, co vím**.
- **Ovládání:** **Export… › Aplikace i s daty (HTML)**: přepínač **Otevřít v režimu prohlížení** (u celého stromu,
  pohledu, osoby i u všech stromů; ne u rychlého uložení). Do aplikace 3.41.0 je při každém otevření dialogu vypnutý,
  v novější zapnutý; nepamatuje se. **Darovat rodokmen…** přepínač nemá; v kroku **Náhled a vytvořit** stojí u aplikace
  „Aplikace se otevře v režimu prohlížení; úpravy jdou zapnout tlačítkem Upravovat.“
- **Platí od:** aplikace 3.33.0
- **Od aplikace 3.37.0:** značky spolehlivosti u údajů jsou i v režimu prohlížení; bublina značky je bez akcí.
  Uložené HTML a aplikace z Dárku ukazují značky podle souboru, ne podle Nastavení obdarovaného; chráněná žijící
  osoba značku nemá ([S7.11](S7-reliability-and-verification.md#S7.11),
  [S7.11.2](S7-reliability-and-verification.md#S7.11.2)).
- **Od aplikace 3.39.0:** se seznamem osob **Pro obdarované** má lišta **Doporučujeme** (na telefonu řádek
  **Doporučujeme prohlédnout (n)** v listu **Více**): panel doporučených osob a prohlídka po nich
  ([A11.11.5](A11-lists-of-people.md#A11.11.5)). V Dárku stojí u osob vztah k obdarovanému. Pracovní seznamy
  v režimu prohlížení vidět nejsou.
- **Od aplikace 3.40.0:** soubor v režimu prohlížení začne místo uvítání úvodem obdarovaného ([A9.9.4](#A9.9.4)).
- **Aplikace novější než 3.41.0:** **Doporučujeme** má i seznamy domů a materiálů **Pro obdarované** a u každého
  seznamu **Promítnout** ([A11.11.5](A11-lists-of-people.md#A11.11.5)).
- **Aplikace novější než 3.41.0:** soubor se stromem se otevře bez pruhů:
  - volba **Otevřít v režimu prohlížení** je při každém otevření dialogu zapnutá. Rychlé uložení ji nemá a jeho soubor
    se otevře v režimu prohlížení;
  - vypnutá volba: soubor se otevře rovnou k úpravám. Strom se hned uloží do prohlížeče a krátká zpráva řekne, že změny
    zůstanou jen v něm. Když strom z téhož souboru v prohlížeči už je, zeptá se okno uložené
    kopie ([A9.9.5](#A9.9.5));
  - přechod na stromapp.info je v bublině režimu prohlížení a v **O aplikaci**. Pruh má jen soubor z novější verze
    aplikace;
  - soubory uložené starší aplikací se nemění.
- **Výročí v souboru (aplikace novější než 3.41.0):** v režimu prohlížení se jednou denně po zavření úvodu ukáže karta
  **V tento den** a v ⋯ je počet dnešních výročí. Jestli se připomínají i úmrtí, určí u nově vytvořeného dárku jeho
  autor; u exportu HTML a staršího dárku ten, kdo soubor čte.
- **Výročí jen blízkých osob (aplikace novější než 3.41.0):** **Nastavení → Upozornění → Jen příbuzní výchozí osoby
  a jejich partneři** (výchozí vypnuto) omezí seznam **Výročí**, kartu **V tento den**, číslo v nabídce i výročí
  v **Přehledu stromu**. Platí ve vlastní aplikaci; soubor a dárek volbu nemají a ukazují výročí všech:
  - zůstanou pokrevní příbuzní výchozí osoby stromu ([A6.1.1](A6-views.md#A6.1.1)) v jakémkoli stupni a jejich
    partneři; svatba, když je aspoň jeden z páru pokrevní příbuzný;
  - strom bez **Konkrétní osoby** (i s **Naposledy zobrazenou**), nebo když ta osoba ve stromu už není, ukazuje výročí
    všech a Nastavení to řekne;
  - ostatní stromy v kartě **V tento den** se řídí každý svou výchozí osobou;
  - když v seznamu nic nezbude, okno řekne, kolik výročí vzdálenějších osob je skrytých, a nabídne **Otevřít
    Nastavení**.

<!-- zdroj: app:78bdac63 src/ui/encryption-ui.ts (exportViewMode), strings.ts exportHint, offToastLocal, localOnly, goOnline -->
<!-- zdroj 3.39.0: app:da1e3412, 3b635a9e src/ui/person-list-alert-ui.ts (recommend jen isBrowse), src/gift-alerts.ts relations · strings.ts lists.alert.recommend, recommendRow · dirigent:spec/189 K1.7 -->
<!-- zdroj 3.37.0: app:001ec1a6 (režim prohlížení: značky jako v úpravách, bublina bez akcí), app:3ccfe6ca DataManager.fileReliability, app:c87c1c87 DataManager.fileShielded · dirigent:spec/167 §4 -->
<!-- zdroj: app:37a1d381 src/types.ts EmbeddedDataEnvelope.viewMode, src/data.ts handleEmbeddedData browseFromFile, importAllEmbeddedTrees keepBrowse · 539a937f src/export.ts buildFocusAppBlob (viewMode: true vždy), exportApp, exportFocusAsApp, exportAllAsApp viewMode · src/ui/encryption-ui.ts setupExportViewMode (jen html a ne quick, vždy aria-checked false), readExportViewMode · src/ui/import-export.ts · src/ui/gift-tree-ui.ts review.appBrowse (část app) · src/ui/share-ui.ts syncShareWelcomeBrowse · src/ui/app-mode.ts initViewMode (isBrowseFromFile → bez showViewModeBanner), stayWithFile (showExistingExportDialog), importAsNew · src/ui/browse-mode-ui.ts leaveBrowse, saveBrowseFileHere, showBrowseEditHint · index.html body.browse-mode.browse-file (#unsaved-copy-indicator, #file-link-indicator) · 2a20cbd5 tree-management.ts isSourcesMenuOffered + vw-file-row (Prameny i v souboru), bottom-sheet.ts showMoreMenuSheet sheet-stats (viewMode && browse), index.html body.view-mode.browse-file .vw-file-row · strings.ts viewMode.exportSwitch, exportHint, localOnly, offToastLocal, saveHere, goOnline, banner, share.welcomeBrowse, welcomeEdit, welcomeView, giftTree.review.appBrowse, viewMode.existingTitle · dirigent:spec/153 K2.1, K2.3 · app:98710e09 -->

<a id="A9.9.4"></a>
### A9.9.4 Úvod obdarovaného

Soubor v režimu prohlížení (aplikace z Dárku, uložené HTML s **Otevřít v režimu prohlížení**) se při prvním otevření
ukáže v okně dřívějšího uvítání jako úvod: co strom nabízí a kde začít.

- **Obsah:** nahoře doporučené seznamy s prohlídkami a s **Promítnout** ([A11.11.5](A11-lists-of-people.md#A11.11.5));
  pak **Na co se podívat**: mapa (strom má místa), časová osa (strom má roky), domy (strom má dům s číslem), vějíř
  osoby v zaměření a přehled stromu s největšími rody, každé s **Ukázat ›**, které úvod zavře a pohled otevře;
  **Jak číst strom** s malými kartami osoby v zaměření a jejích rodičů; **Co tu jde** (**Osoba**, **Hledat** s
  **Ukázat ›**, **Fotky a dokumenty**, **Pro rodinu**). Pod tlačítky jak se strom posouvá, že se tu nic omylem nezmění
  a kde zůstanou změny, s odkazem do nápovědy; v souboru z Dárku i **Úvodní stránka balíčku ›**.
- **Tlačítka:** hlavní **Prohlížet**. Se jménem nebo vzkazem dárce má úvod hlavičku uvítání (dárce, vzkaz) a navíc
  **Doplnit, co vím** ([A9.9.3](#A9.9.3)). Odpověď, novější verze a strom, který už v prohlížeči je, mají dál své
  dialogy.
- **Jednou:** že byl úvod vidět, si prohlížeč pamatuje pro soubor (podle jeho exportu, jinak podle adresy); když
  prohlížeč nic uložit nedovolí, ukáže se úvod pokaždé. Odkaz s `#tour=` jde rovnou do prohlídky, s `#play=` do
  průletu, bez úvodu, a úvod za viděný nepočítá ([A11.11.6](A11-lists-of-people.md#A11.11.6)).
- **Znovu:** menu **Akce** (⋯) má v režimu prohlížení řádek **Úvod**, se jménem nebo vzkazem dárce **Úvod a vzkaz**;
  v souboru jako první řádek, ve vlastní aplikaci hned pod přepínačem režimu prohlížení. Dále je v bublině oka a na
  telefonu v listu stavu pod **Upravovat** a v listu **Více** u **Doporučujeme prohlédnout**. Znovu otevřený úvod má
  **Zavřít** a ×, nikdy **Doplnit, co vím**; po zavření se vrátí fokus tam, odkud se otevřel.
- **Telefon:** úvod na celou obrazovku, tlačítka vedle sebe dole, vzkaz sbalený na 4 řádky s **Celý vzkaz**; tlačítko
  Zpět ho zavře. Na šířku dva sloupce. Na dotykovém zařízení cíle aspoň 44 px.
- **Hranice:** jen v režimu prohlížení; v úpravách řádek **Úvod** v menu není.
- **Ovládání:** soubor v režimu prohlížení; **Akce** (⋯) → **Úvod** / **Úvod a vzkaz**; na telefonu **Více**.
- **Platí od:** aplikace 3.40.0

<!-- zdroj: app:06caefdd src/browse-start.ts (model: seznamy, mapa jen s místy, časová osa s roky, domy s domem s číslem, vějíř, přehled; viděno podle exportId, jinak adresy, localStorage, jinak sessionStorage, odmítnuto obojí = pokaždé; tourHashScope), src/ui/browse-start-ui.ts (okno uvítání, Prohlížet hlavní, Doplnit, co vím jen s podpisem nebo vzkazem, Zavřít při znovuotevření, nápověda, coverHome jen na file:), src/ui/share-ui.ts (odpověď, novější verze, existující strom beze změny) · app:679f9aac (⋯ Úvod / Úvod a vzkaz jen v režimu prohlížení, v souboru první řádek, ve vlastní aplikaci pod přepínačem; Více, bublina oka, list stavu; Zavřít a ×, fokus zpět; telefon ≤ 640 celá obrazovka, vzkaz 4 řádky, Zpět zavře; na šířku dva sloupce; 44 px) · test browse-start.test.ts, browse-intro-menu.test.ts · strings.ts browseStart.* (secLook, secRead, secCan, show, personTitle, searchTitle, mediaTitle, familyTitle, help, fullMessage, menuIntro, menuIntroMsg, coverHome), share.welcomeBrowse, welcomeEdit · CHANGELOG.cs.md 3.40.0 „Darování rodokmenu“ · dirigent:prace/1221-app-darek-pruvodce (ZADANI_DEV_uvod-obdarovaneho.md) -->

<a id="A9.9.5"></a>
### A9.9.5 Soubor otevřený znovu: uložená kopie

Úpravy v dárku a v souboru HTML se ukládají do kopie stromu v prohlížeči, soubor sám se nemění. Když se tentýž soubor
otevře znovu, okno **Tento strom už je v prohlížeči uložený** se zeptá, se kterým stromem pokračovat.

- **Kdy se okno ukáže:** po otevření souboru, ze kterého už je v tomto prohlížeči uložený strom, a po **Upravovat**
  v něm. Soubor s odpovědí na vlastní sdílený strom nabídne místo toho sloučení.

| Volba | Co udělá | Uložená kopie |
|---|---|---|
| **Pokračovat v uložené kopii** (hlavní) | otevře strom i s úpravami | pokračuje se v ní |
| **Prohlédnout strom ze souboru** | ukáže strom tak, jak byl poslán, jen ke čtení | beze změny |
| **Začít znovu ze souboru…** | nahradí kopii stromem ze souboru a otevře ho | předtím se uloží její záloha |

- **Hranice:**
  - věta „Kopie byla upravena …“ s datem je v okně, jen když kopie má něco, co by nahrazení ztratilo: jiný údaj,
    pramen, fotku, soubor, seznam nebo uložený pohled. Když čas úpravy není známý, okno říká „Kopie se od souboru
    liší.“;
  - úprava vzatá zpět, pouhé prohlížení, výsledky kontroly stromu ani jiné uložení týchž fotek se nepočítají. Co nejde
    porovnat (zamčená kopie, která už byla upravená), bere aplikace raději jako změněné;
  - **Začít znovu ze souboru…** se u změněné kopie nejdřív zeptá (**Nahradit kopii**), u nezměněné ji nahradí hned.
    Záloha **Před importem** vznikne v obou případech, i s vypnutými automatickými zálohami: **Správa stromů**, nabídka
    stromu, **Zálohy** ([S6.5](S6-tree-from-another-program.md#S6.5));
  - zašifrovaná kopie se před otevřením i nahrazením nejdřív odemkne;
  - dokud se kopie nenačte, zůstává soubor jen ke čtení. Když načíst nejde, zůstane zobrazený soubor;
  - Esc a × okno zavřou, soubor zůstane otevřený k prohlížení a kopie se nezmění.
- **Příklad:** Marie Vlková dostala dárek s rodokmenem a doplnila v něm datum. Při dalším otevření souboru okno řekne
  „Kopie byla upravena …“; **Pokračovat v uložené kopii** otevře strom i s doplněným datem.
- **Ovládání:** jen v souboru: okno samo po otevření, nebo **Upravovat**.
- **Platí od:** aplikace 3.44.0. Do aplikace 3.43.0 se okno jmenovalo **Strom již existuje**, volby **Zobrazit uloženou
  verzi**, **Zobrazit vloženou verzi** a **Aktualizovat úložiště**, a změnu mohlo hlásit, i když se nic neupravilo.
  Soubor uložený starší aplikací má dál dřívější okno.

<!-- zdroj: app:4078d9b71 src/stored-copy.ts sameStoredCopy, KEPT_BY_THE_APP, comparable · src/data.ts storedCopyChanged, importFromViewMode update (createSnapshot pre-import vždy), getExistingTreeFromExport · src/ui/app-mode.ts showExistingExportDialog, viewStoredVersion, viewEmbeddedVersion, updateStoredVersion, stayWithFile, initViewMode (ne u odpovědi) · app:3cf058f88 src/data.ts switchToStoredVersion, isLeavingFile · index.html #existing-export-modal · strings.ts viewMode.existingTitle, existingMessage, viewStored, viewEmbedded, startAgain, copyEdited, copyDiffers, startAgainConfirm, startAgainOk · dirigent:prace/1230-app-darek-ulozena-kopie -->

<a id="A9.10"></a>
## A9.10 Hledání ve stromu

Pole **Hledat ve stromu…** v liště (na úzké liště **Hledat…**) hledá ve všem, co strom má, a nalezené ukáže pod
polem ve skupinách podle typu. Osoby hledá jako dřív podle jména ([A4.8](A4-surnames-and-families.md#A4.8)); výběr
osoby v dialozích zůstává **Hledat osobu…**.

- **Prázdné pole** ukáže „Hledá v osobách, vyprávěních, poznámkách, domech, pramenech…“, řádek „Víc slov = všechna.
  "Spojení" v uvozovkách.“ a seznam osob jako dřív.
- **Skupiny** jdou vždy v tomto pořadí; prázdná skupina se neukáže:

  | Skupina | Co prohledá |
  |---|---|
  | **Osoby** | jména (i jméno a příjmení po sňatku, další tvary jména a tvary příjmení), narození a úmrtí (datum, místo, adresa), příčinu úmrtí, dům, otevřenou otázku, REFN, povolání, události (vlastní název, datum, místo, hodnota), sňatky (datum a místo), roli kmotra nebo svědka u cizí události a lidi u vlastních událostí; zástupné osoby ne |
  | **Domy** | název, jméno, čísla (i starší číslo spojeného domu) a „obec číslo“, jako hledání domů ([S10](S10-houses.md)) |
  | **Vyprávění** | název a text vyprávění osoby nebo svazku |
  | **Poznámky** | poznámky osoby, událostí (ne povolání), svazku a jeho událostí a poznámku autora vyprávění |
  | **Svazky** | místo začátku a konce, adresu, oba partnery a události svazku |
  | **Prameny** | název, archiv, signaturu, folio, odkaz, poznámku, přepis, čtení, text a autora z GEDCOM a popisky výstřižků |
  | **Materiály** | název, jméno souboru a popis; odstraněné ne |
  | **Hypotézy a rozpory** | výzkum ve stromu: hypotézy (název, poznámka, rozhodnutí, názvy verzí, číslo H…), rozpory (název, hodnoty, rozhodnutí, číslo X…), prohledané a čekající |
  | **Místa** | jména a další názvy místa, proč, co chybí, nedohledaná místa a název pramene |
  | **Linie a seznamy** | linie výzkumu a seznamy osob podle názvu |
  | **Ve výzkumu** | záznamy výzkumu přes most ([S4.7](S4-research-from-the-app.md#S4.7)) |

- **Dotaz:**
  - velká a malá písmena ani diakritika nerozhodují; ß = ss, ł = l, đ = d, ø = o, æ = ae, œ = oe;
  - slova se dělí mezerou, čárkou a středníkem; víc slov = všechna musí být v jednom objektu, v jakýchkoli polích;
  - spojení v uvozovkách ("…", „…“, “…”) musí stát celé v jednom poli; neuzavřené uvozovky platí do konce dotazu;
  - číslo osoby, hypotézy nebo rozporu najde objekt podle čísla i jako text: P12 je totéž co P0012 (stejně H…, X…);
  - osoby se hledají od prvního znaku podle [A4.8](A4-surnames-and-families.md#A4.8), domy od tří znaků. Ostatní
    typy až když má dotaz slovo aspoň ze tří písmen nebo číslic, spojení v uvozovkách nebo číslo P…, H… či X…;
    do té doby stojí pod osobami „Další typy od 3 znaků“.
- **Osoby:** nejdřív osoby nalezené podle jména, jak je řadí [A4.8](A4-surnames-and-families.md#A4.8); za ně se
  připojí osoby, které dotaz najde jen v jiných polích, s polem a úryvkem. Když strom jde upravovat, mají
  **Upravit ›**.
- **Pořadí uvnitř skupiny:** nejdřív nalezené podle čísla, pak podle toho, kolik slov dotazu je v názvu (jménu),
  pak abecedně.
- **Úryvek:** nejvýš 120 znaků textu z pole, kde dotaz stojí, začíná na začátku slova zhruba třetinu délky před
  shodou, „…“ tam, kde text pokračuje, shody zvýrazněné.
- **Seznam pod polem:**
  - hlavička skupiny „Osoby · 12“; skupina ukáže 5 osob, z ostatních typů po 3. **Zobrazit vše (n)** otevře panel
    **Výsledky hledání** jen s tímto typem ([A9.10.1](#A9.10.1));
  - když dotaz najde jen osoby, seznam je bez skupin jako dřív (celý, po 50 řádcích);
  - pata **Všechny výsledky (n) ›**, když seznam něco zkrátil nebo skryl;
  - „Hledá se dál…“, dokud další skupiny přicházejí; nic: „Nic nenalezeno pro „Horák mlýn““;
  - čtečka obrazovky uslyší 500 ms po dohledání počet: „12 osob · celkem 20“.
- **Typy:** nad seznamem čipy **Vše** a typy, které dotaz našel (když je dotaz dost dlouhý a něco našel, nebo když
  je volba zapnutá).
  - klik typ zapne nebo vypne; vypnutí posledního vrátí **Vše**. Volba platí pro seznam i panel, jen v paměti;
  - platí, dokud se hledání nezavře: × v poli, Esc v prázdném poli, **Zrušit** na telefonu, smazaný dotaz;
  - u pole je odznak „2 typy“ s tipem „Hledá se jen v typech: …“;
  - když volba skryje vše: „Ve zvolených typech nic. V ostatních: 4“ a **Hledat ve všech typech**;
  - bez typu Osoby je tlačítko filtrů vypnuté („Filtry platí pro osoby“).
- **Rozsah hledání** ([A4.8.2](A4-surnames-and-families.md#A4.8.2)) zúží osoby, svazky, vyprávění, poznámky
  a výzkum ve stromu na objekty osob v rozsahu; domy, prameny, materiály, místa a seznamy ne. Prázdný výsledek
  v rozsahu řekne, co je v celém stromu („V přímé linii nic. V celém stromu: 3 osoby, 1 poznámka.“), s **Hledat
  v celém stromu**.
- **Hranice:**
  - hledá se v tom, co otevřený strom má. Kopie (soubor HTML, dárek) nese ochranu žijících už ve svých datech:
    chráněná osoba se v ní nenajde podle ničeho, co kopie skryla ([S11.2](S11-protecting-living-people.md#S11.2));
  - v kopii jen ke čtení a v režimu prohlížení ([A9.9](#A9.9)) hledání funguje, jen nic neupravuje
    ([A9.10.2](#A9.10.2)); skupina **Ve výzkumu** tam není;
  - rejstřík hledání se staví po změně dat, při prvním vstupu do pole, po 1000 objektech (na telefonu po 500).
- **Ovládání:** pole **Hledat ve stromu…** v liště; klávesy / a Ctrl+F ([A9.8](#A9.8)); šipky a Enter v seznamu.
  Na telefonu hledání zavře **Zrušit**.
- **Platí od:** aplikace 3.36.0
- **Od aplikace 3.44.0:** při psaní se hned ukazují osoby. Ostatní nálezy včetně domů a výzkumu přibudou pod nimi po
  krátké pauze v psaní; další písmeno je zastaví. Řádky, které už v seznamu stojí, se neposunou. Domy se hledají i podle
  kratšího dotazu než tři znaky („čp. 9“).

<!-- zdroj 3.44.0: app:4a35bce5c, 46be8629b -->
<!-- zdroj: app:cc8fc500 src/fulltext/fulltext-index.ts (hlavička: pole osob, poznámek, svazků; FT_TYPES pořadí; kopie nese ochranu; dávky 1000/500 isPhoneBar) · src/fulltext/fulltext-query.ts parseQuery, ftQueryReady (FT_MIN_WORD 3, fráze, číslo) · src/fulltext/fulltext-fold.ts foldText (ß, ł, đ, ø, æ, œ) · src/fulltext/fulltext-search.ts matchFtDoc (byNumber), sortScored (číslo, titleScore, collator) · src/fulltext/fulltext-snippet.ts FT_SNIPPET_MAX 120 · src/fulltext/fulltext-choice.ts (paměť volby typů, kdy končí) · src/person-picker.ts renderFt (osoby filterAndSort + připojené z rejstříku, domy findHousesByQuery, FT_NARROWED), drawFt (5 osob, 3 ostatní, Zobrazit vše, Všechny výsledky, Hledá se dál, typesNone, min3, nothing, narrowElsewhere) · src/house-search.ts findHousesByQuery (≥ 3 znaky, nejvýš 5) · src/ui/search.ts (placeholderTree, filtersPersonsOnly :276, cancelSearch → setFtTypes(null)) · src/ui/misc.ts:1551, :1589 (Ctrl+F, /) · strings.ts search.placeholderTree, placeholderShort, shortcutAriaTree, fulltextHint, fulltextSyntax, filtersPersonsOnly, search.ft.* (group, groupHead, more, all, pending, edit, allTypes, typesNone, searchAllTypes, typesBadge, typesBadgeTitle, min3, nothing, narrowElsewhere, resultsSummary), searchScope.searchWhole · commity 236607e3, a17c8a01, d6cb45af, e9c93ef5, 8f94709f, 7cf0694d, 083bcddb, a4775428, ae50c9df, 575bc8d5, 62c535c6 · CHANGELOG.cs.md 3.36.0 „Hledání v celém stromu“ · dirigent:spec/165 §1–§6 -->

<a id="A9.10.1"></a>
### A9.10.1 Panel Výsledky hledání

**Všechny výsledky (n) ›** a **Zobrazit vše (n)** otevřou panel **Výsledky hledání** se všemi nalezenými řádky.

- Panel má vlastní pole s dotazem, čipy typů (tatáž volba jako v seznamu) a podnadpis „„Horák mlýn“ · 14 nálezů“.
  Řádky se kreslí po 50. Rozsah hledání z lišty platí i tady.
- **Výsledky do seznamu ›** uloží nalezené osoby jako seznam osob ([A11.5](A11-lists-of-people.md#A11.5)). Není
  vidět bez nalezených osob, když typ Osoby není zvolený, a když seznamy nejdou měnit.
- Otevření výsledku panel zavře ([A9.10.2](#A9.10.2)); dotaz zůstane.
- **Ovládání:** **Esc**, **×** nebo **Zavřít** vrátí kurzor do pole v liště. Na telefonu je panel přes celou
  obrazovku.
- **Platí od:** aplikace 3.36.0

<!-- zdroj: app:cc8fc500 src/ui/fulltext-results-ui.ts showFtResults (panelTitle, panelSub, ft-results-query, FT_PANEL_BATCH 50, toolbarScopeIds), :97 ft-results-tolist (search.toList + ›; skryté bez osob, bez typu person, seznamy jen ke čtení), closeFtResults (focus zpět, ne na telefonu) · strings.ts search.ft.panelTitle, panelSub, search.toList, buttons.close · dirigent:spec/165 §3 -->

<a id="A9.10.2"></a>
### A9.10.2 Kam vede výsledek

Klik na výsledek (nebo Enter) otevře objekt tam, kde text stojí. Seznam se zavře a dotaz zůstane, takže jde otevřít
další výsledek.

| Výsledek | Kam vede |
|---|---|
| osoba | zaměří osobu v pohledu jako dřív (řádek Tabulky, mapa, karta ve stromu) |
| osoba, **Upravit ›** | editor osoby s polem, kde text stojí, podbarveným asi 2,5 s; sňatek otevře panel vztahů, událost editor události |
| vyprávění | okno vyprávění se zvýrazněnou shodou |
| poznámka | pole poznámky v editoru vlastníka; poznámka události svazku editor události, poznámka autora vyprávění oddíl **Z čeho text vychází** |
| svazek | editor události svazku nebo panel vztahů |
| pramen | editor pramene s podbarveným polem (přepis rozbalený) |
| materiál | podrobnosti s podbarveným popisem, jinak prohlížeč obrázku, jinak vlastník |
| hypotéza, rozpor | **Co ví výzkum** u hypotézy nebo rozporu |
| místo | správce **Místa** |
| linie, seznam | okno linie; seznamy osob |

- **Hranice:** kde strom nejde měnit (kopie jen ke čtení, režim prohlížení, zařízení jen ke čtení), se nic
  neupravuje: údaj osoby otevře stránku osoby se zvýrazněnou shodou, pramen jeho prohlížeč. Zvýraznění v okně
  vydrží, dokud je okno otevřené.
- **Platí od:** aplikace 3.36.0

<!-- zdroj: app:cc8fc500 src/ui/fulltext-reveal.ts (hlavička: osoba fokus / Upravit na poli, vyprávění markFound, poznámka v editoru vlastníka, pramen editor nebo prohlížeč, materiál, výzkum v Co ví výzkum, místo, linie a seznam; kde strom nejde měnit: stránka osoby, prohlížeč pramene; FT_FLASH_MS 2500) · src/ui/search.ts openFtHit · strings.ts search.ft.edit · dirigent:spec/165 §5 -->

<a id="A9.11"></a>
## A9.11 Přidat rodiče, partnera, dítě nebo sourozence

Dialog **Přidat rodiče**, **Přidat partnera**, **Přidat dítě** a **Přidat sourozence** (z nabídky osoby, z karty
a z okna **Vztahy: {jméno}**) zapíše novou osobu, nebo propojí osobu, která už ve stromu je (**Propojit existující
osobu**).

- **Zavření s vyplněnými údaji:** ×, **Zrušit** i Esc se zeptají jako úprava osoby: **Neuložené změny** („Údaje
  osoby mají neuložené změny.“) s **Zůstat**, **Zahodit změny** a **Přidat** (při propojení **Propojit**). Počítá se
  jméno, příjmení, datum a místo narození a úmrtí, zaškrtnuté úmrtí a při propojení vybraná osoba; předvyplněné
  pohlaví a druhý rodič ne. Esc při otevřeném dotazu vrátí do dialogu. Bez vyplněného se dialog zavře hned.
- **Enter** přejde na další pole: jméno, příjmení, pohlaví, datum a místo narození, datum a místo úmrtí. V posledním
  viditelném poli osobu přidá. Klávesnice telefonu má na klávesě Enter „další“, v posledním poli „hotovo“.
- **Pohlaví:** přepínač **Muž** / **Žena** / **Neznámé**. Dokud ho nikdo nezvolí, nastaví se podle křestního jména
  a vedle stojí „odhadnuto podle jména“, nebo „podle jména nejde odhadnout“ (jméno obou pohlaví, jméno mimo seznam
  jmen aplikace). Rozhoduje první slovo jména. Vlastní volba odhad ukončí. Odhaduje se jen při ručním zadání (dialogy
  **Přidat…**, úprava nové osoby), nikdy při importu, ve výzkumu, v Tabulce ani u uložené osoby. První osoba stromu má
  pod pohlavím „Pohlaví pomůže doplnit partnera a příjmení po sňatku.“
- **Předvyplněné příjmení a místo narození** podle rodiny, s poznámkou pod polem, odkud jsou:

  | Kdo | Příjmení | Místo narození |
  |---|---|---|
  | dítě | otce, bez něj matky, v tvaru pro pohlaví dítěte („podle otce, ženský tvar“) | místo sňatku rodičů, jinak místo narození nejmladšího sourozence |
  | otec | dítěte („podle dítěte“) | – |
  | sourozenec | osoby („podle sourozence“) | jako u dítěte |
  | matka, partner | nepředvyplní se; pole je **Rodné příjmení** | – |

  × **Zrušit předvyplnění** pole vyprázdní natrvalo; přepsaná hodnota se už nepředvyplní. Samotné předvyplnění není
  neuložená změna.
- **Propojit existující osobu** je textový odkaz v patičce dialogu.
- **Přidat a další dítě** / **Přidat a dalšího sourozence** (i Ctrl+Enter, na Macu ⌘+Enter): osoba se uloží jako
  vlastní krok **Zpět** a dialog zůstane otevřený s příjmením, místem a druhým rodičem; nahoře stojí „Přidáno: …“.
  Na telefonu je hlavní tlačítko nahoře, pod ním vedle sebe **Přidat a další dítě** (**Přidat a dalšího sourozence**),
  odkaz **Propojit existující osobu** a **Zrušit**.
- **Dvojče předchozího dítěte** (jen **Přidat dítě**) převezme datum a místo narození předchozího dítěte: dítěte
  přidaného v tomtéž dialogu, jinak naposledy narozeného dítěte páru s datem narození. Vypnuté vrátí, co v polích
  bylo.
- **Přidat partnera:** řádek **Sňatek** (**Datum sňatku**, **Místo sňatku**) se zapíše ke svazku. Má-li osoba
  manželství bez konce, dialog se u nejvýš dvou zeptá: „Předchozí manželství: {jméno} – jak skončilo?“ s volbami
  **Úmrtí** (předvybráno podle data úmrtí partnera; manželství zůstane a partner se označí jako zemřelý), **Rozvod**
  (svazek bude rozvedený) a **Neznámo** (nic se nezmění); „nepovinné – bez volby se nic nezmění“. Další taková
  manželství: „a další manželství bez konce ve Spravovat vztahy“. Celé přidání je jeden krok **Zpět** („přidání
  partnera {jméno}“).
- **Místa:** místo narození a úmrtí nabízí místa stromu. Od aplikace 3.44.0 jsou v nabídce podle abecedy.
- **Propojit existující osobu** vyhledá jméno, které už je napsané, a kurzor stojí v hledání.
- **Přidat dítě:** podobná osoba, která už je dítětem osoby, se řekne nad nabídkou podobných osob:
  „{jméno (*rok)} už je dítětem této dvojice.“, když je dítětem i zvoleného druhého rodiče, jinak „{jméno (*rok)} už
  je dítětem osoby {rodič}.“ ([A5.6.2](A5-tree-check.md#A5.6.2)).
- **Datum** ve všech polích data (úprava osoby, dialog Přidat…, událost, svazek, pramen) má jednu nápovědu: „Přesně,
  rok, nebo odhad: 15. 5. 1880 · kolem 1880 · před 1900 · 1880–1885“, v poli jako ukázka „15. 5. 1880 · kolem 1880 ·
  před 1900 · 1880–1885“. Nečitelné datum se neuloží.
- **Kontrola data pod polem** (úprava osoby, **Přidat…**, průvodce **Přidat rodinu**, události, svazek, pramen):
  po pauze v psaní (asi 0,6 s) nebo při opuštění pole stojí místo nápovědy, co je špatně: „31. 2. neexistuje (únor
  má nejvýš 29 dní).“, „Měsíc 13 neexistuje.“, „Zápis nejde přečíst; jde např. 15. 5. 1880, kolem 1880, před 1900.“
  **Uložit** s takovým polem neotevře okno: zaměří první takové pole a rozbalí sbalenou část kolem něj. Datum
  s otazníkem („1926?“, „5. 1926?“) se uloží jako kolem 1926 a pod polem stojí „uloží se jako kolem 1926“; import
  GEDCOM se nemění. Na telefonu se dialog s polem data vejde nad klávesnici.
- **Prázdný formulář** nikoho nepřidá (**Přidat**, **Přidat a další dítě** ani Ctrl+Enter, na Macu ⌘+Enter): dialog
  zůstane otevřený, nad tlačítky stojí „Není co přidat – vyplnit aspoň jméno“ a kurzor jde do jména. Věta zmizí,
  jakmile se něco napíše nebo zvolí. Předvyplněné příjmení a místo, co zůstalo po **Přidat a další dítě**,
  a odhadnuté pohlaví se jako vyplnění nepočítají. Dřív prázdný formulář přidal osobu bez jména („?“); druhý
  rodič „?“ u **Přidat dítě** zůstává.
- **Zpět po přidání rodiče (aplikace novější než 3.41.0):** pár, který vznikl jen přidáním rodiče, zmizí ve stejném
  kroku, ve kterém ztratí poslední dítě, i přes **Přepojit…**. Zůstane pár s vlastními údaji, pár zadaný člověkem nebo
  převzatý z importu a pár, jehož dítě bylo ze stromu smazáno celé. Dříve vzniklé prázdné páry najde kontrola stromu
  ([A5.11.3](A5-tree-check.md#A5.11.3)).
- **Fotka a Přidat a pokračovat (aplikace novější než 3.41.0):**
  - kroužek v hlavičce dialogu vybere fotku nové osoby hned, stejně jako v okně **Přidat osobu** ([A9.14](#A9.14));
  - **Přidat a pokračovat** přidá osobu s vazbou jako jeden krok **Zpět** a otevře okno její úpravy s událostmi,
    prameny a přílohami. Po zavření se vrátí okno, ze kterého se přidávalo, i s neuloženými úpravami. Při **Propojit
    existující osobu** se nenabízí.
- **Ovládání:** aplikace: nabídka osoby, karta, okno **Vztahy: {jméno}** › **+ Přidat …**; v dialogu **Přidat
  a další dítě**, **Dvojče předchozího dítěte**, **Sňatek**.
- **Platí od:** aplikace 3.38.0

<!-- zdroj 3.38.0: app:771806f1 src/ui/gender-guess.ts (ruční zadání: Přidat… a nová osoba; ne import, výzkum, Tabulka, uložená osoba), src/given-name-gender.ts guessGender (první slovo), strings.ts guessed, notGuessed, firstGenderHint · b95f438d src/ui/relation-prefill.ts prefillSurname, prefillBirthPlace (sňatek rodičů, nejmladší sourozenec), clearPrefill, fromFather … fromSiblingNamed · 77ba9a6d src/ui/relation-modal.ts addMore (Ctrl/⌘+Enter, vlastní krok undo, Přidáno), twinSource (přidané v dialogu, jinak naposledy narozené dítě páru s datem), MAX_PREV_UNIONS 2, openMarriages, Sňatek ke svazku, undo addPartner · edc722e4 src/ui/date-field-check.ts (600 ms, opuštění pole, Uložit zaměří a rozbalí, 1926? → kolem), strings.ts dates.noSuchDay, noSuchMonth, unreadable, savedAsAbout · dirigent:spec/178 §2, §3, §5, §11 · dirigent:prace/1210-app-178-p1 -->
<!-- zdroj: app:315dc241 src/ui/relation-modal.ts (prázdný formulář: nic nepřidá, dialog zůstane; předvyplnění a odhad pohlaví se nepočítají), strings.ts relationModal.nothingToAdd · dirigent:prace/1211-app-drobnosti-338b5 T3 (důsledek: „?“ rodič/partner prázdným formulářem už ne, „?“ druhý rodič u Přidat dítě dál) -->
<!-- zdroj: app:b49b0497 src/ui/relation-modal.ts hasRelationModalChanges (rel-firstname … rel-deathplace, rel-is-deceased, v propojení relationPicker), requestCloseRelationModal (showUnsavedEditorDialog, linkButton / buttons.add), src/ui/misc.ts (Esc: otevřený dotaz → zůstat) · strings.ts personModal.unsavedMessage, relationships.unsavedTitle, unsavedStay, unsavedDiscard · app:b2717260 (Enter a enterkeyhint next/done, nextVisible) · 63ad717d (places-datalist u místa narození a úmrtí) · 471774be src/ui/relation-modal.ts (relationPicker.search napsaného jména), src/ui/duplicate-suggest.ts alreadyChildNotes, strings.ts duplicates.alreadyChildOfCouple, alreadyChildOf · 46671b2b strings.ts personModal.dateHint, placeholders.flexDate, personModal.invalidDate · src/ui/context-menu.ts, relationships-panel.ts, renderer.ts addRelation · strings.ts relationModal.addParent, addPartner, addChild, addSibling, linkExisting · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-ux-opravy C2, Z2, Z7, Z9, Z12 -->

<a id="A9.12"></a>
## A9.12 Průvodce Přidat rodinu

Průvodce **Přidat rodinu** zapíše kolem jedné osoby naráz rodiče, partnera, sourozence a děti. Příjmení, které řádek
nabídne, jde z rodu osoby.

- **Příjmení, dokud ho nikdo nenapíše:**
  - **Matka** a **Partner** příjmení předvyplněné nemají; u matky a u partnerky stojí v prázdném poli **Rodné
    příjmení**;
  - **Otec** a **Sourozenec** mají příjmení rodu: příjmení osoby, u ženy jeho mužský tvar podle pravidel stromu
    (Horáková → Horák, [A4.5](A4-surnames-and-families.md#A4.5));
  - **Dítě** má příjmení otce: muže páru (osoba, nebo partner s vyplněným příjmením), jinak rodu;
  - žena dostane ženský tvar podle pravidel stromu (Horák → Horáková); strom bez ženských tvarů nechá příjmení, jak
    je;
  - změna pohlaví v řádku tvar přepočítá; napsané příjmení se už nepřepisuje.
- **Ukázka v polích roku:** „Nar., např. kolem 1950“, u partnera „Svatba, např. 1975“.
- **Enter** přejde na další pole; v posledním poli rodinu přidá.
- **Pohlaví** je úzký přepínač **M** / **Ž** / **?** (celé slovo v bublině a pro čtečku obrazovky). U sourozence,
  dítěte a partnera neznámého pohlaví se odhadne podle křestního jména jako v [A9.11](#A9.11); pod řádkem stojí
  „pohlaví odhadnuto podle jména“, případně „ · ženský tvar příjmení“.
- **Místo narození sourozenců** a **Místo narození dětí:** jedno pole pro všechny nové sourozence a jedno pro všechny
  nové děti, předvyplněné místem narození osoby („podle osoby {jméno}“, × **Zrušit předvyplnění**); zapíše se každé
  nové osobě.
- **Odkud příjmení:** jednou pod částí s osobou: „Příjmení podle osoby Josef Horák (ženy v ženském tvaru); matka
  a partnerka rodným příjmením.“ Každé navržené příjmení řekne v bublině, čí je.
- **Telefon a tablet:** přepínač pohlaví vyplní levý sloupec a × řádku stojí vedle jeho nadpisu.
- **Ovládání:** aplikace: **Přidat rodinu…** (nabídka osoby, tlačítko v liště).
- **Platí od:** aplikace 3.38.0

<!-- zdroj 3.38.0: app:ec41f1f7 src/ui/family-wizard.ts (segment M/Ž/?, guessGender u sourozence, dítěte a partnera neznámého pohlaví, genderGuessed, feminineSurname, placeSiblings, placeChildren s fromPerson a ×, surnameNote, Enter v posledním poli přidá) · strings.ts familyWizard.genderShort, genderGuessed, feminineSurname, placeSiblings, placeChildren, fromPerson, surnameNote · dirigent:spec/178 §2, §4 · dirigent:prace/1210-app-178-p1 -->
<!-- zdroj: app:8b537def src/ui/family-wizard.ts wizardFamilySurname (masculineFormIn), wizardSurnameFor (mother, partner ''; child: muž páru), refreshWizardSurnames (birthSurname u matky a partnerky, autoLast, existingId), feminineFormIn · strings.ts familyWizard.birthSurname, roles · 46671b2b strings.ts familyWizard.year, weddingYear · b2717260 src/ui/family-wizard.ts (Enter → další pole, v posledním blur) · strings.ts familyWizard.menu, title, save · dirigent:prace/1210-app-ux-opravy C7, Z7, Z9 -->

<a id="A9.13"></a>
## A9.13 Úprava osoby, vztahy a Zpět

Co úprava osoby a okno **Vztahy: {jméno}** řeknou, než se něco změní, a jak historie změn jmenuje osoby.

- **Pohlaví u osoby s partnerem:** změna muž ↔ žena v úpravě osoby ukáže před uložením „{jméno} má partnera:
  s pohlavím se změní i označení vztahů (manžel ↔ manželka, otec ↔ matka).“ (víc partnerů: „má partnery (N)“).
- **Bydliště:** pod polem **Bydliště** je odkaz **+ dům, od kdy**: otevře poslední událost bydliště, kde se zapíše
  dům a datum; bez ní novou událost bydliště s místem z pole. U neuložené a zamčené osoby odkaz není.
- **Vyznání:** pole události **Vyznání** nabízí hodnoty stromu (nejčastější první) a běžné (římskokatolické,
  evangelické a. v., evangelické h. v., řeckokatolické, pravoslavné, židovské), nejvýš 8, zúžené tím, co je napsané.
- **Pole Vyznání v úpravě osoby** vedle povolání a bydliště zapisuje jednu událost vyznání (časově první); další
  události vyznání řekne pod polem („a 2 další v událostech“). Nabízí stejné hodnoty. Nápověda části: „Uloží se jako
  události povolání, bydliště a vyznání; řemeslo je vidět na kartě v podrobné hustotě.“
- **Typ události** se vybírá ze seznamu s polem **Hledat typ události…**: typ najde jeho název i slova jeho druhu
  ve všech jazycích aplikace („náboženství“, „faith“, „Konfession“, „wyznanie“ najdou vyznání); slovo, které se
  shodlo, stojí ztlumeně vedle. Nic: „Žádný typ události neodpovídá“. Na dotykové obrazovce zůstává výběr systému.
- **Přepojit…** (rodič dítěte) řadí kandidáty do skupin: **Partneři druhého rodiče** (partneři rodiče, který
  zůstává, se sňatkem „∞ Josef Horák 1886“), **Vhodný věk** (narození 15 až 50 let před dítětem), **Ostatní**
  a nakonec ztlumeně narození po dítěti. Bez roku narození dítěte se odliší jen partneři druhého rodiče.
- **Přesunout k jinému páru…** (v nadpisu **Rodiče** okna vztahů) přesune dítě k oběma osobám jiného páru: nahoře
  „{dítě} – teď u páru {a} + {b}.“, **Hledat pár**, **Z okolí** (další svazky rodičů, svazky jejich sourozenců
  a prarodičů), **Ostatní páry** (podle roku sňatku), u páru „∞ 1886 · 3 děti“. Nenabízí pár se samotným dítětem
  nebo jeho potomkem, se zástupnou „?“ ani se zamčenou osobou. Bez páru „Ve stromu není jiný pár.“ **Přesunout** je
  jeden krok **Zpět** („přesun {dítě} od {pár} k {pár}“) a okno řekne „{dítě}: přesun od páru X k páru Y.“
- **Prameny a přílohy:** prameny celé osoby jsou v části „Další prameny k osobě (mimo jednotlivé údaje)“. Prázdná
  část řekne, kolik citací je u údajů: „Prameny u narození, úmrtí a událostí jsou u těchto údajů výše (N).“
- **Fotografie a poznámky:** přehled sbalené části počítá fotku hned po výběru i odebrání, ještě před uložením.
- **Odebrání partnera s dětmi:** děti páru zůstanou u obou rodičů a okno to řekne nad tlačítky: „Dítě páru zůstane
  u obou rodičů.“ / „Děti páru (N) zůstanou u obou rodičů.“ U svazku s fotkou to stojí už v potvrzení. Zamčená osoba
  dostane hlášku ve stejném místě.
- **Zpět a historie změn** jmenují osobu s rokem narození slovy jako v textu: „(* před 1930)“, „(* kolem 1957)“,
  „(*1925–1928)“, období „od 1871 do 1882“; ne uložené značky „<1930“ nebo „1925..1928“. Krok **Přepojit…** jmenuje
  celé přepojení: „přepojení {dítě} od {rodič} k {rodič}“.
- **Ovládání:** aplikace: **Upravit…** (úprava osoby: **Vyznání**, typ události); **Spravovat vztahy** (okno
  **Vztahy: {jméno}**: **Odebrat**, **Přepojit…**, **Přesunout k jinému páru…**); **Zpět** (Ctrl/Cmd+Z), **Historie
  změn**.
- **Platí od:** aplikace 3.38.0

<!-- zdroj 3.38.0: app:1013bcd3 src/ui/person-modal.ts pole Vyznání (religionField, religionMore, originHint), výběr typu události s hledáním (typeSearch, keywords všech jazyků, typeSearchNone; dotyk nativní výběr) · af949e72 src/relink-candidates.ts reassignGrouping (FIT_AGE_MIN 15, FIT_AGE_MAX 50, bornAfter), moveCouples (barred potomci, „?“, zamčení; near: svazky rodičů, sourozenců rodičů, prarodičů; other podle roku), src/data.ts přesun k páru, src/person-picker.ts skupiny · strings.ts relationships.reassignGroups, moveToPair, movePair.*, undo.moveToCouple · dirigent:spec/178 §9, §15 · dirigent:prace/1211-app-178-p3 -->
<!-- zdroj: app:d5a08279, f263f5f9 src/ui/person-modal.ts updateGenderChangeNote (uložená osoba, partneři bez „?“, muž ↔ žena), src/ui/relationships-panel.ts (unionChildrenStay: s fotkou v potvrzení, jinak setRelationshipsNote; removeLocked) · strings.ts personModal.genderChangeNote, relationships.unionChildrenStay, removeLocked · app:092a3005 src/ui/person-modal.ts openResidenceEvent (latestQuickEvent, showAddEventModal s místem; skryté u nové a zamčené), src/ui/person-events.ts renderEventValueOffer (religion, max 8) · strings.ts personModal.residenceMore, events.religionCommon, valueOffer · app:c33a5a9f src/ui/sources.ts (emptyFactsAbove), src/ui/person-modal.ts updatePhotoNotesSummary · strings.ts sources.personOtherTitle, emptyFactsAbove, personModal.sectionSources, sectionPhotoNotes · app:2e1924eb src/dates.ts readableYear, src/data.ts auditPersonName · 61b8b339 src/data.ts reassignParentChild, strings.ts undo.reassignParent · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-ux-opravy O4, Z15, P4, Z9 -->

<a id="A9.14"></a>
## A9.14 Nová osoba se ukáže

Osoba, která právě přibyla, se ve stromu ukáže; osoby jde otevřít z klávesnice a z hledání.

- **Po přidání** (dialogy **Přidat…**, průvodce **Přidat rodinu**, nová osoba z úpravy osoby, zavření **Přidat
  a další** s poslední přidanou osobou) se karta nové osoby na dvě vteřiny rozsvítí. Když je mimo obrazovku, pohled se
  k ní posune. Prarodič za nastavenou hloubkou předků zvýší hloubku o jednu. Osoba bez příbuzných se stane ústřední
  osobou. Se sníženým pohybem se karta nerozsvítí.
- **Ukázat:** oznámení s **Vrátit** po přidání má před ním **Ukázat**: pohled znovu ukáže přidané osoby.
- **+ Rodina:** karta osoby bez rodičů, partnera a dětí má na spodní hraně **+ Rodina**, která otevře průvodce
  **Přidat rodinu** ([A9.12](#A9.12)). Na telefonu je 28 px vysoká a bere klepnutí na ploše 44 × 44 px.
- **Klávesnice na kartě:** Enter otevře úpravu osoby; mezerník, klávesa nabídky a Shift+F10 nabídku osoby. V režimu
  prohlížení a v kopii jen ke čtení otevře Enter nabídku. Bublina karty končí „Klik otevře nabídku · Enter upraví“.
- **Hledání:** každý řádek osoby ve výsledcích **Hledat ve stromu…** má tužku „Upravit {jméno}“ (vždy vidět; na
  dotyku a telefonu 44 px), která otevře úpravu osoby hned; Shift+Enter na zvýrazněném řádku totéž
  ([A9.10](#A9.10)).
- **Nová osoba najednou (aplikace novější než 3.41.0):** okno **Přidat osobu** vezme všechno v jednom kroku:
  - **fotka** jde vybrat hned, i před jménem: klepnutím na kroužek v hlavičce, přetažením obrázku na něj, nebo vložením
    ze schránky, když je kroužek vybraný;
  - **Uložit a pokračovat** (Ctrl+Enter, na Macu ⌘+Enter) osobu uloží jako jeden krok **Zpět** a totéž okno pokračuje
    její úpravou: události, prameny, přílohy a vztahy;
  - **Vrátit** v hlavičce uloženou osobu zase odebere a vrátí vyplněný formulář i s fotkou, dokud je její přidání
    poslední změnou;
  - zavření před uložením se zeptá, protože se zahodí celý formulář i s fotkou; po uložení se zahodí jen změny od
    uložení.
- **Ovládání:** aplikace: karta, **Ukázat** v oznámení, **+ Rodina**, tužka ve výsledcích hledání.
- **Platí od:** aplikace 3.38.0

<!-- zdroj 3.38.0: app:a6e3576e src/ui/reveal.ts (rozsvícení 2 s, posun pohledu, hloubka předků +1, osoba sama fokus, prefers-reduced-motion), undo pill Ukázat (strings.ts undo.show) · e63f16f7, e5b77638 src/renderer.ts klávesy karty, + Rodina (addFamily, 28 px, 44 × 44 px), tooltipFoot · 7f9e656b src/ui/misc.ts toolbarSearchPicker (edit, editTitle, Shift+Enter) · e2e/reveal-new-person.spec.ts · dirigent:spec/178 §12 · dirigent:prace/1211-app-178-p3 -->
