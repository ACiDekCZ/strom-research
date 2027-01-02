# Rejstřík pojmů

Pojmy výzkumu a aplikace Strom. U každého pojmu je termín v každém jazyce přesně tak, jak ho říká rozhraní, krátká
definice, genealogický protějšek a čísla pravidel, která ho vysvětlují.

Pojmy části R (výzkum) v abecedním pořadí, pak pojmy částí A a S (aplikace a její spojení s výzkumem) v oddílu na
konci. Všechny mají definice ve všech čtyřech jazycích.

<a id="line-run"></a>
### Běh linie

| Jazyk | Termín | Definice |
|---|---|---|
| cs | běh linie (terminál) · Pustit agenta na tuto linii (aplikace) | Samostatná práce agenta jen na úkolech jedné linie, vedle běhů jiných linií a běhu celé fronty. Každá linie má nejvýš jeden běh. |
| en | run of the line (terminal) · Put an agent on this direction (app) | The agent's own work on the tasks of one line only, beside the runs of other lines and the run of the whole queue. Each line has at most one run. |
| de | Lauf der Linie (terminal) · Agent auf diese Richtung ansetzen (app) | Die eigenständige Arbeit des Agenten nur an den Aufgaben einer Linie, neben den Läufen anderer Linien und dem Lauf der ganzen Warteschlange. Jede Linie hat höchstens einen Lauf. |
| pl | przebieg linii (terminal) · Uruchom agenta na tej linii (aplikacja) | Samodzielna praca agenta tylko nad zadaniami jednej linii, obok przebiegów innych linii i przebiegu całej kolejki. Każda linia ma najwyżej jeden przebieg. |

- **Čísla:** [R7.10](cs/R7-when-the-agent-works.md#R7.10), R7.10.1, R7.10.2, R7.10.3, R7.10.4, R2.1.5, S4.1.8, S4.3.3, S4.4.12

<a id="what-the-research-knows"></a>
### Co ví výzkum

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Co ví výzkum | Dialog osoby a oddíl panelu výzkumu v aplikaci: rozpory, hypotézy a prohledané prameny, které výzkum o osobě vede. |
| en | What the research knows | The person's dialog and a section of the research panel in the app: the conflicts, hypotheses and searched sources the research keeps about the person. |
| de | Was die Forschung weiß | Dialog einer Person und Abschnitt des Forschungsbereichs in der App: Widersprüche, Hypothesen und durchsuchte Quellen, die die Forschung zu der Person führt. |
| pl | Co wie badanie | Okno dialogowe osoby i sekcja panelu badania w aplikacji: sprzeczności, hipotezy i przeszukane źródła, które badanie prowadzi o osobie. |

- **Čísla:** [R5.6](cs/R5-conflicts.md#R5.6), S3, S3.1, S3.2, S3.4, S3.7

<a id="session-time-limit"></a>
### Čas na jeden úkol

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Čas na jeden úkol (terminal, `run.minutes`) | Nejdelší doba jednoho sezení samostatné práce, výchozí 60 minut. Pak strom agenta zastaví a úkol vrátí do fronty. |
| en | Time for one task (ui.alone.minutes) | The longest time of one session of working alone, 60 minutes by default. Then strom stops the agent and returns the task to the queue. |
| de | Zeit für eine Aufgabe | Die längste Dauer einer Sitzung, wenn der Agent allein arbeitet, Standard 60 Minuten. Danach hält strom den Agenten an und bringt die Aufgabe in die Warteschlange zurück. |
| pl | Czas na jedno zadanie | Najdłuższy czas jednej sesji samodzielnej pracy, domyślnie 60 minut. Potem strom zatrzymuje agenta i przywraca zadanie do kolejki. |

- **Čísla:** [R7.2](cs/R7-when-the-agent-works.md#R7.2)

<a id="awaiting-reply"></a>
### Čeká na odpověď

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Čeká na odpověď (`ui.wait.sent.title`, app `waitingPhaseSent`) | Dopis, dotaz na rodinu nebo jiný dotaz označený jako odeslaný. Úkol čeká, až přijde odpověď; do čísla aplikace se nepočítá. |
| en | Waiting for a reply (terminal) · Awaiting a reply (app) | A letter, a request to the family or another request marked as sent. The task waits until the answer comes; it is not counted in the app's number. |
| de | Wartet auf Antwort | Ein Brief, eine Anfrage an die Familie oder eine andere Anfrage, als gesendet markiert. Die Aufgabe wartet, bis eine Antwort kommt; in die Zahl der App zählt sie nicht. |
| pl | Czeka na odpowiedź | List, zapytanie do rodziny lub inne zapytanie oznaczone jako wysłane. Zadanie czeka, aż przyjdzie odpowiedź; do liczby w aplikacji się nie liczy. |

- **Genealogicky:** záznam v korespondenčním deníku výzkumu (correspondence log).
- **Čísla:** [R6.7](cs/R6-awaiting-action.md#R6.7), R6.1.1, R6.4, R6.7.1

<a id="awaiting-action"></a>
### Čeká na vyřízení

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Čeká na vyřízení (app, `research.waiting`) · Co čeká (terminal, `ui.menu.waitlist`) | Jeden seřazený seznam všeho, na co výzkum čeká od člověka: čekající úkoly, otázky archivů, nové verze vyprávění, otázky k místům a v terminálu i rozhodnutí, která jdou jen tam. |
| en | Awaiting action (app) · What waits (terminal) | One ordered list of everything the research waits for from a person: waiting tasks, questions of archives, new versions of stories, questions about places, and in the terminal also the decisions made only there. |
| de | Wartet auf Bearbeitung (app) · Was wartet (terminal) | Eine einzige geordnete Liste von allem, worauf die Forschung vom Menschen wartet: wartende Aufgaben, Fragen der Archive, neue Fassungen von Erzählungen, Fragen zu Orten und im Terminal auch Entscheidungen, die nur dort gehen. |
| pl | Czeka na załatwienie (app) · Co czeka (terminal) | Jedna uporządkowana lista wszystkiego, na co badanie czeka od człowieka: czekające zadania, pytania archiwów, nowe wersje opowieści, pytania o miejsca, a w terminalu także decyzje, które załatwia się tylko tam. |

- **Čísla:** [R6.1](cs/R6-awaiting-action.md#R6.1), R6.1.1, R6.4, R6.5, S2.3, S4.4, S4.4.2, S4.4.3

<a id="reader"></a>
### Čtenář

| Jazyk | Termín | Definice |
|---|---|---|
| cs | čtenář, čtenáři (terminal, `strom read`) | Samostatný běh agenta s čistým kontextem, který přečte dávku pohledů na snímky a napíše jen svou zprávu. Do výzkumu nezapisuje. |
| en | reader, readers (terminal, `strom read`) | A separate run of the agent with a clean context that reads a batch of views of images and writes only its report. It never writes to the research. |
| de | Leser (terminal, `strom read`) | Ein eigener Lauf des Agenten mit leerem Kontext, der einen Stapel Ansichten von Bildern liest und nur seinen Bericht schreibt. In die Forschung schreibt er nie. |
| pl | czytelnik, czytelnicy (terminal, `strom read`) | Osobne uruchomienie agenta z czystym kontekstem, które odczytuje partię widoków skanów i pisze tylko swój raport. Do badania nie zapisuje. |

- **Čísla:** [R8.3](cs/R8-reading-scans.md#R8.3), R8.3.1, R8.3.3, R8.3.7, R1.7

<a id="reading-until-found"></a>
### Čtení do nálezu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | `strom read --until-found` | Čtení, ve kterém po prvním nahlášeném nálezu nezačne žádný další čtenář. Prohledané jsou jen přečtené snímky; hledání se zapíše jako částečné. |
| en | `strom read --until-found` | A reading in which no further reader starts after the first reported find. Only the images read count as searched; the search is recorded as partial. |
| de | `strom read --until-found` | Eine Lesung, in der nach dem ersten gemeldeten Fund kein weiterer Leser beginnt. Nur gelesene Bilder gelten als durchsucht; die Suche wird als teilweise erfasst. |
| pl | `strom read --until-found` | Odczyt, w którym po pierwszym zgłoszonym znalezisku nie zaczyna żaden kolejny czytelnik. Przeszukane są tylko odczytane skany; wyszukiwanie zapisuje się jako częściowe. |

- **Čísla:** [R8.3.5](cs/R8-reading-scans.md#R8.3.5)

<a id="batch"></a>
### Dávka

| Jazyk | Termín | Definice |
|---|---|---|
| cs | dávka, dávky (terminal, `strom read --batch`) | Pohledy, které čte jeden čtenář: výchozí 10, nejvýš 12. Dvoustrana čtená v půlkách jsou dva pohledy. |
| en | batch (terminal, `strom read --batch`) | The views one reader reads: 10 by default, at most 12. A double page read in halves is two views. |
| de | Stapel (terminal, `strom read --batch`) | Die Ansichten, die ein Leser liest: standardmäßig 10, höchstens 12. Eine in Hälften gelesene Doppelseite sind zwei Ansichten. |
| pl | partia (terminal, `strom read --batch`) | Widoki, które czyta jeden czytelnik: domyślnie 10, najwyżej 12. Rozkładówka czytana w połówkach to dwa widoki. |

- **Čísla:** [R8.3.1](cs/R8-reading-scans.md#R8.3.1), R8.4

<a id="place-history"></a>
### Dějiny místa

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Dějiny místa (app) · Dějiny míst (app, správa) | Doložené události v místě a okolí zhruba do 10 km. Hledají se, jen když je člověk zapne nebo o místo požádá. |
| en | Local history (app) · History of places (app, management) | Documented events in the place and its surroundings up to roughly 10 km. They are looked for only when a person switches them on or asks for the place. |
| de | Ortsgeschichte (app) · Geschichte der Orte (app, Verwaltung) | Belegte Ereignisse am Ort und in der Umgebung bis etwa 10 km. Sie werden nur gesucht, wenn der Mensch sie einschaltet oder um den Ort bittet. |
| pl | Historia miejsca (app) · Historia miejsc (app, zarządzanie) | Udokumentowane wydarzenia w miejscu i okolicy mniej więcej do 10 km. Szuka się ich tylko wtedy, gdy człowiek je włączy lub poprosi o miejsce. |

- **Genealogicky:** místní dějiny (local history) jako kontext.
- **Čísla:** [R4.7](cs/R4-places.md#R4.7), R4.7.1–R4.7.4, R4.6, [S4.8](cs/S4-research-from-the-app.md#S4.8), [A6.3.3](cs/A6-views.md#A6.3.3), A7.5.1

<a id="batch-of-images"></a>
### Dávka snímků

| Jazyk | Termín | Definice |
|---|---|---|
| cs | dávka snímků (terminál, `strom media save --image 2-80`) | Řada snímků, kterou v Claude Code strom načte jeden po druhém uvnitř karty archivu, v časech předem zamluvených podle tempa archivu. Agent opakuje jedno krátké volání. |
| en | batch of images (terminal, `strom media save --image 2-80`) | A run of images that strom in Claude Code loads one after another inside the archive's tab, at times reserved ahead by the archive's pace. The agent repeats one short call. |
| de | Stapel von Bildern (terminal, `strom media save --image 2-80`) | Eine Reihe von Bildern, die strom in Claude Code nacheinander im Tab des Archivs lädt, zu Zeiten, die nach dem Tempo des Archivs vorab reserviert sind. Der Agent wiederholt einen kurzen Aufruf. |
| pl | partia skanów (terminal, `strom media save --image 2-80`) | Seria skanów, które strom w Claude Code wczytuje jeden po drugim wewnątrz karty archiwum, w czasach zarezerwowanych z góry według tempa archiwum. Agent powtarza jedno krótkie wywołanie. |

- **Čísla:** [R9.5.4](cs/R9-archives.md#R9.5.4), R9.5.3, R9.5

<a id="research-diary"></a>
### Deník výzkumu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Deník výzkumu (terminal, `strom diary`) · Deník (app, **Přehled výzkumu**) | Co výzkum dělal a našel, den po dni nebo za období. V terminálu u dne počty a několik vět, pod nimi každé sezení s úkolem, hledáním, novými osobami a údaji, výsledkem a dalším krokem. V aplikaci pohledy **Co se stalo**, **Podle osob**, **Sezení** a **Změny** s obdobím, filtry a hledáním. Skládá se jen ze zapsaných sezení a změn, bez AI. |
| en | Research diary (terminal, `strom diary`) · Diary (app, **Research overview**) | What the research did and found, day by day or over a period. In the terminal for each day its counts and a few sentences, under them each session with its task, its searches, new people and details, its result and its next step. In the app the views **What happened**, **By person**, **Sessions** and **Changes** with a period, filters and a search. Made only of the sessions and changes written down, without AI. |
| de | Forschungstagebuch (terminal, `strom diary`) · Tagebuch (app, **Forschungsübersicht**) | Was die Forschung getan und gefunden hat, Tag für Tag oder über einen Zeitraum. Im Terminal zu jedem Tag die Zahlen und einige Sätze, darunter jede Sitzung mit Aufgabe, Suchen, neuen Personen und Angaben, Ergebnis und nächstem Schritt. In der App die Ansichten **Was passiert ist**, **Nach Personen**, **Sitzungen** und **Änderungen** mit Zeitraum, Filtern und Suche. Nur aus den aufgezeichneten Sitzungen und Änderungen, ohne KI. |
| pl | Dziennik badań (terminal, `strom diary`) · Dziennik (app, **Przegląd badania**) | Co badanie robiło i znalazło, dzień po dniu lub w okresie. W terminalu przy każdym dniu liczby i kilka zdań, pod nimi każda sesja z zadaniem, wyszukiwaniami, nowymi osobami i danymi, wynikiem i następnym krokiem. W aplikacji widoki **Co się stało**, **Według osób**, **Sesje** i **Zmiany** z okresem, filtrami i wyszukiwaniem. Tylko z zapisanych sesji i zmian, bez AI. |

- **Genealogicky:** výzkumný deník (research log), tady složený ze zapsaných sezení a hledání.
- **Čísla:** [R1.11](cs/R1-research-in-brief.md#R1.11), [S4.1.9](cs/S4-research-from-the-app.md#S4.1.9), S4.1.10, S4.1.11, S4.1, S4.1.2, S4.1.6

<a id="todays-name"></a>
### Dnešní název a starý název

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Dnes · starý název · jiný zápis | První název místa je dnešní úřední název v jazyce země, kde místo dnes leží. Staré názvy a jiné zápisy jsou vedle něj s jazykem a roky. |
| en | Today · old name · other spelling | The first name of a place is today's official name in the language of the country where the place lies today. Old names and other spellings stand beside it with language and years. |
| de | Heute · alter Name · andere Schreibung | Der erste Name eines Ortes ist der heutige amtliche Name in der Sprache des Landes, in dem der Ort heute liegt. Alte Namen und andere Schreibungen stehen neben ihm, mit Sprache und Jahren. |
| pl | Dziś · dawna nazwa · inny zapis | Pierwsza nazwa miejsca to dzisiejsza urzędowa nazwa w języku kraju, w którym miejsce dziś leży. Dawne nazwy i inne zapisy są obok niej z językiem i latami. |

- **Genealogicky:** historické názvy lokality, exonyma.
- **Čísla:** [R4.2](cs/R4-places.md#R4.2)

<a id="finish-session"></a>
### Dokončit a skončit

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Dokončit a skončit (app) · `strom session finish` (terminal) | Žádost, aby agent zapsal, co našel, a sezení zavřel. Další sezení běhu nezačne. |
| en | Finish and stop (app, live.finishSession) | A request that the agent writes what it found and closes the session. No further session of the run starts. |
| de | Abschließen und beenden (app) | Die Bitte, dass der Agent erfasst, was er gefunden hat, und die Sitzung schließt. Eine weitere Sitzung des Laufs beginnt nicht. |
| pl | Dokończ i zakończ (app) | Prośba, aby agent zapisał, co znalazł, i zamknął sesję. Kolejna sesja przebiegu się nie zaczyna. |

- **Čísla:** [R7.3](cs/R7-when-the-agent-works.md#R7.3)

<a id="end-now"></a>
### Ukončit hned

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Ukončit hned (app) · `strom run stop <run-…> --finish` (terminál) | Žádost, aby běh skončil hned: agent zapíše, co k úkolu našel, a sezení zavře; rozpracovaný úkol zůstane ve frontě. Z aplikace i ze zařízení přímo, bez terminálu. |
| en | End now (app) · `strom run stop <run-…> --finish` (terminal) | A request that a run ends at once: the agent writes what it found for the task and closes the session; the task at work stays in the queue. From the app and from a device directly, without the terminal. |
| de | Sofort beenden (app) · `strom run stop <run-…> --finish` (Terminal) | Die Bitte, dass ein Lauf sofort endet: der Agent erfasst, was er zur Aufgabe gefunden hat, und schließt die Sitzung; die begonnene Aufgabe bleibt in der Warteschlange. Aus der App und von einem Gerät direkt, ohne Terminal. |
| pl | Zakończ teraz (app) · `strom run stop <run-…> --finish` (terminal) | Prośba, aby przebieg zakończył się od razu: agent zapisuje, co znalazł do zadania, i zamyka sesję; rozpoczęte zadanie zostaje w kolejce. Z aplikacji i z urządzenia bezpośrednio, bez terminala. |

- **Čísla:** [S4.1.8](cs/S4-research-from-the-app.md#S4.1.8), R7.10.2, S5.12

<a id="proven"></a>
### Doložené

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Doložené (app; terminal od výzkumu 1.26.0) · doloženo (terminal 1.25.2) | Nejvyšší stupeň: kód chce citaci z pramene, který není slabý, s primární informací, od výzkumu 1.29.0 citaci samotného původního záznamu; metodika navíc vlastní čtení původního záznamu, který údaj uvádí přímo. |
| en | Proven (app) · proven (terminal) | The highest degree: the code requires a citation from a source that is not weak, with primary information, from research 1.29.0 a citation of the original record itself; the method also requires reading the original record that states the fact directly. |
| de | Belegt (app) · belegt (terminal) | Der höchste Grad: der Code verlangt eine Zitation aus einer Quelle, die nicht schwach ist, mit Primärinformation, ab Forschung 1.29.0 eine Zitation des ursprünglichen Eintrags selbst; die Methodik zusätzlich eine eigene Lesung des ursprünglichen Eintrags, der die Angabe direkt nennt. |
| pl | Udokumentowane (app) · udokumentowane (terminal) | Najwyższy stopień: kod wymaga cytatu ze źródła, które nie jest słabe, z informacją pierwotną, od badania 1.29.0 cytatu samego aktu oryginalnego; metodyka ponadto własnego odczytu aktu oryginalnego, który podaje daną wprost. |

- **Genealogicky:** prokázaný závěr z přímého důkazu v původním prameni s primární informací.
- **Čísla:** [R3.2](cs/R3-verification-and-citation.md#R3.2), R3.2.2, R3.1, R3.5, R3.5.2

<a id="queue"></a>
### Fronta

| Jazyk | Termín | Definice |
|---|---|---|
| cs | fronta | Otevřené úkoly všech běžících linií v pořadí, v jakém je agent bere. |
| en | queue | The open tasks of all running lines, in the order the agent takes them. |
| de | Warteschlange | Die offenen Aufgaben aller laufenden Linien in der Reihenfolge, in der der Agent sie nimmt. |
| pl | kolejka | Otwarte zadania wszystkich trwających linii w kolejności, w jakiej bierze je agent. |

- **Čísla:** [R2.2](cs/R2-lines-and-queue.md#R2.2), R2.2.1, R2.2.2, R2.2.3, R2.4, S4.2.4, S4.2.5

<a id="reasoning-effort"></a>
### Hloubka uvažování

| Jazyk | Termín | Definice |
|---|---|---|
| cs | hloubka uvažování, `model.effort` (terminál) · Důkladnost čtenáře, Důkladnost u agenta (aplikace) | Jak dlouho model agenta přemýšlí, než odpoví, v sezeních, která spouští strom. Doporučená je medium; vyšší rychleji spotřebuje limity předplatného a zvýšit ji smí jen člověk. |
| en | reasoning effort, `model.effort` (terminal) · Thoroughness of a reader, Thoroughness of the agent (app) | How long the agent's model thinks before it answers, in the sessions strom starts. Medium is recommended; a higher one uses up a plan's limits sooner, and only a person may raise it. |
| de | Denkaufwand, `model.effort` (terminal) · Gründlichkeit des Lesers, Gründlichkeit des Agenten (app) | Wie lange das Modell des Agenten nachdenkt, bevor es antwortet, in den Sitzungen, die strom startet. Empfohlen ist medium; ein höherer verbraucht die Limits des Abonnements schneller, und erhöhen darf ihn nur ein Mensch. |
| pl | głębokość rozumowania, `model.effort` (terminal) · Staranność czytelnika, Dokładność agenta (aplikacja) | Jak długo model agenta się zastanawia, zanim odpowie, w sesjach, które uruchamia strom. Zalecana jest medium; większa szybciej zużywa limity subskrypcji i zwiększyć ją może tylko człowiek. |

- **Čísla:** [R12.11](cs/R12-where-the-agent-works.md#R12.11), R8.8.1, S4.2.3, S4.4.17

<a id="browser-only-archive"></a>
### Jen přes prohlížeč člověka

| Jazyk | Termín | Definice |
|---|---|---|
| cs | jen přes prohlížeč člověka (terminal, `strom doctor`) · archiv jen přes prohlížeč (app, řádek **Prohlížeč**) | Archiv, kam smí jen prohlížeč člověka: podle podmínek archivu nebo podle robots.txt, který zakazuje celý web. Žádné stažení webu ani stahovač; nejvýš prohlížeč agenta se svolením „přes prohlížeč“, jinak snímky uloží člověk. |
| en | only through a person's browser (terminal) · browser-only archive (app, row **Browser**) | An archive only a person's browser may enter: by the archive's terms or by a robots.txt that closes the whole site. No web fetch and no downloader; at most the agent's browser with the permission "through the browser", otherwise a person saves the images. |
| de | nur über den Browser eines Menschen (terminal) · Archiv, das nur im Browser zugänglich ist (app, Zeile **Browser**) | Ein Archiv, das nur der Browser eines Menschen betreten darf: nach den Bedingungen des Archivs oder nach einer robots.txt, die die ganze Website sperrt. Kein Webabruf und kein Downloader; höchstens der Browser des Agenten mit der Erlaubnis „über den Browser“, sonst speichert ein Mensch die Bilder. |
| pl | tylko przez przeglądarkę człowieka (terminal) · archiwum dostępne tylko przez przeglądarkę (app, wiersz **Przeglądarka**) | Archiwum, do którego wolno wejść tylko przeglądarce człowieka: według warunków archiwum albo według robots.txt, który zamyka całą witrynę. Bez pobierania stron i bez programu pobierającego; najwyżej przeglądarka agenta za zgodą „przez przeglądarkę”, w przeciwnym razie skany zapisuje człowiek. |

- **Čísla:** [R9.1](cs/R9-archives.md#R9.1), R9.2, R9.4, R9.8, R9.10

<a id="terminal-only"></a>
### Jen tady v terminálu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Jen tady v terminálu (v aplikaci Strom nejsou) (`ui.wait.only.head`) | Položky, které aplikace nedostane a které se vyřizují jen v terminálu: stromy z aplikace, čtení snímků, rozpory a mírnější podmínky archivu. |
| en | Only here in the terminal (not in the Strom app) | Items the app does not get and that are dealt with only in the terminal: trees from the app, the reading of scans, conflicts and milder terms of an archive. |
| de | Nur hier im Terminal (nicht in der Strom-App) | Einträge, die die App nicht bekommt und die nur im Terminal erledigt werden: Stammbäume aus der App, das Lesen der Scans, Widersprüche und mildere Bedingungen eines Archivs. |
| pl | Tylko tutaj w terminalu (nie ma ich w aplikacji Strom) | Pozycje, których aplikacja nie dostaje i które załatwia się tylko w terminalu: drzewa z aplikacji, odczyt skanów, sprzeczności i łagodniejsze warunki archiwum. |

- **Čísla:** [R6.1.1](cs/R6-awaiting-action.md#R6.1.1), R6.3, R6.5

<a id="namesake"></a>
### Jmenovec

| Jazyk | Termín | Definice |
|---|---|---|
| cs | jmenovec | Jiná osoba stejného jména. Zápis patří hledané osobě, jen když ji určí víc než jméno: rok, místo, dům, povolání, manžel nebo manželka, rodiče. |
| en | namesake | Another person of the same name. A record belongs to the person sought only when more than the name identifies them: year, place, house, occupation, spouse, parents. |
| de | Namensvetter | Eine andere Person gleichen Namens. Ein Eintrag gehört der gesuchten Person nur, wenn mehr als der Name sie bestimmt: Jahr, Ort, Haus, Beruf, Ehepartner, Eltern. |
| pl | imiennik | Inna osoba o tym samym imieniu i nazwisku. Wpis należy do poszukiwanej osoby tylko wtedy, gdy wskazuje ją coś więcej niż imię: rok, miejsce, dom, zawód, małżonek, rodzice. |

- **Genealogicky:** identifikace osoby (identity), rozlišení jmenovců.
- **Čísla:** [R10.1](cs/R10-people-and-hypotheses.md#R10.1), R10.2, R10.3

<a id="subscription-limit"></a>
### Limit předplatného

| Jazyk | Termín | Definice |
|---|---|---|
| cs | limit předplatného | Hranice plánu agenta, na kterou agent v sezení narazil. Běh skončí a nečeká. |
| en | subscription limit (ui.run.stop.limit) | The limit of the agent's plan that the agent ran into during a session. The run ends and does not wait. |
| de | Limit des Abonnements | Die Grenze des Plans des Agenten, auf die der Agent in einer Sitzung gestoßen ist. Der Lauf endet und wartet nicht. |
| pl | limit subskrypcji | Granica planu agenta, na którą agent natrafił w sesji. Przebieg się kończy i nie czeka. |

- **Čísla:** [R7.6](cs/R7-when-the-agent-works.md#R7.6), R7.10.3

<a id="line"></a>
### Linie výzkumu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | linie výzkumu, linie | Jeden cíl výzkumu: předkové osoby, potomci osoby, nebo jedna otázka. Každý úkol patří k některé linii. |
| en | line (terminal) · direction (app) | One goal of the research: the ancestors of a person, the descendants of a person, or one question. Every task belongs to some line. |
| de | Richtung (app, terminal: `ui.more.research`) · Linie (terminal, Arbeit außerhalb der Linien) | Ein Ziel der Forschung: die Vorfahren einer Person, die Nachkommen einer Person oder eine Frage. Jede Aufgabe gehört zu einer Linie. |
| pl | linia | Jeden cel badania: przodkowie osoby, potomkowie osoby albo jedno pytanie. Każde zadanie należy do którejś linii. |

- **Genealogicky:** cíl výzkumu (research objective) ve smyslu GPS.
- **Čísla:** [R2.1](cs/R2-lines-and-queue.md#R2.1), R2.1.1, R2.1.2, R2.1.3, R2.1.4, R2.1.5, R2.1.6, R7.10, S3.3

<a id="source-transcriptions-setting"></a>
### Moje přepisy pramenů

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Moje přepisy pramenů: Vodítko (výchozí) · Doloženo (`treeSettings.transcripts`); Přepis ověřen (`sources.verified`) | Nastavení stromu, jak výzkum bere přepisy z aplikace: jako vodítko, nebo jako první čtení záznamu (údaj pak Pravděpodobné). |
| en | My source transcriptions: Lead · Evidence; Transcription verified | A tree setting for how the research takes transcriptions from the app: as a lead, or as the first reading of the record (the fact is then Probable). |
| de | Meine Quellenabschriften: Hinweis · Beleg; Abschrift geprüft | Einstellung des Stammbaums, wie die Forschung Abschriften aus der App nimmt: als Hinweis oder als erste Lesung des Eintrags (die Angabe ist dann Wahrscheinlich). |
| pl | Moje transkrypcje źródeł: Wskazówka · Udokumentowane; Transkrypcja zweryfikowana | Ustawienie drzewa, jak badanie traktuje transkrypcje z aplikacji: jako wskazówkę albo jako pierwszy odczyt aktu (dana jest wtedy Prawdopodobne). |

- **Čísla:** [R3.5.1](cs/R3-verification-and-citation.md#R3.5.1), R3.5.2, A3.1.3, R3.8

<a id="religion"></a>
### Náboženství

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Náboženství (`RELI`) · v aplikaci Vyznání | Údaj osoby: víra tak, jak ji zápis u osoby píše (slovem nebo značkou ve sloupci), s citací zápisu a jeho datem. Nikdy se neodvozuje; jedna víra je jeden údaj, změněné vyznání je další. |
| en | Religion (`RELI`) | A person's fact: the faith as the record writes it of them (a word or a mark in its column), with the record cited and its date. Never inferred; one faith is one fact, a changed faith another. |
| de | Religion (`RELI`) · in der App Konfession | Eine Angabe der Person: die Konfession, wie der Eintrag sie bei ihr schreibt (als Wort oder Zeichen in der Spalte), mit dem Eintrag als Quelle und seinem Datum. Nie erschlossen; eine Konfession ist eine Angabe, eine gewechselte eine weitere. |
| pl | Wyznanie (`RELI`) | Fakt osoby: wiara tak, jak zapisuje ją akt przy osobie (słowem lub znakiem w kolumnie), z cytowaniem aktu i jego datą. Nigdy nie wywodzone; jedna wiara to jeden fakt, zmienione wyznanie kolejny. |

- **Genealogicky:** vyznání v matrice (sloupec náboženství).
- **Čísla:** [R3.11](cs/R3-verification-and-citation.md#R3.11), A6.7.2

<a id="report-a-problem"></a>
### Nahlásit problém

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Nahlásit problém (terminal, `ui.maintenance.report`) · `strom error` | Jeden soubor ZIP se zprávou o problému: počítač, instalace, `strom doctor`, agenti, konektory, most a výzkum jen v číslech, bez lidí z rodokmenu. Strom nic neodesílá, soubor pošle člověk. |
| en | Report a problem (terminal) · `strom error` | One ZIP file with a report of the problem: the computer, the installation, `strom doctor`, the agents, connectors, the bridge and the research in numbers only, nothing of the family tree's people. Strom sends nothing; a person sends the file. |
| de | Ein Problem melden (terminal) · `strom error` | Eine ZIP-Datei mit einem Bericht über das Problem: Computer, Installation, `strom doctor`, Agenten, Konnektoren, Brücke und die Forschung nur in Zahlen, nichts über die Menschen des Stammbaums. Strom sendet nichts; die Datei schickt ein Mensch. |
| pl | Zgłosić problem (terminal) · `strom error` | Jeden plik ZIP z raportem o problemie: komputer, instalacja, `strom doctor`, agenci, konektory, most i badanie tylko w liczbach, nic o ludziach z drzewa. Strom niczego nie wysyła; plik wysyła człowiek. |

- **Čísla:** [R13.1](cs/R13-reporting-a-problem.md#R13.1), R13.2, R13.3, R13.5, R13.7

<a id="strom-ask"></a>
### Nápověda Stromu v rozhovoru

| Jazyk | Termín | Definice |
|---|---|---|
| cs | `strom ask` · `strom doc <kód>` (terminál) | Rozhovor s agentem jako nápovědou ke Stromu: odpovídá z dokumentace, nápovědy příkazů, stavu stromu a kódu nainstalované verze a nic nemění. `strom doc <kód>` vypíše pravidla dokumentace k chybě s tím kódem. |
| en | `strom ask` · `strom doc <code>` (terminal) | A conversation with the agent as Strom's help: it answers from the documentation, the commands' help, the tree's state and the code of the installed version, and changes nothing. `strom doc <code>` prints the documentation's rules for an error with that code. |
| de | `strom ask` · `strom doc <Code>` (Terminal) | Ein Gespräch mit dem Agenten als Strom-Hilfe: er antwortet aus der Dokumentation, der Hilfe der Befehle, dem Zustand des Stammbaums und dem Code der installierten Version und ändert nichts. `strom doc <Code>` gibt die Regeln der Dokumentation zu einem Fehler mit diesem Code aus. |
| pl | `strom ask` · `strom doc <kod>` (terminal) | Rozmowa z agentem jako pomocą do Stromu: odpowiada z dokumentacji, pomocy poleceń, stanu drzewa i kodu zainstalowanej wersji i niczego nie zmienia. `strom doc <kod>` wypisuje reguły dokumentacji do błędu z tym kodem. |

- **Čísla:** [R1.12](cs/R1-research-in-brief.md#R1.12), R1.8

<a id="in-hand"></a>
### Náskok

| Jazyk | Termín | Definice |
|---|---|---|
| cs | náskok (podmínka Claude usage) | O kolik bodů je využití týdne pod uplynulou částí týdne (uplynulo − využito). |
| en | in hand | By how many points the week's usage is below the part of the week passed (passed − used). |
| de | Vorsprung | Um wie viele Punkte die Nutzung der Woche unter dem vergangenen Teil der Woche liegt (vergangen − genutzt). |
| pl | zapas | O ile punktów wykorzystanie tygodnia jest poniżej upłyniętej części tygodnia (upłynęło − wykorzystano). |

- **Čísla:** [R7.5](cs/R7-when-the-agent-works.md#R7.5), R7.5.1, R7.5.2, R7.5.3

<a id="unlocated-place"></a>
### Nedohledané místo

| Jazyk | Termín | Definice |
|---|---|---|
| cs | nedohledáno (terminal) · Výzkum neurčil (app) | Místo, které výzkum nedokázal jistě určit. Zůstane mimo mapu se zápisem, proč a co by rozhodlo. |
| en | not located (terminal) · Not identified by the research (app) | A place the research could not identify with certainty. It stays off the map with a note of why and what would decide. |
| de | nicht gefunden (terminal) · Von der Forschung nicht bestimmt (app) | Ein Ort, den die Forschung nicht sicher bestimmen konnte. Er bleibt ohne Karte, mit einem Eintrag, warum und was entscheiden würde. |
| pl | nie odnaleziono (terminal) · Badanie nie ustaliło (app) | Miejsce, którego badanie nie zdołało pewnie ustalić. Zostaje poza mapą z zapisem, dlaczego i co by rozstrzygnęło. |

- **Čísla:** [R4.1](cs/R4-places.md#R4.1), R4.1.2, A6.5.10

<a id="negative-search"></a>
### Negativní hledání

| Jazyk | Termín | Definice |
|---|---|---|
| cs | záporné hledání (terminal, `tune.negatives.why`); `--result negative` | Zapsané hledání, které v přesně vymezeném rozsahu nic nenašlo. Je výsledkem a brání hledat totéž znovu. |
| en | negative search (terminal) | A written search that found nothing in an exactly defined range. It is a result and prevents searching the same again. |
| de | negative Suche (terminal) | Eine erfasste Suche, die in einem genau abgegrenzten Umfang nichts gefunden hat. Sie ist ein Ergebnis und verhindert, dasselbe noch einmal zu suchen. |
| pl | negatywne wyszukiwanie (terminal) | Zapisane wyszukiwanie, które w dokładnie określonym zakresie niczego nie znalazło. Jest wynikiem i chroni przed ponownym szukaniem tego samego. |

- **Genealogicky:** negativní nález (negative search); podklad negativního důkazu.
- **Čísla:** [R3.6](cs/R3-verification-and-citation.md#R3.6), R3.6.1, S3.6, R8.3.3, R8.3.5, R8.6

<a id="parked-task"></a>
### Odložený úkol

| Jazyk | Termín | Definice |
|---|---|---|
| cs | odložený (`ui.review.state.parked`) · Odložit (app) | Úkol stranou fronty i seznamu Čeká na vyřízení. S datem se vrátí sám v ten den, bez data až po probuzení. |
| en | parked (terminal) · Park (app) | A task set aside from the queue and from the list Awaiting action. With a date it returns by itself on that day, without a date only when woken. |
| de | zurückgestellt (terminal) · Zurückstellen (app) | Eine Aufgabe außerhalb der Warteschlange und der Liste Wartet auf Bearbeitung. Mit einem Datum kehrt sie an diesem Tag von selbst zurück, ohne Datum erst, wenn sie geweckt wird. |
| pl | odłożone (terminal) · Odłóż (app) | Zadanie poza kolejką i poza listą Czeka na załatwienie. Z datą wraca samo w tym dniu, bez daty dopiero po obudzeniu. |

- **Čísla:** [R6.7.2](cs/R6-awaiting-action.md#R6.7.2)

<a id="retracted-source"></a>
### Odvolaný pramen

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Smazat pramen… (app) · `strom source retract` · odvolaný (`strom source list --retracted`) | Pramen, který člověk smazal: výzkum ho neodstraní, ale odvolá. Citace se z údajů odeberou a uchovají v prameni, hodnoty zůstanou; `strom source restore` pramen vrátí i s citacemi. |
| en | Delete source… (app) · `strom source retract` · retracted (`strom source list --retracted`) | A source the person deleted: the research does not remove it but retracts it. Its citations are taken off the facts and kept in the source, the values stay; `strom source restore` puts the source back with its citations. |
| de | Quelle löschen… (app) · `strom source retract` · zurückgezogen (`strom source list --retracted`) | Eine Quelle, die der Mensch gelöscht hat: Die Forschung entfernt sie nicht, sondern zieht sie zurück. Die Zitationen werden von den Angaben genommen und in der Quelle aufbewahrt, die Werte bleiben; `strom source restore` bringt die Quelle mit ihren Zitationen zurück. |
| pl | Usuń źródło… (app) · `strom source retract` · wycofane (`strom source list --retracted`) | Źródło usunięte przez człowieka: badanie go nie usuwa, lecz wycofuje. Cytowania zostają zdjęte z danych i zachowane w źródle, wartości zostają; `strom source restore` przywraca źródło razem z cytowaniami. |

- **Čísla:** [R3.10](cs/R3-verification-and-citation.md#R3.10), A3.1.2, A3.5.17, S2.6.1, S3.4.1, R11.5.6

<a id="site-to-check"></a>
### Ověřit web

| Jazyk | Termín | Definice |
|---|---|---|
| cs | ověřit web (`ui.wait.kind.check`) | Úkol čeká, až se člověk podívá na stránku, kterou agent sám neotevře, a řekne, zda jde, jde jen prohlížet, nebo nejde. |
| en | a site to check | The task waits until a person looks at a page the agent does not open by itself and says whether it works, can only be viewed, or does not work. |
| de | Seite prüfen | Die Aufgabe wartet, bis sich der Mensch eine Seite ansieht, die der Agent selbst nicht öffnet, und sagt, ob es geht, ob sie nur dort anzusehen ist oder ob es nicht geht. |
| pl | witryna do sprawdzenia | Zadanie czeka, aż człowiek obejrzy stronę, której agent sam nie otworzy, i powie, czy działa, czy można ją tylko przeglądać, czy nie działa. |

- **Čísla:** [R6.2.2](cs/R6-awaiting-action.md#R6.2.2), R6.6

<a id="seal"></a>
### Pečeť výzkumu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | pečeť · `strom verify`, `strom seal accept` | Podpis klíčem tohoto počítače, kterým strom uzavře každou svou změnu výzkumu (operaci v historii i commit). `strom verify` podle pečetí pozná, co se změnilo mimo strom. Když se historie ztratí, člověk může výzkum tak, jak je, zapečetit jako nový základ (`strom seal accept`). |
| en | seal · `strom verify`, `strom seal accept` | A signature with this computer's key that strom puts on each of its changes of a research (an operation in the history and a commit). `strom verify` tells by the seals what changed outside strom. When the history is lost, a person can seal the research as it is as a new base (`strom seal accept`). |
| de | Siegel · `strom verify`, `strom seal accept` | Eine Signatur mit dem Schlüssel dieses Computers, die strom auf jede seiner Änderungen einer Forschung setzt (eine Operation in der Geschichte und einen Commit). `strom verify` erkennt an den Siegeln, was außerhalb von strom geändert wurde. Ist die Geschichte verloren, kann ein Mensch die Forschung, wie sie ist, als neue Grundlage versiegeln (`strom seal accept`). |
| pl | pieczęć · `strom verify`, `strom seal accept` | Podpis kluczem tego komputera, którym strom zamyka każdą swoją zmianę badania (operację w historii i commit). `strom verify` po pieczęciach poznaje, co zmieniono poza strom. Gdy historia zaginie, człowiek może zapieczętować badanie takie, jakie jest, jako nową podstawę (`strom seal accept`). |

- **Čísla:** [R14.1](cs/R14-seal-and-integrity.md#R14.1), R14.1.1, R14.2, R14.2.1, R14.2.2, R14.3, R14.3.1

<a id="input"></a>
### Podklad

| Jazyk | Termín | Definice |
|---|---|---|
| cs | podklad, podklady (terminal, `strom intake`, `strom input`) | Soubor nebo text, který výzkumu dal uživatel. Uloží se beze změny; úkol pro agenta dostane, jen když je zapnuté, že poslané soubory projde agent sám, nebo když o to člověk požádá (text vždy); z dokladu se stane pramen, z ostatního vodítko. |
| en | input, inputs (terminal, `strom intake`, `strom input`) | A file or text the user gave the research. It is kept unchanged; it gets a task for the agent only when the agent going through sent files by itself is switched on, or when a person asks for it (a text always); a document becomes a source, the rest a lead. |
| de | Unterlage, Unterlagen (terminal, `strom intake`, `strom input`) | Eine Datei oder ein Text, den der Benutzer der Forschung gegeben hat. Sie wird unverändert gespeichert; eine Aufgabe für den Agenten bekommt sie nur, wenn eingeschaltet ist, dass der Agent gesendete Dateien selbst durchgeht, oder wenn ein Mensch darum bittet (ein Text immer); aus einer Urkunde wird eine Quelle, aus dem Rest ein Hinweis. |
| pl | materiał, materiały (terminal, `strom intake`, `strom input`) | Plik lub tekst, który użytkownik dał badaniu. Zostaje zapisany bez zmian; zadanie dla agenta dostaje tylko wtedy, gdy jest włączone, że wysłane pliki agent przejrzy sam, albo gdy człowiek o to poprosi (tekst zawsze); dokument staje się źródłem, reszta wskazówką. |

- **Čísla:** [R11](cs/R11-material-from-the-user.md), R11.1, R11.2, R11.3, R11.4, R11.6, S4.4.11

<a id="gate"></a>
### Podmínka

| Jazyk | Termín | Definice |
|---|---|---|
| cs | podmínka (terminal, `run.gate`) | Program, kterého se strom před sezením samostatné práce ptá: pokračovat, počkat, nebo zastavit. Nastavuje ji jen člověk. |
| en | condition (ui.alone.gate) | A program strom asks before a session of working alone: go on, wait, or stop. Only a person sets it. |
| de | Bedingung | Ein Programm, das strom vor einer Sitzung des Agenten allein fragt: weiter, warten oder anhalten. Sie wird nur vom Menschen gesetzt. |
| pl | warunek | Program, który strom pyta przed sesją samodzielnej pracy: kontynuować, czekać czy zatrzymać. Ustawia go tylko człowiek. |

- **Čísla:** [R7.4](cs/R7-when-the-agent-works.md#R7.4), R7.4.1, R7.4.3, R7.5

<a id="view"></a>
### Pohled

| Jazyk | Termín | Definice |
|---|---|---|
| cs | pohled, pohledy (terminal, `strom media view`) | Obrázek ze snímku připravený pro model: celý snímek zmenšený na nalezení zápisu, nebo půlka, výřez či díl ve velikosti, jakou model vezme celou. |
| en | view, views (terminal, `strom media view`) | A picture made from an image for the model: the whole image reduced for finding an entry, or a half, crop or part at the size the model takes whole. |
| de | Ansicht, Ansichten (terminal, `strom media view`) | Ein Bild aus einem Scan, für das Modell vorbereitet: das ganze Bild verkleinert zum Finden eines Eintrags, oder eine Hälfte, ein Ausschnitt oder ein Teil in der Größe, die das Modell ganz nimmt. |
| pl | widok, widoki (terminal, `strom media view`) | Obraz ze skanu przygotowany dla modelu: cały skan zmniejszony do znalezienia wpisu albo połówka, wycinek lub część w rozmiarze, jaki model przyjmuje w całości. |

- **Čísla:** [R8.5](cs/R8-reading-scans.md#R8.5), R8.3.2

<a id="lesson"></a>
### Poučení

| Jazyk | Termín | Definice |
|---|---|---|
| cs | poučení (terminal, `strom lesson`) | Jedna věta o zvláštnosti knihy, archivu nebo místa, zapsaná k němu. Vidí ji každý úkol, který tam hledá. |
| en | lesson (terminal, `strom lesson`) | One sentence about a peculiarity of a book, an archive or a place, recorded on it. Every task that searches there shows it. |
| de | Lehre (terminal, `strom lesson`) | Ein Satz über eine Besonderheit eines Buches, eines Archivs oder eines Ortes, dort vermerkt. Jede Aufgabe, die dort sucht, zeigt ihn. |
| pl | wniosek (terminal, `strom lesson`) | Jedno zdanie o osobliwości księgi, archiwum lub miejsca, zapisane przy nim. Pokazuje je każde zadanie, które tam szuka. |

- **Čísla:** [R8.1.2](cs/R8-reading-scans.md#R8.1.2)

<a id="off-the-lines-work"></a>
### Práce mimo linie

| Jazyk | Termín | Definice |
|---|---|---|
| cs | práce mimo linie | Úkol o lidech, kam žádná linie nesahá, který žádné linii nepomáhá. Jde až po práci na liniích. |
| en | work off the lines (terminal) · outside the directions (app) | A task about people no line reaches that helps no line. It comes only after the work on the lines. |
| de | Arbeit außerhalb der Linien (terminal) · Außerhalb der Richtungen (app) | Eine Aufgabe über Personen, die keine Linie erreicht und die keiner Linie hilft. Sie kommt erst nach der Arbeit an den Linien. |
| pl | praca poza liniami | Zadanie o ludziach, do których nie sięga żadna linia, i które nie pomaga żadnej linii. Idzie dopiero po pracy nad liniami. |

- **Čísla:** [R2.3](cs/R2-lines-and-queue.md#R2.3), R2.3.1, R2.3.2, S4.3.2

<a id="for-researchers"></a>
### Pro badatele

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Pro badatele (stránka osoby); Jistota údajů z výzkumu (Přehled stromu) | Místa, kde aplikace ukazuje stupně jistoty z výzkumu a počet údajů s pramenem. |
| en | For researchers; Certainty of research facts | The places where the app shows the degrees of certainty from the research and the number of facts with a source. |
| de | Für Forschende; Sicherheit der Forschungsangaben | Stellen, an denen die App die Grade der Sicherheit aus der Forschung und die Zahl der Angaben mit Quelle zeigt. |
| pl | Dla badaczy; Pewność danych z badania | Miejsca, w których aplikacja pokazuje stopnie pewności z badania i liczbę danych ze źródłem. |

- **Čísla:** [R3.8](cs/R3-verification-and-citation.md#R3.8)

<a id="agents-browser"></a>
### Prohlížeč agenta

| Jazyk | Termín | Definice |
|---|---|---|
| cs | prohlížeč (Claude in Chrome) (terminal, `strom doctor`) · Prohlížeč (app, dialog **Výzkum u stromu**) | Chrome s rozšířením Claude in Chrome, který ovládá Claude Code. Strom kontroluje každé otevření stránky jako stažení webu a počítá je spolu. Prohlížeč jiného agenta a vestavěné prohlížeče desktopových aplikací strom nehlídá a nedoporučuje: do archivů jen přes prohlížeč s nimi agent sám nejde, použije je jen na výslovnou žádost člověka. |
| en | Browser (Claude in Chrome) (terminal) · Browser (app, dialog **Research for this tree**) | Chrome with the Claude in Chrome extension, driven by Claude Code. strom checks each page it opens like a web fetch and counts them together. strom does not watch and does not recommend another agent's browser or the built-in browsers of desktop apps: the agent does not take them into browser-only archives of its own accord and uses them only when a person explicitly asks. |
| de | Browser (Claude in Chrome) (terminal) · Browser (app, Dialog **Forschung für diesen Stammbaum**) | Chrome mit der Erweiterung Claude in Chrome, gesteuert von Claude Code. strom prüft jedes Öffnen einer Seite wie einen Webabruf und zählt beide zusammen. Den Browser eines anderen Agenten und die eingebauten Browser der Desktop-Apps überwacht strom nicht und empfiehlt sie nicht: in Archive, die nur im Browser zugänglich sind, geht der Agent damit nicht von sich aus, er nutzt sie nur, wenn ein Mensch ausdrücklich darum bittet. |
| pl | przeglądarka (Claude in Chrome) (terminal) · Przeglądarka (app, okno **Badanie dla drzewa**) | Chrome z rozszerzeniem Claude in Chrome, sterowany przez Claude Code. strom sprawdza każde otwarcie strony jak pobranie strony i liczy je razem. Przeglądarki innego agenta ani wbudowanych przeglądarek aplikacji desktopowych strom nie śledzi i nie poleca: do archiwów dostępnych tylko przez przeglądarkę agent nie wchodzi z nimi sam, używa ich tylko na wyraźną prośbę człowieka. |

- **Čísla:** [R9.4](cs/R9-archives.md#R9.4), R9.4.1, R9.4.2, R9.4.3, R9.5, R9.5.3, R6.2.3

<a id="jurisdiction"></a>
### Příslušnost místa

| Jazyk | Termín | Definice |
|---|---|---|
| cs | příslušnost | Kam místo v daných letech patřilo: fara, civilní správa, diecéze, panství, okres, kraj, stát. Vždy s roky od–do. |
| en | jurisdiction (`--jurisdiction`) | Where a place belonged in given years: parish, civil administration, diocese, manor, district, county, state. Always with years from–to. |
| de | Zugehörigkeit (`places.identify.why`) | Wohin ein Ort in bestimmten Jahren gehörte: Pfarrei, Zivilverwaltung, Diözese, Herrschaft, Bezirk, Kreis, Staat. Immer mit den Jahren von–bis. |
| pl | przynależność administracyjna (`places.identify.why`) | Do czego miejsce należało w danych latach: parafia, administracja cywilna, diecezja, dobra, powiat, województwo, państwo. Zawsze z latami od–do. |

- **Genealogicky:** církevní a správní příslušnost (farnost, panství, okres).
- **Čísla:** [R4.2](cs/R4-places.md#R4.2)

<a id="users-decision"></a>
### Rozhodnutí uživatele

| Jazyk | Termín | Definice |
|---|---|---|
| cs | rozhodnutí uživatele | Rozhodnutí rozporu, které udělal člověk. Agent ho změní jen s novým, dosud nezváženým pramenem a s důvodem. |
| en | the user's decision (`ui.link.conflict.by`) | A decision of a conflict made by a person. The agent changes it only with a new source not yet weighed, and with a reason. |
| de | Entscheidung des Nutzers | Die Entscheidung eines Widerspruchs, die der Mensch getroffen hat. Der Agent ändert sie nur mit einer neuen, noch nicht abgewogenen Quelle und mit Grund. |
| pl | decyzja użytkownika | Rozstrzygnięcie sprzeczności, którego dokonał człowiek. Agent zmienia je tylko z nowym, dotąd nieważonym źródłem i z powodem. |

- **Čísla:** [R5.4](cs/R5-conflicts.md#R5.4), R5.3, R5.5

<a id="conflict"></a>
### Rozpor

| Jazyk | Termín | Definice |
|---|---|---|
| cs | rozpor · Rozpory | Zápis, že se prameny o jednom údaji neshodují: aspoň dvě tvrzení s prameny, otevřený do rozhodnutí se zdůvodněním. |
| en | conflict (`ui.wait.kind.conflict`, `research.conflicts` Conflicts) | A record that the sources about one fact disagree: at least two claims with sources, open until decided with a reasoning. |
| de | Widerspruch (`ui.wait.kind.conflict`, `research.conflicts` Widersprüche) | Ein Eintrag, dass die Quellen zu einer Angabe nicht übereinstimmen: mindestens zwei Aussagen mit Quellen, offen bis zur Entscheidung mit Begründung. |
| pl | sprzeczność (`ui.wait.kind.conflict`, `research.conflicts` Sprzeczności) | Zapis, że źródła o jednej danej się nie zgadzają: co najmniej dwa twierdzenia ze źródłami, otwarty do rozstrzygnięcia z uzasadnieniem. |

- **Genealogicky:** konflikt důkazů (conflicting evidence); jeho vyřešení je součástí GPS.
- **Čísla:** [R5.1](cs/R5-conflicts.md#R5.1), R5.1.1, R5.3, R5.6, R5.6.6, R5.6.7, R3.10, S3.4, S3.4.1

<a id="location-conflict"></a>
### Rozpor polohy

| Jazyk | Termín | Definice |
|---|---|---|
| cs | poloha na mapě proti záznamům (terminal) · Rozpor polohy (app) | Otázka v Čeká na vyřízení: poloha na mapě nesouhlasí s tím, co říkají záznamy. Rozhodne člověk. |
| en | Location conflict (app) | A question in Awaiting action: the position on the map disagrees with what the records say. A person decides. |
| de | Widerspruch der Lage (app) | Eine Frage in Wartet auf Bearbeitung: die Lage auf der Karte stimmt nicht mit dem überein, was die Einträge sagen. Es entscheidet der Mensch. |
| pl | Sprzeczne położenie (app) | Pytanie w Czeka na załatwienie: położenie na mapie nie zgadza się z tym, co mówią akty. Rozstrzyga człowiek. |

- **Čísla:** [R4.3](cs/R4-places.md#R4.3), R4.5

<a id="edit-conflict"></a>
### Rozpor z úpravy v aplikaci

| Jazyk | Termín | Definice |
|---|---|---|
| cs | rozpor k rozhodnutí | Rozpor mezi hodnotou upravenou v aplikaci a hodnotou výzkumu u údaje doloženého záznamem. Rozhoduje ho člověk výběrem strany. |
| en | a conflict to decide (terminal, `ui.sync.mode.conflict`) · conflicts to decide (app, `sync.conflictsN`) | A conflict between the value edited in the app and the value of the research at a fact a record documents. A person decides it by picking a side. |
| de | ein Widerspruch zum Entscheiden (terminal) · Widersprüche zu entscheiden (app) | Ein Widerspruch zwischen dem in der App geänderten Wert und dem Wert der Forschung bei einer durch einen Eintrag belegten Angabe. Ihn entscheidet der Mensch durch die Wahl einer Seite. |
| pl | sprzeczność do rozstrzygnięcia | Sprzeczność między wartością zmienioną w aplikacji a wartością badania przy danej udokumentowanej aktem. Rozstrzyga ją człowiek wyborem strony. |

- **Čísla:** [R5.2](cs/R5-conflicts.md#R5.2), R5.2.1, R5.3.1, R5.6.1, S2.3, S2.4, S2.6

<a id="hand-placed-location"></a>
### Ruční poloha

| Jazyk | Termín | Definice |
|---|---|---|
| cs | zadáno ručně (terminal) · Umístěno ručně (app) | Poloha, kterou určil člověk, včetně každé polohy z aplikace. Výzkum ji nemění, jen se zeptá při rozporu. |
| en | put there by hand (terminal) · Placed by hand (app) | A position set by a person, including every position from the app. The research does not change it; it only asks when there is a conflict. |
| de | von Hand eingetragen (terminal) · Von Hand gesetzt (app) | Eine Lage, die der Mensch bestimmt hat, einschließlich jeder Lage aus der App. Die Forschung ändert sie nicht, sie fragt nur bei einem Widerspruch. |
| pl | wpisane ręcznie (terminal) · Umieszczono ręcznie (app) | Położenie, które ustalił człowiek, w tym każde położenie z aplikacji. Badanie go nie zmienia, tylko pyta przy sprzeczności. |

- **Čísla:** [R4.3](cs/R4-places.md#R4.3), R4.5, A6.5.9

<a id="reading-tuning"></a>
### Samoladění čtení

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Čtení snímků (terminal, `strom media calibrate --report`); `tune.auto` | strom měří, jak čtení skenů probíhá, a po sezení sám mění, jak se čte: jen směrem k přesnosti nebo k menšímu počtu žádostí do archivu. |
| en | Reading the scans (terminal, `strom media calibrate --report`); `tune.auto` | strom measures how reading the scans goes and, after a session, changes by itself how it reads: only towards accuracy or fewer requests to the archive. |
| de | Lesen der Scans (terminal, `strom media calibrate --report`); `tune.auto` | strom misst, wie das Lesen der Scans verläuft, und ändert nach einer Sitzung selbst, wie gelesen wird: nur zu mehr Genauigkeit oder zu weniger Anfragen an das Archiv. |
| pl | Odczyt skanów (terminal, `strom media calibrate --report`); `tune.auto` | strom mierzy, jak przebiega odczyt skanów, i po sesji sam zmienia sposób odczytu: tylko w stronę dokładności lub mniejszej liczby zapytań do archiwum. |

- **Čísla:** [R8.4](cs/R8-reading-scans.md#R8.4)

<a id="working-alone"></a>
### Samostatná práce agenta

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Samostatná práce agenta · Nechat agenta pracovat samotného (menu) | Agent bere úkoly z fronty bez člověka, sezení po sezení (`strom run`). |
| en | The agent working alone · Let the agent work on its own (ui.alone.title, ui.menu.run) | The agent takes tasks from the queue without a person, session after session (`strom run`). |
| de | Der Agent allein · Den Agenten allein arbeiten lassen | Der Agent nimmt Aufgaben aus der Warteschlange ohne den Menschen, Sitzung für Sitzung (`strom run`). |
| pl | Samodzielna praca agenta · Pozwól agentowi pracować samodzielnie | Agent bierze zadania z kolejki bez człowieka, sesja po sesji (`strom run`). |

- **Čísla:** [R7.1](cs/R7-when-the-agent-works.md#R7.1), R7.1.1

<a id="blind-reading"></a>
### Slepé čtení

| Jazyk | Termín | Definice |
|---|---|---|
| cs | čtení naslepo (`strom read --blind`, `review.verify.done`) | Druhé, nezávislé čtení zápisu čtenářem, který nezná očekávanou hodnotu. Shoda dvou čtení je podmínka metodiky pro Doložené u těžké buňky. |
| en | read blind (terminal) | A second, independent reading of an entry by a reader who does not know the expected value. The agreement of two readings is the method's condition for Proven at a hard cell. |
| de | blind gelesen (terminal) | Eine zweite, unabhängige Lesung eines Eintrags durch einen Leser, der den erwarteten Wert nicht kennt. Die Übereinstimmung zweier Lesungen ist eine Bedingung der Methodik für Belegt bei einer schwierigen Zelle. |
| pl | ślepy odczyt, odczytany na ślepo (terminal) | Drugi, niezależny odczyt wpisu przez czytelnika, który nie zna oczekiwanej wartości. Zgodność dwóch odczytów to warunek metodyki dla Udokumentowane przy trudnej komórce. |

- **Genealogicky:** nezávislé ověření přepisu (independent transcription).
- **Čísla:** [R3.5](cs/R3-verification-and-citation.md#R3.5), R3.5.1, R8.7, R8.3.2

<a id="images-saved-by-hand"></a>
### Snímky uložené ručně

| Jazyk | Termín | Definice |
|---|---|---|
| cs | snímky (`ui.wait.kind.images`) | Úkol čeká, až člověk uloží snímky knihy do připravené složky; po jejich uložení do výzkumu se probudí sám. |
| en | images | The task waits until a person saves the images of a book into the prepared folder; once they are saved into the research, it wakes by itself. |
| de | Bilder | Die Aufgabe wartet, bis der Mensch die Bilder eines Buches in einen vorbereiteten Ordner speichert; nach dem Speichern in die Forschung wird sie von selbst geweckt. |
| pl | skany | Zadanie czeka, aż człowiek zapisze skany księgi do przygotowanego folderu; po ich zapisaniu do badania budzi się samo. |

- **Čísla:** [R6.2.1](cs/R6-awaiting-action.md#R6.2.1), R6.7.2, R9.6, R9.9

<a id="downloader"></a>
### Stahovač

| Jazyk | Termín | Definice |
|---|---|---|
| cs | stahovač, Stahovače (terminal, Čeká na vyřízení) | Část stromu pro jeden archiv, přes kterou jedině strom stahuje katalog a snímky, podle podmínek archivu a v jeho tempu. |
| en | downloader, Downloaders (terminal, awaiting action) | The part of strom for one archive through which alone strom downloads the catalogue and images, under the archive's terms and at its pace. |
| de | Downloader (terminal, ausstehende Aktionen) | Der Teil von strom für ein Archiv, über den strom allein Katalog und Bilder lädt, nach den Bedingungen des Archivs und in seinem Tempo. |
| pl | program pobierający, Programy pobierające (terminal) | Część stroma dla jednego archiwum, przez którą jedynie strom pobiera katalog i skany, zgodnie z warunkami archiwum i w jego tempie. |

- **Čísla:** [R8.2](cs/R8-reading-scans.md#R8.2), R8.1, R6.3.1

<a id="conflict-sides"></a>
### Strany rozporu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Z aplikace · Ve výzkumu (app) · Platí hodnota z aplikace Strom · Platí hodnota ve výzkumu (terminal 1.25.2) · Ponechat hodnotu z aplikace · Převzít hodnotu výzkumu (terminal od výzkumu 1.26.0) | Dvě hodnoty rozporu z úpravy: hodnota upravená v aplikaci a hodnota, kterou má výzkum. |
| en | From the app · In the research (app) · The value from the Strom app holds · The research's value holds (terminal 1.25.2) · Keep the value from the app · Take the research's value (terminal from research 1.26.0) | The two values of a conflict from an edit: the value edited in the app and the value the research has. |
| de | Aus der App · In der Forschung (app) · Der Wert aus der Strom-App gilt · Der Wert der Forschung gilt (terminal 1.25.2) · Wert aus der App behalten · Wert der Forschung übernehmen (terminal ab Forschung 1.26.0) | Die zwei Werte eines Widerspruchs aus einer Änderung: der in der App geänderte Wert und der Wert, den die Forschung hat. |
| pl | Z aplikacji · W badaniu (app) · Obowiązuje wartość z aplikacji Strom · Obowiązuje wartość z badania (terminal 1.25.2) · Zachowanie wartości z aplikacji · Przyjęcie wartości z badania (terminal od badania 1.26.0) | Dwie wartości sprzeczności ze zmiany: wartość zmieniona w aplikacji i wartość, którą ma badanie. |

- **Čísla:** [R5.3.1](cs/R5-conflicts.md#R5.3.1), R5.6, R5.6.1

<a id="cap"></a>
### Strop

| Jazyk | Termín | Definice |
|---|---|---|
| cs | strop (terminal) | Pevná hranice využití týdne, kterou nastavil člověk: za ní žádné sezení nezačne, ani po „Spustit přesto?“. |
| en | cap (ui.run.gate.cap) | A hard limit of the week's usage set by a person: beyond it no session starts, not even after “Start anyway?”. |
| de | Obergrenze | Eine feste Grenze der Nutzung der Woche, die der Mensch gesetzt hat: darüber beginnt keine Sitzung, auch nicht nach „Trotzdem starten?“. |
| pl | pułap | Sztywna granica wykorzystania tygodnia, którą ustawił człowiek: po jej osiągnięciu żadna sesja się nie zaczyna, nawet po „Uruchomić mimo to?”. |

- **Čísla:** [R7.4.2](cs/R7-when-the-agent-works.md#R7.4.2), R7.5.4

<a id="fact-status"></a>
### Stupeň jistoty údaje

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Vodítko · Možné · Pravděpodobné · Doložené (app, `factStatus`) · jen stopa · možné · pravděpodobné · doloženo (terminal 1.25.2, `ui.st.*`; od výzkumu 1.26.0 slovy aplikace) | Jak jistý je závěr o údaji ze všech jeho pramenů. Určuje ho výzkum, aplikace ho jen ukazuje. |
| en | Lead · Possible · Probable · Proven (app) · only a lead · possible · probable · proven (terminal 1.25.2; from research 1.26.0 lead in the app's words) | How certain the conclusion about a fact is, from all its sources. The research sets it; the app only shows it. |
| de | Hinweis · Möglich · Wahrscheinlich · Belegt (app) · nur ein Hinweis · möglich · wahrscheinlich · belegt (terminal 1.25.2; ab Forschung 1.26.0 in den Worten der App) | Wie sicher die Schlussfolgerung über eine Angabe aus allen ihren Quellen ist. Sie bestimmt die Forschung, die App zeigt sie nur. |
| pl | Wskazówka · Możliwe · Prawdopodobne · Udokumentowane (app) · tylko wskazówka · możliwe · prawdopodobne · udokumentowane (terminal 1.25.2; od badania 1.26.0 słowami aplikacji) | Jak pewny jest wniosek o danej ze wszystkich jej źródeł. Ustala go badanie, aplikacja go tylko pokazuje. |

- **Genealogicky:** míra jistoty závěru (proof standard, GPS); stupně odpovídají „proved / probable / possible“.
- **Čísla:** [R3.1](cs/R3-verification-and-citation.md#R3.1), R3.1.1, R3.2, R3.8

<a id="archive-permission"></a>
### Svolení archivu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | svolení archivu (`ui.wait.kind.permission`) | Otázka, jak smí výzkum z archivu stahovat. Rozhodnutí probudí úkoly čekající na tento archiv ve všech výzkumech na počítači. |
| en | an archive's permission | The question of how the research may download from an archive. The decision wakes the tasks waiting for this archive in all researches on the computer. |
| de | Erlaubnis eines Archivs | Die Frage, wie die Forschung aus einem Archiv herunterladen darf. Die Entscheidung weckt die Aufgaben, die auf dieses Archiv warten, in allen Forschungen auf dem Computer. |
| pl | zgoda archiwum | Pytanie, jak badanie może pobierać z archiwum. Decyzja budzi zadania czekające na to archiwum we wszystkich badaniach na komputerze. |

- **Čísla:** [R6.3.1](cs/R6-awaiting-action.md#R6.3.1), R6.6, R6.7.2, R9.2

<a id="record-backed-fact"></a>
### Údaj doložený záznamem

| Jazyk | Termín | Definice |
|---|---|---|
| cs | údaj doložený záznamem | Údaj ve stavu Doložené nebo Pravděpodobné, který cituje pramen jiný než rodokmen, rodinnou paměť nebo vlastní text. Úprava z aplikace ho do výzkumu 1.46.0 nepřepíše (vznikne rozpor); v novějším platí a původní údaj zůstane odložený s pramenem. |
| en | fact a record proves (`ui.sync.edits`) | A fact in the state Proven or Probable that cites a source other than a family tree, family memory or the author's own text. Up to research 1.46.0 an edit from the app does not overwrite it (it becomes a conflict); in a newer one the edit holds and the original fact stays set aside with its source. |
| de | Angabe, die ein Eintrag belegt (`ui.sync.edits`) | Eine Angabe im Zustand Belegt oder Wahrscheinlich, die eine andere Quelle zitiert als einen Stammbaum, die Familienüberlieferung oder einen eigenen Text. Bis Forschung 1.46.0 überschreibt eine Änderung aus der App sie nicht (es entsteht ein Widerspruch); in einer neueren gilt die Änderung, und die ursprüngliche Angabe bleibt mit ihrer Quelle zurückgelegt. |
| pl | dane potwierdzone aktem (`ui.sync.edits`) | Dana w stanie Udokumentowane lub Prawdopodobne, która cytuje źródło inne niż drzewo genealogiczne, pamięć rodzinna lub własny tekst. Do badania 1.46.0 zmiana z aplikacji jej nie nadpisuje (powstaje sprzeczność); w nowszym zmiana obowiązuje, a pierwotna dana pozostaje odłożona ze swoim źródłem. |

- **Genealogicky:** údaj podložený pramenem (původním nebo odvozeným), ne jen cizím rodokmenem nebo vzpomínkou.
- **Čísla:** [R5.2](cs/R5-conflicts.md#R5.2), R5.2.1

<a id="evidence-level"></a>
### Úroveň doložení osoby

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Doloženo · Částečně doloženo · Nedoloženo (`treeHealth.evFull/evPartial/evNone`); režim Doložení; Doložení ve stromu | Kolik toho o osobě cituje pramen (narození, úmrtí). Počítá aplikace sama jen z citací, bez stupně jistoty. |
| en | Documented · Partly documented · Undocumented; Evidence; Evidence in the tree | How much about a person a source cites (birth, death). The app counts it by itself from citations only, without the degree of certainty. |
| de | Belegt · Teilweise belegt · Unbelegt; Belege; Belege im Baum | Wie viel über eine Person eine Quelle zitiert (Geburt, Tod). Die App berechnet sie selbst nur aus Zitationen, ohne Grad der Sicherheit. |
| pl | Udokumentowane · Częściowo udokumentowane · Nieudokumentowane; Udokumentowanie; Udokumentowanie w drzewie | Ile o osobie cytuje źródło (urodzenie, zgon). Aplikacja liczy to sama tylko z cytatów, bez stopnia pewności. |

- **Čísla:** [R3.8.1](cs/R3-verification-and-citation.md#R3.8.1), R3.8, [A3.7](cs/A3-evidence-in-the-app.md#A3.7), [S7.2](cs/S7-reliability-and-verification.md#S7.2)

<a id="lead"></a>
### Vodítko

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Vodítko (app; terminal od výzkumu 1.26.0) · jen stopa (terminal 1.25.2) | Co ověřit, ne údaj: rodinný příběh, rodokmen, rejstřík nebo odhad. Údaj bez citace nebo jen ze slabého pramene. |
| en | Lead (app; terminal from research 1.26.0) · only a lead (terminal 1.25.2) | Something to verify, not a fact: a family story, a family tree, an index or an estimate. A fact without a citation or only from a weak source. |
| de | Hinweis (app; terminal ab Forschung 1.26.0) · nur ein Hinweis (terminal 1.25.2) | Etwas zu Prüfendes, keine Angabe: eine Familiengeschichte, ein Stammbaum, ein Register oder eine Schätzung. Eine Angabe ohne Zitation oder nur aus einer schwachen Quelle. |
| pl | Wskazówka (app; terminal od badania 1.26.0) · tylko wskazówka (terminal 1.25.2) | Co zweryfikować, nie dana: opowieść rodzinna, drzewo genealogiczne, indeks lub szacunek. Dana bez cytatu lub tylko ze słabego źródła. |

- **Genealogicky:** hypotéza, stopa k ověření (lead); rejstřík a rodokmen jako odvozený nebo autorský pramen.
- **Čísla:** [R3.3](cs/R3-verification-and-citation.md#R3.3), R3.1, R3.1.1, R3.5.1, R11.2, R11.3, S2.3

<a id="conflict-tag"></a>
### Značka rozporu u údaje

| Jazyk | Termín | Definice |
|---|---|---|
| cs | rozpor › | Značka u pole v úpravě osoby: u tohoto údaje je otevřený rozpor. Otevře jeho kartu nebo Co ví výzkum. |
| en | conflict › | A tag at a field in editing a person: there is an open conflict at this fact. It opens its card or What the research knows. |
| de | Widerspruch › | Eine Marke am Feld beim Bearbeiten einer Person: bei dieser Angabe ist ein Widerspruch offen. Sie öffnet seine Karte oder Was die Forschung weiß. |
| pl | sprzeczność › | Znacznik przy polu w edycji osoby: przy tej danej jest otwarta sprzeczność. Otwiera jej kartę lub Co wie badanie. |

- **Čísla:** [R5.6](cs/R5-conflicts.md#R5.6), S3.2

<a id="place-identification"></a>
### Ztotožnění místa

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Místa ke ztotožnění (terminal) · Dohledat ve výzkumu (app) | Výzkum určí z fary, okresu a let záznamů, která obec daného jména to je. Souřadnice dostane jen jisté místo. |
| en | Places to identify (terminal) · Look up in the research (app) | The research works out from the parish, district and years of the records which village of the given name it is. Only a certain place gets coordinates. |
| de | Orte zu bestimmen (terminal) · In der Forschung suchen (app) | Die Forschung bestimmt aus Pfarrei, Bezirk und Jahren der Einträge, welche Gemeinde dieses Namens es ist. Koordinaten bekommt nur ein sicherer Ort. |
| pl | Miejsca do identyfikacji (terminal) · Odszukaj w badaniu (app) | Badanie ustala z parafii, powiatu i lat aktów, która miejscowość o danej nazwie to jest. Współrzędne dostaje tylko miejsce pewne. |

- **Genealogicky:** identifikace lokality (place identification, rozlišení homonym podle farnosti).
- **Čísla:** [R4.1](cs/R4-places.md#R4.1), R4.1.1, R4.4

## Pojmy částí A a S

Pojmy aplikace a jejího spojení s výzkumem, v abecedním pořadí.

<a id="not-assigned-by-agent"></a>
### Agent nezařadil

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Agent nezařadil (app) · `left` (most) | Štítek a filtr u souboru, ke kterému agent při třídění nic nenavrhl. Soubor zůstane bez titulku a osoby a příští třídění ho nepošle, pokud se nevybere ručně. |
| en | Not assigned by the agent (app) · `left` (bridge) | A tag and a filter at a file the agent proposed nothing for when sorting. The file stays without title and person and the next sorting does not send it unless it is selected by hand. |
| de | Vom Agenten nicht zugeordnet (app) · `left` (Brücke) | Etikett und Filter bei einer Datei, zu der der Agent beim Sortieren nichts vorgeschlagen hat. Die Datei bleibt ohne Titel und Person, und das nächste Sortieren sendet sie nicht, außer sie wird von Hand ausgewählt. |
| pl | Agent nie przypisał (app) · `left` (most) | Etykieta i filtr przy pliku, do którego agent przy porządkowaniu nic nie zaproponował. Plik zostaje bez tytułu i osoby, a następne porządkowanie go nie wyśle, chyba że zostanie zaznaczony ręcznie. |

- **Čísla:** [A3.5.14](cs/A3-evidence-in-the-app.md#A3.5.14), A3.5.10, A3.5.11, R11.5.4

<a id="strom-archive"></a>
### Archiv Stromu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Archiv Stromu (v přepínači **Archiv**) | Strom, který výzkum drží s prameny na disku bez agenta. Úpravy z aplikace bere vždy jako platné. |
| en | Strom archive (in the switcher **Archive**) | A tree the research keeps with sources on the disk, without an agent. It always takes edits from the app as valid. |
| de | Strom-Archiv (im Umschalter **Archiv**) | Ein Stammbaum, den die Forschung mit den Quellen auf der Festplatte hält, ohne Agent. Änderungen aus der App nimmt es immer als gültig. |
| pl | Archiwum Strom (w przełączniku **Archiwum**) | Drzewo, które badanie przechowuje ze źródłami na dysku, bez agenta. Zmiany z aplikacji przyjmuje zawsze jako ważne. |

- **Čísla:** [R7.8](cs/R7-when-the-agent-works.md#R7.8), R7.8.1, S1.3, S2.4

<a id="whole-book-download"></a>
### Celá kniha ke stažení

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Celá kniha ke stažení (app) · `strom task books whole` · `strom task books fix` (terminál) | Přepínač člověka pro archiv, jehož podmínky nabízejí celou knihu najednou (Je, Není, Podle podmínek archivu): zda účet člověka celou knihu dostane. Platí pro všechny knihy archivu na tomto počítači. Oprava úkolů přepíše čekající úkoly archivu na platný způsob stažení a jde vrátit. |
| en | Whole book to download (app) · `strom task books whole` · `strom task books fix` (terminal) | The person's switch for an archive whose terms offer the whole book at once (Yes, No, As the archive's terms say): whether the person's account gets the whole book. It holds for all books of the archive on this computer. Fixing the tasks rewrites the archive's waiting tasks to the way of download that holds, and can be undone. |
| de | Ganzes Buch zum Herunterladen (app) · `strom task books whole` · `strom task books fix` (Terminal) | Der Schalter der Person für ein Archiv, dessen Bedingungen das ganze Buch auf einmal anbieten (Ja, Nein, Laut Archivbedingungen): ob das Konto der Person das ganze Buch bekommt. Gilt für alle Bücher des Archivs auf diesem Computer. Die Korrektur der Aufgaben schreibt die wartenden Aufgaben des Archivs auf die geltende Art des Herunterladens um und lässt sich zurücknehmen. |
| pl | Cała księga do pobrania (app) · `strom task books whole` · `strom task books fix` (terminal) | Przełącznik osoby dla archiwum, którego warunki oferują całą księgę naraz (Tak, Nie, Według warunków archiwum): czy konto osoby dostaje całą księgę. Dotyczy wszystkich ksiąg archiwum na tym komputerze. Poprawka zadań przepisuje czekające zadania archiwum na obowiązujący sposób pobierania i można ją cofnąć. |

- **Čísla:** [R6.8.5](cs/R6-awaiting-action.md#R6.8.5), R6.8.1, R6.8.2, S4.4.5, S4.4.6

<a id="what-will-be-sent"></a>
### Co se pošle

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Co se pošle | Seznam úprav stromu, které výzkum ještě nemá, po oddílech (osoby, prameny, páry, místa, varianty příjmení); ukáže se před ručním posláním. |
| en | What will be sent | The list of tree edits the research does not have yet, by sections (people, sources, couples, places, surname variants); shown before a manual send. |
| de | Was gesendet wird | Die Liste der Änderungen am Stammbaum, die die Forschung noch nicht hat, nach Abschnitten (Personen, Quellen, Paare, Orte, Namensschreibweisen); sie erscheint vor einem manuellen Senden. |
| pl | Co zostanie wysłane | Lista zmian drzewa, których badanie jeszcze nie ma, według działów (osoby, źródła, pary, miejsca, warianty nazwisk); pokazuje się przed ręcznym wysłaniem. |

- **Čísla:** [S2.2](cs/S2-edits-from-the-app.md#S2.2), S2.2.1

<a id="what-next"></a>
### Co teď

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Co teď | Karta po importu rodokmenu z jiného programu: odkud strom je, kontrola dat, oddělení nespojených rodin, výzkum s tímto stromem a export zpět. |
| en | What next | The card after importing a family tree from another program: where the tree comes from, the data check, separating unconnected families, research with this tree and the export back. |
| de | Wie weiter | Die Karte nach dem Import eines Stammbaums aus einem anderen Programm: Herkunft des Stammbaums, Datenprüfung, Trennen nicht verbundener Familien, Forschung mit diesem Stammbaum und Export zurück. |
| pl | Co dalej | Karta po imporcie drzewa z innego programu: skąd drzewo pochodzi, kontrola danych, oddzielenie niepołączonych rodzin, badanie z tym drzewem i eksport z powrotem. |

- **Čísla:** [S6.4](cs/S6-tree-from-another-program.md#S6.4), A2.1.1, A8.4

<a id="other-families"></a>
### Další rodiny

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Další rodiny | Malé rody s nejvýš 4 skutečnými členy (přivdaní se nepočítají), uvedené souhrnně místo vlastního řádku. |
| en | Other families | Small family lines with at most 4 real members (people married in do not count), listed together instead of a row of their own. |
| de | Weitere Familien | Kleine Stammlinien mit höchstens 4 echten Mitgliedern (Eingeheiratete zählen nicht), zusammen aufgeführt statt in einer eigenen Zeile. |
| pl | Inne rodziny | Małe rody z najwyżej 4 rzeczywistymi członkami (osób wżenionych się nie liczy), podane zbiorczo zamiast własnego wiersza. |

- **Čísla:** [A4.3](cs/A4-surnames-and-families.md#A4.3)

<a id="source-evidence"></a>
### Doklad pramene

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Doklad (app) | Soubor, ze kterého pramen je. Místo souboru u pramene; soubor se znovu nevkládá. |
| en | Evidence (app) | The file a source is taken from. A place of the file at the source; the file is not added again. |
| de | Beleg (app) | Die Datei, aus der eine Quelle stammt. Eine Stelle der Datei bei der Quelle; die Datei wird nicht noch einmal eingefügt. |
| pl | Dowód (app) | Plik, z którego pochodzi źródło. Miejsce pliku przy źródle; pliku nie wstawia się ponownie. |

- **Čísla:** [A3.5.5](cs/A3-evidence-in-the-app.md#A3.5.5)

<a id="card-status-mark"></a>
### Doložení a spolehlivost

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Doložení a spolehlivost (app, `cardDensity.cardStatus`) | Jedna značka vpravo dole na kartičce ve stromu: nejslabší z údajů jméno, narození a úmrtí (✓, ●●, ●○, ○, ○○, tečkovaný rámeček). Zapíná se v Na kartě ukázat. |
| en | Sources and reliability (app) | One mark in the bottom right corner of the card in the tree: the weakest of the facts name, birth and death (✓, ●●, ●○, ○, ○○, a dotted frame). Switched on in Show on card. |
| de | Belege und Verlässlichkeit (app) | Eine Marke unten rechts auf der Karte im Baum: die schwächste der Angaben Name, Geburt und Tod (✓, ●●, ●○, ○, ○○, ein gepunkteter Rahmen). Eingeschaltet in Auf der Karte zeigen. |
| pl | Udokumentowanie i wiarygodność (app) | Jeden znacznik w prawym dolnym rogu karty w drzewie: najsłabsza z danych imię, urodzenie i zgon (✓, ●●, ●○, ○, ○○, kropkowana ramka). Włącza się w Na karcie pokazuj. |

- **Čísla:** [S7.2](cs/S7-reliability-and-verification.md#S7.2), S6.2

<a id="filled-in-details"></a>
### Doplněné údaje · Spojené prameny

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Doplněné údaje · Spojené prameny | Skupiny výčtu sloučení: prázdné údaje spojených osob, které zápis doplní, a prameny importu spojené se stejným pramenem cílového stromu místo přidání nového. |
| en | Filled-in details · Joined sources | Groups of the merge summary: empty details of joined people that the write fills in, and sources of the import joined with the same source of the target tree instead of being added as new. |
| de | Ergänzte Angaben · Verbundene Quellen | Gruppen der Übersicht einer Zusammenführung: leere Angaben verbundener Personen, die das Schreiben ergänzt, und Quellen des Imports, die mit derselben Quelle des Ziel-Stammbaums verbunden statt neu hinzugefügt werden. |
| pl | Uzupełnione dane · Połączone źródła | Grupy zestawienia scalenia: puste dane połączonych osób, które zapis uzupełni, oraz źródła importu połączone z tym samym źródłem drzewa docelowego zamiast dodania nowego. |

- **Čísla:** [A8.10](cs/A8-merging-trees.md#A8.10), A8.11

<a id="house"></a>
### Dům

| Jazyk | Termín | Definice |
|---|---|---|
| cs | dům · dům s historií · okno Domy · stránka domu | Obec a číslo domu, složené ze zápisů stromu (narození, sňatek, sčítání, bydliště, úmrtí). Dům s historií má aspoň 2 generace nebo zápisy přes 30 let. Okno **Domy** ukazuje domy po obcích, stránka domu jeden dům s časovou osou, držiteli, obyvateli, podobou a mapou. |
| en | house · house with history · Houses window · house page | A town and a house number, put together from the tree's records (birth, marriage, census, residence, death). A house with history has at least 2 generations or records over 30 years. The **Houses** window shows the houses by town, the house page one house with its timeline, holders, residents, look and map. |
| de | Haus · Haus mit Geschichte · Fenster Häuser · Hausseite | Ort und Hausnummer, zusammengesetzt aus den Einträgen des Stammbaums (Geburt, Heirat, Volkszählung, Wohnort, Tod). Ein Haus mit Geschichte hat mindestens 2 Generationen oder Einträge über 30 Jahre. Das Fenster **Häuser** zeigt die Häuser nach Orten, die Hausseite ein Haus mit Zeitleiste, Besitzern, Bewohnern, Aussehen und Karte. |
| pl | dom · dom z historią · okno Domy · strona domu | Miejscowość i numer domu, złożone z zapisów drzewa (urodzenie, ślub, spis, miejsce zamieszkania, zgon). Dom z historią ma co najmniej 2 pokolenia lub zapisy z ponad 30 lat. Okno **Domy** pokazuje domy według miejscowości, strona domu jeden dom z osią czasu, właścicielami, mieszkańcami, wyglądem i mapą. |

- **Čísla:** [S10.1](cs/S10-houses.md#S10.1), S10, S10.1.1, S10.1.2, S10.2, S10.3, S10.11, A13.6, S3.7.2, A11.2.5, A6.7.2, A6.7.6

<a id="person-email"></a>
### E-mail osoby

| Jazyk | Termín | Definice |
|---|---|---|
| cs | E-mail (kontakt osoby) | Adresy e-mailu osoby jako její kontakt, ne událost ani bydliště. V aplikaci pole v úpravě osoby, v GEDCOM `1 RESI` / `2 EMAIL` nebo `1 EMAIL`; žijící osoba ho do exportu nedá a agent výzkumu ho nedostane. |
| en | E-mail (a person's contact) | A person's e-mail addresses as their contact, not an event or a residence. In the app a field when editing a person, in GEDCOM `1 RESI` / `2 EMAIL` or `1 EMAIL`; a living person's stays out of an export and the research's agent never gets it. |
| de | E-Mail (Kontakt der Person) | Die E-Mail-Adressen einer Person als ihr Kontakt, kein Ereignis und kein Wohnort. In der App ein Feld beim Bearbeiten der Person, in GEDCOM `1 RESI` / `2 EMAIL` oder `1 EMAIL`; die einer lebenden Person bleibt aus dem Export heraus, und der Agent der Forschung bekommt sie nie. |
| pl | E-mail (kontakt osoby) | Adresy e-mail osoby jako jej kontakt, nie wydarzenie ani miejsce zamieszkania. W aplikacji pole przy edycji osoby, w GEDCOM `1 RESI` / `2 EMAIL` lub `1 EMAIL`; adres osoby żyjącej nie trafia do eksportu, a agent badania nigdy go nie dostaje. |

- **Čísla:** [S6.9](cs/S6-tree-from-another-program.md#S6.9)

<a id="couple-photo"></a>
### Fotka svazku

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Fotka svazku | Jedna fotka páru (svatební nebo společná) uložená u svazku, ne u osoby. Ukazuje se ve vztazích, v Tabulce svazků, na stránkách osob a v knize rodu; dají se z ní vyříznout portréty obou partnerů. V GEDCOM je to obrázek rodiny (`OBJE` u `FAM`). |
| en | Couple's photo | One photo of a couple (a wedding or joint photo) kept with the union, not with a person. It appears in the relationships, in the Unions table, on person pages and in the Family book; portraits of both partners can be cut from it. In GEDCOM it is a picture of the family (`OBJE` at `FAM`). |
| de | Paarfoto | Ein Foto eines Paares (Hochzeitsfoto oder gemeinsames Foto), gespeichert bei der Partnerschaft, nicht bei einer Person. Es erscheint in den Beziehungen, in der Tabelle der Partnerschaften, auf Personenseiten und im Familienbuch; aus ihm lassen sich Porträts beider Partner ausschneiden. In GEDCOM ist es ein Bild der Familie (`OBJE` bei `FAM`). |
| pl | Zdjęcie pary | Jedno zdjęcie pary (ślubne lub wspólne) zapisane przy związku, nie przy osobie. Widać je w relacjach, w tabeli związków, na stronach osób i w księdze rodu; można z niego wykadrować portrety obojga partnerów. W GEDCOM to obraz rodziny (`OBJE` przy `FAM`). |

- **Čísla:** [A12.4](cs/A12-portrait-and-couple-photo.md#A12.4), A12.5, A12.6, A12.7

<a id="house-history"></a>
### Historie domů

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Historie domů (nastavení) · Prozkoumat dům… · Historie domu (úkol) | Úkol výzkumu, který k domu zjistí čísla v čase, polohu, co se s domem dělo, držitele a obyvatele, s pramenem a jistotou. Jeden dům jde vyžádat vždy; se zapnutou Historií domů zakládá výzkum úkoly domů přímých předků sám. Výchozí je vypnutá, zapnout ji smí jen člověk. |
| en | House history (setting) · Research the house… · House history (task) | The research task that finds a house's numbers over time, its location, what happened to the house, its holders and residents, with source and certainty. A single house can always be requested; with House history on, the research raises the tasks of the direct ancestors' houses itself. It is off by default; only a person may switch it on. |
| de | Hausgeschichte (Einstellung) · Haus erforschen… · Hausgeschichte (Aufgabe) | Die Aufgabe der Forschung, die zu einem Haus die Nummern im Lauf der Zeit, die Lage, was mit dem Haus geschah, Besitzer und Bewohner ermittelt, mit Quelle und Sicherheit. Ein einzelnes Haus lässt sich immer anfordern; mit eingeschalteter Hausgeschichte legt die Forschung die Aufgaben der Häuser der direkten Vorfahren selbst an. Standardmäßig ist sie aus; einschalten darf sie nur ein Mensch. |
| pl | Historia domów (ustawienie) · Zbadaj dom… · Historia domu (zadanie) | Zadanie badania, które ustala dla domu numery w czasie, położenie, co się z domem działo, właścicieli i mieszkańców, ze źródłem i pewnością. Pojedynczy dom można zamówić zawsze; z włączoną Historią domów badanie samo zakłada zadania domów bezpośrednich przodków. Domyślnie jest wyłączona, włączyć ją może tylko człowiek. |

- **Čísla:** [S10.4](cs/S10-houses.md#S10.4), S10.4.1, S10.4.2, S10.5, S10.5.1, S10.6, S10.6.5, S10.3.9

<a id="main-citation"></a>
### Hlavní citace

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Hlavní citace (★); Označit jako hlavní · Zrušit hlavní (app); `strom event main` (terminal) | Citace údaje, kterou uživatel zvolil jako první. Ostatní citace stojí za ní v pořadí aplikace a výzkumu: primární záznam události, ostatní originály, pak podle spolehlivosti. Volí ji jen člověk. |
| en | Main citation (★); Mark as main · Unmark main (app); `strom event main` (terminal) | The citation of a fact the user chose to stand first. The other citations follow in the order of the app and the research: the primary record of the event, the other originals, then by reliability. Only a person chooses it. |
| de | Hauptzitat (★); Als Hauptzitat markieren · Hauptzitat aufheben (app); `strom event main` (terminal) | Die Zitation einer Angabe, die der Benutzer an die erste Stelle gesetzt hat. Die übrigen Zitationen folgen in der Reihenfolge von App und Forschung: der primäre Eintrag des Ereignisses, die übrigen Originale, dann nach Zuverlässigkeit. Nur ein Mensch wählt sie. |
| pl | Cytat główny (★); Oznacz jako główny · Usuń oznaczenie głównego (app); `strom event main` (terminal) | Cytat danej, który użytkownik wybrał jako pierwszy. Pozostałe cytaty idą za nim w kolejności aplikacji i badania: pierwotny zapis zdarzenia, pozostałe oryginały, potem według wiarygodności. Wybiera go tylko człowiek. |

- **Čísla:** [A3.2.2](cs/A3-evidence-in-the-app.md#A3.2.2), [R3.4.5](cs/R3-verification-and-citation.md#R3.4.5), S2.3.1

<a id="search-the-tree"></a>
### Hledat ve stromu…

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Hledat ve stromu… (app) · Výsledky hledání (panel) · Ve výzkumu (skupina) | Pole v liště, které hledá v celém stromu: osoby, domy, vyprávění, poznámky, svazky, prameny, materiály, hypotézy a rozpory, místa a seznamy; u stromu s výzkumem i ve výzkumu. |
| en | Search the tree… (app) · Search results (panel) · In the research (group) | The field in the bar that searches the whole tree: people, houses, stories, notes, couples, sources, materials, hypotheses and conflicts, places and lists; for a tree with a research the research too. |
| de | Im Stammbaum suchen… (app) · Suchergebnisse (Panel) · In der Forschung (Gruppe) | Das Feld in der Leiste, das im ganzen Stammbaum sucht: Personen, Häuser, Erzählungen, Notizen, Paare, Quellen, Materialien, Hypothesen und Widersprüche, Orte und Listen; bei einem Stammbaum mit Forschung auch in der Forschung. |
| pl | Szukaj w drzewie… (app) · Wyniki wyszukiwania (panel) · W badaniach (grupa) | Pole na pasku narzędzi, które szuka w całym drzewie: osoby, domy, opowieści, notatki, związki, źródła, materiały, hipotezy i sprzeczności, miejsca i listy; przy drzewie z badaniem także w badaniu. |

- **Čísla:** [A9.10](cs/A9-using-the-app.md#A9.10), A9.10.1, A9.10.2, S4.7, R1.13

<a id="hypothesis"></a>
### Hypotéza

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Hypotézy · Hypotézy k rozhodnutí (terminal) | Otázka, kterou výzkum vede o osobě nebo vazbě, s verzemi odpovědi; je otevřená, rozhodnutá pro jednu verzi, nebo zrušená. Rozhoduje ji jen člověk, agent rozhodnutí navrhne. |
| en | Hypotheses · Hypotheses to decide (terminal) | A question the research keeps about a person or a link, with versions of the answer; it is open, decided for one version, or dropped. Only a person decides it; the agent proposes the decision. |
| de | Hypothesen · Hypothesen zu entscheiden (terminal) | Eine Frage, die die Forschung zu einer Person oder Verbindung führt, mit Versionen der Antwort; sie ist offen, für eine Version entschieden oder verworfen. Entscheiden darf sie nur der Mensch; der Agent schlägt die Entscheidung vor. |
| pl | Hipotezy · Hipotezy do rozstrzygnięcia (terminal) | Pytanie, które badanie prowadzi o osobie lub powiązaniu, z wersjami odpowiedzi; jest otwarte, rozstrzygnięte na rzecz jednej wersji albo anulowane. Rozstrzyga je tylko człowiek; agent proponuje rozstrzygnięcie. |

- **Čísla:** [R10.3](cs/R10-people-and-hypotheses.md#R10.3), R10.3.1, R10.3.3, R6.3.4, S3.5, S3.5.1, S3.5.2, S10.6.6, S10.3.8

<a id="protected-file"></a>
### Chráněný soubor · chráněná kopie

| Jazyk | Termín | Definice |
|---|---|---|
| cs | chráněný soubor · {soubor} (chráněná kopie) | Soubor s ochranou žijících a značkou režimu a počtu žijících (`_STROM_PRIVACY`, `privacy`). Nikdy není zdrojem změn stromu; import z něj založí nový strom „{soubor} (chráněná kopie)“. |
| en | protected file · {file} (protected copy) | A file with the living protected and the mark of the mode and the number of living people. Never a source of changes to a tree; an import of it creates a new tree “{file} (protected copy)”. |
| de | geschützte Datei · {Datei} (geschützte Kopie) | Eine Datei mit geschützten Lebenden und der Markierung von Stufe und Zahl der Lebenden. Nie eine Quelle von Änderungen eines Stammbaums; ihr Import legt einen neuen Stammbaum „{Datei} (geschützte Kopie)“ an. |
| pl | chroniony plik · {plik} (kopia chroniona) | Plik z ochroną osób żyjących i oznaczeniem trybu oraz liczby osób żyjących. Nigdy źródło zmian drzewa; import z niego zakłada nowe drzewo „{plik} (kopia chroniona)”. |

- **Čísla:** [S11.6](cs/S11-protecting-living-people.md#S11.6), S11.7, A2.1.1, A8.6

<a id="pedigree-collapse"></a>
### Implex

| Jazyk | Termín | Definice |
|---|---|---|
| cs | ↻ opakuje se (implex) | Předek, který se ve vějíři objeví podruhé; nakreslí se znovu, ale dál se nerozvíjí. |
| en | ↻ repeats (pedigree collapse) | An ancestor who appears in the fan a second time; drawn again, but not expanded further. |
| de | ↻ wiederholt (Ahnenschwund) | Ein Vorfahre, der im Fächer ein zweites Mal vorkommt; er wird erneut gezeichnet, aber nicht weiter aufgeklappt. |
| pl | ↻ powtarza się (implex) | Przodek, który pojawia się w wachlarzu po raz drugi; rysuje się go ponownie, ale dalej się nie rozwija. |

- **Čísla:** [A6.4](cs/A6-views.md#A6.4)

<a id="how-strom-works"></a>
### Jak Strom funguje

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Jak Strom funguje (app) · `strom doc` (terminal) | Tato dokumentace, přibalená v aplikaci i ve výzkumu: pravidla podle čísla, rejstřík pojmů a hledání, i bez internetu. |
| en | How Strom works (app) · `strom doc` (terminal) | This documentation, carried in the app and in the research: rules by number, the glossary and a search, offline too. |
| de | So funktioniert Strom (app) · `strom doc` (terminal) | Diese Dokumentation, mitgeliefert in der App und in der Forschung: Regeln nach Nummer, Begriffsverzeichnis und Suche, auch ohne Internet. |
| pl | Jak działa Strom (app) · `strom doc` (terminal) | Ta dokumentacja, dołączona do aplikacji i do badania: zasady według numeru, słowniczek pojęć i wyszukiwanie, także bez internetu. |

- **Čísla:** [A1.7](cs/A1-the-app-in-brief.md#A1.7), R1.8

<a id="only-compare"></a>
### Jen porovnat

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Jen porovnat (app) | Režim průvodce sloučením, který jen ukáže, co by sloučení udělalo. Nezapíše nic do stromu, záloh ani souborů; výčet jde uložit (**Uložit výčet…**). |
| en | Only compare (app) | A mode of the merge guide that only shows what a merge would do. It writes nothing into the tree, its backups or files; the list can be saved (**Save the list…**). |
| de | Nur vergleichen (app) | Ein Modus des Assistenten zum Zusammenführen, der nur zeigt, was das Zusammenführen täte. Er schreibt nichts in den Stammbaum, die Sicherungen oder Dateien; die Liste lässt sich speichern (**Liste speichern…**). |
| pl | Tylko porównaj (app) | Tryb kreatora scalania, który tylko pokazuje, co zrobiłoby scalenie. Nie zapisuje nic do drzewa, kopii zapasowych ani plików; zestawienie można zapisać (**Zapisz zestawienie…**). |

- **Čísla:** [A8.6](cs/A8-merging-trees.md#A8.6), A8.10

<a id="farm-name"></a>
### Jméno po chalupě

| Jazyk | Termín | Definice |
|---|---|---|
| cs | jméno po chalupě | Jméno domu, které dal člověk (nejvýš 80 znaků). Výzkum ho nepřepíše; do GEDCOM jde v záznamu `_HOUSE`. |
| en | House name | The name of a house given by a person (at most 80 characters). The research does not overwrite it; it goes to GEDCOM in the record `_HOUSE`. |
| de | Hausname | Der Name eines Hauses, den ein Mensch gegeben hat (höchstens 80 Zeichen). Die Forschung überschreibt ihn nicht; in GEDCOM steht er im Datensatz `_HOUSE`. |
| pl | nazwa domu | Nazwa domu nadana przez człowieka (najwyżej 80 znaków). Badanie jej nie nadpisuje; do GEDCOM trafia w zapisie `_HOUSE`. |

- **Čísla:** [S10.1.2](cs/S10-houses.md#S10.1.2), S10.11, S10.15

<a id="to-check"></a>
### K ověření

| Jazyk | Termín | Definice |
|---|---|---|
| cs | k ověření · neobvyklé (Tabulka) | Závažnost nálezu kontroly: neobvyklá hodnota, nepravděpodobná, ale možná, která stojí za ověření (do aplikace 3.27.0 „varování“). Nález označený Není chyba ukazuje pohled Tabulka jako neobvyklé. |
| en | to check · unusual (Table) | The severity of a finding of the check: an unusual value, unlikely but possible, worth checking (called "warning" before app 3.27.0). The Table view shows a finding marked Not an error as unusual. |
| de | zu prüfen · ungewöhnlich (Tabelle) | Die Schwere eines Befunds der Prüfung: ein ungewöhnlicher Wert, unwahrscheinlich, aber möglich, der eine Prüfung wert ist (vor App 3.27.0 „Warnung“). Die Ansicht Tabelle zeigt einen als Kein Fehler markierten Befund als ungewöhnlich. |
| pl | do sprawdzenia · nietypowe (Tabela) | Waga wyniku kontroli: nietypowa wartość, mało prawdopodobna, ale możliwa, warta sprawdzenia (przed aplikacją 3.27.0 „ostrzeżenie”). Widok Tabela pokazuje wynik oznaczony To nie błąd jako nietypowy. |

- **Čísla:** [A5.1](cs/A5-tree-check.md#A5.1), A5.3, A6.7.5, A6.7.13

<a id="where-evidence-is-missing"></a>
### Kde chybí doklady

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Kde chybí doklady: Osoby bez pramene · Narození bez pramene / Narození neověřená výzkumem · Konce linií (app) | Blok přehledu stromu se skupinami lidí bez pramene nebo bez rodičů; zvýraznění jimi provede a nabídne **Citovat**. |
| en | Where evidence is missing: People without a source · Births without a source / Births not proven in the research · Line ends (app) | A block of the tree overview with groups of people without a source or without parents; the highlighting walks through them and offers **Cite**. |
| de | Wo Belege fehlen: Personen ohne Quelle · Geburten ohne Quelle / Geburten in der Forschung nicht bewiesen · Linienenden (app) | Ein Block des Stammbaum-Überblicks mit Gruppen von Personen ohne Quelle oder ohne Eltern; die Hervorhebung führt durch sie und bietet **Zitieren** an. |
| pl | Gdzie brakuje dowodów: Osoby bez źródła · Urodzenia bez źródła / Urodzenia niesprawdzone w badaniu · Końce linii (app) | Blok przeglądu drzewa z grupami osób bez źródła lub bez rodziców; podświetlanie prowadzi przez nie i proponuje **Cytuj**. |

- **Čísla:** [A3.7](cs/A3-evidence-in-the-app.md#A3.7), [R3.8](cs/R3-verification-and-citation.md#R3.8)

<a id="where-used"></a>
### Kde je použit

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Kde je použit (app) | Seznam míst souboru: osoby, portrét, svazek, události, prameny, výňatky; vedle archivu i Ve stromu / V archivu. |
| en | Where used (app) | The list of a file's places: people, portrait, union, events, sources, excerpts; beside an archive also In the tree / In the archive. |
| de | Wo verwendet (app) | Die Liste der Stellen einer Datei: Personen, Porträt, Partnerschaft, Ereignisse, Quellen, Ausschnitte; neben einem Archiv auch Im Stammbaum / Im Archiv. |
| pl | Gdzie użyto (app) | Lista miejsc pliku: osoby, portret, związek, wydarzenia, źródła, wycinki; obok archiwum także W drzewie / W archiwum. |

- **Čísla:** [A3.5.3](cs/A3-evidence-in-the-app.md#A3.5.3)

<a id="where-the-data-are"></a>
### Kde jsou data

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Kde jsou data · Jen v prohlížeči (app) | Okno o tom, kde strom je a jak ho udržet. Ukazatel Jen v prohlížeči svítí, když změny stromu nedrží žádný soubor ani výzkum. |
| en | Where the data is · Only in browser (app) | The window about where the tree is and how to keep it. The indicator Only in browser is lit when no file and no research holds the tree's changes. |
| de | Wo die Daten liegen · Nur im Browser (app) | Das Fenster dazu, wo der Stammbaum liegt und wie er sich halten lässt. Die Anzeige Nur im Browser leuchtet, wenn keine Datei und keine Forschung die Änderungen des Stammbaums hält. |
| pl | Gdzie są dane · Tylko w przeglądarce (app) | Okno o tym, gdzie jest drzewo i jak je utrzymać. Wskaźnik Tylko w przeglądarce świeci, gdy zmian drzewa nie trzyma żaden plik ani badanie. |

- **Čísla:** [S8](cs/S8-where-the-data-are.md#S8), S8.1, S8.4

<a id="to-share-with-others"></a>
### Ke sdílení s ostatními

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Ke sdílení s ostatními | Účel exportu GEDCOM: chrání žijící osoby (výchozí režim z Nastavení); zemřelým prameny zůstanou. Chráněný soubor nese značku. |
| en | To share with others | A purpose of the GEDCOM export: protects living people (the default mode from Settings); the deceased keep their sources. A protected file carries the mark. |
| de | Zum Teilen mit anderen | Ein Zweck des GEDCOM-Exports: schützt lebende Personen (die Standardstufe aus den Einstellungen); Verstorbene behalten ihre Quellen. Eine geschützte Datei trägt die Markierung. |
| pl | Do udostępnienia innym | Cel eksportu GEDCOM: chroni osoby żyjące (domyślny tryb z Ustawień); zmarłym źródła zostają. Chroniony plik nosi oznaczenie. |

- **Čísla:** [S6.6](cs/S6-tree-from-another-program.md#S6.6), S11.4, S11.6

<a id="recurring-godparent"></a>
### Kmotr, který se opakuje

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Kmotr, který se opakuje — bývá to příbuzný | Kmotr nebo svědek u událostí nepříbuzných osob z aspoň dvou sourozeneckých skupin. Často je to příbuzný. |
| en | A godparent who keeps turning up — often a relative | A godparent or witness at the events of unrelated people from at least two groups of siblings. Often a relative. |
| de | Ein Pate, der immer wieder auftaucht — oft ein Verwandter | Ein Pate oder Zeuge bei Ereignissen nicht verwandter Personen aus mindestens zwei Geschwistergruppen. Oft ist es ein Verwandter. |
| pl | Powtarzający się chrzestny – często to krewny | Chrzestny lub świadek przy zdarzeniach niespokrewnionych osób z co najmniej dwóch grup rodzeństwa. Często to krewny. |

- **Čísla:** [A5.5](cs/A5-tree-check.md#A5.5), A5.5.1

<a id="godparent-event"></a>
### Kmotrovství · Svědek při sňatku

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Kmotrovství · Svědek při sňatku | Vlastní událost osoby, která byla kmotrem u křtu nebo svědkem u sňatku jiné osoby. Odkazuje na ten křest nebo sňatek; není jeho kopií. |
| en | Godparent · Wedding witness | A person's own event of having been a godparent at another person's baptism or a witness at their wedding. It points at that baptism or wedding; it is not a copy of it. |
| de | Patenschaft · Trauzeuge | Ein eigenes Ereignis einer Person, die bei der Taufe einer anderen Person Pate oder bei ihrer Trauung Zeuge war. Es verweist auf diese Taufe oder Trauung und ist keine Kopie davon. |
| pl | Chrzestny · Świadek ślubu | Własne wydarzenie osoby, która była chrzestnym przy chrzcie innej osoby lub świadkiem na jej ślubie. Wskazuje na ten chrzest lub ślub; nie jest jego kopią. |

- **Čísla:** [A10.5.1](cs/A10-shared-events.md#A10.5.1), A10.5, A2.7

<a id="family-book"></a>
### Kniha rodu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Kniha rodu | Výstup aplikace: kniha o vybraných osobách k tisku na A4 nebo k uložení jako HTML. |
| en | Family book | An output of the app: a book about chosen people, to print on A4 or to save as HTML. |
| de | Familienbuch | Eine Ausgabe der App: ein Buch über gewählte Personen, zum Drucken auf A4 oder zum Speichern als HTML. |
| pl | Księga rodu | Wynik aplikacji: księga o wybranych osobach do druku na A4 lub do zapisania jako HTML. |

- **Čísla:** [A7.4](cs/A7-book-pages-and-export.md#A7.4), A7.4.1

<a id="text-encoding"></a>
### Kódování textu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Kódování textu | Řádek souhrnu importu GEDCOM s ukázkou jmen a volbou jiného kódování, když bylo kódování odhadnuté nebo je jednobajtové. |
| en | Text encoding | A row of the GEDCOM import summary with a sample of names and a choice of another encoding, when the encoding was guessed or is a single-byte one. |
| de | Textkodierung | Eine Zeile der GEDCOM-Importübersicht mit Namensbeispielen und der Wahl einer anderen Kodierung, wenn die Kodierung erraten wurde oder einbytig ist. |
| pl | Kodowanie tekstu | Wiersz podsumowania importu GEDCOM z przykładem imion i wyborem innego kodowania, gdy kodowanie zostało odgadnięte lub jest jednobajtowe. |

- **Čísla:** [A2.2](cs/A2-loading-a-family-tree.md#A2.2), A2.1.1, S6.1

<a id="tree-check"></a>
### Kontrola stromu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Kontrola stromu · Zkontrolovat strom… · Chyby v datech | Zpráva o celém stromu, linii nebo osobě: souhrn, co brzdí růst stromu, doporučené kroky a chyby v datech (vazby, data, věk, prameny, stopy a domy), s výzkumem i jeho řádky a AI kontroly. Strom nemění; opravu dělá člověk. |
| en | Tree check · Check the tree… · Data issues | A report on the whole tree, a direction or a person: a summary, what holds the tree back, suggested steps and the data issues (links, dates, age, sources, leads and houses), with the research also its rows and AI checks. It does not change the tree; a person makes the fix. |
| de | Stammbaum-Prüfung · Stammbaum prüfen… · Fehler in den Daten | Ein Bericht über den ganzen Stammbaum, eine Richtung oder eine Person: Übersicht, was das Wachstum bremst, empfohlene Schritte und die Fehler in den Daten (Verbindungen, Daten, Alter, Quellen, Hinweise und Häuser), mit der Forschung auch ihre Zeilen und KI-Prüfungen. Sie ändert den Stammbaum nicht; die Korrektur macht ein Mensch. |
| pl | Kontrola drzewa · Sprawdź drzewo… · Błędy w danych | Raport o całym drzewie, linii lub osobie: podsumowanie, co hamuje rozwój drzewa, zalecane kroki i błędy w danych (powiązania, daty, wiek, źródła, wskazówki i domy), z badaniem także jego wiersze i kontrole AI. Drzewa nie zmienia; poprawkę robi człowiek. |

- **Čísla:** [A5.1](cs/A5-tree-check.md#A5.1), A5.1.1, A5.1.2, A5.1.3, A5.1.4, A5.1.5, A5.8, A5.9, A5.1.6, A5.1.7, A5.1.8, A5.1.9, A5.9.1, A5.10, A5.11, A5.12

<a id="ai-checks"></a>
### AI kontroly · Nálezy AI

| Jazyk | Termín | Definice |
|---|---|---|
| cs | AI kontroly · Spustit kontrolu · Nálezy AI · Přijmout · Odmítnout | Volitelná část Kontroly stromu u stromu s běžícím výzkumem: agent výzkumu čte data a navrhuje opravy, nic nemění. Jeden běh zapíše nejvýš 30 nálezů. Přijatý nález se stane úkolem ve frontě výzkumu, odmítnutý se už nehlásí. Rozhoduje člověk, v aplikaci nebo `strom audit`. |
| en | AI checks · Start check · AI findings · Accept · Dismiss | An optional part of the tree check for a tree with a running research: the research agent reads the data and suggests fixes; it changes nothing. One run writes at most 30 findings. An accepted finding becomes a task in the research queue, a dismissed one is not reported again. A person decides, in the app or with `strom audit`. |
| de | KI-Prüfungen · Prüfung starten · KI-Befunde · Annehmen · Ablehnen | Ein wählbarer Teil der Stammbaum-Prüfung bei einem Stammbaum mit laufender Forschung: der Agent der Forschung liest die Daten und schlägt Korrekturen vor; er ändert nichts. Ein Lauf schreibt höchstens 30 Befunde. Ein angenommener Befund wird eine Aufgabe in der Warteschlange der Forschung, ein abgelehnter wird nicht mehr gemeldet. Es entscheidet ein Mensch, in der App oder mit `strom audit`. |
| pl | Kontrole AI · Rozpocznij kontrolę · Ustalenia AI · Akceptuj · Odrzuć | Wybierana część kontroli drzewa przy drzewie z działającym badaniem: agent badania czyta dane i proponuje poprawki; niczego nie zmienia. Jeden przebieg zapisuje najwyżej 30 ustaleń. Zaakceptowane ustalenie staje się zadaniem w kolejce badania, odrzucone nie jest już zgłaszane. Decyduje człowiek, w aplikacji lub przez `strom audit`. |

- **Čísla:** [A5.1.6](cs/A5-tree-check.md#A5.1.6), A5.1.7, A5.1.8, A5.1.9, A5.9.1, A5.13

<a id="gedcom-conversion"></a>
### Konverze GEDCOM

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Konverze GEDCOM | Souhrn po načtení souboru GEDCOM: počty osob, vztahů, zástupných osob a nepřenesených značek a volba, kam data uložit. |
| en | GEDCOM conversion | The summary after loading a GEDCOM file: numbers of people, relationships, placeholder persons and tags not carried over, and the choice of where to save the data. |
| de | GEDCOM-Umwandlung | Die Zusammenfassung nach dem Einlesen einer GEDCOM-Datei: Zahl der Personen, Beziehungen, Platzhalterpersonen und nicht übernommenen Tags und die Wahl, wohin die Daten gespeichert werden. |
| pl | Konwersja GEDCOM | Podsumowanie po wczytaniu pliku GEDCOM: liczba osób, relacji, osób zastępczych i nieprzeniesionych znaczników oraz wybór, gdzie zapisać dane. |

- **Čísla:** [A2.1.1](cs/A2-loading-a-family-tree.md#A2.1.1)

<a id="copy-without-research"></a>
### Kopie bez výzkumu · Výzkum pro kopii stromu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Kopie bez výzkumu · Výzkum pro kopii stromu | Strom, který vznikl z jiného stromu (kopie, starší strom po Otevřít jako kopii, další načtení) a do výzkumu původního stromu nic nezapisuje. Vlastní výzkum dostane jen dialogem Výzkum pro kopii stromu: založit nový, nebo výzkum převzít. |
| en | Copy without research · Research for a copy of a tree | A tree made from another tree (a copy, the older tree after Open as copy, another load) that writes nothing to the research of the original tree. It gets a research of its own only through the dialog Research for a copy of a tree: start a new one, or take the research over. |
| de | Kopie ohne Forschung · Forschung für eine Kopie | Ein Stammbaum, der aus einem anderen Stammbaum entstanden ist (Kopie, der ältere Stammbaum nach Als Kopie öffnen, ein weiteres Laden) und nichts in die Forschung des ursprünglichen Stammbaums schreibt. Eine eigene Forschung bekommt er nur über den Dialog Forschung für eine Kopie: eine neue anlegen oder die Forschung übernehmen. |
| pl | Kopia bez badania · Badanie dla kopii drzewa | Drzewo powstałe z innego drzewa (kopia, starsze drzewo po Otwórz jako kopię, kolejne wczytanie), które nic nie zapisuje do badania drzewa pierwotnego. Własne badanie dostaje tylko przez okno Badanie dla kopii drzewa: założyć nowe albo przejąć badanie. |

- **Čísla:** [S1.10](cs/S1-connecting-app-and-research.md#S1.10), S1.10.1, S1.10.2, A14.3

<a id="town-skeleton"></a>
### Kostra obce

| Jazyk | Termín | Definice |
|---|---|---|
| cs | kostra obce · Kostra obce … pro domy (úkol) | Jednou na obec, před jejími domy: panství, farnost, katastrální území, staré názvy, kde jsou pozemkové knihy a sčítací archy, obrázky obce a pomístní jména. Domy obce na ni čekají. |
| en | the municipality's skeleton (terminal) · Town skeleton … for houses (task, app) | Once per town, before its houses: the estate, the parish, the cadastral area, old names, where the land registers and census sheets are, pictures of the town and field names. The town's houses wait for it. |
| de | das Gerüst der Gemeinde (terminal) · Ortsgerüst … für Häuser (Aufgabe, app) | Einmal je Ort, vor seinen Häusern: Herrschaft, Pfarrei, Katastralgemeinde, alte Namen, wo die Grundbücher und Zählbögen liegen, Bilder des Ortes und Flurnamen. Die Häuser des Ortes warten darauf. |
| pl | szkielet miejscowości · Szkielet miejscowości … dla domów (zadanie) | Raz na miejscowość, przed jej domami: dobra, parafia, obręb katastralny, dawne nazwy, gdzie są księgi gruntowe i arkusze spisowe, obrazy miejscowości i nazwy terenowe. Domy miejscowości na niego czekają. |

- **Čísla:** [S10.5](cs/S10-houses.md#S10.5), S10.4, S10.7

<a id="research-edge"></a>
### Kraj výzkumu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Kraj výzkumu | Volba zobrazení stromu: nad kartami, kde strom končí, ukáže pahýl s tím, co o tom ví výzkum (Vypnuto / K vyřízení / Vše). |
| en | Research edge | A tree view option: above the cards where the tree ends, a stub shows what the research knows about it (Off / To decide / All). |
| de | Forschungsrand | Eine Option der Stammbaumansicht: über den Karten, wo der Stammbaum endet, zeigt ein Stummel, was die Forschung darüber weiß (Aus / Zu entscheiden / Alle). |
| pl | Krawędź badania | Opcja widoku drzewa: nad kartami, gdzie drzewo się kończy, pokazuje odgałęzienie z tym, co wie o tym badanie (Wyłączone / Do załatwienia / Wszystko). |

- **Čísla:** [S3.3](cs/S3-what-the-research-knows.md#S3.3)

<a id="material"></a>
### Materiál

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Materiály (app) · Poslat materiál… | Každý soubor stromu (příloha, celá fotka portrétu, fotka svazku, doklad pramene) a soubor výzkumu. Stejný soubor je ve stromu jednou a nese svá místa. Soubor jde výzkumu poslat i bez přidání do stromu. |
| en | Materials (app) · Send material… | Any file of the tree (an attachment, the whole photo of a portrait, a couple's photo, the evidence of a source) and a file of the research. The same file is in the tree once and carries its places. A file can also be sent to the research without adding it to the tree. |
| de | Materialien (app) · Material senden… | Jede Datei des Stammbaums (Anhang, ganzes Foto eines Porträts, Paarfoto, Beleg einer Quelle) und eine Datei der Forschung. Dieselbe Datei ist im Stammbaum einmal und trägt ihre Stellen. Eine Datei lässt sich der Forschung auch senden, ohne sie dem Stammbaum hinzuzufügen. |
| pl | Materiały (app) · Wyślij materiał… | Każdy plik drzewa (załącznik, całe zdjęcie portretu, zdjęcie pary, dowód źródła) i plik badania. Ten sam plik jest w drzewie raz i niesie swoje miejsca. Plik można wysłać do badania także bez dodania do drzewa. |

- **Čísla:** [A3.5](cs/A3-evidence-in-the-app.md#A3.5), A3.5.1–A3.5.16, R11, R11.4, R11.5, R11.5.6

<a id="material-for-a-list"></a>
### Materiál k seznamu osob

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Materiál k seznamu osob | Soubor poslaný výzkumu k celému seznamu osob stromu (pole Týká se › Seznam osob), ne k jedné osobě. Výzkum dostane seznam, jak byl v okamžiku poslání. |
| en | Material for a list of people | A file sent to the research for a whole list of people of the tree (the field Concerns › List of people), not for one person. The research gets the list as it was at the moment of sending. |
| de | Material zu einer Personenliste | Eine Datei, die der Forschung zu einer ganzen Personenliste des Stammbaums geschickt wird (Feld Betrifft › Personenliste), nicht zu einer Person. Die Forschung bekommt die Liste so, wie sie beim Senden war. |
| pl | Materiał do listy osób | Plik wysłany do badania dla całej listy osób drzewa (pole Dotyczy › Lista osób), a nie dla jednej osoby. Badanie dostaje listę taką, jaka była w chwili wysłania. |

- **Čísla:** [A3.5.18](cs/A3-evidence-in-the-app.md#A3.5.18), R11.7

<a id="research-bridge"></a>
### Most výzkumu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | most | Malý server, který výzkum spustí na tomto počítači (`127.0.0.1`, náhodný port, tajný klíč v adrese); aplikace přes něj s výzkumem mluví. |
| en | bridge | A small server the research starts on this computer (`127.0.0.1`, a random port, a secret key in the address); the app talks with the research through it. |
| de | Brücke | Ein kleiner Server, den die Forschung auf diesem Computer startet (`127.0.0.1`, ein zufälliger Port, ein geheimer Schlüssel in der Adresse); darüber spricht die App mit der Forschung. |
| pl | most | Mały serwer, który badanie uruchamia na tym komputerze (`127.0.0.1`, losowy port, tajny klucz w adresie); aplikacja rozmawia przez niego z badaniem. |

- **Čísla:** [S1.1](cs/S1-connecting-app-and-research.md#S1.1), S1.5, S1.7, R13.2

<a id="possible-duplicate"></a>
### Možná duplicitní osoba

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Možná duplicitní osoba | Dvě osoby se stejným jménem a roky narození, které mohou být jednou osobou zapsanou dvakrát. |
| en | Possible duplicate person | Two people with the same name and years of birth who may be one person written twice. |
| de | Mögliche doppelte Person | Zwei Personen mit demselben Namen und denselben Geburtsjahren, die eine zweimal eingetragene Person sein können. |
| pl | Możliwy duplikat osoby | Dwie osoby z tym samym imieniem i nazwiskiem oraz latami urodzenia, które mogą być jedną osobą zapisaną dwa razy. |

- **Čísla:** [A5.6](cs/A5-tree-check.md#A5.6), A5.6.2, R10.2

<a id="above-the-person"></a>
### Nad osobou

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Nad osobou | Oddíl Co ví výzkum u osoby, nad kterou strom nepokračuje: proč tu hledání stojí, co se stane dál, knihy, úkoly a práce. |
| en | Above the person | A section of What the research knows for a person above whom the tree does not go on: why the search stops here, what happens next, books, tasks and work. |
| de | Über der Person | Ein Abschnitt von Was die Forschung weiß bei einer Person, über der der Stammbaum nicht weitergeht: warum die Suche hier steht, was als Nächstes geschieht, Bücher, Aufgaben und Arbeit. |
| pl | Nad osobą | Dział Co wie badanie przy osobie, nad którą drzewo nie biegnie dalej: dlaczego poszukiwania tu stoją, co nastąpi dalej, księgi, zadania i praca. |

- **Čísla:** [S3.3](cs/S3-what-the-research-knows.md#S3.3), S3.3.1

<a id="phone-finds"></a>
### Nálezy

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Nálezy | Část stránky telefonu s tím, co agent nově zjistil o rodině: nové osoby a rodiny, nalezené, opravené a nově doložené údaje, nové prameny, vyřešené rozpory a otázky. |
| en | Finds | The part of the phone page with what the agent newly found out about the family: new people and families, facts found, corrected and newly proven, new sources, resolved conflicts and questions. |
| de | Funde | Der Teil der Seite des Telefons mit dem, was der Agent neu über die Familie herausgefunden hat: neue Personen und Familien, gefundene, korrigierte und neu belegte Angaben, neue Quellen, gelöste Widersprüche und Fragen. |
| pl | Ustalenia | Część strony telefonu z tym, co agent nowego ustalił o rodzinie: nowe osoby i rodziny, znalezione, poprawione i nowo udokumentowane dane, nowe źródła, rozstrzygnięte sprzeczności i pytania. |

- **Čísla:** [S5.3](cs/S5-phone.md#S5.3)

<a id="research-tools"></a>
### Nástroje výzkumu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Nástroje výzkumu (`research.tools.title`) | Podmenu menu Výzkum s vlastními akcemi výzkumu ve skupinách Podívat se, Zadat práci a Spustit agenta. Vše se potvrzuje ve výzkumu. |
| en | Research tools (`research.tools.title`) | A submenu of the Research menu with the research's own actions in the groups Look, Assign work and Run the agent. Everything is confirmed in the research. |
| de | Forschungswerkzeuge (`research.tools.title`) | Ein Untermenü des Menüs Forschung mit eigenen Aktionen der Forschung in den Gruppen Ansehen, Arbeit vergeben und Agent starten. Alles wird in der Forschung bestätigt. |
| pl | Narzędzia badania (`research.tools.title`) | Podmenu menu Badanie z własnymi akcjami badania w grupach Przegląd, Zlecenie pracy i Uruchomienie agenta. Wszystko potwierdza się w badaniu. |

- **Čísla:** [S4.5.2](cs/S4-research-from-the-app.md#S4.5.2)

<a id="leave-as-is"></a>
### Nechat, jak je

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Nechat, jak je (`strom task audit --keep`) | Slovo člověka, že čekání úkolu je správně tak, jak je. Nález se pak nenabízí, dokud se čekání nezmění. Smí jen člověk, ne agent. |
| en | Leave as is | A person's word that the task's wait is right as it is. The finding is then not offered until the wait changes. Only a person may give it, not the agent. |
| de | So lassen | Das Wort des Menschen, dass das Warten der Aufgabe so richtig ist. Der Befund wird dann nicht mehr angeboten, bis sich das Warten ändert. Nur der Mensch darf es geben, nicht der Agent. |
| pl | Pozostawić bez zmian | Słowo człowieka, że czekanie zadania jest właściwe tak, jak jest. Ustalenie nie jest potem proponowane, dopóki czekanie się nie zmieni. Może je dać tylko człowiek, nie agent. |

- **Čísla:** [R6.9.1](cs/R6-awaiting-action.md#R6.9.1), [S4.4.8](cs/S4-research-from-the-app.md#S4.4.8)

<a id="most-helpful"></a>
### Nejvíc pomůže

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Nejvíc pomůže (app) · `strom task list --state waiting --order gain` | Pořadí položek, které čekají na vyřízení, podle toho, o kolik jejich vyřízení rozšíří rodokmen: nová generace, přímá linie, uvolněné úkoly. Důvod stojí pod řádkem. |
| en | Most helpful (app) · `strom task list --state waiting --order gain` | An order of the things awaiting action by how much dealing with them grows the family tree: a new generation, the direct line, the tasks freed. The reason stands under the row. |
| de | Am hilfreichsten (app) · `strom task list --state waiting --order gain` | Eine Reihenfolge der wartenden Dinge danach, wie sehr ihre Erledigung den Stammbaum erweitert: eine neue Generation, die direkte Linie, freigegebene Aufgaben. Der Grund steht unter der Zeile. |
| pl | Najbardziej pomocne (app) · `strom task list --state waiting --order gain` | Kolejność spraw czekających na załatwienie według tego, jak bardzo ich załatwienie rozszerzy drzewo: nowe pokolenie, linia prosta, uwolnione zadania. Powód stoi pod wierszem. |

- **Čísla:** [R6.4.1](cs/R6-awaiting-action.md#R6.4.1), S4.4.3

<a id="not-an-error"></a>
### Není chyba

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Není chyba · Jsou to dvě osoby (u možné duplicity) (app) · `strom quality dismiss` (terminal) | Značka člověka u nálezu kontroly. Nález se pak nehlásí, dokud se nezmění jeho osoby nebo předmět. Agent ji nikdy nezapisuje. |
| en | Not an error · Two different people (for a possible duplicate) (app) · `strom quality dismiss` (terminal) | A person's mark on a finding of the check. The finding is then not reported until its people or subject change. The agent never writes it. |
| de | Kein Fehler · Zwei verschiedene Personen (bei einer möglichen doppelten Person) (app) · `strom quality dismiss` (terminal) | Die Marke eines Menschen bei einem Befund der Prüfung. Der Befund wird dann nicht gemeldet, bis sich seine Personen oder sein Gegenstand ändern. Der Agent schreibt sie nie. |
| pl | To nie błąd · To dwie różne osoby (przy możliwym duplikacie) (app) · `strom quality dismiss` (terminal) | Oznaczenie człowieka przy wyniku kontroli. Wynik nie jest potem zgłaszany, dopóki nie zmienią się jego osoby lub przedmiot. Agent nigdy go nie zapisuje. |

- **Čísla:** [A5.7](cs/A5-tree-check.md#A5.7), A5.6, S5.18, S2.2.4

<a id="unsupported-tags"></a>
### Nepodporováno

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Nepodporováno | Počet částí souboru GEDCOM, které aplikace nezná a nepřenesla; jmenovitě je uvádí řádek Přeskočené záznamy. Osoby a vztahy mezi ně nepatří. |
| en | Unsupported | The number of parts of a GEDCOM file the app does not know and did not carry over; the row Skipped records names them. People and relationships are not among them. |
| de | Nicht unterstützt | Die Zahl der Teile einer GEDCOM-Datei, die die App nicht kennt und nicht übernommen hat; namentlich nennt sie die Zeile Übersprungene Einträge. Personen und Beziehungen gehören nicht dazu. |
| pl | Nieobsługiwane | Liczba części pliku GEDCOM, których aplikacja nie zna i nie przeniosła; z nazwy podaje je wiersz Pominięte rekordy. Osoby i relacje do nich nie należą. |

- **Čísla:** [A2.1](cs/A2-loading-a-family-tree.md#A2.1), A2.1.1, A2.2, A2.5

<a id="not-about-the-family"></a>
### Netýká se rodiny

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Netýká se rodiny · Skrýt jako Netýká se rodiny (app) · `unrelated` (terminál) | Značka agenta při třídění u souboru, který se rodiny zjevně netýká (snímek obrazovky, účtenka, omylem poslaný soubor): bez návrhu, jen s důvodem a jistotou. Skryje ho jen člověk; skrytý soubor zůstane ve výzkumu a jde vrátit. |
| en | Not about the family · Hide as Not about the family (app) · `unrelated` (terminal) | The agent's mark when sorting a file plainly not about the family (a screenshot, a receipt, a file sent by mistake): no proposal, only a reason and a certainty. Only a person hides it; a hidden file stays in the research and can be restored. |
| de | Betrifft nicht die Familie · Als „Betrifft nicht die Familie“ ausblenden (app) · `unrelated` (terminal) | Die Markierung des Agenten beim Sortieren einer Datei, die offensichtlich nicht die Familie betrifft (ein Bildschirmfoto, eine Quittung, eine versehentlich geschickte Datei): kein Vorschlag, nur Begründung und Sicherheit. Ausblenden kann sie nur ein Mensch; eine ausgeblendete Datei bleibt in der Forschung und lässt sich wiederherstellen. |
| pl | Nie dotyczy rodziny · Ukryj jako Nie dotyczy rodziny (app) · `unrelated` (terminal) | Znacznik agenta przy porządkowaniu pliku, który wyraźnie nie dotyczy rodziny (zrzut ekranu, paragon, plik wysłany przez pomyłkę): bez propozycji, tylko z uzasadnieniem i pewnością. Ukrywa go tylko człowiek; ukryty plik zostaje w badaniu i można go przywrócić. |

- **Čísla:** [A3.5.9](cs/A3-evidence-in-the-app.md#A3.5.9), A3.5.8, R11.5.3

<a id="remove-from-tree"></a>
### Odstranit ze stromu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Odstranit ze stromu… · Vrátit (app) | Odebere soubor ze všech míst ve stromu. Bez archivu ho smaže (vrátí jen Zpět nebo záloha); s archivem zůstane v archivu skrytý a Vrátit ho vrátí i s vazbami. |
| en | Remove from the tree… · Restore (app) | Removes a file from all its places in the tree. Without an archive it deletes it (only Undo or a backup brings it back); with an archive it stays hidden in the archive and Restore brings it back with its links. |
| de | Aus dem Stammbaum entfernen… · Wiederherstellen (app) | Entfernt eine Datei von allen Stellen im Stammbaum. Ohne Archiv wird sie gelöscht (nur Rückgängig oder eine Sicherung holt sie zurück); mit Archiv bleibt sie ausgeblendet im Archiv, und Wiederherstellen holt sie mitsamt Verknüpfungen zurück. |
| pl | Usuń z drzewa… · Przywróć (app) | Usuwa plik ze wszystkich miejsc w drzewie. Bez archiwum go kasuje (przywróci go tylko Cofnij lub kopia); z archiwum zostaje w nim ukryty, a Przywróć przywraca go razem z połączeniami. |

- **Čísla:** [A3.5.6](cs/A3-evidence-in-the-app.md#A3.5.6), R11.5.1

<a id="living-privacy"></a>
### Ochrana žijících

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Ochrana žijících osob (blok výstupu) · Nastavení › Data a soukromí › Ochrana žijících ve výstupech | Ochrana, kterou projde každý výstup ven: režim Plná data, Iniciály + rok narození, Jen příjmení nebo Skrýt jména, výchozí z Nastavení. Zemřelí zůstanou celí i s prameny; struktura stromu zůstává. |
| en | Protecting living people (output block) · Settings › Data and privacy › Protecting living people in outputs | The protection every output going out passes through: the mode Full details, Initials + birth year, Surname only or Hide names, by default from Settings. The deceased stay complete, sources included; the structure of the tree stays. |
| de | Schutz lebender Personen (Block der Ausgabe) · Einstellungen › Daten und Datenschutz › Schutz lebender Personen in Ausgaben | Der Schutz, durch den jede Ausgabe nach außen geht: die Stufe Alle Angaben, Initialen + Geburtsjahr, Nur Nachname oder Namen ausblenden, standardmäßig aus den Einstellungen. Verstorbene bleiben vollständig, auch mit Quellen; die Struktur des Stammbaums bleibt. |
| pl | Ochrona osób żyjących (blok wyniku) · Ustawienia › Dane i prywatność › Ochrona osób żyjących w eksportach | Ochrona, przez którą przechodzi każdy wynik na zewnątrz: tryb Pełne dane, Inicjały + rok urodzenia, Tylko nazwisko lub Ukryj imiona i nazwiska, domyślnie z Ustawień. Zmarli zostają w całości, także ze źródłami; struktura drzewa zostaje. |

- **Čísla:** [S11.2](cs/S11-protecting-living-people.md#S11.2), S11.3, S11.4, S11.7, S11.8

<a id="leave-out-living"></a>
### Vynechat žijící

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Vynechat žijící (app) · Bez žijících (krátce) · `--living omit` · `omit` (terminál) | Pátý režim ochrany žijících: soubor žijící osoby vůbec nemá, kresba nechá prázdnou kartu bez textu, text o nich nemluví. Zemřelí a jejich rodiny zůstanou celí. |
| en | Leave out the living (app) · No living (short) · `--living omit` · `omit` (terminal) | The fifth mode of protecting living people: a file has no living people at all, a drawing keeps an empty card without text, a text does not mention them. The deceased and their families stay whole. |
| de | Lebende weglassen (app) · `--living omit` · `omit` (Terminal) | Die fünfte Stufe des Schutzes lebender Personen: eine Datei enthält lebende Personen gar nicht, eine Zeichnung behält eine leere Karte ohne Text, ein Text erwähnt sie nicht. Verstorbene und ihre Familien bleiben vollständig. |
| pl | Pomiń żyjących (app) · Bez żyjących (krótko) · `--living omit` · `omit` (terminal) | Piąty tryb ochrony osób żyjących: plik w ogóle nie zawiera osób żyjących, rysunek zostawia pustą kartę bez tekstu, tekst o nich nie wspomina. Zmarli i ich rodziny zostają w całości. |

- **Čísla:** [S11.2](cs/S11-protecting-living-people.md#S11.2), S11.4, S11.6, S11.7, S11.8

<a id="checked-against-scan"></a>
### Potvrdit podle skenu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Potvrdit podle skenu, stav Potvrzeno podle skenu {datum} (app, `verify.scan`, `verify.confirmedAt`) · `strom verify confirm` | Potvrzení údaje člověkem, který ho porovnal se skenem záznamu: značka Potvrzeno (✓). Platí, dokud se hodnota nezmění; Vzít zpět ho zruší. Agent ho nikdy nezmění. |
| en | Confirm against the scan, the state Confirmed against the scan on {date} (app) · `strom verify confirm` | A fact confirmed by a person who compared it with the scan of the record: the mark Confirmed (✓). It holds while the value does not change; Undo takes it back. The agent never changes it. |
| de | Anhand des Scans bestätigen, der Stand Am {datum} anhand des Scans bestätigt (app) · `strom verify confirm` | Die Bestätigung einer Angabe durch einen Menschen, der sie mit dem Scan des Eintrags verglichen hat: die Marke Bestätigt (✓). Sie gilt, solange sich der Wert nicht ändert; Zurücknehmen hebt sie auf. Der Agent ändert sie nie. |
| pl | Potwierdź według skanu, stan Potwierdzone według skanu {data} (app) · `strom verify confirm` | Potwierdzenie danej przez człowieka, który porównał ją ze skanem aktu: znacznik Potwierdzone (✓). Obowiązuje, dopóki wartość się nie zmieni; Cofnij je wycofuje. Agent nigdy go nie zmienia. |

- **Čísla:** [S7.8](cs/S7-reliability-and-verification.md#S7.8), S7.1, S7.9, S7.10

<a id="verify-facts"></a>
### Ověřit údaje

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Ověřit (u údaje) · Ověřit údaje (N), Ověřit údaje · N (u osoby) · Ověřit údaje ve stromu… (app, `verify.*`) · `strom verify facts`, `strom verify bulk` | Úkol pro výzkum ověřit údaj podle originálu záznamu: přečíst známý záznam, nebo ho najít a přečíst. Běží na pozadí výzkumu; výsledek je doloženo, nebo ponecháno s důvodem. |
| en | Verify (at a fact) · Verify facts (N), Verify facts · N (at a person) · Verify facts in the tree… (app) · `strom verify facts`, `strom verify bulk` | A task for the research to verify a fact against the original record: read a known record, or find it and read it. It runs in the research's background; the result is proven, or kept with a reason. |
| de | Prüfen (an einer Angabe) · Angaben prüfen (N), Angaben prüfen · N (bei einer Person) · Angaben im Baum prüfen… (app) · `strom verify facts`, `strom verify bulk` | Eine Aufgabe für die Forschung, eine Angabe am Originaleintrag zu prüfen: einen bekannten Eintrag lesen oder ihn finden und lesen. Sie läuft im Hintergrund der Forschung; das Ergebnis ist belegt oder mit Begründung belassen. |
| pl | Zweryfikuj (przy danej) · Zweryfikuj dane (N), Zweryfikuj dane · N (przy osobie) · Zweryfikuj dane w drzewie… (app) · `strom verify facts`, `strom verify bulk` | Zadanie dla badania, by zweryfikować daną według oryginalnego aktu: przeczytać znany akt albo go znaleźć i przeczytać. Działa w tle badania; wynik to udokumentowane albo pozostawione z uzasadnieniem. |

- **Čísla:** [S7.3](cs/S7-reliability-and-verification.md#S7.3), S7.4, S7.5, S7.6, S7.7

<a id="progress-notice"></a>
### Oznámení s průběhem

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Oznámení s průběhem | Oznámení akce, která běží déle než 3 s: název, krok, čas od 10 s, **Trvá déle než obvykle.**, **Zrušit** jen kde jde zrušit, na konci souhrn. |
| en | Notice with progress | The notice of an action running longer than 3 s: title, step, time from 10 s, **Taking longer than usual.**, **Cancel** only where it can be cancelled, a summary at the end. |
| de | Meldung mit Fortschritt | Die Meldung einer Aktion, die länger als 3 s läuft: Titel, Schritt, Zeit ab 10 s, **Dauert länger als üblich.**, **Abbrechen** nur, wo es geht, am Ende eine Zusammenfassung. |
| pl | Powiadomienie z postępem | Powiadomienie działania, które trwa dłużej niż 3 s: nazwa, krok, czas od 10 s, **Trwa dłużej niż zwykle.**, **Anuluj** tylko tam, gdzie można anulować, na końcu podsumowanie. |

- **Čísla:** [A9.7.1](cs/A9-using-the-app.md#A9.7.1), A9.7

<a id="memory-limit"></a>
### Paměť nemusí stačit

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Paměť nemusí stačit | Oznámení a otázka, když se otevřený strom nebo výstup s obrázky blíží mezi paměti, kterou prohlížeč aplikaci dává. Obrázky v paměti stromu nejsou: načtou se, až jsou vidět, a jsou uložené jednou, sdílené kopiemi stromu a zálohami. |
| en | Memory may not be enough | A notice and a question when the open tree or an output with images comes close to the memory the browser gives the app. Images are not in the tree's memory: they load when shown, and are stored once, shared by copies of the tree and by backups. |
| de | Der Speicher reicht womöglich nicht | Hinweis und Rückfrage, wenn sich der offene Stammbaum oder eine Ausgabe mit Bildern dem Speicher nähert, den der Browser der App gibt. Bilder sind nicht im Speicher des Stammbaums: Sie werden geladen, wenn sie zu sehen sind, und einmal gespeichert, gemeinsam für Kopien des Stammbaums und Sicherungen. |
| pl | Pamięci może nie wystarczyć | Powiadomienie i pytanie, gdy otwarte drzewo albo wynik z obrazami zbliża się do granicy pamięci, którą przeglądarka daje aplikacji. Obrazów nie ma w pamięci drzewa: wczytują się, gdy są widoczne, i są zapisane raz, wspólne dla kopii drzewa i kopii zapasowych. |

- **Čísla:** [S8.7](cs/S8-where-the-data-are.md#S8.7)

<a id="house-look"></a>
### Podoba domu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | podoba domu · krátká podoba · I podoba domů · Podoba domu (úkol) | Jak dům vypadal: popis s jistotou a pramenem, obrázky s volnou licencí, obrázky obce a pomístní jména. Krátkou podobu zapíše každý úkol domu; úkol podoby následuje, jen když je co dohledat a nastavení I podoba domů je zapnuté. |
| en | look of the house · short look · Also the look of the houses · Look of the house (task) | What the house looked like: a description with certainty and source, pictures with a free licence, pictures of the town and field names. Every house task writes the short look; the look task follows only when there is something to find and the setting Also the look of the houses is on. |
| de | Aussehen des Hauses · kurzes Aussehen · Auch das Aussehen der Häuser · Aussehen des Hauses (Aufgabe) | Wie das Haus aussah: eine Beschreibung mit Sicherheit und Quelle, Bilder mit freier Lizenz, Bilder des Ortes und Flurnamen. Das kurze Aussehen schreibt jede Aufgabe eines Hauses; die Aufgabe des Aussehens folgt nur, wenn es etwas nachzuschlagen gibt und die Einstellung Auch das Aussehen der Häuser eingeschaltet ist. |
| pl | wygląd domu · krótki wygląd · Także wygląd domów · Wygląd domu (zadanie) | Jak dom wyglądał: opis z pewnością i źródłem, obrazy z wolną licencją, obrazy miejscowości i nazwy terenowe. Krótki wygląd zapisuje każde zadanie domu; zadanie wyglądu następuje tylko wtedy, gdy jest co znaleźć, a ustawienie Także wygląd domów jest włączone. |

- **Čísla:** [S10.7](cs/S10-houses.md#S10.7), S10.5.1

<a id="portrait"></a>
### Portrét · výřez portrétu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Portrét · Výřez portrétu | Fotka osoby na kartě a stránce osoby: čtverec 256 px vyříznutý v editoru z celé fotky. Celá fotka zůstane u osoby jako příloha se štítkem **Portrét**, takže výřez jde později změnit; portrét bez ní jde měnit jen uvnitř svého čtverce. |
| en | Portrait · Portrait crop | A person's photo on the card and the person page: a 256 px square cut in the editor from the whole photo. The whole photo stays with the person as an attachment tagged **Portrait**, so the crop can be changed later; a portrait without it can only change within its square. |
| de | Porträt · Porträtausschnitt | Das Foto einer Person auf der Karte und der Personenseite: ein Quadrat von 256 px, im Editor aus dem ganzen Foto ausgeschnitten. Das ganze Foto bleibt als Anhang mit der Markierung **Porträt** bei der Person, sodass sich der Ausschnitt später ändern lässt; ein Porträt ohne es lässt sich nur innerhalb seines Quadrats ändern. |
| pl | Portret · Kadrowanie portretu | Zdjęcie osoby na karcie i stronie osoby: kwadrat 256 px wykadrowany w edytorze z całego zdjęcia. Całe zdjęcie zostaje przy osobie jako załącznik z etykietą **Portret**, więc kadr można później zmienić; portret bez niego można zmieniać tylko w obrębie jego kwadratu. |

- **Čísla:** [A12](cs/A12-portrait-and-couple-photo.md), A12.1, A12.1.1, A12.2, A12.3, A12.8, A12.7, S5.18, S2.2.4

<a id="link-handoff"></a>
### Potvrzení odkazu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Potvrzení odkazu (číslo předání, `handoff`) | Výzkum aplikaci řekne, že odkaz převzal (terminál naběhl nebo akce bez terminálu je hotová). Aplikace pak přestane čekat; bez potvrzení do limitu ukáže **Terminál se neotevřel?** se **Zkusit znovu**. |
| en | Link confirmation (handoff number) | The research tells the app that it has taken a link (the terminal came up or an action without a terminal is done). The app then stops waiting; without confirmation within the limit it shows **Did the terminal not open?** with **Try again**. |
| de | Bestätigung des Links (Übergabenummer) | Die Forschung sagt der App, dass sie einen Link übernommen hat (das Terminal ist hochgefahren oder eine Aktion ohne Terminal ist erledigt). Die App hört dann auf zu warten; ohne Bestätigung innerhalb des Limits zeigt sie **Terminal nicht geöffnet?** mit **Erneut versuchen**. |
| pl | Potwierdzenie linku (numer przekazania) | Badanie mówi aplikacji, że przejęło link (terminal się uruchomił lub działanie bez terminala jest wykonane). Aplikacja przestaje wtedy czekać; bez potwierdzenia w limicie pokazuje **Terminal się nie otworzył?** ze **Spróbować ponownie**. |

- **Čísla:** [S4.5.4](cs/S4-research-from-the-app.md#S4.5.4), S4.5, S4.2.3

<a id="start-without-question"></a>
### Spouštění agenta z aplikace Strom

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Spouštění agenta z aplikace Strom: s potvrzením · bez potvrzení (`run.confirm` ask · no) · Spouštět agenta bez potvrzení (aplikace) | Nastavení tohoto počítače, pro všechny jeho výzkumy. **S potvrzením** (výchozí) se terminál před prací agenta, o kterou požádala aplikace, zeptá **Pokračovat?**; **bez potvrzení** ji spustí hned a řekne to jednou řádkou. Dotaz s cenou v penězích, souhlasy, mazání, odeslání žádosti a podmínka samostatné práce se ptají dál. Zapíná jen člověk: v terminálu, nebo po potvrzení v aplikaci na počítači s výzkumem. |
| en | Starting the agent from the Strom app: asked first · without the question (`run.confirm` ask · no) · Start the agent without confirming (app) | A setting of this computer, for all its researches. **Asked first** (the default): before agent's work that the app asked for, the terminal asks **Go on?**; **without the question** it starts the work at once and says so in one line. A question with a price in money, consents, deletions, a request sent and the condition of working alone still ask. Only a person turns it on: in the terminal, or after a confirmation in the app on the computer with the research. |
| de | Agent aus der Strom-App starten: mit Rückfrage · ohne Rückfrage (`run.confirm` ask · no) · Agenten ohne Bestätigung starten (app) | Eine Einstellung dieses Computers, für alle seine Forschungen. **Mit Rückfrage** (Standard) fragt das Terminal vor Arbeit des Agenten, um die die App gebeten hat, **Fortfahren?**; **ohne Rückfrage** startet es sie sofort und sagt es in einer Zeile. Eine Frage mit einem Preis in Geld, Zustimmungen, Löschen, das Absenden einer Anfrage und die Bedingung der Alleinarbeit fragen weiter. Einschalten kann es nur der Mensch: im Terminal oder nach einer Bestätigung in der App auf dem Computer mit der Forschung. |
| pl | Uruchamianie agenta z aplikacji Strom: z potwierdzeniem · bez potwierdzenia (`run.confirm` ask · no) · Start agenta bez potwierdzenia (aplikacja) | Ustawienie tego komputera, dla wszystkich jego badań. **Z potwierdzeniem** (domyślnie) terminal przed pracą agenta, o którą poprosiła aplikacja, pyta **Kontynuować?**; **bez potwierdzenia** uruchamia ją od razu i mówi o tym jedną linią. Pytanie z ceną w pieniądzach, zgody, usuwanie, wysłanie prośby i warunek samodzielnej pracy pytają dalej. Włącza je tylko człowiek: w terminalu albo po potwierdzeniu w aplikacji na komputerze z badaniem. |

- **Čísla:** [S4.5.5](cs/S4-research-from-the-app.md#S4.5.5), S4.4.15, S4.5, R7.1.2, R5.6

<a id="marriage-order"></a>
### Pořadí sňatků

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Pořadí sňatků · Pořadí: seřazeno ručně · Podle dat | Pořadí sňatků osoby na kartách („1. ∞“), ve stromu, v Tabulce, ve výstupech i v GEDCOM. Bez ručního pořadí platí pořadí podle dat. Ruční pořadí patří osobě; zástupná rodina „?“ jde vždy na konec. **Podle dat** vrátí pořadí podle dat. |
| en | Order of marriages · Order: arranged by hand · By dates | A person's order of marriages on the cards (“1. ∞”), in the tree, in the Table, in outputs and in GEDCOM. Without an order arranged by hand the order by the dates holds. The order by hand belongs to the person; a stand-in family “?” always goes last. **By dates** returns the order by the dates. |
| de | Reihenfolge der Ehen · Reihenfolge: von Hand geordnet · Nach Daten | Die Reihenfolge der Ehen einer Person auf den Karten („1. ∞“), im Stammbaum, in der Tabelle, in Ausgaben und im GEDCOM. Ohne Reihenfolge von Hand gilt die Reihenfolge nach den Daten. Die Reihenfolge von Hand gehört der Person; eine Platzhalterfamilie „?“ kommt immer ans Ende. **Nach Daten** stellt die Reihenfolge nach den Daten wieder her. |
| pl | Kolejność małżeństw · Kolejność: ułożona ręcznie · Według dat | Kolejność małżeństw osoby na kartach („1. ∞”), w drzewie, w Tabeli, w wynikach i w GEDCOM. Bez ręcznej kolejności obowiązuje kolejność według dat. Ręczna kolejność należy do osoby; rodzina zastępcza „?” zawsze idzie na koniec. **Według dat** przywraca kolejność według dat. |

- **Čísla:** [A6.1.7](cs/A6-views.md#A6.1.7), A6.4, A6.7.1, A2.7, A4.6.1, S2.3.3

<a id="send-mode"></a>
### Posílat úpravy

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Posílat úpravy: Ručně / Automaticky / Jen načítat z výzkumu (nic neposílat) | Způsob, jakým jdou úpravy jednoho stromu do výzkumu: tlačítkem Poslat, samy po chvíli klidu, nebo vůbec. |
| en | Sending changes: Manually / Automatically / Only load from the research (send nothing) | The way edits of one tree go to the research: by the button Send, by themselves after a moment of quiet, or not at all. |
| de | Änderungen senden: Manuell / Automatisch / Nur aus der Forschung laden (nichts senden) | Die Art, wie Änderungen eines Stammbaums in die Forschung gehen: mit der Schaltfläche Senden, von selbst nach einer Weile Ruhe oder gar nicht. |
| pl | Wysyłanie zmian: Ręcznie / Automatycznie / Tylko wczytywanie z badania (bez wysyłania) | Sposób, w jaki zmiany jednego drzewa trafiają do badania: przyciskiem Wyślij, same po chwili spokoju albo wcale. |

- **Čísla:** [S2.2](cs/S2-edits-from-the-app.md#S2.2)

<a id="surname-in-use"></a>
### Používané příjmení

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Používané příjmení | Volba u osoby s příjmením po sňatku, zda se ukazuje rodné, nebo příjmení po sňatku. |
| en | Surname in use | An option for a person with a married surname: whether the birth surname or the married surname is shown. |
| de | Geführter Nachname | Eine Option bei einer Person mit Ehenamen, ob der Geburtsname oder der Ehename gezeigt wird. |
| pl | Używane nazwisko | Opcja przy osobie z nazwiskiem po ślubie: czy pokazuje się nazwisko rodowe, czy nazwisko po ślubie. |

- **Čísla:** [A4.6](cs/A4-surnames-and-families.md#A4.6)

<a id="originally-from-the-family-tree"></a>
### Původně z rodokmenu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Původně z rodokmenu | Hodnota údaje z rodokmenu jiného programu, který výzkum nebo člověk změnil; u údaje s tlačítkem Vrátit, které smí použít jen člověk. |
| en | Originally from the family tree | The value of a fact from another program's family tree that the research or a person changed; shown with the fact and a Revert button only a person may use. |
| de | Ursprünglich aus dem Stammbaum | Der Wert einer Angabe aus dem Stammbaum eines anderen Programms, den die Forschung oder ein Mensch geändert hat; bei der Angabe mit der Schaltfläche Zurücksetzen, die nur ein Mensch verwenden darf. |
| pl | Pierwotnie z drzewa | Wartość danej z drzewa innego programu, którą zmieniło badanie lub człowiek; przy danej z przyciskiem Przywróć, którego może użyć tylko człowiek. |

- **Čísla:** [S6.3.1](cs/S6-tree-from-another-program.md#S6.3.1), S6.3, R11.3

<a id="source-entry"></a>
### Pramen (zápis)

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Prameny (app); Citovat pramen; Dokládá | Jeden konkrétní zápis (křest, sňatek, úmrtí) v seznamu pramenů stromu. Údaje a osoby na něj odkazují citací. |
| en | Sources (app); Cite a source; Supports | One particular entry (baptism, marriage, death) in the tree's list of sources. Facts and people refer to it by a citation. |
| de | Quellen (app); Quelle zitieren; Belegt | Ein bestimmter Eintrag (Taufe, Heirat, Tod) in der Liste der Quellen des Stammbaums. Angaben und Personen verweisen mit einer Zitation darauf. |
| pl | Źródła (app); Cytuj źródło; Dokumentuje | Jeden konkretny zapis (chrzest, ślub, zgon) na liście źródeł drzewa. Dane i osoby odwołują się do niego cytowaniem. |

- **Čísla:** [A3.1](cs/A3-evidence-in-the-app.md#A3.1), A3.1.2, A3.2, A3.2.1, A3.6

<a id="problems-and-leads"></a>
### K ověření a stopy

| Jazyk | Termín | Definice |
|---|---|---|
| cs | K ověření · Stopy | Oddíl K ověření (před aplikací 3.27.0 Problémy) má chyby a nálezy k ověření. Stopy nejsou chyby: kmotr, který se opakuje, různé zápisy místa, možná duplicita, velký věkový rozdíl partnerů. |
| en | To check · Leads | The section To check (Problems before app 3.27.0) holds the check's errors and findings to check. Leads are not errors: a godparent who keeps turning up, different spellings of a place, a possible duplicate, a large age gap between partners. |
| de | Zu prüfen · Hinweise | Der Abschnitt Zu prüfen (vor App 3.27.0 Probleme) enthält die Fehler und Befunde „zu prüfen“ der Prüfung. Hinweise sind keine Fehler: ein Pate, der immer wieder auftaucht, verschiedene Schreibweisen eines Ortes, eine mögliche doppelte Person, ein großer Altersunterschied der Partner. |
| pl | Do sprawdzenia · Wskazówki | Sekcja Do sprawdzenia (przed aplikacją 3.27.0 Problemy) zawiera błędy i wyniki kontroli do sprawdzenia. Wskazówki nie są błędami: powtarzający się chrzestny, różne zapisy miejsca, możliwy duplikat, duża różnica wieku partnerów. |

- **Čísla:** [A5.1](cs/A5-tree-check.md#A5.1), A5.5, A5.6, A5.8, A6.7.5

<a id="searched"></a>
### Prohledáno

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Prohledáno | Oddíl Co ví výzkum: tabulka hledání výzkumu k osobě (Záznam, Roky, Výsledek nalezeno / nic). |
| en | Searched | A section of What the research knows: the table of the research's searches for the person (Record, Years, Result found / nothing). |
| de | Durchsucht | Ein Abschnitt von Was die Forschung weiß: die Tabelle der Suchen der Forschung zur Person (Eintrag, Jahre, Ergebnis gefunden / nichts). |
| pl | Przeszukano | Dział Co wie badanie: tabela poszukiwań badania przy osobie (Zapis, Lata, Wynik znaleziono / nic). |

- **Čísla:** [S3.6](cs/S3-what-the-research-knows.md#S3.6)

<a id="phone-connection"></a>
### Propojení s telefonem

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Propojení s telefonem | Služba výzkumu na počítači, přes kterou spárované telefony v téže místní síti vidí výzkum a posílají do něj fotky. Je jedna pro celý počítač; zapíná ji jen člověk. |
| en | Phone connection | A service of the research on the computer through which paired phones on the same local network see the research and send photos into it. One for the whole computer; only a person turns it on. |
| de | Verbindung mit dem Telefon (terminal) · Telefonverbindung (app) | Ein Dienst der Forschung auf dem Computer, über den gekoppelte Telefone im selben lokalen Netz die Forschung sehen und Fotos hineinsenden. Es gibt ihn einmal für den ganzen Computer; einschalten darf ihn nur ein Mensch. |
| pl | Połączenie z telefonem | Usługa badania na komputerze, przez którą sparowane telefony w tej samej sieci lokalnej widzą badanie i wysyłają do niego zdjęcia. Jest jedna dla całego komputera; włącza ją tylko człowiek. |

- **Čísla:** [S5.1](cs/S5-phone.md#S5.1), S5.5, S5.6, S5.9

<a id="before-merge"></a>
### Před sloučením (záloha)

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Před sloučením | Záloha stromu, kterou aplikace udělá před každým zápisem sloučení, i s vypnutými automatickými zálohami. Zůstane, dokud jde sloučení odvolat; rotace záloh ji nesmaže. Bez ní se nic nezapíše. |
| en | Before merge | The backup of the tree the app makes before every write of a merge, even with automatic backups switched off. It stays while the merge can be undone; the rotation of backups does not delete it. Without it nothing is written. |
| de | Vor dem Zusammenführen | Die Sicherung des Stammbaums, die die App vor jedem Schreiben einer Zusammenführung anlegt, auch bei ausgeschalteten automatischen Sicherungen. Sie bleibt, solange sich die Zusammenführung zurücknehmen lässt; die Rotation der Sicherungen löscht sie nicht. Ohne sie wird nichts geschrieben. |
| pl | Przed scaleniem | Kopia drzewa, którą aplikacja robi przed każdym zapisem scalenia, także przy wyłączonych automatycznych kopiach. Zostaje, dopóki scalenie można cofnąć; rotacja kopii jej nie usuwa. Bez niej nic się nie zapisze. |

- **Čísla:** [A8.10](cs/A8-merging-trees.md#A8.10), A8.12, S6.5

<a id="before-undoing-a-merge"></a>
### Před odvoláním sloučení (záloha)

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Před odvoláním sloučení | Záloha stromu, kterou aplikace udělá před každým odvoláním sloučení, i s vypnutými automatickými zálohami. Rotace záloh ji nesmaže, dokud jde sloučení vrátit. |
| en | Before undoing a merge | The backup of the tree the app makes before every undo of a merge, even with automatic backups switched off. The rotation of backups does not delete it while the merge can be restored. |
| de | Vor dem Rückgängigmachen der Zusammenführung | Die Sicherung des Stammbaums, die die App vor jedem Rückgängigmachen einer Zusammenführung anlegt, auch bei ausgeschalteten automatischen Sicherungen. Die Rotation der Sicherungen löscht sie nicht, solange sich die Zusammenführung wiederherstellen lässt. |
| pl | Przed cofnięciem scalenia | Kopia drzewa, którą aplikacja robi przed każdym cofnięciem scalenia, także przy wyłączonych automatycznych kopiach. Rotacja kopii jej nie usuwa, dopóki scalenie można przywrócić. |

- **Čísla:** [A8.12](cs/A8-merging-trees.md#A8.12), S6.5

<a id="hand-over-to-research"></a>
### Předat výzkumu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Předat výzkumu | Tlačítko stránky telefonu, které uzavře dávku fotek; výzkum z ní udělá úkoly k roztřídění. Bez předání se dávka předá sama hodinu po poslední fotce. |
| en | Hand over to research | A button of the phone page that closes a batch of photos; the research makes tasks to sort it out. Without a hand-over the batch is handed over by itself an hour after the last photo. |
| de | An die Forschung übergeben | Eine Schaltfläche der Seite des Telefons, die einen Stapel Fotos abschließt; die Forschung macht daraus Aufgaben zum Sortieren. Ohne Übergabe wird der Stapel eine Stunde nach dem letzten Foto von selbst übergeben. |
| pl | Przekaż do badania | Przycisk strony telefonu, który zamyka partię zdjęć; badanie robi z niej zadania do posortowania. Bez przekazania partia przekazuje się sama godzinę po ostatnim zdjęciu. |

- **Čísla:** [S5.4](cs/S5-phone.md#S5.4)

<a id="research-overview"></a>
### Přehled výzkumu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Přehled výzkumu (`live.overviewTitle`) | Velký pohled aplikace na výzkum otevřeného stromu, sledovaný i bez sledování: co se teď děje, co čeká, linie, průběh, fronta a co výzkum ví. Jen čte. |
| en | Research overview (`live.overviewTitle`) | The app's large view of the open tree's research, followed or not: what is happening now, what waits, directions, progress, the queue and what the research knows. It only reads. |
| de | Forschungsübersicht (`live.overviewTitle`) | Die große Ansicht der App auf die Forschung des offenen Stammbaums, verfolgt oder nicht: was gerade geschieht, was wartet, Linien, Verlauf, Warteschlange und was die Forschung weiß. Sie liest nur. |
| pl | Przegląd badania (`live.overviewTitle`) | Duży widok aplikacji na badanie otwartego drzewa, śledzone lub nie: co się teraz dzieje, co czeka, linie, przebieg, kolejka i co wie badanie. Tylko czyta. |

- **Čísla:** [S4.1](cs/S4-research-from-the-app.md#S4.1), S4.1.2, S4.1.5, S4.2, S4.3, S4.5.2

<a id="load-images-on-import"></a>
### Při importu načítat obrázky

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Při importu načítat obrázky | Nastavení, zda import a otevřený výzkum načtou fotky, přílohy a výřezy pramenů. Text pramenů se zachová vždy. |
| en | Load images when importing | A setting whether an import and an opened research load photos, attachments and source excerpts. The text of sources is always kept. |
| de | Bilder beim Import laden | Eine Einstellung, ob ein Import und eine geöffnete Forschung Fotos, Anhänge und Ausschnitte von Quellen laden. Der Text der Quellen bleibt immer erhalten. |
| pl | Wczytywanie obrazów przy imporcie | Ustawienie, czy import i otwarte badanie wczytują zdjęcia, załączniki i wycinki źródeł. Tekst źródeł zachowuje się zawsze. |

- **Čísla:** [A2.1.1](cs/A2-loading-a-family-tree.md#A2.1.1)

<a id="came-from-family-tree"></a>
### Přišlo to z rodokmenu?

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Přišlo to z rodokmenu (import, sloučení)? · rodokmen? (terminál) · Ano, z rodokmenu · Ne, zapsáno ručně | Otázka v Čeká na vyřízení k odeslání z aplikace, které přidalo do výzkumu hodně lidí zapsaných jako úpravy člověka. Ano převede jejich nezměněné a nepotvrzené údaje z ✓ na ○○ Z rodokmenu; hodnoty zůstanou. |
| en | Did this come from a family tree (import, merge)? · family tree? (terminal) · Yes, from a family tree · No, written by hand | A question in Awaiting action about a send from the app that added many people to the research written as a person's edits. Yes turns their unchanged, unconfirmed values from ✓ to ○○ From family tree; the values stay. |
| de | Stammt das aus einem Stammbaum (Import, Zusammenführung)? · Stammbaum? (terminal) · Ja, aus einem Stammbaum · Nein, von Hand eingetragen | Eine Frage in Wartet auf Bearbeitung zu einer Sendung aus der App, die der Forschung viele Personen als Änderungen eines Menschen hinzugefügt hat. Ja macht ihre unveränderten, unbestätigten Angaben von ✓ zu ○○ Aus dem Stammbaum; die Werte bleiben. |
| pl | Czy to pochodzi z drzewa genealogicznego (import, scalenie)? · drzewo? (terminal) · Tak, z drzewa genealogicznego · Nie, wpisane ręcznie | Pytanie w Czeka na załatwienie o wysyłkę z aplikacji, która dodała do badania wiele osób zapisanych jako zmiany człowieka. Tak zmienia ich niezmienione, niepotwierdzone dane z ✓ na ○○ Z drzewa; wartości zostają. |

- **Čísla:** [S6.10.1](cs/S6-tree-from-another-program.md#S6.10.1), S6.10, S6.10.2, R6.3.5

<a id="married-surname"></a>
### Příjmení po sňatku

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Příjmení po sňatku | Příjmení získané sňatkem, vedené zvlášť od rodného příjmení. Rod a tvary jména určuje rodné příjmení. |
| en | Married surname | A surname gained by marriage, kept apart from the birth surname. The family line and the forms of the name are set by the birth surname. |
| de | Ehename | Ein durch Heirat erworbener Nachname, getrennt vom Geburtsnamen geführt. Stammlinie und Namensformen bestimmt der Geburtsname. |
| pl | Nazwisko po ślubie | Nazwisko uzyskane przez ślub, prowadzone osobno od nazwiska rodowego. Ród i formy nazwiska wyznacza nazwisko rodowe. |

- **Čísla:** [A4.6](cs/A4-surnames-and-families.md#A4.6), A4.8

<a id="attachment"></a>
### Příloha

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Přílohy (app) | Soubor u osoby ve stromu (JPG, PNG zmenšené; PDF do 2 MB). Sama nic nedokládá. U stromu s výzkumem jde originál v plné kvalitě do výzkumu. Od aplikace 3.30.0 je příloha materiál stromu. |
| en | Attachments (app) | A file at a person in the tree (JPG, PNG reduced; PDF up to 2 MB). By itself it proves nothing. For a tree with a research the original goes to the research in full quality. From app 3.30.0 an attachment is a material of the tree. |
| de | Anhänge (app) | Eine Datei bei einer Person im Stammbaum (JPG, PNG verkleinert; PDF bis 2 MB). Für sich belegt sie nichts. Bei einem Stammbaum mit Forschung geht das Original in voller Qualität in die Forschung. Ab App 3.30.0 ist ein Anhang ein Material des Stammbaums. |
| pl | Załączniki (app) | Plik przy osobie w drzewie (JPG, PNG pomniejszone; PDF do 2 MB). Sam niczego nie dokumentuje. W drzewie z badaniem oryginał w pełnej jakości trafia do badania. Od aplikacji 3.30.0 załącznik to materiał drzewa. |

- **Čísla:** [A3.4](cs/A3-evidence-in-the-app.md#A3.4), A3.4.1, A3.5, A3.5.6, A12.2

<a id="linked-in-the-view-only"></a>
### Připojeno jen v zobrazení

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Připojeno jen v zobrazení · Ukázat | Verze hypotézy nakreslená do stromu přepínačem Ukázat. Data rodokmenu nemění a patří jen tomuto zařízení. |
| en | Linked in the view only · Show | A version of a hypothesis drawn into the tree by the switch Show. It does not change the family tree's data and belongs only to this device. |
| de | Nur in der Ansicht verbunden · Zeigen | Eine Version einer Hypothese, mit dem Schalter Zeigen in den Stammbaum gezeichnet. Sie ändert die Daten des Stammbaums nicht und gehört nur diesem Gerät. |
| pl | Połączone tylko w widoku · Pokaż | Wersja hipotezy narysowana w drzewie przełącznikiem Pokaż. Nie zmienia danych drzewa genealogicznego i należy tylko do tego urządzenia. |

- **Čísla:** [S3.5.1](cs/S3-what-the-research-knows.md#S3.5.1)

<a id="connect-phone"></a>
### Připojit telefon

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Připojit telefon… | Položka menu **Výzkum → Další** a dialog aplikace, kde se propojení zapíná a vypíná, ukazuje QR kód a seznam spárovaných telefonů. |
| en | Connect phone… | An item of the menu **Research → Other actions** and a dialog of the app where the connection is turned on and off, with the QR code and the list of paired phones. |
| de | Telefon verbinden… | Ein Eintrag des Menüs **Forschung → Weitere Aktionen** und ein Dialog der App, in dem die Verbindung ein- und ausgeschaltet wird, mit dem QR-Code und der Liste gekoppelter Telefone. |
| pl | Połącz telefon… | Pozycja menu **Badanie → Więcej** i dialog aplikacji, w którym włącza się i wyłącza połączenie, z kodem QR i listą sparowanych telefonów. |

- **Čísla:** [S5.1](cs/S5-phone.md#S5.1), S5.2, S5.5, S5.6, S5.7

<a id="connect-device"></a>
### Připojit zařízení

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Připojit zařízení… · Zařízení (zapnuté propojení) | Položka menu **Výzkum → Další** a dialog aplikace na počítači s výzkumem, kde se propojení zapíná a vypíná, ukazuje QR kód pro telefon, tablet nebo další počítač a seznam spárovaných zařízení. |
| en | Connect a device… · Devices (connection on) | An item of the menu **Research → Other actions** and a dialog of the app on the computer with the research where the connection is turned on and off, with the QR code for a phone, a tablet or another computer and the list of paired devices. |
| de | Gerät verbinden… · Geräte (Verbindung an) | Ein Eintrag des Menüs **Forschung → Weitere Aktionen** und ein Dialog der App auf dem Computer mit der Forschung, in dem die Verbindung ein- und ausgeschaltet wird, mit dem QR-Code für ein Telefon, ein Tablet oder einen weiteren Computer und der Liste gekoppelter Geräte. |
| pl | Połącz urządzenie… · Urządzenia (połączenie włączone) | Pozycja menu **Badanie → Więcej** i dialog aplikacji na komputerze z badaniem, w którym włącza się i wyłącza połączenie, z kodem QR dla telefonu, tabletu lub kolejnego komputera i listą sparowanych urządzeń. |

- **Čísla:** [S5.10](cs/S5-phone.md#S5.10), S5.9

<a id="device"></a>
### Zařízení

| Jazyk | Termín | Definice |
|---|---|---|
| cs | zařízení · `devices.mode` (terminál) | Telefon, tablet nebo další počítač ve stejné domácí síti, který otevře výzkum počítače v aplikaci Strom, kterou mu ten počítač pošle. Páruje se QR kódem a má vlastní klíč; souhlasy a nastavení výzkumu zůstávají na počítači. |
| en | device · `devices.mode` (terminal) | A phone, a tablet or another computer on the same home network that opens the computer's research in the Strom app, which that computer sends to it. It is paired by a QR code and has its own key; consents and the research's settings stay on the computer. |
| de | Gerät · `devices.mode` (Terminal) | Ein Telefon, ein Tablet oder ein weiterer Computer im selben Heimnetz; das Gerät öffnet die Forschung des Computers in der Strom-App, die ihm dieser Computer schickt. Es wird per QR-Code gekoppelt und hat einen eigenen Schlüssel; Zustimmungen und Einstellungen der Forschung bleiben auf dem Computer. |
| pl | urządzenie · `devices.mode` (terminal) | Telefon, tablet lub kolejny komputer w tej samej sieci domowej, który otwiera badanie komputera w aplikacji Strom, przesłanej mu przez ten komputer. Paruje się kodem QR i ma własny klucz; zgody i ustawienia badania zostają na komputerze. |

- **Čísla:** [S5.8](cs/S5-phone.md#S5.8), S5.9, S5.11, S5.12, S5.13, S5.14, S5.15, S5.16, S5.17, S5.18

<a id="view-mode"></a>
### Prohlížení · Režim prohlížení

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Prohlížení · Režim prohlížení pro tento strom | Režim stromu jen ke čtení: bez úprav, kontrol a akcí výzkumu, s čtecím detailem osoby místo nabídky osoby. Data se nemění; ve vlastní aplikaci si ho pamatuje strom, aplikace v dárku a soubor HTML s přepínačem se v něm otevřou. Zpět vede **Upravovat**. |
| en | View mode · View mode for this tree | A read-only mode of a tree: no editing, checks or research actions, with a reading detail of a person instead of the person menu. The data do not change; in one's own app the tree remembers it, the app in a gift and an HTML file with the switch open in it. **Edit** leads back. |
| de | Ansichtsmodus · Ansichtsmodus für diesen Stammbaum | Ein Modus des Stammbaums nur zum Lesen: ohne Bearbeiten, Prüfungen und Forschungsaktionen, mit einem Lesedetail der Person statt des Personenmenüs. Die Daten ändern sich nicht; in der eigenen App merkt ihn sich der Stammbaum, die App im Geschenk und eine HTML-Datei mit dem Schalter öffnen sich darin. **Bearbeiten** führt zurück. |
| pl | Tryb przeglądania · Tryb przeglądania dla tego drzewa | Tryb drzewa tylko do odczytu: bez edycji, kontroli i działań badawczych, ze szczegółem osoby do czytania zamiast menu osoby. Dane się nie zmieniają; we własnej aplikacji pamięta go drzewo, aplikacja w prezencie i plik HTML z przełącznikiem otwierają się w nim. Z powrotem prowadzi **Edytuj**. |

- **Čísla:** [A9.9](cs/A9-using-the-app.md#A9.9), A9.9.1, A9.9.2, A9.9.3, A9.9.4, A9.9.5, A7.7, A7.9

<a id="slideshow"></a>
### Průlet stromem

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Průlet stromem (TV) · Průlet po domech (TV) · Promítání fotek (TV) · Promítat | Promítání osob, domů nebo fotek na celou obrazovku, jedna zastávka po druhé, samo nebo na klik. Strom ani seznamy nemění. |
| en | Tree slideshow (TV) · House slideshow (TV) · Photo slideshow (TV) · Slideshow | People, houses or photos shown on the full screen, one stop after another, by itself or on click. It changes neither the tree nor the lists. |
| de | Diashow durch den Stammbaum (TV) · Diashow der Häuser (TV) · Foto-Diashow (TV) · Diashow | Personen, Häuser oder Fotos im Vollbild, eine Station nach der anderen, von selbst oder per Klick. Stammbaum und Listen ändert sie nicht. |
| pl | Przelot przez drzewo (TV) · Przelot po domach (TV) · Pokaz zdjęć (TV) · Pokaz slajdów | Osoby, domy lub zdjęcia na pełnym ekranie, jeden przystanek po drugim, samoczynnie albo na kliknięcie. Nie zmienia drzewa ani list. |

- **Čísla:** [A6.9](cs/A6-views.md#A6.9), A11.13, A3.5.7, A9.9.1

<a id="family-line"></a>
### Rod

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Rod | Linie po meči od nejstaršího známého nositele jména, určená zakladatelem, ne příjmením. Aplikace ji počítá z dat stromu. |
| en | Family line | The male line from the oldest known bearer of the name, set by its founder, not by the surname. The app computes it from the tree's data. |
| de | Stammlinie | Die männliche Linie vom ältesten bekannten Träger des Namens, bestimmt durch den Stammvater, nicht durch den Nachnamen. Die App berechnet sie aus den Daten des Stammbaums. |
| pl | Ród | Linia męska od najstarszego znanego nosiciela nazwiska, wyznaczona przez założyciela, nie przez nazwisko. Aplikacja liczy ją z danych drzewa. |

- **Čísla:** [A4.1](cs/A4-surnames-and-families.md#A4.1), A4.1.1, A4.2, A4.4, A6.4.1, A6.4.2

<a id="give-a-family-tree"></a>
### Darovat rodokmen · Rodokmen osoby

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Darovat rodokmen… · Rodokmen osoby · obdarovaný | Kus stromu z pohledu jedné osoby (obdarovaného) nebo páru: jeho předci s partnery, sourozenci předků s rodinami do zvolené hloubky, vlastní domácnost a potomci; bez předků partnerů. Darovat rodokmen z něj udělá balíček ZIP s průvodním listem, aplikací, stránkami, knihou, vějířem a GEDCOM; Rodokmen osoby je tentýž výřez jako rozsah exportu a výběr knihy a stránek. Data stromu se nemění. |
| en | Give a family tree… · Person’s family tree · recipient | A piece of the tree from one person’s (the recipient’s) or a couple’s point of view: their ancestors with partners, the ancestors’ siblings with their families up to the chosen depth, their own household and descendants; without the partners’ ancestors. Give a family tree makes a ZIP package of it with a cover letter, the app, pages, a book, a fan and GEDCOM; Person’s family tree is the same cut as an export scope and a choice for the book and the pages. The tree’s data do not change. |
| de | Stammbaum verschenken… · Stammbaum einer Person · beschenkte Person | Ein Teil des Stammbaums aus der Sicht einer Person (der beschenkten) oder eines Paares: ihre Vorfahren mit Partnern, die Geschwister der Vorfahren mit ihren Familien bis zur gewählten Tiefe, der eigene Haushalt und die Nachkommen; ohne die Vorfahren der Partner. Stammbaum verschenken macht daraus ein ZIP-Paket mit Begleitbrief, App, Seiten, Buch, Fächer und GEDCOM; Stammbaum einer Person ist derselbe Ausschnitt als Exportumfang und als Auswahl für Buch und Seiten. Die Daten des Stammbaums ändern sich nicht. |
| pl | Podarować rodowód… · Rodowód osoby · obdarowany | Część drzewa z perspektywy jednej osoby (obdarowanego) lub pary: jej przodkowie z partnerami, rodzeństwo przodków z rodzinami do wybranej głębokości, własni domownicy i potomkowie; bez przodków partnerów. Podarować rodowód robi z niej paczkę ZIP z listem przewodnim, aplikacją, stronami, księgą, wachlarzem i GEDCOM; Rodowód osoby to ten sam wycinek jako zakres eksportu i wybór dla księgi i stron. Dane drzewa się nie zmieniają. |

- **Nepoužívat:** „export stromu osoby“ ani „nový strom“: dar strom nedělí ani nekopíruje (to je Rozdělit, [A14.4](cs/A14-trees-and-structure.md#A14.4)).
- **Čísla:** [A7.9](cs/A7-book-pages-and-export.md#A7.9), A7.9.1, A7.9.2, A7.9.3, A7.9.4, A7.9.5, A7.9.6, A7.9.7, A7.4.1, A7.3, S11.8, S11.8.1, R11.3.1

<a id="search-scope"></a>
### Rozsah hledání

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Rozsah hledání: Celý strom · Přímá linie · V pohledu | Kde hledání osob hledá: v celém stromu, jen v přímé linii osoby (předci a potomci), nebo jen mezi osobami, které ukazuje pohled. |
| en | Search scope: Whole tree · Direct line · In view | Where the search for people looks: in the whole tree, only in a person's direct line (ancestors and descendants), or only among the people the view shows. |
| de | Suchbereich: Ganzer Stammbaum · Direkte Linie · In der Ansicht | Wo die Personensuche sucht: im ganzen Stammbaum, nur in der direkten Linie einer Person (Vorfahren und Nachkommen) oder nur unter den Personen, die die Ansicht zeigt. |
| pl | Zakres wyszukiwania: Całe drzewo · Linia prosta · W widoku | Gdzie szuka wyszukiwanie osób: w całym drzewie, tylko w linii prostej osoby (przodkowie i potomkowie) albo tylko wśród osób, które pokazuje widok. |

- **Čísla:** [A4.8.2](cs/A4-surnames-and-families.md#A4.8.2)

<a id="sort-with-agent"></a>
### Roztřídit agentem

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Zpracovat agentem… · dřív Roztřídit agentem… (app) · `strom material sort` | Agent výzkumu navrhne k souborům titulek, datum, druh a vazby s důvodem. Nic se nezapíše, dokud člověk návrh nepřijme; titulky a vazby od člověka agent nemění. |
| en | Process with the agent… · earlier Sort with the agent… (app) · `strom material sort` | The research's agent proposes a title, date, kind and links for files, with a reason. Nothing is written until a person accepts the proposal; the agent does not change titles and links set by a person. |
| de | Mit dem Agenten verarbeiten… · früher Mit dem Agenten sortieren… (app) · `strom material sort` | Der Agent der Forschung schlägt zu Dateien Titel, Datum, Art und Verknüpfungen mit Begründung vor. Nichts wird geschrieben, bevor ein Mensch den Vorschlag annimmt; Titel und Verknüpfungen von Menschen ändert der Agent nicht. |
| pl | Przetwórz agentem… · dawniej Uporządkuj agentem… (app) · `strom material sort` | Agent badania proponuje dla plików tytuł, datę, rodzaj i połączenia z uzasadnieniem. Nic się nie zapisze, dopóki człowiek nie przyjmie propozycji; tytułów i połączeń nadanych przez człowieka agent nie zmienia. |

- **Čísla:** [A3.5.8](cs/A3-evidence-in-the-app.md#A3.5.8), A3.5.10–A3.5.13, R11.5.3, R11.5.5, S4.4.11, S4.4.13

<a id="census-records"></a>
### Sčítání lidu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Sčítání lidu | Pramen, který zapisuje jednu domácnost v jednom roce: kdo bydlel v domě, vztah k přednostovi, věk, často rodiště a povolání. Výzkum ho použije, jen když ho člověk zapne; vypnuté sčítání úkoly sčítání odloží. Domácnost je jedna společná událost. |
| en | Census records | A source that records one household in one year: who lived in the house, the relation to the head, age, often birthplace and occupation. The research uses it only once a person switches it on; switched off, census tasks are set aside. A household is one shared event. |
| de | Volkszählungen | Eine Quelle, die einen Haushalt in einem Jahr festhält: wer im Haus wohnte, das Verhältnis zum Haushaltsvorstand, Alter, oft Geburtsort und Beruf. Die Forschung nutzt sie nur, wenn ein Mensch sie einschaltet; ausgeschaltet werden Volkszählungsaufgaben zurückgestellt. Ein Haushalt ist ein gemeinsames Ereignis. |
| pl | Spisy ludności | Źródło zapisujące jedno gospodarstwo domowe w jednym roku: kto mieszkał w domu, pokrewieństwo z głową gospodarstwa, wiek, często miejsce urodzenia i zawód. Badanie używa go tylko wtedy, gdy człowiek je włączy; po wyłączeniu zadania spisu są odłożone. Gospodarstwo domowe to jedno wspólne wydarzenie. |

- **Čísla:** [R9.12](cs/R9-archives.md#R9.12), R9.12.1, R9.12.2, R9.12.3, R9.12.4, S4.2.4, S4.4.10, A10.7, S2.7.1

<a id="task-hold"></a>
### Úkol drží sezení · omezený archiv

| Jazyk | Termín | Definice |
|---|---|---|
| cs | drží (úkol, archiv) · `task.hold`, `archive.hold`, `archive.wait` · archiv omezuje automatický přístup | Úkol drží otevřené sezení, dokud jeho agent dává znamení života; bez něj déle než `task.hold` úkol převezme další zájemce. Archiv, který omezuje automatický přístup (lidské tempo, jen prohlížeč, hodinový strop), drží najednou jen jedno sezení ze všech výzkumů na počítači. |
| en | held (a task, an archive) · `task.hold`, `archive.hold`, `archive.wait` · the archive restricts automated access | A task is held by the open session while its agent gives a sign of life; with none for longer than `task.hold` the next one who wants it takes it over. An archive that restricts automated access (a person's pace, the browser alone, an hourly cap) is held by one session at a time of all the researches on the computer. |
| de | hält (eine Aufgabe, ein Archiv) · `task.hold`, `archive.hold`, `archive.wait` · das Archiv schränkt automatisierten Zugriff ein | Eine Aufgabe hält die offene Sitzung, solange ihr Agent ein Lebenszeichen gibt; ohne eines länger als `task.hold` übernimmt sie der nächste Interessent. Ein Archiv, das automatisierten Zugriff einschränkt (menschliches Tempo, nur Browser, Stundenlimit), hält jeweils nur eine Sitzung aller Forschungen auf dem Computer. |
| pl | trzyma (zadanie, archiwum) · `task.hold`, `archive.hold`, `archive.wait` · archiwum ogranicza zautomatyzowany dostęp | Zadanie trzyma otwarta sesja, dopóki jej agent daje znak życia; bez niego dłużej niż `task.hold` zadanie przejmuje następny chętny. Archiwum, które ogranicza zautomatyzowany dostęp (ludzkie tempo, tylko przeglądarka, limit godzinowy), trzyma naraz tylko jedna sesja ze wszystkich badań na komputerze. |

- **Čísla:** [R7.9](cs/R7-when-the-agent-works.md#R7.9), [R9.13](cs/R9-archives.md#R9.13), S4.1, S4.2

<a id="list-from-the-agent"></a>
### Seznam od agenta

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Zadání pro agenta (app) · seznam od agenta · `strom list task` (terminál) | Pevný seznam osob, který podle zadání slovy naplní agent výzkumu. Každou osobu přidá s důvodem a pramenem jako návrh ke kontrole; ručně odebrané osoby nevrací. Zadává ho jen člověk. |
| en | Brief for the agent (app) · list from the agent · `strom list task` (terminal) | A fixed list of people that the research agent fills from a brief in words. It adds each person with a reason and a source as a proposal to check; people removed by hand it does not bring back. Only a person gives the brief. |
| de | Auftrag für den Agenten (App) · Liste vom Agenten · `strom list task` (Terminal) | Eine feste Personenliste, die der Agent der Forschung nach einem Auftrag in Worten füllt. Jede Person fügt er mit Grund und Quelle als Vorschlag zum Prüfen hinzu; von Hand entfernte Personen bringt er nicht zurück. Den Auftrag gibt nur ein Mensch. |
| pl | Zlecenie dla agenta (aplikacja) · lista od agenta · `strom list task` (terminal) | Stała lista osób, którą agent badania wypełnia według zlecenia słowami. Każdą osobę dodaje z powodem i źródłem jako propozycję do sprawdzenia; osób usuniętych ręcznie nie przywraca. Zlecenie daje tylko człowiek. |

- **Čísla:** [A11.12](cs/A11-lists-of-people.md#A11.12), A11.12.1, A11.12.2, A11.12.3, A11.12.4

<a id="list-of-people"></a>
### Seznam osob

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Seznam osob · pevný · automatický · pracovní | Vybrané osoby stromu pod jedním jménem. Pevný drží své osoby a mění se ručně; automatický je uložené pravidlo (rod, předci, potomci, linie výzkumu, filtr Tabulky, přidáno za období), jeho osoby se počítají vždy znovu; pracovní je pevný s odškrtáváním hotových. Slouží jako rozsah Tabulky a v exportu. |
| en | List of people · fixed · automatic · checklist | Chosen people of the tree under one name. A fixed list holds its people and changes by hand; an automatic list is a saved rule (family line, ancestors, descendants, research line, Table filter, added in a period) whose people are worked out again each time; a checklist is a fixed list with ticking off done. It serves as the Table's scope and in export. |
| de | Personenliste · fest · automatisch · Arbeitsliste | Ausgewählte Personen des Stammbaums unter einem Namen. Eine feste Liste hält ihre Personen und ändert sich von Hand; eine automatische Liste ist eine gespeicherte Regel (Stamm, Vorfahren, Nachkommen, Forschungslinie, Tabellenfilter, im Zeitraum hinzugefügt), deren Personen jedes Mal neu berechnet werden; eine Arbeitsliste ist eine feste Liste mit Abhaken des Erledigten. Sie dient als Umfang der Tabelle und im Export. |
| pl | Lista osób · stała · automatyczna · robocza | Wybrane osoby drzewa pod jedną nazwą. Lista stała trzyma swoje osoby i zmienia się ręcznie; automatyczna to zapisana reguła (ród, przodkowie, potomkowie, linia badania, filtr tabeli, dodane w okresie), której osoby są za każdym razem wyliczane na nowo; robocza to lista stała z odhaczaniem gotowych. Służy jako zakres tabeli i w eksporcie. |

- **Čísla:** [A11](cs/A11-lists-of-people.md), A11.1, A11.2, A11.3, A11.4, A11.5, A11.6, A11.7, A11.8, A11.9, A11.10, A11.11, A11.12, A11.13, A6.7.19, S2.2.4, S5.18

<a id="list-with-highlights"></a>
### Seznam s upozorněním

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Upozorňovat · Upozornit… · Pro obdarované · Doporučujeme prohlédnout (app) | Seznam osob, jehož osoby mají na kartičce a v Tabulce značku se symbolem seznamu, s poznámkou seznamu a poznámkou k osobě. Seznam pro obdarované jde do Dárku a režim prohlížení ho ukazuje v panelu Doporučujeme prohlédnout s prohlídkou. |
| en | Highlight · Highlight… · For recipients · Recommended to look at (app) | A list of people whose people carry a mark with the list's symbol on their card and in the Table, with a note of the list and a note on the person. A list for recipients goes into the Gift, and view mode shows it in the Recommended to look at panel with a tour. |
| de | Hinweisen · Hinweisen… · Für Beschenkte · Zum Ansehen empfohlen (App) | Eine Personenliste, deren Personen auf der Karte und in der Tabelle ein Zeichen mit dem Symbol der Liste tragen, mit einer Notiz der Liste und einer Notiz zur Person. Eine Liste für Beschenkte geht ins Geschenk, und der Ansichtsmodus zeigt sie im Feld Zum Ansehen empfohlen mit einer Führung. |
| pl | Wyróżniaj · Wyróżnij… · Dla obdarowanych · Polecamy obejrzeć (aplikacja) | Lista osób, których osoby mają na karcie i w Tabeli znacznik z symbolem listy, z notatką listy i notatką do osoby. Lista dla obdarowanych trafia do Prezentu, a tryb przeglądania pokazuje ją w panelu Polecamy obejrzeć z oprowadzaniem. |

- **Čísla:** [A11.11](cs/A11-lists-of-people.md#A11.11), A11.11.1, A11.11.2, A11.11.3, A11.11.4, A11.11.5, A11.11.6, A7.9.3, A7.9.4, A9.9.3, A9.9.4

<a id="archive-scans-family-photos"></a>
### Skeny z archivů, rodinné fotky a originály

| Jazyk | Termín | Definice |
|---|---|---|
| cs | skeny z archivů · rodinné fotky a originály (výzkum) | Dvě skupiny souborů v `strom pack` a `strom trees remove`. Skeny jdou z archivu stáhnout znovu, rodinné fotky a originály ne. |
| en | archive scans · the family's photos and originals (research) | Two groups of files in `strom pack` and `strom trees remove`. Scans can be downloaded from the archive again, the family's photos and originals cannot. |
| de | Scans aus Archiven · Familienfotos und Originale (Forschung) | Zwei Gruppen von Dateien in `strom pack` und `strom trees remove`. Scans lassen sich aus dem Archiv wieder laden, Familienfotos und Originale nicht. |
| pl | skany z archiwów · rodzinne zdjęcia i oryginały (badanie) | Dwie grupy plików w `strom pack` i `strom trees remove`. Skany można pobrać z archiwum ponownie, rodzinnych zdjęć i oryginałów nie. |

- **Čísla:** [S8.6](cs/S8-where-the-data-are.md#S8.6)

<a id="make-copies-match"></a>
### Sjednotit kopie

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Sjednotit kopie · Oddělit rozdílnou kopii | Dialog pro společnou událost, jejíž kopie se liší ve společných údajích: u každého pole se vybere platná hodnota pro všechny kopie. Věk a vlastní údaje osob se nesjednocují. |
| en | Make copies match · Separate the differing copy | A dialog for a shared event whose copies differ in the common details: the valid value is picked for each field, for all copies. Age and each person's own details are not matched. |
| de | Kopien angleichen · Abweichende Kopie abtrennen | Ein Dialog für ein gemeinsames Ereignis, dessen Kopien sich in den gemeinsamen Angaben unterscheiden: Für jedes Feld wird der gültige Wert für alle Kopien gewählt. Alter und eigene Angaben der Personen werden nicht angeglichen. |
| pl | Ujednolić kopie · Odłącz różniącą się kopię | Okno dla wspólnego wydarzenia, którego kopie różnią się we wspólnych danych: dla każdego pola wybiera się obowiązującą wartość dla wszystkich kopii. Wiek i własne dane osób nie są ujednolicane. |

- **Čísla:** [A10.3](cs/A10-shared-events.md#A10.3), A5.1

<a id="follow-the-agent"></a>
### Sledovat agenta ve stromu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Sledovat agenta ve stromu (`live.followOn`) · Přestat sledovat (`live.followOff`) | Strom sám přechází na osobu, na které agent právě pracuje. Dotyk stromu to přeruší, po chvíli klidu se to vrátí. |
| en | Follow the agent in the tree (`live.followOn`) · Stop following here (`live.followOff`) | The tree moves by itself to the person the agent is working on right now. Touching the tree interrupts it; after a moment of quiet it comes back. |
| de | Agenten im Stammbaum folgen (`live.followOn`) · Hier nicht mehr folgen (`live.followOff`) | Der Stammbaum wechselt von selbst zu der Person, an der der Agent gerade arbeitet. Eine Berührung des Stammbaums unterbricht das, nach einer Weile Ruhe kehrt es zurück. |
| pl | Śledź agenta w drzewie (`live.followOn`) · Przestań śledzić (`live.followOff`) | Drzewo samo przechodzi do osoby, nad którą agent właśnie pracuje. Dotknięcie drzewa to przerywa, po chwili spokoju wraca. |

- **Čísla:** [S4.1.1](cs/S4-research-from-the-app.md#S4.1.1), S4.1.7

<a id="follow-live"></a>
### Sledovat živě

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Sledovat živě | Změny z výzkumu přicházejí do aplikace samy; sledovaný strom je mezitím jen pro čtení. Sleduje se vždy jen jeden strom. |
| en | Follow live | Changes from the research come into the app by themselves; the followed tree is read-only meanwhile. Only one tree is followed at a time. |
| de | Live verfolgen | Änderungen aus der Forschung kommen von selbst in die App; der verfolgte Stammbaum ist so lange nur zum Lesen. Verfolgt wird immer nur ein Stammbaum. |
| pl | Śledź na żywo | Zmiany z badania przychodzą do aplikacji same; śledzone drzewo jest w tym czasie tylko do odczytu. Śledzi się zawsze tylko jedno drzewo. |

- **Čísla:** [S1.2](cs/S1-connecting-app-and-research.md#S1.2), S1.4, S4.1, S4.5.1, S4.5.2

<a id="merge-wizard"></a>
### Sloučení stromů (průvodce)

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Sloučení stromů · Import rodokmenu · Přijaté změny | Průvodce v šesti krocích, kterým od aplikace 3.32.0 jde každé sloučení: soubor GEDCOM, jiný strom, pohled nebo přijaté změny do vybraného stromu, nebo do nového. Nic nezapíše bez zálohy **Před sloučením** a bez kontroly součtů; každá osoba importu skončí právě jednou. |
| en | Merge trees · Import a family tree · Received changes | The six-step guide every merge goes through from app 3.32.0: a GEDCOM file, another tree, a view or received changes into a chosen tree, or into a new one. It writes nothing without the backup **Before merge** and a check of the totals; each person of the import ends up exactly once. |
| de | Stammbäume zusammenführen · Stammbaum importieren · Empfangene Änderungen | Der Assistent in sechs Schritten, durch den ab App 3.32.0 jedes Zusammenführen geht: eine GEDCOM-Datei, ein anderer Stammbaum, eine Ansicht oder empfangene Änderungen in einen gewählten Stammbaum oder in einen neuen. Er schreibt nichts ohne die Sicherung **Vor dem Zusammenführen** und ohne Prüfung der Summen; jede Person des Imports landet genau einmal. |
| pl | Scalanie drzew · Import drzewa · Otrzymane zmiany | Kreator w sześciu krokach, przez który od aplikacji 3.32.0 przechodzi każde scalenie: plik GEDCOM, inne drzewo, widok lub otrzymane zmiany do wybranego drzewa albo do nowego. Nie zapisze nic bez kopii **Przed scaleniem** i bez sprawdzenia sum; każda osoba importu trafia dokładnie raz. |

- **Čísla:** [A8.5](cs/A8-merging-trees.md#A8.5), A8.5.1, A8.5.2, A8.6, A8.6.1, A8.7, A8.8, A8.9, A8.10, A8.11, A14.5, S6.7

<a id="merge-with-existing"></a>
### Sloučit s existujícím

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Sloučit s existujícím | Import, který osoby ze souboru spáruje s osobami aktuálního stromu a výsledek uloží jako nový strom; aktuální strom i soubor zůstanou beze změny. Od aplikace 3.32.0 ho nahrazuje průvodce **Sloučení stromů** (A8.5). |
| en | Merge with existing | An import that matches people from the file with people of the current tree and saves the result as a new tree; the current tree and the file stay unchanged. From app 3.32.0 the guide **Merge trees** replaces it (A8.5). |
| de | Mit Vorhandenem zusammenführen | Ein Import, der Personen aus der Datei mit Personen des aktuellen Stammbaums abgleicht und das Ergebnis als neuen Stammbaum speichert; der aktuelle Stammbaum und die Datei bleiben unverändert. Ab App 3.32.0 ersetzt ihn der Assistent **Stammbäume zusammenführen** (A8.5). |
| pl | Scal z istniejącym | Import, który paruje osoby z pliku z osobami bieżącego drzewa i zapisuje wynik jako nowe drzewo; bieżące drzewo i plik pozostają bez zmian. Od aplikacji 3.32.0 zastępuje go kreator **Scalanie drzew** (A8.5). |

- **Čísla:** [A8.1](cs/A8-merging-trees.md#A8.1), A2.1.1, A2.8, A8.2, A8.3, A8.5, S6.7

<a id="merge-history"></a>
### Historie sloučení · Odvolat sloučení

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Historie sloučení… · Odvolat sloučení… | Seznam sloučení do stromu s jejich zdrojem a datem. Sloučení z něj jde odvolat celé nebo po částech; práce udělaná po sloučení zůstane. Sloučení už odeslané do výzkumu výzkum sám nesmaže (S2.6). |
| en | Merge history… · Undo the merge… | The list of merges into a tree with their source and date. A merge can be undone from it, whole or in parts; work done after the merge stays. A merge already sent to the research is not deleted by the research itself (S2.6). |
| de | Verlauf der Zusammenführungen… · Zusammenführung zurücknehmen… | Die Liste der Zusammenführungen in einen Stammbaum mit ihrer Quelle und ihrem Datum. Eine Zusammenführung lässt sich von dort ganz oder in Teilen zurücknehmen; Arbeit nach der Zusammenführung bleibt. Eine bereits an die Forschung gesendete Zusammenführung löscht die Forschung nicht von selbst (S2.6). |
| pl | Historia scaleń… · Cofnij scalenie… | Lista scaleń do drzewa z ich źródłem i datą. Scalenie można z niej cofnąć w całości lub częściami; praca wykonana po scaleniu zostaje. Scalenia już wysłanego do badania badanie samo nie usuwa (S2.6). |

- **Čísla:** [A8.11](cs/A8-merging-trees.md#A8.11), A8.12, A8.13, S2.6

<a id="delete-permanently"></a>
### Smazat natrvalo

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Smazat natrvalo… (app) · `strom input delete` | Smaže soubory výzkumu z archivu i ze stromu; jen člověk, po výčtu toho, co na soubory odkazuje. V aplikaci to nejde vrátit; soubor zůstane jen v dřívější záloze. Skrytí ani odebrání ze stromu soubor nesmaže. |
| en | Delete permanently… (app) · `strom input delete` | Deletes files of the research from the archive and from the tree; only a person, after a list of what refers to the files. It cannot be undone in the app; a file stays only in an earlier backup. Hiding or removing from the tree does not delete a file. |
| de | Endgültig löschen… (app) · `strom input delete` | Löscht Dateien der Forschung aus dem Archiv und aus dem Stammbaum; nur ein Mensch, nach einer Liste dessen, was auf die Dateien verweist. In der App lässt es sich nicht rückgängig machen; eine Datei bleibt nur in einer früheren Sicherung. Ausblenden oder Entfernen aus dem Stammbaum löscht keine Datei. |
| pl | Usuń trwale… (app) · `strom input delete` | Usuwa pliki badania z archiwum i z drzewa; tylko człowiek, po wykazie tego, co odwołuje się do plików. W aplikacji nie da się tego cofnąć; plik zostaje tylko we wcześniejszej kopii zapasowej. Ukrycie ani usunięcie z drzewa pliku nie kasuje. |

- **Čísla:** [A3.5.16](cs/A3-evidence-in-the-app.md#A3.5.16), A3.5.17, R11.5, R11.5.4, R11.5.6

<a id="family-tree-file"></a>
### Soubor rodokmenu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Soubor rodokmenu (app) | Soubor, ze kterého výzkum převzal rodokmen: importovaný GEDCOM nebo soubor JSON aplikace. V Materiálech ho jde prohlédnout a smazat natrvalo; když z něj vznikl platný pramen, jen spolu s ním. |
| en | Family tree file (app) | A file the research took a family tree from: an imported GEDCOM or the app's JSON file. In Materials it can be looked at and deleted permanently; when a standing source was made of it, only together with that source. |
| de | Stammbaumdatei (app) | Eine Datei, aus der die Forschung einen Stammbaum übernommen hat: ein importiertes GEDCOM oder eine JSON-Datei der App. In den Materialien lässt sie sich ansehen und endgültig löschen; ist daraus eine gültige Quelle entstanden, nur zusammen mit ihr. |
| pl | Plik drzewa genealogicznego (app) | Plik, z którego badanie przejęło drzewo: zaimportowany GEDCOM albo plik JSON aplikacji. W Materiałach można go obejrzeć i usunąć trwale; gdy powstało z niego obowiązujące źródło, tylko razem z nim. |

- **Čísla:** [A3.5.17](cs/A3-evidence-in-the-app.md#A3.5.17), R11.3, R11.5.6

<a id="paired-phones"></a>
### Spárované telefony

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Spárované telefony | Telefony, které načetly QR kód z tohoto počítače a smějí otevřít stránku výzkumu. Spárování platí do odpojení, do změny adresy počítače, nejdéle 400 dní. |
| en | Paired phones | Phones that read the QR code from this computer and may open the research page. Pairing holds until unpairing, until the computer's address changes, at most 400 days. |
| de | Gekoppelte Telefone | Telefone, die den QR-Code von diesem Computer gescannt haben und die Seite der Forschung öffnen dürfen. Die Kopplung gilt bis zum Trennen, bis zur Änderung der Adresse des Computers, höchstens 400 Tage. |
| pl | Sparowane telefony | Telefony, które zeskanowały kod QR z tego komputera i mogą otwierać stronę badania. Sparowanie obowiązuje do odłączenia, do zmiany adresu komputera, najwyżej 400 dni. |

- **Čísla:** [S5.2](cs/S5-phone.md#S5.2), S5.6

<a id="pair-and-send"></a>
### Spárovat a odeslat

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Spárovat a odeslat · Spárovat (app) | Jednorázové spárování aplikace Strom s výzkumem na tomtéž počítači kódem z okna Strom Research. Teprve spárovaná aplikace rozhoduje rozpory a hypotézy sama, bez terminálu; zrušit ho jde v terminálu. |
| en | Pair and send · Pair (app) | One-time pairing of the Strom app with the research on the same computer by a code from the Strom Research window. Only a paired app decides conflicts and hypotheses itself, without the terminal; it is removed at the terminal. |
| de | Koppeln und senden · Koppeln (app) | Einmaliges Koppeln der Strom-App mit der Forschung auf demselben Computer durch einen Code aus dem Fenster von Strom Research. Erst eine gekoppelte App entscheidet Widersprüche und Hypothesen selbst, ohne Terminal; aufgehoben wird die Kopplung im Terminal. |
| pl | Sparuj i wyślij · Sparuj (app) | Jednorazowe sparowanie aplikacji Strom z badaniem na tym samym komputerze kodem z okna Strom Research. Dopiero sparowana aplikacja sama rozstrzyga sprzeczności i hipotezy, bez terminala; usuwa się je w terminalu. |

- **Čísla:** [R5.6.2](cs/R5-conflicts.md#R5.6.2), R5.6.3, R5.6.5

<a id="join-into-one-event"></a>
### Spojit do jedné události

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Spojit do jedné události · Projít po jedné | Stopa v Kvalitě dat: stejná událost zapsaná zvlášť u více osob se po potvrzení spojí do jedné společné události. Nic se nespojí samo. |
| en | Join into one event · Review one by one | A lead in Data quality: the same event recorded separately for several people becomes one shared event once confirmed. Nothing is joined automatically. |
| de | Zu einem Ereignis verbinden · Einzeln durchgehen | Ein Hinweis in der Datenqualität: Dasselbe Ereignis, das bei mehreren Personen getrennt eingetragen ist, wird nach Bestätigung zu einem gemeinsamen Ereignis. Nichts wird automatisch verbunden. |
| pl | Połącz w jedno wydarzenie · Przejrzyj po kolei | Wskazówka w Jakości danych: to samo wydarzenie zapisane osobno u kilku osób po potwierdzeniu staje się jednym wspólnym wydarzeniem. Nic nie łączy się samo. |

- **Čísla:** [A10.4](cs/A10-shared-events.md#A10.4), A5.5

<a id="source-reliability"></a>
### Spolehlivost pramene

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Spolehlivost pramene: Originál · Opis / index · Nejisté (app) | Hodnocení pramene (GEDCOM QUAY 3/2/1). Od aplikace 3.27.0 je to výchozí spolehlivost jeho citací; citace může mít vlastní. Není to stupeň jistoty údaje. |
| en | Source reliability: Original · Copy / index · Uncertain (app) | The rating of a source (GEDCOM QUAY 3/2/1). From app 3.27.0 it is the default reliability of its citations; a citation may have its own. It is not the degree of certainty of a fact. |
| de | Zuverlässigkeit der Quelle: Original · Abschrift / Index · Unsicher (app) | Die Bewertung einer Quelle (GEDCOM QUAY 3/2/1). Ab App 3.27.0 ist sie die Standard-Zuverlässigkeit ihrer Zitationen; eine Zitation kann eine eigene haben. Sie ist nicht der Grad der Sicherheit einer Angabe. |
| pl | Wiarygodność źródła: Oryginał · Odpis / indeks · Niepewne (app) | Ocena źródła (GEDCOM QUAY 3/2/1). Od aplikacji 3.27.0 to domyślna wiarygodność jego cytatów; cytat może mieć własną. Nie jest to stopień pewności danej. |

- **Čísla:** [A3.1](cs/A3-evidence-in-the-app.md#A3.1), [A2.6.1](cs/A2-loading-a-family-tree.md#A2.6.1), [R3.2.1](cs/R3-verification-and-citation.md#R3.2.1)

<a id="shared-event"></a>
### Spolu s · společná událost

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Spolu s · společná událost | Událost více osob (sčítání lidu, bydliště, vystěhování…) zapsaná jednou: každá osoba má kopii se stejným datem, místem, domem, poznámkou a prameny a s vlastním věkem a rolí. Úprava platí pro všechny kopie. |
| en | Shared with · shared event | An event of several people (census, residence, emigration…) recorded once: each person has a copy with the same date, place, house, note and sources, and with an age and role of their own. An edit applies to all copies. |
| de | Gemeinsam mit · gemeinsames Ereignis | Ein Ereignis mehrerer Personen (Volkszählung, Wohnort, Auswanderung…), einmal eingetragen: Jede Person hat eine Kopie mit demselben Datum, Ort, Haus, derselben Notiz und denselben Quellen und mit eigenem Alter und eigener Rolle. Eine Änderung gilt für alle Kopien. |
| pl | Razem z · wspólne wydarzenie | Wydarzenie kilku osób (spis ludności, miejsce zamieszkania, emigracja…) zapisane raz: każda osoba ma kopię z tą samą datą, miejscem, domem, notatką i źródłami oraz z własnym wiekiem i rolą. Zmiana dotyczy wszystkich kopii. |

- **Čísla:** [A10.1](cs/A10-shared-events.md#A10.1), A10.1.1, A10.2, A10.6, A10.7, A2.1, A2.7, A6.7.10, A8.4, R11.3, R9.12.3, S2.3

<a id="manage-trees"></a>
### Správa stromů · Změnit strukturu…

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Správa stromů · Změnit strukturu… | Okno se všemi stromy prohlížeče (počty, původ, rozpracovaná sloučení, export) a okno akcí, které ze stromu dělají jiné stromy: nový strom z výběru, kopie celého stromu, rozdělení, spojení do jiného stromu, přidání ze souboru. |
| en | Manage trees · Change structure… | The window with all trees of the browser (counts, origin, pending merges, export) and the window of actions that make other trees out of a tree: a new tree from a selection, a copy of the whole tree, splitting, joining into another tree, adding from a file. |
| de | Stammbäume verwalten · Struktur ändern… | Das Fenster mit allen Stammbäumen des Browsers (Anzahlen, Herkunft, ausstehende Zusammenführungen, Export) und das Fenster der Aktionen, die aus einem Stammbaum andere Stammbäume machen: neuer Stammbaum aus einer Auswahl, Kopie des ganzen Stammbaums, Aufteilen, Zusammenführen in einen anderen Stammbaum, Hinzufügen aus einer Datei. |
| pl | Zarządzanie drzewami · Zmień strukturę… | Okno ze wszystkimi drzewami przeglądarki (liczby, pochodzenie, rozpoczęte scalenia, eksport) i okno działań, które z drzewa robią inne drzewa: nowe drzewo z wyboru, kopia całego drzewa, podział, połączenie z innym drzewem, dodanie z pliku. |

- **Čísla:** [A14.1](cs/A14-trees-and-structure.md#A14.1), A14.2, A14.3, A14.4, A14.5

<a id="statistics"></a>
### Statistiky

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Statistiky | Okno s podrobnými počty stromu po tématech (jména, místa, věk, děti, povolání…) v rozsahu a období narození; z hodnoty vede do Tabulky a jde uložit jako CSV. |
| en | Statistics | The window with detailed counts of the tree by topic (names, places, age, children, occupations…) within a scope and a period of birth; a value leads to the Table and it can be saved as CSV. |
| de | Statistik | Das Fenster mit ausführlichen Zahlen des Stammbaums nach Themen (Namen, Orte, Alter, Kinder, Berufe…) in einem Umfang und Geburtszeitraum; ein Wert führt zur Tabelle, und es lässt sich als CSV speichern. |
| pl | Statystyki | Okno ze szczegółowymi liczbami drzewa według tematów (imiona, miejsca, wiek, dzieci, zawody…) w zakresie i okresie urodzenia; wartość prowadzi do Tabeli, a całość można zapisać jako CSV. |

- **Čísla:** [A13.1](cs/A13-tree-statistics.md#A13.1), A13.2, A13.3, A13.4, A13.5

<a id="same-id-in-the-file"></a>
### Stejné ID v souboru

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Stejné ID v souboru | Důvod shody při sloučení: osoby mají stejné ID programu (například `_UID` nebo ID FamilySearch) a jméno, pohlaví i rok narození tomu neodporují. |
| en | Same ID in the file | A reason of a match when merging: the people have the same program ID (such as `_UID` or a FamilySearch ID) and their name, sex and birth year do not contradict it. |
| de | Gleiche ID in der Datei | Ein Grund einer Übereinstimmung beim Zusammenführen: Die Personen haben dieselbe Programm-ID (etwa `_UID` oder eine FamilySearch-ID) und Name, Geschlecht und Geburtsjahr widersprechen dem nicht. |
| pl | Ten sam identyfikator w pliku | Powód dopasowania przy scalaniu: osoby mają ten sam identyfikator programu (na przykład `_UID` lub identyfikator FamilySearch), a imię, płeć i rok urodzenia temu nie przeczą. |

- **Čísla:** [S6.7](cs/S6-tree-from-another-program.md#S6.7), A8.2

<a id="same-content"></a>
### Stejný obsah

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Stejný obsah (app) · `sameAs` (most) | Štítek u souboru se stejným obsahem jako starší soubor. Třídění pošle jen starší; kopie jde skrýt jako Duplikát. |
| en | Same content (app) · `sameAs` (bridge) | A tag at a file with the same content as an older file. Sorting sends only the older one; the copy can be hidden as Duplicate. |
| de | Gleicher Inhalt (app) · `sameAs` (Brücke) | Etikett bei einer Datei mit gleichem Inhalt wie eine ältere Datei. Das Sortieren sendet nur die ältere; die Kopie lässt sich als Duplikat ausblenden. |
| pl | Ta sama treść (app) · `sameAs` (most) | Etykieta przy pliku z tą samą treścią co starszy plik. Porządkowanie wyśle tylko starszy; kopię można ukryć jako Duplikat. |

- **Čísla:** [A3.5.14](cs/A3-evidence-in-the-app.md#A3.5.14), A3.5.10, A3.5.11, R11.5.4

<a id="research-on-this-computer"></a>
### Strom Research na tomto počítači

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Strom Research na tomto počítači (`research.linksSetting`) | Nastavení, které v aplikaci zapne akce otevírající výzkum na tomtéž počítači (odkazy `strom-research://`). |
| en | Strom Research on this computer (`research.linksSetting`) | A setting that turns on in the app the actions that open the research on the same computer (links `strom-research://`). |
| de | Strom Research auf diesem Computer (`research.linksSetting`) | Eine Einstellung, die in der App die Aktionen einschaltet, die die Forschung auf demselben Computer öffnen (Links `strom-research://`). |
| pl | Strom Research na tym komputerze (`research.linksSetting`) | Ustawienie, które włącza w aplikacji akcje otwierające badanie na tym samym komputerze (odnośniki `strom-research://`). |

- **Čísla:** [S4.5](cs/S4-research-from-the-app.md#S4.5)

<a id="research-tree"></a>
### Strom z výzkumu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Výzkum (v přepínači stromů) | Strom v aplikaci spojený s výzkumem na tomto počítači; nese číslo výzkumu a verzi, ze které vznikl. |
| en | Research (in the tree switcher) | A tree in the app connected with a research on this computer; it carries the research's number and the version it came from. |
| de | Forschung (im Stammbaum-Umschalter) | Ein Stammbaum in der App, verbunden mit einer Forschung auf diesem Computer; er trägt die Nummer der Forschung und die Version, aus der er entstand. |
| pl | Badanie (w przełączniku drzew) | Drzewo w aplikacji połączone z badaniem na tym komputerze; nosi numer badania i wersję, z której powstało. |

- **Čísla:** [S1.3](cs/S1-connecting-app-and-research.md#S1.3), S1.7

<a id="spacing"></a>
### Rozestupy

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Rozestupy · Normální · Husté | Volba zařízení pro mezery mezi kartami a generacemi v pohledech Rodina a Potomci; Husté je zmenší, takže se na obrazovku vejde víc osob. Export plakátu má vlastní volbu. |
| en | Spacing · Normal · Dense | A setting of the device for the gaps between cards and generations in the Family and Descendants views; Dense makes them smaller, so more people fit on the screen. The poster export has its own setting. |
| de | Abstände · Normal · Dicht | Eine Einstellung des Geräts für die Abstände zwischen Karten und Generationen in den Ansichten Familie und Nachkommen; Dicht verkleinert sie, sodass mehr Personen auf den Bildschirm passen. Der Posterexport hat eine eigene Einstellung. |
| pl | Odstępy · Normalne · Gęste | Ustawienie urządzenia dla odstępów między kartami i pokoleniami w widokach Rodzina i Potomkowie; Gęste je zmniejsza, więc na ekranie mieści się więcej osób. Eksport plakatu ma własne ustawienie. |

- **Čísla:** [A6.1.2](cs/A6-views.md#A6.1.2)

<a id="list-template"></a>
### Šablona seznamu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Šablona · Začít ze šablony · Uložit jako šablonu | Připravené vlastní pravidlo seznamu osob bez osob, míst a seznamů, ty se doplní při použití. Vestavěné šablony jsou po skupinách, vlastní se ukládají v zařízení, ne ve stromu. Nabízí se jen při zakládání nového seznamu. |
| en | Template · Start from a template · Save as template | A ready custom rule of a list of people without people, places and lists, which are filled in when it is used. The built-in templates are in groups, own templates are saved on the device, not in the tree. Offered only when a new list is made. |
| de | Vorlage · Mit Vorlage beginnen · Als Vorlage speichern | Eine vorbereitete eigene Regel einer Personenliste ohne Personen, Orte und Listen, die bei der Verwendung ergänzt werden. Die eingebauten Vorlagen sind nach Gruppen geordnet, eigene werden auf dem Gerät gespeichert, nicht im Stammbaum. Nur beim Anlegen einer neuen Liste angeboten. |
| pl | Szablon · Zacznij od szablonu · Zapisz jako szablon | Gotowa własna reguła listy osób bez osób, miejsc i list, które uzupełnia się przy użyciu. Szablony wbudowane są według grup, własne zapisują się na urządzeniu, nie w drzewie. Oferowany tylko przy zakładaniu nowej listy. |

- **Čísla:** [A11.2.10](cs/A11-lists-of-people.md#A11.2.10), A11.3

<a id="table-view"></a>
### Tabulka

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Tabulka (pohled) · Osoby · Svazky · Události · Prameny (řádky) | Pohled aplikace na celý strom po řádcích osob, svazků, událostí nebo pramenů: údaje, dopočty, úplnost, citace a nálezy kontroly ve sloupcích, s filtrem, řazením, uloženými pohledy a exportem CSV a XLSX. |
| en | Table (view) · People · Unions · Events · Sources (rows) | The app's view of the whole tree in rows of people, unions, events or sources: facts, computed values, completeness, citations and the check's findings in columns, with a filter, sorting, saved views and a CSV and XLSX export. |
| de | Tabelle (Ansicht) · Personen · Verbindungen · Ereignisse · Quellen (Zeilen) | Die Ansicht der App auf den ganzen Stammbaum in Zeilen von Personen, Verbindungen, Ereignissen oder Quellen: Angaben, berechnete Werte, Vollständigkeit, Quellenangaben und Befunde der Prüfung in Spalten, mit Filter, Sortierung, gespeicherten Ansichten und CSV- und XLSX-Export. |
| pl | Tabela (widok) · Osoby · Związki · Wydarzenia · Źródła (wiersze) | Widok aplikacji na całe drzewo w wierszach osób, związków, wydarzeń lub źródeł: dane, wartości obliczone, kompletność, cytowania i wyniki kontroli w kolumnach, z filtrem, sortowaniem, zapisanymi widokami i eksportem CSV i XLSX. |

- **Čísla:** [A6.7](cs/A6-views.md#A6.7), A6.7.1, A6.7.2, A6.7.3, A6.7.4, A6.7.5, A6.7.6, A6.7.7, A6.7.8, A6.7.9, A6.7.10, A6.7.11, A6.7.12, A6.7.13, A6.7.14, A6.7.15, A6.7.16, A6.7.17, A6.7.18, A6.7.19, A6.7.20

<a id="sort-without-asking"></a>
### Třídit agentem bez ptaní

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Třídit agentem bez ptaní · nově vypnuté Před ručním spuštěním uvést cenu (app) · `sort.confirm no` | Nastavení výzkumu, se kterým třídění materiálu agentem neříká cenu před každým tříděním; spustí se dál jen na požádání. Zapnout ho jde v terminálu výzkumu, nebo po potvrzení v aplikaci na počítači s výzkumem; vypnout i v aplikaci. |
| en | Sort with the agent without asking · now State the cost before a manual start switched off (app) · `sort.confirm no` | A setting of the research with which sorting material with the agent does not say the cost before each sorting; it still starts only when asked. It can be switched on in the research terminal, or after a confirmation in the app on the computer with the research; switched off in the app too. |
| de | Mit dem Agenten sortieren ohne Nachfrage · neu ausgeschaltetes Kosten vor manuellem Start nennen (app) · `sort.confirm no` | Eine Einstellung der Forschung, mit der das Sortieren von Material mit dem Agenten die Kosten nicht vor jedem Sortieren nennt; es startet weiterhin nur auf Anforderung. Einschalten lässt es sich im Terminal der Forschung oder nach einer Bestätigung in der App auf dem Computer mit der Forschung; ausschalten auch in der App. |
| pl | Porządkowanie agentem bez pytania · teraz wyłączone Podać koszt przed ręcznym uruchomieniem (app) · `sort.confirm no` | Ustawienie badania, z którym porządkowanie materiałów agentem nie podaje kosztu przed każdym porządkowaniem; nadal startuje tylko na żądanie. Włączyć je można w terminalu badania albo po potwierdzeniu w aplikacji na komputerze z badaniem; wyłączyć także w aplikacji. |

- **Čísla:** [S4.4.13](cs/S4-research-from-the-app.md#S4.4.13), R11.5.3, A3.5.8

<a id="surname-spellings"></a>
### Tvary příjmení

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Tvary příjmení | Skupiny zápisů jednoho jména, které platí pro celý strom; hledání, slučování a rody je berou jako jedno jméno. |
| en | Surname spellings | Groups of spellings of one name that hold for the whole tree; search, merging and family lines take them as one name. |
| de | Namensschreibweisen | Gruppen von Schreibweisen eines Namens, die für den ganzen Stammbaum gelten; Suche, Zusammenführen und Stammlinien nehmen sie als einen Namen. |
| pl | Formy nazwiska | Grupy zapisów jednego nazwiska, które obowiązują w całym drzewie; wyszukiwanie, scalanie i rody traktują je jak jedno nazwisko. |

- **Čísla:** [A4.5](cs/A4-surnames-and-families.md#A4.5), A4.7

<a id="task-audit"></a>
### Úkol není zapsaný, jak má

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Úkol není zapsaný, jak má (`strom task audit`) | Nález kontroly výzkumu u čekajícího úkolu: čekání na snímky není zapsané podle knihy výzkumu a čísel, takže uložené snímky úkol nevrátí do fronty. Aplikace nabídne **Opravit**, **Probrat s agentem** a **Nechat, jak je**. |
| en | Task not recorded as needed | A finding of the research's check at a waiting task: the wait for images is not written by a book of the research and numbers, so saved images do not bring the task back to the queue. The app offers **Fix**, **Discuss with the agent** and **Leave as is**. |
| de | Aufgabe nicht wie nötig erfasst | Befund der Prüfung der Forschung bei einer wartenden Aufgabe: das Warten auf Bilder ist nicht nach einem Buch der Forschung und Nummern erfasst, deshalb bringen gespeicherte Bilder die Aufgabe nicht in die Warteschlange zurück. Die App bietet **Korrigieren**, **Mit Agent besprechen** und **So lassen** an. |
| pl | Zadanie nie jest zapisane tak, jak trzeba | Ustalenie kontroli badania przy czekającym zadaniu: czekanie na skany nie jest zapisane według księgi badania i numerów, więc zapisane skany nie przywrócą zadania do kolejki. Aplikacja proponuje **Poprawić**, **Omów z agentem** i **Pozostawić bez zmian**. |

- **Čísla:** [R6.9](cs/R6-awaiting-action.md#R6.9), R6.9.1, R6.9.2, [S4.4.8](cs/S4-research-from-the-app.md#S4.4.8), S4.4.9

<a id="agent-task"></a>
### Úkol pro agenta

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Úkol pro agenta (aplikace) · úkol s pokynem, `strom task add --instruction` (terminál) | Úkol, který člověk zadá agentovi výzkumu vlastními slovy, s materiály nebo bez nich. Jde ve frontě dopředu, agent na něm jen doplňuje a jeho změny jde vrátit jen celé, dokud na ně nic nenavázalo. |
| en | Task for the agent (app) · task with an instruction, `strom task add --instruction` (terminal) | A task a person gives the research's agent in their own words, with materials or without. It goes to the front of the queue, the agent only adds on it, and its changes can be undone only as a whole while nothing has built on them. |
| de | Aufgabe für den Agenten (App) · Aufgabe mit Anweisung, `strom task add --instruction` (Terminal) | Eine Aufgabe, die der Mensch dem Agenten der Forschung in eigenen Worten gibt, mit oder ohne Materialien. Sie kommt in der Warteschlange nach vorn, der Agent ergänzt an ihr nur, und ihre Änderungen lassen sich nur als Ganzes zurücknehmen, solange nichts auf ihnen aufbaut. |
| pl | Zadanie dla agenta (aplikacja) · zadanie z poleceniem, `strom task add --instruction` (terminal) | Zadanie, które człowiek daje agentowi badania własnymi słowami, z materiałami lub bez. Idzie w kolejce na przód, agent przy nim tylko uzupełnia, a jego zmiany można cofnąć tylko w całości, dopóki nic na nich nie bazuje. |

- **Čísla:** [S4.9](cs/S4-research-from-the-app.md#S4.9), S4.9.1–S4.9.5, [R11.8](cs/R11-material-from-the-user.md#R11.8), R11.8.1, R11.8.2, R2.2

<a id="central-person"></a>
### Ústřední osoba

| Jazyk | Termín | Definice |
|---|---|---|
| cs | ústřední osoba | Osoba, kolem které pohled ukazuje okolí; mění se klikem na kartu. Pohled neukazuje celý strom, jen okolí této osoby. |
| en | central person | The person whose surroundings a view shows; it changes with a click on a card. The view does not show the whole tree, only the surroundings of this person. |
| de | zentrale Person | Die Person, um die herum eine Ansicht die Umgebung zeigt; sie wechselt mit einem Klick auf eine Karte. Die Ansicht zeigt nicht den ganzen Stammbaum, nur die Umgebung dieser Person. |
| pl | osoba w centrum | Osoba, wokół której widok pokazuje otoczenie; zmienia się kliknięciem karty. Widok nie pokazuje całego drzewa, tylko otoczenie tej osoby. |

- **Čísla:** [A6.1](cs/A6-views.md#A6.1), A1.3, A6.1.1, A6.1.6, A6.6

<a id="sample"></a>
### Ukázka

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Ukázka (štítek) · Vyzkoušet na ukázce (web) · Vyzkoušet ukázku s výzkumem · Vyzkoušet malou ukázku (app) · ukázkový výzkum (`strom demo`) | Vymyšlená rodina k vyzkoušení Stromu bez vlastních dat, v aplikaci jako samostatný strom se štítkem **Ukázka**, v terminálu jako ukázkový výzkum ve vlastní složce. Vlastní stromy a výzkumy se nemění; ukázka se maže jako strom, ukázkový výzkum příkazem `strom demo --remove`. Malá ukázka (rod Bergů) je přímo v aplikaci a otevře se i bez sítě. |
| en | Sample (tag) · Try the sample (web) · Try the sample with research · Try the small sample (app) · sample research (`strom demo`) | A made-up family for trying Strom without own data: in the app a tree of its own with the tag **Sample**, in the terminal a sample research in a folder of its own. Own trees and researches do not change; the sample is deleted as a tree, the sample research with `strom demo --remove`. The small sample (the Berg family) is in the app itself and opens without a network too. |
| de | Beispiel (Etikett) · Am Beispiel ausprobieren (web) · Beispiel mit Forschung ausprobieren · Kleines Beispiel ausprobieren (app) · Beispielforschung (`strom demo`) | Eine erfundene Familie, um Strom ohne eigene Daten auszuprobieren: in der App ein eigener Stammbaum mit dem Etikett **Beispiel**, im Terminal eine Beispielforschung in einem eigenen Ordner. Eigene Stammbäume und Forschungen ändern sich nicht; das Beispiel wird wie ein Stammbaum gelöscht, die Beispielforschung mit `strom demo --remove`. Das kleine Beispiel (Familie Berg) ist in der App selbst und öffnet sich auch ohne Netz. |
| pl | Przykład (etykieta) · Wypróbuj na przykładzie (web) · Wypróbuj przykład z badaniami · Wypróbuj mały przykład (app) · przykładowe badanie (`strom demo`) | Zmyślona rodzina do wypróbowania Stroma bez własnych danych: w aplikacji osobne drzewo z etykietą **Przykład**, w terminalu przykładowe badanie we własnym folderze. Własne drzewa i badania się nie zmieniają; przykład usuwa się jak drzewo, przykładowe badanie poleceniem `strom demo --remove`. Mały przykład (ród Bergów) jest w samej aplikacji i otwiera się także bez sieci. |

- **Čísla:** [S9](cs/S9-trying-the-sample.md#S9), S9.1, S9.1.1, S9.1.2, S9.2, S9.3, S9.4, S9.4.1, S1.3.1

<a id="saved-import-rules"></a>
### Uložená pravidla importu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Uložená pravidla importu (app) | Volby kroku 1 průvodce sloučením zapamatované pro soubory GEDCOM jednoho programu (rozsah a co platí). Další soubor z téhož programu začne s nimi; jsou v nastavení zařízení. |
| en | Saved import rules (app) | The choices of step 1 of the merge guide remembered for the GEDCOM files of one program (the scope and what counts). The next file from that program starts with them; they are in the device settings. |
| de | Gespeicherte Importregeln (app) | Die Wahl aus Schritt 1 des Assistenten zum Zusammenführen, gemerkt für GEDCOM-Dateien eines Programms (Umfang und was gilt). Die nächste Datei aus diesem Programm beginnt damit; sie stehen in den Einstellungen des Geräts. |
| pl | Zapisane reguły importu (app) | Wybory z kroku 1 kreatora scalania zapamiętane dla plików GEDCOM jednego programu (zakres i co obowiązuje). Następny plik z tego programu zaczyna z nimi; są w ustawieniach urządzenia. |

- **Čísla:** [A8.6.1](cs/A8-merging-trees.md#A8.6.1)

<a id="duplicate-verdict"></a>
### Verdikt výzkumu u duplicity

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Pravděpodobně táž osoba · Dvě osoby · Nejisté · Ve výzkumu sloučeno (app) · `strom person compare` (terminal) | Jak výzkum posoudil dvojici možné duplicity podle svých dat: rodičů, let, pohlaví a zápisů v pramenech. |
| en | Probably the same person · Two people · Uncertain · Merged in the research (app) · `strom person compare` (terminal) | How the research judged a pair of a possible duplicate by its data: parents, years, sex and entries in the sources. |
| de | Wahrscheinlich dieselbe Person · Zwei Personen · Unsicher · In der Forschung zusammengeführt (app) · `strom person compare` (terminal) | Wie die Forschung ein Paar einer möglichen doppelten Person nach ihren Daten bewertet hat: Eltern, Jahre, Geschlecht und Einträge in den Quellen. |
| pl | Prawdopodobnie ta sama osoba · Dwie osoby · Niepewne · Scalono w badaniu (app) · `strom person compare` (terminal) | Jak badanie oceniło parę możliwego duplikatu według swoich danych: rodziców, lat, płci i zapisów w źródłach. |

- **Čísla:** [A5.6.1](cs/A5-tree-check.md#A5.6.1)

<a id="custom-list-rule"></a>
### Vlastní pravidlo

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Vlastní pravidlo · Platí všechny · Platí kterákoli · kromě | Pravidlo seznamu osob složené z podmínek (rodina osoby, období, místo a okolí, údaje, jiný seznam…) ve skupinách nejvýš tří úrovní. Skupina spojí podmínky slovy „a zároveň“ nebo „nebo“, „kromě“ osoby ubere. Seznam s ním může být pevný i automatický. |
| en | Custom rule · All apply · Any applies · except | A rule of a list of people put together from conditions (family of a person, periods, place and surroundings, facts, another list…) in groups of at most three levels. A group joins its conditions with “and” or “or”, “except” takes people away. A list with it can be fixed or automatic. |
| de | Eigene Regel · Alle gelten · Mindestens eine gilt · außer | Eine aus Bedingungen (Familie einer Person, Zeiträume, Ort und Umgebung, Angaben, andere Liste…) zusammengesetzte Regel einer Personenliste in Gruppen von höchstens drei Ebenen. Eine Gruppe verbindet ihre Bedingungen mit „und“ oder „oder“, „außer“ nimmt Personen weg. Eine Liste damit kann fest oder automatisch sein. |
| pl | Własna reguła · Wszystkie · Którykolwiek · oprócz | Reguła listy osób złożona z warunków (rodzina osoby, okresy, miejsce i okolica, dane, inna lista…) w grupach najwyżej trzech poziomów. Grupa łączy warunki słowami „i” lub „lub”, „oprócz” odejmuje osoby. Lista z nią może być stała lub automatyczna. |

- **Čísla:** [A11.2.4](cs/A11-lists-of-people.md#A11.2.4), A11.2.5, A11.2.6, A11.2.7, A11.2.8, A11.2.9, A11.2.11, A11.2, A11.3

<a id="undo-send"></a>
### Vrátit poslední poslání

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Vrátit poslední poslání | Výzkum vezme zpět změny jednoho poslání; úpravy v aplikaci zůstanou. Z aplikace do 7 dní, potvrzení v terminálu. |
| en | Undo last send | The research takes back the changes of one send; the edits in the app stay. From the app within 7 days, confirmed in the terminal. |
| de | Letztes Senden zurücknehmen | Die Forschung nimmt die Änderungen eines Sendens zurück; die Änderungen in der App bleiben. Aus der App innerhalb von 7 Tagen, bestätigt im Terminal. |
| pl | Cofnij ostatnie wysłanie | Badanie wycofuje zmiany jednego wysłania; zmiany w aplikacji zostają. Z aplikacji w ciągu 7 dni, potwierdzenie w terminalu. |

- **Čísla:** [S2.1](cs/S2-edits-from-the-app.md#S2.1), S2.7

<a id="selection-of-people"></a>
### Výběr

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Výběr | Jedna pojmenovaná skupina osob, kterou má okno aplikace: rod, předci nebo potomci osoby, rodina osoby, linie výzkumu, nebo seznam osob. Rodina, Potomci a Vějíř ji zvýrazní, Mapa a Tabulka ji mohou mít jako rozsah. Do dat stromu se neukládá. |
| en | Selection | One named group of people a window of the app has: a family line, the ancestors or descendants of a person, a person's family, a research line, or a list of people. Family, Descendants and the Fan highlight it, the Map and the Table can have it as their scope. It is not stored in the tree's data. |
| de | Auswahl | Eine benannte Gruppe von Personen, die ein Fenster der App hat: eine Stammlinie, die Vorfahren oder Nachkommen einer Person, die Familie einer Person, eine Forschungslinie oder eine Personenliste. Familie, Nachkommen und Fächer heben sie hervor, Karte und Tabelle können sie als Bereich haben. In den Daten des Stammbaums wird sie nicht gespeichert. |
| pl | Wybór | Jedna nazwana grupa osób, którą ma okno aplikacji: ród, przodkowie lub potomkowie osoby, rodzina osoby, linia badania albo lista osób. Rodzina, Potomkowie i Wachlarz ją wyróżniają, Mapa i Tabela mogą mieć ją jako zakres. Nie zapisuje się w danych drzewa. |

- **Čísla:** [A6.6](cs/A6-views.md#A6.6), A6.6.1, A6.6.2, A6.6.3, A6.6.4, A6.6.5, A6.5.7, A6.5.8, A6.7.19

<a id="circle-of-kinship"></a>
### Kruh příbuznosti

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Kruh příbuznosti · Kruh 1–4 · Celá pokrevní rodina | Míra, jak daleko sahá rodina osoby: generace ke společnému předkovi a od něj dolů, u boční linie o jednu méně. Kruh 1 je nejbližší rodina (rodiče, sourozenci, partneři, děti), kruh 4 sahá k bratrancům rodičů. Oddíl Rodina na časové ose, výběr Rodina osoby a pravidlo seznamu Rodina osoby. |
| en | Circle of kinship · Circle 1–4 · All blood relatives | How far a person's family reaches: generations up to the common ancestor and down from it, one less on a side line. Circle 1 is the closest family (parents, siblings, partners, children), circle 4 reaches the parents' cousins. The Family section on the timeline, the selection Family of a person and the list rule Family of a person. |
| de | Verwandtschaftskreis · Kreis 1–4 · Ganze Blutsverwandtschaft | Wie weit die Familie einer Person reicht: Generationen bis zum gemeinsamen Vorfahren und von ihm abwärts, bei einer Seitenlinie eine weniger. Kreis 1 ist die engste Familie (Eltern, Geschwister, Partner, Kinder), Kreis 4 reicht bis zu den Cousins der Eltern. Der Abschnitt Familie auf der Zeitleiste, die Auswahl Familie einer Person und die Listenregel Familie einer Person. |
| pl | Krąg pokrewieństwa · Krąg 1–4 · Wszyscy krewni | Jak daleko sięga rodzina osoby: pokolenia do wspólnego przodka i od niego w dół, w linii bocznej o jedno mniej. Krąg 1 to najbliższa rodzina (rodzice, rodzeństwo, partnerzy, dzieci), krąg 4 sięga kuzynów rodziców. Sekcja Rodzina na osi czasu, wybór Rodzina osoby i reguła listy Rodzina osoby. |

- **Genealogicky:** stupně příbuzenství (degrees of kinship); kruh není kanonický stupeň.
- **Čísla:** [A6.3.5](cs/A6-views.md#A6.3.5), A6.3.6, A6.6.5, A11.2.6

<a id="history-during-the-life"></a>
### Dějiny za života

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Dějiny za života | Události dějin, které se osoby týkají: události míst, kde osoba žila, z let, kdy tam žila. Osoba bez místa s rokem má dějiny podle míst rodičů. |
| en | History during the life | The historical events that concern a person: events of the places where the person lived, from the years the person lived there. A person with no place with a year has the history by the parents' places. |
| de | Geschichte zu Lebzeiten | Die geschichtlichen Ereignisse, die eine Person betreffen: Ereignisse der Orte, an denen die Person lebte, aus den Jahren, in denen sie dort lebte. Eine Person ohne Ort mit Jahr hat die Geschichte nach den Orten der Eltern. |
| pl | Historia za życia | Wydarzenia historyczne, które dotyczą osoby: wydarzenia miejsc, w których osoba żyła, z lat, gdy tam żyła. Osoba bez miejsca z rokiem ma historię według miejsc rodziców. |

- **Genealogicky:** historický kontext (historical context) života předka.
- **Čísla:** [A6.3.8](cs/A6-views.md#A6.3.8), A6.3.4, A7.4.2, A7.5.1, A7.6

<a id="house-location-in-outputs"></a>
### Poloha domů ve výstupech

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Poloha domů ve výstupech (Nastavení) · Poloha a mapa domů (přepínač výstupu) | Zda výstupy (kniha, stránky, dárek, HTML, uložená stránka domu) ukážou u domu výřez mapy, souřadnice a jistotu. Výchozí z Nastavení; ručně skrytá poloha domu vyhraje vždy. |
| en | House location in outputs (Settings) · House locations and maps (output switch) | Whether outputs (book, pages, gift, HTML, the saved house page) show a cut of the map, the coordinates and the certainty for a house. By default from Settings; a location hidden by hand always wins. |
| de | Lage der Häuser in Ausgaben (Einstellungen) · Lage und Karte der Häuser (Schalter der Ausgabe) | Ob Ausgaben (Buch, Seiten, Geschenk, HTML, die gespeicherte Hausseite) bei einem Haus einen Kartenausschnitt, die Koordinaten und die Sicherheit zeigen. Standardmäßig aus den Einstellungen; eine von Hand verborgene Lage gewinnt immer. |
| pl | Położenie domów w wynikach (Ustawienia) · Położenie i mapa domów (przełącznik wyniku) | Czy wyniki (księga, strony, prezent, HTML, zapisana strona domu) pokażą przy domu wycinek mapy, współrzędne i pewność. Domyślnie z Ustawień; ręcznie ukryte położenie wygrywa zawsze. |

- **Čísla:** [S10.3.4](cs/S10-houses.md#S10.3.4), S10.3.2

<a id="location-source"></a>
### Zdroj polohy

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Určil výzkum · Rozhodnuto ve výzkumu · Umístěno ručně · Vybráno z mapy · Mapa (OpenStreetMap) · Převzato odjinud · Zdroj polohy neuveden (app) | Kdo vybral polohu místa na mapě. Podle něj aplikace řekne, jak je poloha jistá, a nakreslí plný, nebo obrysový bod. Výzkum dostane jen souřadnice, zdroj ne. |
| en | Identified by the research · Decided in the research · Placed by hand · Picked from the map · Map (OpenStreetMap) · Taken from elsewhere · Source of the location unknown (app) | Who picked a place's location on the map. By it the app says how sure the location is and draws a full or an outline point. The research gets only the coordinates, not the source. |
| de | Von der Forschung bestimmt · In der Forschung entschieden · Von Hand gesetzt · Aus der Karte gewählt · Karte (OpenStreetMap) · Von anderswo übernommen · Herkunft der Position unbekannt (app) | Wer die Position eines Ortes auf der Karte gewählt hat. Danach sagt die App, wie sicher die Position ist, und zeichnet einen vollen oder einen umrissenen Punkt. Die Forschung bekommt nur die Koordinaten, die Herkunft nicht. |
| pl | Ustalone przez badanie · Rozstrzygnięto w badaniu · Umieszczono ręcznie · Wybrano z mapy · Mapa (OpenStreetMap) · Przejęto z innego źródła · Źródło położenia nieznane (app) | Kto wybrał położenie miejsca na mapie. Według niego aplikacja mówi, jak pewne jest położenie, i rysuje punkt pełny albo konturowy. Badanie dostaje tylko współrzędne, źródła nie. |

- **Čísla:** [A6.5.9](cs/A6-views.md#A6.5.9), A6.5.1, A6.5.12, R4.3

<a id="suspicious-location"></a>
### Podezřelá poloha

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Podezřelá poloha (app) | Poloha, která do stromu nesedí: leží daleko od ostatních míst rodiny, záznam výzkumu jmenuje jinou faru nebo okres, je to ulice nebo část obce, nebo mapa našla víc obcí toho jména. Aplikace na ní nic nemění; člověk ji ponechá, změní, nebo dá prověřit výzkumu. |
| en | Suspicious location (app) | A location that does not fit the tree: it lies far from the family's other places, a research record names another parish or district, it is a street or part of a town, or the map found several towns of the name. The app changes nothing on it; a person keeps it, changes it or has the research check it. |
| de | Verdächtige Position (app) | Eine Position, die nicht in den Stammbaum passt: Sie liegt weit von den anderen Orten der Familie, ein Eintrag der Forschung nennt eine andere Pfarrei oder einen anderen Bezirk, sie ist eine Straße oder ein Ortsteil, oder die Karte fand mehrere Orte dieses Namens. Die App ändert nichts daran; der Mensch behält sie, ändert sie oder lässt sie von der Forschung prüfen. |
| pl | Podejrzane położenie (app) | Położenie, które nie pasuje do drzewa: leży daleko od innych miejsc rodziny, zapis badania wymienia inną parafię lub powiat, jest to ulica lub część miejscowości albo mapa znalazła kilka miejscowości o tej nazwie. Aplikacja nic w nim nie zmienia; człowiek je zostawia, zmienia albo zleca sprawdzenie badaniu. |

- **Čísla:** [R4.4.1](cs/R4-places.md#R4.4.1), A6.5.9, A6.5.10, A6.5.12, R4.4

<a id="not-found-by-the-map"></a>
### Mapa nenašla

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Mapa nenašla (app) | Místo, které mapa hledala podle názvu a nenašla. Strom si to pamatuje i po novém otevření, do výzkumu to nejde. Zmizí, když místo dostane polohu, přejmenuje se nebo se sloučí. |
| en | Not found by the map (app) | A place the map searched for by its name and did not find. The tree remembers it also after it is opened again; it does not go to the research. It disappears when the place gets a location, is renamed or merged. |
| de | Von der Karte nicht gefunden (app) | Ein Ort, den die Karte nach seinem Namen gesucht und nicht gefunden hat. Der Stammbaum merkt es sich auch nach dem erneuten Öffnen; zur Forschung geht es nicht. Es verschwindet, wenn der Ort eine Position bekommt, umbenannt oder zusammengeführt wird. |
| pl | Mapa nie znalazła (app) | Miejsce, którego mapa szukała po nazwie i nie znalazła. Drzewo pamięta to także po ponownym otwarciu; do badania to nie trafia. Znika, gdy miejsce dostanie położenie, zmieni nazwę albo zostanie scalone. |

- **Čísla:** [A6.5.11](cs/A6-views.md#A6.5.11), A6.5.2, A6.5.10, R4.4

<a id="fact-reliability-in-outputs"></a>
### Spolehlivost údajů ve výstupech

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Spolehlivost údajů ve výstupech (Nastavení) · Spolehlivost údajů (přepínač výstupu) | Zda kniha, rodinné stránky, uložené HTML, stránka osoby a Dárek ukážou u údajů značku, kdo za hodnotou stojí, s legendou. Výchozí zapnuto; chráněná žijící osoba značku nemá. |
| en | Fact reliability in outputs (Settings) · Fact reliability (output switch) | Whether the book, the family pages, the saved HTML, the person page and the Gift show at the facts a mark of who stands behind the value, with a legend. On by default; a protected living person has no mark. |
| de | Verlässlichkeit der Angaben in Ausgaben (Einstellungen) · Verlässlichkeit der Angaben (Schalter der Ausgabe) | Ob Buch, Familienseiten, gespeichertes HTML, Personenseite und Geschenk bei den Angaben eine Marke zeigen, wer hinter dem Wert steht, mit Legende. Standardmäßig an; eine geschützte lebende Person hat keine Marke. |
| pl | Wiarygodność danych w wynikach (Ustawienia) · Wiarygodność danych (przełącznik wyniku) | Czy książka, strony rodzinne, zapisany HTML, strona osoby i Prezent pokażą przy danych oznaczenie, kto stoi za wartością, z legendą. Domyślnie włączone; chroniona żyjąca osoba nie ma oznaczenia. |

- **Genealogicky:** hodnocení důkazu u údaje (evidence analysis) ve výstupu.
- **Čísla:** [S7.11](cs/S7-reliability-and-verification.md#S7.11), S7.11.1, S7.11.2, A7.4, A7.6, A7.7, A7.9.3

<a id="backed-by-sources"></a>
### Doloženo prameny

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Doloženo prameny · Bez pramene | Značka údaje ve stromu, který nezná svůj původ a má prameny: údaj cituje pramen stromu, nebo ne. Údaj s krokem ověření nebo potvrzení má značku toho kroku. |
| en | Backed by sources · No source | The mark of a fact in a tree that does not know its origin and has sources: the fact cites a source of the tree, or not. A fact with a step of verification or confirmation has the mark of that step. |
| de | Durch Quellen belegt · Ohne Quelle | Die Marke einer Angabe in einem Baum, der seine Herkunft nicht kennt und Quellen hat: die Angabe zitiert eine Quelle des Baums oder nicht. Eine Angabe mit einem Schritt der Prüfung oder Bestätigung hat die Marke dieses Schritts. |
| pl | Udokumentowane źródłami · Bez źródła | Oznaczenie danej w drzewie, które nie zna swojego pochodzenia i ma źródła: dana cytuje źródło drzewa albo nie. Dana z krokiem weryfikacji lub potwierdzenia ma oznaczenie tego kroku. |

- **Čísla:** [S7.1](cs/S7-reliability-and-verification.md#S7.1), S7.11, A13.7

<a id="how-the-facts-are-backed"></a>
### Doložení údajů

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Doložení údajů (Statistiky, stránka osoby) · Jak číst knihu (kniha) | Kolik údajů osob je na které úrovni spolehlivosti a kolik má pramen. Okno Statistik, CSV a tabulka v knize počítají stejně: bez chráněných žijících. |
| en | How the facts are backed (Statistics, person page) · How to read this book (book) | How many facts of people are at which level of reliability and how many have a source. The Statistics window, the CSV and the table in the book count the same: without protected living people. |
| de | Belege der Angaben (Statistik, Personenseite) · So liest man dieses Buch (Buch) | Wie viele Angaben von Personen auf welcher Stufe der Verlässlichkeit sind und wie viele eine Quelle haben. Das Fenster Statistik, die CSV und die Tabelle im Buch zählen gleich: ohne geschützte Lebende. |
| pl | Udokumentowanie danych (Statystyki, strona osoby) · Jak czytać tę książkę (książka) | Ile danych osób jest na którym poziomie wiarygodności i ile ma źródło. Okno Statystyk, CSV i tabela w książce liczą tak samo: bez chronionych żyjących. |

- **Čísla:** [A13.7](cs/A13-tree-statistics.md#A13.7), S7.11.1, A7.6

<a id="another-house"></a>
### Jiný dům

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Je to jiný dům… (aplikace) · Odlišeno člověkem (výzkum) | Slovo člověka, že dva zápisy nejsou tentýž dům (oddělení). Platí v aplikaci i ve výzkumu: výzkum takové domy nikdy nespojí a přečíslování mezi nimi nenavrhne. |
| en | It is a different house… (app) · Told apart by the person (research) | A person's word that two entries are not the same house (separation). It holds in the app and in the research: the research never joins such houses and proposes no renumbering between them. |
| de | Es ist ein anderes Haus… (App) · Von der Person unterschieden (Forschung) | Das Wort eines Menschen, dass zwei Einträge nicht dasselbe Haus sind (Trennung). Es gilt in der App und in der Forschung: die Forschung verbindet solche Häuser nie und schlägt keine Umnummerierung zwischen ihnen vor. |
| pl | To inny dom… (aplikacja) · Rozróżnione przez osobę (badanie) | Słowo człowieka, że dwa zapisy nie są tym samym domem (rozdzielenie). Obowiązuje w aplikacji i w badaniu: badanie nigdy nie połączy takich domów i nie zaproponuje przenumerowania między nimi. |

- **Čísla:** [S10.15](cs/S10-houses.md#S10.15), S10.1.2, S10.12

<a id="house-story"></a>
### Vyprávění o domě

| Jazyk | Termín | Definice |
|---|---|---|
| cs | vyprávění o domě · Napsat vyprávění o domě · oddíl Vyprávění | Souvislý text agenta o domě pro rodinu: držitelé a rodiny přes generace, co se s domem dělo, čísla v čase, poloha a podoba. Jen z toho, co výzkum o domě zjistil; koncept, dokud ho neschválí člověk. Výstupy dají vyprávění celé, schválené i koncept, bez štítku; kniha a stránky rodu s vypnutým přepínačem Vyprávění o domech se žijícími osobami vynechají vyprávění, ve kterém vystupuje žijící osoba; dar vyprávění o domech nenese. |
| en | story of the house · Write the story of the house · Story section | The agent's continuous text about a house for the family: holders and families over generations, what happened to the house, numbers over time, location and look. Only from what the research found about the house; a draft until a person approves it. Outputs give the story whole, approved or a draft, without the tag; with the switch Stories of houses with living people off, the book and the family pages leave out a story in which a living person appears; the gift carries no stories of houses. |
| de | Erzählung über das Haus · Erzählung über das Haus schreiben · Abschnitt Erzählung | Der zusammenhängende Text des Agenten über ein Haus für die Familie: Besitzer und Familien über Generationen, was mit dem Haus geschah, Nummern im Lauf der Zeit, Lage und Aussehen. Nur aus dem, was die Forschung über das Haus herausgefunden hat; ein Entwurf, bis ein Mensch ihn freigibt. Ausgaben geben die Erzählung ganz, freigegeben oder als Entwurf, ohne Etikett; bei ausgeschaltetem Schalter Erzählungen über Häuser mit lebenden Personen lassen Buch und Familienseiten eine Erzählung weg, in der eine lebende Person vorkommt; das Geschenk enthält keine Erzählungen über Häuser. |
| pl | opowieść o domu · Napisz opowieść o domu · sekcja Opowieść | Ciągły tekst agenta o domu dla rodziny: właściciele i rodziny przez pokolenia, co działo się z domem, numery w czasie, położenie i wygląd. Tylko z tego, co badanie ustaliło o domu; szkic, dopóki człowiek go nie zatwierdzi. Eksporty podają opowieść w całości, zatwierdzoną albo szkic, bez etykiety; przy wyłączonym przełączniku Opowieści o domach z żyjącymi osobami księga i strony rodu pomijają opowieść, w której występuje żyjąca osoba; prezent nie zawiera opowieści o domach. |

- **Čísla:** [S10.14](cs/S10-houses.md#S10.14), S10.14.1, S10.14.2, R6.3.2, A7.4, A7.5

<a id="record-excerpt"></a>
### Výřez zápisu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Výřez zápisu (app) | Obrázek jen toho zápisu, ne celé strany. V aplikaci nejvýš dva u pramene, JPEG do 1200 px; výzkum zapisuje až tři. |
| en | Excerpt of the entry (app) | An image of only that entry, not the whole page. In the app at most two per source, JPEG up to 1200 px; the research writes up to three. |
| de | Ausschnitt des Eintrags (app) | Ein Bild nur dieses Eintrags, nicht der ganzen Seite. In der App höchstens zwei bei einer Quelle, JPEG bis 1200 px; die Forschung schreibt bis zu drei. |
| pl | Wycinek zapisu (app) | Obraz tylko tego zapisu, nie całej strony. W aplikacji najwyżej dwa przy źródle, JPEG do 1200 px; badanie zapisuje do trzech. |

- **Čísla:** [A3.3](cs/A3-evidence-in-the-app.md#A3.3), [R3.4](cs/R3-verification-and-citation.md#R3.4), R8.6

<a id="output-for-oneself"></a>
### Výstup pro sebe

| Jazyk | Termín | Definice |
|---|---|---|
| cs | výstup pro sebe | Záloha, přenos nebo soubor pro vlastní program (záloha JSON, Zálohy, GEDCOM Zpět do, `output/tree.ged`, `strom pack`): nese plná data i žijících a řekne to větou „Obsahuje všechny údaje žijících osob – pro vlastní zálohu nebo přenos, ne ke sdílení.“ |
| en | output for oneself | A backup, a transfer or a file for one’s own genealogy program (also `output/tree.ged` and `strom pack` of the research): carries full details, of the living too, and says so: “Contains all details of living people – for an own backup or transfer, not for sharing.” |
| de | Ausgabe für sich selbst | Eine Sicherung, eine Übertragung oder eine Datei für das eigene Genealogieprogramm (auch `output/tree.ged` und `strom pack` der Forschung): trägt alle Angaben, auch der Lebenden, und sagt es: „Enthält alle Angaben zu lebenden Personen – für die eigene Sicherung oder Übertragung, nicht zum Weitergeben.“ |
| pl | wynik dla siebie | Kopia zapasowa, przeniesienie lub plik do własnego programu genealogicznego (także `output/tree.ged` i `strom pack` badania): zawiera pełne dane, także osób żyjących, i mówi to jednym zdaniem. |

- **Čísla:** [S11.5](cs/S11-protecting-living-people.md#S11.5)

<a id="research-not-running"></a>
### Výzkum neběží

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Výzkum neběží | Most výzkumu neodpovídá. Strom jde dál upravovat, úpravy počkají a pošlou se po spuštění výzkumu. |
| en | The research isn't running | The research's bridge does not answer. The tree can still be edited; edits wait and are sent after the research starts. |
| de | Die Forschung läuft nicht | Die Brücke der Forschung antwortet nicht. Der Stammbaum lässt sich weiter bearbeiten; die Änderungen warten und werden nach dem Start der Forschung gesendet. |
| pl | Badanie nie działa | Most badania nie odpowiada. Drzewo można dalej edytować, zmiany poczekają i zostaną wysłane po uruchomieniu badania. |

- **Čísla:** [S1.5](cs/S1-connecting-app-and-research.md#S1.5), S2.2

<a id="phone-page"></a>
### Výzkum Strom (stránka telefonu)

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Výzkum Strom | Stránka, kterou výzkum z počítače posílá do prohlížeče spárovaného telefonu: stav výzkumu jen ke čtení a posílání fotek. Není to aplikace Strom. |
| en | Strom research | The page the research on the computer serves to the browser of a paired phone: the research's state read-only and sending photos. It is not the Strom app. |
| de | Strom-Forschung | Die Seite, die die Forschung vom Computer an den Browser eines gekoppelten Telefons sendet: der Stand der Forschung nur zum Lesen und das Senden von Fotos. Sie ist nicht die Strom-App. |
| pl | Badania Strom | Strona, którą badanie z komputera wysyła do przeglądarki sparowanego telefonu: stan badania tylko do odczytu i wysyłanie zdjęć. To nie jest aplikacja Strom. |

- **Čísla:** [S5.3](cs/S5-phone.md#S5.3), S5.3.1, S5.4, S5.5, S5.7

<a id="send-refused"></a>
### Výzkum úpravy nepřijal

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Výzkum úpravy nepřijal | Výzkum poslání odmítl celé (velikost, jiný výzkum, cizí rodokmen, prázdný strom). Úpravy zůstávají v aplikaci. |
| en | The research didn't accept the changes | The research refused a send as a whole (size, another research, a foreign family tree, an empty tree). The edits stay in the app. |
| de | Die Forschung hat die Änderungen nicht angenommen | Die Forschung hat ein Senden als Ganzes abgelehnt (Größe, eine andere Forschung, ein fremder Stammbaum, ein leerer Stammbaum). Die Änderungen bleiben in der App. |
| pl | Badanie nie przyjęło zmian | Badanie odrzuciło wysłanie w całości (rozmiar, inne badanie, cudze drzewo genealogiczne, puste drzewo). Zmiany zostają w aplikacji. |

- **Čísla:** [S2.5](cs/S2-edits-from-the-app.md#S2.5)

<a id="research-off-mark"></a>
### Výzkum vypnutý (značka)

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Výzkum vypnutý · Zapnout | Značka u okna, kterému chybí část od výzkumu, protože výzkum neběží. Na počítači s výzkumem ho zapne a okno se doplní; kde to nejde, řekne proč. |
| en | Research off · Switch on | A mark at a window that misses the part from the research because the research is not running. On the computer with the research it switches it on and the window fills in; where that is not possible, it says why. |
| de | Forschung aus · Einschalten | Eine Markierung an einem Fenster, dem der Teil von der Forschung fehlt, weil die Forschung nicht läuft. Am Computer mit der Forschung schaltet sie sie ein und das Fenster ergänzt sich; wo das nicht geht, sagt sie warum. |
| pl | Badanie wyłączone · Włącz | Znacznik przy oknie, któremu brakuje części z badania, bo badanie nie działa. Na komputerze z badaniem włącza je i okno się uzupełnia; gdzie się nie da, mówi dlaczego. |

- **Čísla:** [S1.11](cs/S1-connecting-app-and-research.md#S1.11), S1.11.1, S1.11.2, S1.11.3, S1.9

<a id="fan-appearance"></a>
### Vzhled vějíře

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Vzhled (app) · Vzhled vějíře · Vzhled plakátu | Styl vějíře (Barevný, Pastelový, Starobylý, Černobílý), barvy rodů, text ve výsečích a portréty. Výchozí v Nastavení, aktuální v panelu do zavření aplikace, plakát jen pro jeden výstup; strom se tím nemění. |
| en | Appearance (app) · Fan appearance · Poster appearance | The fan's style (Colour, Pastel, Antique, Black and white), family line colours, the text in the sectors and portraits. The default in Settings, the current one in the panel until the app closes, the poster's for one output only; the tree does not change. |
| de | Darstellung (app) · Darstellung des Fächers · Darstellung des Posters | Stil des Fächers (Farbig, Pastell, Antik, Schwarzweiß), Farben der Stammlinien, Text in den Segmenten und Porträts. Standard in den Einstellungen, aktuell im Bereich bis zum Schließen der App, beim Poster nur für eine Ausgabe; der Stammbaum ändert sich nicht. |
| pl | Wygląd (app) · Wygląd wachlarza · Wygląd plakatu | Styl wachlarza (Kolorowy, Pastelowy, Dawny, Czarno-biały), kolory rodów, tekst w wycinkach i portrety. Domyślny w Ustawieniach, bieżący w panelu do zamknięcia aplikacji, plakatu tylko dla jednego wydruku; drzewo się nie zmienia. |

- **Čísla:** [A6.4.2](cs/A6-views.md#A6.4.2), A6.4.3

<a id="story-basis"></a>
### Z čeho text vychází

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Z čeho text vychází (N) (app) | Sbalený oddíl pod vyprávěním: prameny vyprávění bez duplicit (webová adresa jako odkaz), fakta, ze kterých text vychází, a poznámka autora. N je počet pramenů. |
| en | What the text is based on (N) (app) | A folded section under a story: the story's sources without duplicates (a web address as a link), the facts the text is based on and the author's note. N is the number of sources. |
| de | Grundlage des Textes (N) (app) | Ein eingeklappter Abschnitt unter einer Erzählung: die Quellen der Erzählung ohne Doppelungen (eine Webadresse als Link), die Fakten, auf denen der Text beruht, und die Anmerkung des Autors. N ist die Zahl der Quellen. |
| pl | Na czym opiera się tekst (N) (app) | Zwinięta sekcja pod opowieścią: źródła opowieści bez powtórzeń (adres internetowy jako link), fakty, na których opiera się tekst, i notatka autora. N to liczba źródeł. |

- **Čísla:** [A3.6](cs/A3-evidence-in-the-app.md#A3.6), R3.9

<a id="from-family-tree"></a>
### Z rodokmenu

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Z rodokmenu | Značka spolehlivosti údaje převzatého z rodokmenu jiného programu, který nikdo neověřil ani nezměnil; platí, dokud má údaj hodnotu ze souboru. Ve stromu výzkumu ji má i údaj bez stupně jistoty z rodokmenu z aplikace Strom, který výzkum převzal a nikdo ho nezměnil. |
| en | From family tree | The reliability mark of a fact taken from another program's family tree that nobody verified or changed; it holds while the fact has the file's value. In a research tree, a fact without a degree of certainty from a family tree from the Strom app, taken in by the research and changed by nobody, has it too. |
| de | Aus dem Stammbaum | Die Zuverlässigkeitsmarke einer Angabe aus dem Stammbaum eines anderen Programms, die niemand geprüft oder geändert hat; sie gilt, solange die Angabe den Wert aus der Datei hat. In einem Forschungsbaum trägt sie auch eine Angabe ohne Sicherheitsgrad aus einem Stammbaum aus der App Strom, den die Forschung übernommen hat und die niemand geändert hat. |
| pl | Z drzewa | Znacznik wiarygodności danej przejętej z drzewa innego programu, której nikt nie sprawdził ani nie zmienił; obowiązuje, dopóki dana ma wartość z pliku. W drzewie badania ma go też dana bez stopnia pewności z drzewa z aplikacji Strom, które badanie przejęło, jeśli nikt jej nie zmienił. |

- **Čísla:** [S6.2](cs/S6-tree-from-another-program.md#S6.2), S6.3, S6.10, S7.1, S7.2

<a id="placeholder-person"></a>
### Zástupná osoba

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Zástupná osoba | Osoba bez jména i příjmení („?“), kterou aplikace doplní za chybějícího rodiče nebo přebere ze souboru. Při sloučení se nepáruje. |
| en | Placeholder person | A person without a first name or a surname ("?") whom the app adds for a missing parent or takes over from the file. Not matched when merging. |
| de | Platzhalterperson | Eine Person ohne Vor- und Nachnamen („?“), die die App für einen fehlenden Elternteil ergänzt oder aus der Datei übernimmt. Beim Zusammenführen wird sie nicht abgeglichen. |
| pl | Osoba zastępcza | Osoba bez imienia i nazwiska („?”), którą aplikacja dodaje za brakującego rodzica albo przejmuje z pliku. Przy scalaniu się jej nie paruje. |

- **Čísla:** [A2.1.1](cs/A2-loading-a-family-tree.md#A2.1.1), A2.3, A2.5, A8.2

<a id="file-of-a-source"></a>
### Zdroj pramene

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Zdroj pramene (app) · `uses.of` (most) | Soubor, ze kterého výzkum udělal pramen. Je zařazený přes pramen: třídění ho nepošle a **Kde je použit** ukáže prameny první. |
| en | File of a source (app) · `uses.of` (bridge) | A file the research made a source of. It is sorted through the source: sorting does not send it and **Where used** shows the sources first. |
| de | Datei einer Quelle (app) · `uses.of` (Brücke) | Eine Datei, aus der die Forschung eine Quelle gemacht hat. Sie ist über die Quelle eingeordnet: das Sortieren sendet sie nicht, und **Wo verwendet** zeigt die Quellen zuerst. |
| pl | Plik źródła (app) · `uses.of` (most) | Plik, z którego badanie zrobiło źródło. Jest uporządkowany przez źródło: porządkowanie go nie wyśle, a **Gdzie użyto** pokazuje źródła jako pierwsze. |

- **Čísla:** [A3.5.14](cs/A3-evidence-in-the-app.md#A3.5.14), A3.5.3, A3.5.11, A3.5.17, R11.5.4

<a id="retry-with-the-agent"></a>
### Zkusit znovu přes agenta

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Zkusit znovu přes agenta (app) · Vrátit agentovi (terminal) · `strom task wake --retry` | Vrácení úkolu, který čeká na snímky archivu jen přes prohlížeč, zpět agentovi, když překážka prohlížeče pominula. Nic se nezapíše jako odpověď člověka, úkol jde hned na řadu; vrací jen člověk, jeden úkol nejvýš 3× za 24 hodin. |
| en | Retry with the agent (app) · Return to the agent (terminal) · `strom task wake --retry` | Returning a task that waits for images of an archive reached only through a browser back to the agent once the obstacle of the browser is gone. Nothing is written as the person's answer, the task goes first in the queue; only a person returns it, one task at most 3 times in 24 hours. |
| de | Erneut über den Agenten versuchen (app) · An den Agenten zurückgeben (terminal) · `strom task wake --retry` | Die Rückgabe einer Aufgabe, die auf Bilder eines Archivs nur über den Browser wartet, an den Agenten, sobald das Hindernis des Browsers weg ist. Nichts wird als Antwort des Menschen geschrieben, die Aufgabe kommt sofort an die Reihe; zurückgeben kann nur der Mensch, eine Aufgabe höchstens 3× in 24 Stunden. |
| pl | Spróbuj ponownie przez agenta (app) · Zwrócić agentowi (terminal) · `strom task wake --retry` | Zwrot agentowi zadania, które czeka na skany archiwum dostępnego tylko przez przeglądarkę, gdy przeszkoda przeglądarki minęła. Nic nie zapisuje się jako odpowiedź człowieka, zadanie trafia od razu na początek kolejki; zwraca tylko człowiek, jedno zadanie najwyżej 3× w ciągu 24 godzin. |

- **Čísla:** [S4.4.14](cs/S4-research-from-the-app.md#S4.4.14), R6.7.3, R6.6, R2.2, R9.8.1

<a id="lineage-markers"></a>
### Značení linií

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Značení linií | Značka na kartě osoby, která říká její linii vůči zaměřené osobě: otcovská (modrá), mateřská (růžová), potomci (okrová). Není to linie výzkumu. |
| en | Lineage markers | A marker on a person's card that says their lineage relative to the focused person: paternal (blue), maternal (pink), descendants (ochre). Not a line of the research. |
| de | Linienmarkierung | Eine Markierung auf der Karte einer Person, die ihre Linie relativ zur fokussierten Person angibt: väterlich (blau), mütterlich (rosa), Nachkommen (ocker). Keine Linie der Forschung. |
| pl | Oznaczenie linii | Znak na karcie osoby, który mówi o jej linii względem wybranej osoby: ojcowska (niebieska), matczyna (różowa), potomkowie (ochra). To nie linia badania. |

- **Čísla:** [A6.1.5](cs/A6-views.md#A6.1.5), A6.3, A6.4, A6.7.2

<a id="surname-display"></a>
### Zobrazení příjmení

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Zobrazení příjmení | Nastavení, zda karty a jména ukazují rodné příjmení, příjmení po sňatku s rodným, nebo jen příjmení po sňatku. |
| en | Surname display | A setting whether cards and names show the birth surname, the married surname with the birth one, or only the married surname. |
| de | Nachname anzeigen | Eine Einstellung, ob Karten und Namen den Geburtsnamen, den Ehenamen mit dem Geburtsnamen oder nur den Ehenamen zeigen. |
| pl | Wyświetlanie nazwiska | Ustawienie, czy karty i imiona pokazują nazwisko rodowe, nazwisko po ślubie z rodowym, czy tylko nazwisko po ślubie. |

- **Čísla:** [A4.6](cs/A4-surnames-and-families.md#A4.6)

<a id="back-to-program"></a>
### Zpět do {program}

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Zpět do {program} | Účel exportu GEDCOM pro vlastní rodopisný program: plná data, prameny a citace, původní označení záznamů a ID programu. |
| en | Back to {program} | A purpose of the GEDCOM export for one's own genealogy program: full data, sources and citations, the original record identifiers and the program's IDs. |
| de | Zurück zu {program} | Ein Zweck des GEDCOM-Exports für das eigene Genealogieprogramm: vollständige Daten, Quellen und Zitate, ursprüngliche Datensatzkennungen und die IDs des Programms. |
| pl | Z powrotem do {program} | Cel eksportu GEDCOM dla własnego programu genealogicznego: pełne dane, źródła i cytowania, pierwotne oznaczenia rekordów i identyfikatory programu. |

- **Čísla:** [S6.6](cs/S6-tree-from-another-program.md#S6.6), S6.4, A7.2

<a id="living-person"></a>
### Žijící osoba

| Jazyk | Termín | Definice |
|---|---|---|
| cs | Žijící osoba | Osoba, kterou aplikace i výzkum pro ochranu ve výstupech považují za žijící: bez ručního Zemřel/a a bez záznamu úmrtí, pohřbu či kremace, s nejpozdějším možným narozením před méně než 110 lety, nebo bez jakéhokoli vodítka k roku narození. |
| en | Living person | A person the app and the research treat as living for the protection in outputs: without a manual Deceased and without a record of death, burial or cremation, with the latest possible birth less than 110 years ago, or without any clue to the year of birth. |
| de | Lebende Person | Eine Person, die App und Forschung für den Schutz in Ausgaben als lebend ansehen: ohne manuelles Verstorben und ohne Eintrag zu Tod, Beerdigung oder Einäscherung, mit der spätestmöglichen Geburt vor weniger als 110 Jahren oder ohne jeden Anhaltspunkt zum Geburtsjahr. |
| pl | Osoba żyjąca | Osoba, którą aplikacja i badanie na potrzeby ochrony w wynikach uważają za żyjącą: bez ręcznego Nie żyje i bez zapisu o śmierci, pogrzebie lub kremacji, z najpóźniejszym możliwym urodzeniem mniej niż 110 lat temu albo bez żadnej wskazówki co do roku urodzenia. |

- **Čísla:** [S11.1](cs/S11-protecting-living-people.md#S11.1)
