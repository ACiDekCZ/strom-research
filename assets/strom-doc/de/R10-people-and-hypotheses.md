<a id="R10"></a>
# R10 Personen: Identifizierung, Namen und Hypothesen

Wie die Forschung erkennt, dass ein Eintrag der gesuchten Person gehört, was sie mit zwei Datensätzen einer Person
tut, wie sie konkurrierende Erklärungen (Hypothesen) führt und wie sie Namen und die Personen erfasst, die ein Eintrag
nennt. Beschrieben werden die Forschung 1.27.0 und die Strom-App 3.23.0. Änderungen aus einer neueren Version tragen
deren Nummer. Bei den Regeln wird unterschieden, was **der Code prüft** und was nur eine **Regel der Methodik** ist.

<a id="R10.1"></a>
## R10.1 Ein Namensvetter ist nicht die gesuchte Person

Ein Eintrag gehört der gesuchten Person nur, wenn mehr als der Name sie bestimmt. Zwei Menschen gleichen Namens in
einem Dorf sind häufig.

- **Nur Methodik:**
  - eine Person bestimmen Jahr, Ort, Hausnummer, Beruf, Ehemann oder Ehefrau und die Eltern. Die meisten Fälle
    entscheidet der Geburtsname der Mutter;
  - zwei Einträge, die demselben Namen andere Eltern geben (eine andere Mutter), sind **zwei Personen**, auch im
    selben Haus und beim selben Namen des Vaters. Der Unterschied wird nicht mit einem Fehler des Schreibers erklärt
    und nicht nach der Mehrheit entschieden ([R5.1.1](R5-conflicts.md#R5.1.1));
  - die gesuchte Person ist die, die der Eintrag über ihre eigene Familie nennt. Die übrigen sind eigene Personen;
    „dieselbe Frau?“ ist eine Hypothese ([R10.3](#R10.3)) mit dem, was sie entscheiden würde;
  - eine Quelle außerhalb der Kirchenbücher (Zeitung, Adressbuch, Web): es genügt, wenn Name, Ort und Zeit
    übereinstimmen **und noch eine Angabe** (Haus, Beruf, Ehemann oder Ehefrau, Alter, ein Verwandter). Sonst eine
    Hypothese.
- **Warum:** zwei Menschen gleichen Namens in einem Dorf sind häufig; der Geburtsname der Mutter entscheidet die
  meisten Fälle (Methodik).
- **Bedienung:** Terminal (Agent). Die App zeigt Hypothesen bei der Person in **Was die Forschung weiß → Hypothesen**
  ([S3.5](S3-what-the-research-knows.md#S3.5)).
- **Gilt seit:** Forschung 1.0.0; Quelle außerhalb der Kirchenbücher 1.10.0

<!-- zdroj: research:assets/method/core.md "A namesake is not your person" · research:assets/method/link.md krok 4 "Identify" · research:assets/method/enrich.md "Your person, not a namesake" (od v1.10.0) -->

<a id="R10.2"></a>
## R10.2 Zwei Einträge einer Person: Zusammenführen

Stellt sich heraus, dass zwei Datensätze in der Forschung eine Person sind, werden sie zusammengeführt. Der zweite
Datensatz verschwindet nicht: er bleibt zurückgezogen, mit einer Notiz, in wen er zusammengeführt wurde.

- **Prüft der Code** (`strom person merge <bleibt> <andere> --reason "…"`):
  - das Zusammenführen braucht einen Grund;
  - Namen, Angaben, Notizen, Familien und alle Verweise (Aufgaben, Hypothesen, Paten…) gehen auf die Person über,
    die bleibt;
  - Angaben werden nicht zusammengeführt: zwei Geburten sind nach dem Zusammenführen zwei. strom weist darauf hin,
    welche Angaben jetzt doppelt sind; die bessere bleibt mit ihren Zitationen, die andere wird mit Grund
    zurückgezogen;
  - es lehnt ab, Personen verschiedenen Geschlechts zusammenzuführen (wenn keine ein unbekanntes Geschlecht hat),
    ebenso die Partner einer Familie, einen Vorfahren mit einem Nachkommen und Personen mit **anderen Eltern**. Sind
    es dieselben Eltern in zwei Datensätzen, werden zuerst die Familien zusammengeführt (`strom family merge`).
- **Nur Methodik:** eine Person aus einem übernommenen Stammbaum, die in der Forschung schon erforscht ist, wird **in**
  die erforschte Person zusammengeführt; diese behält ihre Belege ([R11.3](R11-material-from-the-user.md#R11.3)).
- **Warum:** strom wählt zwischen zwei Angaben nie stillschweigend: welche gilt, entscheidet der Beleg. Die andere
  wird mit Grund zurückgezogen, so bleibt sichtbar, was wo stand.
- **Bedienung:** Terminal: `strom person merge`, `strom family merge`. Mögliche doppelte Personen im Stammbaum meldet
  die App in der Prüfung des Stammbaums ([A5.6](A5-tree-check.md#A5.6)).
- **Gilt seit:** Forschung 1.0.0

<!-- zdroj: research:src/commands/people.ts person merge (description, SINGLE_KINDS) · research:src/core (mergePersons: merge.needs-reason, sex, partners, ancestor, different birth parents) · research:assets/method/intake.md krok 5 -->

<a id="R10.3"></a>
## R10.3 Eine Hypothese: konkurrierende Erklärungen

Lassen die Einträge mehr als eine Erklärung zu (wessen Kind es ist, ob zwei Einträge eine Person sind, ob es ein
Ehepaar ist), wählt die Forschung nicht stillschweigend. Sie erfasst eine Hypothese: die Frage und ihre Versionen
A, B, C… mit dem, was für jede spricht und was dagegen.

- **Prüft der Code:**
  - eine Hypothese hat mindestens zwei Versionen und betrifft mindestens eine Person oder einen Datensatz
    (`--about`);
  - der Buchstabe einer Version gehört für immer einer Behauptung. Eine neue Behauptung bekommt den nächsten freien
    Buchstaben, ein verwendeter Buchstabe wird nicht wieder verwendet. Eine Version lässt sich nur zu einer offenen
    Hypothese hinzufügen;
  - eine Version kann sagen, was sie verbinden würde: ein Kind einer Familie oder von Eltern, zwei Datensätze einer
    Person, ein Paar, Geschwister. Im Stammbaum wird dadurch nichts verbunden; die Verbindung wird erst nach der
    Entscheidung der Hypothese erfasst.
- **Nur Methodik:** was die Hypothese entscheiden würde, ist eine Aufgabe (`strom task add … --about H…`), kein Umweg
  in einer anderen Aufgabe. Die Verbindung einer Version wird nur erfasst, wenn die Behauptung sie ohne Zweifel
  nennt; ein Namensvetter bleibt außen vor.
- **Bedienung:** Terminal: `strom hypothesis add "<Frage>" --about P… --variant "…" --variant "…"`,
  `hypothesis argue`, `hypothesis variant`, `hypothesis link`, `hypothesis show`, `hypothesis list`. Die App zeigt die
  Versionen und lässt sie nur für die Ansicht in den Stammbaum zeichnen ([S3.5](S3-what-the-research-knows.md#S3.5),
  [S3.5.1](S3-what-the-research-knows.md#S3.5.1)).
- **Gilt seit:** Forschung 1.0.0; Verbindungen von Versionen und eine neue Version zu einer offenen Hypothese 1.14.0

<!-- zdroj: research:src/commands/analysis.ts hypothesis add ("at least two --variant", "--about is required"), variant (VARIANT_LABEL, nextLabel, "a letter is never used twice"), link (description) · research:assets/method/core.md "Say what a hypothesis would connect" -->

<a id="R10.3.1"></a>
### R10.3.1 Entscheidung einer Hypothese

Eine Hypothese wird für eine Version entschieden oder verworfen, wenn sich keine entscheiden lässt. Wer sie
entscheidet, ist eine Wahl der Forschung ([R10.3.2](#R10.3.2)): **Die KI entscheidet** (der Agent entscheidet selbst,
nur anhand eines zitierten Eintrags; Standard, wenn keine Wahl gespeichert ist) oder **Der Mensch entscheidet** (der
Agent schlägt die Entscheidung nur vor). Der Mensch entscheidet im Terminal oder in der App Strom durch die Wahl
einer Version, die das Terminal der Forschung bestätigt ([R10.3.3](#R10.3.3)).

- **Prüft der Code:**
  - bei **Der Mensch entscheidet** ist die Entscheidung ein Schritt des Menschen. Startet der Agent `strom hypothesis
    decide` (auch innerhalb von `strom batch`), lehnt strom den Befehl ab;
  - der Agent schlägt die Entscheidung vor: die Version und den Text der Entscheidung (`strom hypothesis propose`)
    oder das Verwerfen (`--abandon`). Ein neuer Vorschlag ersetzt den vorigen. Auf die Antwort wird nicht gewartet,
    die Arbeit geht weiter;
  - der Vorschlag wartet in **Was wartet** in der Gruppe **Hypothesen zu entscheiden**
    ([R6.3.4](R6-awaiting-action.md#R6.3.4)): der Mensch entscheidet wie vorgeschlagen, anders (eine andere Version
    oder keine, mit Grund) oder lässt die Hypothese, wie sie ist. Ein nicht übernommener Vorschlag bleibt in einer
    Notiz der Hypothese;
  - bei **Der Mensch entscheidet** wartet in derselben Gruppe auch eine offene Hypothese ohne Vorschlag, im Terminal
    und in der App Strom, die Hypothesen entscheidet ([S3.5.2](S3-what-the-research-knows.md#S3.5.2)): der Mensch
    entscheidet sie selbst (eine Version oder keine) oder lässt sie offen. Eine offen gelassene Hypothese erscheint in
    Was wartet wieder, sobald der Agent vorschlägt, wie sie zu entscheiden ist;
  - sowohl die Entscheidung als auch der Vorschlag brauchen den Text der Entscheidung (`--decision`); das Verwerfen
    ist `--abandon`;
  - eine Hypothese, deren Versionen sagen, was sie verbinden würden, wird nur mit angegebener Version entschieden und
    vorgeschlagen (`--variant B`). Ohne sie lehnt strom ab und erfasst nichts;
  - erneut entscheiden (und erneut vorschlagen) lässt sich nur mit Grund (`--reason`). Die vorige Entscheidung bleibt
    in einer Notiz der Hypothese, auch damit, dass der Agent sie entschieden hat. Eine entschiedene oder verworfene
    Hypothese bietet im Menü **Entscheidung ändern**;
  - was die Entscheidung des Menschen verbindet (ein Kind einer Familie, ein Paar), schreibt strom sofort in den
    Stammbaum, im selben Schritt ([R10.3.3](#R10.3.3)). Was sich nicht schreiben ließ, und die Quellen der gewählten
    Version, die keine Angabe ihrer Personen zitiert, bekommt der Agent zu Beginn der nächsten Arbeit als erste
    Aufgabe.
- **Nur Methodik:** der Agent schlägt eine Entscheidung vor, wenn die Einträge auf eine Version zeigen, und sagt es dem
  Menschen in einem Satz. Eine entschiedene Hypothese, die ein neuer Eintrag umstößt, schlägt der Agent mit Grund
  erneut vor. Was der Agent zurückgehalten hat, solange die Person nur eine Hypothese war, erfasst er bei der Person,
  sobald die Hypothese entschieden ist.
- **Warum:** eine neue Entscheidung braucht einen Grund, weil sich Entscheidungen offen ändern: die vorige bleibt
  lesbar, und die neue sagt, was sie geändert hat (meist ein neuer Eintrag).
- **Bedienung:** Terminal: Menü `strom` → **Was wartet** → **Hypothesen zu entscheiden** → **Wie vorgeschlagen
  entscheiden**, **Anders entscheiden**, **So lassen (Vorschlag nicht übernommen)**; bei einer offenen Hypothese ohne
  Vorschlag **Entscheiden**, **Offen lassen**; bei einer entschiedenen oder verworfenen **Entscheidung ändern** (Text
  und Grund nötig). Dieselbe Ansicht gibt es in der Durchsicht einer Person: **Die Forschung erweitern** → **Eine Person
  durchsehen** → **Hypothesen zur Person (n)**. Per Befehl `strom hypothesis decide H… --proposed`, `--keep-open` oder
  `--variant B --decision "…"` (erneut mit `--reason "…"`). Agent: `strom hypothesis propose H… --variant B
  --decision "…"`. App: **Was die Forschung weiß** → Hypothese → **Wählen** bei der Version
  ([S3.5.2](S3-what-the-research-knows.md#S3.5.2)); mit einer älteren Forschung **In der Forschung entscheiden**, bei
  einer entschiedenen **In der Forschung ändern** ([S3.5](S3-what-the-research-knows.md#S3.5)).
- **Gilt seit:** Forschung 1.0.0; Ausgabe nicht erfasster Quellen 1.12.0
- **Ab Forschung 1.28.0:** entscheidet nur der Mensch, der Agent schlägt vor; die angegebene Version prüft der Code
  (früher nur Methodik). Hypothesen, die früher der Agent entschieden hat, bleiben, wie sie waren.
- **Ab Forschung 1.29.0:** wer entscheidet, ist eine Wahl der Forschung ([R10.3.2](#R10.3.2)); ohne gespeicherte Wahl
  entscheidet die KI, auch in einer früher eingerichteten Forschung. Was wartet bietet auch
  offene Hypothesen ohne Vorschlag (**Entscheiden**, **Offen lassen**) und das Menü **Entscheidung ändern**. Bis 1.28.0
  stand eine offene Hypothese ohne Vorschlag nicht in Was wartet und wurde nur mit dem Befehl `strom hypothesis
  decide` entschieden.
- **Ab App 3.25.0:** **In der Forschung entscheiden** und **In der Forschung ändern** in **Was die Forschung weiß**,
  wo die Forschung auf diesem Computer sie anbietet.
- **Ab Forschung 1.31.0:** die Verbindungen einer Entscheidung des Menschen schreibt strom sofort in den Stammbaum;
  früher erfasste sie der Agent bei seiner nächsten Arbeit. Eine Hypothese lässt sich auch in der App Strom 3.27.0
  entscheiden ([R10.3.3](#R10.3.3)).

<!-- zdroj: research:src/commands/analysis.ts hypothesis propose, hypothesis decide (person: …, agentMay, --proposed, --keep-open bez návrhu → leftOpen, againNeedsReason, decidedVariant, "earlier … by the agent") · src/cli/main.ts:288 def.person && isAgent && !def.agentMay · src/commands/batch.ts (def.agentMay) · src/core/waiting.ts (hypotheses, hypothesesOpen, TERMINAL_ONLY) · src/cli/menu-waiting.ts decideHypothesis (proposed / open / decided: ui.wait.hypothesis.change) · src/cli/menu-research.ts:532 ui.review.hypotheses · src/core/hypolinks.ts decidedToRecord, sourcesNotOnPeople · src/brief/brief.ts "Decided by the user — record it on the tree first" · assets/lang/cs.json wait.group.hypotheses, ui.wait.hypothesis.*, ui.review.hypotheses · research:assets/method/core.md "The user decides a hypothesis" · assets/method/recording.md "is proposed again" · CHANGELOG.cs.md 1.28.0, 1.29.0 · research 1.28.0 = commit 94a593db · app:src/strings.ts research.decideInResearch, research.hypoChange · CHANGELOG.cs.md 3.25.0 · výzkum 1.31.0: src/core/hypolinks.ts writeDecision (vazby child/partners zvolené verze hned), decidedToRecord (zbytek agentovi), sourcesNotOnPeople (jen zvolená verze) · src/core/waiting.ts hypothesesApp (i aplikaci, priority -1 bez návrhu, !leftOpen) · commity 7a8f4b53, 8e27fa5c, 06cca755 · CHANGELOG.cs.md 1.31.0 -->

<a id="R10.3.2"></a>
### R10.3.2 Wer die Hypothesen entscheidet: der Mensch oder die KI

Die Wahl der Forschung **Wer die Hypothesen entscheidet** legt fest, wer eine Hypothese entscheidet. **Die KI
entscheidet** ist der Standard: der Agent entscheidet selbst, sobald ein zitierter Eintrag auf eine Version zeigt;
seine Entscheidung ist gekennzeichnet, und der Mensch kann sie jederzeit ändern. **Der Mensch entscheidet**: der Agent
schlägt nur vor, und die Entscheidung wartet in **Was wartet**. Zurück zur Entscheidung durch den Menschen:
`strom config set hypotheses.decide person`.

In einer Forschung neuer als 1.46.0 gilt dieselbe Wahl auch für Aufgaben zur Überprüfung
([R2.2.5](R2-lines-and-queue.md#R2.2.5)) und heißt **Wer entscheidet Hypothesen und Aufgaben zur erneuten Prüfung**, in
einer App neuer als 3.41.0 **Wer über Hypothesen und Aufgaben zur Überprüfung entscheidet**. Eine früher für Hypothesen
gespeicherte Wahl gilt auch für die Aufgaben. Das Umschalten ändert nichts bereits Entschiedenes, und Vorschläge, die
schon warten, entscheidet der Mensch.

- **Prüft der Code:**
  - ohne gespeicherte Wahl entscheidet die KI: in einer neuen Forschung, in einer früher eingerichteten Forschung (bis
    Version 1.28.0 gab es die Wahl nicht), bei einer Einrichtung ohne Terminal und wenn ein Agent die Einrichtung
    startet. Eine gespeicherte Wahl (**Der Mensch entscheidet** wie **Die KI entscheidet**) bleibt. Das Umschalten
    ändert bereits entschiedene Hypothesen nicht;
  - die Einrichtung (`strom setup`) bietet **Die KI entscheidet (empfohlen)** zuerst an, mit dem Satz „Empfohlen: Die
    KI entscheidet – die Forschung geht weiter, ohne dass Hypothesen warten; jede ihrer Entscheidungen ist
    gekennzeichnet und lässt sich ändern.“ Enter nimmt sie ohne weitere Bestätigung. Gewähltes **Der Mensch
    entscheidet** wird gespeichert, und das nächste `strom setup` bietet es als aktuelle Wahl an;
  - wo **Der Mensch entscheidet** gespeichert ist, schaltet **Die KI entscheidet** nur der Mensch wieder ein: im
    Terminal, wo die Frage erklärt, was das bedeutet, und ein zweites Ja verlangt, oder in der App auf dem Computer
    mit der Forschung nach Bestätigung der Frage **Hypothesen und Aufgaben zur Überprüfung von der KI entscheiden
    lassen?** (**Einschalten**; App neuer als 3.41.0, Forschung neuer als 1.46.0). Die gespeicherte Wahl entfernen
    (`strom config unset hypotheses.decide`) geht nur im Terminal, ebenfalls mit einem zweiten Ja, weil ohne sie die
    KI entscheidet. Dem Agenten lehnt strom beides ab; vom Telefon oder einem anderen Gerät lässt sich diese Wahl
    nicht ändern. Zurück zu **Der Mensch entscheidet** geht jederzeit, ohne Bestätigung;
  - bei gespeichertem **Der Mensch entscheidet** und 10 oder mehr offenen Hypothesen im Stammbaum bietet die App in
    **Was die Forschung weiß**, Abschnitt **Hypothesen**, in einem Satz das Umstellen an: „N offene Hypothesen warten
    auf die Entscheidung eines Menschen; mit „Die KI entscheidet“ entscheidet der Agent sie selbst, jede mit
    Begründung.“ **Auf „Die KI entscheidet“ umstellen** zeigt dieselbe Frage und schaltet die Wahl nach der
    Bestätigung direkt in der App ein; bei einer älteren Forschung öffnet es die Forschung im Terminal, wo die Wahl
    mit einem zweiten Ja bestätigt wird. **Ausblenden** blendet das Angebot für diese Forschung dauerhaft aus (in
    diesem Browser). Das Angebot gibt es nur bei einer Forschung auf diesem Computer, die die Wahl kennt und den Link
    in die Forschung anbietet ([S3.5](S3-what-the-research-knows.md#S3.5));
  - die Wahl gilt für die Forschungen auf diesem Computer. Eine Forschung kann eine eigene haben (`--for-tree`); die
    Wahl aus der App wird nur dieser Forschung geschrieben;
  - der Agent entscheidet nur eine Version, die eine zitierte Quelle der Forschung (S…) stützt. Ohne sie lehnt strom
    ab und bietet einen Vorschlag an (`strom hypothesis propose`);
  - eine Version, die einen Zweig von 10 und mehr Personen außerhalb des Stammbaums an ihn anschließen würde,
    entscheidet der Agent nur mit zwei zitierten Quellen und ohne Einwand dagegen; sonst schlägt er sie nur vor;
  - die Entscheidung des Menschen ändert der Agent nie; stößt ein neuer Eintrag sie um, schlägt er sie erneut vor
    ([R10.3.1](#R10.3.1));
  - eine Hypothese, die sich nicht entscheiden lässt, verwirft der Agent mit dem Text der Entscheidung;
  - die Entscheidung des Agenten trägt eine Marke und den Tag. Terminal: bei der Hypothese **Vom Agenten entschieden
    (Tag).**, in der Liste der Änderungen „H… vom Agenten entschieden: …“ und „H… vom Agenten verworfen: …“. App:
    **Was die Forschung weiß** → **vom Agenten entschieden** mit Tag und Begründung;
  - was die Entscheidung des Agenten verbindet, erfasst der Agent sofort im Stammbaum;
  - ändert der Mensch eine Entscheidung des Agenten, verschwindet die Marke, und die vorige Entscheidung bleibt in
    einer Notiz der Hypothese;
  - im Strom-Archiv gibt es die Wahl nicht.
- **Nur Methodik:** der Agent sagt dem Menschen in einem Satz, was er entschieden hat.
- **Bedienung:** Terminal: die Einrichtung `strom setup`, Schritt **Wer entscheidet die Hypothesen – die unsicheren
  Verbindungen zwischen Personen?** (nur wenn ein Mensch die Einrichtung im Terminal macht; ohne Terminal fragt sie
  nicht, und es gilt die gespeicherte Wahl, ohne sie **Die KI entscheidet**; die Empfehlung gibt es nur hier, das Menü
  Einstellungen bietet die aktuelle Wahl an); Menü **Einstellungen** → **Sprache, Agent, Modell, was der Agent allein
  darf, Geschichten… (die Einrichtung)** → **Wer die Hypothesen entscheidet: …**; `strom config set hypotheses.decide
  person|agent [--for-tree]`, den geltenden Wert zeigt `strom config where`. Zurück zur Entscheidung durch den
  Menschen: `strom config set hypotheses.decide person`. App: **Forschung** → **Weitere Aktionen** → **Forschung für
  diesen Stammbaum…** → **Wer über Hypothesen entscheidet**: **Der Mensch entscheidet** wird sofort in die Forschung
  geschrieben, **Die KI entscheidet** nach der Bestätigung in der App (**Einschalten**), bei einer älteren Forschung
  in ihrem Terminal (**In der Forschung bestätigen**). Die Zeile erscheint nur mit einer Forschung, die die Wahl
  kennt. Das Angebot in **Was die Forschung weiß** → **Hypothesen**: **Auf „Die KI entscheidet“ umstellen**,
  **Ausblenden**.
- **Gilt seit:** Forschung 1.29.0, App 3.25.0

<!-- zdroj (zapnutí v aplikaci): research:42170e9a src/core/live.ts POST /hypotheses, /handover/decide {confirmed} (decide.app), src/commands/setup.ts decidedInApp, src/core/device-allow.ts · app:7bfc10d2 src/ui/handover-decide-setting-ui.ts agentDecidesHere, confirmAgentDecides, person-research-ui.ts switchHypothesesOfferHere · dirigent:spec/201 K3.12 -->
<!-- zdroj (úkoly k přehodnocení): research:6a3a7d2f assets/lang/cs.json ui.setup.hypotheses, ui.settings.hypotheses, ui.link.hypotheses.agent.done · app:b2a8e554 strings.ts hypoDecideTasksTitle, hypoDecideTasksDesc, hypoDecideTasksNotRetro -->
<!-- zdroj: research:src/core/config.ts:301 hypotheses.decide (choices person|agent, tree: true), hypothesesDecide · src/commands/setup.ts:1203 requireHuman (ui.consent.hypotheses.agent), :1686 help config set · src/cli/wizard.ts 5c (ctx.interactive && !isAgent) · src/cli/menu-settings.ts:87 hypothesesStep · src/commands/analysis.ts agentMayDecide (hypothesis.user, hypothesis.evidence, hypothesis.branch), citedInSupport · src/core/kin.ts BIG_BRANCH=10, branchJoined · src/core/model.ts:730 decidedByAgent, decidedAt · src/core/changelog.ts:360 · src/core/live.ts:2039 /status.hypotheses, :4647 POST /hypotheses (person hned, agent 403 hypotheses.link) · src/core/links.ts:112 · assets/lang/cs.json ui.setup.hypotheses, ui.hypotheses.decide.*, ui.settings.hypotheses, ui.consent.hypotheses.agent, ui.wait.hypothesis.byAgent, log.hypothesis.decide.agent, log.hypothesis.abandon.agent · CHANGELOG.cs.md 1.29.0 · app:src/strings.ts research.hypoDecideTitle/Person/Agent, hypoDecideConfirm(Link), hypoByAgent, hypoReason, research.treeSettings · src/ui/research-tree-settings-ui.ts · CHANGELOG.cs.md 3.25.0 · spec 060 K1.1–K1.5, K2.1 · výchozí AI (výzkum 1.29.0): research:src/core/config.ts hypothesesDecide (=== person ? person : agent), getDefault hypotheses.decide agent · src/commands/setup.ts syncDecisions/layerChange (agent nebo unset tam, kde je person → requireHuman) · src/cli/wizard.ts 5c (was = stored === person ? 0 : 1; druhé ano jen při uloženém person; person uloženo; ui.setup.model.recommended, ui.setup.hypotheses.recommended) · src/cli/menu-settings.ts hypothesesStep (bez doporučení) · CHANGELOG.cs.md 1.29.0 „Kde nic zvoleno není, rozhoduje AI“ · spec 060 K1.9 · nabídka: app:src/ui/person-research-ui.ts HYPOTHESES_OFFER_MIN = 10, researchHypothesesOffer (HYPOTHESES_DECIDE_FEATURE, hypothesesDecide === person, isOpenHypothesis celého stromu, activeResearchLink hypotheses decide=agent), hideHypothesesOffer (localStorage na výzkum) · strings.ts research.hypoOfferAgent, hypoOfferSwitch, hypoOfferHide · spec 060 K1.6–K1.8 -->

<a id="R10.3.3"></a>
### R10.3.3 Eine in der App Strom entschiedene Hypothese

Eine Hypothese, deren Versionen nur ein Kind mit einer Familie oder zwei Personen als Paar verbinden oder niemanden
mit dem Stammbaum verbinden (etwa woher eine Person kam), lässt sich auch in der App Strom entscheiden
([S3.5.2](S3-what-the-research-knows.md#S3.5.2)). Die App selbst schreibt nichts: die
Wahl öffnet das Terminal der Forschung, das in einem Satz fragt und die Entscheidung als Entscheidung des Menschen
erfasst. Die Verbindungen der gewählten Version stehen sofort im Stammbaum.

- **Prüft der Code:**
  - der Link aus der App trägt nur die Nummer der Hypothese, was geschehen soll (für eine Version entscheiden, keine
    Version trifft zu, offen lassen, wieder öffnen, Vorschläge annehmen) und den Buchstaben der Version, keinen Text.
    Das Terminal fragt „Die Strom-App bittet um: die Hypothese H0001 entscheiden: Variante B trifft zu – …“ und
    „Fortfahren?“ (Enter = ja), dann nach der Begründung: „Warum? (Enter = „in der Strom-App entschieden: Variante
    B“, 0 = nichts ändern)“;
  - die Entscheidung ist eine Entscheidung des Menschen mit der Notiz „in der Strom-App entschieden“ und dem Tag; der
    Agent kann sie aus der App nicht treffen. Eine schon entschiedene Hypothese nennt das Terminal („H0001 ist
    entschieden: Variante A trifft zu …“) und fragt nach der Änderung;
  - die Verbindungen der gewählten Version schreibt strom im selben Schritt in den Stammbaum, mit dem Zitat der ersten
    Quelle, die die Version stützt: „Jetzt im Stammbaum: …“. Was der Stammbaum nicht annimmt, sagt es mit „Nicht in
    den Stammbaum geschrieben: …“ und dem Grund (hat schon leibliche Eltern in der Familie …; die bisherige
    Verbindung bleibt, auf ihr baut weitere Arbeit auf; es entstünde ein Kreis unter den Vorfahren) und „Was nicht im
    Stammbaum steht, trägt der Agent bei seiner nächsten Arbeit ein.“ Dasselbe gilt für eine Entscheidung im Terminal
    und in Was wartet;
  - eine Version, die niemanden verbindet, trägt nur die Entscheidung ein; die Bestätigung sagt es vorher („Der
    Stammbaum ändert sich nicht.“). Das Terminal lässt den Satz weg, wenn die Wahl eine Verbindung einer früheren
    Entscheidung aus dem Stammbaum nähme;
  - eine **Änderung** auf eine andere Version und **keine Version trifft zu** bei einer entschiedenen Hypothese
    nehmen heraus, was die vorige Entscheidung geschrieben hat; **wieder öffnen** (`--reopen`) nimmt das Geschriebene
    heraus und öffnet die Hypothese („Aus dem Stammbaum genommen: …“);
  - **weitere Arbeit** an einer Verbindung ist eine Änderung der Familie der Verbindung nach dem Schreiben (Kind,
    Angabe, Zitat, Partner), das Zusammenführen der Familie oder der Personen der Verbindung und eine neue Familie mit
    den Personen der Verbindung; eigene Angaben, Namen und Zitate der Personen sind keine Arbeit. Eine Entscheidung,
    auf deren Geschriebenem weitere Arbeit aufbaut, lässt sich nicht zurücknehmen: „Auf dem, was die Entscheidung der
    Hypothese H0001 in den Stammbaum geschrieben hat, baut schon weitere Arbeit auf (Verbindungen: 2); ein Link nimmt
    sie nicht zurück. Die Wahl einer anderen Variante ändert sie.“ Bei einer Änderung bleibt eine solche Verbindung,
    und die neue wird nicht geschrieben; das Terminal sagt es vorher („Die bisherige Verbindung bleibt im Stammbaum,
    auf ihr baut weitere Arbeit auf: …; die neue wird nicht eingetragen: …“), und die Standardantwort ist nein;
  - ebenso wenig lässt sich eine Entscheidung zurücknehmen, deren Verbindungen der Stammbaum hat, die aber nicht diese
    Entscheidung geschrieben hat (etwa der Agent): „Die Entscheidung der Hypothese H0001 steht schon im Baum
    (Verbindungen: 2); ein Link nimmt sie nicht zurück. Die Wahl einer anderen Variante ändert sie.“ Statt **Wieder
    öffnen** sagt die App „Wieder öffnen geht nicht: Die Verbindung steht bereits im Stammbaum der Forschung
    (2 Verknüpfungen). Ändern ist möglich.“;
  - zwei Einträge einer Person (`same`) und Geschwister ohne Eltern (`siblings`) werden nicht aus der App entschieden,
    auch wenn nur eine Version der Hypothese so ist:
    „H0001 lässt sich nicht durch eine Auswahl in der App entscheiden; entschieden wird hier, auf dem ganzen
    Bildschirm.“;
  - eine Version, die 50 und mehr Personen mit dem Stammbaum verbindet, nennt in der Bestätigung die Zahl („Damit
    kommen 214 Personen zum Baum.“);
  - die Vorschläge des Agenten lassen sich auf einmal annehmen, höchstens 50 Hypothesen mit einer Bestätigung: das
    Terminal listet sie auf („Vorschläge des Agenten zur Übernahme:“), nennt die ausgelassenen („Ausgelassen:“: kein
    Vorschlag mehr, wird hier entschieden) und sagt „✓ Wie vorgeschlagen entschieden: n.“
- **Grenzen:** die App bietet die Wahl nur einer Forschung an, die sie kann (die Funktionen `hypothesis.decide.link`
  und `hypotheses.accept.link` in `/status` der Brücke); sonst bleibt **In der Forschung entscheiden**. Wer die
  Hypothesen entscheidet, ist weiter eine Wahl der Forschung ([R10.3.2](#R10.3.2)). Die Verbindungen einer
  Entscheidung des Menschen schreibt strom auch im Strom-Archiv sofort in den Stammbaum.
- **Bedienung:** App: **Was die Forschung weiß** → **Hypothesen** und **Wartet auf Bearbeitung** → **Hypothesen zu entscheiden**
  ([S3.5.2](S3-what-the-research-knows.md#S3.5.2)). Terminal: der Link `strom-research://hypothesis?…` öffnet die
  Forschung mit der Frage; `strom hypothesis decide H… --reopen --reason "…"` setzt die Entscheidung wieder auf offen.
- **Gilt seit:** Forschung 1.31.0 mit App 3.27.0
- **Ab Forschung 1.42.0 (App 3.37.0):** mit einer gekoppelten App ([R5.6.2](R5-conflicts.md#R5.6.2)) wird eine
  Hypothese ohne Terminal entschieden, in zwei Schritten wie ein Widerspruch ([R5.6.3](R5-conflicts.md#R5.6.3)):
  - die Wahlmöglichkeiten untereinander: **Vorschlag des Agenten annehmen: B – …**, die Versionen, **Keine Version
    trifft zu** und **Offen lassen**; unter der gewählten eine freiwillige **Begründung** (bei **Offen lassen** nur
    „Nichts wird geschrieben; die Hypothese verschwindet aus „Wartet auf Bearbeitung“ und bleibt offen.“), dann
    **Senden**;
  - die Forschung schreibt die Entscheidung des Menschen und die Verbindungen der gewählten Version so wie nach einer
    Bestätigung im Terminal. Die App sagt das Ergebnis: „Entschieden: B – ….“ und „Im Stammbaum sofort: Josef Horák
    als Kind der Familie ….“, oder „Nicht in den Stammbaum geschrieben: … (hat bereits leibliche Eltern in der Familie
    …). Der Agent schreibt es bei seiner nächsten Arbeit.“;
  - eine Änderung, bei der die alte Verbindung bleibt, wird zuerst angehalten: „Die alte Verbindung bleibt im
    Stammbaum: Die neue wird nicht geschrieben, nur die Entscheidung.“ mit **Trotzdem entscheiden**;
  - **Wieder öffnen** bestätigt weiterhin das Terminal der Forschung, nur auf dem Computer mit der Forschung. Auf
    einem Gerät bestätigt es ab App 3.44.0 (Forschung 1.49.0) der Dialog **Hypothese wieder öffnen?** mit freiwilliger
    Begründung;
  - mehrere Hypothesen auf einmal: [R5.6.4](R5-conflicts.md#R5.6.4); auf einem Gerät ebenso
    ([S5.12](S5-phone.md#S5.12)).

<!-- zdroj 1.42.0: research:5bff8324, 92cd689d src/core/decide.ts device/hypothesis/H (decide | abandon | keep-open; _STAYS → 409 hypothesis.stays, confirm: stays; odpověď wrote/notWritten: merge, siblings, parents, ancestor, other; reopen 403 device.computer-only) · /status features hypothesis.stays, hypothesis.wrote · app:3fdffb63, 59c1a428 src/ui/hypothesis-decide-ui.ts · src/research-hypothesis-card.ts (reopen dál odkazem) · strings.ts research.hypoAcceptRow, hypoLeaveLine, hypoStaysWarn, hypoDecideAnyway, hypoResultDecided, hypoResultChild, hypoResultNotWritten, hypoNotWrittenWhy · dirigent:spec/174 rozhodnutí 5 -->
<!-- zdroj: research:src/core/links.ts (hypothesis do=decide|abandon|keep-open|reopen, variant; hypotheses do=accept, ids ≤ 50) · assets/lang/cs.json ui.link.asks, ui.link.what.hypothesis.pick/repick, ui.link.hypothesis.why, pick.default, repick.default, isDecided, notInApp, joins, recorded, work, treeSame, ui.hypothesis.tree.now/off/notNow/stays, ui.hypothesis.why.parents/kept/ancestor/merge/siblings, ui.hypothesis.decided.links, ui.link.accept.list/skipped/skip.*/done · src/core/hypolinks.ts writeDecision, undoDecision, workOnLink (rodina vazby po zápisu, sloučení, nová rodina; ne vlastní údaje osob), reopenBlock (tree: vazby zvolené verze ve stromu, které rozhodnutí nezapsalo; work), changeKeeps, pickableInApp (každá vazba každé verze child nebo partners, i verze bez vazby; c769f2eb, spec 074 K1.6) · src/cli/menu-links.ts (treeSame: verze bez vazby a nic z dřívějšího zápisu ve stromu; menu-links.ts:784 recorded) · src/gedcom/export.ts (rozhodnuté a zrušené pickableInApp pro aplikaci s hypothesisPick) · app:strings.ts research.hypoCannotReopenTree · src/commands/analysis.ts hypothesis decide --from-app (rozhodnutí člověka, ne agenta), --reopen, decidedIn app · ui.link.go · src/core/live.ts /status features hypothesis.decide.link, hypotheses.accept.link · src/core/stromapp.ts APP_DECIDES_HYPOTHESES · assets/method/core.md (rozhodnutí člověka je ve stromu hned) · commity 7a8f4b53, 8e27fa5c, 06cca755, d4c6da07 · CHANGELOG.cs.md 1.31.0 „Hypotéza rozhodnutá v aplikaci Strom“ · spec 074 K1.5 -->

<a id="R10.3.4"></a>
### R10.3.4 Verschieben eines Kindes nach der Entscheidung einer Hypothese

Eine entschiedene Version kann ein Kind einer Familie zuordnen, während das Kind leibliche Eltern in einer anderen
Familie hat. Eine solche Verbindung hat der Stammbaum bisher nicht geschrieben („Nicht in den Stammbaum geschrieben: …
(hat bereits leibliche Eltern in der Familie …)“, [R10.3.3](#R10.3.3)). Jetzt lässt sich das Kind verschieben: es
wird aus der Familie der bisherigen leiblichen Eltern herausgenommen und in die Familie geschrieben, die die Version
nennt, mit dem Zitat der ersten Quelle der Version. Das Verschieben ist eine Änderung, die zur Entscheidung gehört.

- **Prüft der Code:**
  - **der Mensch entscheidet:** strom bietet das Verschieben an und wartet auf das Wort des Menschen. Die Entscheidung
    sagt „P… lässt sich aus der Familie F… in die Familie F… verschieben:“ mit dem Befehl, und **Was wartet** hat den
    Eintrag „P… in die Familie F… verschieben (H…, Variante B)“ mit den Wahlmöglichkeiten **In die Familie F…
    verschieben** und **Lassen, wo es ist**. **Lassen, wo es ist** schließt das Angebot, und es kommt nicht wieder;
  - **der Agent entscheidet** (Wahl **Die KI entscheidet**, [R10.3.2](#R10.3.2)): er verschiebt selbst als Teil der
    Entscheidung. **Was wartet** meldet nur „P… aus der Familie F… in die Familie F… verschoben nach H… (Variante
    B)“ mit **Rückgängig: zurück in die Familie F…** (das Kind zurück, die Entscheidung bleibt) und **So lassen** (der
    Eintrag verschwindet);
  - das Wiederöffnen der Hypothese oder eine andere Entscheidung bringt das Kind dorthin zurück, wohin es gehörte;
  - das Verschieben wird abgelehnt und nichts geschrieben, wenn sich die Eltern des Kindes inzwischen geändert haben,
    das Angebot nicht mehr gilt, das Kind in der neuen Familie sein eigener Vorfahre wäre oder das Kind oder ein
    Elternteil der neuen Familie nicht mehr in der Forschung ist;
  - **Taufe:** stützt sich die Entscheidung eines Menschen auf eine Taufe (eine Quelle der Art Taufe oder eine Quelle,
    die eine Taufe im Stammbaum zitiert), die keine Geburt und keine Taufe des Kindes zitiert, legt strom die Aufgabe
    „Die Taufe aus S… bei P… eintragen“ an.
- **In der App:** die Karte einer entschiedenen Hypothese sagt „P… hat leibliche Eltern in der Familie F…. Die
  Entscheidung B ordnet ihn der Familie F… zu.“ mit **In die Familie F… verschieben** und **Belassen**.
  **Verschieben** fragt noch: „… ist dann nicht mehr Kind der Familie F…, sondern Kind der Familie F…. Rückgängig
  durch erneutes Öffnen der Hypothese H….“ Ein Verschieben durch den Agenten hat in **Wartet auf Bearbeitung** die
  Zeile „Nach Hypothese H… – B verschoben: …“ mit **Rückgängig** und **Behalten**. Dasselbe geht auf dem Telefon und
  anderen Geräten. Ablehnungen: „Nicht verschoben: …“, „Nicht rückgängig gemacht: …“.
- **Bedienung:** Terminal: `strom hypothesis move H… --person P… --to F… [--from F…]` (verschieben), `--keep`
  (lassen; beim Verschieben durch den Agenten verschoben lassen), `--undo` (Verschieben durch den Agenten
  zurücknehmen); Menü **Was wartet**. App: Karte der Hypothese, **Wartet auf Bearbeitung**.
- **Gilt seit:** Forschung 1.44.0 mit App 3.39.0; eine ältere App bekommt in **Was wartet** den Eintrag mit dem
  Befehl.

<!-- zdroj: research:4c1cb722, a90b6686 src/core/hypolinks.ts (moveOffer, moveByDecision, agentMoves, undoMove, MOVE_IS_USERS, baptismTasks HYPOTHESIS_BAPTISM_ORIGIN), src/core/decide.ts (POST device/hypothesis/H/move do: move|keep|undo; move.changed, move.none, move.refused), src/commands/analysis.ts hypothesis move · src/core/waiting.ts W-M, W-MV (kind move, moved; APP_SHOWS_MOVE) · assets/lang/cs.json ui.hypothesis.move.offer, ui.waiting.move, ui.waiting.moved, ui.wait.move.*, ui.wait.moved.*, ui.decide.refused.move*, hypothesis.baptism.* · strom help hypothesis move · app:9e7a0199, fc5d2c76 src/ui/hypothesis-move-ui.ts, src/child-move.ts · strings.ts research.childMove.* · CHANGELOG.cs.md 1.44.0, 3.39.0 -->

<a id="R10.4"></a>
## R10.4 Eine Familie außerhalb des Stammbaums wartet auf eine belegte Verbindung

Eine in den Einträgen gefundene Familie, die keine belegte Verbindung mit dem Stammbaum verbindet, wird nicht weiter
erforscht: weder ihre Eltern noch ihre Kinder. Zuerst muss belegt sein, dass sie in den Stammbaum gehört.

- **Nur Methodik:** der Agent erfasst eine Hypothese, die die Familie an eine Person des Stammbaums anschließen würde
  (`--about` die Person des Stammbaums), und eine Aufgabe, die sie prüft und nennt (`--about H…`). Eine Familie
  außerhalb des Stammbaums erforscht er weiter nur auf Wunsch des Benutzers.
- **Prüft der Code:** die Warteschlange hält die übrigen Aufgaben über Personen außerhalb des Stammbaums zurück. Sie
  kehren von selbst zurück, sobald die Verbindung erfasst ist ([R2.2.3](R2-lines-and-queue.md#R2.2.3)).
- **Warum:** Arbeit an einer Familie, die nicht in den Stammbaum gehört, ist verlorene Arbeit; es entscheidet die
  Verbindung, nicht der Name (Methodik „The tree first, then above it“).
- **Bedienung:** Terminal: `strom task list --off-tree`. Die App zeigt eine Familie außerhalb des Stammbaums bei der
  Person in **Über der Person** ([S3.3](S3-what-the-research-knows.md#S3.3)).
- **Gilt seit:** Forschung 1.9.0

<!-- zdroj: research:assets/method/core.md "The tree first, then above it" · research:src/commands/tasks.ts --off-tree (od v1.9.0) -->

<a id="R10.5"></a>
## R10.5 Die Namen einer Person

Eine Person kann mehrere Namen haben: den Geburtsnamen, den Ehenamen, einen Ordensnamen, einen anderen. Jeder Name
hat seinen eigenen Datensatz. Namen werden so erfasst, wie sie im Eintrag stehen; vereinheitlicht werden nur Daten.

- **Prüft der Code:**
  - Arten des Namens: Geburtsname (`birth`), nach der Heirat (`married`), Ordensname (`religious`), anderer Name
    (`alias`), ohne Art;
  - ein Name ohne Familiennamen („Marie“) wird um den vollen Namen aus dem Eintrag ergänzt, und die Person wird dann
    mit ihm gezeigt. Derselbe Name noch einmal fügt nur eine Zitation hinzu;
  - eine Frau wird mit ihrem Geburtsnamen gezeigt; der Ehename bleibt daneben;
  - von mehreren Namen nach der Heirat ist der aktuelle der aus der letzten Ehe oder der, den der Benutzer in der App
    gewählt hat. Die anderen bleiben Namen nach der Heirat; die Datei für die App gibt den aktuellen zuletzt
    ([A4.6.1](A4-surnames-and-families.md#A4.6.1), [A4.6.2](A4-surnames-and-families.md#A4.6.2));
  - ein mit dem Namen geschriebener Titel („Ing.“, „MUDr.“, „ml.“) kommt in das Präfix oder Suffix des Namens
    (`--prefix`, `--suffix`), nicht in den Vornamen oder den Familiennamen;
  - **der Name, mit dem eine Person gezeigt wird** (eine geschiedene Frau wieder mit ihrem Geburtsnamen), ist eine
    Wahl des Benutzers, keine Angabe aus einem Eintrag: `strom name primary`. Die Identität der Person (Berichtigung
    des Namens, Abgleich) bleibt beim Geburtsnamen.
- **Nur Methodik:**
  - ein Rang oder Amt, das der Eintrag nennt, ist eine Angabe (`TITL`, `OCCU`), kein Teil des Namens;
  - ein Kind, das der Eintrag nicht nennt (totgeboren, ungetauft verstorben), hat keinen Vornamen; an Stelle des
    Namens wird keine Beschreibung geschrieben;
  - eine Person, die ein schwächerer Eintrag anders genannt hat, behält diesen Namen als Variante; der richtige Name
    wird als Hauptname markiert. Nichts wird gelöscht;
  - ein nur teilweise gelesener Name: [R8.6](R8-reading-scans.md#R8.6).
- **Warum:** eine Beschreibung an Stelle des Namens („totgeborener Sohn“) würden die App und GEDCOM als Vornamen
  zeigen und suchen, und der Abgleich der Namen hielte sie für einen Namen. Dass das Kind ohne Namen starb, ist eine
  Angabe (Tod, Notiz).
- **Bedienung:** Terminal: `strom name add P… "Marie /Vlková/" --kind birth --cite S…`, `strom name primary P…
  "…"` (`--clear` stellt den Geburtsnamen wieder her). Formen des Nachnamens in der App:
  [A4.5](A4-surnames-and-families.md#A4.5), [A4.6](A4-surnames-and-families.md#A4.6).
- **Gilt seit:** Forschung 1.0.0; Präfix und Suffix 1.13.0; der Name, mit dem eine Person gezeigt wird, 1.27.0; ein
  nicht benanntes Kind 1.27.0; der aktuelle Name nach der Heirat 1.36.0
- **Ab Forschung 1.38.0:** als Beschreibung an Stelle des Namens gilt nur ein Name, der ganz eine einzige Gruppe in
  Klammern ist („(dítě)“, „[syn]“). Klammern zwischen Wörtern gehören zum Namen: „(Jan) Josef (Karel) Horák“ bleibt,
  wie er geschrieben ist, bei der Übernahme eines Stammbaums, bei `strom person add`, `strom name add` und bei der
  Synchronisierung aus der App; genauso wie in der App ([A2.3](A2-loading-a-family-tree.md#A2.3)).
- **Ab Forschung 1.44.0:** `strom name primary P… "Marie /Vlková/" --both` zeigt die Person unter beiden Nachnamen
  als einem Namen, zuerst der Ehename, dann der Geburtsname ([A4.6.3](A4-surnames-and-families.md#A4.6.3)); nur bei
  einem Ehenamen. Beide Namen bleiben getrennt. `strom person show` zeigt im Kopf „Marie Vlková Horáková“ und beim
  Namen „Hauptname: beide Nachnamen“; `strom export gedcom --for standard` gibt als ersten Namen beide Nachnamen aus,
  Geburts- und Ehenamen daneben.

<!-- zdroj 1.44.0: research:fbd59980 src/commands/people.ts name primary --both (jen kind married), person show, src/gedcom/export.ts (standard: NAME s oběma, TYPE birth/married) · `strom help name primary` · research CHANGELOG.cs.md 1.44.0 · dirigent:spec/192 K1.8 -->
<!-- zdroj: research:src/core/model.ts NAME_KINDS · research:src/commands/people.ts name add (description), name primary (od v1.27.0), TITLE_OPTIONS (od v1.13.0) · research:assets/method/recording.md "The names a record gives", "A child the record does not name" (od v1.27.0), "People named wrongly by the weaker record" · research:assets/method/intake.md krok 4 · aktuální jméno po sňatku: research:5476514e src/core/married.ts marriedInOrder, src/gedcom/export.ts, src/core/sync.ts name.now (spec 010 K4.1, K4.2) · 1.38.0: research:fb240b4d src/core/people.ts notAName (jedna skupina v závorce; K055) -->

<a id="R10.5.1"></a>
### R10.5.1 Ein falscher Name und eine Notiz werden zurückgezogen

Ein Name oder eine Notiz, die sich als falsch erweisen, werden nicht gelöscht. Sie werden mit Grund zurückgezogen und
bleiben nur in der Historie.

- **Prüft der Code:**
  - ein zurückgezogener Name verschwindet aus allem, was Namen zeigt, liest oder abgleicht: `strom person show`, das
    Briefing des Agenten, GEDCOM (die App zeigt ihn nach dem Laden des Stammbaums nicht), Suche und Abgleich;
  - der Name, mit dem eine Person gezeigt wird, lässt sich nur zurückziehen, wenn die Person noch einen anderen Namen
    hat. Ein Tippfehler darin wird mit `strom person edit --name` berichtigt;
  - ein zurückgezogener Name lässt sich nicht erneut hinzufügen; zurück kommt er mit `strom name restore` und einem
    Grund;
  - eine Notiz wird mit Grund berichtigt (`strom note edit`) oder zurückgezogen (`strom note retract`); zurück kommt
    sie mit `strom note restore`.
- **Bedienung:** Terminal: `strom name retract P… "Josef /Horák/" --reason "…"`, `strom person show P… --history`.
- **Gilt seit:** Forschung 1.18.0

<!-- zdroj: research:src/commands/people.ts name retract (description), name restore, name add ("name.retracted"), note edit/retract/restore (od v1.18.0) · GitHub issue strom-research #3 -->

<a id="R10.5.2"></a>
### R10.5.2 Wie sicher ein Name ist

Der Name einer Person hat einen Grad der Sicherheit wie eine Angabe ([R3.1](R3-verification-and-citation.md#R3.1)):
**Belegt**, **Wahrscheinlich**, **Möglich** oder **Hinweis**. Den Grad gibt der Eintrag, der die Person nennt und den
der Name zitiert.

- **Prüft der Code:**
  - der Grad wird mit der Zitation eingetragen: `strom cite P… S… --status …` gibt die Zitation dem Namen der Person
    und den Grad dem Namen; `strom name add … --cite S… --status …` einem anderen Namen; `strom person add … --cite
    S… --name-status …` dem Namen einer neuen Person (`--status` bei `person add` gilt weiter für Geburt und Tod);
  - **Belegt** nur nach dem ursprünglichen Eintrag mit Primärinformation, genau wie bei einer Angabe
    ([R3.2](R3-verification-and-citation.md#R3.2)). Eine Kopie, ein Register oder ein Stammbaum wird abgelehnt;
  - eine Zitation ohne `--status` gibt einem Namen ohne Grad **Wahrscheinlich**, wenn es ein Eintrag der Forschung
    ist: eine Quelle mit Qualität 2 oder 3, die weder ein Register noch ein abgeleitetes Werk ist und auch keine Quelle
    aus der Strom-App, die die Forschung nicht gelesen hat. Sonst bekommt der Name keinen Grad;
  - ein Name hat nicht den Grad **Widerlegt**: ein anderer Name ist ein Widerspruch ([R5](R5-conflicts.md)) oder ein
    weiterer Name der Person;
  - einen Grad darf jeder Name einer Person haben. Die Bestätigung durch einen Menschen, die Prüfung durch den Agenten
    und die Nummer für die Brücke (`P….N`) hat nur der Identitätsname der Person: der Geburtsname oder der erste Name
    ohne Art ([R10.5](#R10.5)), nicht der Name, mit dem die Person gezeigt wird. Nur er zählt für die Marke des
    Kärtchens in der App ([S7.10](S7-reliability-and-verification.md#S7.10));
  - einen Namen, den ein Mensch anhand des Scans bestätigt hat, ändert der Agent nicht: ein anderer Grad vom Agenten
    wird abgelehnt, eine Zitation ohne `--status` geht durch. Ein Name, den ein Mensch selbst eingetragen hat, bleibt
    ohne Grad, wie er ist;
  - eine Änderung der Wörter eines Namens beendet seine Bestätigung und seine Prüfung.
- **Nur Methodik:** ein Eintrag, der die Person nennt (Taufe, Heirat, Tod), belegt auch ihren Namen. Der Agent
  zitiert den Namen so, wie er im Eintrag steht (`--quote`): **Belegt**, wenn er den Eintrag selbst im Original gelesen
  hat; **Wahrscheinlich**, wenn der Eintrag denselben Namen in einer anderen Sprache schreibt („Joannes“ für „Jan“).
  Ein anderer Name ist kein Grad, sondern ein Widerspruch oder ein weiterer Name (`strom name add`).
- **Prüfung des Namens:** eine Aufgabe zur Prüfung einer Geburt oder Taufe, deren Eintrag auch den Namen zitiert,
  nimmt den Namen mit: der Agent liest denselben Eintrag und vergleicht auch den Namen. Ein von einem Menschen
  bestätigter oder schon belegter Name wird nicht mitgenommen. Der Name allein wird nur auf Wunsch eines Menschen
  geprüft (App, `strom verify facts --fact P….N`). Den Wert des Namens ändert die Prüfung nie
  ([S7.7](S7-reliability-and-verification.md#S7.7)).
- **Bedienung:** Terminal: `strom cite P… S… --quote "…" --status proven|probable|possible|lead`, `strom name add P…
  "…" --cite S… --status …`, `strom person add … --cite S… --name-status …`, `strom person show P…` (Grad des Namens),
  `strom verify done P….N --proven|--kept`, Bestätigung durch einen Menschen `strom verify confirm P….N [--undo]`.
  App: [S7.10](S7-reliability-and-verification.md#S7.10).
- **Warum:** solange ein Name keinen Grad hatte, blieb ein Name aus einem übernommenen Stammbaum für immer **Aus dem
  Stammbaum**, auch wenn der Agent Geburt und Tod aus den Matriken belegt hatte, und die Marke der Person im Baum
  sagte so weniger, als die Forschung weiß (spec 066 P5).
- **Gilt seit:** Forschung 1.36.0

<!-- zdroj: research:6a266761 src/core/namestatus.ts (nameEid P….N, parseNameStatus NAME_STATUSES bez disproven, namesThePerson: !retracted, !isWeak, app jen s reading, quay ≥ 2; usersName confirmed nebo origin user; nameStatusAfter: asked → checkStatus, jinak probable; refuseConfirmedName event.confirmed jen primaryName) · src/core/model.ts:39 NAME_STATUSES · src/core/actions.ts:271-331 person add --name-status ("a status of a name needs the record that names the person"), :783 cite, :854-861 name add · src/core/people.ts:191 primaryName (bez druhu nebo birth), currentName · research:8b92b3ae src/core/verify.ts:19-21, 243-256 nameAlong (BIRT/BAPM/CHR se stejným pramenem, ne confirmed, ne proven), src/commands/verify.ts:70-78 verify facts --fact P….N · assets/method/recording.md:43-52 (cite P… --quote --status proven; probable jinojazyčný tvar; jiné jméno rozpor/name add) · assets/lang/cs.json verify.search.done.name · CHANGELOG.cs.md 1.36.0 „Jména – jak jistá a po sňatku“ · dirigent:spec/066 K6.2, K6.4 · app:docs/ZADANI_VYZKUM_stav-jmena.md Odpověď výzkumu -->

<a id="R10.5.3"></a>
### R10.5.3 Sicherheit der Namen in älteren Forschungen

Eine Forschung, die vor Version 1.36.0 angelegt wurde, zitiert bei Namen Einträge, aber die Namen haben keinen Grad.
Die Korrektur **Wie sicher die Namen sind** errechnet ihn einmal aus den Zitationen, die schon in der Forschung sind.

- **Prüft der Code:**
  - die Korrektur läuft einmal von selbst, beim ersten Start der neuen Version nach der Sicherung der Forschung und
    beim Start der Brücke; auch im Strom-Archiv. Eine neue Forschung startet sie nicht;
  - ein Name ohne Grad, der einen Eintrag der Forschung zitiert (Qualität 2 oder 3, weder ein Register noch ein
    abgeleitetes Werk), bekommt **Wahrscheinlich**. Nie **Belegt**: das gibt nur eine neue Lesung des Originals
    (Prüfung oder eine Zitation mit `--status proven`);
  - eine Zitation, die ein Import mitgebracht hat (ein übernommener Stammbaum, die Quelle, aus der der Name kam, eine
    Quelle aus der Strom-App, die die Forschung nicht gelesen hat), gibt keinen Grad;
  - ein von einem Menschen bestätigter oder eingetragener Name ändert sich nicht;
  - es ändert sich nur der Grad: kein Name, keine Zitation und keine Quelle. Es ist ein Schritt der Historie mit einem
    Grund, kostenlos, nichts wird irgendwohin gesendet;
  - `strom fixes undo name-status` nimmt den Grad wieder weg; einen Namen, der sich seit der Korrektur geändert hat,
    lässt es, wie er ist.
- **In der App:** die App selbst wandelt nichts um; den Grad des Namens nimmt sie nur aus der Datei der Forschung
  ([S7.10](S7-reliability-and-verification.md#S7.10)).
- **Bedienung:** Terminal: `strom fixes` (Liste der Korrekturen), `strom fixes show name-status`, `strom fixes undo
  name-status`.
- **Gilt seit:** Forschung 1.36.0

<!-- zdroj: research:6a266761 src/core/namestatusfix.ts (NAME_STATUS_SINCE 1.36.0, NAME_STATUS_SETTLED, NAME_STATUS_FIX_FILE quality/name-status.json, importsCitation: Source.imported, origin.source, was.cites, app bez reading; researchRecords namesThePerson; nameStatusFixes: !status, !usersName; settleNameStatus první start po záloze, start mostu, i archiv; undo jen nezměněná) · src/core/links.ts LINK_FIX_IDS name-status · assets/lang/cs.json ui.fixes.name-status.* · dirigent:spec/066 K6.5 · app:docs/ZADANI_VYZKUM_stav-jmena.md „Starší stromy“ -->

<a id="R10.6"></a>
## R10.6 Personen, die ein Eintrag nennt

Ein Eintrag nennt mehr Personen als die Hauptperson: Paten, Zeugen, die Hebamme, den trauenden Geistlichen, den
Anzeigenden, Eltern und Großeltern. Alles, was der Eintrag über sie sagt, wird gleich beim ersten Lesen erfasst.

- **Nur Methodik:**
  - jeder in einer Rolle kommt zum Ereignis als Rolle und Name, mit dem, was der Eintrag über ihn sagt, in Klammern:
    „Pate: Jan Horák (Bauer, Lhota Nr. 12)“. Der Geistliche ist der Trauende oder der Taufende;
  - mit einer Person des Stammbaums wird jemand in einer Rolle nur verbunden, wenn der Eintrag es sagt. Derselbe Name
    genügt nicht;
  - was der Eintrag über jede genannte Person sagt (Beruf, Wohnort, Hausnummer), wird ihre Angabe mit dem Datum des
    Eintrags, auch bei den Großeltern. Ein Eintrag, der die Eltern nennt (die Taufe eines Enkels), ist für sie
    Sekundärinformation ([R3.2.1](R3-verification-and-citation.md#R3.2.1));
  - der Ort ist nur die Gemeinde; die Hausnummer kommt in ein eigenes Feld.
- **Warum:** Paten und Zeugen sind oft Verwandte und belegen eine weitere Verbindung; nach Beruf und Haus wird die
  Person weiter gesucht. Dieselbe Seite erneut zu öffnen kostet mehr, als es gleich zu erfassen (Methodik).
- **Bedienung:** Terminal: `strom event add … --with "godparent:…" --house 13`. App: ein wiederkehrender Pate in den
  Hinweisen der Prüfung des Stammbaums ([A5.5](A5-tree-check.md#A5.5)).
- **Gilt seit:** Forschung 1.0.0

<!-- zdroj: research:assets/method/recording.md "Everyone the entry names in a role", "What the entry says about each person", "A place is the municipality only" · research:assets/method/core.md "Extract everything the first time" · research:assets/method/link.md krok 6 -->
