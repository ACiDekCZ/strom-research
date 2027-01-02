<a id="A9"></a>
# A9 Using the app

Where things are in the Strom app, what the controls are called and what stays with a person. It applies the same
to a person, to a screen reader and to an agent that reads the page with a browser's tools. It describes the Strom
app 3.25.0 and the research 1.29.0; the search of the tree ([A9.10](#A9.10)) the app 3.36.0 and the research 1.41.0;
entering people ([A9.11](#A9.11) to [A9.13](#A9.13)) the app 3.38.0.

<!-- zdroj: dirigent:spec/063-computer-use-usnadnit K1.1, K1.3, K1.4, K1.5 · test/vysledek-063-pruzkum.md kolo 2 (A1–A7) · app:CHANGELOG.cs.md 3.25.0 -->

<a id="A9.1"></a>
## A9.1 Where things are

The app shows the surroundings of one person ([A1.3](A1-the-app-in-brief.md#A1.3)). What concerns a person is in the
person menu; what concerns the whole tree is in the bar and in the **Actions** menu.

| Task | Where in the app | Rule |
|---|---|---|
| find a person or anything in the tree | the field **Search the tree…** in the bar (up to app 3.35.0 **Search person...**) | [A9.10](#A9.10), [A4.8](A4-surnames-and-families.md#A4.8) |
| the person menu | a click on a person's card, or Enter on the card; on a touch device a long press on the card opens a bottom sheet with the same actions; in view mode the reading detail of the person | [A6.1](A6-views.md#A6.1), [A9.9.1](#A9.9.1) |
| what the research knows about a person | person menu → **Research → What the research knows** | [S3.2](S3-what-the-research-knows.md#S3.2) |
| a person's sources | person menu → **Sources** | [A3.6](A3-evidence-in-the-app.md#A3.6) |
| the tree's sources | **Actions → Sources** | [A3.1](A3-evidence-in-the-app.md#A3.1) |
| edit a person | person menu → **Edit** | [S2](S2-edits-from-the-app.md), while following [A9.3](#A9.3) |
| the Map view and other views | the view switch in the bar; on a phone, a tablet and in a window up to 1024 px the bottom bar and **More → View** | [A6](A6-views.md), [A9.5](#A9.5) |
| the whole tree in rows, CSV and XLSX export | **Table** in the view switch; on a phone, a tablet and in a window up to 1024 px **Table** on the bottom bar | [A6.7](A6-views.md#A6.7) |
| lists of people (fixed, automatic, checklists) | **Actions → Lists…**; on a phone **More → Lists** | [A11](A11-lists-of-people.md) |
| portrait crop, couple's photo | editing a person → **Choose photo**, **Edit crop**; editing a person → **Manage relationships** → the row **Photo**; from app 3.31.0 also **Portrait from a photo…** in the header of editing a person and on the page of a person without a portrait, on the person page ⋯ **Change portrait…** | [A12](A12-portrait-and-couple-photo.md) |
| fold the minimap or the tree legend | the tab above the minimap; **◯** in the legend | [A9.6](#A9.6) |
| full screen (phone and tablet) | **More → Full screen**; on an iPhone in Safari **More → Full screen…** | [A9.5](#A9.5) |
| a view or the Research overview in a separate window (on a computer) | ⧉ **Open in a new window** next to the view switch; Ctrl+click (macOS ⌘+click) on a view's tab; ⧉ in the Table's bar and in the overview's heading | [A6.8](A6-views.md#A6.8), [S4.1.6](S4-research-from-the-app.md#S4.1.6) |
| the map's base layer | **Show the map** at the notice that the base layer loads from openstreetmap.org | [A9.4](#A9.4) |
| places off the map | the map's status bar → **⌖ Find N places on the map**, **Look up in the research**, **Places**; in the research the section **Awaiting action** | [A6.5.2](A6-views.md#A6.5.2), [A6.5.10](A6-views.md#A6.5.10), [R4.5](R4-places.md#R4.5) |
| the research's work | the research panel, **⤢ Open overview**; menu **Research → Research overview** | [S4.1](S4-research-from-the-app.md#S4.1) |
| what waits for a person | the panel, section **Awaiting action**; menu **Research → Awaiting action** | [S4.4](S4-research-from-the-app.md#S4.4) |
| following the research | **Follow live**; the end **End following** | [S1.4](S1-connecting-app-and-research.md#S1.4), [A9.3](#A9.3) |
| sending edits to the research | **Research → Other actions → Research for this tree… → Sending changes** | [S2.2](S2-edits-from-the-app.md#S2.2) |
| rules and terms | **Actions → How Strom works** | [A1.7](A1-the-app-in-brief.md#A1.7) |
| back to the tree's default person | ⌂ at the start of **Focused on**; the key H | [A6.1.6](A6-views.md#A6.1.6), [A9.8](#A9.8) |
| an action that takes a while | the state on the button (a wheel and what is happening); a long action in a notice with progress | [A9.7](#A9.7) |
| the tree read-only, without editing, checks and research actions | **Actions → View mode**; **Settings › Tree view › View mode for this tree**; on a phone **More → View mode**; back **Edit** in the bar | [A9.9](#A9.9) |

- **Limits:**
  - the research's items are only at a tree from the research; the buttons that open the research only on the
    computer where the research runs ([S3.2](S3-what-the-research-knows.md#S3.2));
  - the app connects to the research by a link from the terminal, `strom app` ([S1.2](S1-connecting-app-and-research.md#S1.2)).
- **Controls:** as in the table.
- **Since:** app 3.25.0 (summary; each place applies since the version in its rule); 3.36.0: the field **Search the tree…**

<!-- zdroj: app:index.html search input (search.placeholder; od 3.36.0 app:cc8fc500 src/ui/search.ts search.placeholderTree) · src/renderer.ts card.onclick → UI.showContextMenu, klávesy Enter/Space · src/ui/bottom-sheet.ts (dlouhý stisk, menu.sectionView) · SPEC.md Long-press → bottom sheet · strings.ts search.placeholder, mobileMenu.more, menu.sectionView, map.tilesNotice, map.tilesNoticeOk, research.stop · cesty z pravidel A3.1, A3.6, A6, A6.5.2, A11 (od 3.30.0, index.html #actions-lists-row, bottom-sheet.ts sheet-lists), A12 (od 3.30.0, app:88859da2 person-modal.ts, 9a47896e relationships-panel.ts; tlačítka otočení fotky přesunuta do editoru), S1.4, S2.2, S3.2, S4.1, S4.4, A1.7 · okna: A6.8, S4.1.6 (app:4b1373a7 src/windows/window-controls.ts) · dolní lišta a Celá obrazovka: A9.5 (app:4b1373a7, commit bb5e4d12) · akce, která trvá: A9.7 (app:2d01dffd src/ui/busy.ts) · režim prohlížení: A9.9 (app:37a1d381 src/ui/browse-mode-ui.ts, src/ui/person-read-ui.ts) -->

<a id="A9.2"></a>
## A9.2 Controls have a readable name

Every control has a name that a screen reader reads, and so does a browser's tool that reads the page. The look does
not change by it.

- **Limits:**
  - buttons with only an icon have a name: zoom, filters, back and forward, rotating a photo (from app 3.30.0 in the
    portrait crop editor, [A12.1](A12-portrait-and-couple-photo.md#A12.1)), the preview, the list at the person search
    (**Show list**), a linked file, the link to a place's source (**Open the source**) and others;
  - closed dialogs and menus are not read: they are neither in the accessibility tree nor in what a browser's tool
    finds on the page;
  - the bottom sheet takes no click or tap while it slides in, so that no other item is hit;
  - with reduced motion (a system setting) menus, notices and the bottom sheet appear without animation;
  - a greyed-out item is read with its reason too, but starts nothing ([A9.3](#A9.3)).
- **Controls:** nothing: it applies by itself. Reduced motion: the system settings.
- **Since:** app 3.25.0

<!-- zdroj: app:commity c641f7b8 (aria-label ikonových prvků, e2e a11y-names), 76f08f6a + 322b08c3 (zavřené dialogy a menu mimo strom přístupnosti, spodní panel inert při vysouvání, prefers-reduced-motion), 4a8b4fed · strings.ts personPicker.showList, places…dSourceOpen · CHANGELOG.cs.md 3.25.0 „Čtečky obrazovky“ · dirigent:test/vysledek-063-pruzkum.md A1–A3 -->

<a id="A9.3"></a>
## A9.3 Editing while following the research

A tree that is followed live is read-only ([S1.4](S1-connecting-app-and-research.md#S1.4)). The app shows why an
edit does not go and how to stop following.

- **Limits:**
  - while following, the person menu shows a greyed-out **Edit** with the reason **Read-only while following the
    research.** and right under it **End following**. It applies on a computer and on a phone;
  - **End following** in the person menu stops following the same way as the button in the research panel;
  - after following stops, the app right away asks once **How should changes go to the research?**, when it has not
    asked at the tree yet and the research runs and takes edits ([S2.2](S2-edits-from-the-app.md#S2.2)).
- **Controls:** app: person menu → **End following**; the research panel → **End following**.
- **Since:** app 3.25.0
- **From app 3.33.0:** in view mode following goes on, but without the research panel; instead of the person menu
  there is the reading detail without **Edit** and **End following**. Under the row **View mode** stands **The tree
  follows the research.** ([A9.9.1](#A9.9.1)).

<!-- zdroj: app:src/ui/context-menu.ts (edit-following disabled + note, live-stop link), src/ui/bottom-sheet.ts (aria-disabled), src/ui/research-sync-ui.ts researchAskSendModeAfterFollow · strings.ts contextMenu.editFollowing, research.stop, treeSettings.askTitle · commity ffed0d42, cc26c35a, cf0352cd · CHANGELOG.cs.md 3.25.0 „Úpravy během sledování výzkumu“ · dirigent:spec/063-computer-use-usnadnit K1.4 · 3.33.0: app:37371241 src/ui/research-ui.ts (isBrowse → live-panel pryč, syncLiveFollow dál), index.html #actions-browse-follow, context-menu.ts větev isBrowse · dirigent:spec/153 K1.3 -->

<a id="A9.4"></a>
## A9.4 The agent in the app

An agent that controls the Strom app controls it by the page tools in the browser, the same way a screen reader reads
it. The research's actions go more reliably by the command `strom`. strom nowhere recommends turning computer use on
([R12.10](R12-where-the-agent-works.md#R12.10)).

- **Limits:**
  - the page tools are in the Claude app's built-in browser and in Claude in Chrome. Computer use in the Claude app
    only reads a browser (a screenshot): clicking and typing in it does not go
    ([R12.10](R12-where-the-agent-works.md#R12.10));
  - the bridge to the Strom app stays closed to the agent: the agent works with the page, not with the bridge
    ([R12.2](R12-where-the-agent-works.md#R12.2));
  - the consent to the map's base layer (**Show the map**), the question **How should changes go to the research?**
    and a person's other choices and settings stay with the person.
- **Method only:** the agent clicks a control by the reference that the page's find tool gave it, not by coordinates,
  and waits until the bottom sheet has stopped before it clicks again. It does the research's actions by the command
  `strom` in its command line; in the app only what the command does not have. It does not click a person's choice:
  it says what waits for the person.
- **Controls:** nothing: the instructions in the research folder apply (`AGENTS.md`).
- **Since:** research 1.29.0; app 3.25.0

<!-- zdroj: research:src/agents/files.ts AGENTS.md „## When you have computer use“ (page tools, click by the reference find gives, never by coordinates, wait until a sliding panel has stopped; Claude's computer use only looks at browsers; research through strom; consent or setting left to the person: map's OpenStreetMap, how edits are sent) · CHANGELOG.cs.md 1.29.0 · src/core/browser.ts + src/core/bridgeguard.ts (most odmítnut) · dirigent:test/vysledek-063-pruzkum.md kolo 1 (úrovně), kolo 2 (klik přes ref z find spolehlivý, klik podle souřadnic během vysouvání trefil jinou položku; souhlas Zobrazit mapu nekliknut; místo mimo mapu v Čeká na vyřízení) · spec/063-computer-use-usnadnit K1.2, K1.3, K1.5 -->

<a id="A9.5"></a>
## A9.5 The bottom bar on a phone and a tablet

On a phone, a tablet and in a window up to 1024 px the app has a bottom bar instead of the view switch. The other
views and actions are in the **More** sheet.

- **Bottom bar:** **Family** | **Descendants** | **＋** (add a person; only in a tree that can be edited) | **Table** |
  **More**. An open Family, Descendants or Table view is highlighted on the bar; an open Fan, Map or Timeline
  highlights **More**.
- **More → View:** **Fan** | **Map** | **Timeline**. On a phone the row **Selection** ([A6.6.1](A6-views.md#A6.6.1))
  is under them in Family, Descendants and the Fan of every tree with people; not in the Timeline, the Map and the
  Table. Up to app 3.30.0 the choice of the family line was there, only when the tree offered it.
- **Full screen:** the **More** sheet has **Full screen**, in full screen **Exit full screen**. The browser's bars
  then take no room.
  - It is offered only where the browser allows a page full screen, and only with the bottom bar. A phone held
    sideways has it as a fourth tile in the **View** row.
  - On an iPhone or iPad whose browser does not allow a page full screen (Safari on an iPhone) there is
    **Full screen…** instead, with a hint: Strom added to the Home Screen (**Share → Add to Home Screen**) opens
    without the browser's bars, but has its own separate storage; a tree gets there by export and import. The app
    started from the Home Screen has no such row.
  - When the browser refuses full screen, the window stays as it is.
- **From app 3.33.0:** the **More** sheet has the row **View mode** under **Undo** and **Redo**. In view mode **View
  mode** is first, without **Undo**, **Redo**, **Tree:**, the research and import; the bottom bar has no **＋**
  ([A9.9.1](#A9.9.1), [A9.9.2](#A9.9.2)).
- **Controls:** the bottom bar; **More → View**; **More → Full screen**.
- **Since:** app 3.28.0 (up to 3.27.0 the bottom bar had **Timeline** instead of **Table**, and the Table was in
  **More → View**)

<!-- zdroj: app:4b1373a7 index.html #bottom-bar (bb-view-family, bb-view-descendants, bottom-bar-fab edit-only, bb-view-table, bb-view-more) · src/ui/misc.ts:530–533 (active: table na liště; fan, map, timeline → Více) · src/breakpoints.ts isTabletOrMobile (≤ 1024 px), isPhoneBar, MQ_PHONE_LANDSCAPE · src/ui/bottom-sheet.ts blok 5 (Pohled: fan, map, timeline; rodRow jen isPhoneBar, ne timeline/map/table; fullscreenRow jen isTabletOrMobile, na šířku čtvrtá dlaždice) · src/ui/fullscreen.ts fullscreenOffer (fullscreenEnabled → enter/exit; iOS a ne standalone → ios-hint; jinak nic), toggleFullscreen (odmítnutí: okno beze změny) · src/file-copy.ts isIosDevice · src/pwa.ts isStandaloneDisplay · strings.ts mobileMenu.fullscreen, fullscreenExit, fullscreenIos, fullscreenIosText, menu.sectionView, viewModeSwitch.* · commit bb5e4d12 (dřív bb-view-timeline a v Pohledu Tabulka) · dirigent:spec/082-tester-3.28 K1.1, K1.3 · prace/1112-app-tester-328-telefon · 3.33.0: app:539a937f src/ui/bottom-sheet.ts browseSheetRow, showMoreMenuSheet (browse), index.html body.browse-mode .bottom-bar-fab · dirigent:spec/153 K2.2 -->

<a id="A9.6"></a>
## A9.6 The minimap and the tree legend fold away

The minimap and the tree legend can be folded so that they do not cover the tree. The device remembers the choice for
all trees. Folding is not switching off: whether the element shows at all is still decided by the settings
**Minimap** and **Tree legend**.

- **Minimap** (computer and tablet, the Family and Descendants views, when the tree is larger than the window):
  - on the top edge of the minimap block there is a tab: ⌄ folds the minimap (**Collapse minimap**), a folded one has
    a tab with the minimap sign (**Expand minimap**). With a mouse the tab shows only on hovering over the block or on
    keyboard focus, on touch always;
  - a folded minimap is hidden and not drawn; the zoom buttons stay in their place;
  - the default is open. A phone has no minimap.
- **Tree legend:**
  - **◯** folds the legend into a chip "◯ Legend" and the chip opens it again. The button is the first part of the
    pill (on hover it turns into ⌄, **Collapse legend**) and, in the panel with the card marks, the whole head
    "◯ Legend ⌄";
  - the default is open. Dragging the mouse over the legend outside the button still moves the tree;
  - a folded chip has a dot when the view shows a kind of card mark that the legend has not yet shown open on this
    device; a screen reader reads "Legend, new mark". After opening the dot goes;
  - **phone** (upright and sideways): the legend is always a chip. A tap opens it as a sheet from the bottom
    (sideways as a panel on the right) with the heading "◯ Legend" and **Done**. It is closed by **Done**, a tap
    beside it, dragging down (sideways to the right) and Esc. After the page is reloaded it does not open by itself,
    and the phone neither reads nor writes the device's choice;
  - from app 3.30.0 the legend shows, beside the gender rings, also the **Lineage markers** in the chosen shape
    ([A6.1.5](A6-views.md#A6.1.5)).
- **Limits:** without the browser's storage (private window) the choice lasts until the page is closed.
- **Controls:** the tab above the minimap; **◯** in the legend, the chip "◯ Legend". Switching off: the settings
  **Minimap**, **Tree legend**.
- **Since:** app 3.28.0
- **From app 3.31.0:** on a phone (upright and held sideways) **Settings** has no row **Minimap**, because the
  minimap does not show there.

<!-- zdroj: app:f5d56ed3 src/ui/minimap.ts readMinimapOpen (strom-minimap-open, výchozí otevřeno), setMinimapFold (ouško jen když je minimapa nabízená), updateMinimap (isMinimapEnabled, mobil a telefon na šířku bez minimapy, STANDALONE_VIEWS, sbaleno: display none, nic se nekreslí) · src/ui/tree-legend.ts readTreeLegendOpen (strom-tree-legend-open, výchozí otevřeno), readTreeLegendSeen / noteTreeLegendSeen (strom-tree-legend-seen), syncTreeLegendFold (tečka, aria-label title + newMark, telefon vždy čip), openTreeLegendSheet (Hotovo = tour.done, klepnutí vedle, tažení 80 px dolů / doprava na šířku, nečte ani nepíše volbu), paměť bez úložiště · src/ui/misc.ts updateLegendMarks (data-marks: story-own, story-other, action, cross) · src/storage-keys.ts TREE_UI_STORAGE_KEYS · index.html .minimap-toggle (hover / pointer coarse), #tree-legend .tree-legend-toggle, pointer-events · strings.ts minimap.title, collapse, expand, settingLabel; legend.title, collapse, expand, newMark; settings legendLabel · app d78ba58b · dirigent:prace/1113-app-drobnosti-1112 · ZADANI_DEV_drobnosti-1112 §2 · 3.31.0: app:8bbd45cb index.html #minimap-setting-row skrytý při max-width 640px nebo telefonu na šířku · dirigent:prace/1122-app-mobil-drobnosti -->

<a id="A9.7"></a>
## A9.7 An action that takes a while

A button or link whose action takes a while shows that it is working and ends with one message: it worked, or why
not. A second click meanwhile starts nothing again.

- **Limits:**
  - the element locks right after the click. A second click, Enter or space starts nothing again. The element does
    not grey out, keeps its colour and the keyboard focus and does not change its width;
  - the state shows only after 120 ms, so that short actions do not flicker, and stays visible at least 300 ms: a
    wheel and words saying what is happening. The verb changes to its “…ing” form (**Send** → **Sending…**),
    otherwise it says **Loading…**; a link to the terminal says **Opening the research…**
    ([S4.5](S4-research-from-the-app.md#S4.5)). With reduced motion (system setting) three dots stand instead of
    the wheel;
  - a link in text and a menu item keep their text and the wheel stands after it. A button with an icon alone (⋯, ✕)
    has the wheel in place of the icon, at the same size. An action from a menu that closes after the click leaves its
    state on the row it belongs to (a task, a direction, a material); without such a row a notice carries it;
  - a list or element drawn anew while it works (the bridge is asked every second) keeps the state without a break:
    the new element has it at once, so it cannot be clicked again meanwhile;
  - success, where the result is not visible otherwise, shows on the element for 2 s a tick with a word
    (**Written**, **Saved**);
  - failure is a sentence right under the element with **Try again**. When the element has gone meanwhile (a closed
    menu or dialog), a notice says the same; a notice about an error does not close by itself and has ✕. A browser
    window with a message is not used. “Nothing found” is not an error: a neutral sentence stands with **Search
    differently** ([A9.7.4](#A9.7.4));
  - each action has a time limit according to what it waits for: a request to the research 15 s, a write to the
    research 30 s, loading or sending the tree 120 s, opening the terminal 10 s, work on the queue 30 s, a service on
    the internet 10 s per request; further limits are in [A9.7.4](#A9.7.4). A calculation in the browser has no
    limit;
  - the same holds on a phone and a tablet. A sheet with a menu of actions closes at once after the choice and the
    row carries the state.
- **Controls:** none: it applies by itself.
- **Since:** app 3.30.0, in the whole app: links to the terminal, **Send**, handing the tree to the research, loading
  a version from the research, switching the tree, **Work on the queue…**, **All queries' text**, the buttons in
  notices, menu items, links and icons, writes to the research ([A9.7.2](#A9.7.2)), calculations and files
  ([A9.7.3](#A9.7.3)). Up to 3.29.0 some places had a wheel of their own, others nothing, and an element at work was
  dimmed.
- **From app 3.38.0 (research 1.43.0):** when a version is loaded from the research, the limit of 120 s counts only
  the research's silence; while the research is putting the tree together, the loading waits
  ([S1.4](S1-connecting-app-and-research.md#S1.4)).

<!-- zdroj: app:2d01dffd, 7b69dba9, 574e7ef9, 6ee5a7f7, f63cc742, 3f841191, 1473151c, d2bdabac, c02df469, 6093a386, 58539c82 src/ui/busy.ts (runBusy: zámek 0 ms aria-disabled, BUSY_SHOW_MS 120, BUSY_MIN_MS 300, BUSY_DONE_MS 2000, šířka v jedné buňce .bl, bez ztlumení, konec věta .busy-msg + retry, prvek pryč → toast, BUSY_TIMEOUTS bridge 15 s, write 30 s, tree 120 s, terminal 10 s, queueWork 30 s, network 10 s, local bez limitu; reducedMotion tři tečky) · strings.ts busy.generic, sending, openingResearch, done.written, done.saved, retry · CHANGELOG.cs.md 3.30.0 „Tlačítka, která čekají“ · app:docs/ZADANI_DEV_tlacitka-cekani.md §1, §10, §13.1 (fáze 0–1) · dirigent:prace/1118-app-tlacitka-a · fáze 2–4: app:79a05311 (00fd19b6..2e1ec36f, 727f2fa7) src/ui/busy.ts trailsSpinner (a, .link, menuitem: kolečko za textem), iconOnly (kolečko místo ikony), rowOf (§4: stav na řádku), toastWhenGone, MutationObserver přenos stavu na překreslený prvek (727f2fa7, dřív kontrola co 400 ms); 00852929 jediné .busy-spin, ztlumení pracujících pryč; ZADANI_DEV §4, §5, §10.1, §11.1 · BUSY_TIMEOUTS.satellite 10 s a busy.mainWindowSilent v kódu jsou, ale žádné místo je nepoužívá: nepopsáno (nález) · dirigent:prace/1118-app-tlacitka-b, 1118-app-tlacitka-n1 -->

<a id="A9.7.1"></a>
### A9.7.1 A long action: progress in a notice

An action that takes longer shows its progress in a notice: what is happening right now and how long it has taken.

- **Limits:**
  - the notice with progress shows when the action runs longer than 3 s, or when the element that started it has
    gone. It has a title, a step (“2 of 5”), from 10 s the time (“· 12 s”) and after twice the usual time, at the
    earliest after 20 s, **Taking longer than usual.** Success shows a summary with a tick for 4 s;
  - only an action that can really be cancelled has **Cancel**. A write to the research cannot be cancelled. Closing
    a dialog does not cancel the action;
  - handing the tree to the research shows the steps (**Saving a backup**, **Creating GEDCOM**, **The research takes
    over the tree**, loading), and the dialog can be left running with **Continue in the background**;
  - switching the tree first sends the open tree's unsent edits to the research (**Sending edits to the research
    before switching…**), for 15 s at most. When they have not been sent by then, the tree does not switch: **The
    switch did not happen: the edits were not sent within 15 s. The tree stayed open.** with **Try again**;
  - while a version loads from the research, while the tree is handed over and while the tree is switched, edits to
    the tree wait: an attempt to edit changes nothing and a notice says why (**The tree is loading from the research
    – edits are possible after loading.**, **The tree is being switched – edits are possible afterwards.**). Viewing
    and searching go on;
  - work done in parts shows where it is: the family book in a new window **Preparing the book…** with “chapter 3 of
    12” and in the main window a notice with progress; “Create 3 trees” when splitting “Creating tree 2 of 3: …”;
    encrypting all trees “Encrypting tree 2 of 5…”; loading a large file the number of people read so far;
  - the progress of a batch, of uploading images, of reading a document, of source images and of finding places on
    the map looks the same: one bar, “k of n” on the right, the actions at the bottom right;
  - leaving the page while something is being sent to the research or the tree is loading is first confirmed by the
    browser. When the page was closed during a write, the next opening says **Something was being sent to the
    research before closing – the result is not known.** with **Find out**.
- **Controls:** app: **Cancel**, **Continue in the background**, **Find out**, **Try again** in the notice.
- **Since:** app 3.30.0
- **From app 3.44.0 (research 1.49.0), handing over a large tree:**
  - the research takes minutes to write a large tree. The window says so and can be closed; the work goes on. After the page
    is loaded again, the app asks the research by itself how the handover ended;
  - when the research stops responding while it takes the tree over, the app says it is not known yet whether the research has
    it, and that the handover goes on by itself once the research runs;
  - after a failed handover the tree in the app is unchanged and not connected to a research. **Start research** hands it
    over again to the same research, which stayed empty. An empty research never replaces a tree with people.

<!-- zdroj 3.44.0: app:cefbec85b, 3d64b578d, 3a6569cb6 · strings.ts adoptLongNote, adoptBackground · research:5717a36b, b07ed641, e2cd4d24 -->
<!-- zdroj: app:2d01dffd, 3f841191, 1473151c, d2bdabac src/ui/toast.ts showProgressToast (ELAPSED_FROM_MS 10 s, TAKING_LONG_MIN_MS 20 s a 2× usualMs, SUMMARY_MS 4000, cancel jen kde jde) · src/ui/busy.ts BUSY_LONG_TOAST_MS 3000 · src/ui/adopt-progress.ts, research-adopt-ui.ts (kroky adoptBackup, adoptGedcom, adoptTaking, loadingTree; adoptBackground) · src/ui/tree-edit-lock.ts (load, adopt, switch; editsWaitLoad, editsWaitAdopt, editsWaitSwitch) · src/ui/busy-leave.ts (beforeunload při send, adopt, load; strom.busy.pending → unknownAfterLeave + findOut) · strings.ts busy.* · app:docs/ZADANI_DEV_tlacitka-cekani.md §2 · fáze 2–4: app:79a05311 src/ui/tree-switch-busy.ts (TREE_SWITCH_SEND_MS 15 s, beforeSwitchSend, switchNotSent, retry) · src/ui/book-ui.ts (nové okno book-window.ts preparingBook, chapterK, showProgressToast) · src/ui/split-ui.ts, split-families-ui.ts creatingTreeK · src/ui/encryption-ui.ts encryptingK · db6f48cd src/ui/in-parts.ts, import-export.ts (GED po částech, počet osob) · de144a3e jeden pruh .bar + .prog „k z n“ (dávka, snímky k úkolu, čtení dokumentu, obrazy pramenů, dohledání míst) · ZADANI_DEV §2.3, §2.6, §2.8, §3.4, §8 -->

<a id="A9.7.2"></a>
### A9.7.2 A write to the research shown at once

A row, a switch or a choice that writes to the research shows the change at once. Until the research confirms it,
they show that it is being saved; a refusal takes the change back and says why.

- **Limits:**
  - moving or changing a row (an item in **Awaiting action** → **Sent** and back, a direction moved in the order) is
    at its new place at once. Until it is confirmed, a wheel and “saving” stand at the end of the row; the row is not
    dimmed. After the confirmation the mark goes, without a tick;
  - a refusal puts the row back at its place, tints it for 10 s, and a sentence with the reason and **Try again**
    stands in the row. A focus that was in the row goes to the sentence. A row not seen meanwhile (the overview
    closed, its section folded) says the refusal by a notice;
  - a switch that writes (kinds and search of history, the research's settings for the tree, **Research on**) shows
    its new state at once, with a dashed outline and locked. After 120 ms **Saving…** (**Turning on…**,
    **Turning off…**) stands under it, after 5 s **Waiting for the research**. A refusal turns the switch back and
    the sentence “Unchanged: <reason>” stands at it with **Try again**, without a notice;
  - **Research on** waits for the bridge 30 s at most. Then the switch goes back and **The research did not respond
    within 30 s. Strom Research needs to be started.** stands with the command for the terminal and **Try again**
    ([S1.9](S1-connecting-app-and-research.md#S1.9));
  - a queue filter switches at once and the list under it says **Loading tasks…** until the answer comes;
  - **Undo** in a notice: the notice does not go, it shows **Undoing…** and then “Undone.”, or “Not undone:
    <reason>” with **Try again**. A second click meanwhile starts nothing.
- **Controls:** none: it applies by itself. **Try again** at the sentence.
- **Since:** app 3.30.0. Up to 3.29.0 only a notice told a refusal and a switch dropped further clicks silently.

<!-- zdroj: app:79a05311 src/ui/research-waiting-write-ui.ts (startWaitingRows announce savingRow, endWaitingRows: vrácení, podbarvení 10 s, věta v řádku, sayWaitingRowRefused fokus na větu, řádek mimo → showWaitingRefused toast) · src/ui/research-directions-ui.ts, research-overview-ui.ts savingRow · src/ui/switch-pend.ts (data-pend, aria-busy, aria-disabled, BUSY_SHOW_MS 120, PEND_WAIT_MS 5000 waitingResearch, odmítnutí: přepínač zpět + věta role=alert + retry, bez toastu; uživatelé history-kinds-ui, history-manage-ui, history-ui, person-research-ui, research-live-ui, research-offline-ui, research-tree-settings-ui) · src/ui/research-live-ui.ts START_CONFIRM_MS 30 s, researchLiveTimedOut liveSilent + COMMAND_START + retry · src/ui/research-ui.ts queueLoadingStatus (live.queueLoading) · src/ui/toast.ts (reverting, undone, notUndone, SUMMARY_MS 4000, a901c925 akce oddělené) · strings.ts busy.savingRow, saving, turningOn, turningOff, waitingResearch, notChanged, liveSilent, reverting, undone, notUndone · ZADANI_DEV_tlacitka-cekani §4, §6, §7 · dirigent:prace/1118-app-tlacitka-b (díl 1–2b) -->

<a id="A9.7.3"></a>
### A9.7.3 Calculations and files in the app

What only the browser computes (the layout of the tree, the map, a check, the book, an export) and what reads or
saves a file shows its state like an action waiting for the research. The state is painted before the calculation
starts, so the window does not look frozen.

- **Limits:**
  - laying out the tree (**Show in tree**, **Next person ›**, a choice that redraws the tree) and the map of the
    whole tree cover the area with an overlay saying **Calculating the layout…** or **Calculating the map…**. The
    overlay shows after 120 ms and stays at least 300 ms; quick recalculations do not flicker. The **Tree overview**
    has the same times;
  - a button that starts a longer calculation (the tree check, matching when merging, exporting the table, the
    poster) says what it does (“Checking 2,400 people…”, “Analyzing…”). In a large tree the state shows at once,
    without the 120 ms;
  - while the system's window for choosing a file is open (import, backup, **Add a file**), there is no state; the
    element is only locked against opening the window twice. A choice called off frees the element at once;
  - after the choice the state carries the file's name (“Loading horak-family.ged…”) and then the number of people. A
    file that cannot be read ends in a sentence at the element **The file cannot be read: it is neither GEDCOM nor a
    Strom backup.** with **Choose another file**;
  - saving to a file first asks in the system's window where to save, and shows the state only after it (**Saving
    the backup…** or **Saving the file…** with the number of people and photos). Encrypting and unlocking a tree
    have their own state (**Encrypting…**, **Unlocking…**).
- **Controls:** none: it applies by itself.
- **Since:** app 3.30.0. Up to 3.29.0 only some places showed the state of a calculation and an unreadable file was
  told by a browser window.

<!-- zdroj: app:79a05311 src/ui/canvas-busy.ts (překryv .canvas-busy, nextPaint, BUSY_SHOW_MS 120, BUSY_MIN_MS 300, layout, mapCalc) · c8f8203e, 0c16ef20 Přehled stromu 120/300 ms, volby vzhledu pod překryvem · src/ui/busy.ts runHeavy (heavy, atOnce 'now') · 71fedb93 Kontrola stromu checkingPeople, fcb108b0 párování merge.analyzing, 095a3499 export tabulky, 24149806 plakát, cea9e4ec odhad knihy · src/ui/file-pick.ts (bez stavu během systémového dialogu, zámek proti dvojímu otevření, zrušení → hned zpět, loadingFile, FileUnreadableError → fileUnreadable + pickOther, bez alertu) · src/ui/encryption-ui.ts exportSaveStep (savingBackup / savingFile + filePeople, filePhotos), encryptingK, unlocking · strings.ts busy.layout, mapCalc, checking, analyzing, loadingFile, fileUnreadable, pickOther, savingBackup, savingFile, encrypting, unlocking · ZADANI_DEV_tlacitka-cekani §8, §9 · dirigent:prace/1118-app-tlacitka-b (díl 4–6b) -->

<a id="A9.7.4"></a>
### A9.7.4 When the research or a service is silent

Places that used to wait without end or stay silent have a limit. After it they say what happened and offer **Try
again**.

- **Limits:**
  - the list of missing images, the assessment of possible duplicates, reading and writing history and the map tiles
    wait 15 s at most. The assessment then says under the group's head **The research did not answer – the
    assessment was not loaded.**, history “The research did not answer within 15 s.”, the map in its corner **The
    map tiles did not load.**, each with **Try again**;
  - looking up a place on the internet waits 10 s per request and tells why no answer came: **The service is not
    available (network error).**, “The service did not answer within 10 s.”, or **The service refuses more requests
    right now (request limit). Another attempt is possible later.** Finding places on the map then stops with the
    sentence and **Try again**; the places left are not marked as not found;
  - an empty search result is not an error: it stands neutrally, with **Search differently**;
  - a research that is not running: **The research is not running. Strom Research needs to be started.**; a research
    writing another task right now: **The research is writing another task right now. Another attempt is possible
    shortly.**
- **Controls:** app: **Try again**, **Search differently**.
- **Since:** app 3.30.0. Up to 3.29.0 the list of missing images waited without a limit, the assessment of duplicates
  stayed silent without the bridge, and looking up a place without an answer said “not found”.

<!-- zdroj: app:79a05311 src/research-images.ts MISSING_LIST_TIMEOUT_MS 15 s (c69425d0, i pro export) · src/quality-bridge.ts, src/ui/duplicate-verdicts-ui.ts (ea76fa71: 15 s, treeManager.verdictsSilent pod hlavičkou skupiny + retry) · src/history-bridge.ts HISTORY_READ_TIMEOUT_MS 15 s, HISTORY_WRITE_TIMEOUT_MS · src/ui/history-manage-ui.ts, history-ui.ts, history-kinds-ui.ts errTimeout · src/ui/map-tiles.ts TILE_TIMEOUT_MS 15 s, tilesFailed · src/geocode.ts GEOCODE_TIMEOUT_MS 10 s, GeocodeFailure network|timeout|limit · src/ui/busy.ts serviceFailText (errNetwork, serviceTimeout, serviceLimit) · src/ui/places-find-ui.ts (věta ve výsledcích, searchOther), src/ui/map-ui.ts (70d3368b: běh se zastaví, zbylá místa ne „nenalezena“) · strings.ts busy.errOffline, errBusy, errTimeout, errNetwork, serviceTimeout, serviceLimit, searchOther, tilesFailed · ZADANI_DEV_tlacitka-cekani §10.2, §10.3 · dirigent:prace/1118-app-tlacitka-b (díl 7) -->

<a id="A9.8"></a>
## A9.8 Keyboard shortcuts

The keys of the app's main window on a computer. On a Mac ⌘ holds instead of Ctrl.

| Key | What it does | Where and when | Rule |
|---|---|---|---|
| Esc | closes the dialog or menu on top | everywhere | – |
| Alt+← / Alt+→ | previous / next central person | outside the Table; in the Table jumps over names | [A6.7.16](A6-views.md#A6.7.16) |
| Ctrl+F, / | cursor into **Search the tree…** (up to app 3.35.0 **Search person...**) | / only outside a text field | [A9.10](#A9.10) |
| Ctrl+S | **Save to file** | not with a locked tree and in a read-only copy | [S8](S8-where-the-data-are.md) |
| Ctrl+Z; Ctrl+Shift+Z or Ctrl+Y | **Undo**; **Redo** | outside a text field | – |
| Delete, Backspace | delete the central person (after a confirmation) | Family and Descendants, outside a text field; not for a locked person and in a read-only tree | – |
| + or =; −; 0 | zoom in; zoom out; default zoom | outside a text field | – |
| H | focus the default person | Family, Descendants, Fan; outside a text field and an open menu | [A6.1.6](A6-views.md#A6.1.6) |
| ⌘1 (Mac), Ctrl+1 (Windows, Linux) | the same as H, also from a text field | only when the browser passes it to the app | [A6.1.6](A6-views.md#A6.1.6) |
| Enter on a card | editing the person | a card with focus; in view mode and in a read-only copy the person menu | [A9.14](#A9.14) |
| Space, the menu key, Shift+F10 on a card | the person menu | a card with focus | [A9.14](#A9.14) |
| Shift+Enter in the search results | editing the highlighted person | **Search the tree…** | [A9.14](#A9.14) |

- **Limits:**
  - with a dialog open only Esc and the dialog's keys hold;
  - in a browser tab ⌘1 / Ctrl+1 is usually taken by the browser (the first tab);
  - from app 3.33.0 in view mode Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y and Delete or Backspace on a card change nothing and
    show **The tree does not change in view mode.** with **Edit**; Ctrl+S in one's own app still saves to a file
    ([A9.9](#A9.9));
  - the Table, the windows and the dialogs have keys of their own, at their rules (for example
    [A6.7.15](A6-views.md#A6.7.15), [A11](A11-lists-of-people.md)).
- **Controls:** the keyboard; the app has no overview of the keys, the tooltip of ⌂ names its key.
- **Since:** app 3.30.0 (the overview; each key holds since the version in its rule, H and ⌘1 / Ctrl+1 since 3.30.0); 3.36.0: Ctrl+F and / into the field **Search the tree…**; 3.38.0: Enter, Space, the menu key and Shift+F10 on a card, Shift+Enter in the search results

<!-- zdroj 3.38.0: app:e63f16f7 src/renderer.ts klávesy karty (Enter úprava, Space, ContextMenu, Shift+F10 nabídka; režim prohlížení a kopie jen ke čtení Enter nabídka), strings.ts tooltipFoot · 7f9e656b src/ui/misc.ts toolbarSearchPicker (tužka edit, Shift+Enter) -->
<!-- zdroj: 3.36.0: app:cc8fc500 src/ui/misc.ts:1551, :1589 (toolbarSearchPicker), strings.ts search.placeholderTree, shortcutAriaTree -->
<!-- zdroj: app:401eaca4 src/ui/misc.ts keydown (Esc a dialogStack; dialog otevřený → return; Alt+←/→ goBack/goForward, v Tabulce ne; Ctrl/⌘+F a „/“ toolbarSearchPicker.focusInput; ⌘S / Ctrl+S saveTreeCopy, ne isViewMode/isLocked; defaultFocusKey H a mod1 + defaultFocusKeyHeld; typing → return; Ctrl/⌘+Z, Shift+Z, Y; Delete/Backspace confirmDelete jen family/descendants, ne isReadOnly, ne isPersonLocked; + = − 0 ZoomPan) · app:b6df0770 spec 111 §6, §8 (přehled v aplikaci ne) · 3.33.0: app:33079eb9 src/ui/misc.ts Delete/Backspace isBrowse → guardEdit, performUndo, performRedo guardEdit -->

<a id="A9.9"></a>
## A9.9 View mode

**View mode** shows the tree as a finished family tree to read: without editing, checks and research actions. The
tree's data do not change by it. The mode is not data protection, only a simpler view; the living are protected in
outputs by protecting living people ([S11](S11-protecting-living-people.md)).

- **Limits:**
  - hidden editing: adding, editing, deleting and dragging a person, **＋** on the cards and on the bottom bar, **Undo**
    and **Redo**, editing houses, sources, materials and lists, import, dropping a file, merging and in the tree
    switcher **New tree** and **Manage trees** (only the trees to switch to stay). The form for editing a person does
    not open; editing a row in the Table opens the reading detail ([A9.9.1](#A9.9.1));
  - hidden checks and their marks: the **Tree check** does not open, not by a key or a link either
    ([A5](A5-tree-check.md)); the cards have no marks of the state of facts, of the lock, of signals or of the agent;
    the **Tree overview** has no sections **Where to focus** and **Data quality**; the Table has no columns of checks
    ([A9.9.1](#A9.9.1));
  - hidden research actions: the button and the menu **Research**, the research panel and every button that sends
    something to the research. What the tree already has from the research stays visible; a tree that follows the
    research live goes on following it ([A9.9.1](#A9.9.1));
  - empty "?" cards (placeholder persons) are not drawn on the screen. Only the central person stays, and a "?" from
    which a shown child hangs, so that no line is left without an end. Outputs (book, pages, export) have them as
    before;
  - the cards have the same size as in editing, so the layout of the tree does not move;
  - a key or an action that would change the tree (Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y, Delete and Backspace on a person,
    dropping a file) changes nothing and shows the notice **The tree does not change in view mode.** with the button
    **Edit**: the first time at once, then at most once in 5 s ([A9.8](#A9.8));
  - outputs stay: **Export…**, **Poster…**, **Family book**, pages, saving and printing the person page and the house
    page, all with protecting living people as elsewhere ([S11](S11-protecting-living-people.md)). Printing from the
    app in view mode has no marks of checks and of the agent;
  - turning it on or off is not an edit of the tree: it is not written into the history of **Undo** and **Redo**, and
    after **Edit** what came before can be undone.
- **Controls:** see [A9.9.2](#A9.9.2); a file that opens in the mode by itself: [A9.9.3](#A9.9.3).
- **Since:** app 3.33.0
- **From app 3.36.0:** view mode shows the reliability of the facts. The cards have the mark of the facts' status
  (also in print) and its words are in the card's name for a screen reader; the status tip reads without the
  research's actions. The marks of the lock, the signals and the agent stay hidden. The reliability tags stay in a
  person's **Sources** and in a source ([A9.9.1](#A9.9.1)), the ★ and the reliability at the person page's sources too
  ([A7.6](A7-book-pages-and-export.md#A7.6)).

<!-- zdroj 3.36.0: app:e6a827c5 src/renderer.ts (značka stavu v režimu prohlížení, aria), index.html (tisk), src/ui/status-tip.ts (bez akcí výzkumu), src/ui/person-sources-ui.ts, src/ui/sources.ts (štítky spolehlivosti) · dirigent:spec/166 C11 -->

<!-- zdroj: app:37a1d381 src/ui/browse-mode-ui.ts (guardEdit, noticeBrowseBlocked NOTICE_GAP_MS 5000, syncBrowseState body.browse-mode), src/data.ts isBrowse, isReadOnly (isFrozen || isBrowse), beginMutation odmítá, saveData a sledování výzkumu přes isFrozen; index.html body.browse-mode (edit-only, toolbar-buttons, research-menu-wrap, add-btn, rel-link-icon, lock-icon, card-status-mark, card-signal*, card-agent*, card-done, bottom-bar-fab) · 33079eb9 klávesy a upuštění (misc.ts keydown guardEdit, research-ui.ts initFileDrop) · 1781fd61 src/layout/pipeline/placeholders.ts (bez „?“ kromě fokusu a „?“ s vybraným dítětem), renderer.ts (velikost karet beze změny) · ae207f3a tree-health-dialog-ui.ts (guardEdit check), tree-overview.ts BROWSE_HIDDEN focus, quality · 9f7f3641 src/ui/browse-screens-ui.ts (beforeprint view-mode-print) · tree-management.ts updateTreeSwitcher (jen stromy) · strings.ts viewMode.blocked, viewMode.edit, viewMode.browseDesc · CHANGELOG.cs.md 3.33.0 „Darovat rodokmen a Prohlížení“ · dirigent:spec/153 K1.1–K1.5 -->

<a id="A9.9.1"></a>
### A9.9.1 What stays to read

In place of editing there are things to read.

| Place | In view mode |
|---|---|
| a click on a card, Enter or space on a card, a long press; **Person details** in the Fan | the **reading detail of the person** instead of the person menu: a header as on the person page (portrait or initials, name, facts), the first one or two whole sentences of the story (220 characters at most) with **Read more**, the parents, the husband, wife or partner and the children (a click on a name focuses that person) and the button **Person page**. Under them **Focus**, **Story**, **Sources** and **Materials** with a count (only when the person has some), **Find relationship…**, **What the research knows** (only when the research keeps something about the person) and the rows that change only the view (parents, siblings, children and further partners here, selection). Without **Edit**, **Research ›**, archives, **Add to list**, **Give a family tree…**, marks and the person check. On a computer and a tablet a floating panel next to the card, on a phone a sheet; Esc closes it |
| the person page ([A7.6](A7-book-pages-and-export.md#A7.6)) | without **Edit**, changing the portrait and the crop, without the research's buttons, **Awaiting action · N ›**, the mark of a difference from the research and **Person check ›**. The section **For researchers** stays as text. In one's own app **Give a family tree…** stays (a gift is a new file, the tree does not change). Saving and printing as elsewhere |
| **Sources** of a person and of the tree, the source viewer | read-only: without editing, deleting and adding a source, citing, finding the source in the research, adding a clip and material, without images from the research and reliability labels; a source's row opens the viewer read-only. **Sources** in the **Actions** menu in one's own app and in a gift and an HTML file too ([A9.9.3](#A9.9.3)), only when the tree has some source |
| **Story** | to read: without approving a draft and comparing a new version |
| **What the research knows** ([S3.2](S3-what-the-research-knows.md#S3.2)) | conflicts with their values and sources, hypotheses as text and the sources searched; without deciding a conflict, leaving it to the agent, the offer of hypotheses, waiting and the queue |
| the **Actions** menu (⋯) | in this order: **View mode**, **Anniversaries**, **Lists…**, **Materials**, **Sources**, **Export…**, **For the family ›** (**Give a family tree…** only in one's own app, **Family book**, pages, **Poster…**, **Tree slideshow (TV)…**, [A6.9](A6-views.md#A6.9)), **Tree overview**, **How Strom works**, **Settings**. Without **Tree:** and **Research** |
| the Table ([A6.7](A6-views.md#A6.7)) | without the columns of the groups **Checks** and **Reliability and research**, the completeness columns and the marks in cells; a saved view that has them only does not show them, and after **Edit** shows them again. Rows and cells cannot be edited, a view or a rule cannot be saved; columns, filters and sorting can be changed only for the moment. A click on editing a row opens the reading detail |
| the **Tree overview** | the header and the sections except **Where to focus** and **Data quality** |
| Houses, Materials, Map | **Houses**: ⋯ at a house offers only **House page**, without the research's questions and actions, the point of a house cannot be moved, **Save house page** stays; **Materials**: without adding, dropping, batch actions, sorting by the agent and the check chips; **Map**: without finding and confirming locations and without **Places** |
| **Statistics**, **Anniversaries**, **Lists…**, the book and pages | to read and export; the book without comparing stories |
| a tree that follows the research live ([S1.4](S1-connecting-app-and-research.md#S1.4)) | following goes on and the tree is redrawn; the research panel and the agent's marks do not show. In the **Actions** menu (on a phone in the **More** sheet) under **View mode** stands the muted sentence **The tree follows the research.** without actions |
| an empty tree | only **The tree is empty.** and **Edit**; without adding a person, import, the sample and the research |
| **Settings** | without the research's settings (**Research on this computer**, **Following research**, the options of the research's edge and of the view's links in **Tree view**), **History in the life timeline**, **Experimental features**, **Saved import rules**, **Encrypt data**, **Change history** and **Duplicate suggestions**. Appearance, language, cards and the fan stay |

- **Limits:** on a phone in one's own app the **More** sheet in view mode has at the top the row **View mode**, then
  what reads the tree (lists, materials, **For the family ›**, **Export…**, **Tree overview**), **View**,
  **Statistics** and the settings; without **Undo** and **Redo**, **Tree:**, the research and import ([A9.5](#A9.5)).
- **Controls:** as in the table.
- **Since:** app 3.33.0
- **From app 3.36.0:** a person's **Sources** and the source viewer have the reliability tags also in view mode
  ([A9.9](#A9.9)). The person's reading detail has the partners in the order of the marriages, children and siblings
  by birth ([A6.1.7](A6-views.md#A6.1.7)).

<!-- zdroj 3.36.0: app:e6a827c5 · app:57e4ae9d src/ui/person-read-ui.ts (partnersInMarriageOrder, inBirthOrder) · dirigent:spec/166 C11, N5, C17 -->

<!-- zdroj: app:a39839fe src/ui/person-read-ui.ts (showPersonReadDetail, personReadHeadHtml, storyLead STORY_LEAD_MAX 220, familyHtml, detailAsSheet MQ_MOBILE/MQ_PHONE_LANDSCAPE), src/ui/context-menu.ts getPersonMenuActions větev isBrowse (focus, story, sources, materials, relationship, research-knows, inPlace, rodRows), showContextMenu → showPersonReadDetail, bottom-sheet.ts showPersonBottomSheet(read), keyboard-access.ts, fan-view.ts · 73ab67d1 src/person-page.ts ctx.browse (bez differs, waiting, health, researchItems), person-page-ui.ts (Darovat ve vlastní aplikaci) · 73ab67d1, dbc7bdbe src/ui/sources.ts, person-sources-ui.ts (bez Najít pramen, štítků spolehlivosti, citační lišty), čtečka vyprávění bez schválení a porovnání · 37371241 src/ui/person-research-ui.ts (bez akcí), research-actions-ui.ts, research-ui.ts (sledování běží, bez live-panel), index.html #actions-browse-follow, viewMode.follows · ae207f3a + e8557654 src/ui/table-view/table-columns.ts checkColumn (checks, rel, *Comp), columnKept, table-ui.ts (bez Úplnosti, Pokrytí, uložení pravidla; úprava řádku → detail) · 9f7f3641 tree-management.ts syncBrowseActionsMenu (Výročí · Seznamy · Materiály · Prameny) · 2a20cbd5 isSourcesMenuOffered (i soubor v režimu, vw-file-row) · 42682773 sources.ts sourcesReadOnly (isReadOnly: bez tužky, koše, Přidat pramen, obrázků z výzkumu, řádku rozdělení), showAddSourceModal/showEditSourceModal canEditSources, index.html body.browse-mode #research-menu-row, #actions-tree-wrap, #actions-export-reminder; houses-ui.ts, materials-window.ts, map-ui.ts, story-compare-ui.ts · index.html #vw-empty viewMode.empty, body.browse-mode #settings-modal (research-edge-settings, view-links-settings, history-*, settings-group-research-live, -follow, settings-experiments, merge-rules-row, encryption-toggle, audit-log-toggle, suggest-duplicates-toggle) · 539a937f + 8d026704 bottom-sheet.ts showMoreMenuSheet (browse, readTree, sheet-stats, sheet-browse-follow) · strings.ts viewMode.readMore, personPage.menu, contextMenu.*, treeOverview sekce focus, quality, table skupiny checks, rel · dirigent:spec/153 K1.1–K1.4 -->

<a id="A9.9.2"></a>
### A9.9.2 Turning it on and off

In one's own app the mode is turned on for one tree, and the tree remembers it. Another tree opens in its own state.

- **Turning on:** in the **Actions** menu (⋯) the first row **View mode** with the description “The tree read-only: no
  editing, checks or research actions.”; in **Settings › Tree view** the first row **View mode for this tree**
  (“Applies to the tree “…”.”); on a phone in the **More** sheet the row **View mode** under **Undo** and **Redo**.
  All three places show the same state. After turning it on, the notice **View mode on – editing, checks and research
  actions are hidden.**
- **State in the bar:** a tag with an eye **View mode** and next to it **Edit**. A click on the tag opens a bubble
  with the description and **Edit**. On a phone the bar has only the eye; a tap opens the sheet **View mode** with
  **Edit**.
- **Turning off:** **Edit** with one click, without a password and without a confirmation; also the row **View mode**
  in the **Actions** menu, in the **More** sheet or in Settings, and **Edit** in the notice. Then the notice
  **Editing on.**
- **Limits:**
  - it is not offered in the sample tree (the tag **Sample**, [S9](S9-trying-the-sample.md)), which is meant to show
    editing too;
  - it is switched only in the main window. A view in a separate window ([A6.8](A6-views.md#A6.8)) takes over the
    state of the main window;
  - it is not offered in saved HTML without the switch ([A7.7](A7-book-pages-and-export.md#A7.7)); such a file is
    read-only until it is saved into the browser (the bar **File read-only for now**).
- **Controls:** app: **Actions › View mode**; **Settings › Tree view › View mode for this tree**; phone: **More › View
  mode**; bar: **Edit**.
- **Since:** app 3.33.0

<!-- zdroj: app:37a1d381 src/tree-manager.ts isViewModeTree, setViewModeTree (TreeMetadata.viewMode, mimo historii Zpět), src/ui/browse-mode-ui.ts browseOffered (ne SettingsManager.isReadOnly, ne ukázka treeSampleKind, soubor jen s isBrowseFromFile), setBrowse, leaveBrowse, showBrowseStateBubble (na telefonu showBrowseStateSheet), syncBrowseSettingRow; index.html #actions-browse-row, #view-mode-tree-row, #vw-mode-group, #vw-edit-btn · 539a937f bottom-sheet.ts browseSheetRow (pod Zpět/Znovu, v režimu první), showBrowseStateSheet · src/windows/satellite.ts, window-registry.ts (stav hlavního okna) · strings.ts viewMode.browse, browseDesc, edit, onToast, offToast, settingLabel, settingHint, settingTree, banner, settings.groupTree · dirigent:spec/153 K2.2–K2.4, rozhodnutí 28. 11. -->

<a id="A9.9.3"></a>
### A9.9.3 A gift and an HTML file in view mode

The app in a gift ([A7.9](A7-book-pages-and-export.md#A7.9)) always opens in view mode, saved HTML
([A7.7](A7-book-pages-and-export.md#A7.7)) only with the switch **Open in view mode** on.

- **Welcome** of a file that sends a family tree: **Add what I know** (goes to editing) and the main **Browse** (stays
  in the mode), under them **Changes stay in this browser only.**
- **Edit** (in the bar, in the bubble and in the notice) has at a file the tip **Changes stay in this browser only.**
  It saves the tree into this browser as a new tree without view mode and turns editing on (**Editing on. Changes
  stay in this browser only.**). When a tree from the same file already is in the browser, the window of the
  saved copy asks ([A9.9.5](#A9.9.5)).
- The state bubble (on a phone the sheet) offers at a file also **Save in this browser**: the tree is saved and view
  mode stays with it until the recipient turns it off. The saved tree opens next time in its own state. **Go to
  stromapp.info ↗** opens the app on the web.
- **Limits:**
  - at a file the bar shows neither **Only in browser** nor a linked file; the **Actions** menu has no **Give
    a family tree…**; **Sources** are in it to read when the tree has some source ([A9.9.1](#A9.9.1));
  - on a phone the **More** sheet of a file has **Statistics** as a row of its own under the view tiles;
  - an older gift and a file without the switch open as before: read-only with the bar **File read-only for now** and
    with the welcome **Just look around** / **Add what I know**.
- **Controls:** **Export… › App with data (HTML)**: the switch **Open in view mode** (for the whole tree, the view, the
  person and for all trees; not at a quick save). Up to app 3.41.0 it is off each time the dialog opens, in a newer one
  on; it is not remembered. **Give a family tree…** has no switch; in the step **Preview and create** the app has “The
  app opens in view mode; editing can be turned on with Edit.”
- **Since:** app 3.33.0
- **From app 3.37.0:** the reliability marks at facts are also in view mode; the bubble of a mark has no actions. The
  saved HTML and the app from the Gift show the marks by the file, not by the Settings of the recipient; a protected
  living person has no mark ([S7.11](S7-reliability-and-verification.md#S7.11),
  [S7.11.2](S7-reliability-and-verification.md#S7.11.2)).
- **From app 3.39.0:** with a list of people **For recipients** the bar has **Recommended** (on a phone the row
  **Recommended to look at (n)** in the **More** sheet): a panel of the recommended people and a tour through them
  ([A11.11.5](A11-lists-of-people.md#A11.11.5)). In the Gift the people have their relationship to the recipient.
  Lists for work are not visible in view mode.
- **From app 3.40.0:** a file in view mode starts with the recipient's introduction instead of the welcome
  ([A9.9.4](#A9.9.4)).
- **An app newer than 3.41.0:** **Recommended** also has the lists of houses and materials **For recipients**, and
  **Slideshow** at each list ([A11.11.5](A11-lists-of-people.md#A11.11.5)).
- **An app newer than 3.41.0:** a file with a tree opens without bars:
  - the option **Open in view mode** is on each time the dialog opens. A quick save does not have it and its file opens
    in view mode;
  - the option off: the file opens ready for editing. The tree is saved into the browser at once and a short message
    says that changes stay only there. When a tree from the same file already is in the browser, the window of the
    saved copy asks ([A9.9.5](#A9.9.5));
  - the way to stromapp.info is in the bubble of view mode and in **About**. Only a file from a newer version of the
    app has a bar;
  - files saved by an older app do not change.
- **Anniversaries in a file (an app newer than 3.41.0):** in view mode, once a day after the introduction is closed,
  the card **On this day** shows, and ⋯ has the number of today's anniversaries. Whether deaths are recalled too is
  decided for a newly made gift by its author; for an HTML export and an older gift by whoever reads the file.
- **Anniversaries of close people only (an app newer than 3.41.0):** **Settings → Notifications → Only relatives of
  the default person and their partners** (default off) narrows the list **Anniversaries**, the card **On this day**,
  the number in the menu and the anniversaries in the **Tree overview**. It holds in one's own app; a file and a gift
  do not have the choice and show the anniversaries of everybody:
  - what stays are the blood relatives of the tree's default person ([A6.1.1](A6-views.md#A6.1.1)) of any degree and
    their partners; a wedding when at least one of the couple is a blood relative;
  - a tree without a **Specific person** (with **Last focused** too), or whose person is no longer in it, shows the
    anniversaries of everybody and Settings says so;
  - the other trees in the card **On this day** each go by their own default person;
  - when nothing is left in the list, the window says how many anniversaries of more distant people are hidden, and
    offers **Open Settings**.

<!-- zdroj: app:78bdac63 src/ui/encryption-ui.ts (exportViewMode), strings.ts exportHint, offToastLocal, localOnly, goOnline -->
<!-- zdroj 3.39.0: app:da1e3412, 3b635a9e src/ui/person-list-alert-ui.ts (recommend jen isBrowse), src/gift-alerts.ts relations · strings.ts lists.alert.recommend, recommendRow · dirigent:spec/189 K1.7 -->
<!-- zdroj 3.37.0: app:001ec1a6 (režim prohlížení: značky jako v úpravách, bublina bez akcí), app:3ccfe6ca DataManager.fileReliability, app:c87c1c87 DataManager.fileShielded · dirigent:spec/167 §4 -->
<!-- zdroj: app:37a1d381 src/types.ts EmbeddedDataEnvelope.viewMode, src/data.ts handleEmbeddedData browseFromFile, importAllEmbeddedTrees keepBrowse · 539a937f src/export.ts buildFocusAppBlob (viewMode: true vždy), exportApp, exportFocusAsApp, exportAllAsApp viewMode · src/ui/encryption-ui.ts setupExportViewMode (jen html a ne quick, vždy aria-checked false), readExportViewMode · src/ui/import-export.ts · src/ui/gift-tree-ui.ts review.appBrowse (část app) · src/ui/share-ui.ts syncShareWelcomeBrowse · src/ui/app-mode.ts initViewMode (isBrowseFromFile → bez showViewModeBanner), stayWithFile (showExistingExportDialog), importAsNew · src/ui/browse-mode-ui.ts leaveBrowse, saveBrowseFileHere, showBrowseEditHint · index.html body.browse-mode.browse-file (#unsaved-copy-indicator, #file-link-indicator) · 2a20cbd5 tree-management.ts isSourcesMenuOffered + vw-file-row (Prameny i v souboru), bottom-sheet.ts showMoreMenuSheet sheet-stats (viewMode && browse), index.html body.view-mode.browse-file .vw-file-row · strings.ts viewMode.exportSwitch, exportHint, localOnly, offToastLocal, saveHere, goOnline, banner, share.welcomeBrowse, welcomeEdit, welcomeView, giftTree.review.appBrowse, viewMode.existingTitle · dirigent:spec/153 K2.1, K2.3 · app:98710e09 -->

<a id="A9.9.4"></a>
### A9.9.4 The recipient's introduction

A file in view mode (the app from the Gift, saved HTML with **Open in view mode**) shows at its first opening, in the
window of the former welcome, an introduction: what the tree offers and where to start.

- **Contents:** at the top the recommended lists with their tours and **Slideshow**
  ([A11.11.5](A11-lists-of-people.md#A11.11.5)); then **What to look at**: the map (the tree has places), the timeline
  (the tree has years), houses (the tree has a numbered house), the fan of the person in focus and the tree overview
  with the largest family lines, each with **View ›**, which closes the introduction and opens the view;
  **How the tree reads** with small cards of the person in focus and their parents; **What works here** (**Person**,
  **Search** with **View ›**, **Photos and documents**, **For the family**). Under the buttons how the tree moves,
  that nothing changes here by mistake and where changes stay, with a link into the help; in a file from the Gift also
  **The package's start page ›**.
- **Buttons:** the main **Browse**. With the giver's name or message the introduction has the welcome's header
  (giver, message) and also **Add what I know** ([A9.9.3](#A9.9.3)). A reply, a newer version and a tree already in
  the browser keep their own dialogs.
- **Once:** that the introduction was seen is remembered by the browser for the file (by its export, otherwise by its
  address); when the browser allows nothing to be saved, the introduction shows every time. A link with `#tour=` goes
  straight into the tour, with `#play=` into the slideshow, without the introduction, and does not count the
  introduction as seen ([A11.11.6](A11-lists-of-people.md#A11.11.6)).
- **Again:** the **Actions** menu (⋯) has in view mode the row **Introduction**, with the giver's name or message
  **Introduction and message**; in a file as the first row, in one's own app right under the view mode switch. It is
  also in the eye's bubble and on a phone in the state sheet under **Edit** and in the **More** sheet at
  **Recommended to look at**. A reopened introduction has **Close** and ×, never **Add what I know**; after closing,
  the focus returns to where it was opened from.
- **Phone:** the introduction fills the screen, the buttons side by side at the bottom, the message collapsed to 4
  lines with **Whole message**; the Back button closes it. In landscape two columns. On a touch device the targets
  are at least 44 px.
- **Limits:** only in view mode; in editing the menu has no row **Introduction**.
- **Controls:** a file in view mode; **Actions** (⋯) → **Introduction** / **Introduction and message**; on a phone
  **More**.
- **Since:** app 3.40.0

<!-- zdroj: app:06caefdd src/browse-start.ts (model: seznamy, mapa jen s místy, časová osa s roky, domy s domem s číslem, vějíř, přehled; viděno podle exportId, jinak adresy, localStorage, jinak sessionStorage, odmítnuto obojí = pokaždé; tourHashScope), src/ui/browse-start-ui.ts (okno uvítání, Prohlížet hlavní, Doplnit, co vím jen s podpisem nebo vzkazem, Zavřít při znovuotevření, nápověda, coverHome jen na file:), src/ui/share-ui.ts (odpověď, novější verze, existující strom beze změny) · app:679f9aac (⋯ Úvod / Úvod a vzkaz jen v režimu prohlížení, v souboru první řádek, ve vlastní aplikaci pod přepínačem; Více, bublina oka, list stavu; Zavřít a ×, fokus zpět; telefon ≤ 640 celá obrazovka, vzkaz 4 řádky, Zpět zavře; na šířku dva sloupce; 44 px) · test browse-start.test.ts, browse-intro-menu.test.ts · strings.ts browseStart.* (secLook, secRead, secCan, show, personTitle, searchTitle, mediaTitle, familyTitle, help, fullMessage, menuIntro, menuIntroMsg, coverHome), share.welcomeBrowse, welcomeEdit · CHANGELOG.cs.md 3.40.0 „Darování rodokmenu“ · dirigent:prace/1221-app-darek-pruvodce (ZADANI_DEV_uvod-obdarovaneho.md) -->

<a id="A9.9.5"></a>
### A9.9.5 A file opened again: the saved copy

Edits in a gift and in an HTML file are saved to a copy of the tree in the browser; the file itself does not change. When
the same file is opened again, the window **This tree is already saved in the browser** asks which tree to continue with.

- **When the window shows:** after opening a file whose tree is already saved in this browser, and after **Edit** in it.
  A file with a reply to one's own shared tree offers a merge instead.

| Choice | What it does | The saved copy |
|---|---|---|
| **Continue in the saved copy** (main) | opens the tree with all edits | work goes on in it |
| **View the tree from the file** | shows the tree as it was sent, read-only | unchanged |
| **Start again from the file…** | replaces the copy with the tree from the file and opens it | a backup of it is saved first |

- **Limits:**
  - the sentence “The copy was edited …” with the date is in the window only when the copy has something the replacement
    would lose: a different fact, source, photo, file, list or saved view. When the time of the edit is not known, the
    window says “The copy differs from the file.”;
  - an edit taken back, mere viewing, the results of the tree check and the same photos stored in another way do not
    count. What cannot be compared (a locked copy that was edited at some time) the app rather takes as changed;
  - **Start again from the file…** first asks when the copy has changed (**Replace the copy**); an unchanged one it
    replaces at once. The backup **Before import** is made in both cases, even with automatic backups off: **Manage
    trees**, the menu of the tree, **Backups** ([S6.5](S6-tree-from-another-program.md#S6.5));
  - an encrypted copy is unlocked first, before it is opened or replaced;
  - until the copy is read, the file stays read-only. When it cannot be read, the file stays shown;
  - Esc and × close the window; the file stays open for viewing and the copy does not change.
- **Example:** Marie Vlková got a gift with a family tree and added a date in it. When the file is opened next time, the
  window says “The copy was edited …”; **Continue in the saved copy** opens the tree with the added date.
- **Controls:** only in a file: the window by itself after opening, or **Edit**.
- **Since:** app 3.44.0. Up to app 3.43.0 the window was called **Tree already exists**, its choices **View stored
  version**, **View embedded version** and **Update storage**, and it could report a change even when nothing was edited.
  A file saved by an older app keeps the earlier window.

<!-- zdroj: app:4078d9b71 src/stored-copy.ts sameStoredCopy, KEPT_BY_THE_APP, comparable · src/data.ts storedCopyChanged, importFromViewMode update (createSnapshot pre-import vždy), getExistingTreeFromExport · src/ui/app-mode.ts showExistingExportDialog, viewStoredVersion, viewEmbeddedVersion, updateStoredVersion, stayWithFile, initViewMode (ne u odpovědi) · app:3cf058f88 src/data.ts switchToStoredVersion, isLeavingFile · index.html #existing-export-modal · strings.ts viewMode.existingTitle, existingMessage, viewStored, viewEmbedded, startAgain, copyEdited, copyDiffers, startAgainConfirm, startAgainOk · dirigent:prace/1230-app-darek-ulozena-kopie -->

<a id="A9.10"></a>
## A9.10 Search of the tree

The field **Search the tree…** in the bar (in a narrow bar **Search…**) searches everything the tree holds and shows
what it found under the field in groups by type. It searches people by name as before
([A4.8](A4-surnames-and-families.md#A4.8)); the person picker in dialogs stays **Search person…**.

- **An empty field** shows "Searches people, stories, notes, houses, sources…", the line "Several words = all of
  them. "A phrase" in quotes." and the list of people as before.
- **The groups** always come in this order; an empty group is not shown:

  | Group | What it searches |
  |---|---|
  | **People** | names (also the married name and surname, other forms of the name and of the surname), birth and death (date, place, address), cause of death, house, open question, REFN, occupation, events (own title, date, place, value), marriages (date and place), the role of a godparent or witness at someone else's event and the people at one's own events; not placeholder people |
  | **Houses** | name, title, numbers (also an older number of a merged house) and "municipality number", as the search of houses ([S10](S10-houses.md)) |
  | **Stories** | title and text of a person's or a couple's story |
  | **Notes** | notes of a person, of events (not occupations), of a couple and its events and the author's note of a story |
  | **Couples** | place of the beginning and end, address, both partners and the couple's events |
  | **Sources** | title, archive, call number, folio, link, note, transcript, reading, text and author from GEDCOM and the captions of clippings |
  | **Materials** | title, file name and description; not removed ones |
  | **Hypotheses and conflicts** | the research in the tree: hypotheses (title, note, decision, titles of versions, number H…), conflicts (title, values, decision, number X…), searched and waiting |
  | **Places** | names and other names of a place, why, what is missing, untraced places and the source's title |
  | **Lines and lists** | the research's lines and lists of people by name |
  | **In the research** | records of the research through the bridge ([S4.7](S4-research-from-the-app.md#S4.7)) |

- **The query:**
  - upper and lower case and diacritics do not matter; ß = ss, ł = l, đ = d, ø = o, æ = ae, œ = oe;
  - words are split by a space, a comma and a semicolon; several words = all of them must be in one object, in any
    fields;
  - a phrase in quotes ("…", „…“, “…”) must stand whole in one field; unclosed quotes hold to the end of the query;
  - the number of a person, hypothesis or conflict finds the object by number and as text: P12 is the same as P0012
    (likewise H…, X…);
  - people are searched from the first character by [A4.8](A4-surnames-and-families.md#A4.8), houses from three
    characters. The other types only once the query has a word of at least three letters or digits, a phrase in
    quotes or a number P…, H… or X…; until then "Other types from 3 characters" stands under the people.
- **People:** first the people found by name, as [A4.8](A4-surnames-and-families.md#A4.8) sorts them; after them
  come the people the query finds only in other fields, with the field and a snippet. When the tree can be edited,
  they have **Edit ›**.
- **Order inside a group:** first those found by number, then by how many words of the query are in the title
  (name), then alphabetically.
- **Snippet:** at most 120 characters of the text of the field where the query stands, starting at the beginning of a
  word about a third of its length before the match, "…" where the text goes on, the matches highlighted.
- **The list under the field:**
  - a group's heading "People · 12"; a group shows 5 people, of the other types 3 each. **Show all (n)** opens the
    panel **Search results** with this type only ([A9.10.1](#A9.10.1));
  - when the query finds only people, the list has no groups as before (whole, 50 rows at a time);
  - the footer **All results (n) ›** when the list shortened or hid something;
  - "Still searching…" while further groups are coming; nothing: "Nothing found for “Horák mill”";
  - a screen reader hears the count 500 ms after the search ends: "12 people · 20 in total".
- **Types:** above the list the chips **All** and the types the query found (when the query is long enough and found
  something, or when a choice is on).
  - a click turns a type on or off; turning off the last one brings back **All**. The choice applies to the list and
    the panel, in memory only;
  - it holds until the search is closed: × in the field, Esc in an empty field, **Cancel** on a phone, an erased
    query;
  - the field has the badge "2 types" with the tip "Searching only in: …";
  - when the choice hides everything: "Nothing in the chosen types. In the others: 4" and **Search all types**;
  - without the type People the filter button is off ("Filters apply to people").
- **Search scope** ([A4.8.2](A4-surnames-and-families.md#A4.8.2)) narrows people, couples, stories, notes and the
  research in the tree to the objects of people in the scope; houses, sources, materials, places and lists not. An
  empty result in the scope says what is in the whole tree ("Nothing in the direct line. In the whole tree: 3 people,
  1 note."), with **Search the whole tree**.
- **Limits:**
  - it searches what the open tree holds. A copy (an HTML file, a gift) carries the protection of the living in its
    data already: a protected person is not found in it by anything the copy hid
    ([S11.2](S11-protecting-living-people.md#S11.2));
  - in a read-only copy and in view mode ([A9.9](#A9.9)) the search works, it only edits nothing
    ([A9.10.2](#A9.10.2)); the group **In the research** is not there;
  - the search index is built after a change of data, on the first entry into the field, 1000 objects at a time (on a
    phone 500).
- **Controls:** the field **Search the tree…** in the bar; the keys / and Ctrl+F ([A9.8](#A9.8)); arrows and Enter in
  the list. On a phone **Cancel** closes the search.
- **Since:** app 3.36.0
- **From app 3.44.0:** people are shown at once while typing. The other finds, houses and the research included, come under
  them after a short pause in typing; another letter stops them. Rows already in the list do not move. Houses are also
  searched by a query shorter than three characters ("no. 9").

<!-- zdroj 3.44.0: app:4a35bce5c, 46be8629b -->
<!-- zdroj: app:cc8fc500 src/fulltext/fulltext-index.ts (hlavička: pole osob, poznámek, svazků; FT_TYPES pořadí; kopie nese ochranu; dávky 1000/500 isPhoneBar) · src/fulltext/fulltext-query.ts parseQuery, ftQueryReady (FT_MIN_WORD 3, fráze, číslo) · src/fulltext/fulltext-fold.ts foldText (ß, ł, đ, ø, æ, œ) · src/fulltext/fulltext-search.ts matchFtDoc (byNumber), sortScored (číslo, titleScore, collator) · src/fulltext/fulltext-snippet.ts FT_SNIPPET_MAX 120 · src/fulltext/fulltext-choice.ts (paměť volby typů, kdy končí) · src/person-picker.ts renderFt (osoby filterAndSort + připojené z rejstříku, domy findHousesByQuery, FT_NARROWED), drawFt (5 osob, 3 ostatní, Zobrazit vše, Všechny výsledky, Hledá se dál, typesNone, min3, nothing, narrowElsewhere) · src/house-search.ts findHousesByQuery (≥ 3 znaky, nejvýš 5) · src/ui/search.ts (placeholderTree, filtersPersonsOnly :276, cancelSearch → setFtTypes(null)) · src/ui/misc.ts:1551, :1589 (Ctrl+F, /) · strings.ts search.placeholderTree, placeholderShort, shortcutAriaTree, fulltextHint, fulltextSyntax, filtersPersonsOnly, search.ft.* (group, groupHead, more, all, pending, edit, allTypes, typesNone, searchAllTypes, typesBadge, typesBadgeTitle, min3, nothing, narrowElsewhere, resultsSummary), searchScope.searchWhole · commity 236607e3, a17c8a01, d6cb45af, e9c93ef5, 8f94709f, 7cf0694d, 083bcddb, a4775428, ae50c9df, 575bc8d5, 62c535c6 · CHANGELOG.cs.md 3.36.0 „Hledání v celém stromu“ · dirigent:spec/165 §1–§6 -->

<a id="A9.10.1"></a>
### A9.10.1 The panel Search results

**All results (n) ›** and **Show all (n)** open the panel **Search results** with all found rows.

- The panel has its own field with the query, the type chips (the same choice as in the list) and the subtitle
  "“Horák mill” · 14 results". Rows are drawn 50 at a time. The search scope from the bar applies here too.
- **Results to a list ›** saves the people found as a list of people ([A11.5](A11-lists-of-people.md#A11.5)). It is
  not shown without people found, when the type People is not chosen and when lists cannot be changed.
- Opening a result closes the panel ([A9.10.2](#A9.10.2)); the query stays.
- **Controls:** **Esc**, **×** or **Close** return the cursor to the field in the bar. On a phone the panel fills
  the screen.
- **Since:** app 3.36.0

<!-- zdroj: app:cc8fc500 src/ui/fulltext-results-ui.ts showFtResults (panelTitle, panelSub, ft-results-query, FT_PANEL_BATCH 50, toolbarScopeIds), :97 ft-results-tolist (search.toList + ›; skryté bez osob, bez typu person, seznamy jen ke čtení), closeFtResults (focus zpět, ne na telefonu) · strings.ts search.ft.panelTitle, panelSub, search.toList, buttons.close · dirigent:spec/165 §3 -->

<a id="A9.10.2"></a>
### A9.10.2 Where a result leads

A click on a result (or Enter) opens the object where the text stands. The list closes and the query stays, so the
next result can be opened.

| Result | Where it leads |
|---|---|
| person | focuses the person in the view as before (a row of the Table, the map, a card in the tree) |
| person, **Edit ›** | the person editor with the field where the text stands shaded for about 2.5 s; a marriage opens the relationships panel, an event the event editor |
| story | the story window with the match highlighted |
| note | the note field in the owner's editor; a note of a couple's event the event editor, the author's note of a story the section **What the text is based on** |
| couple | the editor of the couple's event or the relationships panel |
| source | the source editor with the field shaded (transcript expanded) |
| material | the details with the description shaded, otherwise the image viewer, otherwise the owner |
| hypothesis, conflict | **What the research knows** at the hypothesis or conflict |
| place | the **Places** manager |
| line, list | the line's window; the lists of people |

- **Limits:** where the tree cannot be changed (a read-only copy, view mode, a read-only device), nothing is edited:
  a person's detail opens the person page with the match highlighted, a source its viewer. The highlight in a window
  lasts while the window is open.
- **Since:** app 3.36.0

<!-- zdroj: app:cc8fc500 src/ui/fulltext-reveal.ts (hlavička: osoba fokus / Upravit na poli, vyprávění markFound, poznámka v editoru vlastníka, pramen editor nebo prohlížeč, materiál, výzkum v Co ví výzkum, místo, linie a seznam; kde strom nejde měnit: stránka osoby, prohlížeč pramene; FT_FLASH_MS 2500) · src/ui/search.ts openFtHit · strings.ts search.ft.edit · dirigent:spec/165 §5 -->

<a id="A9.11"></a>
## A9.11 Add a parent, partner, child or sibling

The dialog **Add parent**, **Add partner**, **Add child** and **Add sibling** (from the person menu, from the card and
from the window **Relationships: {name}**) writes a new person, or links a person who is already in the tree (**Link
existing person**).

- **Closing with details filled in:** ×, **Cancel** and Esc ask as when editing a person: **Unsaved changes**
  (“Person details have unsaved changes.”) with **Stay**, **Discard changes** and **Add** (when linking, **Link**).
  What counts is the given name, surname, date and place of birth and death, the ticked death and, when linking, the
  chosen person; the prefilled sex and the other parent do not. Esc while the question is open returns to the dialog.
  With nothing filled in, the dialog closes at once.
- **Enter** moves to the next field: given name, surname, sex, date and place of birth, date and place of death. In
  the last visible field it adds the person. A phone keyboard has “next” on the Enter key, in the last field “done”.
- **Sex:** the switch **Male** / **Female** / **Unknown**. Until someone chooses it, it is set by the given name and
  beside it stands “guessed from the given name”, or “can't tell from the given name” (a name of both sexes, a name
  outside the app's list of names). The first word of the name decides. An own choice ends the guess. The sex is
  guessed only when entering by hand (the dialogs **Add…**, editing a new person), never on import, in the research,
  in the Table or at a saved person. The tree's first person has under the sex “The sex helps suggest a partner and a
  married surname.”
- **Prefilled surname and birthplace** by the family, with a note under the field saying where they come from:

  | Who | Surname | Birthplace |
  |---|---|---|
  | child | the father's, without him the mother's, in the form for the child's sex (“from the father, feminine form”) | the place of the parents' marriage, otherwise the birthplace of the youngest sibling |
  | father | the child's (“from the child”) | – |
  | sibling | the person's (“from the sibling”) | as for a child |
  | mother, partner | not prefilled; the field is **Surname at birth** | – |

  × **Clear the suggested value** empties the field for good; a rewritten value is not prefilled again. Prefilling
  alone is not an unsaved change.
- **Link existing person** is a text link in the dialog's footer.
- **Add and another child** / **Add and another sibling** (also Ctrl+Enter, on a Mac ⌘+Enter): the person is saved
  as an own step of **Undo** and the dialog stays open with the surname, place and other parent; at the top stands
  “Added: …”. On a phone the main button is at the top, under it side by side **Add and another child**
  (**Add and another sibling**), the link **Link existing person** and **Cancel**.
- **Twin of the previous child** (only **Add child**) takes over the date and place of birth of the previous child:
  the child added in the same dialog, otherwise the couple's last born child with a birth date. Switched off, it
  restores what was in the fields.
- **Add partner:** the row **Marriage** (**Date of marriage**, **Place of marriage**) is written to the union. When the
  person has marriages without an end, the dialog asks about at most two: “Previous marriage: {name} – how did it
  end?” with the choices **Death** (preselected by the partner's date of death; the marriage stays and the partner is
  marked deceased), **Divorce** (the union will be divorced) and **Unknown** (nothing changes); “optional – nothing
  changes without a choice”. Further such marriages: “more open marriages in Manage relationships”. The whole adding
  is one step of **Undo** (“adding partner {name}”).
- **Places:** the place of birth and of death offers the tree's places. From app 3.44.0 they are offered in
  alphabetical order.
- **Link existing person** searches for the name already typed, and the cursor stands in the search.
- **Add child:** a similar person who is already a child of the person is told above the offer of similar people:
  “{name (*year)} is already a child of this couple.” when they are also a child of the chosen other parent, otherwise
  “{name (*year)} is already a child of {parent}.” ([A5.6.2](A5-tree-check.md#A5.6.2)).
- **Date** in all date fields (editing a person, the dialog Add…, an event, a union, a source) has one hint: “Exact,
  year or estimate: 15 May 1880 · about 1880 · before 1900 · 1880–1885”, in the field as an example “15 May 1880 ·
  about 1880 · before 1900 · 1880–1885”. An unreadable date is not saved.
- **Checking the date under the field** (editing a person, **Add…**, the guide **Add family**, events, a union, a
  source): after a pause in typing (about 0.6 s) or when leaving the field, what is wrong stands in place of the hint:
  “31 February does not exist (at most 29 days).”, “Month 13 does not exist.”, “The date can't be read; e.g. 15 May
  1880, about 1880, before 1900.” **Save** with such a field does not open a window: it focuses the first such field
  and unfolds the folded part around it. A date with a question mark (“1926?”) is saved as about 1926 and under the
  field stands “will be saved as about 1926”; the GEDCOM import does not change. On a phone the dialog with a date
  field fits above the keyboard.
- **An empty form** adds nobody (**Add**, **Add and another child** or Ctrl+Enter, on a Mac ⌘+Enter): the dialog stays
  open, above the buttons stands “Nothing to add – a name is needed first” and the cursor goes to the name. The
  sentence disappears as soon as something is typed or chosen. A prefilled surname and place left over after **Add
  and another child** and a guessed sex do not count as filling in. Before, an empty form added a person without
  a name (“?”); the second parent “?” at **Add child** stays.
- **Undo after adding a parent (an app newer than 3.41.0):** a couple that arose only by adding a parent disappears in
  the same step in which it loses its last child, also through **Reassign…**. A couple with details of its own, a
  couple entered by a person or taken from an import, and a couple whose child was deleted from the tree altogether
  stay. Empty couples left from earlier are found by the tree check ([A5.11.3](A5-tree-check.md#A5.11.3)).
- **A photo and Add and continue (an app newer than 3.41.0):**
  - the circle in the dialog's header chooses the new person's photo at once, as in the window **Add person**
    ([A9.14](#A9.14));
  - **Add and continue** adds the person with the relationship as one **Undo** step and opens the window for editing
    them, with events, sources and attachments. After it is closed, the window the adding started from comes back,
    with its unsaved edits too. With **Link existing person** it is not offered.
- **Controls:** app: the person menu, the card, the window **Relationships: {name}** › **+ Add …**; in the dialog
  **Add and another child**, **Twin of the previous child**, **Marriage**.
- **Since:** app 3.38.0

<!-- zdroj 3.38.0: app:771806f1 src/ui/gender-guess.ts (ruční zadání: Přidat… a nová osoba; ne import, výzkum, Tabulka, uložená osoba), src/given-name-gender.ts guessGender (první slovo), strings.ts guessed, notGuessed, firstGenderHint · b95f438d src/ui/relation-prefill.ts prefillSurname, prefillBirthPlace (sňatek rodičů, nejmladší sourozenec), clearPrefill, fromFather … fromSiblingNamed · 77ba9a6d src/ui/relation-modal.ts addMore (Ctrl/⌘+Enter, vlastní krok undo, Přidáno), twinSource (přidané v dialogu, jinak naposledy narozené dítě páru s datem), MAX_PREV_UNIONS 2, openMarriages, Sňatek ke svazku, undo addPartner · edc722e4 src/ui/date-field-check.ts (600 ms, opuštění pole, Uložit zaměří a rozbalí, 1926? → kolem), strings.ts dates.noSuchDay, noSuchMonth, unreadable, savedAsAbout · dirigent:spec/178 §2, §3, §5, §11 · dirigent:prace/1210-app-178-p1 -->
<!-- zdroj: app:315dc241 src/ui/relation-modal.ts (prázdný formulář: nic nepřidá, dialog zůstane; předvyplnění a odhad pohlaví se nepočítají), strings.ts relationModal.nothingToAdd · dirigent:prace/1211-app-drobnosti-338b5 T3 (důsledek: „?“ rodič/partner prázdným formulářem už ne, „?“ druhý rodič u Přidat dítě dál) -->
<!-- zdroj: app:b49b0497 src/ui/relation-modal.ts hasRelationModalChanges (rel-firstname … rel-deathplace, rel-is-deceased, v propojení relationPicker), requestCloseRelationModal (showUnsavedEditorDialog, linkButton / buttons.add), src/ui/misc.ts (Esc: otevřený dotaz → zůstat) · strings.ts personModal.unsavedMessage, relationships.unsavedTitle, unsavedStay, unsavedDiscard · app:b2717260 (Enter a enterkeyhint next/done, nextVisible) · 63ad717d (places-datalist u místa narození a úmrtí) · 471774be src/ui/relation-modal.ts (relationPicker.search napsaného jména), src/ui/duplicate-suggest.ts alreadyChildNotes, strings.ts duplicates.alreadyChildOfCouple, alreadyChildOf · 46671b2b strings.ts personModal.dateHint, placeholders.flexDate, personModal.invalidDate · src/ui/context-menu.ts, relationships-panel.ts, renderer.ts addRelation · strings.ts relationModal.addParent, addPartner, addChild, addSibling, linkExisting · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-ux-opravy C2, Z2, Z7, Z9, Z12 -->

<a id="A9.12"></a>
## A9.12 The Add family guide

The guide **Add family** writes around one person at once the parents, a partner, siblings and children. The surname
a row offers comes from the person's family line.

- **Surname, until someone types one:**
  - **Mother** and **Partner** have no surname prefilled; for the mother and a female partner the empty field shows
    **Surname at birth**;
  - **Father** and **Sibling** have the family line's surname: the person's surname, for a woman its masculine form
    by the tree's rules (Horáková → Horák, [A4.5](A4-surnames-and-families.md#A4.5));
  - **Child** has the father's surname: of the couple's man (the person, or the partner with a surname filled in),
    otherwise the family line's;
  - a woman gets the feminine form by the tree's rules (Horák → Horáková); a tree without feminine forms leaves the
    surname as it is;
  - changing the sex in a row recalculates the form; a typed surname is no longer overwritten.
- **Example in the year fields:** “Born, e.g. about 1950”, for the partner “Wedding, e.g. 1975”.
- **Enter** moves to the next field; in the last field it adds the family.
- **Sex** is a narrow switch **M** / **F** / **?** (the whole word in the tooltip and for a screen reader). At a
  sibling, child and partner of unknown sex it is guessed by the given name as in [A9.11](#A9.11); under the row stands
  “sex guessed from the given name”, possibly “ · feminine form of the surname”.
- **Siblings' birthplace** and **Children's birthplace:** one field for all new siblings and one for all new children,
  prefilled with the person's birthplace (“from {name}”, × **Clear the suggested value**); it is written to each new
  person.
- **Where the surnames come from:** once under the part with the person: “Surnames from Josef Horák (women in the
  feminine form); the mother and a female partner by surname at birth.” Each suggested surname says in its tooltip
  whose it is.
- **Phone and tablet:** the sex switch fills the left column and the row's × stands beside its heading.
- **Controls:** app: **Add family…** (the person menu, a button in the toolbar).
- **Since:** app 3.38.0

<!-- zdroj 3.38.0: app:ec41f1f7 src/ui/family-wizard.ts (segment M/Ž/?, guessGender u sourozence, dítěte a partnera neznámého pohlaví, genderGuessed, feminineSurname, placeSiblings, placeChildren s fromPerson a ×, surnameNote, Enter v posledním poli přidá) · strings.ts familyWizard.genderShort, genderGuessed, feminineSurname, placeSiblings, placeChildren, fromPerson, surnameNote · dirigent:spec/178 §2, §4 · dirigent:prace/1210-app-178-p1 -->
<!-- zdroj: app:8b537def src/ui/family-wizard.ts wizardFamilySurname (masculineFormIn), wizardSurnameFor (mother, partner ''; child: muž páru), refreshWizardSurnames (birthSurname u matky a partnerky, autoLast, existingId), feminineFormIn · strings.ts familyWizard.birthSurname, roles · 46671b2b strings.ts familyWizard.year, weddingYear · b2717260 src/ui/family-wizard.ts (Enter → další pole, v posledním blur) · strings.ts familyWizard.menu, title, save · dirigent:prace/1210-app-ux-opravy C7, Z7, Z9 -->

<a id="A9.13"></a>
## A9.13 Editing a person, relationships and Undo

What editing a person and the window **Relationships: {name}** say before something changes, and how the change
history names people.

- **Sex of a person with a partner:** changing male ↔ female when editing a person shows before saving “{name} has a
  partner: the relationships change their names with the sex too (husband ↔ wife, father ↔ mother).” (more partners:
  “has N partners”).
- **Residence:** under the field **Residence** is the link **+ address, since when**: it opens the last residence
  event, where the house and the date are written; without one, a new residence event with the place from the field.
  A person not yet saved and a locked person have no link.
- **Denomination:** the event field **Denomination** offers the tree's values (the most frequent first) and common
  ones (Roman Catholic, Lutheran, Reformed, Greek Catholic, Orthodox, Jewish), at most 8, narrowed by what is typed.
- **The field Religion in editing a person** beside occupation and residence writes one religion event (the first in
  time); further religion events it names under the field (“and 2 more in the events”). It offers the same values.
  The part's hint: “Stored as occupation, residence and religion events; the trade shows on the card in the detailed
  density.”
- **The event type** is chosen from a list with the field **Search event types…**: a type is found by its name and
  by the words of its kind in all the app's languages (“náboženství”, “faith”, “Konfession”, “wyznanie” find
  religion); the word that matched stands dimmed beside it. Nothing: “No event type matches”. On a touch screen the
  system's choice stays.
- **Reassign…** (a child's parent) sorts the candidates into groups: **Partners of the other parent** (partners of the
  parent who stays, with the marriage “∞ Josef Horák 1886”), **Fitting age** (born 15 to 50 years before the child),
  **Others** and finally, dimmed, those born after the child. Without the child's birth year only the partners of the
  other parent are told apart.
- **Move to another couple…** (in the heading **Parents** of the relationships window) moves the child to both people
  of another couple: at the top “{child} – now with the couple {a} + {b}.”, **Search couples**, **Nearby** (the
  parents' other unions, the unions of their siblings and of the grandparents), **Other couples** (by the year of
  marriage), at a couple “∞ 1886 · 3 children”. It does not offer a couple with the child itself or its descendant,
  with a placeholder “?” or with a locked person. Without a couple “No other couple in the tree.” **Move** is one step
  of **Undo** (“moving {child} from {couple} to {couple}”) and the window says “{child} moved from the couple X to the
  couple Y.”
- **Sources and attachments:** the sources of the whole person are in the part “Other sources for the person (beyond
  single facts)”. An empty part says how many citations are at the facts: “The sources of the birth, death and
  events are with those entries above (N).”
- **Photo and notes:** the summary of the folded part counts a photo right after choosing or removing it, before
  saving.
- **Removing a partner with children:** the couple's children stay with both parents and the window says so above
  the buttons: “The couple's child stays with both parents.” / “The couple's children (N) stay with both parents.”
  For a union with a photo it stands already in the confirmation. A locked person gets a message in the same place.
- **Undo and the change history** name a person with the birth year in words as in the text: “(* before 1930)”,
  “(* about 1957)”, “(*1925–1928)”, a period “from 1871 to 1882”; not the stored marks “<1930” or “1925..1928”. The
  step **Reassign…** names the whole relinking: “relinking {child} from {parent} to {parent}”.
- **Controls:** app: **Edit…** (editing a person: **Religion**, the event type); **Manage relationships** (the window
  **Relationships: {name}**: **Remove**, **Reassign…**, **Move to another couple…**); **Undo** (Ctrl/Cmd+Z), **Change
  history**.
- **Since:** app 3.38.0

<!-- zdroj 3.38.0: app:1013bcd3 src/ui/person-modal.ts pole Vyznání (religionField, religionMore, originHint), výběr typu události s hledáním (typeSearch, keywords všech jazyků, typeSearchNone; dotyk nativní výběr) · af949e72 src/relink-candidates.ts reassignGrouping (FIT_AGE_MIN 15, FIT_AGE_MAX 50, bornAfter), moveCouples (barred potomci, „?“, zamčení; near: svazky rodičů, sourozenců rodičů, prarodičů; other podle roku), src/data.ts přesun k páru, src/person-picker.ts skupiny · strings.ts relationships.reassignGroups, moveToPair, movePair.*, undo.moveToCouple · dirigent:spec/178 §9, §15 · dirigent:prace/1211-app-178-p3 -->
<!-- zdroj: app:d5a08279, f263f5f9 src/ui/person-modal.ts updateGenderChangeNote (uložená osoba, partneři bez „?“, muž ↔ žena), src/ui/relationships-panel.ts (unionChildrenStay: s fotkou v potvrzení, jinak setRelationshipsNote; removeLocked) · strings.ts personModal.genderChangeNote, relationships.unionChildrenStay, removeLocked · app:092a3005 src/ui/person-modal.ts openResidenceEvent (latestQuickEvent, showAddEventModal s místem; skryté u nové a zamčené), src/ui/person-events.ts renderEventValueOffer (religion, max 8) · strings.ts personModal.residenceMore, events.religionCommon, valueOffer · app:c33a5a9f src/ui/sources.ts (emptyFactsAbove), src/ui/person-modal.ts updatePhotoNotesSummary · strings.ts sources.personOtherTitle, emptyFactsAbove, personModal.sectionSources, sectionPhotoNotes · app:2e1924eb src/dates.ts readableYear, src/data.ts auditPersonName · 61b8b339 src/data.ts reassignParentChild, strings.ts undo.reassignParent · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-ux-opravy O4, Z15, P4, Z9 -->

<a id="A9.14"></a>
## A9.14 A person just added shows

A person who has just been added shows in the tree; people can be opened from the keyboard and from the search.

- **After adding** (the dialogs **Add…**, the guide **Add family**, a new person from editing a person, closing **Add
  and another** with the last person added) the new person's card lights up for two seconds. When it is off screen,
  the view moves to it. A grandparent beyond the set depth of ancestors raises the depth by one. A person without
  relatives becomes the central person. With reduced motion the card does not light up.
- **Show:** the notice with **Undo** after adding has **Show** before it: the view shows the added people again.
- **+ Family:** the card of a person without parents, partner and children has **+ Family** on its bottom edge, which
  opens the guide **Add family** ([A9.12](#A9.12)). On a phone it is 28 px high and takes a tap on an area of 44 × 44 px.
- **The keyboard on a card:** Enter opens editing the person; Space, the menu key and Shift+F10 the person menu. In
  view mode and in a read-only copy Enter opens the menu. The card's tooltip ends with “Click opens the menu · Enter
  edits”.
- **Search:** every person's row in the results of **Search the tree…** has a pencil “Edit {name}” (always shown; on
  touch and on a phone 44 px) that opens editing the person at once; Shift+Enter on the highlighted row does the same
  ([A9.10](#A9.10)).
- **A new person all at once (an app newer than 3.41.0):** the window **Add person** takes everything in one go:
  - **a photo** can be chosen at once, before the name too: by clicking the circle in the header, by dragging a
    picture onto it, or by pasting from the clipboard while the circle is selected;
  - **Save and continue** (Ctrl+Enter, on a Mac ⌘+Enter) saves the person as one **Undo** step and the same window
    goes on with editing them: events, sources, attachments and relationships;
  - **Undo** in the header takes the saved person away again and brings back the filled form with the photo, as long
    as adding them is the last change;
  - closing before saving asks, because the whole form with the photo is discarded; after saving only the changes made
    since are discarded.
- **Controls:** app: the card, **Show** in the notice, **+ Family**, the pencil in the search results.
- **Since:** app 3.38.0

<!-- zdroj 3.38.0: app:a6e3576e src/ui/reveal.ts (rozsvícení 2 s, posun pohledu, hloubka předků +1, osoba sama fokus, prefers-reduced-motion), undo pill Ukázat (strings.ts undo.show) · e63f16f7, e5b77638 src/renderer.ts klávesy karty, + Rodina (addFamily, 28 px, 44 × 44 px), tooltipFoot · 7f9e656b src/ui/misc.ts toolbarSearchPicker (edit, editTitle, Shift+Enter) · e2e/reveal-new-person.spec.ts · dirigent:spec/178 §12 · dirigent:prace/1211-app-178-p3 -->
