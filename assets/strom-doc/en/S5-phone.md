<a id="S5"></a>
# S5 Research from another device

How a phone, a tablet or another computer on the home network connects with the research on the computer, what can be seen and done on it and when the connection does
not work. Describes the Strom app 3.21.2 and the research 1.25.2; changes from a later version carry its number.
From research 1.38.0 and app 3.33.0 a device opens the research in the Strom app, which the computer with the research
sends to it ([S5.8](#S5.8)–[S5.17](#S5.17)). The rules S5.1–S5.7 describe the connection and the phone's page
**Strom research**; it stays for phones paired earlier and for a computer with the devices off ([S5.9](#S5.9)).
From research 1.40.0 a phone paired by the page, on a computer with the devices on, only sends the photos it still
holds and says that it now connects through the Strom app ([S5.3](#S5.3)).

<a id="S5.1"></a>
## S5.1 The phone connection belongs to the computer and only a person turns it on

The phone connection is one for the whole computer, not for one tree. Only a person may turn it on, by confirming in a
window on the computer. It can be turned off at any time; paired phones stay paired after it is turned off and connect
again after it is turned on.

- **Limits:** the page for the phone is served by the research, not by the app. Without a running research
  ([S1](S1-connecting-app-and-research.md)) the phone sees nothing. The window "Turn on phone connection?" appears on
  the computer by itself; without an answer within 5 minutes or after **Cancel** the connection stays off. The agent
  does not turn the connection on, it may only turn it off. Where the research cannot show the window (a computer
  without a graphical desktop), it is turned on in the terminal.
- **Controls:** app: **Research → Other actions → Connect phone…** → **Turn connection on** → on the computer the
  window "Turn on phone connection?" → **Turn on**; **Turn connection off** in the same dialog · terminal: `strom
  phone on` (Enter means no), `strom phone off`, `strom phone` (state); menu **Settings → Phone connection**.
  When the connection is on, the button **Research** has a dot and the menu item is called **Phone** with the label
  **on · 2** (the number of paired phones).
- **Since:** research 1.18.0, app 3.14.0
- **From research 1.38.0 (app 3.33.0):** the connection serves devices with the Strom app too ([S5.9](#S5.9)); the
  window asks "Turn on the connection of devices?" and the item in the app is **Research → Other actions → Connect a
  device…**.

<!-- zdroj: research:src/core/phone.ts askPhoneOn, phoneOff, phoneState · src/core/dialog.ts WAIT_SECONDS · src/commands/phone.ts · src/cli/menu-settings.ts:79 · app:src/ui/phone-ui.ts:150 phoneAvailable, :731, :918 phoneMenuItem · src/ui/research-actions-ui.ts:365, :460 · strings.ts phone.menuConnect, phone.menuOn, phone.statusKeep -->

<a id="S5.2"></a>
## S5.2 The phone is paired with a QR code from the computer

The phone connects by reading the QR code shown by the dialog **Connect phone** (or by the terminal). The code holds
for 10 minutes and for one phone. The research then remembers the paired phone, and the page opens without a new
code.

- **Limits:** the phone has to be on the same local network as the computer ([S5.5](#S5.5)). The code is not sent to
  the computer in the page's address and stops holding after pairing; the dialog then has **New code**. Pairing holds
  for 400 days. The phone's name in the list is derived from the browser, e.g. "iPhone (Safari)". After pairing, the
  phone opens the tree for which the code was shown last. The page speaks the language the app had when the code was
  shown.
  A computer with several networks (Wi-Fi and cable) offers a code for each of them (**Other network: …**).
- **Controls:** app: in the dialog **Connect phone** the QR code with the text **Code valid for … more, for one
  phone.**; after reading **Paired: iPhone (Safari)** and **Connect another phone** · phone: the camera (iPhone) or
  the camera or Google Lens (Android) · terminal: `strom phone qr` (only in a person's terminal, not for the agent).
  On the page, **Icon on the home screen** adds an icon that opens the page without pairing; it can be added within
  10 minutes of pairing.
- **Since:** research 1.18.0, app 3.14.0
- **From research 1.38.0 (app 3.33.0):** a new code is always a code for the Strom app ([S5.10](#S5.10)); a phone
  paired earlier pairs with the app by it. Until it is paired again, it keeps opening the page **Strom research**.

<!-- zdroj: research:src/core/phone.ts PAIR_MS, PHONE_KEY_DAYS, HOME_MS, pairCode, pairPhone, pageLang, phoneName · src/commands/phone.ts qr · app:src/ui/phone-ui.ts · strings.ts phone.qrValid, phone.qrOther, phone.paired, phone.qrExpiredHint -->

<a id="S5.3"></a>
## S5.3 The phone page shows the research read-only

The page **Strom research** shows the state of the research of one tree, but decides and starts nothing in it.
Order of the parts: **Now** (whether and since when work goes on), **Finds**, **Last 24 h** (people, sources,
saves), **Progress** (the latest changes) and at the end **Waiting**.

- **Limits:** items in **Waiting** can be answered only on the computer ("Decisions are made on the computer in the
  Research overview.", [R6](R6-awaiting-action.md), [S4](S4-research-from-the-app.md)). The page does not show paths
  to files, record numbers, spending or the agent's model. **Finds** are only what the agent wrote about the family (a
  new person, family, name, child, a fact found, corrected or newly proven, a new source, a resolved conflict, a
  decided question), not a person's edits ([S2](S2-edits-from-the-app.md)); by default for the last 24 h, older ones
  up to 31 days back. **Progress** shows at most 20 changes, **Waiting** 20 items with an offer of more; the rest is
  in the **Research overview** on the computer.
  For a Strom archive (a tree without an agent) the page does not show the agent's work.
- **Controls:** phone: the switcher **Research trees on this computer** (all trees with a research on this computer,
  an archive with the mark **archive**); the page refreshes by itself every 10 s while it is visible.
- **Since:** research 1.18.0; Strom archive 1.20.0; the page in Polish 1.25.0
- **From research 1.38.0:** the page is given to phones paired earlier and, with `devices.mode off`, to all phones
  ([S5.9](#S5.9)); a phone paired with the Strom app has the screen **Research** instead ([S5.11](#S5.11)).
- **From research 1.40.0:** on a computer with the devices on, the page of a phone paired earlier shows only the card
  **This phone now connects through the Strom app**. It sends the photos the phone still holds ("2 photos are still
  being sent from this phone. New photos go through the Strom app once paired again."), and takes no new ones (the
  photo buttons disappear). When nothing waits: "Nothing waits here any more. Pairing again: on the computer in the
  Strom app Research → Other actions → Connect a device, then the QR code scanned with this phone." With the devices
  off (`devices.mode off`) the page is as before.

<!-- zdroj: research:fd3172b6 src/core/phone.ts phonePage (moved.* jen se zapnutými zařízeními, {item} = Připojit zařízení) · assets/phone/phone.js MOVED (movedCard, unsent, tlačítka fotek skrytá) · assets/lang/cs.json ui.phone.page.moved.title, moved.sending, moved.done · dirigent:spec/094 K3.10, U20, spec/157 -->
<!-- zdroj: research:src/core/phone-send.ts state, log LOG_PHONE, waiting WAITING_SHOWN · src/core/phone-finds.ts FINDS_BACK_DAYS · src/core/phone-watch.ts · assets/phone/phone.js (v1.25.2) · assets/lang/cs.json ui.phone.page.* -->

<a id="S5.3.1"></a>
### S5.3.1 Lines from the phone

In research 1.26.0 the page has the card **Lines · in the order of work**. From it a line can be moved up or down
and paused or started again, the same as on the computer ([R2](R2-lines-and-queue.md)).

- **Limits:** a line opens on a tap. For a Strom archive the research refuses a change of a line. **Waiting** can
  still be answered only on the computer.
- **Controls:** phone: **Move up**, **Move down**, **Pause**, **Start again**.
- **Since:** research 1.26.0

<!-- zdroj: research:HEAD src/core/phone-send.ts POST /phone/line/<key> · assets/lang/cs.json ui.phone.page.lines.* · CHANGELOG 1.26.0 -->

<a id="S5.4"></a>
## S5.4 Photos from the phone go to the research in batches

Photos of documents from the phone (taken on the page or picked from the gallery) are sent to the research of the
chosen tree as one batch. A note and a person can be added to the batch. **Hand over to research** closes the batch,
and the research makes tasks to sort it out, the same as with **Add materials…** ([S4](S4-research-from-the-app.md)).

- **From research 1.36.0:** the tasks to sort it out are created only with the research's setting **The agent goes
  through files sent to the research by itself** switched on ([R11.6](R11-material-from-the-user.md#R11.6));
  otherwise the photos wait in Materials, not sorted yet, and they can be sorted in the app on a computer (**Sort
  with the agent…**, [A3.5.8](A3-evidence-in-the-app.md#A3.5.8)).

- **From a research newer than 1.46.0 (an app newer than 3.41.0)** the setting is called **Processing materials with
  the agent** and the choice **By itself after upload** ([S4.4.11](S4-research-from-the-app.md#S4.4.11)); photos that
  waited are processed with **Process with the agent…**.

- **Limits:** photos are saved unchanged, in full resolution and outside the tree's history. A file the research
  already has is not sent again ("already in the research, not sent"). One photo may have at most 500 MB. Where the
  computer cannot convert the HEIC format, the page accepts only JPEG. A batch nobody hands over is handed over by
  itself an hour after the last photo. Photos taken on the page are not saved to the phone's gallery. Unsent photos
  wait on the phone and are sent by themselves once the connection is back; after a week without opening the page the
  browser may delete them.
  For a Strom archive the photos are saved to the archive on the computer.
- **Controls:** phone: **Take photo**, **From gallery** → **Photos to send** → note and person (from 2 letters, at
  most 8 suggestions) → **Done** → **Hand over to research** (for an archive **Save to the Strom archive**); **Cancel
  hand-over**, **Next batch**; for unsent photos **Save to phone**, **Discard**.
- **Since:** research 1.18.0; **Save to the Strom archive** 1.20.0

<!-- zdroj: research:src/core/phone-send.ts media, batch/<id>/done, originalMax · src/core/batches.ts PHONE_BATCH_IDLE_MS, batch.why.phone · assets/phone/phone.js · assets/lang/cs.json ui.phone.page.commit*, keep.*, st.already, offline.queue -->

<a id="S5.5"></a>
## S5.5 When the phone does not connect

The phone reaches the computer only on the same local network, through the computer's private address on Wi-Fi or a
cable, and only when the research runs on the computer. Other devices and the computer itself do not get the page.

- **Limits:**
  - another network: a guest Wi-Fi, mobile data, a VPN or a virtual network is not enough; a computer without a local
    network reports "The computer is not on any local network right now." and the connection starts by itself once on
    Wi-Fi;
  - firewall: Windows wants **Private networks** ticked and **Allow access** in the window for `node.exe`, and the
    network must have the type Private, not Public; a Mac may want **Allow**; on Linux the firewall must allow the
    connection's port;
  - port: the research tries the ports 47800–47819; when they are taken, it reports "Another program is using port
    …";
  - a change of the computer's address: phones paired before and bookmarks stop holding, and the phone has to be
    paired again (a yellow strip **The computer address changed to …** with the button **New QR**); reserving the
    address in the router helps;
  - the research is not running: the dialog shows "A phone connects through the running research." and the connection
    comes back by itself with the research;
  - research older than 1.18.0: "This version of the research does not connect a phone.";
  - the computer sleeps or is off: after two failed refreshes the page shows "The computer is not responding right
    now" with the last data and their time; the connection is retried by itself.
- **Controls:** app: when the phone does not answer within a minute after the code is shown, the dialog offers the
  list **The phone has not reached the computer yet. Check:** with the link **How to**; on an error the item
  **Phone** with the label **connection problem** appears right in the menu **Research**. The dialog offers the phone
  only on a computer with a mouse, not in Safari and only for a tree with a research. Following the research
  ([S4](S4-research-from-the-app.md)) opened by a link on a phone shows "The research runs on a computer".
- **Since:** research 1.18.0, app 3.14.0; coming back with the research after a restart research 1.19.0

<!-- zdroj: research:src/core/phone.ts lanAddresses, remoteAllowed, PHONE_PORT, PORT_TRIES, revivePhone · assets/phone/phone.js S.fails · app:src/phone.ts:235 PHONE_SILENT_MS, :286 phoneAddressChanged · src/ui/phone-ui.ts:150 · src/ui/research-ui.ts:1514 · strings.ts phone.err*, phone.check*, phone.down*, phone.older, phone.addr* -->

<a id="S5.6"></a>
## S5.6 An unpaired phone sees nothing any more

Unpairing takes access away from one phone. Turning the connection off stops the page for all phones but keeps the
pairing.

- **Limits:** **Unpair** can be undone only for 15 s (**Undo**); after that the phone has to be paired again. An
  unpaired phone sees on the page "This phone is not paired with this computer"; unsent photos stay on it and are sent
  after a new pairing. After a change of the computer's address, the dialog offers at a new pairing **Remove old
  entry** for the same phone.
- **Controls:** app: **Connect phone** → **Paired phones · 2** → **Unpair** / **Undo** · terminal: `strom phone
  list`, `strom phone remove …`; menu **Settings → Phone connection**.
- **Since:** research 1.18.0, app 3.14.0

<!-- zdroj: research:src/core/phone.ts phoneEntries stale, maybeReplaces · src/core/live.ts (v1.25.2):3755-3857 phone/remove, phone/restore PHONE_RESTORE_MS · src/commands/phone.ts · app:src/ui/phone-ui.ts UNDO_MS · strings.ts phone.rowUnpair, phone.rowUndo, phone.replacesBtn -->

<a id="S5.7"></a>
## S5.7 The Strom app on a phone does not run the research

The Strom app opened on a phone or a tablet does not connect to the research on the computer. Sending edits to the
research and its other actions work only on the computer where the research runs; the page **Strom research** belongs
on the phone ([S5.3](#S5.3)).

- **Limits:** for a tree that already has its research, **Ancestor research** on a phone shows only an explanation:
  edits made on the phone stay in this browser and get to the research by opening the tree on the research's
  computer (after an export to a file). A link to follow the research opened on a phone shows "The research runs on a
  computer" ([S4](S4-research-from-the-app.md)).
  **Connect phone…** is not offered on a phone.
- **Controls:** app on a phone: **More → Tree → Ancestor research**.
- **Since:** app 3.9.0; the link to follow on a phone 3.12.0
- **From app 3.22.0:** the app on a phone shows directions ([R2](R2-lines-and-queue.md)) read-only with the sentence
  "Directions can be changed in Strom on the computer where the research runs."; a tap shows the direction in the
  tree.
- **From app 3.33.0 (research 1.38.0):** this holds for the app opened from the web. The Strom app that the computer
  with the research sends to a phone or a tablet opens that computer's research ([S5.8](#S5.8)).

<!-- zdroj: app:src/ui/tree-actions.ts:257 treeResearchRow · src/ui/research-promo-ui.ts:272 showResearchInfoDialog · src/ui/research-ui.ts:1514 onPhone · src/ui/phone-ui.ts:150 phoneAvailable · strings.ts:9864 research.phoneHasResearch, :9423 connect.reasonPhoneLive · HEAD src/ui/research-directions-ui.ts dirPhoneOnly (fa73007) -->

<a id="S5.8"></a>
## S5.8 A phone, a tablet or another computer opens the research in the Strom app

A device on the same home network as the computer with the research (a phone, a tablet or another computer) opens
that computer's research in the Strom app, which the computer sends to it. The tree and the research are worked with
there as on the computer, except for consents, the research's settings and a few other actions
([S5.12](#S5.12)). The research itself still runs only on the computer.

- **Limits:**
  - the device installs nothing: the address from the QR code ([S5.10](#S5.10)) opens the Strom app that the research
    serves ([S5.16](#S5.16)); without a running research and without the connection on ([S5.9](#S5.9)) the device
    sees nothing;
  - the kind of the device in the list comes from the browser: an iPad and an Android tablet are a **tablet**, an
    iPhone and an Android phone a **phone**, everything else (a Windows computer with a touch screen too) a
    **computer**;
  - the shape of the app is set by the width of the window, not by touch: a window at most 640 px wide (or a low
    landscape window, at most 1024 × 500 px) has the phone's shape with the screen **Research** ([S5.11](#S5.11));
    a wider window opens the tree at once;
  - more trees with a research on the computer offer the choice **Research trees**; the device remembers the tree
    chosen;
  - a new tree, an import, deleting a tree, a linked file and browser backups are not on the device, because the tree
    belongs to the research on the computer; an export to a file works.
- **Controls:** device: the tree switcher at the top (a second line with the state of the connection, e.g.
  **connecting to …**); **Connection…** (a sheet on a phone, a dialog elsewhere): the computer, **connected ·
  encrypted · home network**, since when and the last sync, **This device** with **Rename**, **Home-screen icon**,
  **Disconnect this device**.
- **Since:** research 1.38.0, app 3.33.0

<!-- zdroj: research:1.38.0 src/core/devices.ts kindOf · src/core/device-gateway.ts GET / a /pair · app:3.33.0 src/device/device-mode.ts · src/device/device-store.ts deviceKindOf, proposeDevice · src/breakpoints.ts MOBILE_MAX, MQ_PHONE_BAR · src/ui/device-mode-ui.ts phoneViewport, deviceSwitcherLine · src/ui/device-conn-ui.ts · src/ui/device-start-ui.ts · strings.ts device.treesTitle, device.treesNote, device.notHere, device.connState, device.connSince · CHANGELOG 3.33.0, 1.38.0 · dirigent:spec/094 K3.12 -->

<a id="S5.9"></a>
## S5.9 Only a person turns the devices on, anyone may turn them off

The devices work only with both the connection ([S5.1](#S5.1)) and the research's setting `devices.mode` on. The
connection is turned on by a person in the window on the computer or in their own terminal; `devices.mode` is on by
itself. Both can be turned off at any time, and the paired devices stay paired.

- **Limits:**
  - the window on the computer "Turn on the connection of devices?" says what the devices may do: "… see and edit it
    as here and send photos into it; consents stay on this computer. Everything between them is encrypted, other
    devices on the network see nothing."; without an answer within 5 minutes or after **Cancel** the connection stays
    off and the window does not come back for the next minute;
  - with the connection off the paired devices see nothing and report the computer as unreachable
    ([S5.15](#S5.15)); once it is on they connect again;
  - `devices.mode off` leaves the phone's page alone ([S5.3](#S5.3)): the computer does not download the app for the
    devices, offers no code for a device and no window of the devices, and the paired devices see nothing but stay
    paired; anyone may turn it off, an agent too;
  - turning `devices.mode` on again (`on` as well as `unset`) works only in a person's terminal; an agent, a script,
    `--yes` or `--json` do not turn it on and the research refuses them as a matter of consent (code 4); the setting
    has no environment variable and no value per tree, and an unreadable configuration means off.
- **Controls:** app: **Research → Other actions → Connect a device…** → **Turn connection on** → the window on the
  computer → **Turn on**; **Turn connection off** in the same dialog ("After switching off, devices stay paired and
  reconnect when it is on again.") · terminal: `strom phone on` (Enter means no), `strom phone off`, `strom phone`
  (the state, e.g. "connection of devices: on, on the local network at …" and "paired devices: 2 (strom phone
  list)"); `strom config set devices.mode off`, back `strom config set devices.mode on`; menu **Settings → Devices**
  (the state **on, paired devices: 2**; **Turn the connection of devices off**, **Connect a device – a phone, a
  tablet or another computer (a QR code)**).
- **Since:** research 1.38.0, app 3.33.0

<!-- zdroj: research:1.38.0 src/core/devices.ts devicesOn · src/core/config.ts devices.mode · src/commands/setup.ts devicesDecision (NeedsConsentError, EXIT.needsConsent 4) · src/core/phone.ts askPhoneOn, phoneWindowText, DECLINED_MS · src/core/dialog.ts WAIT_SECONDS · src/commands/phone.ts sayState · src/cli/menu-settings.ts phoneStep · src/core/live.ts withDevices · assets/lang/cs.json ui.phone.window.devices*, ui.phone.*.devices, ui.settings.phone.devices* · app:3.33.0 src/ui/phone-ui.ts POST phone/on, phone/off · strings.ts phone.enable, phone.disable, phoneDevices.statusKeep, phoneDevices.offBody · CHANGELOG 1.38.0 -->

<a id="S5.10"></a>
## S5.10 Connect a device: the QR code, the name, the list and unpairing

A device connects by scanning the QR code from the dialog **Connect a device** or from the terminal. The code is
valid for 10 minutes and for one device. Each device has its own row in the list and its own key; each can be renamed
and unpaired on its own.

- **Limits:**
  - only one code is valid at a time: the dialog and the terminal show the same one and a new one replaces an unused
    one; a used or expired code is refused by the device ("This code is no longer valid.", "A code is valid for 10 minutes, once, and only on the same home network." and
    the way "On the computer with the research: Research → Other actions → Connect a device… (with the connection on:
    Devices) → new code.") and the dialog has **New code**;
  - a new code is always a code for the Strom app; a phone paired earlier with the phone's page pairs with the app
    by it;
  - the code's secret is removed from the address on the device at once and is not sent to the computer; a pairing
    has no expiry (the phone's page 400 days, [S5.2](#S5.2));
  - a computer on more networks shows the code for one of them and offers **Other network: …**;
  - when the device does not get through within a minute, the dialog offers **The device has not reached the
    computer yet. Check:** ("same home network, not a guest network or mobile data");
  - the name is proposed by the device from its browser and system (e.g. "iPhone · Safari", "Computer · Edge"), at
    most 60 characters;
  - **connected now** means the device was heard from within the last minute and a half;
  - **Unpair** takes the device's key at once; it can be undone for 15 s (**Undo**), after that the device has to be
    paired again; photos and edits waiting on the device stay there ([S5.15](#S5.15));
  - a **Home-screen icon** gets its own code from the device (valid for 24 h) and is a row of its own in the list,
    under its device;
  - a home-screen icon that is not paired yet shows "The home-screen icon is not paired yet." and "Scan the QR code on
    the computer with the research: Research → Other actions → Connect a device… (with the connection on: Devices).";
  - the item is offered only by the app on the computer with the research, with a mouse and not in Safari (as for
    the phone, [S5.5](#S5.5)); in the terminal `strom phone remove` removes only a phone paired with the phone's
    page.
- **Controls:** app on the computer: **Research → Other actions → Connect a device…** (with the connection on the item
  is called **Devices** with the label **on · 2 connected**, with it off and devices paired **off**, on an error
  **connection problem** straight in the menu **Research**) → the QR code with "Code valid for … more, for one
  device." and **Copy address** → **Paired: …**, **Connect another device**; the list **Paired devices · 2** with the
  kind, **connected now** or **last seen …**, **Rename** (Enter saves, Esc reverts), **Unpair** / **Undo**; a new
  device is announced by "New device connected: …" with the link **Devices…** · device: iPhone and iPad the Camera
  app, Android Camera or Google Lens, a computer types the address into the browser; **Connection… → Rename**,
  **Disconnect this device** · terminal: `strom phone qr` (only in a person's terminal; `--address` for another
  network), `strom phone list` (phones and devices with their kind).
- **Since:** research 1.38.0, app 3.33.0

<!-- zdroj 1129: app:00f4286a strings.ts phoneDevices.intro (agent ze zařízení v terminálu na počítači, souhlasy tady; spec 094 K3.15), device.codeBad, codeBadNote, codeBadHow, homeUnpaired, homeUnpairedHow, moved (Výzkum → Další → Připojit zařízení… / Zařízení) · src/ui/device-offline-ui.ts deviceDownKindOf otherAddress → moved · CHANGELOG.cs.md 3.33.0 -->

<!-- zdroj: research:1.38.0 src/core/devices.ts PAIR_MS, devicePairCode, devicePairShown, USED_MS, NAME_MAX, DEVICE_CONNECTED_MS, HOME_MS · src/core/live.ts POST phone/pair, PUT/DELETE phone/devices/<id>, PHONE_RESTORE_MS · src/commands/phone.ts qr, list, remove · assets/lang/cs.json ui.phone.qr.devices · app:3.33.0 src/ui/research-actions-ui.ts (phone v r.more, přesun při chybě) · src/ui/phone-ui.ts phoneMenuItem, phoneAvailable, loadDeviceQr, PHONE_SILENT_MS, UNDO_MS · src/device/device-mode.ts codePairs · src/device/device-store.ts proposeDevice · strings.ts phoneDevices.*, device.codeBad, device.newToast · CHANGELOG 3.33.0, 1.38.0 -->

<a id="S5.11"></a>
## S5.11 On a phone the screen Research comes first

A phone (a narrow window, [S5.8](#S5.8)) opens the screen **Research** first: who works and since when, what waits
for a person, the finds and the lines. The tree is downloaded to the phone when it is opened.

- **Limits:**
  - the sections in this order: **Now** (the runs, "working since …", in 24 h people · sources · saves),
    **Waiting · 3**, **Finds** (in the last 24 h, **Show older finds** at most 31 days back), **Lines · in the order
    of work**; in landscape Now and Waiting are on the left, Finds and Lines on the right;
  - **Waiting** shows at most 5 items, the rest is in the **Research overview** on the computer; an answered item
    stays visible for 10 minutes; a task, a branch and a hypothesis can be answered from the phone too, the value of
    a conflict is chosen on the computer ("It is decided on …");
  - a line can be moved, ended and resumed; a new one can be created from app 3.44.0 ([S5.12](#S5.12));
  - the screen refreshes by itself with the changes in the research and shows no agent's model, no paths to files
    and no spending;
  - the tree (Family, Table, **Show in tree**) is downloaded when it is opened ("… · downloaded when opened");
    **Back** returns to the screen Research;
  - the person for the photos is searched in the research on the computer (at most 8 people) and the tree is not
    downloaded for it.
- **Controls:** phone: the bottom bar **Research | Family | (+) | Table | More** (**Descendants** under **More**);
  **Diary and queue** (up to app 3.33.0 **Progress and queue**); lines **Move up**, **Move down**, **To the top**, **End the line**, **Resume**; (+) **Take
  photo**, **From gallery**, **File** → **Person for the photos**.
- **Since:** research 1.38.0, app 3.33.0

<!-- zdroj: research:1.38.0 src/core/glance.ts (GLANCE_WAITING) · app:3.33.0 src/ui/phone-research-ui.ts PHONE_WAITING_MAX, WAITING_ANSWERED_KEEP_MS, FINDS_OLDER_DAYS, PEOPLE_SEARCH_MAX, phoneComputerOnlyNote · src/device/device-research-data.ts watchDeviceResearch · strings.ts deviceResearch.* · dirigent:spec/094 K3.13 -->

<a id="S5.11.1"></a>
### S5.11.1 When a phone takes the changes of the research

A phone connected to a research loads changes by itself only while the screen **Research** or the research overview is
open. Elsewhere it shows only their number ("3 new"), and the tree does not change under the hand.

- **Limits:**
  - when the screen **Research** is opened, all waiting changes are loaded at once. When it is left before they are
    loaded, the tree stays as it was and the changes go on waiting;
  - moving and zooming the tree goes before loading; photos come after the tree;
  - edits made on this phone are read back on any screen. When an edit meets a change from the research, the app asks
    and overwrites nothing;
  - this is for a phone (a narrow window, [S5.8](#S5.8)). A tablet and a computer take changes as they come.
- **Controls:** phone: open **Research** in the bottom bar.
- **Since:** app 3.44.0

<!-- zdroj: app:8677aa410, 27e261c8d, 96097fbb3, a5ebd1d2b, 657089de3 liveRests, liveOnPhone (body.device-phone) · dirigent:spec/160 U11 -->

<a id="S5.12"></a>
## S5.12 What works from a device and what only on the computer

On a device everything the research shows in the app can be read and a person's edits can be made. Consents and the
research's settings stay on the computer. An agent can be started from a device too; it works in the terminal on the
computer ([S5.13](#S5.13)). What a device may not do is refused by the research and the app hides the action ("Only on
the computer with the research.").

- **Limits:**
  - from a device: **Send to research**, material (assign, hide, edit, delete, sort), reading records and sources,
    answers in **Awaiting action**, confirming facts, keeping and deciding a conflict, deciding a hypothesis, the
    order and the state of lines, the queue, stopping a run, verification; of the settings of runs only lowering
    them, and the question before sorting only turned on;
  - only on the computer: consents (the seal, allowing archives and others, [R14](R14-seal-and-integrity.md)), the
    research's settings ("Approvals and research settings are on …"), a new tree, an import and managing trees, the
    connection of devices itself; up to research 1.48.0 also a new line, stories and books;
  - a conflict decided on a device without a reason gets the reason "decided on the device …" (in the research's
    language); what is already decided elsewhere is refused by the research.
- **Controls:** device: the research's actions as on the computer; a refused action shows "Only on the computer with
  the research."
- **Since:** research 1.38.0, app 3.33.0
- **From research 1.40.0 (app 3.35.0)** a device can also:
  - houses: the list of houses and a house's page, requesting a house's history, a confirmation or a person's word on
    a house, a memory or files for a house, a house's story ([S10](S10-houses.md)); searching a house's history and
    a conversation about it start the agent in the terminal on the computer ([S5.13](#S5.13)). Turning House history
    itself on or off is a setting, only on the computer;
  - park, drop and resume a task ([S4.2](S4-research-from-the-app.md#S4.2)); a task parked for a decision about an
    archive is resumed only by that decision on the computer;
  - end a run now (**End now**, [S4.1.8](S4-research-from-the-app.md#S4.1.8)).

  The research's settings and what only the computer decides a device still does not have, and the app does not show
  them on it. Up to research 1.48.0 also only on the computer: a file or the images of a book as an answer in
  **Awaiting action**, taking over the research's file or keeping one's own, fixing a finding of the tree check from
  **Awaiting action**, a book's file set aside, the mode of a branch outside the lines, the history of a place and the
  agent's reading of a document. The tree's file can still be sent to the research directly only on the computer. With
  an older research none of this shows on a device.
- **From research 1.42.0 (app 3.37.0):** the history of places from a device: hiding, deleting and restoring events,
  also many at once, and the order, parking and cancelling of history tasks in the queue
  ([S4.8](S4-research-from-the-app.md#S4.8)). Only on the computer: **Searching** and **Local history by itself**, up
  to research 1.48.0 also **Plan** ("Planning is possible only on the computer with the research.",
  [S4.8.7](S4-research-from-the-app.md#S4.8.7)). Tasks for the agent are up to research 1.48.0 only to read: labels at
  materials, the **Queue**, **Finished tasks for the agent** and **What the task changed**; giving a task or undoing
  its changes from a device is not possible ([S4.9.5](S4-research-from-the-app.md#S4.9.5)). The mark **Research off**
  says on a device that the research on the computer is not running or the computer does not answer, and offers
  nothing ([S1.11.2](S1-connecting-app-and-research.md#S1.11.2)). Lists of people, table views and portrait crops go
  from a device to the computer too, and the **Not an error** marks are on a device as on the computer
  ([S5.18](#S5.18)).
- **From app 3.37.0 (research 1.42.0):** a conflict and a hypothesis are decided on a device as on the computer: the
  choice, an optional **Reason** and **Send**, also a child's parents, a person deleted in one copy and several items
  at once ([R5.6.3](R5-conflicts.md#R5.6.3), [R5.6.4](R5-conflicts.md#R5.6.4)). Without a reason, “decided on the
  device …” is written. Reopening a hypothesis is up to research 1.48.0 possible only on the computer with the
  research. The phone's screen **Research** still has no choice of a conflict's value ([S5.11](#S5.11)).
- **From app 3.37.0 (research 1.42.0):** a conflict between sources is decided on a device with the card as on the
  computer: a claim or **Another conclusion**, a required **Reason**, **Send** ([R5.6.6](R5-conflicts.md#R5.6.6)).
  Only when the research's gate allows it; the record carries the device's name. With an older gate the card says
  “Decided on the computer with the research or on a paired device.”
- **An app newer than 3.41.0, a research newer than 1.46.0:** from a device the way of an archive can be made stricter
  ([R9.2.1](R9-archives.md#R9.2.1)), and the result of a task handed over can be accepted, the accepting undone and the
  task taken back; a task is handed over only on the computer ([R2.5.4](R2-lines-and-queue.md#R2.5.4)).
- **From app 3.37.0 (research 1.42.0):** a check of a site can be answered from a device too, when the research's
  gateway allows it; the answer carries the device's name ([R6.2.2](R6-awaiting-action.md#R6.2.2)). A device has no
  pairing row in the research panel ([R5.6.2](R5-conflicts.md#R5.6.2)): a device is paired by the connection of
  devices.
- **From app 3.44.0 (research 1.49.0)** these work from a device too:
  - **files:** a file or the images of a book as an answer in **Awaiting action**, originals to a person, a couple and
    a source, pages of a document for the agent to read, and **Read again…** at a source
    ([R8.8](R8-reading-scans.md#R8.8)). When the computer sleeps, they wait on the device ([S5.15](#S5.15));
  - **questions about sending the tree:** taking over the research's file or keeping one's own; people and facts
    deleted in the app, and people missing from what was sent. A preview is shown first;
  - fixing a finding of the tree check at a waiting task and undoing the fix, also with a preview;
  - **stories:** approving from the whole text (**Approve the story?**, **A new version of the story**). When the text
    changes meanwhile, it is loaded again;
  - **hypotheses:** **Reopen the hypothesis?** with an optional reason, and **Add an argument or a variant…**;
  - **new work:** a new line and the suggested lines, a task for the agent and undoing its changes
    ([S4.9.5](S4-research-from-the-app.md#S4.9.5)), a task for a list of people, looking up places, the history of a
    place with **Plan**, the mode of one branch outside the lines and a book's file set aside. The work is only put in
    the queue; it does not start the agent;
  - the terminal on the computer for further steps ([S5.13](#S5.13)).

  Only on the computer stays:
  - the seal, the signature and allowing an archive (from a device only a stricter way,
    [R9.2.1](R9-archives.md#R9.2.1));
  - pairing the app and devices, taking over a research and handing over a task;
  - the research of houses in bulk, the lists of sources of regions and the history of houses by itself;
  - the mode of the whole tree offline, **Searching** and **Local history by itself**;
  - **Reconsider with the agent** and the AI checks of the tree with the decisions on their findings;
  - installation, updates and the research's settings (the default agent, the model, private pictures, fixes of
    books). From a device the settings can only be made stricter: fewer runs at once, asking before sorting turned on,
    the second reader and more questions in one reading turned off.

  A device shows only what the research on the computer reports it accepts. A request sent again after an outage is
  not written twice.

<!-- zdroj 1.49.0: research:5d3b09fe src/core/device-allow.ts (allowlist, 403 device.computer-only; odpověď držena 24 h) · app:c733ec9f src/research-link.ts DEVICE_ALLOWS (waiting-import, -deleted, -missing, -fix, book-aside, branch-mode, history-place, history-plan, story-approve, hypothesis-reopen, -argue, waiting-file, media-send, read-document, read-again, places-*, agent-task, agent-task-undo, list-task, direction-new, -suggest, review/research/finish; false: archives-sign, seal, archive, here-pair, handover, house-regions, house-sources, houses-auto, offline-tree, history-mode, history-places-self, review-run, health-run, audit-decide, setup, settings-pictures, books-fix) · dirigent:spec/157 U7 -->
<!-- zdroj 3.37.0 (ověření webu): research:5d187c35 src/core/device-gateway.ts (akce check, device.actions waiting.check), src/core/checkapp.ts (device jmenované) · app:5d40004f src/research-link.ts DEVICE_ALLOWS waiting-check: waiting.check · src/ui/here-pair-ui.ts herePairRowShown (inDeviceMode → ne) · dirigent:spec/175 K1.1 -->
<!-- zdroj 3.37.0: app:research-decide.ts decideMode device (brána dovolí), decide.bulk v device.actions (jinak po jedné) · src/ui/device-decide-ui.ts · src/ui/phone-research-ui.ts phoneComputerOnlyNote conflict (beze změny) · research:src/core/device-gateway.ts device/conflict, device/hypothesis, device/decide · src/core/phrases.ts device.decided · reopen 403 device.computer-only -->
<!-- zdroj 1.42.0: app:9ae66a9a, 90781add src/research-link.ts:324, :381 (history-plan, history-mode, history-places-self na zařízení false), :590 hide · strings.ts history.planOnComputer, searchSetDevice · dirigent:spec/171 K7, O-B -->
<!-- zdroj: research:fd3172b6 src/core/device-allow.ts (houses request/confirm/material/story, POST houses = houses.auto odmítnuto; queue; runs/stop {finish}) · src/core/live.ts device.houses, queue.state, run.finish · app:a85c48b3 src/research-link.ts DEVICE_ALLOWS (houses-read … house-story s device.houses, run-finish, queue-state; houses-auto, offline-tree, waiting-file, waiting-import, waiting-fix, book-aside, branch-mode, history-place, media-send, read-document false) · src/house-bridge.ts · CHANGELOG.cs.md 3.35.0 „Zařízení“ · dirigent:spec/157 K1.1–K1.4, K2.2, K2.3, K3.3 -->
<!-- zdroj: research:1.38.0 src/core/device-allow.ts (allowlist, 403 device.computer-only) · src/core/device-gateway.ts conflict.decide, hypothesis.decide · src/core/phrases.ts device.decided · app:3.33.0 src/research-link.ts DEVICE_ALLOWS · src/ui/device-mode-ui.ts · strings.ts device.onlyComputer, device.onlyComputerAll, device.notHere · dirigent:spec/094 K3.5 -->

<a id="S5.13"></a>
## S5.13 An agent started from a device runs in the terminal on the computer

An agent can be started from a device: work on the queue or a line, a conversation, the steps of places, a search in
the history, a conversation about a task, the agent of a conflict and a paid fix that reads again. The agent,
however, always runs in the terminal on the computer; the device only starts it and shows that it runs. The intro of the dialog **Connect a device** ([S5.10](#S5.10)):
"Everything works there as here; an agent started there works in the terminal on this computer, and approvals stay
here."

- **Limits:**
  - before the start the device shows the question the terminal would ask; its yes is valid once, for 10 minutes,
    for that link and that device ("The confirmation is no longer valid: asked again.");
  - a cost estimate in money and other consents are confirmed at the computer ("Waiting on …: the terminal asks for
    a confirmation.");
  - the terminal on the computer writes "▶ Started from the device … (research …): …"; when no sign of the run comes
    within 30 s, the device reports that it did not start;
  - refused: a computer that cannot open a terminal ("A terminal cannot be opened on …. Nothing was started."), the
    same thing opened a moment ago, a research written by a newer version of the research; other links of the agent
    "Only on the computer.";
  - only with a tree with a research, not with the Strom archive.
- **Controls:** device: **Start on …** / **Open on …**, **Back**; it can be stopped in **Now** (⋯ → **Stop run**,
  **Keep running**) or with Ctrl-C in the terminal.
- **Since:** research 1.38.0, app 3.33.0
- **From app 3.44.0 (research 1.49.0):** from a device the terminal on the computer can also be opened for a review, a
  search for a person's ancestors or descendants, a fix and its undoing, and ending a session.

<!-- zdroj 1.49.0: app:c733ec9f src/research-link.ts DEVICE_ALLOWS review: link.review, research: link.research, finish: link.finish, fixes · strings.ts terminalRow · dirigent:spec/157 K3.2 -->
<!-- zdroj 1129: app:00f4286a strings.ts phoneDevices.intro (agent ze zařízení v terminálu na počítači, souhlasy tady; spec 094 K3.15), device.codeBad, codeBadNote, codeBadHow, homeUnpaired, homeUnpairedHow, moved (Výzkum → Další → Připojit zařízení… / Zařízení) · src/ui/device-offline-ui.ts deviceDownKindOf otherAddress → moved · CHANGELOG.cs.md 3.33.0 -->

<!-- zdroj: research:1.38.0 src/commands/links.ts deviceLink, deviceMay · src/core/deviceagent.ts YES_MS, markAsking · src/core/device-gateway.ts agent.start (jen at.research) · assets/lang/cs.json ui.link.device.* · app:3.33.0 src/device/device-agent.ts DEVICE_AGENT_PROOF_MS · src/ui/device-agent-ui.ts · strings.ts deviceAgent.*, deviceResearch.stopText, live.stopRun · dirigent:spec/094 K3.15 -->

<a id="S5.14"></a>
## S5.14 Edits from more devices: who sent what, conflicts and undoing

Each send from a device carries the name of that device. The research sets it by itself from the device's key, not
from what the send claims. A conflict of two sends and undoing a send follow the same rules as for browsers
([S2.2.1](S2-edits-from-the-app.md#S2.2.1), [R5.6.1](R5-conflicts.md#R5.6.1)).

- **Limits:**
  - a device never sends as another one; the agent's writes carry no device's name;
  - a conflict of two sends names both devices ("from …", **Keep from …**, the name cut to the part before " · ");
    a send without a name is "an earlier send" / "the later send";
  - undoing one send keeps the part of a fact that another device or the research has changed since, and says so;
  - on the phone's screen **Research** the value of a conflict is chosen on the computer ([S5.11](#S5.11)).
- **Controls:** app: in a conflict **Keep from …** at each side · terminal: `strom input list` shows where a send
  came from.
- **Since:** research 1.38.0, app 3.33.0; the name of a send and undoing research 1.37.0, app 3.32.0

<!-- zdroj: research:1.38.0 src/core/live.ts deviceOf (X-Strom-Device jen od brány) · src/core/devicevia.ts · src/core/sync.ts withSendClient · src/core/conflicts.ts sentDevices · assets/lang/cs.json ui.conflict.device.earlier, .later · app:3.33.0 src/conflict-devices.ts shortDeviceName · strings.ts device.fromDevice, device.keepFrom · CHANGELOG 1.37.0 Víc zařízení nad jedním výzkumem · dirigent:spec/094 P2 -->

<a id="S5.15"></a>
## S5.15 When the device is not on the home network or the computer does not answer

A device without a connection shows the last known shape of the tree and the research read-only. Photos and edits
wait on the device and are sent when the computer is reachable; nothing is discarded without a confirmation.

- **Limits:**
  - outside the computer's home network the research does not open ("The research is available only on the home
    network of …"); the same after the connection is turned off;
  - a computer that does not answer for 8 s is unreachable; the connection is restored by itself (first after 2 s,
    then later, at most after a minute) and at once when the device is back on the network;
  - the line "The computer … is not reachable. The state shown is the last one known (…)."; the tree is read-only,
    the research's actions are grey and **Add materials…** still works (photos into the queue);
  - **Waiting on this device**: photos are sent by themselves, edits by themselves or by the button **Send to
    research**; on return "Reconnected – sending …";
  - **Discard…** deletes the photos and edits in the queue only after a confirmation and cannot be undone;
  - a large file goes in encrypted blocks of 1 MiB and continues after an interruption; the computer keeps an
    unfinished file for 24 h, then it is sent from the start; a ZIP may have just under 4 GB; one file at a time
    goes from one device;
  - the device's clock may differ from the computer's by at most 2 minutes;
  - an unpaired device ("This device is no longer paired with …") deletes the key, the last shape of the tree and the
    state of the research; the photos and edits in the queue stay and are sent after a new pairing; a tree with
    unsent edits stays read-only until the edits are saved or discarded;
  - after the computer's address changes, a device paired at the old address is unpaired ("computer’s address changed
    – pair again") and needs a new QR code. A device that reaches the computer at another address says "The computer … is now at
    another address. On the computer: Research → Other actions → Devices → new QR code."
- **Controls:** device: **Try again**; **Waiting to be sent: … ›** → **Waiting on this device** → **Discard…**;
  **Save photos to the device**.
- **Since:** research 1.38.0, app 3.33.0
- **From app 3.44.0 (research 1.49.0)** what can newly be sent ([S5.12](#S5.12)) also waits on the device when the
  computer sleeps or does not answer:
  - **an answer with files:** "The answer waits on this device and is sent once the computer takes it." When the task
    meanwhile got another answer or no longer waits for one, it is not sent and the row says so. An answer of which it
    is not known whether it was saved waits for a person;
  - **originals** are sent by themselves;
  - **pages to read:** "Pages to read wait on this device." Reading never starts by itself, a person always starts it
    from its dialog (**Open**).

<!-- zdroj 1.49.0: app:c733ec9f strings.ts answerKept, readWaits, readState · dirigent:spec/157 U7 -->
<!-- zdroj: research:1.38.0 src/core/device-uploads.ts, src/core/tidy.ts DEVICE_UPLOAD_KEEP_MS · src/core/device-gateway.ts ZIP_MAX, device.busy, CLOCK_MS · src/core/phone.ts (jen stejná podsíť) · src/core/devices.ts stale · app:3.33.0 src/device/device-connection.ts (GATEWAY_TIMEOUT_MS, backoff, device.disabled → unreachable, 401 → forgetPairing) · src/device/media-blocks.ts MEDIA_BLOCK · src/ui/device-offline-ui.ts refreshDeviceOffline, askDiscardDeviceWaiting, deviceForgetHeldTree · src/device/device-store.ts forgetPairing · strings.ts device.down, device.homeOnly, device.pending*, device.discardText, device.back, device.unpaired, phoneDevices.rowStale -->

<a id="S5.15.1"></a>
### S5.15.1 The photos of a large tree stay in the research

A tree with many photos keeps only small previews on the device. The full photo is loaded from the research when it is
needed, for example when it is opened.

| Device | Photos stay in the research from |
|---|---|
| phone | 500 photos or 150 MB |
| computer, tablet | 5,000 photos or 2 GB |

- **Without a connection to the research** the previews and the full photos already on the device are shown. The
  others say "The photo is in the research; it will appear once connected."
- **Save all photos on this device** in Settings downloads all the missing photos. After it is turned off, the
  downloaded photos stay on the device.
- **Limits:**
  - outputs, exports, copies and merges first ask the research for the full photos. When some cannot be loaded,
    a person decides whether to go on without them; a preview never goes into a file in place of the photo;
  - an encrypted tree always has its photos whole on the device; so does a tree with an older research that gives no
    previews;
  - the switch is shown only for a tree whose photos stay in the research, or when it is on.
- **Controls:** app: **Settings** › **Save all photos on this device**.
- **Since:** app 3.44.0, research 1.49.0
- **The first load of a large tree:** when the phone's system closes the page during it for lack of memory, the tree is loaded
  again by itself on return, at most twice.

<!-- zdroj: app:5d45d45dc -->
<!-- zdroj: app:d335a4cf7, 6bc51bbce, 37f419549, f3a60023d src/remote-photos.ts · strings.ts keepAll, keepAllHint, inResearch, continueWithout · research:bcd1843c GET /image/<sha>?thumb=, POST /images · dirigent:spec/160 U10 -->

<a id="S5.16"></a>
## S5.16 The app on a device is a copy from the computer with the research

The Strom app for the devices is downloaded by the computer with the research and sent to the devices on the home
network. The computer renews the copy at most once in 24 h, and at once when the app on the computer reports a newer
version. An open page on a device does not reload by itself: it shows a new version only after the page is reloaded
or opened again.

- **From research 1.40.0:** the copy is renewed as soon as a new Strom app is out, not only once a day:
  - for a newer version it is enough that the app on the computer is open and connected to the research (there is
    no need to open **Devices**). The research takes it only from the Strom app and only higher than it knows; an
    older open window changes nothing;
  - it renews the copy at once after the research is updated too (a new start of the bridge asks the web at once, at
    most once in 5 minutes);
  - with the devices off nothing is downloaded; the bridge comes back to the reported version a minute later, so
    after the devices are turned on it renews the copy.

- **Limits:**
  - the copy comes from the web the app on the computer runs from (stromapp.info); after an error it is tried again in
    an hour; while the web gives an older version than the app on the computer reports, at most once in 5 minutes;
  - the computer keeps 2 versions; with `devices.mode off` it downloads nothing;
  - until it has a copy, the device shows "The computer is preparing the app" and tries again by itself in 3 s; when
    the download fails, "The computer cannot download the app right now – is it connected to the internet?" and the
    next try in 15 s (**Try again**);
  - the address on the home network is not https: the app on a device has no prompt for a new version and does not
    open without the home network; a home-screen icon works as a bookmark.
- **Controls:** device: reload the page in the browser, or close it and open it again.
- **Since:** research 1.38.0, app 3.33.0

<!-- zdroj: research:1.40.0 45d1864a, 91ea7e4e src/core/deviceapp.ts noteDeviceAppVersion (origin aplikace, isAppVersion, jen vyšší; appSaid až po zápisu a se zapnutými zařízeními, jinak znovu za minutu), ensureDeviceApp start (ETag, DEVICE_APP_BEHIND_MS) · CHANGELOG.cs.md 1.40.0 Zařízení jako počítač · research:1.38.0 src/core/deviceapp.ts DEVICE_APP_EVERY_MS, DEVICE_APP_RETRY_MS, DEVICE_APP_BEHIND_MS, noteDeviceAppSource, serveApp (no-cache, ETag) · src/core/stromapp.ts APP_DEVICE_MODE · src/core/tidy.ts (2 verze) · src/core/device-gateway.ts PREPARING · app:3.33.0 src/pwa.ts appModeFor (embedded bez service workeru) · src/device/gateway-client.ts X-Strom-App-Version · strings.ts device.homeNote -->

<a id="S5.17"></a>
## S5.17 Everything stays on the home network and is encrypted

The device and the computer talk only on the home network, through the computer's private address on Wi-Fi or a
cable; nothing goes over the internet. Each device has its own key and everything between it and the computer is
encrypted.

- **Limits:**
  - only private IPv4 addresses (10.x.x.x, 172.16–31.x.x, 192.168.x.x) and only devices from the same subnet; never a
    VPN, a virtual machine, a container, mobile data or IPv6; the computer does not answer itself;
  - the key comes from the secret in the QR code; neither the secret nor the key goes over the network, and the
    computer keeps the key in a file only the user can read; the encryption is ChaCha20-Poly1305;
  - without a key a device gets no data of the research, only the computer's name, the port and the app's version;
  - a device gets no paths to the computer's folders and no links that open a terminal;
  - only the computer needs the internet, to download the app for the devices ([S5.16](#S5.16)).
- **Controls:** device: **Connection…** shows **connected · encrypted · home network**.
- **Since:** research 1.38.0, app 3.33.0

<!-- zdroj: research:1.38.0 src/core/phone.ts privateIPv4, virtualInterface, remoteAllowed · src/core/devices.ts (HKDF-SHA256, HMAC, ChaCha20-Poly1305, devices.json 0600) · src/core/device-gateway.ts statusForDevice, GET /device/hello, 401 device.unpaired · app:3.33.0 src/device/device-crypto.ts · strings.ts device.connState · CHANGELOG 3.33.0, 1.38.0 -->

<a id="S5.18"></a>
## S5.18 Lists, views, portrait crops and Not an error marks on a device

A device gets the tree from the research, and with it also what used to stay only in the app on the computer. Once
the tree is open, the device has, as the computer does:

- lists of people in **More → Lists** ([A11](A11-lists-of-people.md));
- saved table views in the menu **View** ([A6.7.7](A6-views.md#A6.7.7));
- a portrait cut from a photo: **Whole photo** shows the original and **Edit crop** changes the crop
  ([A12.3](A12-portrait-and-couple-photo.md#A12.3));
- the **Not an error** marks at people and at houses: the Tree check does not report the marked findings
  ([A5.7](A5-tree-check.md#A5.7)).

What changes on a device (a new list, an edited crop, a deleted view) goes with a send to the research, and the
computer has it once it loads the next version from the research.

- **Enforced by the code:**
  - a device and the computer merge lists, views and crops one by one: the newer change wins, a deletion holds on
    the other side too ([S2.2.4](S2-edits-from-the-app.md#S2.2.4));
  - a version of the tree that does not carry these records (from an older research or for an older app) deletes
    nothing on a device or on the computer; the device keeps what it had. A change not yet sent from a device
    survives the loading of the next version too;
  - the research gives back crops only after the first send of the tree from the app that carried crops;
  - the **Not an error** marks do not go in the tree's file: a device takes them from the research separately, as
    the computer does.
- **Limits:** only with a research that stores these records and with an app it gives them back to. Otherwise a
  device has only the lists, views and crops it made itself.
- **An app newer than 3.41.0 (a research newer than 1.46.0):** the same holds for lists of houses and materials
  ([A11.13](A11-lists-of-people.md#A11.13)).
- **Since:** app 3.37.0, research 1.42.0

<!-- zdroj: app:0a1c0a22, c34a8e7a, 4017e647, e4562735 src/ged-lists.ts mergeAppItems (_UPD, _DEL, chybějící nic nesmaže, bez značky hlavičky dnešní keep*), src/research-link.ts carryOverMedia (_STROM_CROPS Y), APP_RECORDS_FEATURE · src/quality-dismiss.ts quality.house · e2e/app-records-real-bridge.spec.ts (zařízení 390×844: Whole photo, Crop, More → Lists of people, Table → pohled, Kontrola stromu bez nálezu, změna ze zařízení na počítač, starší tree.ged nic nesmaže) · strings.ts personPage.wholePhoto, labels.photoRecrop · research:9e415881 src/core/apprecords.ts, src/core/stromapp.ts appReadsAppRecords, 1d553cdc (_STROM_CROPS Y až po prvním odeslání) · CHANGELOG.cs.md 3.37.0 · dirigent:spec/168 K1.1, O1, O2 · prace/1207-app-168-u4 -->
