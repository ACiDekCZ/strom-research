<a id="S12"></a>
# S12 Arbeit mit einem Agenten, der den Bildschirm steuert

Ein Agent mit Computersteuerung (Computer Use) oder mit den Werkzeugen der Seite im Browser kann die Strom-App und die
Websites der Archive öffnen wie ein Mensch. Strom überwacht einen solchen Agenten nicht und empfiehlt ihn nicht: auf
dem Bildschirm unterscheidet es ihn nicht von einem Menschen. Das Kapitel sagt, was von den manuellen Aufgaben der
Forschung ([R6](R6-awaiting-action.md)) sich auf dem Bildschirm erledigen lässt und was dem Menschen bleibt. Wie der
Agent der Forschung selbst mit der Computersteuerung umgeht, sagen [R12.10](R12-where-the-agent-works.md#R12.10)
und [A9.4](A9-using-the-app.md#A9.4).

<!-- zdroj: dirigent:analyza/2026-12-14-aplikace-pro-computer-use/pruzkum.md (S3, otázka 5 „ano“), analyza/2026-12-14-spec-186-smysl/analyza.md (bod 4, doporučení C, K-docs), prace/_drobnosti/doc.md (14. 12., Milan) · research:src/agents/files.ts AGENTS.md „## When you have computer use“ -->

<a id="S12.1"></a>
## S12.1 Was Strom überwacht und was nicht

`strom` lehnt einen dem Menschen vorbehaltenen Befehl bei einem Agenten ab, den es erkennt: bei einem Agenten, der ihn
in seiner Kommandozeile startet ([R6.6](R6-awaiting-action.md#R6.6), [R12](R12-where-the-agent-works.md)). Ein Agent,
der in der Strom-App oder im Menü der Forschung klickt, sieht aus wie ein Mensch, und diese Sperre erreicht ihn nicht:
Strom handelt dann, als hätte es ein Mensch getan.

- **Grenzen:**
  - strom schaltet die Computersteuerung weder ab noch ein ([R12.10](R12-where-the-agent-works.md#R12.10));
  - die Regeln der Archive gelten genauso auch dort, wo Strom nicht überwacht: Stufe, Tempo, „nur von Hand“
    ([R9.1](R9-archives.md#R9.1)).
- **Prüft der Code:** nur Befehle `strom` von einem Agenten, den es erkennt; auf dem Bildschirm nichts.
- **Bedienung:** nichts. Terminal: `strom doctor`, Zeile **Browser der Desktop-Apps**.
- **Gilt seit:** Forschung 1.29.0

<!-- zdroj: research:src/cli/main.ts (def.person && isAgent → requireHuman) · src/commands/setup.ts requireHuman (okno systému, které agent nevidí) · src/core/which.ts detectAgent · R12.10 (ovládání počítače strom nehlídá) · dirigent:analyza/2026-12-14-spec-186-smysl/analyza.md bod 4 (v GUI agent vypadá jako člověk, isAgent obejde) -->

<a id="S12.2"></a>
## S12.2 Was sich auf dem Bildschirm erledigen lässt

- **Eine Aufgabe finden:** der Link `?tree=…&research=…&show=waiting&task=T…` öffnet den Eintrag der Aufgabe mit dem
  Detail ([S1.2.1](S1-connecting-app-and-research.md#S1.2.1)). Die Nummer der Aufgabe steht am Ende der Zeile mit den
  Angaben im Detail ([S4.4](S4-research-from-the-app.md#S4.4)) und ist dieselbe wie in der Forschung:
  `strom task list --state waiting`, `strom task show T…` (Link, Buch, Nummern der Bilder, Ordner der Aufgabe).
- **Ergebnis einer Aktion:** die Meldung nach einer Aktion verschwindet von selbst; was beim Eintrag getan wurde,
  bleibt als stille Zeile, bis die Übersicht geschlossen wird („Beantwortet 14:02 · die Aufgabe ist wieder in der
  Warteschlange“, [S4.4](S4-research-from-the-app.md#S4.4)).
- **Bilder in den Ordner der Aufgabe:** Dateien, die unter der Nummer des Bildes (`40.jpg`) im Ordner der Aufgabe
  gespeichert sind (`inbox/<B… Buchtitel>`, **Ordner öffnen** in der App und im Terminal), übernimmt strom selbst: mit
  einer Brücke zur App sofort, sonst in der nächsten Sitzung; die Aufgabe kehrt in die Warteschlange zurück
  ([R9.6](R9-archives.md#R9.6), [R9.9](R9-archives.md#R9.9)). Nur aus einem Archiv mit der Stufe **erlaubt**
  ([R9.1](R9-archives.md#R9.1)).
- **Grenzen:** der Link zu einer Aufgabe, die Nummer der Aufgabe und die stille Zeile nur in einer App, die sie hat;
  Bilder aus einem Archiv einer anderen Stufe speichert der Mensch ([S12.3](#S12.3)).
- **Bedienung:** App: **Wartet auf Bearbeitung**; Terminal: `strom task list --state waiting`, `strom task show T…`,
  `strom media add --inbox --waiting`.
- **Gilt seit:** App 3.39.0 (Link zu einer Aufgabe, Nummer der Aufgabe, stille Zeile); Ordner der Aufgabe ab Forschung
  1.27.0

<!-- zdroj: app:4d689f7c src/deep-link.ts (task), src/ui/research-overview-ui.ts (taskNo, waitingDone), src/waiting-done.ts · research:src/core/inboxsettle.ts (soubory převzaté, až se dopíší), src/commands/tasks.ts task show, task list --state waiting · R9.9 kroky 4–5 · dirigent:prace/_drobnosti/doc.md 14. 12. („co smí: uložit snímky do složky úkolu, archivy allowed“) -->

<a id="S12.3"></a>
## S12.3 Was dem Menschen bleibt

Diese Schritte verweigert die Forschung dem Agenten, oder die Bedingungen des Archivs oder des Dienstes erlauben sie
nur dem Menschen. Auf dem Bildschirm hält Strom sie nicht auf, und deshalb bleiben sie dem Menschen:

| Schritt | Warum | Wo |
|---|---|---|
| eine Aufgabe **beantworten**, eine Website prüfen (**Was ist dort?**), Widersprüche und Hypothesen entscheiden | Antwort und Entscheidung gehören nur dem Menschen | [R6.6](R6-awaiting-action.md#R6.6) |
| **Erneut über den Agenten versuchen** | eine Aufgabe dem Agenten zurückgeben darf nur der Mensch | [R6.7.3](R6-awaiting-action.md#R6.7.3) |
| die Erlaubnis eines Archivs (**Erlaubnis…**) und weitere Zustimmungen und Einstellungen des Menschen | die Erlaubnis gehört nur dem Menschen | [R9.2](R9-archives.md#R9.2) |
| einen Brief oder eine E-Mail senden, eine Zahlung, **Gesendet** | nur auf das Wort des Menschen | [R6.6](R6-awaiting-action.md#R6.6) |
| Anmeldung bei einer Website und die Prüfung „Ich bin kein Roboter“ (CAPTCHA) | Anmeldung und Prüfung will das Archiv vom Menschen | [R9.9](R9-archives.md#R9.9) |
| Bilder aus einem Archiv **nur von Hand** oder **verboten** und von einer Website nur über den Browser eines Menschen | Bedingungen des Archivs | [R9.1](R9-archives.md#R9.1) |
| Schnappschuss aus einem Straßenpanorama (Street View, Mapy.com) | die Dienste erlauben keinem Werkzeug, ihre Bilder zu laden | [S10.3.6](S10-houses.md#S10.3.6) |

- **Grenzen:** Strom sperrt und bremst hier nichts: ein Agent auf dem Bildschirm kann diese Schritte ausführen, und
  Strom merkt es nicht.
- **Prüft der Code:** auf dem Bildschirm nichts. In der Kommandozeile des Agenten lehnt `strom` dieselben Schritte ab
  ([S12.1](#S12.1)).
- **Bedienung:** App: **Wartet auf Bearbeitung**; Terminal: Menü **Was wartet**.
- **Gilt seit:** App 3.39.0, Forschung 1.44.0

<!-- zdroj: R6.6 (jen člověk: odpověď, ověření webu, svolení, rozhodnutí; Odesláno jen na slovo člověka), R6.7.3 (task wake --retry jen člověk), R9.1 (úrovně), R9.9 (přihlášení a kontrola člověka) · research:e859671f strom help house manual (panorama: žádný nástroj) · dirigent:prace/_drobnosti/doc.md 14. 12. (co ne: odpovědi, Zkusit znovu, svolení, odeslání, přihlášení, CAPTCHA, archivy jen ručně, panoramata; Strom computer use nehlídá), analyza/2026-12-14-spec-186-smysl/analyza.md otázka 2 -->
