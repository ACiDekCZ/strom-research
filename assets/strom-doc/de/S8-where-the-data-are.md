<a id="S8"></a>
# S8 Wo die Daten liegen

Die App hält Stammbäume im Speicher des Browsers auf diesem Gerät. Die Forschung und das Strom-Archiv halten ihren
Stammbaum in einem Ordner auf dem Datenträger dieses Computers, mit Quellen, Material und Verlauf. Ab der Forschung
1.35.0 hält die Forschung auch die Porträts, Paarfotos und Anhänge des Stammbaums aus der App. Das Kapitel
beschreibt die Strom-App 3.30.0 und die Forschung 1.35.0; Änderungen aus einer neueren Version tragen deren Nummer.
Wie die App Bilder im Speicher hält, beschreibt [S8.7](#S8.7). Wie die Brücke zwischen beiden den Stammbaum
überträgt, beschreiben [S1](S1-connecting-app-and-research.md) und [S2](S2-edits-from-the-app.md).

| Was | Wo es liegt | Dauerhafte Kopie | Bedienung |
|---|---|---|---|
| Stammbaum in der App, Sicherungen in der App | Speicher des Browsers | Datei JSON (**In Datei speichern**, **Exportieren**) | App: **Wo die Daten liegen** |
| Originale, die auf die Forschung warten | Speicher des Browsers, höchstens 2 GB | keine, bis die Forschung sie annimmt ([A3.4.1](A3-evidence-in-the-app.md#A3.4.1)) | App: **Einstellungen → Daten und Datenschutz** |
| Stammbaum der Forschung, Quellen, Material, Verlauf | Ordner der Forschung (standardmäßig `Strom` in Dokumente) | Paket `strom pack` | Terminal |
| Scans aus Archiven, Originale, Dateien des Stammbaums aus der App | gemeinsamer Ordner der Forschung (`shared`) | Paket `strom pack` | Terminal |
| Porträts, Paarfotos, Anhänge | im Stammbaum in der App; ab der Forschung 1.35.0 auch in der Forschung | Datei JSON mit Bildern oder die Forschung 1.35.0 | App und Terminal |

<!-- zdroj: dirigent:spec/108-kde-se-co-uklada · app:src/storage.ts strom-db, strom-originals · strings.ts fileCopy.title „Kde jsou data“, fileCopy.intro, backupsNote · research:src/core/paths.ts:148 (Dokumenty/Strom), src/core/config.ts:276 shared · research:c9a4b614 CHANGELOG.cs.md 1.35.0 -->

<a id="S8.1"></a>
## S8.1 Was nur im Browser liegt

Der Stammbaum in der App liegt nur im Speicher dieses Browsers, bis er in eine Datei gespeichert wird. Der Browser
kann den Speicher löschen; die Sicherungen in der App liegen im selben Speicher und verschwinden mit ihm.

- Das Fenster **Wo die Daten liegen** sagt, ob der Browser den Speicher dauerhaft hält, wann der Stammbaum zuletzt in
  eine Datei gespeichert wurde und wie sich der Speicher halten lässt (Installation als App, dauerhafter Speicher in
  Firefox, Dock oder Home-Bildschirm in Safari).
- **In Datei speichern** speichert den ganzen Stammbaum mit allen Angaben und Bildern in eine Datei JSON, die sich in
  Strom wieder öffnen lässt. Ein verschlüsselter Stammbaum lässt sich verschlüsselt speichern. Es ist eine Ausgabe
  für sich selbst: alle Angaben, auch der Lebenden, ohne Wahl des Schutzes
  ([S11.5](S11-protecting-living-people.md#S11.5)).
- Ein privates Browserfenster löscht die Stammbäume beim Schließen.
- **Grenzen:**
  - jeder Browser und jedes Gerät hat einen eigenen Speicher: ein in Chrome geöffneter Stammbaum ist weder in Edge
    noch auf dem Telefon;
  - Originale, die auf die Forschung warten, sind nicht im Stammbaum, in den Sicherungen oder im Export
    ([A3.4.1](A3-evidence-in-the-app.md#A3.4.1));
  - bei einem Stammbaum ohne Forschung sind Porträts, Paarfotos und Anhänge nur im Stammbaum im Browser und in seinen
    Dateien: „Die Dateien liegen nur in diesem Browser. Sicherung: Alles exportieren.“
- **Bedienung:** App: die Anzeige **Nur im Browser** in der Leiste, **Wo sind meine Daten?**; **Einstellungen → An
  das Speichern in eine Datei erinnern**.
- **Gilt seit:** App 3.0.0

<!-- zdroj: app:src/storage.ts strom-db · src/ui/file-copy-ui.ts · strings.ts fileCopy.title, intro, statePersistent, stateNotPersistent, statePrivate, backupsNote, save, quickHint, saveEncryptedBtn, details, settingLabel · materials.whereApp · S1.8 · 3.33.0: app:src/ui/encryption-ui.ts:1357 (exportQuick: záloha bez bloku ochrany) · dirigent:spec/151 K3.1 -->

<a id="S8.1.1"></a>
### S8.1.1 Der gespeicherte Stammbaum fehlt oder ist beschädigt

Wenn ein Stammbaum aus der Liste im Browser fehlt oder sich nicht lesen lässt, sagt es die App und öffnet stattdessen
keinen leeren Stammbaum. Was gespeichert ist, überschreibt nichts von selbst.

| Fenster | Was geschehen ist |
|---|---|
| **Der gespeicherte Stammbaum fehlt** | der Stammbaum steht in der Liste, aber seine Daten sind nicht im Browser |
| **Der gespeicherte Stammbaum ist beschädigt** | die Daten sind im Browser, lassen sich aber nicht als Stammbaum lesen; sie bleiben, wie sie sind |

- **Was das Fenster anbietet:** hat der Browser eine Sicherung, **Sicherungen anzeigen**. Ohne Sicherung sagt es: „In
  diesem Browser gibt es keine Sicherung des Stammbaums. Der Stammbaum lässt sich aus einer exportierten Datei erneut
  importieren.“
- **Das Wiederherstellen einer Sicherung** fragt zuerst nach. Die Sicherung ersetzt den fehlenden oder beschädigten
  Stammbaum, entfernt, was davon übrig ist, und das lässt sich nicht rückgängig machen. Misslingt das Schreiben,
  bleibt gespeichert, was da war.
- **Grenzen:**
  - ein Versuch zu speichern endet mit „Nichts wurde gespeichert: Der gespeicherte Stammbaum fehlt oder ist
    beschädigt, und nichts überschreibt ihn.“;
  - von einem solchen Stammbaum entsteht keine Sicherung, und nichts wird in ihn zusammengeführt;
  - ein neuer Stammbaum, in den noch nichts geschrieben wurde, gilt nicht als fehlend.
- **Die Kopie einer Datei** ([A9.9.5](A9-using-the-app.md#A9.9.5)): fehlt die Kopie des Stammbaums aus einer
  geöffneten Datei oder ist sie beschädigt, bleibt der Stammbaum aus der Datei angezeigt. Das Fenster bietet **Neu aus
  der Datei beginnen…** (bei einer beschädigten Kopie fragt es zuerst nach) und **Sicherungen anzeigen** an.
- **Bedienung:** das Fenster von selbst nach dem Öffnen des Stammbaums; **Sicherungen anzeigen**.
- **Gilt seit:** App 3.44.0
- **Retten, was übrig ist:** bei einem großen Stammbaum, den der Browser in Teilen speichert, lässt sich oft wenigstens ein
  Teil lesen. Das Fenster sagt dann „Noch lesbar: … von … Personen“ und bietet **Rest als neuen Stammbaum speichern** an. Der
  neue Stammbaum heißt „<Name> – gerettet“ und öffnet sich; der beschädigte bleibt, wie er ist, auch wenn das Speichern
  misslingt. An der Stelle eines verlorenen Elternteils oder Partners steht darin „?“. Ging die Grundlage des Stammbaums
  verloren, bleiben nur Personen und Verbindungen ohne Quellenangaben. Ein verschlüsselter Stammbaum verlangt zuerst das
  Passwort.

<!-- zdroj: app:195686617, 4a270a045 src/tree-salvage.ts · strings.ts saveRemains, remainsName -->
<!-- zdroj: app:0840ac65f (uložený strom chybí nebo je poškozený; okno, zálohy, obnovení bez kroku zpět, kopie souboru) -->

<a id="S8.2"></a>
## S8.2 Was in der Forschung und im Strom-Archiv liegt

Die Forschung und das Strom-Archiv halten den Stammbaum in einem eigenen Ordner auf dem Datenträger. Darin haben sie
den Stammbaum mit Verlauf, Quellen, Material und Aufgaben; Scans aus Archiven, Originale und Dateien des Stammbaums
aus der App liegen im gemeinsamen Ordner, jede Datei einmal.

- Der Stammbaum in der App und der Stammbaum in der Forschung sind zwei Kopien. Was die App sendet, schreibt die
  Forschung nach [S2](S2-edits-from-the-app.md).
- Dateien der Forschung, die nicht im Stammbaum sind, zeigt die App im Fenster **Materialien** als **nur im Archiv**
  ([A3.5](A3-evidence-in-the-app.md#A3.5)).
- **Grenzen:**
  - ein verschlüsselter Stammbaum in der App bedeutet keine verschlüsselte Forschung: „Der Stammbaum ist
    verschlüsselt, die Forschung auf der Festplatte nicht.“;
  - Material der Forschung ist nur in der App am Computer zu sehen.
- **Bedienung:** Terminal: `strom pack` (ein Paket als Sicherung oder zur Weitergabe), `strom unpack`, `strom trees
  remove` ([S8.6](#S8.6)); App: ⓘ **Wo die Dateien liegen** im Fenster **Materialien**.
- **Gilt seit:** Forschung 1.0.0; Dateien des Stammbaums aus der App in der Forschung 1.35.0
- **Ab Forschung 1.42.0:** ein Mac, dessen Dokumente iCloud hält (**Ordner „Schreibtisch“ & „Dokumente“**):
  - `strom setup` schlägt statt der Dokumente den Ordner `~/Strom` außerhalb von iCloud vor und sagt warum: eine
    Forschung in iCloud wartet auf jede in die Cloud ausgelagerte Datei, auch Minuten. Eine Forschung, die schon in
    iCloud liegt, lässt Enter, wo sie ist; ein anderer Ordner verschiebt sie;
  - `strom doctor` sagt, dass die Forschung in iCloud liegt, mit der Zahl der Dateien nur in der Cloud, und rät zum
    Verschieben auf die Platte des Computers (`strom setup`). Strom selbst lädt nichts herunter;
  - git, das nur liest, wird nach 2 Minuten mit dem Fehler gestoppt, dass sich der Ordner der Forschung langsam liest
    (iCloud, eine andere Cloud, ein Netzlaufwerk) und nichts geändert wurde; git, das schreibt, wird nie
    unterbrochen. Im Terminal eines Menschen nach 5 Sekunden die Zeile „es wird auf git gewartet…“.

  Gilt nur für die Dokumente im Benutzerordner, die iCloud wirklich hält; ein anderer Ordner Dokumente in iCloud Drive
  zählt nicht. Ein ausdrücklich angegebener Ordner (`STROM_DOCUMENTS`) ändert sich nicht.

<!-- zdroj 1.42.0: research:cb6b0593, 1b3685e0 src/core/git.ts:42 GIT_READ_TIMEOUT_MS 2 min (jen čtecí příkazy), src/core/gitwait.ts:10 GIT_WAIT_NOTE_MS 5000 (jen terminál člověka) · assets/lang/cs.json ui.setup.home.icloud, ui.setup.home.icloud.was, ui.doc.place.cloud, ui.doc.place.cloud.fix.icloud, ui.git.waiting, ui.error.git.slow, ui.error.git.slow.hint · dirigent:K067 -->
<!-- zdroj: research:src/core/paths.ts, src/core/config.ts (home, shared), src/core/media.ts sharedMediaPath (media/<sha[0:2]>/<sha[2:4]>/<sha><ext>) · app:strings.ts materials.whereTitle, whereArchiveResearch, whereEncryptedResearch, desktopOnlyResearch -->

<a id="S8.3"></a>
## S8.3 Fotos und Anhänge des Stammbaums in der Forschung

Die Forschung 1.35.0 und das Strom-Archiv 1.35.0 halten die Porträts, Paarfotos und Anhänge des Stammbaums aus der
Strom-App. Das Schreiben des Stammbaums übergibt sie alle; die Forschung speichert jede Datei einmal, nach ihrem
Inhalt, mit ihren Stellen im Stammbaum ([R11.5.1](R11-material-from-the-user.md#R11.5.1)).

- Das Original eines Porträts geht in die Forschung als Original eines Anhangs mit der Markierung **Porträt**, das
  Original eines Paarfotos als Material beider Partner. Ein Original erzeugt eine Aufgabe Unterlagen; im
  Strom-Archiv wartet es zurückgestellt.
  - **Ab Forschung 1.36.0:** die Aufgabe Unterlagen entsteht nur, wenn die Einstellung **An die Forschung gesendete
    Dateien geht der Agent selbst durch** eingeschaltet ist; sonst wartet das Original unsortiert unter Materialien
    ([R11.6](R11-material-from-the-user.md#R11.6)).
- Das Laden des Stammbaums aus der Forschung gibt die Dateien nach ihrem Fingerabdruck zurück: die App bekommt
  Porträts, Paarfotos und Anhänge an ihre Stellen. Eine in der App entfernte Datei blendet die Forschung aus, sie
  löscht sie nicht ([A3.5.6](A3-evidence-in-the-app.md#A3.5.6)).
- **Grenzen:**
  - die Forschung hält nicht, wo im ganzen Foto der Ausschnitt eines Porträts liegt. Der Stammbaum in der App behält
    ihn beim Laden einer neuen Version; ein zum ersten Mal aus der Forschung geladener Stammbaum hat das Porträt und
    das ganze Foto, aber **Ausschnitt bearbeiten** geht nur innerhalb des Quadrats des Porträts
    ([A12.3](A12-portrait-and-couple-photo.md#A12.3));
  - die Forschung bis 1.34 hält die Dateien des Stammbaums nicht: Porträts, Paarfotos und Anhänge sind nur in der App,
    und das Laden aus der Forschung lässt sie im Stammbaum ([A12.8](A12-portrait-and-couple-photo.md#A12.8));
  - nur mit der Brücke der Forschung; Originale vom Gerät ab App 3.44.0 mit Forschung 1.49.0
    ([S5.12](S5-phone.md#S5.12)).
- **Bedienung:** App: Schreiben des Stammbaums (**Senden**, [S2](S2-edits-from-the-app.md)); **Forschung für diesen
  Stammbaum → Originaldateien senden**.
- **Gilt seit:** App 3.30.0, Forschung 1.35.0
- **Ab App 3.32.0 (Forschung 1.37.0):** Bilder, die die Forschung schon hat (ein Porträt, ein Paarfoto, ein Anhang,
  ein Ausschnitt einer Quelle, den die Forschung selbst wieder ausschneiden kann), gehen als Verweis, über ihren
  Fingerabdruck, statt der ganzen Daten in die Forschung; das Senden eines Stammbaums mit Fotos ist so um ein
  Vielfaches kleiner. Eine Sendung, die eine Datei nennt, die die Forschung nicht findet, lehnt die Forschung ganz ab,
  bevor sie etwas speichert, und die App sendet sie erneut mit den Daten. Mit einer älteren Forschung geht alles wie
  bisher mit den Daten.

<!-- zdroj: dirigent:spec/108-kde-se-co-uklada (U8, K2.3, K2.6, K2.7) · app:3419afff POST /sync?media=app, 7263f1f6 GET /tree.ged?images=ref&media=app, 402b7d9b, e3e415f6 (X-Strom-Person, originál se štítkem Portrét), 59ff465e · src/research-link.ts carryOverMedia (photoSource ponechaný, base K2.3) · research:0834987b (X-Strom-Family), 3925b84a (_PRIM Y), 815bc90d, 91ab6230, 771d8af0 · research:src/core/treemedia.ts (hlavička) · research:c9a4b614 CHANGELOG.cs.md 1.35.0 · 3.32.0: app:debf50cc src/research-media-ref.ts (sync.mediaRef, media/known, sync.media-ref-unknown → znovu s daty) · CHANGELOG.cs.md 3.32.0 (Menší odesílání do výzkumu) · research:cf8352e2 (1.37.0) CHANGELOG.cs.md 1.37.0 (Odeslání z aplikace lehčí a rychlejší) -->

<a id="S8.4"></a>
## S8.4 Die Anzeige Nur im Browser

Die Anzeige **Nur im Browser** leuchtet, wenn der Stammbaum Änderungen hat, die keine Datei hält. Bei einem
Stammbaum mit Forschung am Computer leuchtet sie nicht, wenn die Forschung alle seine Änderungen hält.

- Änderungen, die an die Forschung gesendet wurden, oder frische, innerhalb von 10 Minuten gesendete, zählen als
  gehalten. Eine länger nicht gesendete Änderung (die Brücke läuft nicht, die Forschung hat sie abgelehnt, es wird
  von Hand gesendet) lässt die Anzeige leuchten.
- Porträts, Paarfotos und Anhänge hält die Forschung bis 1.34 nicht: solange keine Datei sie hat, leuchtet die
  Anzeige auch bei einem Stammbaum, dessen Änderungen die Forschung hält.
- Bei der Forschung 1.35.0 zählen Fotos und Anhänge als gehalten nach dem ersten Schreiben des Stammbaums, das sie
  übergeben hat. Ein danach hinzugefügtes Bild wartet wie jede nicht gesendete Änderung.
- **Grenzen:** ein Export ohne Fotos zählt nicht als Kopie der Fotos. Ein Stammbaum der Forschung, der seit der
  Aktualisierung der App nicht geöffnet wurde, zählt wie bisher, bis er geöffnet wird.
- **Bedienung:** App: die Anzeige in der Leiste öffnet **Wo die Daten liegen**; **In Datei speichern**.
- **Gilt seit:** App 3.0.0; 3.30.0: Fotos und Anhänge in der Anzeige
- **Ab App 3.31.0:** hält die Forschung den Stammbaum bis auf die Porträts, Paarfotos und Anhänge, sagt die Anzeige
  **Fotos nur im Browser**, der Text beim Überfahren „Die Forschung hält den Stammbaum, nicht seine Porträts,
  Paarfotos und Anhänge. Diese gibt es nur im Browser, noch nicht in einer Datei — der Browser kann sie löschen“.
  Dasselbe sagen die Zeile in **Mehr** („Mehr – Fotos nicht gespeichert“), der Hinweis („Den Stammbaum regelmäßig
  in eine Datei speichern.“) und der Dialog **Wo die Daten liegen** („Die Forschung hält den Stammbaum, aber seitdem
  hinzugefügte Porträts, Paarfotos und Anhänge gibt es nur im Browser.“). Das gilt nur, wenn alle Stammbäume, die
  die Anzeige zählt, so sind. Bleibt auch eine Änderung länger als 10 Minuten ungesendet, sagt die Anzeige wieder
  **Nur im Browser**.
- **Ab App 3.38.0:**
  - der Hinweis „Änderungen an „{Name}“ gibt es nur in diesem Browser, der sie löschen kann. Den Stammbaum
    regelmäßig in eine Datei speichern.“ erscheint in einem Fenster der App nur einmal. Er verschwindet mit der
    nächsten Änderung oder beim Schließen; danach sagt es nur die Anzeige. Ein geschlossener Hinweis kommt erst bei
    einer Bearbeitung einen Tag später wieder. Er erscheint nicht bei einem Stammbaum unter 10 Personen, mit
    dauerhaftem Speicher des Browsers, im Ansichtsmodus und mit ausgeschaltetem **An das Speichern in eine Datei
    erinnern**;
  - das kurze **In Datei gespeichert** nach dem Erlöschen der Anzeige erscheint nur, wenn eine Datei die Änderungen
    hält, nicht wenn der Browser den Speicher dauerhaft gemacht hat.

<!-- zdroj 3.38.0: app:4735179f src/ui/file-copy-ui.ts (FILE_COPY_NOTICE_KEY v sessionStorage, upozornění zmizí při další změně), src/file-copy.ts shouldShowNotice (persistent, viewMode, enabled, FILE_COPY_NOTICE_MIN_PERSONS 10, FILE_COPY_NOTICE_PAUSE_MS 24 h) · c0ee42a7 src/ui/file-copy-ui.ts flashSavedToFile (unsavedTreeCount 0) · strings.ts fileCopy.notice, savedShort, settingLabel · dirigent:prace/1210-app-ux-opravy C1, Z17 -->
<!-- zdroj: app:e434e730, a678b253 src/browser-media.ts browserMediaFingerprint, browserMediaSafe, archiveHoldsAppMedia · src/ui/research-sync-ui.ts researchHoldsTree, RESEARCH_HOLD_MS=10 min, researchArchiveHoldsMedia · src/tree-manager.ts noteFileCopy (export bez fotek), learnMediaFingerprints · src/ui/file-copy-ui.ts unsavedOutsideResearch · strings.ts fileCopy.indicatorShort, indicatorTitle · dirigent:spec/108-kde-se-co-uklada K1b.1, K2.6 · 3.31.0: app 110f4109 src/ui/research-sync-ui.ts researchHoldsTree → photos, src/file-copy.ts unsavedKind (všechny stromy photos), strings.ts fileCopy.photosShort, photosTitle, photosMoreHint, noticePhotos, copyPhotosSince, copyPhotosNever · SPEC.md 1120-app-108-diry -->

<a id="S8.5"></a>
## S8.5 Die Fotos aus der Forschung konnten nicht geladen werden

Wird der Stammbaum aus einer Forschung geladen, die die Dateien des Stammbaums hält, deren Fotos sich aber nach dem
Fingerabdruck nicht laden lassen, lädt die App den Stammbaum ohne sie und entfernt nichts, was die Forschung hat.

- Bis die Fotos kommen, fügen Schreibvorgänge des Stammbaums nur hinzu: eine Datei, die der Stammbaum in der App
  gerade nicht hat, entfernt die Forschung nicht.
- Die App versucht es selbst nach 5 und nach 30 Sekunden erneut. Geht es nicht, meldet sie „Die Fotos aus der
  Forschung konnten nicht geladen werden.“ mit **Erneut versuchen**.
- **Grenzen:** **Erneut versuchen** lädt die Version aus der Forschung wie jedes Laden: hat sich der Stammbaum
  inzwischen geändert, fragt es.
- **Bedienung:** App: die Meldung → **Erneut versuchen**.
- **Gilt seit:** App 3.30.0, Forschung 1.35.0
- **Ab App 3.31.0:** beim Öffnen mit **Live verfolgen** kommen die Fotos nach dem Stammbaum
  ([S1.4.1](S1-connecting-app-and-research.md#S1.4.1)). Fotos, die nicht kamen, meldet dort „Einige Fotos wurden
  nicht geladen (N).“ mit **Erneut versuchen**; nach 5 s und 30 s wird es
  nicht von selbst wiederholt. Bis sie kommen, fügen
  Schreibvorgänge des Stammbaums weiterhin nur hinzu.

<!-- zdroj: app:src/ui/research-ui.ts startLiveFollow onDone (failed → noteResearchMediaMissed, bez researchMediaMissed a MEDIA_RETRY_MS), src/ui/image-load-chip.ts showFailed · spec 116 · app:6bbc2f82 src/ui/research-ui.ts noteResearchMediaMissed (zápisy jen přidávají), 61ef1bdd MEDIA_RETRY_MS=[5000, 30000], researchMediaMissed, tellResearchMediaMissed, researchRetryMedia · strings.ts sync.mediaMissed, sync.retry -->

<a id="S8.6"></a>
## S8.6 Paket und Entfernen eines Stammbaums: Scans und Familienfotos

`strom pack` und `strom trees remove` unterscheiden **Scans aus Archiven** und **Familienfotos und Originale**. Scans
lassen sich aus dem Archiv wieder laden, Familienfotos und Originale nicht.

- Ein Scan ist ein Bild aus einem Archiv (ein Buch oder ein heruntergeladenes Bild). Eine Datei, die beides ist,
  zählt als Familienfoto.
- `strom pack` nennt beides getrennt. Von den Scans packt es die mit Einträgen und die, die niemand wieder lädt (oder
  alle); Familienfotos und Originale immer alle, auch mit den verkleinerten Kopien der Dateien des Stammbaums. Das
  Paket trägt auch die Stapel aus der App.
- Die Stapel aus der App gehen ins Paket auch mit Namen, Personen und Notiz; `strom unpack` holt sie samt den Dateien
  des Stapels zurück ([R11.4](R11-material-from-the-user.md#R11.4)).
- Gilt im Ordner ein anderer Stammbaum als der entpackte, sagt es `strom unpack`
  ([S1.7](S1-connecting-app-and-research.md#S1.7)).
- `strom trees remove` bietet zuerst eine Sicherung als Paket mit allen Scans aus Archiven, Familienfotos und
  Originalen an (zurück holt sie `strom unpack`), fragt dann getrennt nach den Scans und getrennt nach den
  Familienfotos und Originalen, die kein anderer Stammbaum verwendet; bei den Familienfotos ist die Standardantwort
  nein. Das Entfernen bestätigt der eingetippte Name des Stammbaums. Die Dateien gehen als ein Ordner „<Name> –
  Dateien“ in den Papierkorb.
- Eine einzelne Aufgabe statt der ganzen Forschung übergibt `strom task hand` ([R2.5](R2-lines-and-queue.md#R2.5)).
- **Grenzen:**
  - ein Paket über 4 GB oder über 65 535 Dateien lehnt die Forschung ab, bevor sie etwas schreibt: die Forschung
    überträgt dann der kopierte ganze Ordner (auf ein USB-Laufwerk, in einen Cloud-Ordner). `strom trees remove` sagt
    es bei der Sicherung und macht ohne sie weiter;
  - einen Stammbaum entfernt nur ein Mensch am Computer, nicht der Agent.
- **Bedienung:** Terminal: `strom pack [--all-images]`, `strom unpack "<Datei>"`, `strom trees remove`.
- **Gilt seit:** Forschung 1.35.0
- **Ab Forschung 1.49.0:** ein Paket lässt sich auch auf einem Computer entpacken, auf dem die Forschung schon einmal war,
  während inzwischen anderswo an ihr gearbeitet wurde. Vor der Frage sagt `strom unpack`, dass zuletzt ein anderer Computer
  das Paket versiegelt hat, wann hier an der Forschung gearbeitet wurde und wie viele Einträge anderswo dazukamen. Übernommen
  wird sie in der Form, in der sie kam; es entscheidet nur ein Mensch am Computer
  ([R14.1](R14-seal-and-integrity.md#R14.1)).

<!-- zdroj 1.49.0: research:36e684c9 · cs.json ui.unpack.elsewhere, ui.unpack.ask -->
<!-- zdroj: research:31def74a src/commands/pack.ts (ui.pack.images, ui.pack.family, ui.pack.batches, pack.too-large), src/core/pack.ts (bez ZIP64), src/core/zip.ts ZIP_MAX_FILES=0xffff · src/commands/trees.ts:271-287 (záloha výchozí ano, skeny ano jen se zálohou, rodinné ne, název), ui.remove.images.folder · research:771d8af0 (zmenšené kopie v balíku) · assets/lang/cs.json ui.pack.*, ui.remove.*, ui.error.pack.too-large · ui.pack.batches, ui.unpack.batches (v1.35.0) · trees remove: strom pack --all-images · e6bbfb40 ui.pack.which, ui.remove.backup (1.36.0 jen texty) -->

<a id="S8.7"></a>
## S8.7 Bilder außerhalb des Speichers des Stammbaums

Ein geöffneter Stammbaum hält im Speicher der Seite statt der Bilder nur Verweise. Ein Bild wird erst aus dem Speicher
des Browsers geladen, wenn es zu sehen ist. Ein großer Stammbaum mit vielen Fotos passt so in den Speicher, den der
Browser einer Seite gibt.

- Der Speicher der Seite hat eine Obergrenze, die alle Fenster der App teilen. Mancher Browser nennt sie; sonst rechnet
  die App mit 2 GB, auf einem Touch-Gerät mit 1 GB. Jenseits der Obergrenze hört die Seite auf zu funktionieren.
- Bei einer Messung an einem erfundenen Stammbaum mit 20 000 Personen und 4 000 Bildern belegte der geöffnete
  Stammbaum etwa 55 MB Speicher der Seite, ungefähr so viel wie derselbe Stammbaum ohne Bilder (vor App 3.32.0 etwa
  518 MB). Die Größe, die hineinpasst, bestimmen heute vor allem die Personen und ihre Angaben.
- Rückgängig und Wiederholen, das Speichern des Stammbaums und die Sicherungen kopieren keine Bilder. Ein Export in
  eine Datei (JSON, App mit den Daten, GEDCOM) schreibt die Bilder zu wenigen auf einmal.
- **Der Speicher reicht womöglich nicht:**
  - nähert sich der geöffnete Stammbaum der Obergrenze, sagt die App es im Hauptfenster mit einem bleibenden Hinweis
    und einem Rat: weitere Fenster der App schließen und nicht benötigte Bilder entfernen; bei jedem Stammbaum einmal,
    bis der Browser geschlossen wird;
  - vor einer Ausgabe mit Bildern, die die Obergrenze überschreiten könnte (Datei des Stammbaums, Datei aller
    Stammbäume, Buch, Poster mit Porträts), und vor dem Einlesen einer großen Datei fragt die App: **Fortfahren** oder
    abbrechen; wo es geht, bietet sie **Bilder nicht in die Datei aufnehmen** an;
  - die Schätzung geht von der Größe des Stammbaums, der Bilder und der Zahl offener Fenster aus, nicht von einer
    Messung des Browsers; sie ist eine Warnung, kein Verbot.
- **Zwischen Kopien geteilte Bilder:** jedes Bild liegt im Speicher des Browsers einmal, nach seinem Inhalt, und alle
  Stammbäume, Sicherungen und Kopien, die es haben, teilen es. **Kopie des ganzen Stammbaums**
  ([A14.3](A14-trees-and-structure.md#A14.3)) ergibt eine vollständige eigenständige Kopie des Stammbaums mit Bildern,
  die keinen zweiten Platz belegen. Das Löschen einer
  Kopie oder Sicherung löscht kein Bild, das ein anderer Stammbaum verwendet. Ein Bild, das kein Stammbaum, keine
  Sicherung und kein offenes Fenster mehr verwendet, wird beim Aufräumen nach einer Woche gelöscht.
  Auch die gespeicherten Stände für Ergänzungen von Verwandten teilen die Bilder
  ([S6.5](S6-tree-from-another-program.md#S6.5)).
- Dasselbe Bild in zwei Stammbäumen ist beim Zusammenführen dasselbe Bild, kein Unterschied
  ([A8](A8-merging-trees.md)).
- **Grenzen:**
  - Buch, Familienseiten, Poster, ein Änderungspaket und eine Datei mit Passwort halten die Bilder ganz im Speicher,
    darum fragen sie früher als ein Export Bild für Bild;
  - die Grenze betrifft den Speicher der Seite, nicht den Platz auf dem Datenträger: den Platz im Speicher des Browsers
    überwachen die Sicherungen und das Fenster **Wo die Daten liegen** ([S8.1](#S8.1)); aus der Forschung geladene
    Quellenbilder weichen bei Platzmangel von selbst ([A3.8](A3-evidence-in-the-app.md#A3.8)).
- **Bedienung:** der Hinweis „Der Stammbaum „…“ nähert sich dem Speicher, den dieser Browser der App gibt…“; die
  Frage **Der Speicher reicht womöglich nicht**; **Struktur ändern…** → **Kopie des ganzen Stammbaums**. Stammbäume
  verwalten zeigt bei der Größe eines solchen Stammbaums „· Bilder geteilt“ ([A14.1](A14-trees-and-structure.md#A14.1)).
- **Gilt seit:** App 3.32.0; Bilder einmal nach Inhalt ab App 3.1.0

<!-- zdroj: dirigent:spec/135-obrazky-mimo-pamet-stromu (K1.1–K1.4, P2, P3) · app:c5931983 (strom v paměti drží odkazy), 6b425e41 (úklid poolu dvoufázově po 7 dnech, kořen memory), e6ce052c (proudové výstupy JSON/uložená aplikace), fcc7c21b (GED po obrázcích), e6a0a8c2 (upozornění), 6e55a1dc (sloučení nad odkazy, rovnost obrázků podle obsahu) · src/memory-limit.ts (DEFAULT_LIMIT 2048 MB, TOUCH_LIMIT 1024 MB, odhad z JSON stromu bez obrázků + 25 MB za další okno, OUTPUT_IMAGE_FACTOR / WHOLE_OUTPUT_IMAGE_FACTOR) · src/ui/memory-limit-ui.ts checkMemoryNotice (jednou za relaci a strom, toast hold), outputNearLimit, canLeaveOut · src/media-pool.ts POOL_UNUSED_GRACE_MS (7 dní) · app:2ba2408a (pool obrázků, v3.1.0) · strings.ts memoryLimit.title, notice, output, outputAll, book, poster, leaveOut, import, continue, treeManager.duplicate · dirigent:prace/1122-app-135/karta.md (měření D9a: 20k × 4000 obr. 518 → 55 MB, bez obrázků 53 MB) · dirigent:test/vysledek-1123-scenare-app.md (Duplikovat: samostatná kopie se sdílenými obrázky, smazání kopie nesmaže obrázky jiných) · CHANGELOG.cs.md 3.32.0 (Velké stromy s fotkami) · app:e9f50b62 (Duplikovat nahrazeno Kopií celého stromu ve Změnit strukturu) · 7b967fd8 treeManager.imagesShared -->
