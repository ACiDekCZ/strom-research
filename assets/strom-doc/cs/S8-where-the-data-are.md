<a id="S8"></a>
# S8 Kde jsou data

Aplikace drží stromy v úložišti prohlížeče na tomto zařízení. Výzkum a Archiv Stromu drží svůj strom ve složce na
disku tohoto počítače, s prameny, materiálem a historií. Od výzkumu 1.35.0 drží výzkum i portréty, fotky svazků
a přílohy stromu z aplikace. Kapitola popisuje aplikaci Strom 3.30.0 a výzkum 1.35.0; změny z novější verze mají
u sebe její číslo. Jak aplikace drží obrázky v paměti, popisuje [S8.7](#S8.7). Jak most mezi nimi strom
přenáší, popisuje [S1](S1-connecting-app-and-research.md) a [S2](S2-edits-from-the-app.md).

| Co | Kde je | Trvalá kopie | Ovládání |
|---|---|---|---|
| strom v aplikaci, zálohy v aplikaci | úložiště prohlížeče | soubor JSON (**Uložit do souboru**, **Exportovat**) | aplikace: **Kde jsou data** |
| originály čekající na výzkum | úložiště prohlížeče, nejvýš 2 GB | žádná, dokud je výzkum nepřijme ([A3.4.1](A3-evidence-in-the-app.md#A3.4.1)) | aplikace: **Nastavení → Data a soukromí** |
| strom výzkumu, prameny, materiál, historie | složka výzkumu (výchozí `Strom` v Dokumentech) | balík `strom pack` | terminál |
| skeny z archivů, originály, soubory stromu z aplikace | sdílená složka výzkumu (`shared`) | balík `strom pack` | terminál |
| portréty, fotky svazků, přílohy | ve stromu v aplikaci; od výzkumu 1.35.0 i ve výzkumu | soubor JSON s obrázky, nebo výzkum 1.35.0 | aplikace i terminál |

<!-- zdroj: dirigent:spec/108-kde-se-co-uklada · app:src/storage.ts strom-db, strom-originals · strings.ts fileCopy.title „Kde jsou data“, fileCopy.intro, backupsNote · research:src/core/paths.ts:148 (Dokumenty/Strom), src/core/config.ts:276 shared · research:c9a4b614 CHANGELOG.cs.md 1.35.0 -->

<a id="S8.1"></a>
## S8.1 Co je jen v prohlížeči

Strom v aplikaci je jen v úložišti tohoto prohlížeče, dokud se neuloží do souboru. Prohlížeč může úložiště
smazat; zálohy v aplikaci leží ve stejném úložišti a zmizí s ním.

- Okno **Kde jsou data** řekne, jestli prohlížeč úložiště drží trvale, kdy byl strom naposledy uložený do souboru
  a jak úložiště udržet (instalace jako aplikace, trvalé úložiště ve Firefoxu, Dock nebo plocha v Safari).
- **Uložit do souboru** uloží celý strom se všemi údaji a obrázky do souboru JSON, který jde znovu otevřít ve
  Stromu. Šifrovaný strom jde uložit šifrovaně. Je to výstup pro sebe: plná data i žijících, bez volby ochrany
  ([S11.5](S11-protecting-living-people.md#S11.5)).
- Soukromé okno prohlížeče stromy po zavření smaže.
- **Hranice:**
  - každý prohlížeč a každé zařízení má vlastní úložiště: strom otevřený v Chrome v Edgi ani v telefonu není;
  - originály čekající na výzkum nejsou ve stromu, v zálohách ani v exportu ([A3.4.1](A3-evidence-in-the-app.md#A3.4.1));
  - u stromu bez výzkumu jsou portréty, fotky svazků a přílohy jen ve stromu v prohlížeči a v jeho souborech:
    „Soubory jsou jen v tomto prohlížeči. Záloha: Exportovat vše.“
- **Ovládání:** aplikace: ukazatel **Jen v prohlížeči** v liště, **Kde jsou moje data?**; **Nastavení →
  Připomínat uložení do souboru**.
- **Platí od:** aplikace 3.0.0

<!-- zdroj: app:src/storage.ts strom-db · src/ui/file-copy-ui.ts · strings.ts fileCopy.title, intro, statePersistent, stateNotPersistent, statePrivate, backupsNote, save, quickHint, saveEncryptedBtn, details, settingLabel · materials.whereApp · S1.8 · 3.33.0: app:src/ui/encryption-ui.ts:1357 (exportQuick: záloha bez bloku ochrany) · dirigent:spec/151 K3.1 -->

<a id="S8.1.1"></a>
### S8.1.1 Uložený strom chybí nebo je poškozený

Když strom ze seznamu v prohlížeči není nebo ho nejde přečíst, aplikace to řekne a neotevře místo něj prázdný strom.
Co je uložené, nic samo nepřepíše.

| Okno | Co se stalo |
|---|---|
| **Uložený strom chybí** | strom je v seznamu, ale jeho data v prohlížeči nejsou |
| **Uložený strom je poškozený** | data v prohlížeči jsou, ale nejde je přečíst jako strom; zůstávají, jak jsou |

- **Co okno nabízí:** když je v prohlížeči záloha, **Zobrazit zálohy**. Bez zálohy řekne: „V tomto prohlížeči žádná
  záloha stromu není. Strom jde znovu importovat z exportovaného souboru.“
- **Obnovení zálohy** se nejdřív zeptá. Nahradí chybějící nebo poškozený strom, odstraní, co z něj zbylo, a vrátit
  zpět nejde. Když se zápis nepovede, zůstane uložené to, co tam bylo.
- **Hranice:**
  - pokus o uložení skončí hláškou „Nic se neuložilo: uložený strom chybí nebo je poškozený a nic ho nepřepíše.“;
  - z takového stromu se nedělá záloha a nic se do něj neslučuje;
  - nový strom, do kterého se ještě nic nezapsalo, chybějící není.
- **Kopie souboru** ([A9.9.5](A9-using-the-app.md#A9.9.5)): když chybí nebo je poškozená kopie stromu z otevřeného
  souboru, zůstane zobrazený strom ze souboru. Okno nabídne **Začít znovu ze souboru…** (nad poškozenou kopií se
  nejdřív zeptá) a **Zobrazit zálohy**.
- **Ovládání:** okno samo po otevření stromu; **Zobrazit zálohy**.
- **Platí od:** aplikace 3.44.0
- **Zachránit, co zbylo:** u velkého stromu, který prohlížeč ukládá po částech, jde často přečíst aspoň část. Okno pak řekne
  „Přečíst jde ještě … z … osob“ a nabídne **Uložit, co zbylo, jako nový strom**. Nový strom se jmenuje „<název> –
  zachráněno“ a otevře se; poškozený zůstane, jak je, i když se uložení nepovede. Místo ztraceného rodiče nebo partnera
  je v něm „?“. Když se ztratil základ stromu, zůstanou jen osoby a svazky bez citací pramenů. Zašifrovaný strom chce
  nejdřív heslo.

<!-- zdroj: app:195686617, 4a270a045 src/tree-salvage.ts · strings.ts saveRemains, remainsName -->
<!-- zdroj: app:0840ac65f (uložený strom chybí nebo je poškozený; okno, zálohy, obnovení bez kroku zpět, kopie souboru) -->

<a id="S8.2"></a>
## S8.2 Co je ve výzkumu a v Archivu Stromu

Výzkum i Archiv Stromu drží strom ve vlastní složce na disku. Mají v ní strom s historií, prameny, materiál
a úkoly; skeny z archivů, originály a soubory stromu z aplikace jsou ve sdílené složce, každý soubor jednou.

- Strom v aplikaci a strom ve výzkumu jsou dvě kopie. Co aplikace pošle, výzkum zapíše podle [S2](S2-edits-from-the-app.md).
- Soubory výzkumu, které ve stromu nejsou, ukáže aplikace v okně **Materiály** jako **jen v archivu**
  ([A3.5](A3-evidence-in-the-app.md#A3.5)).
- **Hranice:**
  - šifrovaný strom v aplikaci neznamená šifrovaný výzkum: „Strom je šifrovaný, výzkum na disku šifrovaný není.“;
  - materiál výzkumu je vidět jen v aplikaci na počítači.
- **Ovládání:** terminál: `strom pack` (balík jako záloha nebo k předání), `strom unpack`, `strom trees remove`
  ([S8.6](#S8.6)); aplikace: ⓘ **Kde soubory jsou** v okně **Materiály**.
- **Platí od:** výzkum 1.0.0; soubory stromu z aplikace ve výzkumu 1.35.0
- **Od výzkumu 1.42.0:** Mac, jehož Dokumenty uchovává iCloud (**Složky Plocha a Dokumenty**):
  - `strom setup` navrhne místo Dokumentů složku `~/Strom` mimo iCloud a řekne proč: výzkum v iCloudu čeká na každý
    soubor odložený do cloudu, i minuty. Výzkum, který už v iCloudu je, nechá na Enter, kde je; jinou složku ho přesune;
  - `strom doctor` řekne, že výzkum leží v iCloudu, s počtem souborů jen v cloudu, a poradí přesun na disk počítače
    (`strom setup`). Strom sám nic nestahuje;
  - git, který jen čte, se po 2 minutách zastaví s chybou, že se složka výzkumu čte pomalu (iCloud, jiný cloud, síťový
    disk) a nic se nezměnilo; git, který zapisuje, se nepřeruší nikdy. V terminálu člověka po 5 sekundách řádek
    „čeká se na git…“.

  Platí jen pro Dokumenty v domovské složce, které iCloud opravdu uchovává; jiná složka Dokumenty v iCloud Drive se
  nepočítá. Složka zadaná výslovně (`STROM_DOCUMENTS`) se nemění.

<!-- zdroj 1.42.0: research:cb6b0593, 1b3685e0 src/core/git.ts:42 GIT_READ_TIMEOUT_MS 2 min (jen čtecí příkazy), src/core/gitwait.ts:10 GIT_WAIT_NOTE_MS 5000 (jen terminál člověka) · assets/lang/cs.json ui.setup.home.icloud, ui.setup.home.icloud.was, ui.doc.place.cloud, ui.doc.place.cloud.fix.icloud, ui.git.waiting, ui.error.git.slow, ui.error.git.slow.hint · dirigent:K067 -->
<!-- zdroj: research:src/core/paths.ts, src/core/config.ts (home, shared), src/core/media.ts sharedMediaPath (media/<sha[0:2]>/<sha[2:4]>/<sha><ext>) · app:strings.ts materials.whereTitle, whereArchiveResearch, whereEncryptedResearch, desktopOnlyResearch -->

<a id="S8.3"></a>
## S8.3 Fotky a přílohy stromu ve výzkumu

Výzkum 1.35.0 a Archiv Stromu 1.35.0 drží portréty, fotky svazků a přílohy stromu z aplikace Strom. Zápis stromu
je předá všechny; výzkum každý soubor uloží jednou, podle obsahu, s jeho místy ve stromu
([R11.5.1](R11-material-from-the-user.md#R11.5.1)).

- Originál portrétu jde do výzkumu jako originál přílohy se štítkem **Portrét**, originál fotky svazku jako
  materiál obou partnerů. Originál vytvoří úkol podklady; v Archivu Stromu čeká odložený.
  - **Od výzkumu 1.36.0:** úkol podklady vznikne jen se zapnutým nastavením **Soubory poslané do výzkumu projde
    agent sám**; jinak originál čeká v Materiálech neroztříděný ([R11.6](R11-material-from-the-user.md#R11.6)).
- Načtení stromu z výzkumu vrátí soubory podle otisku: aplikace dostane portréty, fotky svazků a přílohy na jejich
  místa. Soubor odebraný v aplikaci výzkum skryje, nesmaže ho ([A3.5.6](A3-evidence-in-the-app.md#A3.5.6)).
- **Hranice:**
  - výzkum nedrží, kde v celé fotce je výřez portrétu. Strom v aplikaci si ho při načtení nové verze ponechá;
    strom poprvé načtený z výzkumu má portrét i celou fotku, ale **Upravit výřez** jde jen uvnitř čtverce portrétu
    ([A12.3](A12-portrait-and-couple-photo.md#A12.3));
  - výzkum do 1.34 soubory stromu nedrží: portréty, fotky svazků a přílohy jsou jen v aplikaci a načtení z výzkumu
    je ve stromu ponechá ([A12.8](A12-portrait-and-couple-photo.md#A12.8));
  - jen s mostem výzkumu; originály ze zařízení od aplikace 3.44.0 s výzkumem 1.49.0 ([S5.12](S5-phone.md#S5.12)).
- **Ovládání:** aplikace: zápis stromu (**Poslat**, [S2](S2-edits-from-the-app.md)); **Výzkum u stromu →
  Posílat originály souborů**.
- **Platí od:** aplikace 3.30.0, výzkum 1.35.0
- **Od aplikace 3.32.0 (výzkum 1.37.0):** obrázky, které výzkum už má (portrét, fotka svazku, příloha, výřez pramene,
  který si výzkum umí vyříznout znovu), jdou do výzkumu odkazem, svým otiskem, místo celých dat; odeslání stromu
  s fotkami je tak mnohonásobně menší. Odeslání, které jmenuje soubor, jejž výzkum nenajde, výzkum odmítne celé dřív,
  než cokoli uloží, a aplikace ho pošle znovu i s daty. Se starším výzkumem jde všechno s daty jako dřív.

<!-- zdroj: dirigent:spec/108-kde-se-co-uklada (U8, K2.3, K2.6, K2.7) · app:3419afff POST /sync?media=app, 7263f1f6 GET /tree.ged?images=ref&media=app, 402b7d9b, e3e415f6 (X-Strom-Person, originál se štítkem Portrét), 59ff465e · src/research-link.ts carryOverMedia (photoSource ponechaný, base K2.3) · research:0834987b (X-Strom-Family), 3925b84a (_PRIM Y), 815bc90d, 91ab6230, 771d8af0 · research:src/core/treemedia.ts (hlavička) · research:c9a4b614 CHANGELOG.cs.md 1.35.0 · 3.32.0: app:debf50cc src/research-media-ref.ts (sync.mediaRef, media/known, sync.media-ref-unknown → znovu s daty) · CHANGELOG.cs.md 3.32.0 (Menší odesílání do výzkumu) · research:cf8352e2 (1.37.0) CHANGELOG.cs.md 1.37.0 (Odeslání z aplikace lehčí a rychlejší) -->

<a id="S8.4"></a>
## S8.4 Ukazatel Jen v prohlížeči

Ukazatel **Jen v prohlížeči** svítí, když strom má změny, které žádný soubor nedrží. U stromu s výzkumem na
počítači nesvítí, když výzkum drží všechny jeho úpravy.

- Úpravy poslané výzkumu, nebo čerstvé, poslané do 10 minut, se počítají jako držené. Úprava neposlaná déle (most
  neběží, výzkum ji odmítl, posílá se ručně) ukazatel rozsvítí.
- Portréty, fotky svazků a přílohy výzkum do 1.34 nedrží: dokud je nemá soubor, ukazatel svítí i u stromu, jehož
  úpravy výzkum drží.
- U výzkumu 1.35.0 se fotky a přílohy počítají jako držené po prvním zápisu stromu, který je předal. Obrázek
  přidaný potom čeká jako každá neposlaná úprava.
- **Hranice:** export bez fotek se jako kopie fotek nepočítá. Strom výzkumu neotevřený od aktualizace aplikace se
  počítá jako dřív, dokud se neotevře.
- **Ovládání:** aplikace: ukazatel v liště otevře **Kde jsou data**; **Uložit do souboru**.
- **Platí od:** aplikace 3.0.0; 3.30.0: fotky a přílohy v ukazateli
- **Od aplikace 3.31.0:** když výzkum drží strom až na portréty, fotky svazků a přílohy, ukazatel říká **Fotky jen
  v prohlížeči**, text při najetí „Výzkum drží strom, ne jeho portréty, fotky svazků a přílohy: ty jsou jen
  v prohlížeči, zatím ne v souboru — prohlížeč je může smazat“. Stejně to řekne řádek v **Další** („Více – fotky
  nejsou uložené“), upozornění („Je dobré strom průběžně ukládat do souboru.“) i dialog **Kde jsou data**
  („Výzkum drží strom, ale portréty, fotky svazků a přílohy přidané od té doby jsou jen v prohlížeči.“). Platí to,
  jen když jsou takové všechny stromy, které ukazatel počítá. Zůstane-li neposlaná i úprava déle než 10 minut,
  ukazatel říká znovu **Jen v prohlížeči**.
- **Od aplikace 3.38.0:**
  - upozornění „Změny ve stromu „{název}“ jsou jen v tomto prohlížeči, který je může smazat. Je dobré strom
    průběžně ukládat do souboru.“ se v jednom okně aplikace ukáže jen jednou. Zmizí s další změnou nebo zavřením;
    pak to říká jen ukazatel. Zavřené se vrátí až u úpravy o den později. Neukáže se u stromu pod 10 osob,
    s trvalým úložištěm prohlížeče, v režimu prohlížení a s vypnutým **Připomínat uložení do souboru**;
  - krátké **Uloženo v souboru** po zhasnutí ukazatele se ukáže, jen když úpravy drží soubor, ne když prohlížeč
    úložiště udělal trvalým.

<!-- zdroj 3.38.0: app:4735179f src/ui/file-copy-ui.ts (FILE_COPY_NOTICE_KEY v sessionStorage, upozornění zmizí při další změně), src/file-copy.ts shouldShowNotice (persistent, viewMode, enabled, FILE_COPY_NOTICE_MIN_PERSONS 10, FILE_COPY_NOTICE_PAUSE_MS 24 h) · c0ee42a7 src/ui/file-copy-ui.ts flashSavedToFile (unsavedTreeCount 0) · strings.ts fileCopy.notice, savedShort, settingLabel · dirigent:prace/1210-app-ux-opravy C1, Z17 -->
<!-- zdroj: app:e434e730, a678b253 src/browser-media.ts browserMediaFingerprint, browserMediaSafe, archiveHoldsAppMedia · src/ui/research-sync-ui.ts researchHoldsTree, RESEARCH_HOLD_MS=10 min, researchArchiveHoldsMedia · src/tree-manager.ts noteFileCopy (export bez fotek), learnMediaFingerprints · src/ui/file-copy-ui.ts unsavedOutsideResearch · strings.ts fileCopy.indicatorShort, indicatorTitle · dirigent:spec/108-kde-se-co-uklada K1b.1, K2.6 · 3.31.0: app 110f4109 src/ui/research-sync-ui.ts researchHoldsTree → photos, src/file-copy.ts unsavedKind (všechny stromy photos), strings.ts fileCopy.photosShort, photosTitle, photosMoreHint, noticePhotos, copyPhotosSince, copyPhotosNever · SPEC.md 1120-app-108-diry -->

<a id="S8.5"></a>
## S8.5 Fotky z výzkumu se nepodařilo načíst

Když se strom načte z výzkumu, který soubory stromu drží, ale jeho fotky podle otisku nejdou načíst, aplikace
strom načte bez nich a nic, co výzkum má, neodebere.

- Do příchodu fotek zápisy stromu jen přidávají: soubor, který strom v aplikaci teď nemá, výzkum neodebere.
- Aplikace to zkusí znovu sama po 5 a po 30 sekundách. Když to nejde, oznámí „Fotky z výzkumu se nepodařilo
  načíst.“ s **Zkusit znovu**.
- **Hranice:** **Zkusit znovu** načte verzi z výzkumu jako každé načtení: když se strom mezitím změnil, zeptá se.
- **Ovládání:** aplikace: oznámení → **Zkusit znovu**.
- **Platí od:** aplikace 3.30.0, výzkum 1.35.0
- **Od aplikace 3.31.0:** při otevření přes **Sledovat živě** přicházejí fotky po stromu
  ([S1.4.1](S1-connecting-app-and-research.md#S1.4.1)). Fotky, které nepřišly, tam ohlásí „Některé fotky se
  nenačetly (N).“ se **Zkusit znovu**; samo se to po 5 s a 30 s
  neopakuje. Zápisy stromu do jejich příchodu jen přidávají stejně.

<!-- zdroj: app:src/ui/research-ui.ts startLiveFollow onDone (failed → noteResearchMediaMissed, bez researchMediaMissed a MEDIA_RETRY_MS), src/ui/image-load-chip.ts showFailed · spec 116 · app:6bbc2f82 src/ui/research-ui.ts noteResearchMediaMissed (zápisy jen přidávají), 61ef1bdd MEDIA_RETRY_MS=[5000, 30000], researchMediaMissed, tellResearchMediaMissed, researchRetryMedia · strings.ts sync.mediaMissed, sync.retry -->

<a id="S8.6"></a>
## S8.6 Balík a odebrání stromu: skeny a rodinné fotky

`strom pack` a `strom trees remove` rozlišují **skeny z archivů** a **rodinné fotky a originály**. Skeny jdou
z archivu stáhnout znovu, rodinné fotky a originály ne.

- Sken je obrázek z archivu (svazek nebo stažený snímek). Soubor, který je obojí, se počítá jako rodinný.
- `strom pack` vypíše obojí zvlášť. Ze skenů přibalí ty se zápisy a ty, které nikdo znovu nestáhne (nebo všechny);
  rodinné fotky a originály vždy všechny, i se zmenšenými kopiemi souborů stromu. Balík nese i dávky z aplikace.
- Dávky z aplikace jdou v balíku i s názvem, lidmi a poznámkou; `strom unpack` je vrátí i se soubory dávky
  ([R11.4](R11-material-from-the-user.md#R11.4)).
- Když v dané složce platí jiný strom než rozbalený, `strom unpack` to řekne
  ([S1.7](S1-connecting-app-and-research.md#S1.7)).
- `strom trees remove` nejdřív nabídne zálohu balíkem se všemi skeny z archivů, rodinnými fotkami i originály (vrátí
  ji `strom unpack`), pak se zeptá zvlášť na skeny a zvlášť na rodinné fotky a originály, které žádný jiný rodokmen
  nepoužívá; u rodinných fotek je výchozí odpověď ne. Odebrání potvrdí napsaný název rodokmenu. Soubory jdou do koše
  jako jedna složka „<název> – soubory“.
- Jeden úkol místo celého výzkumu předá `strom task hand` ([R2.5](R2-lines-and-queue.md#R2.5)).
- **Hranice:**
  - balík nad 4 GB nebo nad 65 535 souborů výzkum odmítne, než cokoli zapíše: výzkum přenese zkopírovaná celá
    složka (na disk USB, do složky v cloudu). `strom trees remove` to u zálohy řekne a pokračuje bez ní;
  - rodokmen odebírá jen člověk u počítače, ne agent.
- **Ovládání:** terminál: `strom pack [--all-images]`, `strom unpack "<soubor>"`, `strom trees remove`.
- **Platí od:** výzkum 1.35.0
- **Od výzkumu 1.49.0:** balík jde rozbalit i na počítači, kde výzkum už kdysi byl a mezitím se na něm pracovalo jinde.
  `strom unpack` před otázkou řekne, že balík naposledy zapečetil jiný počítač, kdy se na výzkumu pracovalo tady a kolik
  zápisů přibylo jinde. Převezme ho v podobě, v jaké přišel; rozhoduje jen člověk u počítače
  ([R14.1](R14-seal-and-integrity.md#R14.1)).

<!-- zdroj 1.49.0: research:36e684c9 · cs.json ui.unpack.elsewhere, ui.unpack.ask -->
<!-- zdroj: research:31def74a src/commands/pack.ts (ui.pack.images, ui.pack.family, ui.pack.batches, pack.too-large), src/core/pack.ts (bez ZIP64), src/core/zip.ts ZIP_MAX_FILES=0xffff · src/commands/trees.ts:271-287 (záloha výchozí ano, skeny ano jen se zálohou, rodinné ne, název), ui.remove.images.folder · research:771d8af0 (zmenšené kopie v balíku) · assets/lang/cs.json ui.pack.*, ui.remove.*, ui.error.pack.too-large · ui.pack.batches, ui.unpack.batches (v1.35.0) · trees remove: strom pack --all-images · e6bbfb40 ui.pack.which, ui.remove.backup (1.36.0 jen texty) -->

<a id="S8.7"></a>
## S8.7 Obrázky mimo paměť stromu

Otevřený strom drží v paměti stránky místo obrázků jen odkazy. Obrázek se načte z úložiště prohlížeče, až když je
vidět. Velký strom s mnoha fotkami se tak vejde do paměti, kterou prohlížeč jedné stránce dává.

- Paměť stránky má strop, který sdílejí všechna okna aplikace. Prohlížeč ho někde uvádí; jinde aplikace počítá
  s 2 GB, na dotykovém zařízení s 1 GB. Za stropem stránka přestane fungovat.
- Při měření na smyšleném stromu s 20 000 osobami a 4 000 obrázky zabral otevřený strom asi 55 MB paměti stránky,
  zhruba tolik co stejný strom bez obrázků (před aplikací 3.32.0 asi 518 MB). Velikost, která se vejde, dnes určují
  hlavně osoby a jejich údaje.
- Zpět a Vpřed, uložení stromu i zálohy obrázky nekopírují. Export do souboru (JSON, uložená aplikace, GEDCOM)
  zapisuje obrázky po několika.
- **Paměť nemusí stačit:**
  - když se otevřený strom blíží stropu, aplikace to v hlavním okně řekne trvalým oznámením s radou: zavřít další
    okna aplikace a odebrat nepotřebné obrázky; u každého stromu jednou, dokud se prohlížeč nezavře;
  - před výstupem s obrázky, který by mohl strop přesáhnout (soubor stromu, soubor všech stromů, kniha, plakát
    s portréty), a před načtením velkého souboru se aplikace zeptá: **Pokračovat**, nebo zrušit; kde to jde, nabídne
    **Vynechat obrázky ze souboru**;
  - odhad vychází z velikosti stromu, obrázků a počtu otevřených oken, ne z měření prohlížeče; je to varování,
    ne zákaz.
- **Obrázky sdílené mezi kopiemi:** každý obrázek je v úložišti prohlížeče jednou, podle obsahu, a sdílí ho všechny
  stromy, zálohy i kopie, které ho mají. **Kopie celého stromu** ([A14.3](A14-trees-and-structure.md#A14.3)) dá úplnou
  samostatnou kopii stromu s obrázky, které nezabírají místo podruhé. Smazání kopie nebo zálohy nesmaže obrázek, který používá jiný strom.
  Obrázek, který už nepoužívá žádný strom, záloha ani otevřené okno, se smaže při úklidu po týdnu.
  Obrázky sdílejí i stavy uložené pro doplnění od příbuzných ([S6.5](S6-tree-from-another-program.md#S6.5)).
- Stejný obrázek ve dvou stromech je při sloučení stejný obrázek, ne rozdíl ([A8](A8-merging-trees.md)).
- **Hranice:**
  - kniha, rodinné stránky, plakát, balíček změn a soubor pod heslem drží obrázky v paměti celé, proto se ptají dřív
    než export po obrázcích;
  - mez se týká paměti stránky, ne místa na disku: místo v úložišti prohlížeče hlídají zálohy a okno **Kde jsou
    data** ([S8.1](#S8.1)); obrazy pramenů načtené z výzkumu při nedostatku místa ustoupí samy
    ([A3.8](A3-evidence-in-the-app.md#A3.8)).
- **Ovládání:** oznámení „Strom „…“ se blíží mezi paměti, kterou tento prohlížeč aplikaci dává…“; otázka **Paměť
  nemusí stačit**; **Změnit strukturu…** → **Kopie celého stromu**. Správa stromů má u velikosti takového stromu
  „· obrázky sdílené“ ([A14.1](A14-trees-and-structure.md#A14.1)).
- **Platí od:** aplikace 3.32.0; obrázky jednou podle obsahu od aplikace 3.1.0

<!-- zdroj: dirigent:spec/135-obrazky-mimo-pamet-stromu (K1.1–K1.4, P2, P3) · app:c5931983 (strom v paměti drží odkazy), 6b425e41 (úklid poolu dvoufázově po 7 dnech, kořen memory), e6ce052c (proudové výstupy JSON/uložená aplikace), fcc7c21b (GED po obrázcích), e6a0a8c2 (upozornění), 6e55a1dc (sloučení nad odkazy, rovnost obrázků podle obsahu) · src/memory-limit.ts (DEFAULT_LIMIT 2048 MB, TOUCH_LIMIT 1024 MB, odhad z JSON stromu bez obrázků + 25 MB za další okno, OUTPUT_IMAGE_FACTOR / WHOLE_OUTPUT_IMAGE_FACTOR) · src/ui/memory-limit-ui.ts checkMemoryNotice (jednou za relaci a strom, toast hold), outputNearLimit, canLeaveOut · src/media-pool.ts POOL_UNUSED_GRACE_MS (7 dní) · app:2ba2408a (pool obrázků, v3.1.0) · strings.ts memoryLimit.title, notice, output, outputAll, book, poster, leaveOut, import, continue, treeManager.duplicate · dirigent:prace/1122-app-135/karta.md (měření D9a: 20k × 4000 obr. 518 → 55 MB, bez obrázků 53 MB) · dirigent:test/vysledek-1123-scenare-app.md (Duplikovat: samostatná kopie se sdílenými obrázky, smazání kopie nesmaže obrázky jiných) · CHANGELOG.cs.md 3.32.0 (Velké stromy s fotkami) · app:e9f50b62 (Duplikovat nahrazeno Kopií celého stromu ve Změnit strukturu) · 7b967fd8 treeManager.imagesShared -->
