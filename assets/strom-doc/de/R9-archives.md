<a id="R9"></a>
# R9 Archive: was der Agent darf und was der Mensch tut

Was mit einer Aufgabe geschieht, die Bilder oder Seiten eines bestimmten Archivs braucht: wonach strom das Archiv
beurteilt, was der Agent selbst darf (Downloader, Webabruf, Browser), wann die Aufgabe auf den Menschen wartet und wie
sie in die Warteschlange zurückkehrt. Es gilt gleich für eine automatische Sitzung (`strom run`, eine aus der
Strom-App gestartete Sitzung, der nächtliche Lauf) und für einen Chat mit dem Agenten; die Unterschiede stehen in
[R9.7](#R9.7). Beschreibt die Forschung 1.27.0 und die Strom-App 3.23.0. Bei den Regeln wird unterschieden, was
**der Code prüft** (der Befehl `strom` oder der Hook des Agenten lehnt es ab) und was nur eine **Regel der
Methodik** ist (eine Anweisung an den Agenten, die der Code nicht kontrolliert).

Der Ablauf in Kürze:

1. **Archiv:** strom kennt die Bedingungen der Archive aus der mit der Forschung gelieferten Liste und aus weiteren
   Quellen. Es entscheidet die strengste von ihnen ([R9.1](#R9.1)).
2. **Weg:** in ein Archiv mit Einschränkung geht strom auf dem Weg, den der Mensch gewählt hat. Wo niemand entschieden
   hat, geht es auf dem Standardweg: langsam, über den Browser des Agenten oder nur von Hand ([R9.2](#R9.2)).
3. **Der Agent selbst:** der Downloader des Archivs (Bilder, [R8.2](R8-reading-scans.md#R8.2)), der Webabruf von
   Seiten ([R9.3](#R9.3)) und der Browser des Agenten in Chrome ([R9.4](#R9.4), [R9.5](#R9.5)) folgen denselben
   Regeln.
4. **Warten:** wohin der Agent nicht darf, dort speichert der Mensch die Bilder. Die Aufgabe wartet auf die Bilder
   und kehrt von selbst zurück, sobald alle in der Forschung sind ([R9.6](#R9.6)). Was nur gerade nicht geht, versucht
   strom ab Forschung 1.49.0 von selbst erneut ([R6.7.5](R6-awaiting-action.md#R6.7.5)).
5. **Entscheidung:** die Tabelle und der Ablauf einer Aufgabe stehen in [R9.8](#R9.8), die Schritte des Menschen in
   [R9.9](#R9.9) und Beispiele in [R9.10](#R9.10).
6. **Volkszählungen:** eine wahlweise Quelle, die nur der Mensch einschaltet; ab Forschung 1.36.0 ([R9.12](#R9.12)).

> **Hinweis: wo genau der Browser des Agenten gilt.** Den Browser des Agenten überwacht strom bei **Claude Code** mit
> der Erweiterung **Claude in Chrome**, im eingebauten Browser der App Claude
> ([R12.2](R12-where-the-agent-works.md#R12.2)) und im Browser von Codex im Terminal nach den Adressen in seinem Code,
> wenn der Mensch den Hook von strom bestätigt hat ([R12.5](R12-where-the-agent-works.md#R12.5)). Claude in Chrome und
> der Browser von Codex im Terminal mit bestätigtem Hook von strom und dem Skill seines Browser-Plugins sind der Weg
> von strom in ein Archiv, das nur der Browser eines Menschen betreten darf ([R9.5](#R9.5)); in einem selbstständigen
> Lauf von Codex nur mit persönlichen Erweiterungen des Agenten (`agent.addons on`). Den Browser der App ChatGPT
> (Codex) überwacht strom mit demselben Hook, wenn die App im Ordner der Forschung auf diesem Computer arbeitet; die
> Bilder eines Archivs werden darin von Hand gespeichert ([R12.5.1](R12-where-the-agent-works.md#R12.5.1)). Den
> Browser eines anderen Agenten (Antigravity und andere) und die Computersteuerung keines Agenten kann strom
> überwachen: der Agent geht damit nicht von sich aus in ein Archiv, das nur der Browser eines Menschen betreten darf,
> und die Bilder speichert der Mensch. Eingebaute Browser und Computersteuerung der Desktop-Apps der Agenten empfiehlt
> strom nicht; der Agent nutzt sie nur auf ausdrückliche Bitte eines Menschen ([R9.4.2](#R9.4.2)). Wo mit dem Agenten
> gesprochen wird und was strom wo überwacht, fasst [R12](R12-where-the-agent-works.md) zusammen.

<!-- zdroj: research:CHANGELOG.cs.md 1.27.0, 1.29.0, 1.30.0 · src/core/browserhelp.ts GUARDED_BROWSER_AGENTS, ON_REQUEST, codexInChatgptApp (v1.30.0, 33ac2e38) · src/core/chromehook.ts:1-25 · src/core/codexhook.ts · app:CHANGELOG.cs.md 3.23.0 -->

<a id="R9.1"></a>
## R9.1 Arten von Archiven

Jede Website, aus der die Forschung Einträge nimmt, hat eine **Stufe** der Bedingungen und kann weitere Grenzen haben.
Die Stufe sagt, was strom automatisch tun darf; die ausführliche Tabelle der Stufen steht in
[R8.2](R8-reading-scans.md#R8.2).

| Angabe in der Liste der Archive | Was sie bedeutet |
|---|---|
| Stufe **erlaubt** | Katalog, Seiten und Bilder automatisch, im Tempo des Dienstes |
| Stufe **eingeschränkt** | Katalog und Seiten; Bilder auf dem Weg, den der Mensch gewählt hat, sonst auf dem Standardweg ([R9.2](#R9.2)) |
| Stufe **unbekannt** | wie eingeschränkt |
| Stufe **nur von Hand** | Bilder nur von Hand; eine Erlaubnis öffnet das nicht |
| Stufe **verboten** | kein automatischer Zugriff |
| **nur über den Browser eines Menschen** | kein Webabruf, weder Katalog noch Bilder über einen Downloader; höchstens der Browser des Agenten, auf dem Standardweg oder mit der Erlaubnis „über den Browser“ ([R9.4](#R9.4)) |
| **Tempo** | der kürzeste Abstand und höchstens so viele Anfragen pro Stunde; strom geht nie schneller |
| **verbotene Pfade** | Teile der Website, wohin nichts Automatisches darf, auch nicht der Browser des Agenten |
| **Bildserver** | eine andere Website, von der der Bildbetrachter des Archivs seine Bilder nimmt |
| **Bedingungen, Zitat, Datum der Prüfung** | woher die Stufe stammt (Seite der Bedingungen oder robots.txt) und wann sie geprüft wurde |

- **Prüft der Code:** die Stufe des Archivs ist die strengste aus: dem Lesen der Bedingungen durch den Downloader,
  dem Eintrag des Archivs in der Forschung, der mit der Forschung gelieferten Liste der Archive
  (`assets/archives.json`), der strengsten Stufe, die strom beim Server je gesehen hat, und der Datei robots.txt. Ein
  Server, dessen robots.txt die ganze Website allen Robotern schließt (`Disallow: /`), gilt als Website nur über den
  Browser eines Menschen, mit mindestens der Stufe eingeschränkt: der Browser des Agenten darf dorthin nur mit der
  Erlaubnis „über den Browser“, eine Seite nach der anderen und im Tempo eines Menschen ([R9.4](#R9.4)). Ausnahme:
  die Bedingungen der Website erlauben die automatische Nutzung ausdrücklich, und ihre robots.txt nennt keine
  KI-Agenten. Ein Server, der den Client von strom abgelehnt hat, gilt als verboten.
- **Nur von Hand** (die Bilder speichert immer der Mensch, eine Erlaubnis öffnet das nicht) bleibt, was die Liste
  der Archive so führt:
  - ein Pfad zu den Einträgen, den robots.txt allen Robotern schließt (ein verbotener Pfad in der Liste);
  - die Stufe **nur von Hand**: Bedingungen, die nichts anderes erlauben, oder ein namentliches Verbot für KI-Agenten
    dort, wo die Liste es als nur von Hand führt (z. B. eBadatelna SOA Praha, [R9.10.3](#R9.10.3)). Ein namentliches
    Verbot für KI in robots.txt bedeutet für sich allein nicht nur von Hand: ein Archiv damit kann auch nur über den
    Browser eines Menschen gehen;
  - ein Bildbetrachter, der seine Bilder von einem Bildserver nimmt, der ganz allen Robotern geschlossen ist. Ein
    solches Archiv hat in der Liste die Stufe **nur von Hand** (z. B. die Lesesäle des ZA Opava und des SOA
    Litoměřice, [R9.10.2](#R9.10.2)).
- **Grenzen:**
  - ein Archiv nur über den Browser mit der Stufe **nur von Hand** oder mit der Erlaubnis **nur von Hand** erlaubt
    nichts, weder den Browser des Agenten noch den Katalog;
  - der verbotene Pfad `/` (der ganze Bildserver) schließt auch den Browser des Agenten: Bilder nur von Hand;
  - die Websites eines Archivs (z. B. das digitale Archiv und der Lesesaal eines Landesarchivs) haben jede ihren
    eigenen Eintrag; in Was wartet erscheinen sie aber unter einem Namen des Archivs ([R9.6](#R9.6)).
- **Ab Forschung 1.37.0:** ein in der Forschung unter einem Archiv erfasstes Buch, dessen Adresse auf einem Portal aus
  der Liste der Archive liegt (z. B. Porta fontium, Acta Publica), macht das Portal nicht mehr so streng wie dieses
  Archiv: das Portal richtet sich nach seinen Bedingungen und den übrigen Quellen. Ein eigenes Portal des Archivs
  unter einer anderen Adresse, bei dem die Liste die Bedingungen auf der Website des Archivs angibt (z. B. eBadatelna
  SOA Praha), hält das Archiv weiter. Eine Stufe, die strom von früher hält, bleibt, bis der Mensch in Was wartet
  entscheidet. Wo der Archiveintrag eine Website über ein Buch hält, nennen `strom doctor`, die Frage in Was wartet
  und `strom allow archive` das Archiv, das Buch und die Website: „dem Archiveintrag der Forschung R… (…) über sein
  Buch … auf … (strom recordset show …)“.
- **Warum:** die Methodik will die Bedingungen jedes Archivs einhalten. Wohin robots.txt nur einen Browser lässt,
  geht höchstens ein Browser, mit Erlaubnis des Menschen und in seinem Tempo; was die Liste der Archive der Hand des
  Menschen überlässt, speichert der Mensch.
- **Bedienung:** Terminal: `strom net web --check <Adresse>` (was strom mit einer Adresse tun würde), Menü der Archive,
  `strom allow archive` (nur der Mensch). App: Wartet auf Bearbeitung.
- **Forschung neuer als 1.47.0:** eine strengere Stufe, die nur von einem unter einem anderen Archiv eingetragenen Buch
  stammt, gilt nur, solange das Buch so eingetragen ist. Ein Archiv mit unbekannten Bedingungen, das strom strenger hält,
  kann ein Mensch zur üblichen Behandlung zurückführen: in der App ([R9.2.1](#R9.2.1)), bei den wartenden Einträgen der
  Forschung oder mit `strom allow archive <Website> --level restricted`. Die Wahl des Menschen geht bei dieser einen
  Website dem Buch vor, nicht aber einem Verbot, einer Ablehnung, der robots.txt und bekannten Bedingungen des Archivs.
- **Gilt seit:** Forschung 1.14.0. Weitere Archive Tschechiens, Deutschlands und Polens und der Bildserver seit
  1.27.0. Ein Portal aus der Liste nach seinen eigenen Bedingungen, nicht nach dem Buch eines anderen Archivs, seit
  1.37.0.

<!-- zdroj: 1.37.0: research:91631d2e, 66a521fa src/core/terms.ts listStates, treeLevel (kniha jen tam, kde seznam podmínky webu neuvádí; vlastní portál archivu s podmínkami na webu archivu drží), src/core/floor.ts FloorHold tree recordset, holdText, floorWhat · cs.json ui.archive.floor.hold.treeSet · CHANGELOG.cs.md 1.37.0 -->
<!-- zdroj: research:src/core/terms.ts:566-680 archiveLevel (robots "Disallow: /" → browserOnly, restricted; robotsYield: openByTerms + robotsNamesAi false), :789-803 allows (browserOnly + manual → nothing) · assets/archives.json (level, browserOnly, pace, disallow, imagesFrom, quote, quoteFrom, checked; metrikai.lt, lagis, gov, online-ofb restricted + browserOnly; ebadatelna.soapraha.cz manual) · src/core/knownterms.ts imagesFrom · test/unit/known-terms.test.ts (imagesFrom closed whole ⇒ manual) · src/core/browserhelp.ts browserHelps (disallow "/") · CHANGELOG.cs.md 1.26.0, 1.27.0 (c3ee4422) -->

<!-- zdroj: research:d29f959c, e2f16673, 8ccee614 src/core/terms.ts (kniha pod jiným archivem jen dokud platí; volba člověka před knihou pro jeden web) -->

<a id="R9.1.1"></a>
### R9.1.1 Eine Website, die die Forschung nicht kennt

- Eine Website, die nicht in der Liste der Archive steht und keinen Downloader hat, beurteilt strom nach dem Eintrag
  des Archivs in der Forschung, der strengsten gesehenen Stufe und der robots.txt, wie strom sie gelesen hat. Ohne
  weitere Angabe hat sie die Stufe **unbekannt**, also wie eingeschränkt.
- Die Seiten einer solchen Website darf der Agent abrufen, in den Grenzen von [R9.3](#R9.3). Bilder nicht: Bilder
  eines Archivs, das nicht erlaubt ist, gehen nie über einen Webabruf.
- **Bedienung:** Terminal: `strom net web --check <Adresse>`.
- **Forschung neuer als 1.47.0:** hält strom eine solche Website strenger, kann ein Mensch sie zur üblichen Behandlung
  zurückführen ([R9.1](#R9.1)).
- **Gilt seit:** Forschung 1.14.0

<!-- zdroj: research:src/core/terms.ts:566-680 archiveLevel (unknown → restricted) · src/core/webgate.ts webGate (images of a non-allowed archive) -->

<a id="R9.2"></a>
## R9.2 Die Erlaubnis des Menschen

Über den Weg zu den Bildern eines Archivs mit der Stufe eingeschränkt oder unbekannt entscheidet der Mensch. Die
Erlaubnis hat drei Arten, und nur der Mensch gibt sie. Nach einem Archiv, über das niemand entschieden hat, fragt
strom nicht im Voraus und geht auf dem Standardweg.

| Art (Terminal) | Text der Wahl | Was der Agent darf |
|---|---|---|
| `--way slow` | Langsam, im Tempo eines Menschen | Bilder über den Downloader, höchstens eines in 10 s und 120 pro Stunde |
| `--way browser` | Über den Browser auf diesem Computer | den Downloader mit dem Weg über den Browser oder den Browser des Agenten, Bild für Bild ([R9.5](#R9.5)) |
| `--way manual` | Nur von Hand – die Bilder werden in einen vorbereiteten Ordner gespeichert | nichts; die Bilder speichert der Mensch ([R9.6](#R9.6)) |

- **Der Standardweg** eines Archivs ohne Entscheidung ist der erste, den Archiv und Downloader erlauben: **langsam**,
  dann **über den Browser** des Agenten, wenn er bereit ist, sonst **von Hand**. Er gilt auch für einen Downloader,
  den der Mensch noch nicht bestätigt hat. Er ist keine Erlaubnis und wird nicht unter die Entscheidungen geschrieben.
  Beim ersten Herunterladen nennt strom den Weg in einem Satz, auch wo er sich ändern lässt.
- **Von Hand ohne Frage** bleibt ein Archiv, das vorab seine Zustimmung verlangt, KI-Werkzeuge namentlich ablehnt, zu
  dem ein bezahltes Konto mit unbekannten Bedingungen führt oder das für Programme ganz geschlossen ist.
- **Schwierigkeiten:** wenn robots.txt oder eine Kontrolle, ob ein Mensch am Computer sitzt, den langsamen Weg
  aufhält, macht strom von selbst über den Browser des Agenten weiter; hat diese Sitzung ihn nicht, in der nächsten
  Sitzung der Aufgabe. Kann nur der Mensch helfen, wartet eine Frage für das ganze Archiv
  ([R6.3.1](R6-awaiting-action.md#R6.3.1)).
- **Ablehnung:** einem Archiv, das strom den Zugriff verweigert hat, sendet strom nichts mehr und versucht keinen
  anderen Weg. Es bleibt, die Bilder von Hand zu speichern oder das Archiv so zu lassen; die Sperre hebt nur der
  Mensch auf.
- **Die Einstellung `archive.way`** gilt für alle Archive ohne Entscheidung: `auto` (der Standardweg, üblich), `ask`
  (immer zuerst fragen), `manual` (nur von Hand). Einen strengeren Wert darf jeder setzen, einen milderen nur der
  Mensch.
- Eine frühere Entscheidung des Menschen gilt weiter und hat Vorrang vor dem Standardweg.
- **Prüft der Code:**
  - die Erlaubnis gibt nur der Mensch: in seinem Terminal, in der App auf dem Computer mit der Forschung
    ([R9.2.1](#R9.2.1)) oder in einem Systemfenster, das erscheint, wenn der Agent
    oder die App den Befehl startet. Der Agent sieht das Fenster nicht und kann nicht darauf klicken. In einer
    automatischen Sitzung ohne Fenster schlägt der Befehl fehl, und der Agent erfasst eine Aufgabe für den Menschen;
  - die Erlaubnis gilt für das Archiv in allen Forschungen auf dem Computer und ist in den Einstellungen des Benutzers
    gespeichert. Sie wird mit der Wahl **Die Entscheidung vergessen** (`--revoke`) widerrufen: danach gilt die Wahl
    für Archive ohne Entscheidung (`archive.way`);
  - ein Archiv nur über den Browser bekommt nie **langsam** (Bilder nie über einen Downloader). Ein Archiv nur über
    den Browser, zu dem kein Downloader führt, bekommt nur **über den Browser**, **nur von Hand** oder den Widerruf;
  - die Stufen **nur von Hand** und **verboten** öffnet keine Erlaubnis: `strom allow archive … --way browser` (auch
    `slow`) wird abgelehnt, und die App bietet den Link **Erlaubnis…** nicht an;
  - das Tempo eines Menschen (10 s, 120 pro Stunde) lässt sich in der Einstellung `archive.pace` oder mit `strom
    allow host --pace --per-hour` ändern. Das Tempo aus der Liste der Archive ist die untere Grenze: strom geht immer
    langsamer von beiden.
- **Ab Forschung 1.39.0:** der Browser des Agenten hat ein eigenes Tempo eines Menschen (5 s, höchstens 20 hintereinander,
  120 pro Stunde), die Einstellung `browser.pace` ([R9.5.3](#R9.5.3)); `archive.pace` gilt für den Downloader.
- **Grenzen:** nach der Entscheidung kehren die Aufgaben, die auf dieses Archiv warten, in allen Forschungen auf dem
  Computer in die Warteschlange zurück. Bei der Wahl **Nur von Hand** warten die Aufgaben weiter auf von Hand
  gespeicherte Bilder. Eine Aufgabe, deren Bilder schon im Ordner liegen, kehrt nicht zurück: die Bilder werden
  übernommen ([R9.6](#R9.6)). Eine Aufgabe **Seite prüfen** wird nie geweckt
  ([R6.2.2](R6-awaiting-action.md#R6.2.2)).
- **Warum:** ein Archiv lockern darf nur der Mensch; der Agent darf ein Archiv nur verschärfen.
- **Bedienung:** Terminal: `strom allow archive <Website|Downloader> --way slow|browser|manual`, `--revoke`, Menü der
  Archive; `strom config set archive.way auto|ask|manual`, Einstellungen › Archive › **Archive ohne Entscheidung**.
  App: das Fenster **Archive** ([R9.2.1](#R9.2.1)) und der Link **Erlaubnis…** im Hinweis bei einem Eintrag, der auf
  Bilder eines Archivs nur über den Browser wartet, und in der Zeile **Browser** ([R9.4.3](#R9.4.3)). Der Link öffnet die
  Frage in der Forschung im Terminal, auch wenn zum
  Archiv kein Downloader führt.
- **Gilt seit:** Forschung 1.14.0. Erlaubnis für ein Archiv nur über den Browser ohne Downloader und **Erlaubnis…**
  dafür seit 1.27.0. Der Standardweg und `archive.way` in einer Forschung neuer als 1.46.0; bis Forschung 1.46.0 fragt
  strom nach jedem solchen Archiv zuerst und lädt ohne Erlaubnis keine Bilder herunter.

<!-- zdroj (novější než 1.46.0): research:c48ac36d src/core/terms.ts autoWay, ownHand (setting, own hand, ask, slow, browser ready), src/core/archivetrouble.ts, browsernext.ts, src/core/config.ts archive.way · cs.json ui.archive.default.*, ui.archives.all.*, ui.archive.trouble.* · CHANGELOG.cs.md · dirigent:spec/205 -->
<!-- zdroj: research:src/commands/archives.ts:575-738 allow archive (requireHuman :687, browserOnly + slow refused, bareArchive) · src/cli/context.ts:253 requireHuman · src/core/archivewait.ts:188 wakeForArchive (manual + images kept, saved in inbox) · src/core/terms.ts:1018 humanPace · src/core/net.ts:45 HUMAN_PACE · assets/lang/cs.json ui.archive.way.* · commit 74dcd58b -->

<a id="R9.2.1"></a>
### R9.2.1 Archive in den Einstellungen der App

Das Fenster **Archive** zeigt, auf welchem Weg die Bilder jedes Archivs kommen und warum, und der Weg lässt sich darin
ändern. Oben stehen die Archive, die die geöffnete Forschung nutzt, darunter die übrigen. Die Wahl gilt sofort und für
alle Forschungen auf dem Computer.

| Wahl in der App | Was sie bedeutet |
|---|---|
| **Wie Strom es wählt (Standard)** | der Standardweg ([R9.2](#R9.2)); eine frühere Entscheidung wird vergessen |
| **Direkt** | nur bei einem Archiv, das automatisches Herunterladen erlaubt |
| **Langsam, im menschlichen Tempo** | wie `--way slow` |
| **Über den Browser** | wie `--way browser` |
| **Nur von Hand** | wie `--way manual` |

- **Das Detail des Archivs** sagt, was jetzt gilt und wer es entschieden hat, und warum: die Worte des Archivs mit Quelle
  und Tag der Prüfung. Es bietet nur Wege an, die das Archiv erlaubt. Ein Archiv, dessen Bilder nur von Hand kommen, hat
  keine Wahl, und das Fenster beschreibt, wie die Bilder gespeichert werden.
- **Archive ohne Entscheidung:** **Auf dem Standardweg (üblich)**, **Erst fragen**, **Nur von Hand**; das ist die
  Einstellung `archive.way`.
- **Grenzen:**
  - auf Telefon, Tablet und einem weiteren Computer lassen sich der Weg und die gemeinsame Wahl nur verschärfen; milder
    geht es nur am Computer mit der Forschung;
  - nach einer Änderung kehren die Aufgaben, die auf das Archiv gewartet haben, in die Warteschlange zurück, wenn ihnen
    der neue Weg hilft;
  - läuft die Forschung nicht, zeigt das Fenster den letzten bekannten Stand, und ändern lässt sich nichts;
  - der Stand **Über den Browser auf eigene Verantwortung** bedeutet, dass ein Mensch in der Forschung unterschrieben
    hat, dass bei diesem Archiv der Browser des Agenten arbeitet, obwohl das Archiv es nicht will, und dass er die
    Verantwortung selbst trägt. Eine Unterschrift in einer Forschung neuer als 1.47.0 gilt für das Suchen, das Öffnen
    von Seiten und die Bilder, eine frühere nur für die Bilder. **Widerrufen** im Detail des Archivs hebt das sofort
    auf; Aufgaben, die durch die Unterschrift vom Menschen zum Agenten kamen und nicht fertig sind, kehren unter
    derselben Nummer zum Menschen zurück.
- **Bedienung:** App: **Forschung für diesen Stammbaum → Archive → Archive…**; auf dem Telefon der Bildschirm **Forschung
  → Archive**.
- **App neuer als 3.42.0 mit Forschung neuer als 1.47.0:**
  - bei einem strenger gehaltenen Archiv sagt das Detail, wer es so hält (Strom, ein Mensch, der Agent oder der
    Archiveintrag der Forschung), seit wann und warum;
  - wo es geht ([R9.1](#R9.1)), bietet es **Zur üblichen Behandlung zurückkehren** an; entschieden wird im Fenster der
    Forschung am Computer, ein anderes Gerät weist nur darauf hin. Bei einer von einem Menschen gesetzten Stufe wird es
    nicht angeboten;
  - ein Archiv, dessen Downloader nicht fertig ist, hat „Noch kein Herunterladen“ und keine Wahl des Weges.
- **Der Filter nach Stand** (App neuer als 3.42.0) im Fenster **Archive**: **Alle**, **Agent allein**, **Über den
  Browser**, **Unterschrieben**, **Von Hand**, **Wartet auf Entscheidung**, **Nicht erlaubt**, mit Anzahlen; nur
  Stände, die vorkommen. Er gilt zusammen mit der Suche.
- **Gilt seit:** App neuer als 3.41.0, Forschung neuer als 1.46.0

<!-- zdroj: research:aa7b5630 src/core/signed.ts coversWork, src/core/signedwait.ts · app:2e7b08de strings archives · dirigent:spec/211 -->

<!-- zdroj: app:a57692d4 src/strings.ts live.settings archives.* (optDefault…optManual, common*, deviceMilder, effectNow, effectTasks, down, signedSub, revokeNote), src/research-archives.ts archivesOnDevice, archiveRoutesShown, src/research-archives-write.ts · research:926ad606 src/core/live.ts archives/route, archives/common, archives/revoke (403 archives.raise z device), src/core/signed.ts · dirigent:spec/206 K1–K4 -->

<!-- zdroj: app:ffb16b4e, 38e78260, f061ca53 src/strings.ts archives (nowStrom, holdBook, back, routeUnfinished, unfinished) · research:d29f959c, 8ccee614 -->

<a id="R9.3"></a>
## R9.3 Webabruf durch den Agenten

Seiten einer Website (Katalog, Suchergebnisse, Beschreibung eines Buches) ruft der Agent mit seinem Werkzeug für das
Web ab. strom prüft ihn mit einem Hook vor jedem Abruf und zählt die Anfragen an jede Website.

- **Prüft der Code (Hook des Agenten und `strom net web --check`):**
  - ein verbotenes Archiv oder eine Website, die den Client von strom abgelehnt hat: nur die Seite der Bedingungen,
    höchstens 3-mal am Tag, und robots.txt;
  - ein Archiv nur über den Browser eines Menschen: kein Webabruf. Der Agent bekommt einen Rat: die Erlaubnis „über
    den Browser“ oder das Warten auf Bilder (`strom task wait T… --images B…:<Nummern>`);
  - ein Archiv nur von Hand, die Erlaubnis nur von Hand und ein verbotener Pfad aus der Liste der Archive: nur von
    Hand, auch nicht der Browser des Agenten;
  - ein Pfad, den robots.txt verbietet: abgelehnt;
  - Bilder eines Archivs, das nicht erlaubt ist: nie über einen Webabruf.
- **Grenzen:**
  - nach 12 Anfragen an eine Website in einer Sitzung geht an die ganze Website höchstens eine Anfrage alle 6 s, und
    strom rät zu einem Downloader;
  - nach 30 Anfragen an eine Website in einer Sitzung (Einstellung `web.perHost`): in einer automatischen Sitzung
    abgelehnt, im Chat fragt strom den Menschen einmal pro Sitzung und Website;
  - auf einen freien Platz wartet strom höchstens 30 s; abgelehnt wird auch, wenn strom die Website in Ruhe lässt,
    ihr Limit erschöpft ist oder die stündliche Obergrenze erreicht ist.
- **Ab Forschung 1.37.0 (erschöpftes Limit):**
  - nach `web.perHost` Seiten erfährt der Agent, wann die Website wieder Seiten gibt: in dieser Sitzung keine mehr,
    oder ab einer bestimmten Zeit (das Limit dieses Computers, die Seiten aller Sitzungen über die Dauer einer
    Sitzung). Die Aufgabe bleibt offen, nie erledigt oder aufgegeben wegen des Limits; bis dahin andere Arbeit, sonst
    Ende der Sitzung. Eine Seite der Website wird nicht früher erneut versucht, und auf das Limit wird nicht gewartet;
    nach der dritten Ablehnung derselben Website in einer Sitzung erfährt der Agent, dass er die Sitzung beenden soll;
  - `strom run` lässt eine Aufgabe, deren Arbeit auf eine solche Website führt (Speichern eines Bildes durch den
    Browser des Agenten oder ein Buch nur auf dieser Website ohne Downloader), vorerst aus und nimmt eine andere:
    „· T… vorerst ausgelassen: die Seiten von … für diesen Computer sind bis … aufgebraucht“. Eine Sitzung auf einer
    solchen Website beginnt, sobald mindestens ein Drittel des Limits frei ist (10 der standardmäßigen 30);
  - wenn es keine andere Aufgabe gibt: ein Lauf mit `--loop` oder `--until` wartet (ohne Agenten, nichts wird
    gesendet; „⏸ Warten bis … — die übrigen Aufgaben brauchen Seiten von …“), ein anderer Lauf endet und sagt, wann
    („bis … nichts zu tun – …“). Für die Strom-App ist das ein beendeter Lauf, kein Fehler;
  - eine Aufgabe, die auf ein Bild wartet, das der Browser des Agenten nie gespeichert hat (Seite abgelehnt), kehrt
    mit dem Ende der Sitzung in die Warteschlange zurück; nie wird von ihr gesagt, der Browser habe sie zurückgehalten.
- **Nur Methodik:** bei einer abgelehnten Website zuerst ein anderer Weg. Die Suche wird mit dem Ergebnis unklar
  erfasst (`strom search add … --result inconclusive`). Erst wenn die Quelle weiter nötig ist, wartet die
  Aufgabe darauf, dass der Mensch die Website prüft (`strom task wait --check`,
  [R6.2.2](R6-awaiting-action.md#R6.2.2)).
- **Warum:** Webabrufe und der Browser des Agenten werden zusammen gezählt und gebremst, damit kein Weg schneller geht
  als ein anderer.
- **Bedienung:** Terminal (Agent): `strom net web --check <Adresse>`; `strom run`.
- **Gilt seit:** Forschung 1.14.0; erschöpftes Limit seit 1.37.0

<!-- zdroj: 1.37.0: research:ce89202a src/core/web.ts ManyWhen, whenText, WEB_REFUSED_LOOP 3, manyText · src/core/webfull.ts (runWebFree perHost/3, WebFull) · src/core/machine.ts siteFreeAt · src/commands/session.ts:1311-1390 webOut, gateHolds (--loop, --until), stopCode web · cs.json ui.run.skip.web, ui.run.web.wait, ui.run.stop.web · CHANGELOG.cs.md 1.37.0 „Vyčerpaný limit webu“ -->
<!-- zdroj: research:src/core/webgate.ts webGate (TERMS_PER_DAY, browserOnly advice, otherWay) · src/core/web.ts WEB_SOFT 12, WEB_SOFT_GAP_MS, WEB_PER_HOST 30, WEB_WAIT_MAX_MS · src/core/config.ts web.perHost · assets/method/locate.md -->

<a id="R9.4"></a>
## R9.4 Der Browser des Agenten

Der Browser des Agenten ist Chrome mit der Erweiterung **Claude in Chrome**, gesteuert von **Claude Code**. Vor jedem
Öffnen einer Seite entscheidet strom genauso wie beim Webabruf ([R9.3](#R9.3)), nur auf dem Weg des Browsers eines
Menschen. Genauso überwacht es den eingebauten Browser der App Claude
([R12.2](R12-where-the-agent-works.md#R12.2)).

- **Prüft der Code (Hook vor dem Öffnen einer Seite):**
  - ein Archiv nur über den Browser eines Menschen und Bilder eines Archivs mit Einschränkung öffnen sich nur mit der
    Erlaubnis **über den Browser** oder auf dem Standardweg eines Archivs ohne Entscheidung ([R9.2](#R9.2)), eine
    Seite nach der anderen, im Tempo eines Menschen ([R9.5.3](#R9.5.3)). Verbotene Pfade aus der Liste der Archive
    bleiben geschlossen;
  - ein verbotenes Archiv, eine Website, die den Client von strom abgelehnt hat, ein in robots.txt verbotener Pfad,
    Bilder nur von Hand und die Brücke zur Strom-App: abgelehnt;
  - jedes Öffnen einer Seite wird festgehalten, gezählt und zusammen mit den Abrufen derselben Website gebremst
    (dieselben Grenzen wie [R9.3](#R9.3));
  - die Werkzeuge auf einer Seite (Klicken, Lesen der Seite, Skript) werden nach der Website geprüft, die zuletzt im
    Tab geöffnet wurde. Eine Website, die strom gerade in Ruhe lässt, wird abgelehnt; anderes wird nicht gezählt;
  - eine Datei hochladen, ein Bild hochladen, Tastenkürzel, GIF-Aufnahme und ein Stapel von Aktionen sind dem Agenten
    verboten.
- **Grenzen:** der Hook sieht weder einen Klick noch eine in die Seite geschriebene Adresse, noch Anfragen, die die
  Seite selbst stellt. Daher die Regel: von Seite zu Seite eines Archivs nur durch Öffnen der Adresse, nie durch
  Durchklicken einer Reihe von Seiten.
- **Nur Methodik:** eine Prüfung, ob ein Mensch am Computer ist (Altcha, CAPTCHA, Bot-Prüfung), durchläuft oder
  umgeht der Agent nie.
- **Warum:** einen Hook vor dem Öffnen einer Seite kann strom nur bei Claude Code starten und ab Forschung 1.29.0 bei
  Codex im Terminal, wenn der Mensch den Hook bestätigt hat ([R12.5](R12-where-the-agent-works.md#R12.5)); bei den
  anderen Agenten gibt es keinen solchen Hook (geprüft am 4. 11. 2026).
- **Bedienung:** Terminal: `strom doctor` (Zeile **Browser (Claude in Chrome)**), `strom agents use claude`.
- **Gilt seit:** Forschung 1.27.0
- **Ab Forschung 1.39.0:** die Seite eines Bildes, das strom dem Browser des Agenten zu speichern gab (`strom media
  save`), zählt nur in der Stunde des Archivs, nicht in den Grenzen einer Sitzung für die Website ([R9.5.3](#R9.5.3)).

<!-- zdroj: research:src/core/chromehook.ts:1-25 (navigate, page tools, what the hook cannot see) · src/core/webgate.ts browserGate · src/core/browser.ts CHROME_DENY · src/core/browserhelp.ts GUARDED_BROWSER_AGENTS · assets/lang/cs.json ui.doc.browser · CHANGELOG.cs.md 1.27.0 -->

<a id="R9.4.1"></a>
### R9.4.1 Wann eine Sitzung Chrome bekommt

- Die Einstellung `agent.browser` gilt für die Sitzungen von Claude Code, die strom startet:
  - **archives** (Standard): Chrome nur in einer Forschung, deren Downloader über den Browser lädt, oder mit einem
    Archiv nur über den Browser mit der Erlaubnis **über den Browser**, für deren Websites;
  - **always**: Chrome in jeder Sitzung, für die Websites der Archive der Forschung; bei anderen Websites fragt der
    Chat. Einschalten darf es nur der Mensch.
- Eine automatische Sitzung schaltet Chrome nach der Aufgabe ein: nicht für Erzählungen und Anfragen; ja für ein Buch
  aus einem Downloader über den Browser, für ein Archiv nur über den Browser mit Erlaubnis und für eine Website, die
  die Forschung nicht kennt. Ein Chat bekommt Chrome nach der Einstellung oben.
- In einer automatischen Sitzung kann der Agent weder auf einen anderen Browser umschalten noch den Menschen fragen.
- **Bedienung:** Terminal: `strom config set agent.browser archives|always`.
- **Gilt seit:** Forschung 1.14.0. Archiv nur über den Browser mit Erlaubnis seit 1.27.0.

<!-- zdroj: research:src/core/connector.ts agentBrowser, sessionBrowser · src/commands/start.ts:244 chrome · src/runners/claude.ts RUN_DISALLOWED (AskUserQuestion, switch_browser) · src/core/config.ts agent.browser -->

<a id="R9.4.2"></a>
### R9.4.2 Eingebaute Browser und Computersteuerung: nicht empfohlen

- In der Forschung wird an den Desktop-Apps der Agenten nichts abgeschaltet. Den eingebauten Browser der App Claude
  (auch ihre Vorschau) überwacht strom wie Claude in Chrome ([R12.2](R12-where-the-agent-works.md#R12.2)). Den Browser
  der App ChatGPT (Codex) überwacht strom im Ordner der Forschung auf diesem Computer mit bestätigten Hooks von strom;
  ein Gespräch in der Cloud von ChatGPT oder in einem anderen Ordner nicht
  ([R12.5.1](R12-where-the-agent-works.md#R12.5.1)). Die Computersteuerung der App Claude und der App ChatGPT
  überwacht strom nicht ([R12.10](R12-where-the-agent-works.md#R12.10)). Keinen davon empfiehlt strom.
- Den Browser von Codex im Terminal (das Werkzeug `js`) überwacht strom nach den Adressen in seinem Code, sobald der
  Mensch den Hook von strom bestätigt ([R12.5](R12-where-the-agent-works.md#R12.5)). Mit bestätigtem Hook gehört er
  nicht zu den nicht empfohlenen: er ist der Weg von strom wie Claude in Chrome ([R9.5](#R9.5)). Ohne bestätigten Hook
  und in einem selbstständigen Lauf ohne persönliche Erweiterungen des Agenten (`agent.addons off`, Standard)
  überwacht strom ihn nicht, und die Bilder speichert der Mensch. Ab Forschung 1.39.0 ist er der Weg von strom nur,
  wenn sein Browser-Plugin (`chrome@…`, gegebenenfalls `browser@…`) in Codex eingeschaltet ist und im Terminal seinen
  Skill hat (die Anleitung für den Agenten, wie er den Browser startet). Ohne Skill (heute ein von der App ChatGPT
  installiertes Plugin) oder mit ausgeschaltetem Plugin hat Codex keinen Browser: strom rechnet mit ihm wie mit einem
  Agenten ohne überwachten Browser, und die Bilder speichert der Mensch ([R12.5](R12-where-the-agent-works.md#R12.5)).
- **Nur Methodik:** der Agent nutzt sie nicht von sich aus: in ein Archiv, das nur der Browser eines Menschen betreten
  darf, geht er damit nicht, und die Bilder speichert der Mensch ([R9.6](#R9.6)). Bittet ein Mensch ausdrücklich
  darum, ist es die Wahl des Menschen: der Agent sagt in einem Satz, ob strom diesen Weg überwacht, und was die
  Bedingungen des Archivs sagen. Die Bedingungen umgeht er nie, und die Prüfung, ob ein Mensch am Computer ist,
  durchläuft er nie.
- Der Agent arbeitet nie in einer Kopie der Forschung, die die Desktop-App des Agenten in einem eigenen Worktree
  öffnet.
- **Warum:** über den Browser der App ChatGPT speichert strom die Bilder eines Archivs nicht, und vor den nicht
  überwachten hat es keinen Hook, also prüft es die Seiten nicht, die sie öffnen. Der Downloader des Archivs, der
  Webabruf von Seiten und der Browser des Agenten in Chrome halten sich immer an die Regeln der Archive
  ([R9.3](#R9.3), [R9.4](#R9.4)).
- **Bedienung:** Terminal: `strom doctor`, Zeile **Browser der Desktop-Apps**.
- **Gilt seit:** Forschung 1.27.0; 1.29.0: eingebauter Browser der App Claude und Browser von Codex überwacht; 1.49.0:
  Browser der App ChatGPT im Ordner der Forschung überwacht; 1.39.0: selbstständiger Lauf von Codex ohne persönliche
  Erweiterungen ohne Browser, die Anweisungen von strom für alle Forschungen nennen den Browser von Codex im Terminal
  mit bestätigtem Hook als Weg von strom, und zwar nur mit dem Skill des Browser-Plugins von Codex

<!-- zdroj: research:src/core/browserhelp.ts ON_REQUEST, browserKept · src/core/browser.ts CODEX_BROWSER_SERVERS, Claude_Browser matcher · src/brief/brief.ts · src/commands/guide.ts · src/commands/setup.ts:527 desktop · assets/lang/cs.json ui.doc.desktop.unwatched · CHANGELOG.cs.md 1.27.0, 1.29.0 · research:v1.30.0 (33ac2e38) src/core/browserhelp.ts codexInChatgptApp, browserKept; assets/lang/de.json ui.doc.desktop.codex; CHANGELOG.de.md 1.30.0 · dirigent:test/vysledek-062-u4-codex.md · 1.29.0 (53dba68d; dev 6968ab72): agent řekne, zda strom cestu hlídá -->

<a id="R9.4.3"></a>
### R9.4.3 Zustand des Browsers in strom doctor und in der App

Die Zeile **Browser (Claude in Chrome)** in `strom doctor` bei Archiven nur über den Browser, mit denen die Forschung
arbeitet:

| Zustand | Was die Zeile sagt |
|---|---|
| ein Agent, über dessen Browser strom keine Bilder speichert (ein anderer als Claude Code; Codex ohne bestätigten Hook von strom, ohne den Skill seines Browser-Plugins oder in der App ChatGPT) | nur über den Browser eines Menschen; mit Claude Code und der Erweiterung würde der Agent die Bilder selbst speichern, mit diesem Agenten werden sie von Hand gespeichert (Rat `strom agents use claude`) |
| die Erweiterung fehlt | nur über den Browser eines Menschen; mit der Erweiterung Claude in Chrome würde der Agent die Bilder selbst speichern, bis dahin von Hand (mit einem Link zur Erweiterung) |
| die Erlaubnis fehlt | mit der Erlaubnis „über den Browser“ für das Archiv speichert der Agent die Bilder selbst |
| alles bereit | der Agent speichert die Bilder selbst über den Browser |

- Codex im Terminal mit bestätigtem Hook von strom und dem Skill seines Browser-Plugins bekommt die Zeilen **die
  Erlaubnis fehlt** und **alles bereit** wie Claude Code mit der Erweiterung. Die Zeile gilt für ein Gespräch; ein
  selbstständiger Lauf ohne persönliche Erweiterungen des Agenten (`agent.addons off`, Standard) schaltet den Browser
  von Codex ab, und die Bilder eines solchen Archivs speichert dann der Mensch
  ([R12.5](R12-where-the-agent-works.md#R12.5)). Ab Forschung 1.39.0 sagt es die Zeile **alles bereit** bei Codex mit
  ausgeschalteten persönlichen Erweiterungen in einem Zusatz: im Gespräch mit Codex im Terminal ja; selbstständiges
  Arbeiten (`strom run`) ohne die eigenen Erweiterungen des Agenten (`agent.addons`) nein – die Bilder werden dann von
  Hand gespeichert.
- Ab Forschung 1.39.0 hat Codex im Terminal mit bestätigtem Hook von strom (nicht bei gewählter App ChatGPT) auch die
  Zeile **Browser von Codex (Terminal)**, wenn er keinen Browser hat: eine Warnung, wenn das Chrome-Plugin von Codex
  im Terminal keinen Skill hat (Behebung `strom doc R12.5`), und keine Warnung, wenn in Codex kein Browser-Plugin
  eingeschaltet ist. In beiden Fällen werden die Bilder eines Archivs nur über den Browser eines Menschen von Hand
  gespeichert.
- Denselben Rat geben einmal der Auftrag des Agenten und Was wartet ([R9.6](#R9.6)).
- **Ab Forschung 1.40.0** sagt die Zeile bei Codex nur die Tatsache: „{Archive}: nur über den Browser eines Menschen
  – die Bilder werden von Hand gespeichert“, ohne Rat, zu Claude Code zu wechseln oder die Erweiterung zu
  installieren.
- **Ein Schritt zum selbstständigen Speichern (ab Forschung 1.40.0):** warten Aufgaben darauf, dass Bilder aus einem
  Archiv nur über den Browser von Hand gespeichert werden, wo der Browser des Agenten helfen würde, nennt die
  Forschung den einzigen Schritt, nach dem der Agent sie selbst speichern würde: „Acta Publica: Bilder warten darauf,
  von Hand gespeichert zu werden (14 Bilder, 2 Aufgaben). Der Agent würde sie selbst speichern – {Schritt}.“ Der
  Schritt ist einer, je nach Stand:
  - Claude Code ohne die Erweiterung: „mit installierter Erweiterung Claude in Chrome (Link)“;
  - Claude Code mit der Erweiterung, ein Archiv ohne Erlaubnis: „mit der Erlaubnis „über den Browser“ für {Archive}“
    (nur die Archive ohne Erlaubnis; die mit Erlaubnis speichert der Agent selbst);
  - ein anderer Agent, dessen Browser strom nicht überwacht: „mit Claude Code und der Erweiterung Claude in Chrome
    (den Browser von … überwacht strom nicht)“.

  Der Schritt wird nicht genannt bei Codex, bei einem Archiv nur von Hand (verboten, abgelehnt oder mit „Disallow: /“
  in robots.txt), ohne gewählten Agenten, bei einer Forschung, die als Archiv dient, und wenn der Agent die Bilder
  selbst speichert. Die Steuerung des Computers oder einen Browser, den strom nicht überwacht, bietet der Schritt nie
  an. Ihn nennen **Was wartet** im Menü, `strom` und `strom status` (unter den wartenden Aufgaben) und `strom doctor`
  (die Zeile **Browser (Claude in Chrome)** mit einer Warnung, bei der Installation mit dem Link zur Erweiterung, bei
  einem anderen Agenten mit dem Rat `strom agents use claude`). Nichts wird irgendwohin gesendet: die Forschung
  berechnet den Schritt jedes Mal neu. Die Forschung gibt ihn auch der Brücke für die App Strom.
- **Ab App 3.44.0** zeigt die App dasselbe als Karte in **Jetzt** in der Übersicht der Forschung, auch auf dem
  Telefon: „Acta Publica: Bilder warten auf das Speichern von Hand (14 Bilder, 2 Aufgaben). …“. **Ausblenden** blendet
  sie auf allen Geräten aus, bis Bilder eines weiteren Archivs warten oder sich der Schritt ändert; **Wieder
  anzeigen** holt sie zurück.
- Die App zeigt die Zeile **Browser** unter der Zeile **Agent** in den Dialogen **Forschung für diesen Stammbaum** und
  **Die Forschung ist bereit**: **Claude in Chrome verbunden.**, mit Archiven, die nur im Browser zugänglich sind,
  **… der Agent lädt auch aus Archiven, die nur im Browser zugänglich sind** (ohne Erlaubnis bei einigen: **Ohne
  Erlaubnis:** die ersten drei Archive, jedes mit dem Link **Erlaubnis…**), **Die Erweiterung Claude in Chrome fehlt
  – Bilder aus Archiven, die nur im Browser zugänglich sind, speichert ein Mensch.** oder bei einem anderen Agenten
  **den Browser dieses Agenten überwacht Strom nicht**. Bei einem Eintrag, der auf Bilder eines solchen Archivs
  wartet, steht derselbe Rat als Hinweis. Eine Forschung, die als Archiv dient, hat die Zeile nicht. Bei Codex im
  Terminal mit bestätigtem Hook von strom und dem Skill seines Browser-Plugins zeigt die App dieselben Texte wie bei einem bereiten Browser, auch mit dem
  Namen Claude in Chrome.
- **Bedienung:** Terminal: `strom doctor`. App: Dialog **Forschung für diesen Stammbaum**, Wartet auf Bearbeitung.
- **Gilt seit:** Forschung 1.27.0; Codex mit bestätigtem Hook von strom seit 1.29.0; nur mit dem Skill seines
  Browser-Plugins, die Zeile **Browser von Codex (Terminal)** und der Zusatz zum selbstständigen Arbeiten seit 1.39.0

<!-- zdroj 3.44.0: app:c733ec9f strings.ts fixShow · research:src/core/browserfix.ts hideBrowserFix · dirigent:spec/156 -->
<!-- zdroj: research:fd3172b6 src/core/browserfix.ts browserFix (K1.1, K1.2: waitsOf, bookBrowserArchive; install-extension, permit, other-agent; NO_BROWSER_ADVICE codex), browserFixWords, hideBrowserFix (.strom/browser-fix.json) · src/commands/setup.ts doctor browser (fix warn, ui.doc.browser.archives.byhand pro Codex) · src/commands/tasks.ts status (fixOf) · src/cli/menu-waiting.ts browserFixHere · src/core/live.ts /status browser.fix, POST browser/fix · assets/lang/cs.json ui.browser.fix, ui.browser.fix.install, .permit, .other, ui.doc.browser.archives.byhand · CHANGELOG.cs.md 1.40.0 „Snímky ukládané ručně“ · dirigent:spec/156 (K2.3/K2.4 odloženo, Milan 1. 12. 2026) -->
<!-- zdroj: research:8e0271ca src/commands/setup.ts codexbrowser (ui.doc.codexbrowser.noskill warn, .off ok), codexAlone ui.doc.browser.codexaddons (chosen codex, agentAddons off), src/core/browserhelp.ts browserKept codexBrowserSkill · research:src/commands/setup.ts:490-516 · src/core/browserhelp.ts browserState, agentBrowserAdvice, personBrowserNote · assets/lang/cs.json ui.doc.browser.archives.* · app:src/research-browser.ts:75-98 browserRow, :170-201 browserNote · src/ui/research-browser-ui.ts:96-144 · src/strings.ts research.browser -->

<a id="R9.5"></a>
## R9.5 Ein Bild über den Browser des Agenten

Wo der Mensch einem Archiv nur über den Browser die Erlaubnis **über den Browser** gegeben hat oder wohin der
Standardweg führt ([R9.2](#R9.2)), speichert der Agent die Bilder selbst, Bild für Bild: er öffnet das Bild in Chrome
und speichert, was der Bildbetrachter des Archivs zeigt.

- **Prüft der Code:**
  - nur ein Agent, dessen Browser strom überwacht (Claude Code mit der Erweiterung Claude in Chrome; ab Forschung
    1.29.0 Codex im Terminal mit bestätigtem Hook von strom, ab 1.39.0 nur mit dem Skill seines Browser-Plugins,
    [R12.5](R12-where-the-agent-works.md#R12.5)), und mit der
    Erlaubnis **über den Browser**; sonst lehnt der
    Befehl ab und sagt, was noch fehlt;
  - die Adresse des Bildes durchläuft die Prüfung des Browsers des Agenten ([R9.4](#R9.4));
  - gespeichert wird nur ein Bild, das der Tab unter seiner eigenen Adresse zeigt. Ein auf ein anderes Bild
    weitergeschalteter Betrachter wird abgelehnt, und nichts wird gespeichert. Nie mehr, als der Betrachter des
    Archivs gibt, nie größer als das Original;
  - das Speichern wartet, bis der Betrachter des Archivs das ganze Bild zeigt, höchstens 30 s (ein Browser, der den Tab langsam zeichnet: [R9.5.2](#R9.5.2)). Seit Forschung 1.31.0
    zählt nur die Zeit, in der der Browser den Tab zeichnet (er zeichnet keinen Tab hinter einem anderen Tab und
    keinen in einem verdeckten oder minimierten Fenster). Ein 30 s nicht gezeichneter Tab wird als solcher gemeldet
    („the browser did not draw the tab with the viewer for 30 s …“: Tab nach vorn, Fenster frei, dann das Skript
    erneut); ein Betrachter, der inzwischen auf ein anderes Bild weiterblättert, speichert nichts;
  - der Befehl setzt die Aufgabe auf Warten auf dieses Bild. Die Datei wird in den Ordner der Downloads gespeichert
    als `strom-<Kennung der Forschung>-T…-<Nummer>.jpg` (z. B. `strom-3f2a9c1b-T0007-0040.jpg`, die Nummer des Bildes
    vierstellig), und `strom media add --inbox --waiting` verschiebt sie unter der Nummer des Bildes in den Ordner der
    Aufgabe ([R9.6](#R9.6));
  - die Kennung der Forschung sind die ersten 8 Hexadezimalzeichen ihrer ID. Den Ordner der Downloads teilen alle
    Forschungen des Computers: eine Datei einer anderen Forschung wird nie genommen. Eine vor Forschung 1.33.0
    gespeicherte Datei (`strom-T…-<Nummer>.jpg`, ohne Kennung) übernimmt nur die Forschung, deren Eintrag über das
    Speichern diesen Namen nennt;
  - eine Kopie, die der Browser spät oder doppelt speichert („… (1).jpg“), entfernt `strom media add --inbox
    --waiting` aus dem Ordner der Downloads, sobald das Bild in der Forschung ist (der Eintrag über das Speichern
    bleibt 14 Tage). Nie eine Datei, die strom nicht benannt hat;
  - ohne `--recordset` wird das Buch genommen, auf das die Aufgabe wartet, sonst eines der Bücher der Aufgabe im
    Archiv der Adresse `--at`. Mehrere solche Bücher zählt strom auf und speichert nichts;
  - ein Bildbetrachter, der auf der Seite ist, den strom aber nicht erreicht, wird gemeldet: nichts wird gespeichert,
    und die Meldung sagt, was der Mensch tut (das Bild in seinem Browser in den Ordner der Aufgabe speichern).
- **Grenzen:** Chrome speichert von einer Seite nur eine Datei. Weitere Downloads von derselben Seite muss der Mensch
  in der Adressleiste von Chrome erlauben; der Agent ändert die Einstellungen von Chrome nie. Eine Aufnahme, deren
  Datei auch 5 s nach der Anweisung zum Speichern nicht im Download-Ordner ist, gilt für `strom media add --inbox
  --waiting` als zurückgehalten (ab Forschung 1.39.0 nur eine Aufnahme, von der das Skript antwortete, es habe sie
  gespeichert; eine Aufnahme, aus deren Speichern nichts wurde, unten): es sagt das dem Agenten, und das Warten der Aufgabe sagt dem Menschen, welcher Website
  er das Herunterladen mehrerer Dateien erlauben soll („der Browser hat Aufnahme {n} zurückgehalten: {website} das
  Herunterladen mehrerer Dateien erlauben, einmal (das Symbol rechts in der Adressleiste des Browsers)“). Auf einen
  Download, der noch geschrieben wird (`.crdownload`, `.part` und ähnlich), wartet der Befehl kurz; endet er auch dann
  nicht, sagt er das und zählt ihn nicht als zurückgehalten.
- **Nur Methodik:** ein Downloader für ein Archiv, dessen Betrachter Bilder in Kacheln zeigt, speichert ebenfalls über
  den Browser, auch einen Teil eines Bildes; die Seite des Buches öffnet er einmal und lädt sie nie neu.
- **Warum:** die Erlaubnis „über den Browser“ erlaubt, was ein Mensch in seinem Browser tun würde, in seinem Tempo.
- **Bedienung:** Terminal (Agent): `strom media save T… --image <Nummer> --at <Adresse> [--recordset B…]`, danach
  `strom media add --inbox --waiting`.
- **Gilt seit:** Forschung 1.27.0. Eine zurückgehaltene Aufnahme wird seit Forschung 1.30.0 gemeldet, ein nicht
  gezeichneter Tab seit 1.31.0. Die Kennung der Forschung im Dateinamen, das Buch ohne `--recordset`, das Aufräumen
  später Kopien, das Warten auf einen Download, der noch geschrieben wird, und ein unerreichbarer Bildbetrachter seit
  1.33.0.
- **Ab Forschung 1.37.0 (mehrere Bilder auf einmal):**
  - `--image 40,41,45` oder `--image 40-45` (höchstens 10 Bilder) mit einem `--at` für jedes in ihrer Reihenfolge
    oder mit einer Adresse mit `{n}` anstelle der Nummer ergibt ein kürzeres Skript für alle. Das Skript erkennt das
    Bild an der Adresse des Tabs und lehnt eine andere Seite ab;
  - jedes Bild ist weiter auf einer eigenen Seite, die der Agent im Tempo eines Menschen unter der Überwachung von
    strom öffnet; kein Bereich. Ein `strom media add --inbox --waiting` nach dem letzten übernimmt alle;
  - ein Bild der Liste, dessen Seite noch nicht geöffnet wurde, zählt nie als vom Browser zurückgehalten;
  - Claude Code gibt mehr als drei Bilder an den Helfer des Stammbaums `strom-image-saver` ab: kleiner Kontext, nur
    die Werkzeuge, die das Speichern braucht, höchstens 10 Bilder je Aufruf, das Modell `model.cheap` der Person,
    sonst das Modell des Agenten, der ihn gestartet hat. Seine Seiten zählen mit den Seiten des Agenten, und für sie
    gilt dieselbe Überwachung.
- **Ab Forschung 1.37.0 (Warten):** solange die Sitzung des Agenten Bilder speichert, wartet die Aufgabe nicht auf
  den Menschen, und die Strom-App zeigt sie als Arbeit des Agenten ([R6.1](R6-awaiting-action.md#R6.1)). Auf den
  Menschen warten: ein vom Browser zurückgehaltenes Bild (gleich zu Beginn des Wartens gesagt), ein durch das Ende
  der Sitzung angehaltenes Speichern (die nächste Sitzung setzt es fort, oder der Mensch speichert die Bilder;
  [R6.2.1](R6-awaiting-action.md#R6.2.1)) und ein Warten, das der Agent für dieselbe Aufgabe selbst schreibt
  (`strom task wait --images` nach `strom media save`): unfertige Speichervorgänge werden verworfen, und die Aufgabe
  steht sofort mit seinen Worten in **Was wartet**. Eine Aufgabe, die auf ein Bild wartet, dessen Seite die
  Überwachung abgewiesen hat (erschöpftes Limit der Website), kehrt mit dem Ende der Sitzung in die Warteschlange
  zurück, mit einer Notiz, welche Bilder bleiben.

- **Ab Forschung 1.39.0 (ein Bereich):**
  - die Bilder, die die Aufgabe braucht, auch ihren ganzen Bereich (ein Eintrag über mehrere Seiten, ein Jahr einer
    Matrik), speichert der Agent selbst, Bild für Bild, im Tempo, das strom hält ([R9.5.3](#R9.5.3)). Mehr als
    10 Bilder: der nächste Aufruf gleich nach dem ersten (das gilt für andere Agenten als Claude Code; Claude Code gibt
    in einem Aufruf bis zu 120 Bilder, [R9.5.4](#R9.5.4));
  - von Hand speichert sie der Mensch nur, wenn der Browser des Agenten das Archiv nicht erreicht. Kein Browser
    verbunden oder mehrere Browser eines anderen Computers: die Aufgabe wartet auf den Browser des Agenten, nicht auf
    das Speichern von Hand ([R6.2.3](R6-awaiting-action.md#R6.2.3));
  - **nur Methodik:** nie ein ganzes Buch und nichts auf Vorrat; die Seite im Buch sucht der Agent weiter sparsam
    (ein Register durch Halbieren, ein Eintrag ±1).
- **Ab Forschung 1.39.0 (mehrere Bilder auf einmal):** aus dem Hinweis zu 1.37.0 gelten in Claude Code „höchstens
  10 Bilder“ und „jede Seite öffnet der Agent“ nicht mehr: ein Aufruf nimmt bis zu 120 Bilder, und eine Reihe von
  Bildern speichert strom in Stapeln ([R9.5.4](#R9.5.4)). `strom-image-saver` bleibt für mehr als drei Bilder und
  bekommt alle Bilder der Aufgabe in einem Aufruf; Stapel oder einzeln entscheidet strom. Andere Agenten (Codex)
  weiter höchstens 10 Bilder pro Aufruf, jedes auf seiner eigenen Seite.
- **Ab Forschung 1.39.0 (ein Bild, aus dessen Speichern nichts wurde):**
  - der Hook von strom merkt sich bei jedem Bild, was das Skript antwortete. Ein Bild, bei dem das Skript antwortete,
    dass nichts gespeichert wurde (zum Beispiel zeigte der Tab ein anderes Bild), ist nicht vom Browser zurückgehalten,
    und die Aufgabe wartet nicht auf die Erlaubnis zum Herunterladen. `strom media add --inbox --waiting` sagt dem
    Agenten, was das Skript antwortete: die Seite des Bildes noch einmal genau so öffnen, wie `strom media save` sie
    gab, und seinen Aufruf erneut starten; antwortet es wieder so, hört der Agent auf und sagt dem Menschen, um welches
    Bild es geht;
  - genauso gilt ein Bild einer Liste, dessen Skript nie lief (keine eigene Antwort, während ein anderes Bild der Liste
    antwortete), und ein Bild, das eine ältere Version als vom Browser zurückgehalten bezeichnete, ohne die Antwort des
    Skripts zu kennen: der Agent speichert es erneut;
  - `strom task show` sagt das Warten einer solchen Aufgabe so, wie es jetzt ist: die Bilder speichert der Browser des
    Agenten, vom Menschen wird nichts gebraucht;
  - ein erneut gegebenes `strom media save` lässt die schon erfassten Bilder aus und sagt das („left out, registered
    already: images … (a sharper scan of them: --again)“). Sind alle erfasst, wird der Befehl abgelehnt und bietet
    `--again` an.
- **Ab Forschung 1.39.0 (Warten):**
  - ein durch das Ende der Sitzung angehaltenes Speichern (nichts zurückgehalten, keine offene Sitzung hält die
    Aufgabe) wartet nicht mehr auf den Menschen: zu Beginn der nächsten Sitzung des Agenten (`strom session start`,
    `strom run`) kehrt die Aufgabe von selbst in die Warteschlange zurück, sofort an der Reihe, mit der Notiz „zurück
    an den Agenten: die Sitzung, die seine Bilder über den Browser speicherte, endete mittendrin – die nächste
    speichert sie“. Das zählt als Zurückgeben, höchstens 3× in 24 Stunden ([R6.7.3](R6-awaiting-action.md#R6.7.3));
    die nicht gespeicherten Bilder werden neu gegeben. Zurückgehaltene Bilder werden zuerst festgestellt und warten
    weiter auf die Erlaubnis des Menschen;
  - ein Warten auf den Menschen wegen Bildern oder Seiten eines Archivs, zu dem der Browser des Agenten darf und
    bereit ist, schreibt der Agent erst, nachdem sein Browser in dieser Sitzung dort war
    ([R6.2](R6-awaiting-action.md#R6.2)).
- **Ab Forschung 1.40.0 (Download-Ordner):**
  - strom übernimmt, was der Browser heruntergeladen hat, aus dem in `browser.downloads` eingestellten Ordner, sonst
    aus dem Download-Ordner, wie ihn das System nennt (unter Windows auch verschoben, unter Linux nach der
    Desktop-Umgebung), sonst aus `Downloads` im Benutzerordner;
  - `strom doctor` hat die Zeile **Download-Ordner** mit dem Ordner und woher er kommt: „(eingestellt:
    browser.downloads)“, „(Download-Ordner laut System)“ oder „(Standard)“. Ein eingestellter Ordner, den es nicht
    gibt, ist eine Warnung „den Ordner gibt es nicht“ mit `strom config unset browser.downloads`;
  - den Ordner stellt nur der Mensch ein, wie das Tempo des Browsers: `strom config set|unset browser.downloads`,
    von einem Agenten gestartet, bestätigt der Mensch in seinem Terminal oder in einem Systemfenster („Ordner, aus
    dem strom übernimmt, was der Browser heruntergeladen hat (Bilder aus Archiven): … So einstellen?“).
- **Ab Forschung 1.49.0 (was nicht gespeichert wurde):** weder ein zurückgehaltenes Bild noch Bilder, deren Speichern
  misslang, gehen sofort an den Menschen. Die Aufgabe wird zurückgestellt, und strom versucht erneut, sie zu speichern; erst
  nach dem letzten Versuch sollen Downloads erlaubt oder die Bilder von Hand gespeichert werden. Von Hand geht es auch
  inzwischen ([R6.7.5](R6-awaiting-action.md#R6.7.5)).

<!-- zdroj 1.49.0: research:43ad920c, c1e80a1b src/core/saveagain.ts -->
<!-- zdroj: research:a4a2f6c0 src/core/browser.ts SaveRecord, HELD_AFTER_MS 5000 · src/commands/media.ts heldSaves, heldLine (media add --inbox --waiting) · assets/lang/cs.json browser.wait.held · research:src/commands/media.ts:1206-1294 media save (browserGate, guarded browser, permission browser) · commit dadd91e7 (viewer paged on) · src/core/browserhelp.ts agentBrowserAdvice · src/agents/files.ts:80-95 · CHANGELOG.cs.md 1.27.0 · research:c6b6444d, dee0bb03 src/core/browser.ts VIEWER_HIDDEN_MS = 30_000, CAPTURE_JS (čekání jen na snímky kreslené karty, NOT_SHOWN, „the viewer's tiles did not all come in 30 s“, „the viewer was paged to another image … nothing saved“) · CHANGELOG.cs.md 1.31.0 · 1.33.0: research:7306f2a7 src/core/browser.ts researchMark (8 hex z id), waitFileBase (strom-<značka>-T…-NNNN), staré jméno jen podle SaveRecord.file · f6de01b7 src/commands/media.ts saveBookOf (kniha bez --recordset), tidyDownloads, TAKEN_KEEP_MS 14 dní · 903ce928 media add --inbox --waiting (zapisované stahování, STROM_DOWNLOAD_WAIT_MS, heldSaves dl.unfinished) · f5339b36 findViewer (OpenSeadragon v kódu stránky), hláška „strom cannot reach it … nothing saved“ · strom help media save · CHANGELOG.cs.md 1.33.0 · 1.37.0: research:66ef4451 src/commands/media.ts media save (--image seznam nebo rozsah, nejvýš 10, --at ke každému nebo {n}; skript pozná snímek podle adresy karty; neotevřená stránka není zadržená), agent strom-image-saver (model.cheap, delegate hook) · 81de7cdb, aae8f1aa src/core/waiting.ts savedByAgentNow, waitOnNow · 1c8a4380 (task wait --images po media save: uložení zahozena, čekání hned člověka) · src/core/ownsave.ts unsavedOwnWait, saveNeverOpened (návrat do fronty s koncem sezení) · CHANGELOG.cs.md 1.37.0· 1.39.0: research:c696ed2e src/commands/media.ts saveSeveral (BATCH_MAX 120 jen Claude Code, jinak SAVE_PAGES_MAX 10; leftOut „left out, registered already“), heldSaves (r.answer.saved false, batch bez odpovědi, givenBeforeAnswers, neverRan → nezadržený), media add --inbox --waiting („its script saved nothing … Navigate to its page once more … answered so again: stop and tell the user“) · src/core/browser.ts SaveRecord.answer, savedNothing, neverRan · src/core/waiting.ts ownWaitNow (task show) · src/agents/imagesaver.ts (jedno volání, až BATCH_MAX) · src/core/retry.ts resumeStoppedSaves, retry.note.resumed · src/commands/session.ts resumeStopped (session start, strom run; heldSaves napřed) · src/commands/tasks.ts refuseOwnBrowserWait · commits 48d079a1, f06caf0a, 476f065d, 9cdc7b7e, 165dd211 · CHANGELOG.cs.md 1.39.0 (Snímek, z jehož uložení nic nebylo; Snímky v dávkách) · 1.40.0: research:0a1752e0, e6592e44 src/core/paths.ts downloadsFolder (Windows známá složka i přesunutá, Linux XDG_DOWNLOAD_DIR, jinak ~/Downloads, USERPROFILE\Downloads), src/core/config.ts downloadsFrom (setting|system|default), src/commands/setup.ts doctor řádek downloads (ui.doc.downloads.setting|system|default, missing → strom config unset browser.downloads), setUserSetting browser.downloads requireHuman (ui.consent.browser.downloads, .unset) -->

<a id="R9.5.1"></a>
### R9.5.1 Eine schärfere Kopie eines Bildes

Ein Bild, das schon in der Forschung ist und zum Lesen zu schwach ist, speichert der Agent über den Browser noch
einmal: mit dem Betrachter des Archivs vergrößert oder in voller Auflösung.

- **Prüft der Code:**
  - `strom media save … --again` speichert ein registriertes Bild als neue Kopie neben der alten; nichts wird entfernt;
  - das Bild ist die ganze Kopie mit den meisten Pixeln (Breite × Höhe). Ansicht, Lesen und Ausschnitte über
    `B…:<Nummer>` nehmen sie; ein Zitat, das schon auf eine bestimmte Kopie (`M…`) zeigt, bleibt bei ihr;
  - bis die neue Kopie kommt, wartet die Aufgabe weiter auf das Bild. Kommt derselbe Scan, wird nichts doppelt
    registriert, und die Aufgabe kehrt in die Warteschlange zurück;
  - ohne `--again` wird das Speichern eines registrierten Bildes abgelehnt, und die Meldung bietet `--again` an. Der
    Brief bietet `--again` bei schwachen Scans eines Archivs an, zu dem der Browser des Agenten geht, statt einer
    Bitte an den Menschen.
- **Grenzen:** `--again` speichert nur das ganze Bild; nur den Eintrag aus dem Bild speichert ab Forschung 1.40.0
  `--crop` (unten).
- **Bedienung:** Terminal (Agent): `strom media save T… --image <Nummer> --recordset B… --at <Adresse> --again`; ab
  Forschung 1.40.0 auch `… --crop x,y,w,h` und `strom task wait T… --images B…:<Nummern> --again`.
- **Gilt seit:** Forschung 1.33.0
- **Ab Forschung 1.37.0:** `strom media add --inbox --waiting` übernimmt eine mit `--again` gespeicherte Kopie
  sofort: derselbe Scan, schärfer, kommt als Kopie daneben (Bild ist die mit den meisten Pixeln), ein anderer Scan
  des Bildes wird zum Bild, und das bisherige wird zurückgezogen und bleibt erhalten (das, das eine Quelle zitiert,
  bleibt daneben). Nichts wird abgelegt oder bestätigt, kein `strom media aside --take` bei jedem Bild.
- **Ab Forschung 1.37.0 (Bildschirmfoto):** eine ordentlich gespeicherte Kopie geht einem Bildschirmfoto vor, auch
  wenn sie weniger Pixel hat. Als Bildschirmfoto gilt eine Kopie, wenn ihr ursprünglicher Name der Name eines
  Bildschirmfotos ist (oder sie ein PNG neben einem JPEG ist) und ihr Seitenverhältnis von einer anderen Kopie des
  Bildes um mehr als 15 % abweicht. Eine vom Downloader heruntergeladene oder vom Browser des Agenten gespeicherte
  Kopie (Name `strom-…-T…-NNNN.jpg`) ist nie ein Bildschirmfoto. Sonst gilt die Reihenfolge nach Pixeln. Berechnet
  wird jedes Mal aus den Einträgen, daher liest eine ältere Forschung es genauso.
- **Ab Forschung 1.37.0 (Zitate auf eine andere Kopie):** `strom media cites M…` listet die Quellen, die die Kopie
  zitieren, und andere Kopien desselben Bildes; mit `--move-to M…` verlegt es sie auf eine andere Kopie des ganzen
  Bildes (jede Quelle mit einer Änderung; die alte Kopie bleibt und wird nicht zurückgezogen). Der Ausschnitt einer
  Stelle geht nur mit, wenn strom beide Dateien als denselben, gleich gedrehten Scan erkennt und es kein
  Bildschirmfoto neben einem Scan ist; sonst bleibt er auf der alten Kopie, und die Ausgabe nennt die Befehle für
  seine neue Markierung. Ein Ausschnitt des ganzen Bildes geht immer mit. Nichts wird von selbst verlegt;
  `--dry-run` sagt, was geschähe.
- **Ab Forschung 1.38.0 (Bildnummer):** ein registriertes Bild mit falscher Nummer berichtigt `strom media renumber
  M…=<Nummer> --reason "…"` (das Bild lässt sich auch als `B…:<Nummer>` nennen, das Bild, das diese Nummer jetzt
  hat):
  - nur die Nummer ändert sich (bei einem Bild auch `--url` und `--page`); ID, Datei sowie Zitate und Ausschnitte der
    Quellen bleiben;
  - mehrere Bilder in einem Befehl werden auf einmal geschrieben und so geprüft, wie sie am Ende stehen: 9 und 10
    zu tauschen ist ein Befehl;
  - die Forschung lehnt ab, wenn auf der neuen Nummer ein anderer Scan wäre (das Bild dort oder ein anderes, das auf
    dieselbe Nummer genannt ist), sofern strom ihn nicht als denselben Scan erkennt; derselbe Scan dort ist eine
    Kopie;
  - ein schärferer Teil des Bildes geht nur mit, wenn er genannt ist. Teile und Kopien, die auf der alten Nummer
    bleiben, nennt die Ausgabe mit dem Weg, sie zu nennen;
  - die Berichtigung steht in der Geschichte des Bildes; `strom media show` zeigt sie (`renumbered: 9 → 10 (<Tag>:
    <Grund>)`). Derselbe Befehl umgekehrt macht sie rückgängig; die Ausgabe schreibt ihn;
  - `--reason` ist Pflicht, auch mit `--dry-run`, das nur sagt, was geschähe;
  - bei einem vom Downloader geholten Bild und bei einem Kalibrierungspunkt des Buches auf der alten Nummer warnt die
    Ausgabe nur und nennt den Befehl; von selbst ändert sie nichts weiter;
  - die Bildnummern der Quellen, die es zitieren: [R3.4.3](R3-verification-and-citation.md#R3.4.3);
  - `strom media retract` eines Bildes, das eine Quelle zitiert, lehnt die Forschung weiter ab. Ist eine andere
    Kopie das Bild, rät sie zu `strom media cites M… --move-to M…`, sonst zu `strom media renumber` (falsche Nummer)
    und `strom source edit S… --media-remove M…` (Bild bei einer falschen Quelle).
- **Ab Forschung 1.39.0 (eine andere zurückgelegte Kopie):** eine Datei, die `strom media add --inbox` als einen
  anderen Scan zurücklegte als das Bild dieser Nummer in der Forschung (`strom media aside`), entscheidet der Agent
  selbst; kein zitierter Wert ändert sich dadurch. Er vergleicht beide (`strom media view <Datei> <M…>`); denselben
  Eintrag schärfer nimmt er mit `strom media aside <Datei> --take` (ein Bild, das eine Quelle zitiert, bleibt
  daneben), ein anderes Bild des Buchs mit `--image <Nummer>`, eine schlechtere Kopie mit `--discard`. Den Menschen
  fragt er nur, wenn er es nicht erkennt, nie durch ein Warten der Aufgabe. Das Briefing nennt solche Dateien beim
  Buch. Eine Aufgabe, die auf sie wartet (Art **Sonstiges**), lässt sich an den Agenten zurückgeben
  ([R6.7.3](R6-awaiting-action.md#R6.7.3)).
- **Ab Forschung 1.40.0 (der Eintrag schärfer):**
  - `strom media save … --crop x,y,w,h` speichert nur den Eintrag: Der Browser des Agenten zoomt den Betrachter des
    Archivs auf diese Stelle und speichert sie so scharf, wie das Archiv sie hat (höchstens 2 400 px an der längeren
    Seite). Sie wird sofort als Teil des Bildes erfasst; nichts wird beiseitegelegt oder bestätigt. Die Stelle wird in
    Bruchteilen des erfassten Bildes oder in seinen Pixeln angegeben, wie `strom media view --crop` sie nimmt, und ist
    höchstens ein Viertel der Seite, sodass das Archiv nur um die Kacheln dieser Stelle gebeten wird, nie um eine ganze
    Seite in voller Auflösung. Ein Eintrag über beide Seiten einer Doppelseite: ein Teil je Seite;
  - ein ganzes Bild, das der Browser speichert, endet bei 2 000 px an der längeren Seite. Bei einem schwachen Scan
    eines Archivs, zu dem der Browser des Agenten geht, bieten der Brief und `strom media view` deshalb `--crop` an,
    und der Agent bittet die Person erst dann um einen schärferen Scan, wenn sein Browser es nicht konnte (eine
    Prüfung, ob ein Mensch da ist, das Archiv hat es gestoppt, der Betrachter gab keinen schärferen Teil). Bis dahin
    wird `strom task wait --images` für solche Bilder mit dem Befehl abgelehnt, der stattdessen zu nehmen ist
    ([R6.2](R6-awaiting-action.md#R6.2));
  - `strom task wait --images` für bereits erfasste Bilder wartet auf eine schärfere Kopie von ihnen: Sie zählen als
    fehlend, bis eine neue Kopie oder ein Teil kommt, und die Aufgabe sieht nie erledigt aus, solange nichts kam. In
    einem nur teilweise erfassten Bereich zählen die erfassten Bilder als gespeichert; `--again` wartet auch bei ihnen
    auf eine schärfere Kopie;
  - eine neue Kopie eines solchen Bildes wird ohne Entscheidung genommen, woher sie auch kommt: aus dem Ordner der
    Aufgabe im Eingang, aus der Strom-App (ohne Frage nach Ersetzen, nichts wird zurückgezogen) oder aus dem Browser
    des Agenten. Ein gezoomter Teil wird als Teil des Bildes erfasst, eine andere Datei als Kopie daneben (das schärfste
    ist das Bild). Dieselbe Datei noch einmal erfasst nichts und gibt die Aufgabe dem Agenten zurück, mit dem Hinweis,
    dass nichts Schärferes kam;
  - Aufgaben, die vor 1.40.0 so gewartet haben, werden einmal zurechtgerückt, wenn die Forschung mit der neuen Version
    geöffnet wird: Eine Aufgabe, die auf Bilder wartet, die alle schon vor Beginn ihres Wartens erfasst waren, wartet
    nun auf eine schärfere Kopie von ihnen; eine Aufgabe, deren Bilder inzwischen kamen, ohne sie zu wecken, kehrt in
    die Warteschlange zurück. Die eigenen Einträge der Person bleiben, wie sie sind. Das geschieht beim ersten
    Start des neuen strom oder beim Start einer Brücke: gibt es etwas zurechtzurücken, wird die Forschung zuerst
    gesichert, jede Aufgabe mit einer eigenen Operation geschrieben und alles in einem Commit. Gibt es nichts
    zurechtzurücken, wird nichts geschrieben.

<!-- zdroj: research:1.40.0 (69a93ee1, bf01cfbb) src/commands/media.ts media save --crop (CROP_MAX_AREA 0.25, VIEWER_PART_PX 2400, SaveRecord.part), takeFiles againWanted (partOf / kopie vedle, bez .other-than), takeNumbered (again: bez waiting.image-exists, nic nestaženo), wakeWaiting same · src/commands/tasks.ts task wait sharperAsked (awaits.again, --again), refuseSharperWait (task.wait-sharper-own) · src/core/views.ts SHARPER_SCAN · src/brief/brief.ts saveAgainFor · src/core/sharperwaitfix.ts (jednou: první start stromu, start mostu; backupTreeOnce napřed, značka sharper-waits-1 ve strom.json, jeden commit) · src/core/browser.ts VIEWER_WHOLE_PX 2000, VIEWER_PART_PX 2400, CROP_MAX_AREA 0.25 · strom help media save, task wait (--again) · CHANGELOG.cs.md 1.40.0 „Snímky příliš slabé ke čtení“ · karta dirigent:prace/1202-vyzkum-ostrejsi-snimek -->
<!-- zdroj: research:e8ab80d0, 6978b6f9 src/commands/media.ts media renumber (renumbersOf: M…=n, B…:n=n, media.renumber.arg; renumberClash: scanLikeness same → kopie, media.renumber.other-scan; renumberLeft, renumberLeftLine; putMany op media.renumber; Media.renumbered from/to/at/reason; fetched, calibration jen ve výpisu; undo řádek; --reason povinný reason.missing; --url/--page jen s jedním), media show (řádek renumbered), media retract (popis a hint: cites --move-to, jinak renumber a --media-remove) · assets/lang/cs.json ui.help.cmd.media.renumber, log.media.renumber · strom help media renumber · CHANGELOG.cs.md 1.38.0 (5651cc28) -->
<!-- zdroj: research:6651b60b src/commands/media.ts media save --again, againPending, settleAgain · src/core/media.ts findImage (nejvíc pixelů, ne část) · src/core/browser.ts SaveRecord.again · strom help media save (--again) · dirigent:prace/1114-vyzkum-z-hlidani-2/vysledek-sub1.md (A2, otevřené: výřez ne; citace na M… zůstávají) · CHANGELOG.cs.md 1.33.0 · 1.37.0: research:66ef4451 (--again převzato hned, bez media aside --take) · a2fe388d src/core/media.ts rankCopies (jméno snímku obrazovky, poměr stran > 15 %), src/commands/media.ts media cites --move-to (výřez jen u téhož skenu, jinak příkazy) · d93be067 (PNG vedle JPEG; savedProperly: stahovač nebo jméno strom-…) · 0c7ed4d3 · strom help media cites · CHANGELOG.cs.md 1.37.0· 1.39.0: research:165dd211 src/commands/media.ts asideLine, asideOtherWay („Yours to decide — the user's only when you cannot tell (never a strom task wait for it)“), media aside (help), resolveTarget (soubor odložený pro media view) · src/brief/brief.ts asideBookLine · src/core/retry.ts retryOf (aside, retry.aside) · CHANGELOG.cs.md 1.39.0 (o odložené ostřejší kopii rozhodne sám) -->

<a id="R9.5.2"></a>
### R9.5.2 Ein Browser, der den Tab langsam zeichnet

Ein Bildbetrachter eines Archivs, der ein Bild aus Kacheln zusammensetzt (OpenSeadragon, z. B. ACTA PUBLICA), fordert
etwa eine Kachel pro Zeichnen des Tabs an. Wo der Browser den Tab nur etwa einmal pro Sekunde zeichnet, dauern die
Kacheln eines Bildes Minuten, und das Speichern endet nach 30 s mit „the viewer's tiles did not all come in 30 s …“.

- **Zuerst der Browser:** langsam zeichnet ein Tab ohne Grafikbeschleunigung, auf einem Remote-Desktop oder in einer
  virtuellen Maschine. In Chrome: in `chrome://settings/system` die Grafikbeschleunigung einschalten und Chrome neu
  starten; `chrome://gpu` zeigt, ob Canvas und Compositing „Software only“ sind (dann hilft ein neuerer
  Grafiktreiber). Die Angabe „last frame … s ago“ in der Meldung sagt, wie lange es her ist, dass der Browser den Tab
  zuletzt gezeichnet hat.
- **Prüft der Code:**
  - die Einstellung `browser.tileWait` ist verborgen: weder `strom config where` noch `strom help config` zeigt sie,
    bis sie gesetzt ist. Sie nimmt ganze Sekunden von 60 bis 600 (empfohlen 180) und lehnt einen anderen Wert mit
    einem Hinweis ab. Sie ist in den Einstellungen des Benutzers gespeichert und gilt für alle Forschungen auf dem
    Computer;
  - nicht gesetzt: auf die Kacheln wird 30 s gewartet wie bisher; die Meldung „tiles did not all come in 30 s“ sagt
    dem Agenten zusätzlich, dass `strom config set browser.tileWait 180` hilft, danach derselbe Befehl strom erneut
    (ein neues Skript);
  - gesetzt: solange noch Kacheln kommen (eine in den letzten 10 s), wartet das Skript weiter, solange sie kommen. Es
    endet nach 30 s ohne neue Kachel, spätestens nach der eingestellten Zeit;
  - ein Aufruf des Skripts antwortet nach 35 s „strom-wait …“: der Agent startet dasselbe Skript erneut im selben Tab,
    und es wartet weiter, wo es war. Es gilt erst die letzte Antwort „strom-result …“; aus einer Antwort „strom-wait“
    übernimmt `strom fetch … --take` nichts;
  - das gilt für `strom media save` ([R9.5](#R9.5)) und für einen Downloader, der über den Browser aus dem
    Bildbetrachter eines Archivs speichert (`strom fetch`, [R8.2](R8-reading-scans.md#R8.2)).
- **Grenzen:** ein schnell gezeichneter Tab wird mit der Einstellung und ohne sie gleich gespeichert. Ohne die
  Einstellung ändert sich nichts.
- **Warum:** die Kacheln kommen nur so schnell, wie der Browser den Tab zeichnet; 30 s bleiben für alle anderen.
- **Bedienung:** Terminal: `strom config set browser.tileWait 180`, zurück auf 30 s mit
  `strom config unset browser.tileWait`.
- **Gilt seit:** Forschung 1.32.0

<!-- zdroj: research:75245c94 src/core/browser.ts TILE_WAIT_MIN_S 60, TILE_WAIT_MAX_S 600, TILE_WAIT_SUGGESTED_S 180, TILE_RECENT_MS 10_000, TILE_QUIET_MS 30_000, WAIT_CALL_MS 35_000, CAPTURE_JS ("the viewer's tiles did not all come in 30 s" + věta strom config set browser.tileWait 180; "last frame … s ago"), "strom-wait" · src/core/config.ts browser.tileWait (hidden, tree false, rozsah, hint config unset) · src/commands/media.ts:1686 media save · src/commands/connectors.ts:3152 viewerScript, takeOver (strom-wait nic nepřevezme) · test/cli/connector-mza.test.ts:303 (skryté do nastavení: config where, help config) · CHANGELOG.cs.md 1.32.0 · dirigent:prace/1112-vyzkum-dlazdice-pokrok/karta.md (OSD ~1 dlaždice na snímek; závěr 2: grafická akcelerace, chrome://gpu, neověřeno u reportéra) -->

<a id="R9.5.3"></a>
### R9.5.3 Das Tempo des Browsers des Agenten

Der Browser des Agenten öffnet die Seiten eines Archivs nur über den Browser eines Menschen (mit der Erlaubnis **über
den Browser**) im Tempo eines Menschen. strom hält es selbst vor jedem Öffnen einer Seite, nicht nur als Anweisung an
den Agenten.

| Grenze | Standard | Was sie bedeutet |
|---|---|---|
| Abstand | 5 s | mindestens 5 s zwischen zwei Seiten des Archivs, jede Pause zufällig 0–40 % länger (5–7 s) |
| hintereinander | 20, dann 180 s Pause | nach 20 Seiten hintereinander die nächste erst nach 3 Minuten; hintereinander sind Seiten mit kürzerem Abstand als diese Pause |
| pro Stunde | 120 | höchstens 120 Seiten des Archivs pro Stunde; jedes Bild ist eine Seite |

- **Prüft der Code (Hook vor dem Öffnen einer Seite):**
  - die Grenzen gelten für jedes Archiv (jede Website) getrennt und werden auf diesem Computer für alle Sitzungen und
    Forschungen zusammen gezählt;
  - nie schneller als das Tempo des Archivs aus der Liste der Archive oder aus seinem Downloader und nie mehr pro
    Stunde als die Obergrenze des Archivs: es gilt das langsamere von beiden (das Mährische Landesarchiv hat ein
    Tempo von 4 s, es gelten 5 s; [R9.10.1](#R9.10.1));
  - die Seite eines Bildes, das strom dem Browser zu speichern gab (`strom media save`) und das noch nicht gespeichert
    ist, zählt nur in der Stunde des Archivs. In die Grenzen einer Sitzung für die Website (12 und 30 Seiten,
    `web.perHost`, [R9.3](#R9.3)) zählt sie nicht, sodass der Bereich, den eine Aufgabe braucht, Bild für Bild
    durchgeht;
  - wenn die nächste Seite des Archivs erst viel später gehen kann (die Stunde verbraucht, die Pause nach 20
    hintereinander, das Archiv will langsamer), lehnt der Hook die Seite ab, in einer automatischen Sitzung wie im
    Chat, und nennt dem Agenten die Zeit, ab der das Archiv wieder Seiten gibt. Bis dahin andere Arbeit, sonst die
    Aufgabe zurück in die Warteschlange für später (`strom session close --continue`); nie Warten auf den Menschen,
    denn von ihm wird nichts gebraucht;
  - ein Stapel von Bildern ([R9.5.4](#R9.5.4)) reserviert die Zeiten seiner Seiten im Begrenzer im Voraus, in den
    Grenzen der Stunde des Archivs und höchstens eine Stunde voraus; Zeiten, die er nicht nutzt, gibt er zurück. Die
    Zeit einer Seite, die das Skript später öffnete, als strom reserviert hatte, rückt auf den Moment, in dem die Seite
    wirklich ging. Die Pause des nächsten Stapels, auch die Pause nach 20 hintereinander, zählt so von den wirklichen
    Anfragen an das Archiv;
  - aus einem Einstellungsordner, den strom unter einem Agenten nicht als den des Menschen prüfen kann, gilt
    `browser.pace` nur dort, wo es langsamer ist als der Standard.
- **Einstellungen (nur der Mensch):**
  - `strom config set browser.pace "5 120"` oder `"5 120 20 180"`: der Abstand in Sekunden (mindestens 0,25), Seiten
    pro Stunde, dann die Zahl hintereinander und die Pause danach in Sekunden (mindestens 1). Ohne die letzten zwei
    Zahlen gelten 20 und 180 s; 0 hintereinander heißt ohne diese Grenze, `auto` die Standardwerte. Gilt für alle
    Forschungen auf diesem Computer;
  - für ein Archiv `strom allow host <Website> --pace <s> --per-hour <n> --burst "<n> <s>"`; `--burst none` ist ohne
    Grenze hintereinander, `--burst auto` kehrt zu `browser.pace` zurück. `--pace` und `--per-hour` gelten auch für
    den Downloader derselben Website ([R9.2](#R9.2));
  - beides bestätigt der Mensch in seinem Terminal oder in einem Systemfenster, wenn ein Agent den Befehl startet
    ([R9.2](#R9.2)). Das Fenster nennt das Tempo in Worten („Tempo, in dem der Browser des Agenten Bilder aus
    Archiven speichert, die nur der Browser eines Menschen betreten darf … So einstellen?“).
- **Nur Methodik:** nach der Stundengrenze oder in einer Pause macht der Agent andere Arbeit, sonst beendet er die
  Sitzung und macht später weiter; das Tempo umgeht er nie auf anderem Weg.
- **Warum:** die Erlaubnis „über den Browser“ erlaubt, was ein Mensch in seinem Browser täte, in seinem Tempo. Die
  Zahlen lassen sich anpassen; entscheidend ist das Tempo eines Menschen.
- **Bedienung:** Terminal: `strom config set browser.pace "…"`, `strom config get browser.pace`,
  `strom allow host <Website> --pace --per-hour --burst`, `strom help config`.
- **Gilt seit:** Forschung 1.39.0. Bis dahin galt für den Browser des Agenten das Tempo `archive.pace` (10 s, 120 pro
  Stunde).
- **Ab Forschung 1.40.0:** `strom config get` und `strom config where` zeigen beim Standardtempo auch seine Zahlen:
  `browser.pace` „auto (5 120 20 180)“, `archive.pace` „auto (10 120)“; `--json` fügt sie als `means` hinzu. Ein
  Tempo, das der Mensch eingestellt hat, zeigen sie so, wie es eingestellt ist.

<!-- zdroj: research:e8050986 src/core/net.ts BROWSER_PACE (5000 ms, 120/h, burst 20, burstPauseMs 180000), BROWSER_JITTER 0.4, gapOf (jitter), burstFree, nextAt, paceWithOwn (own.burst, služba nejpomalejší), basePace · src/core/terms.ts browserPace (settingsTrust: neověřené jen pomaleji), parseBrowserPace · src/core/config.ts browser.pace (kind pace, „5 120“ / „5 120 20 180“, ≥ 0,25 s, pauza ≥ 1 s, 0 bez meze, auto) · src/commands/setup.ts setUserSetting browser.pace requireHuman (ui.consent.browser.pace) · src/commands/connectors.ts allow host --burst "<n> <s>"|none|auto · src/core/web.ts answerWeb (ev.browser → browserPace; plannedSave → WEB_IMAGE mimo perHost/soft; browserLateText: odmítnuto i v chatu, session close --continue, nikdy task wait) · src/core/metrics.ts WEB_IMAGE · src/brief/brief.ts browserImagesLine · assets/method/core.md · assets/archives.json mza.cz pace 4000 · CHANGELOG.cs.md 1.39.0 · test/unit/browser-pace.test.ts· research:c696ed2e src/core/net.ts reserveSlots (perHour, SLOTS_AHEAD_MS 1 h), releaseSlots, slotsUsedAt · src/core/browserbatch.ts batchCallAnswer (reserveSlots), batchAfter (giveBack, slotsUsedAt), batchStarting · commits 3ddc787f, a72a55fb, 44a3e64f · 1.40.0: research:9446f426 src/commands/setup.ts autoPace (config get, config where, --json means), test/cli/pace-auto.test.ts -->

<a id="R9.5.4"></a>
### R9.5.4 Stapel von Bildern

In Claude Code mit der Erweiterung Claude in Chrome speichert strom eine Reihe von Bildern (`strom media save T…
--image 2-80`) in Stapeln. Der Agent öffnet einmal die Seite des ersten Bildes und wiederholt einen kurzen Aufruf.
strom lädt die Seite jedes weiteren Bildes im Tab des Archivs zu der Zeit, die es ihm im Voraus reserviert hat, und
speichert, was der Bildbetrachter des Archivs zeigt.

- **Prüft der Code:**
  - ein Aufruf nimmt in Claude Code bis zu 120 Bilder, sonst höchstens 10; mehr lehnt der Befehl ab. Stapel oder ein
    Bild nach dem anderen entscheidet strom, nicht der Agent;
  - das erste Bild eines Buchs in einer Sitzung geht allein zur Probe, bis seit Beginn der Sitzung ein gespeichertes
    Bild dieses Buchs vom Archiv kam. Dann Stapel zu 5, 10 und 20 (oder zur Zahl „hintereinander“ des Tempos,
    [R9.5.3](#R9.5.3));
  - nach einem Problem (ein Bild nicht gespeichert, eine Antwort, die strom nicht lesen kann) oder wenn das Archiv
    langsamer will, gehen die Bilder einzeln, bis drei hintereinander kommen. Ein nicht gespeichertes Bild gibt strom
    noch einmal allein; beim zweiten Mal nicht gespeichert, beendet es die Stapel, und der Agent sagt dem Menschen,
    welches Bild und warum;
  - jeder Stapel reserviert seine Zeiten im gemeinsamen Begrenzer des Tempos des Archivs; das Tempo bleibt gleich, für
    alle Sitzungen und Forschungen des Computers, und unbenutzte Zeit wird zurückgegeben ([R9.5.3](#R9.5.3)). Die
    Seiten gehen in einem Rahmen im Tab des Archivs, der nur Seiten des Archivs zeigt. Ohne weiteren Aufruf des
    Agenten endet das Skript im Tab nach 90 s;
  - alles hält sofort an bei einer Ablehnung des Archivs (HTTP 401, 403), einer Bitte, langsamer zu werden (429),
    Überlastung (503), einer Prüfung, ob ein Mensch am Computer ist, und einer Anmeldung. Zum Archiv geht dann nichts,
    auch nicht über den Browser: nach einer Ablehnung etwa einen Tag, sonst etwa eine Stunde. Der Agent übernimmt, was
    kam (`strom media add --inbox --waiting`), sagt es dem Menschen und macht andere Arbeit; einen anderen Weg
    versucht er nie;
  - Dateien, von denen das Skript sagte, es habe sie gespeichert, und die auch 5 s danach nicht kamen, hat Chrome
    zurückgehalten ([R9.5](#R9.5)): sie werden gleich nach dem ersten Stapel gesagt, und die Stapel enden. `strom
    media add --inbox --waiting` nennt die Erlaubnis, die der Mensch dem Archiv einmal gibt (Herunterladen mehrerer
    Dateien). Mehrere zurückgehaltene Bilder eines Buchs sagt es in einer Zeile mit einem Befehl für alle nach dem
    Erlauben, auch mit den Bildern des Stapels, zu denen es nicht kam;
  - eine Seite, die im Rahmen auf eine andere Website geht (eine abgelaufene Anmeldung, eine Prüfung anderswo),
    beendet den Stapel: der Rest geht einzeln, jede Seite im Tab geöffnet, bis drei hintereinander kommen. Anmeldung
    oder Prüfung dort sind Sache des Menschen. Das Archiv gilt dadurch nie als eines, dessen Seiten sich im Rahmen
    nicht öffnen;
  - ein Archiv, dessen Seiten sich im Rahmen seines Tabs nicht öffnen (oder ein Stapel zweimal in seinem Tab
    verloren), geht 30 Tage einzeln; dann werden Stapel wieder versucht;
  - die verbrauchte Stunde des Archivs beendet den Stapel mit einem Befehl für den Rest; der Agent macht inzwischen
    andere Arbeit.
- **Ein Bild nach dem anderen wie bisher:** andere Agenten (Codex: höchstens 10 Bilder pro Aufruf, der nächste
  Aufruf gleich nach dem ersten), weniger als 5 Bilder, gesetztes `browser.tileWait` ([R9.5.2](#R9.5.2)), der
  eingebaute Browser der Claude-App (strom sieht dort die Antwort eines Aufrufs nicht; 30 Tage) und Arbeit ohne
  Sitzung des Agenten. Ohne Stapel nimmt ein Aufruf höchstens 10 Bilder; den Rest sagt ein Befehl für den nächsten
  Aufruf.
- **Automatischer Modus:** im automatischen Modus von Claude Code, im Modus ohne Nachfragen und im Modus voller
  Berechtigungen (die Modi von `strom run` und eines aus strom gestarteten Gesprächs) ändert der Hook keinen Aufruf,
  also werden Aufrufe zum Speichern nicht abgelehnt: `strom media save` gibt das ganze Skript aus, und das Skript
  jedes nächsten Aufrufs eines Stapels gibt `strom media save T… --next-batch`; der Agent startet es unverändert im
  selben Tab. Wo der Tab den Code des Stapels hält, ist das nächste Skript nur der Plan des Stapels (bei zehn Bildern
  etwa 2 000 Zeichen statt etwa 18 000). Einen einmal abgelehnten kurzen Aufruf merkt sich die Forschung 14 Tage,
  auch für ihre nächsten Sitzungen in diesem Modus. Ein später gestartetes Skript hält jede Pause; die Zeiten im
  Begrenzer rücken nach.
- **Formen des Befehls:**
  - `--image 1-4` mit einem `--at` ohne Nummernzeichen wird mit den genauen Formen abgelehnt: ein `--at` für jedes
    Bild in ihrer Reihenfolge, oder eine Adresse mit einem Zeichen dort, wo in der Adresse die Nummer des Bildes
    steht. `--recordset` nur, wenn strom fragt, welches Buch;
  - Zeichen: `{n}` die Nummer, wie sie ist; `{n:5}` fünf Ziffern mit Nullen vorn; `{n*10}` mal 10; `{n-1}` eins
    weniger; `{n*10+10:5}` alles in dieser Reihenfolge (Bild 62 als `…-00620.jp2`: `{n*10:5}`). Eine Adresse, die die
    Nummer des Bildes nicht trägt (eine eigene ID der Datei): ein `--at` für jedes Bild;
  - Bereiche mit einer Lücke (`--image 1-5,62-66`) gehen ebenfalls in Stapeln, mit einem `--at` für jedes Bild oder
    einer Adresse mit einem Zeichen;
  - `--at` gehört zu den Bildern in der Reihenfolge, in der sie gegeben wurden (`62-66,1-5`), nie sortiert. Ein
    zweimal gegebenes Bild mit einer Liste von `--at`, zwei gleiche Adressen und mehr als eine Website in einem Aufruf
    werden abgelehnt;
  - Adressen, die strom für die Shell des Agenten ausgibt, stehen in Anführungszeichen (`--at "…?image=40"`).
- **Warum:** die Seite jedes Bildes lädt strom zu der Zeit, die es beim Archiv reserviert hat; der Agent öffnet sie
  nicht und schreibt nicht jedes Skript neu aus.
- **Bedienung:** Terminal (Agent): `strom media save T… --image 2-80 --at "<Adresse mit {n}>"`, dann der kurze
  Aufruf des Stapels im Tab des Archivs (im automatischen Modus `strom media save T… --next-batch`); nach dem letzten
  `strom media add --inbox --waiting`.
- **Gilt seit:** Forschung 1.39.0

<!-- zdroj: research:c696ed2e src/core/browserbatch.ts BATCH_MAX 120, BATCH_RECOVER 3, BATCH_STEPS [5, 10], BATCH_MIN 5, BATCH_TOP 20 (nebo pace.burst), BATCH_IDLE_MS 90 s, FRAMES_KEEP_MS 30 dní, batchChoice (tool: ne Claude Code / noTool; few; tileWait; frames; no session; first: trial 1; problem/slowed: trial 3 − ok), nextBatchSize, batchCallAnswer (app → noTool, heldBack/heldSaid, reserveSlots, cap → restCommand), batchAfter (stopOf 401/403/429/503/check/login → browserStopped; away → po jednom „batches again once three came“; frame → noteFramesRefused; lost ≥ 2; failed jednou znovu, podruhé konec; giveBack), batchScript (rám v kartě, box iframe) · src/core/net.ts browserStopped, refusedBy (REFUSED_MS 24 h, COOL_OFF_MS 1 h) · src/commands/media.ts saveSeveral (mayBatch: Claude, ≥ BATCH_MIN, bez tileWait, sezení; BATCH_MAX/SAVE_PAGES_MAX; chybové tvary --at bez {n} s hintem „--recordset only when strom asks which book“; stejná adresa; víc webů), heldLines/heldLine (jeden řádek na úkol a knihu, atOfPages), autoMode/wholeScripts, nextBatchScript (--next-batch) · src/core/chromehook.ts hookMayNotChange (jen default, acceptEdits, plan mění volání), REFUSED_MODE_KEEP_MS 14 dní, PermissionDenied · src/core/imageat.ts značky {n}, {n:5}, {n*10}, {n-1}, {n*10+10:5} · src/core/browserhelp.ts agentBrowserAdvice (Claude až 120, jiní 10) · strom help media save · commits 3ddc787f, 7fca6f66, 44a3e64f, a72a55fb, 9cdc7b7e, 3253a1ed, 09c76f77, d9f46e01, ce41537c (Codex s mezerou po jednom, jen test) · CHANGELOG.cs.md 1.39.0 (Snímky v dávkách, které strom řídí) -->

<a id="R9.6"></a>
## R9.6 Warten auf Bilder und Rückkehr der Aufgabe

Wo der Agent die Bilder nicht bekommt, wartet die Aufgabe auf den Menschen. Die Forschung nennt das Buch und die
Nummern der Bilder und bereitet für sie einen Ordner vor. Die Aufgabe kehrt von selbst in die Warteschlange zurück,
sobald alle ihre Bilder in der Forschung sind.

- **Prüft der Code:**
  - `strom task wait T… --images B…:<Nummern>` bereitet den Ordner `inbox/<B… Buchtitel>` im gemeinsamen Ordner vor
    (der Name höchstens 80 Zeichen);
  - eine Datei trägt die Nummer des Bildes (`40.jpg`, `9a.jpg`). Anders benannte Dateien werden der Reihe nach
    nummeriert, wenn es so viele sind, wie Bilder fehlen;
  - eine Datei wird übernommen, sobald sie sich 3 s nicht ändert (ein großer Scan wird nie halb übernommen);
  - Übernahme: sofort, wenn die Brücke zur Strom-App läuft (sie schaut in die Ordner der wartenden Aufgaben, erneut
    alle 30 s); sonst beim Start der nächsten Sitzung; oder sofort mit dem Befehl `strom media add --inbox --waiting`;
  - `strom media view B…:<Nummer>` eines Bildes, auf das eine Aufgabe wartet, sagt, wer darauf wartet (der Browser des
    Agenten, der Plan eines Downloaders im Browser oder der Mensch) und den genauen nächsten Schritt (seit Forschung
    1.33.0);
  - die Aufgabe kehrt zurück, sobald alle Bilder da sind, mit einer Notiz, was gekommen ist. Bei einem Teil wartet sie
    weiter, und Was wartet zeigt, wie viele von wie vielen gespeichert sind und welche fehlen;
  - Bilder aus der App gehen direkt zur Aufgabe: nummeriert nach dem Bild, das die App angibt, sonst nach dem
    Dateinamen, sonst in der Reihenfolge der fehlenden; ein PDF Seite für Seite. Ein Bild mit einer Nummer, die die
    Forschung schon hat, wird abgelehnt, wenn es sie nicht ersetzen soll; ein ersetztes wird nie gelöscht. Eine Datei,
    die mit einem schon übernommenen Bild identisch ist (andere Nummer oder anderes Buch), wird abgelehnt, und nichts
    wird übernommen. Dieselbe Datei, erneut unter derselben Nummer gesendet, ändert nichts und wird als gespeichert
    gemeldet;
  - eine in der App geschriebene Antwort bringt die Aufgabe genauso zurück wie eine Antwort im Terminal und wird mit
    der Notiz gespeichert, dass sie aus der App kam. Eine Aufgabe, die inzwischen auf etwas anderes wartet, bleibt
    unverändert.
- **Grenzen (wann Bilder eine Aufgabe zurückbringen):**
  - eine Aufgabe, die auf Bilder wartet, bringt nur ihr Buch zurück, und erst wenn alle da sind;
  - eine Aufgabe, die auf eine Website wartet (`--kind web`), bringt das Buch zurück, das sie nennt, oder das einzige
    Buch, in dem sie arbeitet; ab Forschung 1.35.0 stattdessen das Buch, unter dem sie wartet
    ([R6.8.4](R6-awaiting-action.md#R6.8.4));
  - einen Brief und eine Anfrage an die Familie bringt nur das Buch zurück, das sie nennen;
  - eine Aufgabe, die auf das Prüfen einer Seite durch den Menschen wartet, bringen sie nie zurück (es antwortet nur
    der Mensch).
- **Nur Methodik (Methodik, `strom guide` und Briefing des Agenten gleich):** bei Bildern von Hand nennt der Agent
  das Buch, die Nummern der Bilder, das Format (JPEG), den Dateinamen und den Ordner. Selbst öffnet und lädt er
  nichts, auch nicht mit einem Browser. Die einzige Ausnahme: bei einem Archiv nur über den Browser eines Menschen,
  dem der Mensch die Erlaubnis **über den Browser** gegeben hat und zu dem kein Downloader führt, speichert Claude in
  Chrome die Bilder einzeln mit `strom media save` ([R9.5](#R9.5)). Sonst öffnet und lädt der Agent dort nichts;
  die Prüfung, ob ein Mensch am Computer ist, durchläuft nur der Mensch.
- **Warum:** die Bilder sind das, worauf die Aufgabe gewartet hat; ein Teil der Bilder schließt die Aufgabe nicht ab.
- **Bedienung:** Terminal: `strom task wait T… --images B…:40-45`, `strom media add --inbox --waiting`, in Was wartet
  **Den Ordner öffnen (M/N gespeichert)**. App: Wartet auf Bearbeitung, beim Eintrag in dieser Reihenfolge
  **Bilder hinzufügen**, **Website öffnen ↗**, **Antworten**, **Mit Agent besprechen**, **Ordner öffnen** (die
  letzten beiden öffnen die Forschung im Terminal); ab App 3.30.0 der Block **Liefern** mit Schritten und der Link
  **Bilder nicht erhältlich…** ([S4.4.7](S4-research-from-the-app.md#S4.4.7)). Den Zustand der Bilder zeigt „1 von
  2 Bildern“ und beim Buch die Chips **gespeichert** / **fehlt**. Die Websites eines Archivs warten in einer Gruppe **Archiv** unter dem Namen des
  Archivs, mit dem Link **Archiv-Website ↗** und der Zahl der fehlenden Bilder.
- **Grenzen (Gruppe des Archivs):** die Gruppe ist das Archiv der Forschung, zu dem die Aufgabe gehört: nach dem Buch
  der Aufgabe, der Adresse des Archivs, der Adresse seines Buchs, einer anderen Website desselben Archivs laut Liste
  der Archive oder dem Namen des Archivs. Nur wenn die Forschung kein solches Archiv hat, ist die Gruppe ein Archiv
  aus der Liste der Archive; sonst die Website selbst.
- **Grenzen (App):** eine Antwort höchstens 4000 Zeichen; auf eine Aufgabe, die auf das Prüfen einer Seite wartet,
  wird nur im Terminal geantwortet. Auf dem Telefon werden keine Bilder hinzugefügt, und das Terminal öffnet sich
  nicht.
- **Gilt seit:** Forschung 1.0.0 (Ordner in `inbox/`), Wecken nach dem Speichern seit 1.15.0. Übernahme ohne Befehl,
  Teile der Bilder, Antwort und Bilder aus der App und ein Archiv unter einem Namen seit Forschung 1.27.0 und App
  3.23.0.
- **Ab Forschung 1.35.0:** strom übernimmt auch Ordner von Büchern, die Aufgaben brauchen und auf die nichts
  wartet, nur nach der Nummer im Dateinamen ([R6.8.2](R6-awaiting-action.md#R6.8.2)).
- **Ab Forschung 1.35.0:** von selbst kehrt eine Aufgabe nur zurück, wenn ihr Warten nach Bildnummern oder einem Buch
  der Forschung erfasst ist; ein anders erfasstes Warten findet `strom task audit` ([R6.9](R6-awaiting-action.md#R6.9)).
- **Ab Forschung 1.35.0 (Dateien im Ordner):**
  - eine Kopie, die ein Dateimanager oder ein Browser neben einer Datei angelegt hat, trägt die Nummer der
    ursprünglichen Datei: „33 2.jpg“, „33 kopie.jpg“, „33 copy.jpg“, „33 - Copy (2).jpg“ und „33 (1).jpg“ sind Bild
    33, „33a 2.jpg“ Bild 33a. Ein bloßes „ 2“ bis „ 9“ hinter dem Namen gilt als Kopie-Endung nur hinter einem Namen,
    der nur aus einer Zahl besteht (gegebenenfalls mit einem Buchstaben);
  - nach der Reihenfolge wird nicht nummeriert, wenn eine Datei einen Namen nur aus einer Zahl hat (`1.jpg` ist Bild
    1, nicht das fehlende 33): eine Nummer, die ein Mensch gab, übertrumpft die Reihenfolge nicht; einen Namen aus dem
    Portal oder Datum und Uhrzeit eines Bildschirmfotos schon;
  - eine Datei, die derselbe Scan ist wie ein Bild, das schon unter einer anderen Nummer oder in einem anderen Buch
    übernommen ist, wird weder übernommen noch gelöscht: sie wird daneben als `<Datei>.same-as-M…` abgelegt (unter
    diesem Namen wird sie nie mehr übernommen), und die Ausgabe von `strom media add --inbox`, das Protokoll der
    Brücke und die JSON-Ausgabe sagen, für welches Bild sie war, welches Bild sie ist und dass eine der beiden
    Nummern falsch ist. Geht das Umbenennen nicht, bleibt die Datei liegen, und es wird dasselbe gesagt;
  - Dateien `.jp2` aus dem Portal des Moravský zemský archiv werden auch im Ordner einer wartenden Aufgabe
    zurückgerechnet ([R6.8.2](R6-awaiting-action.md#R6.8.2)).
- **Ab Forschung 1.37.0 (von Hand gespeicherte Scans):**
  - die Bildnummer kann irgendwo im Namen stehen (`__0236.jpg`, `Lhota_11__125.jpg`, `fond12_kniha3_236.jpg`): von
    mehreren Zahlen die, die zu den gewünschten Bildern gehört, die, die zwischen den Dateien des Ordners wechselt,
    sonst die letzte vor der Endung. Datum und Uhrzeit eines Bildschirmfotos gelten nie als Nummer, auch nicht ein
    Jahr hinter der Nummer (`33 1784.jpg`), wenn nicht bekannt ist, welche Bilder; ein Name mit zwei gewünschten
    Nummern wird nicht geraten, sondern gemeldet;
  - eine Datei, aus der sich die Bildnummer nicht erkennen lässt (`000.jpg`), hält die übrigen nicht auf: sie bleibt
    liegen und wird einmal gemeldet, ohne Rat zum Umbenennen;
  - Dateien, die nach den Einträgen darauf (`001-004.jpg`) oder mit eigenen Nummern des Portals benannt sind, werden
    in der Reihenfolge des Ordners als weitere Bilder des Buches übernommen, wenn 20 Minuten lang nichts mehr
    gespeichert wird. Die Einträge bleiben beim Bild vermerkt, und die Aufgabe kehrt mit einer Liste zurück, welche
    Datei welches Bild ist;
  - ein weiteres Blatt unter derselben Nummer (`7a.jpg`) wird am Inhalt erkannt: eine Kopie, ein vergrößerter Teil
    des Bildes oder ein eigener Scan, unter seinem Namen gespeichert; nie wird es nur nach dem Namen als Kopie
    versteckt. Das gilt im selben und in einem späteren Stapel, nach der Rückkehr der Aufgabe und bei
    `strom media add --inbox <Ordner>`;
  - eine Aufgabe, für die nur ein Teil der Bilder kam, kehrt nach 20 Minuten Ruhe mit dem zurück, was kam und was
    fehlt; nie früher. Ein Scan an der Grenze zweier Jahrgänge zählt einmal;
  - Dateien, die nach der Bildnummer benannt sind, werden wie bisher genommen; nichts wird umnummeriert. Status, Menü
    und Protokoll der Brücke sagen, wann der Ordner übernommen wird und was liegen blieb (Ortszeit).
- **Ab Forschung 1.40.0 (die Bildnummer in einem langen Namen):**
  - eine Zahl, die an ihrer Stelle in allen Namen des Ordners mit gleich vielen Zahlen gleich ist (Signatur,
    Inventarnummer, Jahre des Buchs), ist nie die Bildnummer;
  - die letzte Zahl des Namens ist, wenn sie als einzige mit Nullen auf mindestens drei Ziffern aufgefüllt ist
    (`…_1801_0041.jpg`), die Bildnummer, auch wenn im Namen noch eine andere gesuchte Zahl steht:
    `fond_sign_52_inv_902_1801_Lhota_0041.jpg` einer Aufgabe, die auf die Bilder 41–86 wartet, ist Bild 41 und
    `…_0090.jpg` Bild 90, nie die Signatur 52. Das gilt auch für eine einzelne Datei;
  - die Reihenfolge: die einzige Zahl im Namen; die einzige, die ohne die im ganzen Ordner gleichen Zahlen bleibt; ein
    solcher Zähler am Ende; die Zahl, die sich zwischen den Dateien ändert; die einzige gesuchte Zahl; der einzige mit
    Nullen aufgefüllte Zähler; die letzte Zahl vor der Endung (kein Jahr, wenn die gesuchten Bilder nicht
    bekannt sind);
  - Dateien, die vorher liegen blieben, werden bei der nächsten Übernahme genommen. Ein früher unter falscher Nummer
    übernommenes Bild wird nicht von selbst umnummeriert; das korrigiert `strom media renumber` ([R9.5.1](#R9.5.1)).

<!-- zdroj: research:src/commands/tasks.ts:1041 task wait (--images, folder) · src/core/media.ts:117 inboxFolderFor · src/core/inboxwait.ts:25 SETTLE_MS · src/core/inboxwatch.ts:1-8 (30 s) · src/commands/media.ts:141-180 wakeWaiting · src/core/live.ts waiting/<T> answer, PUT /media (X-Strom-Task, X-Strom-Image, 409 waiting.image-same) · src/commands/media.ts:403-478 (same sha under its number → 200 same: true, added []; another number/book → 409 waiting.image-same) · src/core/waiting.ts actionsOf, archiveGroup · src/core/waitkind.ts waitGroupOf (repo: before archive:, host:) · assets/method/waiting.md "Images saved by hand" (the one exception, 7bd55fa1) · assets/method/reading.md · src/commands/guide.ts rule 7 · src/agents/files.ts:80-95 · CHANGELOG.cs.md 1.27.0 · app:CHANGELOG.cs.md 3.23.0 · src/research-waiting.ts:216-272 (actions, order), :448-488 assignImages · src/research-waiting-write.ts:532 WAITING_ANSWER_MAX · src/ui/research-overview-ui.ts:698-812 group head · src/strings.ts live.waitingTask · 1.33.0: research:bfa01a34 src/commands/media.ts media view (snímek, na který úkol čeká: kdo a další krok) · research:dddeb8a6 src/core/media.ts copyless (COPY_WORD copy/kopie/kopia/…, COPY_PAREN, COPY_BARE jen za číslem), namedByNumber · src/core/inboxwait.ts numberFiles (pořadí jen bez souboru pojmenovaného samým číslem; times .jp2 i u čekajících), bookTimes · src/commands/media.ts registerImages clashed, takeFiles (kolize → rename `${f}.same-as-${same}`, jinak leží; SetAside), asideLine (live.log, výpis ⚠, aside v JSON) · research:18fd10ec COPY_BARE \p{Nd}+\p{L}? („33a 2.jpg“) · CHANGELOG.cs.md 1.35.0 (research:e263eacb) · 1.37.0: research:62e335eb src/core/inboxwait.ts (000.jpg leží, akty jako záznamy, cizí jména v pořadí složky po STROM_INBOX_QUIET_MS 20 min, část snímků po tichu), 7a2a04cc src/core/media.ts findPart, 6fee0f71 (7a podle obsahu v každém převzetí i media add --inbox <složka>; soubor ležící schválně řečen jednou; místní čas) · src/core/media.ts (číslo kdekoli v názvu) · assets/method/waiting.md (sken na hranici jednou) · CHANGELOG.cs.md 1.37.0 · dirigent:spec/141 K1.1–K1.6, K2.2 · 1.40.0: research:1.40.0 (e290bd89) src/core/inboxwait.ts readNumbers (pravidla 1–7: stejné číslo na svém místě ve všech názvech nikdy, čítač s nulami na konci před chtěným číslem) · test/unit/image-numbers.test.ts · CHANGELOG.cs.md 1.40.0 · K064 -->

<a id="R9.7"></a>
## R9.7 Automatische Sitzung und Chat

Die Regeln der Archive sind in beiden gleich. Sie unterscheiden sich darin, wer dabei ist und was an einer Grenze
geschieht.

| | Automatische Sitzung (`strom run`, App, nächtlicher Lauf) | Chat mit dem Agenten |
|---|---|---|
| Chrome | nach der Aufgabe ([R9.4.1](#R9.4.1)) | nach der Einstellung `agent.browser` |
| Frage des Agenten an den Menschen | keine (AskUserQuestion aus) | ja |
| Umschalten des Browsers | aus | erlaubt |
| mehr als 30 Anfragen an eine Website | abgelehnt | strom fragt einmal pro Sitzung und Website |
| Erlaubnis eines Archivs | niemand ist dabei: der Befehl schlägt fehl, der Agent erfasst eine Aufgabe für den Menschen und geht einen anderen Weg | Systemfenster für den Menschen, nur wo das System es zeigt |
| Bilder, die der Agent nicht bekommt | die Aufgabe wartet auf Bilder, die Sitzung macht mit einer anderen Aufgabe weiter | dasselbe; der Mensch kann die Bilder sofort speichern, und der Agent übernimmt sie mit dem Befehl |

- **Grenzen:** der Agent schreibt nie an Stelle des Menschen: weder die Erlaubnis noch die Antwort auf das Prüfen
  einer Seite noch die Antwort auf ein Warten. Im Chat bleiben sie genauso dem Menschen vorbehalten.
- **Bedienung:** siehe [R7](R7-when-the-agent-works.md) (wann und wie lange eine Sitzung läuft).
- **Gilt seit:** Forschung 1.14.0. Der Browser des Agenten seit 1.27.0.

<!-- zdroj: research:src/runners/claude.ts RUN_DISALLOWED · src/core/web.ts WEB_PER_HOST (STROM_NONINTERACTIVE) · src/cli/context.ts:253 requireHuman (run: task for the person) · src/core/connector.ts sessionBrowser, agentBrowser · src/commands/start.ts:244 -->

<a id="R9.8"></a>
## R9.8 Was mit einer Aufgabe geschieht: eine Tabelle

Eine Aufgabe braucht Bilder eines Buches aus einem bestimmten Archiv. Die Zeile wird nach Archiv und Erlaubnis
gewählt. Die Zeilen mit der Erlaubnis „keine“ gelten für eine Forschung neuer als 1.46.0 mit der üblichen Einstellung
`archive.way`; bis Forschung 1.46.0 wartet die Aufgabe auf die Erlaubnis oder auf die Bilder. Wo die Tabelle
„Claude + Chrome“ sagt, ist Claude Code mit der Erweiterung Claude in Chrome und mit laufendem Chrome gemeint.

| Archiv | Erlaubnis | Agent | Was der Agent tut | Wie die Aufgabe endet |
|---|---|---|---|---|
| erlaubt | nicht nötig | beliebig | Downloader: Katalog und Bilder im Tempo des Dienstes; ohne Downloader baut der Agent einen | Bilder in der Forschung, Lesen ([R8](R8-reading-scans.md)) |
| eingeschränkt oder unbekannt | keine | beliebig | der Standardweg: langsam über den Downloader oder über den bereiten Browser des Agenten, sonst von Hand ([R9.2](#R9.2)) | Bilder in der Forschung; von Hand wartet sie auf Bilder; wo nur der Mensch helfen kann, eine Frage je Archiv ([R6.3.1](R6-awaiting-action.md#R6.3.1)) |
| eingeschränkt oder unbekannt | langsam | beliebig | Bilder über den Downloader im Tempo eines Menschen | Bilder in der Forschung |
| eingeschränkt oder unbekannt | über den Browser | Claude + Chrome | Downloader auf dem Weg über den Browser | Bilder in der Forschung |
| nur über den Browser | über den Browser | Claude + Chrome, oder Codex im Terminal mit bestätigtem Hook von strom und dem Skill seines Browser-Plugins | `strom media save`, Bild für Bild, auch der Bereich, den die Aufgabe braucht, im Tempo von [R9.5.3](#R9.5.3) | Bilder in der Forschung, die Aufgabe kehrt zurück |
| nur über den Browser | über den Browser | Claude Code, kein Browser verbunden | `task wait --browser none` | wartet auf den Browser des Agenten, kehrt von selbst zurück ([R6.2.3](R6-awaiting-action.md#R6.2.3)); ab Forschung 1.49.0 wird sie auch von selbst erneut versucht, und strom fragt den Menschen erst nach dem letzten Versuch ([R6.7.5](R6-awaiting-action.md#R6.7.5)) |
| nur über den Browser | über den Browser | Claude Code, mehrere Browser, keiner auf diesem Computer | `task wait --browser "A\|B"` | wartet darauf, dass der Mensch den Browser wählt ([R6.2.3](R6-awaiting-action.md#R6.2.3)) |
| nur über den Browser | keine | Claude + Chrome, oder Codex im Terminal mit bestätigtem Hook von strom und dem Skill seines Browser-Plugins | der Standardweg: wie mit der Erlaubnis über den Browser | Bilder in der Forschung, die Aufgabe kehrt zurück |
| nur über den Browser | beliebig | ein Agent, dessen Browser strom nicht überwacht, oder ohne Erweiterung | nichts im Archiv; `task wait --images` | wartet auf Bilder, der Mensch speichert sie |
| nur über den Browser | nur von Hand | beliebig | nichts; `task wait --images` | wartet auf Bilder, der Mensch speichert sie |
| nur von Hand, verbotener Pfad `/`, Bildserver ganz geschlossen | keine Erlaubnis öffnet es | beliebig | nichts; `task wait --images` | wartet auf Bilder, der Mensch speichert sie |
| verboten, hat den Client abgelehnt | keine Erlaubnis öffnet es | beliebig | nur die Seite der Bedingungen und robots.txt; ein anderer Weg | Suche unklar; ist die Quelle nötig, Seite prüfen ([R6.2.2](R6-awaiting-action.md#R6.2.2)) |

- **Grenzen:** der Abruf von Seiten einer Website (Katalog, Beschreibung eines Buches) richtet sich nach
  [R9.3](#R9.3), unabhängig von den Bildern.
- **Gilt seit:** Forschung 1.27.0. Zeilen mit `--browser` ab Forschung 1.39.0.

<!-- zdroj: research:src/core/terms.ts:789-803 allows · src/core/webgate.ts webGate, browserGate · src/core/browserhelp.ts agentBrowserAdvice, browserHelps · src/commands/media.ts:1206 media save · src/commands/tasks.ts:1041 task wait -->

<a id="R9.8.1"></a>
### R9.8.1 Ablauf einer Aufgabe, die auf Bilder wartet

1. Eine **offene** Aufgabe braucht Bilder des Buches B….
2. Darf der Downloader sie laden ([R9.8](#R9.8)), werden sie geladen, und die Aufgabe geht mit dem Lesen weiter. Ende.
3. Sonst setzt der Agent `strom task wait T… --images B…:40-45`. Die Aufgabe ist im Zustand **wartet**, in Was
   wartet unter dem Namen des Archivs, mit einem Ordner in `inbox/`.
4. Mit der Erlaubnis **über den Browser** oder auf dem Standardweg und mit Claude + Chrome (oder mit Codex im Terminal
   mit bestätigtem Hook von strom und dem Skill seines Browser-Plugins, [R12.5](R12-where-the-agent-works.md#R12.5))
   speichert der Agent die Bilder selbst ([R9.5](#R9.5)) und übernimmt sie. Ab Forschung 1.37.0 wartet die Aufgabe
   inzwischen nicht auf den Menschen und steht nicht in Was wartet; an den Menschen geht nur ein vom Browser
   zurückgehaltenes Bild oder ein durch das Ende der Sitzung angehaltenes Speichern.
5. Sonst speichert der Mensch die Bilder in den Ordner oder sendet sie aus der App (**Bilder hinzufügen**)
   ([R9.9](#R9.9)).
6. Übernahme: die Brücke sofort, sonst der Start der nächsten Sitzung oder der Befehl
   `strom media add --inbox --waiting`.
7. Sind alle Bilder da, ist die Aufgabe wieder **offen** in der Warteschlange, mit einer Notiz, was gekommen ist.
   Fehlen einige, wartet sie weiter, und Was wartet zeigt, welche fehlen (zurück zu Schritt 5).
8. Jederzeit dazwischen: eine Antwort des Menschen (in der App oder `strom task wake T… --answer`) bringt die Aufgabe
   mit der Antwort zurück. Die Erlaubnis **langsam** oder **über den Browser** bringt die Aufgaben zurück, die auf das
   Archiv warten und im Ordner noch nichts haben.

- **Gilt seit:** Forschung 1.27.0, Strom-App 3.23.0
- **Ab Forschung 1.37.0:** eine Aufgabe, die wegen des Browsers des Agenten an den Menschen ging (zurückgehaltene
  Downloads, angehaltenes Speichern) oder auf Aufnahmen eines Buchs wartet, zu dem der Browser des Agenten darf, gibt
  der Mensch an den Agenten zurück, sobald das Hindernis weg ist ([R6.7.3](R6-awaiting-action.md#R6.7.3)); die
  Aufgabe kommt sofort an die Reihe und zurück zu Schritt 4.
- **Ab Forschung 1.49.0 (Schritt 4):** ein zurückgehaltenes Bild geht nicht sofort an den Menschen. Die Aufgabe wird
  zurückgestellt und erneut versucht; auf den Menschen wartet sie erst nach dem letzten Versuch
  ([R6.7.5](R6-awaiting-action.md#R6.7.5)).

<!-- zdroj 1.49.0: research:43ad920c, c1e80a1b src/core/saveagain.ts -->
<!-- zdroj: research:src/commands/media.ts:141 wakeWaiting · src/core/archivewait.ts:188 wakeForArchive · src/core/inboxwatch.ts · src/commands/session.ts takeWaiting · src/core/live.ts waiting answer · 1.37.0: research:81de7cdb src/core/waiting.ts savedByAgentNow -->

<a id="R9.9"></a>
## R9.9 Was der Mensch tut

Schritte bei einer Aufgabe, die auf Bilder eines Archivs wartet, wohin der Agent nicht darf:

1. **Finden:** App: **Wartet auf Bearbeitung** (Gruppe nach Archiv). Terminal: Menü **Was wartet (n)** oder
   Statuszeile **Wartet: N**. Der Eintrag nennt das Buch, die Nummern der Bilder und was dafür fehlt.
2. **Den Weg entscheiden:**
   - mit Claude Code und der Erweiterung Claude in Chrome oder mit Codex im Terminal mit bestätigtem Hook von strom
     und dem Skill seines Browser-Plugins ([R12.5](R12-where-the-agent-works.md#R12.5)) lässt sich dem Archiv die Erlaubnis **über den Browser**
     geben (App: der Link **Erlaubnis…** im Hinweis beim Eintrag, Terminal `strom allow archive <Website> --way
     browser`). Die Aufgabe kehrt zurück, und der Agent speichert die Bilder selbst ([R9.5](#R9.5));
   - sonst, oder bei einem Archiv nur von Hand, die Bilder von Hand speichern (die nächsten Schritte).
3. **Das Buch öffnen** im Browser auf der Website des Archivs, mit Anmeldung und der Prüfung auf einen Menschen, wo
   das Archiv sie verlangt.
4. **Die Bilder speichern** mit den Nummern, die der Eintrag nennt, als JPEG, benannt nach der Nummer des Bildes
   (`40.jpg`, `41.jpg`), in den Ordner der Aufgabe (**Ordner öffnen** in der App, **Den Ordner öffnen** im Terminal).
   Oder sie in der App am Computer über **Bilder hinzufügen** hinzufügen (auch durch Ziehen auf den Eintrag); die
   Nummer des Bildes nimmt die App aus dem Dateinamen, sonst vergibt sie sie der Reihe nach.
5. **Fertig:** mit der Brücke zur App werden die Bilder von selbst übernommen; sonst bei der nächsten Sitzung oder
   sofort mit `strom media add --inbox --waiting`. Fehlen einige, sagt es Was wartet.
6. **Es geht nicht:** eine Antwort in Worten (App **Antworten**, Terminal `strom task wake T… --answer "<was>"`) bringt
   die Aufgabe mit der Antwort zurück, z. B. dass das Buch nicht online ist.

- **Grenzen:** Erlaubnis, Antwort und das Speichern der Bilder gehören nur dem Menschen; der Agent tut sie nicht an
  seiner Stelle ([R6.6](R6-awaiting-action.md#R6.6)).
- **Bedienung:** App: Wartet auf Bearbeitung. Terminal: Was wartet, `strom allow archive`,
  `strom media add --inbox --waiting`.
- **Gilt seit:** Forschung 1.27.0, Strom-App 3.23.0

<!-- zdroj: research:assets/method/waiting.md "Images saved by hand" · src/core/waiting.ts actionsOf · src/core/browserhelp.ts personBrowserNote · app:CHANGELOG.cs.md 3.23.0 -->

<a id="R9.10"></a>
## R9.10 Beispiele

Stufen und Grenzen stammen aus der Liste der Archive der Forschung 1.27.0, DigiArchiv SOA Třeboň aus der Forschung
1.28.0, BLHA aus der Forschung 1.35.0, APERTUS und Arcinsys Niedersachsen aus der Forschung 1.42.0. Die Familie
Horák ist erfunden.

<a id="R9.10.1"></a>
### R9.10.1 Moravský zemský archiv (Acta Publica)

- Archiv: eingeschränkt, nur über den Browser eines Menschen, Tempo mindestens 4 s. Die Volkszählungsbögen
  (`/scitacioperaty/`) sind nach dem Archiv nur zum Ansehen: ein verbotener Pfad, auch nicht der Browser des Agenten;
  das Bild speichert der Mensch.
- Aufgabe: die Taufe von Marie Horáková in einer Matrik in Acta Publica. Weder der Downloader noch ein Webabruf kommt in
  das Archiv.
- Mit Claude Code, der Erweiterung, auf dem Standardweg ([R9.2](#R9.2)) oder mit der Erlaubnis **über den Browser**:
  der Agent öffnet das Bild und speichert es mit `strom media save`, im Tempo eines Menschen (10 s; das Tempo des
  Archivs von 4 s ist die untere Grenze). Die Aufgabe kehrt zurück, sobald sie alle Bilder hat.
- **Ab Forschung 1.39.0:** auch den Bereich, den die Aufgabe braucht (zum Beispiel 14 Bilder eines Eintrags über
  mehrere Seiten), speichert der Agent selbst, Bild für Bild: mindestens 5 s zwischen den Bildern mit zufälligem
  Zuschlag, höchstens 20 hintereinander und dann 3 Minuten Pause, höchstens 120 pro Stunde ([R9.5.3](#R9.5.3)). Nach
  der Stundengrenze macht der Agent später weiter; die Aufgabe geht nicht an den Menschen.
- Mit einem anderen Agenten oder mit der Wahl **nur von Hand** (bis Forschung 1.46.0 auch ohne Erlaubnis): die Aufgabe
  wartet auf Bilder; Was wartet sagt, womit der Agent sie selbst speichern würde.
- Einen früher für dieses Archiv gebauten Downloader lehnt strom vor jeder Anfrage ab, auch seinen Test. Eine frühere
  Erlaubnis „langsam“ bleibt gespeichert, aber Bilder gehen nicht mehr über den Downloader.
- **Gilt seit:** Forschung 1.27.0

<!-- zdroj: research:assets/archives.json mza.cz (restricted, browserOnly, pace 4000, disallow /scitacioperaty/) · CHANGELOG.cs.md 1.27.0 (Acta Publica) -->

<a id="R9.10.2"></a>
### R9.10.2 Zemský archiv v Opavě (digi.archives.cz)

- Archiv: nur von Hand, nur über den Browser eines Menschen. robots.txt schließt die ganze Website allen Robotern,
  und die Seiten schützt eine Prüfung, ob ein Mensch am Computer ist. Der Bildbetrachter nimmt seine Bilder vom
  Bildserver images.archives.cz, den robots.txt ebenfalls ganz schließt. Kein Downloader führt zum Archiv. Genauso
  steht es um den digitalen Lesesaal des SOA Litoměřice (digi.soalitomerice.cz, Bilder von images.soalitomerice.cz).
- Die Erlaubnis **über den Browser** lässt sich hier nicht geben: `strom allow archive digi.archives.cz --way
  browser` wird abgelehnt, die App bietet den Link **Erlaubnis…** nicht an, und `strom media save` speichert das
  Bild nicht. Der Browser des Agenten würde den geschlossenen Bildserver um jedes Bild bitten.
- Aufgabe: die Trauung von Marie Vlková. Der Agent setzt `strom task wait T… --images B…:12-13`.
- Der einzige Weg ist das Warten auf Bilder: Was wartet in der App zeigt die Aufgabe unter dem Namen des Archivs mit
  einem Ordner. Der Mensch öffnet das Buch in seinem Browser, speichert die Bilder 12 und 13 (`12.jpg`, `13.jpg`)
  über **Ordner öffnen** oder fügt sie über **Bilder hinzufügen** hinzu. Die Aufgabe kehrt zurück.
- **Gilt seit:** Forschung 1.27.0

<!-- zdroj: research:assets/archives.json digi.archives.cz, digi2.archives.cz, digi.soalitomerice.cz (manual, browserOnly, quoteFrom robots, imagesFrom images.archives.cz / images.soalitomerice.cz; commit 69902466) · src/core/terms.ts allows (browserOnly + manual) · src/commands/archives.ts:676-680 (manual/forbidden: no permission) · src/core/browserhelp.ts browserHelps, treeBrowserArchives (never by hand only) · test/cli/media-save.test.ts (digi.archives.cz) · CHANGELOG.cs.md 1.27.0 -->

<a id="R9.10.3"></a>
### R9.10.3 eBadatelna SOA Praha

- Archiv: nur von Hand, nur über den Browser eines Menschen; robots.txt sperrt KI-Werkzeuge namentlich.
- Die Aufgabe wartet immer auf Bilder, die der Mensch speichert. Eine Erlaubnis öffnet das nicht; weder der Browser
  des Agenten noch ein Webabruf darf dorthin.
- **Ab Forschung 1.38.0:** der Agent kennt die Grenzen des Archivs von einer IP-Adresse aus, gleich für einen
  Menschen und ein automatisiertes System (Antwort des Archivs vom 27. 11. 2026; die Maßnahmen können sich noch
  ändern): höchstens 2 Bilder pro Sekunde, höchstens ein ZIP-Paket gleichzeitig und höchstens 10 ZIP-Pakete in
  24 Stunden. Er hält sich daran und schlägt nie einen Weg darum herum vor (mehr Pakete am Tag, mehrere gleichzeitig,
  schnellere Bilder).
- **Gilt seit:** Forschung 1.27.0

<!-- zdroj: research:assets/archives.json ebadatelna.soapraha.cz (manual, browserOnly, disallow /d/ /a/; 1.38.0: scope s limity, checked 2026-11-27; CHANGELOG.cs.md 1.38.0 „Agent se zorientuje“) · src/core/terms.ts allows (browserOnly + manual) -->

<a id="R9.10.4"></a>
### R9.10.4 Matricula

- Archiv: erlaubt (Bedingungen CC BY-NC-ND), der Bildserver ebenso. Die Liste der Archive verbietet einige Pfade
  (Suche, Blättern durch Seiten); sie bleiben geschlossen.
- Aufgabe: das Begräbnis von Marie Horáková in einer bayerischen Pfarrei. Der Downloader lädt nur die nötigen Bilder im
  Tempo des Dienstes, ohne Erlaubnis und ohne Warten. Ohne Downloader baut der Agent einen
  ([R8.2](R8-reading-scans.md#R8.2)).
- **Gilt seit:** Forschung 1.14.0

<!-- zdroj: research:assets/archives.json data.matricula-online.eu (allowed, disallow /*?pg=, /*/suchen), hosted-images.matricula-online.eu (allowed) -->

<a id="R9.10.5"></a>
### R9.10.5 Szukaj w Archiwach

- Archiv: eingeschränkt, nur über den Browser eines Menschen; die Website schützt ein Dienst gegen Roboter.
- Auf dem Standardweg ([R9.2](#R9.2)) oder mit der Erlaubnis **über den Browser** speichert der Agent sie mit
  Claude + Chrome selbst wie in [R9.10.1](#R9.10.1). Bis Forschung 1.46.0 wartet die Aufgabe ohne Erlaubnis auf
  Bilder.
- **Gilt seit:** Forschung 1.27.0

<!-- zdroj: research:assets/archives.json szukajwarchiwach.gov.pl (restricted, browserOnly) -->

<a id="R9.10.6"></a>
### R9.10.6 DigiArchiv SOA Třeboň

- Archiv: nur von Hand, nur über den Browser eines Menschen. Bedingungen auf der Startseite des DigiArchivs (`/Uvod`):
  „Snímky jsou poskytnuty pouze za účelem on-line prohlížení v DigiArchivu SOA v Třeboni, jejich kopírování,
  distribuování, prodávání, využití v jiných projektech a na jiných stránkách je zakázáno.“ (Die Bilder werden nur
  zum Online-Ansehen im DigiArchiv des SOA in Třeboň bereitgestellt; ihr Kopieren, Verbreiten, Verkaufen und ihre
  Nutzung in anderen Projekten und auf anderen Seiten ist verboten.) Der Server lehnt die Anfragen von strom ab
  (403), nach dem Archiv absichtlich.
- Das Archiv hat bestätigt: der Mensch darf von Hand nur ausgewählte Bilder speichern, nie das ganze Buch oder einen
  wesentlichen Teil davon. Werkzeuge zum Herunterladen sind nicht erlaubt, auch nicht der Browser des Agenten.
- Aufgabe: der Eintrag von Marie Horáková in einer Matrik im DigiArchiv. Die Aufgabe wartet immer auf Bilder, die der
  Mensch auswählt und speichert. Eine Erlaubnis öffnet das nicht; weder der Downloader noch ein Webabruf noch der
  Browser des Agenten darf dorthin.
- Zitation: der dauerhafte Link auf ein Bild ist die Adresse seiner Seite `https://digi.ceskearchivy.cz/<Buch>/<Bild>`
  oder **Odkaz na snimek** (Link auf das Bild) im Panel **POPIS**.
- **Gilt seit:** Forschung 1.28.0

<!-- zdroj: research:assets/archives.json digi.ceskearchivy.cz (manual, browserOnly, terms https://digi.ceskearchivy.cz/Uvod, quote, robots 403, scope, checked 2026-11-05), www.ceskearchivy.cz (stejné terms/quote) · src/core/terms.ts allows (browserOnly + manual) · CHANGELOG.cs.md 1.28.0 · znalosti/archivy-cz.md „SOA v Třeboni (DigiArchiv)“ (odpověď archivu 5. 11. 2026) · commit 805b871d -->

<a id="R9.10.7"></a>
### R9.10.7 Brandenburgisches Landeshauptarchiv (BLHA)

- Archiv: eingeschränkt, nur über den Browser eines Menschen. Es betrifft die Kirchenbuchduplikate (Rep. 5KB) im
  Online-Zugang des Archivs (blha-recherche.brandenburg.de); die Bilder kommen vom Bildserver
  blha-digi.brandenburg.de. Robots.txt schließt die ganze Website, daher führen weder die eigenen Anfragen von strom
  noch der Downloader dorthin.
- Das Archiv hat am 18. 11. 2026 geantwortet (das wörtliche Zitat steht in der Liste): ein Mensch darf in seinem
  Browser einzelne Bilder in menschlichem Tempo speichern und sie vom KI-Assistenten auf seinem Computer lesen
  lassen; die Bilder stehen unter der Lizenz CC-0. Höchstens zwei Anfragen gleichzeitig. Nie eine Suche in der
  Datenbank des Archivs, nie ein ganzes Buch.
- Aufgabe: die Taufe von Anna Vlková in einem Kirchenbuchduplikat. Mit Claude Code, der Erweiterung, auf dem
  Standardweg ([R9.2](#R9.2)) oder mit der Erlaubnis **über den Browser** öffnet der Agent den Viewer des Buchs, geht
  zum Bild und speichert das angezeigte mit `strom media save`, im Tempo eines Menschen (10 s; ab Forschung 1.39.0 im
  Tempo des Browsers des Agenten, [R9.5.3](#R9.5.3)). Die Adresse des Viewers nennt das Bild nicht.
- Mit einem anderen Agenten oder mit der Wahl **nur von Hand** (bis Forschung 1.46.0 auch ohne Erlaubnis): die Aufgabe
  wartet auf Bilder; Was wartet sagt, womit der Agent sie selbst speichern würde.
- Buch: die Liste hat beim Archiv keine Angabe zum ganzen Buch, daher werden nur die benötigten Bilder angeboten
  ([R6.8.1](R6-awaiting-action.md#R6.8.1)).
- Zitation: „BLHA, Rep. 5KB Nr. <n>“, wobei n die Nummer des Buchs aus der Signatur „5KB <n>“ ist, mit der Nummer
  des Bilds im Buch.
- **Gilt seit:** Forschung 1.35.0

<!-- zdroj: research:465c54ea assets/archives.json blha-recherche.brandenburg.de (restricted, browserOnly, terms robots.txt, quoteFrom reply, replied 2026-11-18, robots Disallow / zrušeno odpovědí pro jednotlivé snímky, nejvýš 2 požadavky, imagesFrom blha-digi.brandenburg.de, scope: nikdy prohledávání databáze ani celá kniha, adresa prohlížeče snímek nejmenuje, citace „BLHA, Rep. 5KB Nr. <n>“; bez wholeBook), blha-digi.brandenburg.de (restricted, IIIF, po jednom), blha.brandenburg.de (unknown, pace 10 s) · src/core/net.ts HUMAN_PACE 10 s · src/commands/archives.ts paceFor · src/core/terms.ts allows (browserOnly + restricted) · src/core/books.ts downloadOf (bez údaje range) · CHANGELOG.cs.md 1.35.0 (BLHA podle odpovědi z 18. 11. 2026) · commit d013df1c -->

<a id="R9.10.8"></a>
### R9.10.8 APERTUS (Landesarchivverwaltung Rheinland-Pfalz)

- Archiv: erlaubt. Es betrifft die Personenstandsregister und Namensverzeichnisse, die das Archiv online gestellt hat
  (Register älter als 130 Jahre), auf apertus.rlp.de.
- Das Archiv hat am 7. 12. 2026 geantwortet (das wörtliche Zitat steht in der Liste): die Bilder in APERTUS darf jeder
  öffnen, empfohlen wird ein mäßiges Tempo; sie auf dem eigenen Computer zu speichern und vom KI-Assistenten lesen zu
  lassen, ist erlaubt. Eine Zahl für das Tempo hat das Archiv nicht genannt, daher gilt das langsame Standardtempo
  von strom, Bild für Bild. Bilder von Quellen, die jünger als 150 Jahre sind, lassen sich nur mit Zustimmung des
  Archivs veröffentlichen.
- Aufgabe: die Geburt von Josef Horák in einem rheinischen Personenstandsregister. Der Downloader lädt die nötigen
  Bilder im Tempo des Archivs, ohne Erlaubnis; ohne Downloader baut der Agent einen
  ([R8.2](R8-reading-scans.md#R8.2)).
- Buch: die Bedingungen erlauben, das ganze Buch herunterzuladen ([R6.8.1](R6-awaiting-action.md#R6.8.1)).
- Zitation: APERTUS hat einen dauerhaften Link nur bei einem Eintrag, nie bei einem Bild. Jede Zitation eines Bilds
  nennt daher den dauerhaften Link des Eintrags (`https://apertus.rlp.de/index.php?PLINK=1&ID=…`) und den Dateinamen
  des Bilds (`PStA_…`), wie es die Antwort des Archivs angibt.
- **Gilt seit:** Forschung 1.42.0 (Antwort des Archivs)

<!-- zdroj: research:3cca355f assets/archives.json apertus.rlp.de (allowed, quoteFrom reply, replied 2026-12-07, robots none (404), scope: matriky a rejstříky online (starší 130 let), po jednom mírným tempem (bez čísla: pomalé výchozí), uložení a čtení AI asistentem dovoleno, zveřejnění snímků mladších 150 let se souhlasem archivu, citace permalink záznamu + název souboru PStA_…; wholeBook allowed from terms) · CHANGELOG.cs.md 1.42.0 -->

<a id="R9.10.9"></a>
### R9.10.9 Arcinsys Niedersachsen und Bremen

- Archiv: Stufe unbekannt, also wie eingeschränkt ([R8.2](R8-reading-scans.md#R8.2)). Es betrifft die Findmittel der
  niedersächsischen und bremischen Archive und einen Teil ihrer Digitalisate (bremische Personenstandsregister
  1811–1875 und ab 1874/76, Stammtafeln, Passregister), einen Eintrag und ein Bild nach dem anderen, im langsamen
  Standardtempo von strom.
- Das Niedersächsische Landesarchiv hat am 1. 12. 2026 geantwortet (das wörtliche Zitat steht in der Liste): seine
  Digitalisate stehen in der Regel unter der Lizenz Public Domain Mark 1.0 und dürfen kostenlos heruntergeladen,
  weiterverwendet und weitergegeben werden; der Katalog steht unter CC0 1.0. Eine beim Bild angegebene Lizenz
  (Urheberrecht oder ein anderes Recht) hat Vorrang. Tempo und automatisches Öffnen erwähnt die Antwort nicht.
- Die Antwort gilt nur für das Niedersächsische Landesarchiv, nicht für die Bilder des Staatsarchivs Bremen im selben
  Arcinsys; ihre Lizenz ist bei jedem Bild angegeben.
- Zitation: immer die Archivsignatur, im Internet der Link aus **Verlinken** bei der Beschreibung des Eintrags (für
  registrierte Nutzer von Arcinsys).
- **Gilt seit:** Forschung 1.42.0 (Antwort des Archivs)

<!-- zdroj: research:3cca355f assets/archives.json arcinsys.niedersachsen.de (level unknown, quoteFrom reply, replied 2026-12-01, robots Sitemap only, scope: pomůcky a část digitalizátů Dolního Saska a Brém, po jednom, pomalé výchozí tempo; odpověď bez tempa a automatického otevírání; katalog CC0 1.0, snímky zpravidla Public Domain Mark 1.0, licence u snímku má přednost; citace signaturou, na internetu odkaz „Verlinken“; jen NLA, ne Staatsarchiv Bremen) · CHANGELOG.cs.md 1.42.0 -->

<a id="R9.12"></a>
## R9.12 Volkszählungen als Quelle

Eine Volkszählung verzeichnet einen Haushalt in einem Jahr: wer im Haus wohnte, welche Beziehung er zum
Haushaltsvorstand hatte, Alter oder Geburtsjahr, oft Geburtsort, Heimatgemeinde und Beruf. Die Forschung nutzt
Volkszählungen nur, wenn der Mensch sie für die Forschung einschaltet.

- **Prüft der Code:**
  - die Wahl `census` (**Volkszählungen in dieser Forschung**) ist in der Grundeinstellung aus. Eine nicht gesetzte
    Wahl bedeutet aus, auch bei früher angelegten Forschungen;
  - die Wahl gilt für alle Forschungen auf diesem Computer, oder mit `--for-tree` nur für eine. Der Wert der Forschung
    hat in beide Richtungen Vorrang (ein und aus). Das Menü im Terminal und die Strom-App schreiben den Wert der
    Forschung. Weder eine Umgebungsvariable noch ein Schalter eines Befehls ändert die Wahl;
  - einschalten darf sie nur der Mensch: im Menü, in seinem Terminal oder mit dem Schalter in der Strom-App
    ([S4.4.10](S4-research-from-the-app.md#S4.4.10)). Startet der Agent im Gespräch das Einschalten, fragt ein
    Systemfenster den Menschen. Ohne Fenster (selbstständige Arbeit des Agenten) lehnt strom das Einschalten ab und
    sagt dem Agenten, er solle Volkszählungen vorschlagen ([R9.12.1](#R9.12.1)). Ausschalten darf jeder, ohne Frage;
  - eingeschaltet: Aufgaben der Volkszählungen lassen sich anlegen (`strom task add … --census <jahr>[:<haus>]`), und
    der Agent bekommt bei ihnen die Seite der Methodik über Volkszählungen und die Liste der Volkszählungen, die strom
    kennt ([R9.12.2](#R9.12.2));
  - ausgeschaltet: eine Aufgabe der Volkszählungen lässt sich nicht anlegen (die Ablehnung sagt, wie Volkszählungen
    vorzuschlagen sind), die Seite `strom guide census` gibt strom nicht heraus, und die Aufgaben der Volkszählungen
    sind zurückgestellt ([R9.12.4](#R9.12.4)). Eingetragene Ereignisse aus Volkszählungen bleiben;
  - das Strom-Archiv hat die Wahl im Menü nicht. Die Brücke lehnt sie im Strom-Archiv und in einer Forschung, die auf
    einen Agenten wartet, ab.
- **Warum:** die Kirchenbücher halten einzelne Ereignisse fest. Eine Volkszählung zeigt den ganzen Haushalt in einem
  Jahr, wohin die Familie zog und woher jemand kam, was die Kirchenbücher oft nicht sagen. Die meisten Archive zeigen
  Volkszählungen nur an, die Bögen liefert daher meist der Mensch als Bildschirmfoto.
- **Bedienung:** Terminal: Menü **Einstellungen** → **Sprache, Agent, Modell, was der Agent allein darf,
  Geschichten… (die Einrichtung)** → **Volkszählungen in dieser Forschung: …**. Zuerst ein Satz, was Volkszählungen
  bringen, dann die Frage **Volkszählungen in dieser Forschung einschalten?** oder **Volkszählungen in dieser
  Forschung ausschalten? Die zugehörigen Aufgaben werden zurückgestellt und kommen beim Einschalten zurück.** (Enter =
  nichts ändert sich). Befehl `strom config set census on|off [--for-tree]`, den geltenden Wert zeigt
  `strom config where`. App: [S4.4.10](S4-research-from-the-app.md#S4.4.10).
- **Gilt seit:** Forschung 1.36.0, App 3.31.0

<!-- zdroj: research:c7b117cd src/core/config.ts SETTINGS census (env "", tree: true, off|on), censusSwitch (strom.json oběma směry, jinak config uživatele; nenastaveno = off) · src/commands/setup.ts censusDecision (requireHuman: terminál člověka; agent → okno systému, bez okna NeedsConsentError s návodem census propose; STROM_FOR_APP bez okna; vypnutí bez dotazu), effective census off · src/commands/tasks.ts censusOrigin (--census <rok>[:<dům>], census.off s návodem) · src/commands/meta.ts guide census (census.off) · src/brief/brief.ts (podmínka census / census-off) · src/core/live.ts POST /census (409 census.archive) · research:5a73905e src/cli/menu-settings.ts censusLabel, censusStep (ui.settings.census.about, .on, .off; --for-tree; jen mimo archiv) · cs.json ui.settings.census* · assets/method/census.md (úvod) · test/cli/census.test.ts · CHANGELOG.cs.md 1.36.0 „Sčítání lidu“ · dirigent:spec/106-vyzkum-scitani-lidu Proč, K1.1–K1.4, rozhodnutí 19. 11. a 20. 11. M2 -->

<a id="R9.12.1"></a>
### R9.12.1 Vorschlag, Volkszählungen einzuschalten

Bei ausgeschalteten Volkszählungen darf der Agent sie dem Menschen vorschlagen, einmal je Forschung.

- **Prüft der Code:**
  - `strom census propose --why "…" [--person P…]` legt einen Eintrag in Was wartet an ([R6.2](R6-awaiting-action.md#R6.2))
    in der Sprache der Forschung: „Volkszählungen könnten der Forschung helfen: … Einschalten lassen sie sich in den
    Einstellungen dieser Forschung.“ (mit einer Person „Volkszählungen könnten bei … helfen: …“). Er wartet auf die
    Entscheidung: Volkszählungen einschalten oder nicht;
  - einen zweiten Vorschlag lehnt strom ab, wie auch immer der erste geendet hat (erledigt, abgebrochen, abgelehnt).
    Bei eingeschalteten Volkszählungen lehnt es jeden Vorschlag ab;
  - `--why` ist ein oder zwei Sätze in der Sprache der Forschung, höchstens 600 Zeichen, und darf den Menschen nicht
    ansprechen;
  - das Einschalten der Volkszählungen schließt den Vorschlag („Volkszählungen eingeschaltet“). Bei eingeschalteten
    Volkszählungen erscheint ein offener Vorschlag nirgends;
  - die Zusammenfassung der Sitzung, in der der Vorschlag entstand, nennt ihn mit dem Satz „Vorgeschlagen,
    Volkszählungen einzuschalten (T…).“;
  - der Vorschlag ist eine Aufgabe der Art **Sonstiges**, keine Aufgabe der Volkszählungen.
- **Nur Methodik:** ein Vorschlag nur an einer blinden Stelle, wo Volkszählungen helfen würden: Herkunft der Person
  unbekannt, eine Lücke zwischen Ereignissen aus den Kirchenbüchern. Nach dem Vorschlag arbeitet der Agent ohne
  Volkszählungen weiter und fragt nicht noch einmal.
- **Bedienung:** App: **Wartet auf Bearbeitung**. Terminal: Menü Was wartet, Einschalten in [R9.12](#R9.12).
- **Gilt seit:** Forschung 1.36.0

<!-- zdroj: research:5a73905e src/commands/census.ts census propose (census.on, census.proposed, census.addresses, --why max 600, state waiting, wait kind other, origin census:propose) · src/core/census.ts censusProposal, censusHidden · src/commands/setup.ts closeCensusProposal (census.propose.done) · src/commands/session.ts censusSummary (census.propose.session) · src/core/taskkind.ts (census:propose → other) · assets/method/core.md „Census records are off“ · cs.json census.propose.* · dirigent:spec/106 rozhodnutí 20. 11. M1 -->

<a id="R9.12.2"></a>
### R9.12.2 Wann und wo der Agent Volkszählungen sucht

Eine Aufgabe der Volkszählungen ist ein Haushalt in einem Jahr und einem Haus. Wo Volkszählungen zu suchen sind, sagt
dem Agenten die mit der Forschung gelieferte Liste der Archive.

- **Prüft der Code:**
  - das Briefing einer Aufgabe der Volkszählungen (nur bei eingeschalteten Volkszählungen) zählt die Volkszählungen aus
    der Liste der Archive auf: Jahre, Gebiet, Namensregister, wie der Haushalt gesucht wird, und der Weg für strom. Die
    Stufe und die Bedingungen des Archivs gelten wie bei jedem Eintrag ([R9.1](#R9.1)), und der Weg ist nie milder
    als die Stufe des Archivs;
  - Volkszählungen in der Liste der Archive (Forschung 1.36.0):

| Archiv | Jahre | Gebiet | Suche | Weg |
|---|---|---|---|---|
| Moravský zemský archiv (Acta Publica) | 1857, 1869, 1880, 1890, 1900, 1910, 1921 | Südmähren und Vysočina | Gemeinde, Straße; ohne Namensregister | von Hand: den Bogen speichert der Mensch ([R9.10.1](#R9.10.1)) |
| SOA Třeboň (DigiArchiv) | wie MZA | Südböhmen | Gemeinde | von Hand |
| Východočeské archivy (ARON) | wie MZA | Ostböhmen | Gemeinde; ohne Namensregister | der Agent selbst |
| FamilySearch | wie MZA | ausgewählte Orte | Gemeinde | nur Link und Aufgabe für den Menschen |
| Archiv hlavního města Prahy | 1869, 1880, 1890 | Praha | – | von Hand |
| MyHeritage | 1900, 1910, 1921 | Tschechien | Name (Namensregister) | von Hand |
| Archiv města Brna | 1850, 1857, 1870, 1880, 1890, 1900, 1921 | Brno | Name, Haus (Namensregister) | langsam, ein Eintrag nach dem anderen |
| Archiv města Ostravy | nicht angegeben | Ostrava | – | langsam, ein Eintrag nach dem anderen |

- **Nur Methodik:**
  - **wann:** Herkunft der Person unbekannt (Taufe dort, wo sie lebte, nicht gefunden), eine Lücke zwischen
    Ereignissen aus den Kirchenbüchern (Umzug, anderswo gestorbene Kinder, zweite Heirat), oder ein Haus, bekannt aus
    Taufe, Heirat oder Begräbnis in einem Jahr nahe dem Jahr der Volkszählung;
  - nur Menschen, zu denen der Stammbaum führt (nichts außerhalb des Stammbaums), nie lebende. Eine Aufgabe je
    Haushalt, Jahr und Haus, nie je Person;
  - **wo:** die Volkszählung der Gemeinde und des Jahres im Katalog des Archivs mit einer Suche, nie durch
    Durchgehen von Nummern. Darin das Haus nach der Nummer; wo es ein Namensregister gibt, nach dem Namen suchen und
    die Hausnummer prüfen. Nie Hausnummern durchgehen und nie Menschen suchen, die der Stammbaum nicht braucht;
  - ein Archiv, das Volkszählungen nur anzeigt: die Aufgabe wartet auf den Menschen, mit der Adresse der Volkszählung
    der Gemeinde und dem, was zu speichern ist („Gemeinde, Jahr, Hausnummer: der ganze Bogen, beide Seiten“), oder
    auf Bilder eines Buchs ([R9.6](#R9.6)). Ein Bogen, der größer als ein Bildschirm ist, kommt in Teilen;
  - nicht gefunden (Volkszählung der Gemeinde verloren, Haus fehlt, Familie anderswo): eine negative Suche mit dem,
    was genau durchgesehen wurde, und der Agent kehrt nicht dazu zurück.
- **Bedienung:** Terminal: `strom task add … --census <jahr>:<haus>`, `strom task wait T… --kind web --url <adresse>
  --on "…"` oder `--images B…:<nummern>`, `strom search add … --result negative`.
- **Gilt seit:** Forschung 1.36.0

<!-- zdroj: research:5a73905e assets/archives.json census (years, area, nameIndex, search, how, says, checked 2026-11-04 až 2026-11-20: mza.cz by-hand, digi.ceskearchivy.cz by-hand, aron.vychodoceskearchivy.cz agent, familysearch.org link, digi.ahmp.cz by-hand, myheritage.com by-hand, digiarchiv.brno.cz slow, badatelna.ostrava.cz slow bez let), censusDays · src/core/census.ts censusHoldings · src/brief/brief.ts (oddíl census jen pro úkol sčítání při zapnutí) · src/core/assets.ts methodFor (census.md) · test/unit/known-terms.test.ts (how nikdy mírnější než úroveň) · assets/method/census.md „When“, „Where“ · dirigent:spec/106 K2.1–K2.4 -->

<a id="R9.12.3"></a>
### R9.12.3 Ein Haushalt: ein gemeinsames Ereignis

`strom census add` trägt einen Bogen (ein Haus, einen Haushalt) auf einmal ein. In der Strom-App ist der Haushalt ein
gemeinsames Ereignis **Volkszählung** ([A10.1](A10-shared-events.md#A10.1)).

- **Prüft der Code:**
  - jedes Mitglied des Haushalts, das eine Person des Stammbaums ist, bekommt ein Ereignis der Volkszählung mit seiner
    Beziehung zum Haushaltsvorstand und seinem Alter laut Bogen. Datum, Ort, Haus, Notiz und Zitation des Bogens sind
    in allen Kopien gleich. Ein einziges Mitglied aus dem Stammbaum bekommt eine gewöhnliche Volkszählung der Person,
    und seine Beziehung steht in der Notiz;
  - Menschen aus dem Bogen, die nicht im Stammbaum sind (Gesinde, Inwohner, Mieter), stehen nur in der Notiz des
    Haushalts; eine Person entsteht aus ihnen nicht. Sonst wird nichts eingetragen: Geburtsjahr und Geburtsort aus dem
    Bogen sind keine Geburt;
  - **Datum:** das Jahr allein bedeutet den Stichtag der Volkszählung dieses Jahres, wenn strom ihn kennt: in
    Tschechien 31. 10. 1857, 31. 12. 1869, 1880, 1890, 1900 und 1910 und 15. 2. 1921. Sonst bleibt das Jahr. Ein
    vollständiges Datum hat Vorrang;
  - **Ort** ist die Gemeinde oder ein Eintrag eines Ortes, nie Straße oder Hausnummer. Das Haus wird geschrieben, wie
    der Bogen es angibt („14“, „Dlouhá 12“);
  - **Beziehung:** feste Wörter (Haushaltsvorstand, Ehefrau, Ehemann, Sohn, Tochter, Vater, Mutter, Schwiegervater,
    Schwiegermutter, Schwiegersohn, Schwiegertochter, Enkel, Enkelin, Bruder, Schwester, Stiefsohn, Stieftochter,
    Ziehsohn, Verwandter, Diener, Dienstmagd, Knecht, Magd, Mieter, Inwohner, Ausgedinger, Lehrling, Geselle) werden
    auf Tschechisch, Englisch, Deutsch und Polnisch erkannt und mit dem Wort der Sprache der Forschung eingetragen.
    Eine andere Beziehung bleibt, wie sie geschrieben ist;
  - die Beziehung, wie Formulare und Lesungen des Bogens sie schreiben: „přednosta [domácnosti]“, „hlava rodiny“,
    „Haushaltungsvorstand“, „głowa rodziny“ und „head of the household“ sind Haushaltsvorstand. Ein Zusatz, der nur
    sagt, zu wem die Beziehung besteht („manželka přednosty“, „son of the head“, „Tochter des
    Haushaltungsvorstandes“, „v domácnosti“), wird abgeschnitten. Aus einer Aufzählung mit Komma gilt
    Haushaltsvorstand, wenn er darin ist; sonst bleibt sie ganz;
  - **abgelehnt werden:** ein Mitglied, das keine Person des Stammbaums ist (oder zusammengeführt oder zurückgezogen),
    eine zweimal angegebene Person, ein Mitglied ohne Beziehung, eine Person, die wahrscheinlich lebt, zwei
    Haushaltsvorstände und ein schon eingetragener Haushalt (gleiches Jahr, gleiche Gemeinde und gleiches Haus);
  - **Hinweis:** im selben Haus und Jahr sind weitere Personen des Stammbaums (ein anderer Haushalt des Hauses, oder
    derselbe zweimal eingetragen); eine Volkszählung desselben Jahres anderswo (Umzug, oder zwei Personen für eine
    gehalten);
  - die Kopien bleiben ein Ereignis: eine gemeinsame Angabe, die in einer Kopie korrigiert wird (`strom event edit`,
    `strom cite`, `strom note edit|retract|restore`, `strom event main`), und ein in einer Kopie angenommener
    Korrekturvorschlag gelten für alle. Alter, Beziehung, Prüfung und Bestätigung durch den Menschen hat jede Kopie
    für sich; der Forschungsstand geht nur ausdrücklich auf alle Kopien (`--status`). In die gemeinsame Notiz kommt
    nichts, was zu einer Kopie gehört;
  - einen Haushalt eintragen lässt sich auch bei ausgeschalteten Volkszählungen: der Befehl trägt den gelieferten
    Bogen ein, er sucht nichts.
- **Nur Methodik:**
  - den Bogen wie einen Eintrag im Kirchenbuch lesen, den ganzen Haushalt und auch den Haushaltsvorstand; einmal
    eintragen. Jedes Jahr ist ein eigener Haushalt, nie wird zusammengeführt;
  - **Hinweis, kein Beleg:** Geburtsjahr oder Geburtsort, Heimatgemeinde und Beruf aus einer Volkszählung ersetzen
    nie Geburt oder Taufe. Sie führen ins Kirchenbuch: eine Aufgabe, die Pfarrei des Geburtsorts zu finden. Wo
    Volkszählung und Kirchenbuch auseinandergehen, entsteht eine Notiz oder eine Hypothese; eine Angabe aus dem
    Kirchenbuch wird wegen der Volkszählung nicht geändert;
  - **umnummerierte Häuser:** das Haus auch an Nachbarn und Namen erkennen, nicht nur an der Nummer; eine
    Unsicherheit in der Notiz sagen.
- **Bedienung:** Terminal: `strom census add --source S… --date <jahr|tag> --place <gemeinde|L…> --house <nr.>`
  `--member P…:<beziehung>:<alter> … [--others "…"] [--note "…"] [--locator "…"] [--transcript "…"]`. App: der
  Haushalt bei jeder Person und auf der **Zeitleiste** ([A10.2](A10-shared-events.md#A10.2),
  [A6.3](A6-views.md#A6.3)). Beispiel (erfunden): `strom census add --source S0004 --date 1890 --place L0007 --house 14`
  `--member P0002:"Haushaltungsvorstand":41 --member P0003:"Ehefrau des Haushaltungsvorstandes":36 --others "Knecht, 19 Jahre"`
  trägt für Jan Horák Haushaltsvorstand (41) und für Marie Horáková Ehefrau (36) ein, beides zum 31. 12. 1890.
- **Gilt seit:** Forschung 1.36.0, App 3.31.0
- **Ab Forschung 1.37.0:**
  - die Volkszählung einer Person, als eigenes Ereignis mit dem Namen einer Volkszählung eingetragen
    („Volkszählung“, „Census“, „Sčítání lidu“…), geht als Volkszählung in die Strom-App (`1 CENS`); der Eintrag in
    der Forschung bleibt, wie er eingetragen wurde. Ein Ereignis eines Paares und ein Name mit etwas mehr bleiben, wie
    sie sind. Die App 3.32.0 zeigt eine solche Volkszählung beim Laden der Version der Forschung nicht mehr
    durchgestrichen ([S2.7.1](S2-edits-from-the-app.md#S2.7.1));
  - `strom check` weist auf zwei Volkszählungen einer Person mit demselben Datum hin (`two-censuses`) und rät, die zu
    behalten, die mehr sagt (Haushalt, Zitationen), und die andere mit `strom event retract` zurückzuziehen;
  - gleiche Worte eines zweimal zitierten Eintrags kommen nur einmal in die Notiz einer Angabe, eines Namens oder
    einer Familie.

<!-- zdroj: research:8dba2e52 src/commands/household.ts census add (--source, --date, --place, --house, --member, --others, --note, --locator, --transcript/--quote, --information, --status, --country; sameHouse, elsewhere) · src/core/household.ts addHousehold (census.member.none, record.none, merged/retracted, census.member.twice, census.living, relace chybí, census.head.twice, domácnost už zapsaná; jeden člen bez share id, vztah do poznámky; others jen v poznámce), parseMember, alignCopies · src/gedcom/export.ts (2 NOTE bez řádků kopie) · src/commands/people.ts alignCopies u note edit/retract/restore, cite, event edit, event main · research:ece404b9 src/core/origin.ts (přijatý návrh na všechny kopie), censusDay jedna tabulka · research:5a73905e assets/archives.json censusDays CZ · research:d2bef48e src/core/household.ts householdRoleOf, src/core/phrases.ts HOUSEHOLD_ROLES, HOUSEHOLD_ROLES_ALSO, HOUSEHOLD_OF_HEAD · test/cli/census-household.test.ts, census-reader.test.ts · assets/method/census.md „Reading and recording“ · CHANGELOG.cs.md 1.36.0 · dirigent:spec/106 K3.1–K3.3 · dirigent:prace/1120-vyzkum-106-scitani Výsledek (census add i při vypnutí, stav jen výslovně) · 1.37.0: research:6aa96d31 src/gedcom/export.ts (vlastní událost sčítání jako 1 CENS), src/core/labelkind.ts kindOfLabel, strom check two-censuses, poznámka bez zdvojených slov · CHANGELOG.cs.md 1.37.0 · dirigent:K052 -->

<a id="R9.12.4"></a>
### R9.12.4 Volkszählungen aus: zurückgestellte Aufgaben

Das Ausschalten der Volkszählungen stellt ihre Aufgaben zurück, es löscht sie nicht. Nach dem Einschalten kommen sie
von selbst zurück.

- **Prüft der Code:**
  - bei ausgeschalteten Volkszählungen sind offene oder wartende Aufgaben der Volkszählungen (auch auf Bilder)
    außerhalb der Warteschlange, ihrer Zahlen, von Was wartet und vom Zustand für die App. Nichts wird eingetragen
    oder gelöscht: das Zurückstellen wird aus der Wahl berechnet;
  - eine Aufgabe, an der eine Sitzung gerade arbeitet, wird nicht zurückgestellt: die Sitzung beendet sie. Bleibt sie
    unvollendet, ist sie wieder offen und von da an zurückgestellt. Der Agent erfährt das beim Schließen der Sitzung;
  - eine Aufgabe, die der Mensch auf später verschoben hat, bleibt verschoben wie bisher. Erledigte und abgebrochene
    Aufgaben ändern sich nicht;
  - `strom task list` sagt, wie viele Aufgaben der Volkszählungen zurückgestellt sind; `strom task list --kind census`
    zeigt sie mit der Marke „held: census off“. Bei einer zurückgestellten Aufgabe, die nach Nummer gestartet wurde
    (`strom session start T…`), erfährt der Agent, dass die Aufgabe zurückgestellt ist und er die Sitzung schließen
    und eine andere Aufgabe nehmen soll;
  - das Menü der Einstellungen zeigt bei der Wahl z. B. „aus, 3 Volkszählungsaufgaben zurückgestellt“ und nach dem
    Ausschalten den Satz „Zurückgestellt: 3 Volkszählungsaufgaben. Beim Einschalten kommen diese zurück.“
- **Bedienung:** Terminal: die Wahl in [R9.12](#R9.12), `strom task list --kind census`. App: der Schalter
  [S4.4.10](S4-research-from-the-app.md#S4.4.10) mit dem Satz über die zurückgestellten Aufgaben.
- **Gilt seit:** Forschung 1.36.0

<!-- zdroj: research:c7b117cd src/core/census.ts censusHeld (open, parked do uplynulého dne, waiting; nikdy doing ani parked člověkem), censusHidden, censusHeldCount · src/core/queue.ts rankTasks censusHide · src/core/waiting.ts (Co čeká) · src/core/live.ts censusStatus (/status.census {on, held}) · src/commands/tasks.ts task list (censusHeldNow, „held: census off“, --kind census) · src/commands/session.ts censusLine, censusCloseLine · research:5a73905e src/cli/menu-settings.ts censusLabel (ui.settings.census.held), censusStep (ui.settings.census.back) · test/cli/census.test.ts (M3) · dirigent:spec/106 K1.3, rozhodnutí 20. 11. M3 -->

<a id="R9.13"></a>
## R9.13 Ein eingeschränktes Archiv: eine Sitzung zur Zeit

Ein Archiv, das automatisierten Zugriff einschränkt, wird jeweils nur von einer Sitzung aller Forschungen mit dem
gemeinsamen Ordner auf dem Computer genutzt. So sperrt das Archiv den Zugriff nicht, und einer, der arbeitet, kommt im vollen
erlaubten Tempo voran, statt dass sich mehrere das Tempo teilen.

- **Eingeschränktes Archiv:** die Bedingungen des Archivs verlangen menschliches Tempo oder nur den Browser, ein Mensch
  hat die Erlaubnis „langsam“ oder „über den Browser“ gegeben ([R9.2](#R9.2)), oder der Downloader des Archivs hat ein
  Stundenlimit. Eine Ablehnung durch das Archiv (401, 403, 429) macht kein eingeschränktes Archiv: das Archiv wird wie
  bisher eine Weile in Ruhe gelassen. Erkannt wird das Archiv an der Domain der Website.
- **Prüft der Code:**
  - eine Aufgabe, deren Bücher nur in einem eingeschränkten Archiv liegen, nimmt mit der Belegung der Aufgabe auch das
    Archiv. Die Sitzung hält das Archiv; ein Agent, der sich erst ins Archiv verirrt, belegt es mit der ersten Anfrage;
  - das Halten des Archivs endet mit der Sitzung, mit dem Verfall der Sitzung
    ([R7.9](R7-when-the-agent-works.md#R7.9)) oder nach `archive.hold` (Standard 30 Min.) ohne Anfrage an das Archiv,
    auch wenn die Sitzung weiterläuft. Wer nur heruntergeladene Scans liest, gibt das Archiv so frei;
  - eine Aufgabe in einem Archiv, das eine andere Sitzung hält, wird vorerst ausgelassen, und es wird andere Arbeit
    genommen („ausgelassen: das Archiv … schränkt automatisierten Zugriff ein und wird gerade von einer anderen Sitzung
    genutzt“). Eine Anfrage des Agenten an ein solches Archiv wird abgelehnt;
  - die Arbeit allein, der nur solche Aufgaben geblieben sind, wartet höchstens `archive.wait` (Standard 30 Min.). An
    das Archiv wird während des Wartens nichts gesendet. Dann endet der Lauf mit dem Grund „nichts weiter zu tun – die
    übrigen Aufgaben brauchen das Archiv …, das während der ganzen Wartezeit eine andere Sitzung nutzte“;
  - `strom session start T…` bei einer Aufgabe eines belegten Archivs wird mit einem Satz abgelehnt: „Das Archiv …
    nutzt gerade eine andere Forschung (seit 9:10, zuletzt 9:40); frei spätestens um 10:10.“ In derselben Forschung
    steht statt „eine andere Forschung“ die Nummer der Sitzung;
  - wer auf das Archiv wartet, steht in einer Warteschlange; nach dem Freiwerden hat Vorrang, wer am längsten wartet.
    Eine Sitzung, die das Archiv freigegeben hat, belegt es nicht gleich wieder, wenn jemand darauf wartet.
- **Massendownload:** auf dem Computer läuft jeweils nur ein Massendownload von Bildern aus einem eingeschränkten
  Archiv (`strom fetch`). Ein weiterer reiht sich in die Warteschlange ein („queued behind …“) und wartet von selbst
  höchstens `archive.wait`; dann endet er mit der Zeit, wann es erneut zu versuchen ist. Der Download hält auch das
  Archiv, deshalb überspringen ihn die Agenten anderer Forschungen. Nicht eingeschränkte Archive ändern sich nicht: ihr
  Tempo überwacht weiter nur der Anfragenbegrenzer.
- **Grenzen:** das Halten sagt nicht, wie schnell heruntergeladen wird, nur wer; das Tempo des Archivs ändert sich
  nicht. Ein älteres strom neben diesem hält keine Archive und hält sich nur an das Tempo.
- **In der App:** wer ein Archiv nutzt und auf welches Archiv die Arbeit wartet, zeigt die Forschungsübersicht
  ([S4.1](S4-research-from-the-app.md#S4.1), [S4.2](S4-research-from-the-app.md#S4.2)).
- **Bedienung:** Terminal: `strom config set archive.hold <Minuten>`, `strom config set archive.wait <Minuten>` (z. B.
  `45m`, `2h`; 5 Min. bis 24 Std., gilt für diesen Computer); das Menü zeigt „Die selbstständige Arbeit wartet auf das
  Archiv … (höchstens bis …).“
- **Gilt seit:** Forschung 1.36.0

<!-- zdroj: research:10894288, 9408c7ea, 41dcd8eb src/core/archiveholds.ts (hlavička; restrictedLevel: browserOnly, permission slow|browser, allows(…).human; ne forbidden/refused; cappedConnector policy.pace.perHour; siteOf webDomain; siteLife: proces, sezení, archive.hold; PRIORITY_MS 2 min; joinQueue, releaseSite; BULK) · src/commands/connectors.ts:1443-1448 (help fetch), :3085-3190 holdArchive (fetch obrázků čeká ve frontě ≤ archive.wait, ostatní exit 7 data.held) · src/commands/session.ts:985-997, :1355-1389 (stop archive) · src/core/errors.ts:142 archive.held(.own) · src/core/config.ts:336-337 archive.hold, archive.wait · cs.json ui.run.skip.archive, ui.run.archive.wait, ui.run.stop.archive, ui.error.archive.held(.own), ui.menu.working.archive · CHANGELOG.cs.md 1.36.0 · dirigent:spec/127 K2.1–K2.5, K5.1, rozhodnutí 21. 11. (1)–(3), navrh-rezervace.md kap. 5 -->
