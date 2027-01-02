<a id="S5"></a>
# S5 Forschung von einem anderen Gerät

Wie sich ein Telefon, Tablet oder weiterer Computer im Heimnetz mit der Forschung auf dem Computer verbindet, was
darauf zu sehen und zu tun ist und wann die Verbindung nicht zustande kommt. Beschrieben werden die Strom-App 3.21.2 (und die Forschung 1.25.2). Änderungen aus einer neueren Version tragen deren Nummer.
Ab Forschung 1.38.0 und App 3.33.0 öffnet ein Gerät die Forschung in der Strom-App, die ihm der Computer mit der
Forschung sendet ([S5.8](#S5.8)–[S5.17](#S5.17)). Die Regeln S5.1–S5.7 beschreiben die Verbindung und die Seite des
Telefons **Strom-Forschung**; sie bleibt für früher gekoppelte Telefone und für einen Computer mit ausgeschalteten
Geräten ([S5.9](#S5.9)).
Ab Forschung 1.40.0 sendet ein über die Seite gekoppeltes Telefon auf einem Computer mit eingeschalteten Geräten nur
noch die Fotos, die es noch hält, und sagt, dass es sich jetzt über die Strom-App verbindet ([S5.3](#S5.3)).

<a id="S5.1"></a>
## S5.1 Die Verbindung mit dem Telefon gehört dem Computer und nur ein Mensch schaltet sie ein

Die Verbindung mit dem Telefon gilt für den ganzen Computer, nicht für einen Stammbaum. Einschalten darf sie nur ein
Mensch, durch Bestätigen in einem Fenster am Computer. Ausschalten geht jederzeit; gekoppelte Telefone bleiben nach
dem Ausschalten gekoppelt und verbinden sich nach dem Einschalten wieder.

- **Grenzen:** die Seite für das Telefon sendet die Forschung, nicht die App. Ohne laufende Forschung
  ([S1](S1-connecting-app-and-research.md))
  sieht das Telefon nichts. Das Fenster „Telefonverbindung einschalten?“ erscheint am Computer von selbst; ohne
  Antwort innerhalb von 5 Minuten oder nach **Abbrechen** bleibt die Verbindung aus. Der Agent schaltet die
  Verbindung nicht ein, er darf sie nur ausschalten. Wo die Forschung kein Fenster zeigen kann (Computer ohne
  grafische Oberfläche), wird im Terminal eingeschaltet.
- **Bedienung:** App: **Forschung → Weitere Aktionen → Telefon verbinden…** → **Verbindung einschalten** → am
  Computer das Fenster „Telefonverbindung einschalten?“ → **Einschalten**; **Verbindung ausschalten** im selben
  Dialog · Terminal: `strom phone on`
  (Enter heißt nein), `strom phone off`, `strom phone` (Status); Menü **Einstellungen → Verbindung mit dem Telefon**.
  Ist die Verbindung eingeschaltet, hat die Schaltfläche **Forschung** einen Punkt, und der Menüeintrag heißt
  **Telefon** mit der Marke **an · 2** (Zahl der gekoppelten Telefone).
- **Gilt seit:** Forschung 1.18.0, App 3.14.0
- **Ab Forschung 1.38.0 (App 3.33.0):** die Verbindung dient auch Geräten mit der Strom-App ([S5.9](#S5.9)); das
  Fenster fragt „Verbindung mit Geräten einschalten?“, und der Eintrag in der App ist **Forschung → Weitere Aktionen →
  Gerät verbinden…**.

<!-- zdroj: research:src/core/phone.ts askPhoneOn, phoneOff, phoneState · src/core/dialog.ts WAIT_SECONDS · src/commands/phone.ts · src/cli/menu-settings.ts:79 · app:src/ui/phone-ui.ts:150 phoneAvailable, :731, :918 phoneMenuItem · src/ui/research-actions-ui.ts:365, :460 · strings.ts phone.menuConnect, phone.menuOn, phone.statusKeep -->

<a id="S5.2"></a>
## S5.2 Das Telefon wird mit einem QR-Code vom Computer gekoppelt

Das Telefon verbindet sich durch Scannen des QR-Codes, den der Dialog **Telefon verbinden** (oder das Terminal)
zeigt. Der Code gilt 10 Minuten und für ein Telefon. Ein gekoppeltes Telefon merkt sich die Forschung, und die Seite
öffnet sich ohne neuen Code.

- **Grenzen:** das Telefon muss im selben lokalen Netz sein wie der Computer ([S5.5](#S5.5)). Der Code wird in der
  Adresse der Seite nicht an den Computer gesendet und gilt nach dem Koppeln nicht mehr; im Dialog steht dann
  **Neuer Code**. Eine Kopplung gilt 400 Tage. Der Name des Telefons in der Liste ergibt sich aus dem Browser, z. B.
  „iPhone (Safari)“. Nach dem Koppeln öffnet sich auf dem Telefon der Stammbaum, zu dem der Code zuletzt gezeigt
  wurde. Die Seite spricht die Sprache, die die App beim Zeigen des Codes hatte.
  Ein Computer mit mehreren Netzen (WLAN und Kabel) bietet für jedes einen Code an (**Anderes Netz: …**).
- **Bedienung:** App: im Dialog **Telefon verbinden** ein QR-Code mit dem Text **Code noch … gültig, für ein
  Telefon.**;
  nach dem Scannen **Gekoppelt: iPhone (Safari)** und **Weiteres Telefon verbinden** · Telefon: Kamera (iPhone) oder
  Kamera bzw. Google Lens (Android) · Terminal: `strom phone qr` (nur im Terminal des Menschen, nicht für den
  Agenten).
  Auf der Seite fügt **Symbol auf dem Home-Bildschirm** ein Symbol hinzu, das die Seite ohne Koppeln öffnet; das
  geht innerhalb von 10 Minuten nach dem Koppeln.
- **Gilt seit:** Forschung 1.18.0, App 3.14.0
- **Ab Forschung 1.38.0 (App 3.33.0):** ein neuer Code ist immer ein Code für die Strom-App ([S5.10](#S5.10)); ein
  früher gekoppeltes Telefon wird damit mit der App gekoppelt. Bis es neu gekoppelt wird, öffnet es weiter die Seite
  **Strom-Forschung**.

<!-- zdroj: research:src/core/phone.ts PAIR_MS, PHONE_KEY_DAYS, HOME_MS, pairCode, pairPhone, pageLang, phoneName · src/commands/phone.ts qr · app:src/ui/phone-ui.ts · strings.ts phone.qrValid, phone.qrOther, phone.paired, phone.qrExpiredHint -->

<a id="S5.3"></a>
## S5.3 Die Seite des Telefons zeigt die Forschung nur zum Lesen

Die Seite **Strom-Forschung** zeigt den Stand der Forschung eines Stammbaums, entscheidet und startet darin aber
nichts.
Reihenfolge der Teile: **Jetzt** (ob und seit wann gearbeitet wird), **Funde**, **Letzte 24 Std.** (Personen,
Quellen, Speicherungen), **Verlauf** (letzte Änderungen) und zuletzt **Wartet**.

- **Grenzen:** Antworten auf Einträge in **Wartet** geht nur am Computer („Entscheiden lässt sich am Computer in der
  Forschungsübersicht.“,
  [R6](R6-awaiting-action.md), [S4](S4-research-from-the-app.md)). Die Seite zeigt keine Pfade zu Dateien, keine
  Nummern von Datensätzen, keine Ausgaben und nicht das Modell des Agenten. **Funde** sind nur, was der Agent über
  die Familie eingetragen hat (neue Person, Familie, Name, Kind, gefundene, korrigierte oder neu belegte Angabe, neue
  Quelle, gelöster Widerspruch, entschiedene Frage), keine Änderungen des Menschen
  ([S2](S2-edits-from-the-app.md)); standardmäßig der letzten 24 h, ältere bis 31 Tage zurück. **Verlauf** zeigt
  höchstens 20 Änderungen, **Wartet** 20 Einträge mit dem Angebot weiterer; der Rest steht in der
  **Forschungsübersicht** am Computer.
  Beim Strom-Archiv (Stammbaum ohne Agent) zeigt die Seite keine Arbeit des Agenten.
- **Bedienung:** Telefon: Umschalter **Forschungsbäume auf diesem Computer** (alle Stammbäume mit Forschung auf
  diesem Computer, das Archiv mit der Marke **Archiv**); die Seite aktualisiert sich alle 10 s von selbst, solange
  sie zu sehen ist.
- **Gilt seit:** Forschung 1.18.0; Strom-Archiv 1.20.0; Seite auf Polnisch 1.25.0
- **Ab Forschung 1.38.0:** die Seite bekommen früher gekoppelte Telefone und bei `devices.mode off` alle Telefone
  ([S5.9](#S5.9)); ein mit der Strom-App gekoppeltes Telefon hat statt ihrer den Bildschirm **Forschung**
  ([S5.11](#S5.11)).
- **Ab Forschung 1.40.0:** auf einem Computer mit eingeschalteten Geräten zeigt die Seite eines früher gekoppelten
  Telefons nur die Karte **Dieses Telefon verbindet sich jetzt über die Strom-App**. Die Fotos, die das Telefon noch
  hält, sendet sie („2 Fotos werden noch von diesem Telefon gesendet. Neue Fotos gehen nach erneutem Koppeln über die
  Strom-App.“), neue nimmt sie nicht mehr an (die Schaltflächen für Fotos verschwinden). Wenn nichts wartet: „Hier
  wartet nichts mehr. Erneut koppeln: am Computer in der Strom-App Forschung → Weitere Aktionen → Gerät verbinden,
  dann den QR-Code mit diesem Telefon scannen.“ Mit ausgeschalteten Geräten (`devices.mode off`) ist die Seite wie
  bisher.

<!-- zdroj: research:fd3172b6 src/core/phone.ts phonePage (moved.* jen se zapnutými zařízeními, {item} = Připojit zařízení) · assets/phone/phone.js MOVED (movedCard, unsent, tlačítka fotek skrytá) · assets/lang/cs.json ui.phone.page.moved.title, moved.sending, moved.done · dirigent:spec/094 K3.10, U20, spec/157 -->
<!-- zdroj: research:src/core/phone-send.ts state, log LOG_PHONE, waiting WAITING_SHOWN · src/core/phone-finds.ts FINDS_BACK_DAYS · src/core/phone-watch.ts · assets/phone/phone.js (v1.25.2) · assets/lang/cs.json ui.phone.page.* -->

<a id="S5.3.1"></a>
### S5.3.1 Linien vom Telefon

In der Forschung 1.26.0 hat die Seite die Karte **Linien · in der Reihenfolge der Arbeit**. Darin lässt sich eine
Linie nach oben oder unten schieben und pausieren oder wieder starten, wie am Computer ([R2](R2-lines-and-queue.md)).

- **Grenzen:** eine Linie öffnet sich beim Antippen. Beim Strom-Archiv lehnt die Forschung eine Änderung der Linie
  ab. Antworten auf **Wartet** geht weiter nur am Computer.
- **Bedienung:** Telefon: **Nach oben**, **Nach unten**, **Pausieren**, **Wieder starten**.
- **Gilt seit:** Forschung 1.26.0

<!-- zdroj: research:HEAD src/core/phone-send.ts POST /phone/line/<key> · assets/lang/cs.json ui.phone.page.lines.* · CHANGELOG 1.26.0 -->

<a id="S5.4"></a>
## S5.4 Fotos vom Telefon gehen in Stapeln in die Forschung

Fotos von Dokumenten vom Telefon (auf der Seite aufgenommen oder aus der Galerie gewählt) gehen in die Forschung des
gewählten Stammbaums als ein Stapel. Zum Stapel lassen sich eine Notiz und eine Person angeben. **An die Forschung
übergeben** schließt den Stapel ab, und die Forschung macht daraus Aufgaben zum Sortieren, wie bei **Materialien
hinzufügen** ([S4](S4-research-from-the-app.md)).

- **Ab Forschung 1.36.0:** Aufgaben zum Sortieren entstehen nur, wenn die Einstellung der Forschung **An die
  Forschung gesendete Dateien geht der Agent selbst durch** eingeschaltet ist
  ([R11.6](R11-material-from-the-user.md#R11.6)); sonst warten die Fotos unsortiert unter Materialien, und sortieren
  lassen sie sich in der App am Computer (**Mit dem Agenten sortieren…**,
  [A3.5.8](A3-evidence-in-the-app.md#A3.5.8)).

- **Ab einer Forschung neuer als 1.46.0 (App neuer als 3.41.0)** heißt die Einstellung **Materialien mit dem Agenten
  verarbeiten** und die Wahl **Automatisch nach dem Hochladen** ([S4.4.11](S4-research-from-the-app.md#S4.4.11));
  wartende Fotos verarbeitet **Mit dem Agenten verarbeiten…**.

- **Grenzen:** Fotos werden unverändert gespeichert, in voller Auflösung und außerhalb der Geschichte des
  Stammbaums. Eine Datei, die die Forschung schon hat, wird nicht erneut gesendet („schon in der Forschung, wird
  nicht gesendet“). Ein Foto darf höchstens 500 MB haben. Wo der Computer das Format HEIC nicht umwandeln kann,
  nimmt die Seite nur JPEG an. Ein Stapel, den niemand übergibt, wird eine Stunde nach dem letzten Foto von selbst
  übergeben.
  Auf der Seite aufgenommene Fotos landen nicht in der Galerie des Telefons. Ungesendete Fotos warten auf dem Telefon
  und werden nach Wiederherstellen der Verbindung von selbst gesendet; nach einer Woche ohne Öffnen der Seite kann
  der Browser sie löschen.
  Beim Strom-Archiv werden Fotos im Archiv auf dem Computer gespeichert.
- **Bedienung:** Telefon: **Fotografieren**, **Aus Galerie** → **Fotos zum Senden** → Notiz und Person (ab 2
  Buchstaben, höchstens 8 Vorschläge) → **Fertig** → **An die Forschung übergeben** (beim Archiv **Im Strom-Archiv
  speichern**); **Übergabe abbrechen**, **Nächster Stapel**;
  bei ungesendeten Fotos **Auf dem Telefon speichern**, **Verwerfen**.
- **Gilt seit:** Forschung 1.18.0; **Im Strom-Archiv speichern** 1.20.0

<!-- zdroj: research:src/core/phone-send.ts media, batch/<id>/done, originalMax · src/core/batches.ts PHONE_BATCH_IDLE_MS, batch.why.phone · assets/phone/phone.js · assets/lang/cs.json ui.phone.page.commit*, keep.*, st.already, offline.queue -->

<a id="S5.5"></a>
## S5.5 Wann sich das Telefon nicht verbindet

Das Telefon erreicht den Computer nur im selben lokalen Netz, über die private Adresse des Computers im WLAN oder
am Kabel, und nur wenn die Forschung auf dem Computer läuft. Andere Geräte und der Computer selbst bekommen die Seite
nicht.

- **Grenzen:**
  - anderes Netz: Gast-WLAN, mobile Daten, VPN oder virtuelles Netz reichen nicht; ein Computer ohne lokales Netz
    meldet „Der Computer ist gerade in keinem lokalen Netz.“, und die Verbindung startet von selbst, sobald er mit
    einem WLAN verbunden ist;
  - Firewall: Windows verlangt im Fenster für `node.exe` **Private Netzwerke** anzukreuzen und **Zugriff zulassen**,
    das Netz muss den Typ Privat haben, nicht Öffentlich; der Mac kann **Erlauben** verlangen; unter Linux muss die
    Firewall den Port der Verbindung erlauben;
  - Port: die Forschung versucht die Ports 47800–47819; sind sie belegt, meldet sie „Port … wird von einem anderen
    Programm genutzt.“;
  - Änderung der Adresse des Computers: früher gekoppelte Telefone und Lesezeichen gelten nicht mehr, das Telefon
    muss neu gekoppelt werden (gelber Streifen **Die Adresse des Computers ist jetzt …** mit der Schaltfläche
    **Neuer QR**); es hilft, die Adresse im Router zu reservieren;
  - die Forschung läuft nicht: der Dialog zeigt „Ein Telefon verbindet sich über die laufende Forschung.“, und die
    Verbindung kommt mit der Forschung von selbst zurück;
  - Forschung älter als 1.18.0: „Diese Version der Forschung verbindet kein Telefon.“;
  - der Computer schläft oder ist aus: nach zwei erfolglosen Aktualisierungen zeigt die Seite „Der Computer antwortet
    gerade nicht“ mit den letzten Angaben und ihrer Zeit; die Verbindung wird von selbst wiederhergestellt.
- **Bedienung:** App: meldet sich das Telefon nicht innerhalb einer Minute nach dem Zeigen des Codes, bietet der
  Dialog die Liste **Das Telefon hat sich noch nicht gemeldet. Prüfen:** mit dem Link **So geht’s**; bei einem
  Fehler erscheint der Eintrag **Telefon** mit der Marke **Verbindungsfehler** direkt im Menü **Forschung**. Der
  Dialog bietet das Telefon nur am Computer mit Maus an, nicht in Safari und nur bei einem Stammbaum mit Forschung.
  Das Verfolgen der Forschung ([S4](S4-research-from-the-app.md)), auf dem Telefon über einen Link geöffnet, zeigt
  „Die Forschung läuft auf einem Computer“.
- **Gilt seit:** Forschung 1.18.0, App 3.14.0; Wiederherstellen mit der Forschung nach deren Neustart Forschung
  1.19.0

<!-- zdroj: research:src/core/phone.ts lanAddresses, remoteAllowed, PHONE_PORT, PORT_TRIES, revivePhone · assets/phone/phone.js S.fails · app:src/phone.ts:235 PHONE_SILENT_MS, :286 phoneAddressChanged · src/ui/phone-ui.ts:150 · src/ui/research-ui.ts:1514 · strings.ts phone.err*, phone.check*, phone.down*, phone.older, phone.addr* -->

<a id="S5.6"></a>
## S5.6 Ein getrenntes Telefon sieht nichts mehr

Trennen nimmt einem Telefon den Zugriff. Ausschalten der Verbindung hält die Seite für alle Telefone an, lässt die
Kopplung aber bestehen.

- **Grenzen:** **Trennen** lässt sich nur 15 s zurücknehmen (**Rückgängig**); danach muss das Telefon neu gekoppelt
  werden. Ein getrenntes Telefon sieht auf der Seite „Dieses Telefon ist nicht mit diesem Computer gekoppelt“;
  ungesendete Fotos bleiben darauf und werden nach neuem Koppeln gesendet. Nach einer Änderung der Adresse des
  Computers bietet der Dialog beim neuen Koppeln **Alten Eintrag trennen** für denselben Telefon-Eintrag an.
- **Bedienung:** App: **Telefon verbinden** → **Gekoppelte Telefone · 2** → **Trennen** / **Rückgängig** · Terminal:
  `strom phone list`, `strom phone remove …`; Menü **Einstellungen → Verbindung mit dem Telefon**.
- **Gilt seit:** Forschung 1.18.0, App 3.14.0

<!-- zdroj: research:src/core/phone.ts phoneEntries stale, maybeReplaces · src/core/live.ts (v1.25.2):3755-3857 phone/remove, phone/restore PHONE_RESTORE_MS · src/commands/phone.ts · app:src/ui/phone-ui.ts UNDO_MS · strings.ts phone.rowUnpair, phone.rowUndo, phone.replacesBtn -->

<a id="S5.7"></a>
## S5.7 Die Strom-App auf dem Telefon steuert die Forschung nicht

Die Strom-App, auf einem Telefon oder Tablet geöffnet, verbindet sich nicht mit der Forschung auf dem Computer.
Änderungen an die Forschung senden und ihre übrigen Aktionen gehen nur auf dem Computer, auf dem die Forschung läuft;
auf das Telefon gehört die Seite **Strom-Forschung** ([S5.3](#S5.3)).

- **Grenzen:** bei einem Stammbaum, der schon seine Forschung hat, zeigt **Ahnenforschung** auf dem Telefon nur eine
  Erklärung: auf dem Telefon vorgenommene Änderungen bleiben in diesem Browser und kommen zur Forschung, wenn der
  Stammbaum auf dem Computer der Forschung geöffnet wird (nach Export als Datei). Ein Link zum Verfolgen der
  Forschung, auf dem Telefon geöffnet, zeigt „Die Forschung läuft auf einem Computer“
  ([S4](S4-research-from-the-app.md)).
  **Telefon verbinden…** wird auf dem Telefon nicht angeboten.
- **Bedienung:** App auf dem Telefon: **Mehr → Stammbaum → Ahnenforschung**.
- **Gilt seit:** App 3.9.0; Link zum Verfolgen auf dem Telefon 3.12.0
- **Ab App 3.22.0:** Linien ([R2](R2-lines-and-queue.md)) zeigt die App auf dem Telefon nur zum Lesen mit dem
  Satz „Richtungen lassen sich in Strom auf dem Computer ändern, auf dem die Forschung läuft.“; ein Antippen zeigt
  die Linie im Stammbaum.
- **Ab App 3.33.0 (Forschung 1.38.0):** das gilt für die aus dem Web geöffnete App. Die Strom-App, die der Computer
  mit der Forschung einem Telefon oder Tablet sendet, öffnet die Forschung dieses Computers ([S5.8](#S5.8)).

<!-- zdroj: app:src/ui/tree-actions.ts:257 treeResearchRow · src/ui/research-promo-ui.ts:272 showResearchInfoDialog · src/ui/research-ui.ts:1514 onPhone · src/ui/phone-ui.ts:150 phoneAvailable · strings.ts:9864 research.phoneHasResearch, :9423 connect.reasonPhoneLive · HEAD src/ui/research-directions-ui.ts dirPhoneOnly (fa73007) -->

<a id="S5.8"></a>
## S5.8 Ein Telefon, Tablet oder weiterer Computer öffnet die Forschung in der Strom-App

Ein Gerät im selben Heimnetz wie der Computer mit der Forschung (Telefon, Tablet oder weiterer Computer) öffnet die
Forschung dieses Computers in der Strom-App, die ihm der Computer sendet. Mit dem Stammbaum und der Forschung wird
darauf gearbeitet wie am Computer, außer bei Zustimmungen, Einstellungen der Forschung und einigen weiteren Aktionen
([S5.12](#S5.12)). Die Forschung selbst läuft weiter nur auf dem Computer.

- **Grenzen:**
  - das Gerät installiert nichts: die Adresse aus dem QR-Code ([S5.10](#S5.10)) öffnet die Strom-App, die die
    Forschung sendet ([S5.16](#S5.16)); ohne laufende Forschung und ohne eingeschaltete Verbindung ([S5.9](#S5.9))
    sieht das Gerät nichts;
  - die Art des Geräts in der Liste ergibt sich aus dem Browser: iPad und Tablet mit Android sind **Tablet**, iPhone
    und Telefon mit Android **Telefon**, alle übrigen (auch ein Computer mit Windows und Touchscreen) **Computer**;
  - die Gestalt der App bestimmt die Breite des Fensters, nicht die Berührung: ein Fenster von höchstens 640 px Breite
    (oder ein niedriges Fenster im Querformat, höchstens 1024 × 500 px) hat die Gestalt des Telefons mit dem
    Bildschirm **Forschung** ([S5.11](#S5.11)); ein breiteres Fenster öffnet direkt den Stammbaum;
  - mehrere Stammbäume mit Forschung auf dem Computer bieten die Auswahl **Stammbäume der Forschung** an; den
    gewählten Stammbaum merkt sich das Gerät;
  - neuer Stammbaum, Import, Löschen des Stammbaums, verknüpfte Datei und Browser-Sicherungen gibt es auf dem Gerät
    nicht, weil der Stammbaum der Forschung auf dem Computer gehört; Export in eine Datei geht.
- **Bedienung:** Gerät: Baumauswahl oben (zweite Zeile mit dem Stand der Verbindung, z. B. **verbindet mit …**);
  **Verbindung…** (auf dem Telefon ein Blatt, sonst ein Dialog): Computer, **verbunden · verschlüsselt · Heimnetz**,
  seit wann und letzte Synchronisierung, **Dieses Gerät** mit **Umbenennen**, **Symbol auf dem Startbildschirm**,
  **Dieses Gerät trennen**.
- **Gilt seit:** Forschung 1.38.0, App 3.33.0

<!-- zdroj: research:1.38.0 src/core/devices.ts kindOf · src/core/device-gateway.ts GET / a /pair · app:3.33.0 src/device/device-mode.ts · src/device/device-store.ts deviceKindOf, proposeDevice · src/breakpoints.ts MOBILE_MAX, MQ_PHONE_BAR · src/ui/device-mode-ui.ts phoneViewport, deviceSwitcherLine · src/ui/device-conn-ui.ts · src/ui/device-start-ui.ts · strings.ts device.treesTitle, device.treesNote, device.notHere, device.connState, device.connSince · CHANGELOG 3.33.0, 1.38.0 · dirigent:spec/094 K3.12 -->

<a id="S5.9"></a>
## S5.9 Geräte schaltet nur ein Mensch ein, ausschalten darf sie jeder

Geräte funktionieren nur, wenn die Verbindung ([S5.1](#S5.1)) und die Einstellung der Forschung `devices.mode`
eingeschaltet sind. Die Verbindung schaltet ein Mensch im Fenster am Computer oder in seinem Terminal ein;
`devices.mode` ist von selbst eingeschaltet. Beides lässt sich jederzeit ausschalten, und gekoppelte Geräte bleiben
gekoppelt.

- **Grenzen:**
  - das Fenster am Computer „Verbindung mit Geräten einschalten?“ sagt, was Geräte dürfen: „… sieht und bearbeitet
    sie wie hier und sendet Fotos hinein; Zustimmungen bleiben auf diesem Computer. Alles dazwischen ist
    verschlüsselt, andere Geräte im Netz sehen nichts.“; ohne Antwort innerhalb von 5 Minuten oder nach **Abbrechen**
    bleibt die Verbindung aus, und eine weitere Minute erscheint das Fenster nicht wieder;
  - bei ausgeschalteter Verbindung sehen gekoppelte Geräte nichts und melden einen nicht erreichbaren Computer
    ([S5.15](#S5.15)); nach dem Einschalten verbinden sie sich wieder;
  - `devices.mode off` lässt nur die Seite des Telefons ([S5.3](#S5.3)): der Computer lädt die App für die Geräte
    nicht herunter, bietet weder einen neuen Code für Geräte noch das Fenster für Geräte an, und gekoppelte Geräte
    sehen nichts, bleiben aber gekoppelt; ausschalten darf jeder, auch der Agent;
  - `devices.mode` wieder einschalten (`on` wie `unset`) geht nur im Terminal des Menschen; ein Agent, ein Skript,
    `--yes` oder `--json` schalten es nicht ein, und die Forschung lehnt es als Sache der Zustimmung ab (Code 4); die
    Einstellung hat keine Umgebungsvariable und keinen Wert am Stammbaum, und eine unlesbare Konfiguration bedeutet
    aus.
- **Bedienung:** App: **Forschung → Weitere Aktionen → Gerät verbinden…** → **Verbindung einschalten** → am Computer
  das Fenster → **Einschalten**; **Verbindung ausschalten** im selben Dialog („Geräte bleiben nach dem Ausschalten
  gekoppelt und verbinden sich nach dem Einschalten wieder.“) · Terminal: `strom phone on` (Enter heißt nein),
  `strom phone off`, `strom phone` (Status, z. B. „Verbindung mit Geräten: an, im lokalen Netz unter …“ und
  „gekoppelte Geräte: 2 (strom phone list)“); `strom config set devices.mode off`, zurück
  `strom config set devices.mode on`; Menü **Einstellungen → Geräte** (Status **an, gekoppelte Geräte: 2**; **Die
  Verbindung mit Geräten ausschalten**, **Ein Gerät verbinden – Telefon, Tablet oder weiterer Computer (ein
  QR-Code)**).
- **Gilt seit:** Forschung 1.38.0, App 3.33.0

<!-- zdroj: research:1.38.0 src/core/devices.ts devicesOn · src/core/config.ts devices.mode · src/commands/setup.ts devicesDecision (NeedsConsentError, EXIT.needsConsent 4) · src/core/phone.ts askPhoneOn, phoneWindowText, DECLINED_MS · src/core/dialog.ts WAIT_SECONDS · src/commands/phone.ts sayState · src/cli/menu-settings.ts phoneStep · src/core/live.ts withDevices · assets/lang/cs.json ui.phone.window.devices*, ui.phone.*.devices, ui.settings.phone.devices* · app:3.33.0 src/ui/phone-ui.ts POST phone/on, phone/off · strings.ts phone.enable, phone.disable, phoneDevices.statusKeep, phoneDevices.offBody · CHANGELOG 1.38.0 -->

<a id="S5.10"></a>
## S5.10 Gerät verbinden: QR-Code, Name, Liste und Trennen

Ein Gerät verbindet sich durch Scannen des QR-Codes aus dem Dialog **Gerät verbinden** oder aus dem Terminal. Der
Code gilt 10 Minuten und für ein Gerät. Jedes Gerät hat in der Liste eine eigene Zeile und einen eigenen Schlüssel;
umbenennen und trennen lässt sich jedes für sich.

- **Grenzen:**
  - es gilt immer nur ein Code: Dialog und Terminal zeigen denselben, und ein neuer ersetzt einen unbenutzten; einen
    benutzten oder abgelaufenen Code lehnt das Gerät ab („Dieser Code gilt nicht mehr.“, „Ein Code gilt 10 Minuten, einmal und nur im selben Heimnetz.“ und der Weg „Am
    Computer mit der Forschung: Forschung → Weitere Aktionen → Gerät verbinden… (bei eingeschalteter Verbindung
    Geräte) → neuer Code.“), und im Dialog steht **Neuer Code**;
  - ein neuer Code ist immer ein Code für die Strom-App; ein früher mit der Seite des Telefons gekoppeltes Telefon
    wird damit mit der App gekoppelt;
  - das Geheimnis des Codes wird auf dem Gerät sofort aus der Adresse entfernt und nicht an den Computer gesendet;
    eine Kopplung hat keine Gültigkeitsdauer (Seite des Telefons 400 Tage, [S5.2](#S5.2));
  - ein Computer mit mehreren Netzen zeigt den Code für eines davon und bietet **Anderes Netz: …** an;
  - meldet sich das Gerät nicht innerhalb einer Minute, bietet der Dialog **Das Gerät hat sich noch nicht gemeldet.
    Prüfen:** an („dasselbe Heimnetz, kein Gastnetz und keine mobilen Daten“);
  - den Namen schlägt das Gerät nach Browser und System vor (z. B. „iPhone · Safari“, „Computer · Edge“), höchstens
    60 Zeichen;
  - **jetzt verbunden** heißt, dass sich das Gerät in den letzten anderthalb Minuten gemeldet hat;
  - **Trennen** nimmt dem Gerät den Schlüssel sofort; zurücknehmen lässt sich das 15 s lang (**Rückgängig**), danach
    muss das Gerät neu gekoppelt werden; auf dem Gerät wartende Fotos und Änderungen bleiben ([S5.15](#S5.15));
  - **Symbol auf dem Startbildschirm** bekommt vom Gerät einen eigenen Code (gilt 24 h) und steht in der Liste als
    eigene Zeile bei seinem Gerät;
  - ein noch nicht gekoppeltes Symbol auf dem Startbildschirm zeigt „Das Symbol auf dem Startbildschirm ist noch nicht
    gekoppelt.“ und „QR-Code am Computer mit der Forschung scannen: Forschung → Weitere Aktionen → Gerät verbinden…
    (bei eingeschalteter Verbindung Geräte).“;
  - den Eintrag bietet nur die App am Computer mit der Forschung an, mit Maus und nicht in Safari (wie beim Telefon,
    [S5.5](#S5.5)); im Terminal entfernt `strom phone remove` nur ein mit der Seite des Telefons gekoppeltes Telefon.
- **Bedienung:** App am Computer: **Forschung → Weitere Aktionen → Gerät verbinden…** (bei eingeschalteter Verbindung
  heißt der Eintrag **Geräte** mit der Marke **an · 2 verbunden**, bei ausgeschalteter Verbindung und gekoppelten
  Geräten **aus**, bei einem Fehler **Verbindungsproblem** direkt im Menü **Forschung**) → QR-Code mit „Code noch …
  gültig, für ein Gerät.“ und **Adresse kopieren** → **Gekoppelt: …**, **Weiteres Gerät verbinden**; Liste
  **Gekoppelte Geräte · 2** mit der Art, **jetzt verbunden** oder **zuletzt …**, **Umbenennen** (Enter speichert, Esc
  verwirft), **Trennen** / **Rückgängig**; ein neues Gerät meldet „Neues Gerät verbunden: …“ mit dem Link
  **Geräte…** · Gerät: iPhone und iPad die Kamera-App, Android Kamera oder Google Lens, ein Computer tippt die
  Adresse in den Browser ein; **Verbindung… → Umbenennen**, **Dieses Gerät trennen** · Terminal: `strom phone qr`
  (nur im Terminal des Menschen; `--address` für ein anderes Netz), `strom phone list` (Telefone und Geräte mit ihrer
  Art).
- **Gilt seit:** Forschung 1.38.0, App 3.33.0

<!-- zdroj 1129: app:00f4286a strings.ts phoneDevices.intro (agent ze zařízení v terminálu na počítači, souhlasy tady; spec 094 K3.15), device.codeBad, codeBadNote, codeBadHow, homeUnpaired, homeUnpairedHow, moved (Výzkum → Další → Připojit zařízení… / Zařízení) · src/ui/device-offline-ui.ts deviceDownKindOf otherAddress → moved · CHANGELOG.cs.md 3.33.0 -->

<!-- zdroj: research:1.38.0 src/core/devices.ts PAIR_MS, devicePairCode, devicePairShown, USED_MS, NAME_MAX, DEVICE_CONNECTED_MS, HOME_MS · src/core/live.ts POST phone/pair, PUT/DELETE phone/devices/<id>, PHONE_RESTORE_MS · src/commands/phone.ts qr, list, remove · assets/lang/cs.json ui.phone.qr.devices · app:3.33.0 src/ui/research-actions-ui.ts (phone v r.more, přesun při chybě) · src/ui/phone-ui.ts phoneMenuItem, phoneAvailable, loadDeviceQr, PHONE_SILENT_MS, UNDO_MS · src/device/device-mode.ts codePairs · src/device/device-store.ts proposeDevice · strings.ts phoneDevices.*, device.codeBad, device.newToast · CHANGELOG 3.33.0, 1.38.0 -->

<a id="S5.11"></a>
## S5.11 Auf dem Telefon kommt zuerst der Bildschirm Forschung

Ein Telefon (schmales Fenster, [S5.8](#S5.8)) öffnet zuerst den Bildschirm **Forschung**: wer seit wann arbeitet,
was auf den Menschen wartet, Funde und Linien. Der Stammbaum wird erst auf das Telefon geladen, wenn er geöffnet wird.

- **Grenzen:**
  - Abschnitte in dieser Reihenfolge: **Jetzt** (Läufe, „arbeitet seit …“, in 24 h Personen · Quellen ·
    Speicherungen), **Wartet · 3**, **Funde** (der letzten 24 h, **Ältere Funde anzeigen** höchstens 31 Tage zurück),
    **Linien · in der Reihenfolge der Arbeit**; im Querformat stehen Jetzt und Wartet links, Funde und Linien rechts;
  - **Wartet** zeigt höchstens 5 Einträge, der Rest steht in der **Forschungsübersicht** am Computer; ein
    beantworteter Eintrag bleibt 10 Minuten zu sehen; auf Aufgabe, Zweig und Hypothese lässt sich auch vom Telefon
    antworten, der Wert eines Widerspruchs wird am Computer gewählt („Entschieden wird auf …“);
  - eine Linie lässt sich verschieben, beenden und wieder starten; eine neue lässt sich ab App 3.44.0 anlegen
    ([S5.12](#S5.12));
  - der Bildschirm aktualisiert sich selbst nach Änderungen in der Forschung und zeigt weder das Modell des Agenten
    noch Pfade zu Dateien oder Ausgaben;
  - der Stammbaum (Familie, Tabelle, **Im Stammbaum zeigen**) wird erst beim Öffnen geladen („… · wird beim Öffnen
    geladen“); **Zurück** führt zum Bildschirm Forschung zurück;
  - die Person zu den Fotos wird in der Forschung am Computer gesucht (höchstens 8 Personen), und der Stammbaum wird
    dafür nicht geladen.
- **Bedienung:** Telefon: untere Leiste **Forschung | Familie | (+) | Tabelle | Mehr** (**Nachkommen** unter
  **Mehr**); **Tagebuch und Warteschlange** (bis App 3.33.0 **Verlauf und Warteschlange**); Linie **Nach oben**, **Nach unten**, **An den Anfang**, **Linie
  beenden**, **Fortsetzen**; (+) **Foto aufnehmen**, **Aus der Galerie**, **Datei** → **Person zu den Fotos**.
- **Gilt seit:** Forschung 1.38.0, App 3.33.0

<!-- zdroj: research:1.38.0 src/core/glance.ts (GLANCE_WAITING) · app:3.33.0 src/ui/phone-research-ui.ts PHONE_WAITING_MAX, WAITING_ANSWERED_KEEP_MS, FINDS_OLDER_DAYS, PEOPLE_SEARCH_MAX, phoneComputerOnlyNote · src/device/device-research-data.ts watchDeviceResearch · strings.ts deviceResearch.* · dirigent:spec/094 K3.13 -->

<a id="S5.11.1"></a>
### S5.11.1 Wann das Telefon die Änderungen der Forschung übernimmt

Ein mit der Forschung verbundenes Telefon lädt Änderungen nur dann von selbst, wenn der Bildschirm **Forschung** oder
die Übersicht der Forschung offen ist. Anderswo zeigt es nur ihre Zahl („3 neu“), und der Stammbaum ändert sich nicht
unter der Hand.

- **Grenzen:**
  - beim Öffnen des Bildschirms **Forschung** werden alle wartenden Änderungen auf einmal geladen. Wird er vorher
    verlassen, bleibt der Stammbaum unverändert und die Änderungen warten weiter;
  - Verschieben und Vergrößern des Stammbaums gehen dem Laden vor; Fotos kommen nach dem Stammbaum;
  - Änderungen von diesem Telefon werden auf jedem Bildschirm zurückgelesen. Trifft eine davon auf eine Änderung aus
    der Forschung, fragt die App nach und überschreibt nichts;
  - das gilt für das Telefon (schmales Fenster, [S5.8](#S5.8)). Tablet und Computer übernehmen Änderungen laufend.
- **Bedienung:** Telefon: **Forschung** in der unteren Leiste öffnen.
- **Gilt seit:** App 3.44.0

<!-- zdroj: app:8677aa410, 27e261c8d, 96097fbb3, a5ebd1d2b, 657089de3 liveRests, liveOnPhone (body.device-phone) · dirigent:spec/160 U11 -->

<a id="S5.12"></a>
## S5.12 Was vom Gerät aus geht und was nur am Computer

Auf dem Gerät lässt sich alles lesen, was die Forschung in der App zeigt, und es lassen sich Änderungen des Menschen
vornehmen. Zustimmungen und Einstellungen der Forschung bleiben am Computer. Ein Agent lässt sich auch vom Gerät
starten; er arbeitet im Terminal am Computer ([S5.13](#S5.13)). Was das Gerät nicht darf, lehnt die Forschung ab, und
die App blendet die Aktion aus („Nur auf dem Computer mit der Forschung.“).

- **Grenzen:**
  - vom Gerät aus geht: **An Forschung senden**, Materialien (zuordnen, ausblenden, bearbeiten, löschen, sortieren),
    Lesen von Datensätzen und Quellen, Antworten in **Was wartet**, Bestätigen von Angaben, Behalten und Entscheiden
    eines Widerspruchs, Entscheiden einer Hypothese, Reihenfolge und Stand der Linien, Warteschlange, Stoppen eines
    Laufs, Prüfen; bei den Einstellungen der Läufe nur Senken und die Frage vor dem Sortieren nur Einschalten;
  - nur am Computer: Zustimmungen (Siegel, Erlaubnis für Archive und weitere, [R14](R14-seal-and-integrity.md)),
    Einstellungen der Forschung („Zustimmungen und Forschungseinstellungen sind auf …“), neuer Stammbaum, Import und
    Verwaltung der Stammbäume, die Verbindung mit Geräten selbst; bis Forschung 1.48.0 auch neue Linie, Geschichten
    und Bücher;
  - ein auf dem Gerät ohne Begründung entschiedener Widerspruch bekommt die Begründung „auf dem Gerät …
    entschieden“ (in der Sprache der Forschung); was schon anderswo entschieden ist, lehnt die Forschung ab.
- **Bedienung:** Gerät: Aktionen der Forschung wie am Computer; eine abgelehnte Aktion zeigt „Nur auf dem Computer
  mit der Forschung.“
- **Gilt seit:** Forschung 1.38.0, App 3.33.0
- **Ab Forschung 1.40.0 (App 3.35.0)** geht vom Gerät aus auch:
  - Häuser: die Liste der Häuser und die Hausseite, die Geschichte eines Hauses anfordern, eine Bestätigung oder das
    Wort eines Menschen zum Haus, eine Erinnerung oder Dateien zum Haus, die Erzählung über das Haus
    ([S10](S10-houses.md)); die Suche nach der Geschichte eines Hauses und ein Gespräch darüber starten den Agenten im
    Terminal am Computer ([S5.13](#S5.13)). Die Hausgeschichte selbst ein- oder auszuschalten ist eine Einstellung,
    nur am Computer;
  - eine Aufgabe zurückstellen, aufgeben und fortsetzen ([S4.2](S4-research-from-the-app.md#S4.2)); eine Aufgabe, die
    wegen einer Entscheidung über ein Archiv zurückgestellt ist, setzt nur diese Entscheidung am Computer fort;
  - einen Lauf sofort beenden (**Sofort beenden**, [S4.1.8](S4-research-from-the-app.md#S4.1.8)).

  Die Einstellungen der Forschung und was nur der Computer entscheidet, hat das Gerät weiterhin nicht, und die App
  zeigt sie dort nicht. Bis Forschung 1.48.0 bleiben nur am Computer auch: eine Datei oder die Bilder eines Buchs als
  Antwort in **Was wartet**, die Übernahme der Datei der Forschung oder das Behalten der eigenen, die Korrektur eines
  Befunds der Prüfung des Stammbaums aus **Was wartet**, eine zurückgestellte Datei eines Buchs, der Modus eines
  Zweigs außerhalb der Linien, die Geschichte eines Ortes und das Lesen eines Dokuments durch den Agenten. Die Datei
  des Stammbaums lässt sich weiterhin nur am Computer direkt an die Forschung senden. Mit einer älteren Forschung
  erscheint davon nichts auf dem Gerät.
- **Ab Forschung 1.42.0 (App 3.37.0):** die Geschichte der Orte vom Gerät aus: Ereignisse ausblenden, löschen und
  wiederherstellen, auch mehrere auf einmal, und Reihenfolge, Zurückstellen und Abbrechen der Aufgaben zur Geschichte
  in der Warteschlange ([S4.8](S4-research-from-the-app.md#S4.8)). Nur am Computer: **Suche** und **Ortsgeschichte von
  selbst**, bis Forschung 1.48.0 auch **Planen** („Planen geht nur auf dem Computer mit der Forschung.“,
  [S4.8.7](S4-research-from-the-app.md#S4.8.7)). Aufgaben für den Agenten sind bis Forschung 1.48.0 nur zum Lesen:
  Etiketten an Materialien, **Warteschlange**, **Erledigte Aufgaben für den Agenten** und **Was die Aufgabe geändert
  hat**; eine Aufgabe stellen oder ihre Änderungen zurücknehmen geht vom Gerät aus nicht
  ([S4.9.5](S4-research-from-the-app.md#S4.9.5)). Die Markierung **Forschung aus** sagt auf einem Gerät, dass die
  Forschung auf dem Computer nicht läuft oder der Computer nicht antwortet, und bietet nichts an
  ([S1.11.2](S1-connecting-app-and-research.md#S1.11.2)). Personenlisten, Tabellenansichten und Porträtausschnitte
  gehen auch vom Gerät auf den Computer, und die Markierungen **Kein Fehler** sind auf dem Gerät wie auf dem Computer
  ([S5.18](#S5.18)).
- **Ab App 3.37.0 (Forschung 1.42.0):** ein Widerspruch und eine Hypothese werden auf einem Gerät wie auf dem Computer
  entschieden: die Wahl, eine freiwillige **Begründung** und **Senden**, auch die Eltern eines Kindes, eine in einer
  Kopie gelöschte Person und mehrere Einträge auf einmal ([R5.6.3](R5-conflicts.md#R5.6.3),
  [R5.6.4](R5-conflicts.md#R5.6.4)). Ohne Begründung wird „auf dem Gerät … entschieden“ erfasst. Eine Hypothese wieder
  öffnen geht bis Forschung 1.48.0 nur auf dem Computer mit der Forschung. Der Bildschirm **Forschung** auf dem
  Telefon hat die Wahl des Werts eines Widerspruchs weiterhin nicht ([S5.11](#S5.11)).
- **Ab App 3.37.0 (Forschung 1.42.0):** ein Widerspruch zwischen Quellen wird auf einem Gerät mit der Karte wie auf
  dem Computer entschieden: eine Angabe oder **Anderer Schluss**, eine verpflichtende **Begründung**, **Senden**
  ([R5.6.6](R5-conflicts.md#R5.6.6)). Nur wenn das Gateway der Forschung es erlaubt; der Eintrag trägt den Namen des
  Geräts. Mit einem älteren Gateway sagt die Karte „Entschieden wird auf dem Computer mit der Forschung oder auf
  einem gekoppelten Gerät.“
- **App neuer als 3.41.0, Forschung neuer als 1.46.0:** vom Gerät aus lässt sich der Weg eines Archivs verschärfen
  ([R9.2.1](R9-archives.md#R9.2.1)), das Ergebnis einer übergebenen Aufgabe annehmen, die Annahme rückgängig machen und
  die Aufgabe zurücknehmen; übergeben lässt sich eine Aufgabe nur am Computer
  ([R2.5.4](R2-lines-and-queue.md#R2.5.4)).
- **Ab App 3.37.0 (Forschung 1.42.0):** eine Prüfung einer Website lässt sich auch von einem Gerät aus beantworten,
  wenn das Gateway der Forschung es erlaubt; die Antwort trägt den Namen des Geräts
  ([R6.2.2](R6-awaiting-action.md#R6.2.2)). Die Zeile der Kopplung im Forschungspanel
  ([R5.6.2](R5-conflicts.md#R5.6.2)) hat ein Gerät nicht: ein Gerät koppelt die Verbindung mit Geräten.
- **Ab App 3.44.0 (Forschung 1.49.0)** geht vom Gerät aus auch:
  - **Dateien:** eine Datei oder die Bilder eines Buchs als Antwort in **Was wartet**, Originale zu einer Person,
    einem Paar und einer Quelle, Seiten eines Dokuments zum Lesen durch den Agenten und **Erneut lesen…** bei einer
    Quelle ([R8.8](R8-reading-scans.md#R8.8)). Schläft der Computer, warten sie auf dem Gerät ([S5.15](#S5.15));
  - **Fragen zum Senden des Stammbaums:** die Datei der Forschung übernehmen oder die eigene behalten; in der App
    gelöschte Personen und Angaben und Personen, die im Gesendeten fehlen. Zuerst erscheint eine Vorschau;
  - die Korrektur eines Befunds der Prüfung des Stammbaums bei einer wartenden Aufgabe und ihre Rücknahme, ebenfalls
    mit Vorschau;
  - **Geschichten:** die Freigabe aus dem ganzen Text (**Geschichte freigeben?**, **Neue Fassung der Geschichte**).
    Ändert sich der Text inzwischen, wird er neu geladen;
  - **Hypothesen:** **Hypothese wieder öffnen?** mit freiwilliger Begründung und **Argument oder Variante
    hinzufügen…**;
  - **neue Arbeit:** eine neue Linie und Vorschläge für Linien, eine Aufgabe für den Agenten und die Rücknahme ihrer
    Änderungen ([S4.9.5](S4-research-from-the-app.md#S4.9.5)), eine Aufgabe zu einer Personenliste, die Suche von
    Orten, die Geschichte eines Ortes mit **Planen**, der Modus eines Zweigs außerhalb der Linien und eine
    zurückgestellte Datei eines Buchs. Die Arbeit kommt nur in die Warteschlange; den Agenten startet sie nicht;
  - das Terminal am Computer für weitere Schritte ([S5.13](#S5.13)).

  Nur am Computer bleibt:
  - Siegel, Unterschrift und Erlaubnis für ein Archiv (vom Gerät aus nur ein strengerer Weg,
    [R9.2.1](R9-archives.md#R9.2.1));
  - die Kopplung der App und der Geräte, die Übernahme einer Forschung und die Übergabe einer Aufgabe;
  - die Erforschung vieler Häuser auf einmal, die Quellenlisten der Regionen und die Hausgeschichte von selbst;
  - der Modus des ganzen Stammbaums ohne Netz, **Suche** und **Ortsgeschichte von selbst**;
  - **Mit Agent überprüfen** und die KI-Prüfungen des Stammbaums mit der Entscheidung über ihre Befunde;
  - Installation, Aktualisierung und Einstellungen der Forschung (Standardagent, Modell, private Bilder, Korrekturen
    der Bücher). Vom Gerät aus lassen sich die Einstellungen nur verschärfen: weniger Läufe zugleich, die Frage vor
    dem Sortieren einschalten, den zweiten Leser und mehrere Fragen in einem Lesen ausschalten.

  Das Gerät zeigt nur, was die Forschung am Computer als annehmbar meldet. Eine nach einem Ausfall erneut gesendete
  Anfrage wird nicht zweimal geschrieben.

<!-- zdroj 1.49.0: research:5d3b09fe src/core/device-allow.ts (allowlist, 403 device.computer-only; odpověď držena 24 h) · app:c733ec9f src/research-link.ts DEVICE_ALLOWS (waiting-import, -deleted, -missing, -fix, book-aside, branch-mode, history-place, history-plan, story-approve, hypothesis-reopen, -argue, waiting-file, media-send, read-document, read-again, places-*, agent-task, agent-task-undo, list-task, direction-new, -suggest, review/research/finish; false: archives-sign, seal, archive, here-pair, handover, house-regions, house-sources, houses-auto, offline-tree, history-mode, history-places-self, review-run, health-run, audit-decide, setup, settings-pictures, books-fix) · dirigent:spec/157 U7 -->
<!-- zdroj 3.37.0 (ověření webu): research:5d187c35 src/core/device-gateway.ts (akce check, device.actions waiting.check), src/core/checkapp.ts (device jmenované) · app:5d40004f src/research-link.ts DEVICE_ALLOWS waiting-check: waiting.check · src/ui/here-pair-ui.ts herePairRowShown (inDeviceMode → ne) · dirigent:spec/175 K1.1 -->
<!-- zdroj 3.37.0: app:research-decide.ts decideMode device (brána dovolí), decide.bulk v device.actions (jinak po jedné) · src/ui/device-decide-ui.ts · src/ui/phone-research-ui.ts phoneComputerOnlyNote conflict (beze změny) · research:src/core/device-gateway.ts device/conflict, device/hypothesis, device/decide · src/core/phrases.ts device.decided · reopen 403 device.computer-only -->
<!-- zdroj 1.42.0: app:9ae66a9a, 90781add src/research-link.ts:324, :381 (history-plan, history-mode, history-places-self na zařízení false), :590 hide · strings.ts history.planOnComputer, searchSetDevice · dirigent:spec/171 K7, O-B -->
<!-- zdroj: research:fd3172b6 src/core/device-allow.ts (houses request/confirm/material/story, POST houses = houses.auto odmítnuto; queue; runs/stop {finish}) · src/core/live.ts device.houses, queue.state, run.finish · app:a85c48b3 src/research-link.ts DEVICE_ALLOWS (houses-read … house-story s device.houses, run-finish, queue-state; houses-auto, offline-tree, waiting-file, waiting-import, waiting-fix, book-aside, branch-mode, history-place, media-send, read-document false) · src/house-bridge.ts · CHANGELOG.cs.md 3.35.0 „Zařízení“ · dirigent:spec/157 K1.1–K1.4, K2.2, K2.3, K3.3 -->
<!-- zdroj: research:1.38.0 src/core/device-allow.ts (allowlist, 403 device.computer-only) · src/core/device-gateway.ts conflict.decide, hypothesis.decide · src/core/phrases.ts device.decided · app:3.33.0 src/research-link.ts DEVICE_ALLOWS · src/ui/device-mode-ui.ts · strings.ts device.onlyComputer, device.onlyComputerAll, device.notHere · dirigent:spec/094 K3.5 -->

<a id="S5.13"></a>
## S5.13 Ein vom Gerät gestarteter Agent läuft im Terminal am Computer

Vom Gerät aus lässt sich ein Agent starten: Arbeit an der Warteschlange oder an einer Linie, Gespräch, Schritte zu
Orten, Suche in der Geschichte, Gespräch zu einer Aufgabe, Agent zu einem Widerspruch und die bezahlte Korrektur, die
neu liest. Der Agent läuft aber immer im Terminal am Computer; das Gerät startet ihn nur und zeigt, dass er läuft. Die Einleitung des Dialogs **Gerät verbinden**
([S5.10](#S5.10)): „Dort geht alles wie hier; ein dort gestarteter Agent arbeitet im Terminal auf diesem Computer,
und Zustimmungen bleiben hier.“

- **Grenzen:**
  - vor dem Start zeigt das Gerät die Frage, die das Terminal stellen würde; seine Zustimmung gilt einmal, 10 Minuten,
    für diesen Link und dieses Gerät („Die Bestätigung gilt nicht mehr: erneut fragen.“);
  - eine Kostenschätzung in Geld und andere Zustimmungen werden am Computer bestätigt („Wartet auf …: Das Terminal
    bittet um eine Bestätigung.“);
  - das Terminal am Computer schreibt „▶ Gestartet vom Gerät … (Forschung …): …“; kommt innerhalb von 30 s kein
    Zeichen eines Laufs, meldet das Gerät, dass er nicht gestartet ist;
  - Ablehnung: ein Computer, der kein Terminal öffnen kann („Auf … lässt sich kein Terminal öffnen. Nichts wurde
    gestartet.“), dasselbe vor Kurzem schon geöffnet, eine Forschung, die eine neuere Version der Forschung
    geschrieben hat; andere Links des Agenten „Nur am Computer.“;
  - nur bei einem Stammbaum mit Forschung, nicht beim Strom-Archiv.
- **Bedienung:** Gerät: **Auf … starten** / **Auf … öffnen**, **Zurück**; anhalten lässt er sich unter **Jetzt**
  (⋯ → **Lauf stoppen**, **Weiterlaufen lassen**) oder mit Strg-C im Terminal.
- **Gilt seit:** Forschung 1.38.0, App 3.33.0
- **Ab App 3.44.0 (Forschung 1.49.0):** vom Gerät aus lässt sich das Terminal am Computer auch für eine Überprüfung,
  die Suche nach Vorfahren oder Nachkommen einer Person, eine Korrektur und ihre Rücknahme und das Beenden einer
  Sitzung öffnen.

<!-- zdroj 1.49.0: app:c733ec9f src/research-link.ts DEVICE_ALLOWS review: link.review, research: link.research, finish: link.finish, fixes · strings.ts terminalRow · dirigent:spec/157 K3.2 -->
<!-- zdroj 1129: app:00f4286a strings.ts phoneDevices.intro (agent ze zařízení v terminálu na počítači, souhlasy tady; spec 094 K3.15), device.codeBad, codeBadNote, codeBadHow, homeUnpaired, homeUnpairedHow, moved (Výzkum → Další → Připojit zařízení… / Zařízení) · src/ui/device-offline-ui.ts deviceDownKindOf otherAddress → moved · CHANGELOG.cs.md 3.33.0 -->

<!-- zdroj: research:1.38.0 src/commands/links.ts deviceLink, deviceMay · src/core/deviceagent.ts YES_MS, markAsking · src/core/device-gateway.ts agent.start (jen at.research) · assets/lang/cs.json ui.link.device.* · app:3.33.0 src/device/device-agent.ts DEVICE_AGENT_PROOF_MS · src/ui/device-agent-ui.ts · strings.ts deviceAgent.*, deviceResearch.stopText, live.stopRun · dirigent:spec/094 K3.15 -->

<a id="S5.14"></a>
## S5.14 Änderungen von mehreren Geräten: wer was gesendet hat, Widersprüche und Zurücknehmen

Jede Sendung von einem Gerät trägt den Namen dieses Geräts. Die Forschung bestimmt ihn selbst nach dem Schlüssel des
Geräts, nicht danach, was die Sendung behauptet. Ein Widerspruch zweier Sendungen und das Zurücknehmen einer Sendung
richten sich nach denselben Regeln wie bei Browsern ([S2.2.1](S2-edits-from-the-app.md#S2.2.1),
[R5.6.1](R5-conflicts.md#R5.6.1)).

- **Grenzen:**
  - ein Gerät sendet nie als ein anderes; Einträge des Agenten tragen keinen Gerätenamen;
  - ein Widerspruch zweier Sendungen nennt beide Geräte („von …“, **Von … behalten**, der Name gekürzt auf den Teil
    vor „ · “); eine Sendung ohne Namen ist „einer früheren Sendung“ / „der späteren Sendung“;
  - das Zurücknehmen einer Sendung lässt den Teil einer Angabe stehen, den seitdem ein anderes Gerät oder die
    Forschung geändert hat, und sagt das;
  - auf dem Bildschirm **Forschung** des Telefons wird der Wert eines Widerspruchs am Computer gewählt
    ([S5.11](#S5.11)).
- **Bedienung:** App: im Widerspruch **Von … behalten** bei jeder Seite · Terminal: `strom input list` zeigt, woher
  eine Sendung kam.
- **Gilt seit:** Forschung 1.38.0, App 3.33.0; Name der Sendung und Zurücknehmen Forschung 1.37.0, App 3.32.0

<!-- zdroj: research:1.38.0 src/core/live.ts deviceOf (X-Strom-Device jen od brány) · src/core/devicevia.ts · src/core/sync.ts withSendClient · src/core/conflicts.ts sentDevices · assets/lang/cs.json ui.conflict.device.earlier, .later · app:3.33.0 src/conflict-devices.ts shortDeviceName · strings.ts device.fromDevice, device.keepFrom · CHANGELOG 1.37.0 Víc zařízení nad jedním výzkumem · dirigent:spec/094 P2 -->

<a id="S5.15"></a>
## S5.15 Wenn das Gerät nicht im Heimnetz ist oder der Computer nicht antwortet

Ein Gerät ohne Verbindung zeigt den letzten bekannten Stand des Stammbaums und der Forschung nur zum Lesen. Fotos und
Änderungen warten auf dem Gerät und werden gesendet, sobald der Computer erreichbar ist; ohne Bestätigung wird nichts
verworfen.

- **Grenzen:**
  - außerhalb des Heimnetzes des Computers öffnet sich die Forschung nicht („Die Forschung ist nur im Heimnetz von …
    erreichbar.“); ebenso nach dem Ausschalten der Verbindung;
  - ein Computer, der 8 s nicht antwortet, ist nicht erreichbar; die Verbindung wird von selbst wiederhergestellt
    (zuerst nach 2 s, dann seltener, höchstens nach einer Minute) und sofort, wenn das Gerät ins Netz zurückkommt;
  - die Zeile „Der Computer … ist nicht erreichbar. Angezeigt ist der letzte bekannte Stand (…).“; der Stammbaum ist
    nur zum Lesen, die Aktionen der Forschung sind grau, und **Materialien hinzufügen…** geht weiter (Fotos in die
    Warteschlange);
  - **Wartet auf diesem Gerät**: Fotos werden von selbst gesendet, Änderungen von selbst oder mit der Schaltfläche
    **An Forschung senden**; nach der Rückkehr „Wieder verbunden – … werden gesendet.“;
  - **Verwerfen…** löscht Fotos und Änderungen aus der Warteschlange erst nach einer Bestätigung, und das lässt sich
    nicht rückgängig machen;
  - eine große Datei geht in verschlüsselten Blöcken zu 1 MiB und setzt nach einer Unterbrechung fort; eine
    unvollständige Datei hält der Computer 24 h, danach wird sie von vorn gesendet; ein ZIP darf knapp 4 GB haben;
    von einem Gerät geht jeweils eine Datei auf einmal;
  - die Uhr des Geräts darf höchstens 2 Minuten von der des Computers abweichen;
  - ein getrenntes Gerät („Dieses Gerät ist nicht mehr mit … gekoppelt.“) löscht den Schlüssel, den letzten Stand des
    Stammbaums und den Stand der Forschung; Fotos und Änderungen in der Warteschlange bleiben und werden nach neuem
    Koppeln gesendet; ein Stammbaum mit ungesendeten Änderungen bleibt nur zum Lesen, bis die Änderungen gespeichert
    oder verworfen sind;
  - nach einer Änderung der Adresse des Computers ist ein auf der alten Adresse gekoppeltes Gerät getrennt („Adresse
    des Computers hat sich geändert – neu koppeln“) und braucht einen neuen QR-Code. Ein Gerät, das den Computer unter einer anderen Adresse erreicht, sagt „Der
    Computer … hat jetzt eine andere Adresse. Am Computer: Forschung → Weitere Aktionen → Geräte → neuer QR-Code.“
- **Bedienung:** Gerät: **Erneut versuchen**; **Wartet auf das Senden: … ›** → **Wartet auf diesem Gerät** →
  **Verwerfen…**; **Fotos auf dem Gerät speichern**.
- **Gilt seit:** Forschung 1.38.0, App 3.33.0
- **Ab App 3.44.0 (Forschung 1.49.0)** wartet auf dem Gerät auch, was sich neu senden lässt ([S5.12](#S5.12)), wenn
  der Computer schläft oder nicht antwortet:
  - **eine Antwort mit Dateien:** „Die Antwort wartet auf diesem Gerät und wird gesendet, sobald der Computer sie
    annimmt.“ Hat die Aufgabe inzwischen eine andere Antwort oder wartet sie auf keine mehr, wird sie nicht gesendet,
    und die Zeile sagt es. Eine Antwort, bei der nicht bekannt ist, ob sie gespeichert wurde, wartet auf den Menschen;
  - **Originale** werden von selbst gesendet;
  - **Seiten zum Lesen:** „Seiten zum Lesen warten auf diesem Gerät.“ Das Lesen startet nie von selbst, immer startet
    es der Mensch aus seinem Dialog (**Öffnen**).

<!-- zdroj 1.49.0: app:c733ec9f strings.ts answerKept, readWaits, readState · dirigent:spec/157 U7 -->
<!-- zdroj: research:1.38.0 src/core/device-uploads.ts, src/core/tidy.ts DEVICE_UPLOAD_KEEP_MS · src/core/device-gateway.ts ZIP_MAX, device.busy, CLOCK_MS · src/core/phone.ts (jen stejná podsíť) · src/core/devices.ts stale · app:3.33.0 src/device/device-connection.ts (GATEWAY_TIMEOUT_MS, backoff, device.disabled → unreachable, 401 → forgetPairing) · src/device/media-blocks.ts MEDIA_BLOCK · src/ui/device-offline-ui.ts refreshDeviceOffline, askDiscardDeviceWaiting, deviceForgetHeldTree · src/device/device-store.ts forgetPairing · strings.ts device.down, device.homeOnly, device.pending*, device.discardText, device.back, device.unpaired, phoneDevices.rowStale -->

<a id="S5.15.1"></a>
### S5.15.1 Die Fotos eines großen Stammbaums bleiben in der Forschung

Ein Stammbaum mit vielen Fotos hält auf dem Gerät nur kleine Vorschaubilder. Das ganze Foto wird erst bei Bedarf aus
der Forschung geladen, etwa beim Öffnen.

| Gerät | Fotos bleiben in der Forschung ab |
|---|---|
| Telefon | 500 Fotos oder 150 MB |
| Computer, Tablet | 5.000 Fotos oder 2 GB |

- **Ohne Verbindung zur Forschung** sind die Vorschaubilder und die ganzen Fotos zu sehen, die schon auf dem Gerät
  sind. Bei den übrigen steht „Das Foto liegt in der Forschung und erscheint, sobald die Verbindung steht.“
- **Alle Fotos auf diesem Gerät speichern** in den Einstellungen lädt alle fehlenden Fotos herunter. Nach dem
  Ausschalten bleiben die geladenen Fotos auf dem Gerät.
- **Grenzen:**
  - Ausgaben, Exporte, Kopien und Zusammenführungen holen zuerst die ganzen Fotos aus der Forschung. Lassen sich
    einige nicht laden, entscheidet der Mensch, ob es ohne sie weitergeht; ein Vorschaubild geht nie anstelle des
    Fotos in eine Datei;
  - ein verschlüsselter Stammbaum hat seine Fotos immer ganz auf dem Gerät; ebenso bei einer älteren Forschung, die
    keine Vorschaubilder liefert;
  - der Schalter erscheint nur bei einem Stammbaum, dessen Fotos in der Forschung bleiben, oder wenn er eingeschaltet
    ist.
- **Bedienung:** App: **Einstellungen** › **Alle Fotos auf diesem Gerät speichern**.
- **Gilt seit:** App 3.44.0, Forschung 1.49.0
- **Erstes Laden eines großen Stammbaums:** schließt das System des Telefons dabei die Seite wegen des Speichers, wird der
  Stammbaum nach der Rückkehr von selbst erneut geladen, höchstens zweimal.

<!-- zdroj: app:5d45d45dc -->
<!-- zdroj: app:d335a4cf7, 6bc51bbce, 37f419549, f3a60023d src/remote-photos.ts · strings.ts keepAll, keepAllHint, inResearch, continueWithout · research:bcd1843c GET /image/<sha>?thumb=, POST /images · dirigent:spec/160 U10 -->

<a id="S5.16"></a>
## S5.16 Die App auf dem Gerät ist eine Kopie vom Computer mit der Forschung

Die Strom-App für Geräte lädt der Computer mit der Forschung herunter und sendet sie den Geräten im Heimnetz. Die
Kopie erneuert er höchstens einmal in 24 h und sofort, wenn die App am Computer eine neuere Version meldet. Eine
geöffnete Seite auf dem Gerät lädt sich nicht von selbst neu: die neue Version zeigt sie erst nach dem Neuladen der
Seite oder einem neuen Öffnen.

- **Ab Forschung 1.40.0:** die Kopie wird erneuert, sobald eine neue Strom-App erscheint, nicht erst einmal am Tag:
  - für eine neuere Version genügt, dass die App am Computer geöffnet und mit der Forschung verbunden ist (**Geräte**
    muss nicht geöffnet werden). Die Forschung nimmt sie nur von der Strom-App und nur höher, als sie kennt; ein
    älteres geöffnetes Fenster ändert nichts;
  - die Kopie erneuert sie auch gleich nach einem Update der Forschung (ein neuer Start der Brücke fragt das Web
    sofort, höchstens einmal in 5 Minuten);
  - bei ausgeschalteten Geräten wird nichts heruntergeladen; die Brücke kommt eine Minute später auf die gemeldete
    Version zurück, sodass sie nach dem Einschalten der Geräte die Kopie erneuert.

- **Grenzen:**
  - die Kopie stammt von der Website, von der die App am Computer läuft (stromapp.info); nach einem Fehler wird es
    nach einer Stunde erneut versucht; solange die Website eine ältere Version liefert, als die App am Computer
    meldet, höchstens alle 5 Minuten;
  - der Computer hält 2 Versionen; bei `devices.mode off` lädt er nichts herunter;
  - solange er keine Kopie hat, zeigt das Gerät „Der Computer bereitet die App vor“ und versucht es nach 3 s von
    selbst erneut; schlägt der Download fehl, „Der Computer kann die App gerade nicht herunterladen – ist er mit dem
    Internet verbunden?“ und ein weiterer Versuch nach 15 s (**Erneut versuchen**);
  - die Adresse im Heimnetz ist nicht https: die App auf dem Gerät hat keinen Hinweis auf eine neue Version und
    öffnet sich ohne Heimnetz nicht; das Symbol auf dem Startbildschirm funktioniert wie ein Lesezeichen.
- **Bedienung:** Gerät: die Seite im Browser neu laden oder sie schließen und neu öffnen.
- **Gilt seit:** Forschung 1.38.0, App 3.33.0

<!-- zdroj: research:1.40.0 45d1864a, 91ea7e4e src/core/deviceapp.ts noteDeviceAppVersion (origin aplikace, isAppVersion, jen vyšší; appSaid až po zápisu a se zapnutými zařízeními, jinak znovu za minutu), ensureDeviceApp start (ETag, DEVICE_APP_BEHIND_MS) · CHANGELOG.cs.md 1.40.0 Zařízení jako počítač · research:1.38.0 src/core/deviceapp.ts DEVICE_APP_EVERY_MS, DEVICE_APP_RETRY_MS, DEVICE_APP_BEHIND_MS, noteDeviceAppSource, serveApp (no-cache, ETag) · src/core/stromapp.ts APP_DEVICE_MODE · src/core/tidy.ts (2 verze) · src/core/device-gateway.ts PREPARING · app:3.33.0 src/pwa.ts appModeFor (embedded bez service workeru) · src/device/gateway-client.ts X-Strom-App-Version · strings.ts device.homeNote -->

<a id="S5.17"></a>
## S5.17 Alles bleibt im Heimnetz und ist verschlüsselt

Gerät und Computer sprechen nur im Heimnetz miteinander, über die private Adresse des Computers im WLAN oder am
Kabel; nichts geht über das Internet. Jedes Gerät hat einen eigenen Schlüssel, und alles zwischen ihm und dem
Computer ist verschlüsselt.

- **Grenzen:**
  - nur private IPv4-Adressen (10.x.x.x, 172.16–31.x.x, 192.168.x.x) und nur Geräte aus demselben Subnetz; nie VPN,
    virtuelle Maschine, Container, mobile Daten oder IPv6; der Computer antwortet sich nicht selbst;
  - der Schlüssel entsteht aus dem Geheimnis im QR-Code; weder Geheimnis noch Schlüssel gehen über das Netz, und den
    Schlüssel hält der Computer in einer Datei, die nur der Benutzer lesen kann; Verschlüsselung ChaCha20-Poly1305;
  - ohne Schlüssel bekommt ein Gerät keine Daten der Forschung, nur den Namen des Computers, den Port und die Version
    der App;
  - ein Gerät bekommt keine Pfade zu Ordnern des Computers und keine Links, die ein Terminal öffnen;
  - Internet braucht nur der Computer, zum Herunterladen der App für die Geräte ([S5.16](#S5.16)).
- **Bedienung:** Gerät: **Verbindung…** zeigt **verbunden · verschlüsselt · Heimnetz**.
- **Gilt seit:** Forschung 1.38.0, App 3.33.0

<!-- zdroj: research:1.38.0 src/core/phone.ts privateIPv4, virtualInterface, remoteAllowed · src/core/devices.ts (HKDF-SHA256, HMAC, ChaCha20-Poly1305, devices.json 0600) · src/core/device-gateway.ts statusForDevice, GET /device/hello, 401 device.unpaired · app:3.33.0 src/device/device-crypto.ts · strings.ts device.connState · CHANGELOG 3.33.0, 1.38.0 -->

<a id="S5.18"></a>
## S5.18 Listen, Ansichten, Porträtausschnitte und Markierungen Kein Fehler auf einem Gerät

Ein Gerät bekommt den Stammbaum von der Forschung und mit ihm auch das, was früher nur in der App auf dem Computer
blieb. Nach dem Öffnen des Stammbaums ist auf dem Gerät wie auf dem Computer:

- Personenlisten unter **Mehr → Listen** ([A11](A11-lists-of-people.md));
- gespeicherte Tabellenansichten im Menü **Ansicht** ([A6.7.7](A6-views.md#A6.7.7));
- ein aus einem Foto ausgeschnittenes Porträt: **Ganzes Foto** zeigt das Original, und **Ausschnitt bearbeiten**
  ändert den Ausschnitt ([A12.3](A12-portrait-and-couple-photo.md#A12.3));
- Markierungen **Kein Fehler** an Personen und an Häusern: markierte Befunde meldet die Prüfung des Stammbaums nicht
  ([A5.7](A5-tree-check.md#A5.7)).

Was sich auf dem Gerät ändert (eine neue Liste, ein bearbeiteter Ausschnitt, eine gelöschte Ansicht), geht mit dem
Senden in die Forschung, und der Computer hat es nach dem Laden der nächsten Version aus der Forschung.

- **Prüft der Code:**
  - Gerät und Computer führen Listen, Ansichten und Ausschnitte einzeln zusammen: die neuere Änderung gewinnt, ein
    Löschen gilt auch auf der anderen Seite ([S2.2.4](S2-edits-from-the-app.md#S2.2.4));
  - eine Version des Stammbaums, die diese Einträge nicht trägt (aus einer älteren Forschung oder für eine ältere
    App), löscht weder auf dem Gerät noch auf dem Computer etwas; das Gerät behält, was es hatte. Eine nicht gesendete
    Änderung auf dem Gerät übersteht auch das Laden der nächsten Version;
  - Ausschnitte gibt die Forschung erst nach dem ersten Senden des Stammbaums aus der App zurück, das Ausschnitte
    trug;
  - Markierungen **Kein Fehler** gehen nicht in der Datei des Stammbaums: das Gerät bekommt sie von der Forschung
    getrennt, wie der Computer.
- **Grenzen:** nur mit einer Forschung, die diese Einträge speichert, und mit einer App, der die Forschung sie
  zurückgibt. Sonst hat das Gerät nur die Listen, Ansichten und Ausschnitte, die es selbst erstellt hat.
- **App neuer als 3.41.0 (Forschung neuer als 1.46.0):** dasselbe gilt für Listen von Häusern und Materialien
  ([A11.13](A11-lists-of-people.md#A11.13)).
- **Gilt seit:** App 3.37.0, Forschung 1.42.0

<!-- zdroj: app:0a1c0a22, c34a8e7a, 4017e647, e4562735 src/ged-lists.ts mergeAppItems (_UPD, _DEL, chybějící nic nesmaže, bez značky hlavičky dnešní keep*), src/research-link.ts carryOverMedia (_STROM_CROPS Y), APP_RECORDS_FEATURE · src/quality-dismiss.ts quality.house · e2e/app-records-real-bridge.spec.ts (zařízení 390×844: Whole photo, Crop, More → Lists of people, Table → pohled, Kontrola stromu bez nálezu, změna ze zařízení na počítač, starší tree.ged nic nesmaže) · strings.ts personPage.wholePhoto, labels.photoRecrop · research:9e415881 src/core/apprecords.ts, src/core/stromapp.ts appReadsAppRecords, 1d553cdc (_STROM_CROPS Y až po prvním odeslání) · CHANGELOG.cs.md 3.37.0 · dirigent:spec/168 K1.1, O1, O2 · prace/1207-app-168-u4 -->
