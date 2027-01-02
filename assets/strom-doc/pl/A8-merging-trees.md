<a id="A8"></a>
# A8 Scalanie drzew

Jak aplikacja Strom scala dwa drzewa genealogiczne: plik GEDCOM z drzewem, dwa drzewa albo widok z drzewem. Opisuje
aplikację 3.21.2; zmiany z nowszej wersji mają przy sobie jej numer. Od aplikacji 3.32.0 każde scalenie prowadzi
kreator **Scalanie drzew** ([A8.5](#A8.5) do [A8.13](#A8.13)), a łączenie drzew oferuje **Zmień strukturę…**
([A14.5](A14-trees-and-structure.md#A14.5)). Scalenie zduplikowanej osoby wewnątrz jednego drzewa to inna sprawa
([A5.6](A5-tree-check.md#A5.6)).

<a id="A8.1"></a>
## A8.1 Scalenie zawsze zakłada nowe drzewo

Nie obowiązuje od aplikacji 3.32.0, zastępuje ją [A8.5](#A8.5): kreator zapisuje do wybranego drzewa albo zakłada nowe.

Wynik scalenia zapisuje się jako **nowe drzewo**. Oba pierwotne drzewa i plik zostają bez zmian.

| Skąd | Obsługa |
|---|---|
| plik GEDCOM | **Import → Import GEDCOM → Scal z istniejącym** |
| inne drzewo | zarządzanie drzewami, przy drzewie **Scal drzewo** → **Wybierz drzewo docelowe** → **Rozpocznij scalanie** |
| osoby właśnie wyświetlone w widoku | **Scal ten widok z…** i wybór innego drzewa |

- Przed zapisem aplikacja pyta o **Nazwa scalonego drzewa:** (domyślnie „cel + źródło”). Po scaleniu pokazuje liczbę
  scalonych i dodanych osób i proponuje przełączenie na nowe drzewo.
- **Granice:** pustego widoku nie da się scalić; widok scala się tylko z innym drzewem.
- **Obowiązuje od:** aplikacja 1.0.0; Scal ten widok z… aplikacja 1.19.0

<!-- zdroj: app:src/merge/ui.ts:1421 newTreeNamePrompt, :1447 TreeManager.createTree · src/ui/merge-ui.ts:595 mergeViewInto · strings.ts merge.newTreeNamePrompt, merge.switchToNewTree, merge.mergeViewInto, merge.mergeViewEmpty, merge.mergeViewNoTarget, treeManager.mergeSourceTree, treeManager.selectTargetTree, treeManager.startMerge, importDialog.mergeExisting · git v1.19.0 (cf43bde) -->

<a id="A8.2"></a>
## A8.2 Łączenie osób w pary

Aplikacja dla każdej osoby ze scalanego źródła szuka osoby w drzewie docelowym i parze nadaje wynik dopasowania.

- Wynik liczy się z podobieństwa imienia i nazwiska, daty i miejsca urodzenia, daty zgonu oraz ze zgodności rodziców
  i partnerów. Płeć nie może być sprzeczna.
- **Wysoka** to dopasowanie 85 i więcej, **Średnia** 55 i więcej, w przeciwnym razie **Niska**. Osoba bez
  dopasowania jest **Nowa**.
- Kreator podaje przy dopasowaniu powód (na przykład „Imię i nazwisko oraz rok urodzenia”, „Dziecko dopasowanej
  osoby”).
- **Granice:** osób zastępczych (puste miejsce dla nieznanego rodzica) nie łączy się w pary. Osoba bez imienia
  połączona w parę przez krewnego idzie zawsze do sprawdzenia.
- **Obowiązuje od:** aplikacja 1.0.0
- **Od aplikacji 3.26.0:** osoby paruje się także według identyfikatora programu (`_UID` = `UID`, `_FSFTID` = `EXID`
  z adresem familysearch.org), z powodem **Ten sam identyfikator w pliku**. Takie dopasowanie jest pewne tylko przy
  podobnym imieniu i nazwisku, płci nie mężczyzna wobec kobiety, latach urodzenia najwyżej 3 od siebie i bez różnego
  globalnego identyfikatora; w przeciwnym razie to propozycja z wynikiem najwyżej 79. Oznaczenie rekordu i `RIN` dodają
  do zgodności imion i nazwisk 25 punktów tylko przy plikach tego samego programu. Rodzin według identyfikatora się nie
  paruje ([S6.7](S6-tree-from-another-program.md#S6.7)).
- **Od aplikacji 3.27.0:** identyfikator programu (`_UID`, `UID`, `_FSFTID`, `AFN`, `EXID`), który w drzewie
  ma więcej niż jedna osoba, nie mówi, która to jest: sam dopasowania nie tworzy, tylko je proponuje.
- **Od aplikacji 3.32.0:** para z wynikiem 80 i więcej łączy się z góry, przy niższym wyniku rozstrzyga człowiek;
  osoba bez dopasowania jest nowa ([A8.7](#A8.7)). Oznaczenia **Wysoka**, **Średnia** i **Niska** już się nie
  pokazują. W aplikacji nowszej niż 3.41.0 kreator nie pokazuje też wyniku, tylko co jest zgodne i co się różni.
- **Aplikacja nowsza niż 3.41.0:** osoba o tym samym imieniu i nazwisku i tych samych danych, ale innej płci, jest
  proponowana jako para. Taka para nigdy nie łączy się sama ([A8.7](#A8.7)).

<!-- zdroj: app:src/merge/matching.ts:318 findMatches, :781 (85 high, 55 medium), :790 calculateMatchScore, :618 UNKNOWN_NAME_MATCH_SCORE · strings.ts merge.highConfidence, merge.mediumConfidence, merge.lowConfidence, merge.matchReasons · 3.27.0: app:b5595ca1 src/merge/matching.ts idNamesSeveral (víc osob stromu se stejným silným ID → jen idCandidate), findDirectMatches · src/merge/id-match.ts STRONG_TAGS · CHANGELOG.cs.md 3.27.0 · spec 066 K3.2 -->

<a id="A8.3"></a>
## A8.3 Co rozstrzyga człowiek

Kreator **Scalanie danych** pokazuje dopasowania, konflikty i nowe osoby. Każde dopasowanie można rozstrzygnąć.

| Opcja | Co dzieje się z osobą ze źródła |
|---|---|
| **Potwierdź** | scala się z osobą drzewa |
| **Odrzuć** | zostaje dodana jako nowa osoba |
| **Pomiń** | nie zostaje przeniesiona wcale |
| **Przypisz do istniejącej** | scala się z ręcznie wybraną osobą |

- Nierozstrzygnięte dopasowanie z wynikiem 50 i więcej przy scaleniu potwierdza się samo; nierozstrzygnięte poniżej
  50 zostaje dodane jako nowa osoba. Jeśli zostają nierozstrzygnięte niepewne dopasowania, aplikacja pyta przed
  scaleniem.
- **Tylko uzupełnianie istniejących osób (bez dodawania nowych)** uzupełnia osoby połączone w pary i nie dodaje żadnej
  nowej osoby.
- Dana, którą obie strony mają inaczej, to konflikt: **Zachowaj istniejące** lub **Użyj z importu**; dokładniejsza
  data lub pełniejsza wartość jest **proponowana**. Przy parze rozstrzyga się tak stan relacji, datę i miejsce ślubu
  i datę końca. Dana tylko po jednej stronie zostaje uzupełniona.
- Rozpoczęte scalanie można przy zamknięciu **Zapisz na później**; wraca jako **Niedokończone scalania**.
- **Obowiązuje od:** aplikacja 1.0.0; konflikty pary aplikacja 3.0.0; Pomiń i Tylko uzupełnianie istniejących osób
  aplikacja 1.19.0
- **Od aplikacji 3.26.0:** nierozstrzygnięte dopasowanie potwierdza się samo dopiero od wyniku 80 (w kreatorze
  z góry potwierdzone, ✓). Dopasowanie 50–79 jest tylko proponowane (?) i bez decyzji człowieka zostaje dodane jako
  nowa osoba: zdublowaną osobę można scalić później, błędnego scalenia cofnąć się nie da.
- **Od aplikacji 3.32.0:** rozstrzyga się w kreatorze: pary w kroku **Te same osoby** ([A8.7](#A8.7)), różniące się
  dane w kroku **Co obowiązuje** ([A8.9](#A8.9)). Miejsce opcji **Potwierdź**, **Odrzuć**, **Pomiń** i **Tylko
  uzupełnianie istniejących osób** zajmują **Tak, ta sama osoba**, **Nie, inna osoba**, **Nie dodawaj** i zakres
  **Tylko uzupełnij istniejące**. Ponadto obowiązuje:
  - para z wynikiem poniżej 80 nie połączy się bez decyzji człowieka; pozostałe nierozstrzygnięte można naraz dodać
    jako nowe albo pominąć ([A8.7](#A8.7)). Każda osoba importu kończy dokładnie raz: połączona, dodana albo pominięta
    wyraźnym wyborem;
  - propozycja importu jest tylko radą: różniąca się dana bez wyboru człowieka zostawia wartość drzewa;
  - scalenie, przy którym coś by się zgubiło, nie zapisuje się: przed zapisem sprawdza się sumy osób, par, powiązań,
    źródeł, zdjęć i plików oraz odwołania; gdy się nie zgadzają, mówi „Sumy się nie zgadzają: nic nie zapisano.” i co
    się nie zgadza;
  - źródło importu z identyfikatorem, który drzewo ma już dla innego źródła, przychodzi jako nowe źródło;
  - sukces zgłasza się dopiero po rzeczywistym zapisie do pamięci.

<!-- zdroj: app:src/merge/executor.ts:78 AUTO_CONFIRM_SCORE, :110 detectPartnershipConflicts, :302 toAdd (updateOnly, skip, reject), :792 mergePersonData · src/merge/ui.ts:1408 pendingGate · strings.ts merge.confirm, merge.reject, merge.skip, merge.manualMatch, merge.updateOnlyLabel, merge.keepExisting, merge.useImport, merge.suggestedPrecise, merge.partnershipFields, merge.closeSave, merge.pendingMerges · git v3.0.0 (2218cea), v1.19.0 (cf43bde) -->

<a id="A8.4"></a>
## A8.4 Co przechodzi z drzewem

Poza osobami i relacjami scala się też listy, które należą do całego drzewa.

- **Źródła:** to samo źródło (ta sama sygnatura, w przeciwnym razie ten sam opis) się nie podwaja; cytaty przechodzą
  na zachowane źródło, a brakująca transkrypcja i data zostają uzupełnione.
- **Od aplikacji 3.27.0:** źródło, które od zachowanego różni się tylko domyślną wiarygodnością, jest tym samym
  źródłem i się nie podwaja; przeniesione cytaty zachowują swoją wiarygodność
  ([A2.6.1](A2-loading-a-family-tree.md#A2.6.1)). Inna data zapisu albo inne wiersze cytatu nadal dają osobne źródło.
- **Miejsca:** współrzędne, rekordy miejsc i inne nazwy miejsc się ujednolica; gdzie oba drzewa znają to samo
  miejsce, obowiązuje drzewo docelowe.
- **Formy nazwiska** ([A4.5](A4-surnames-and-families.md#A4.5)) się ujednolica; grupy, które się nakładają, się łączy.
- Nowe drzewo zaczyna bez domyślnej osoby i widoku ([A6.1.1](A6-views.md#A6.1.1)).
- Aplikacja przed scaleniem mówi, ile problemów kontroli mają oba drzewa, a po scaleniu proponuje kontrolę, gdy
  scalenie przyniosło nowe ([A5](A5-tree-check.md)).
- **Granice:** ponowny import pliku badania do drzewa badania omawia [S1](S1-connecting-app-and-research.md).
- **Obowiązuje od:** aplikacja 1.0.0; zgłaszanie problemów kontroli aplikacja 1.19.0
- **Od aplikacji 3.26.0:** notatki osoby, relacji i źródła przy scaleniu się nie podwajają. Przed scaleniem zapisuje
  się kopia zapasowa drzewa ([S6.5](S6-tree-from-another-program.md#S6.5)). Po scaleniu pliku innego programu aplikacja
  pokazuje kartę **Co dalej** ([S6.4](S6-tree-from-another-program.md#S6.4)). Ręczne scalenie dwóch osób
  ([A5.6](A5-tree-check.md#A5.6)) notatek nie łączy.
- **Od aplikacji 3.28.0:** wspólne wydarzenia ([A10.1](A10-shared-events.md#A10.1)) się nie podwajają: parują się
  z wydarzeniami drzewa docelowego i przejmują jego wspólne wydarzenie; własne wydarzenie „Census” paruje się ze
  spisem ludności. Podsumowanie „Wspólne wydarzenia: n połączono” ([A10.6](A10-shared-events.md#A10.6)).
- **Od aplikacji 3.32.0:**
  - kopię zapasową **Przed scaleniem** kreator robi ze wszystkich wejść i zawsze, także przy wyłączonych
    automatycznych kopiach zapasowych ([A8.10](#A8.10), [S6.5](S6-tree-from-another-program.md#S6.5));
  - rozpoczęte scalanie zapisane na później rozpoznaje, że drzewo w międzyczasie się zmieniło: propozycje zostają
    przeliczone, rozstrzygnięte pary zostają ([A8.5](#A8.5));
  - karta **Co dalej** pokazuje się tylko po scaleniu, które zakłada nowe drzewo; po scaleniu do istniejącego drzewa
    sprawdzanie danych jest w kroku **Gotowe** (**Sprawdź drzewo**, [A8.11](#A8.11));
  - drzewo pamięta zapis swoich scaleń (wersja danych 26); starsze wersje aplikacji otwierają takie drzewo tylko do
    odczytu.
- **Od aplikacji 3.33.0:** scalone drzewo aplikacji to import: dostaje własny zapis o imporcie (program **Strom**,
  nazwa drzewa lub pliku, dzień scalenia), a jego dane mają znacznik **Z drzewa**, nie ✓. Dane z własnego importu
  scalonego drzewa zachowują swój zapis; zmienione i potwierdzone dane ani dane drzewa docelowego znacznika nie
  dostają. **Cofnij** cofa zapis i znaczniki ([S6.10](S6-tree-from-another-program.md#S6.10)).

<!-- zdroj: app:src/merge/executor.ts:211 executeMerge (mergeSourceCatalogs, places, mergePlaceRecords, mergePlaceAliases, addSurnameGroup, delete defaultPersonId/defaultView) · src/merge/ui.ts countNewMergeIssues · strings.ts merge.preValidationWarning, merge.newIssues · git v1.19.0 (00e5d38) · 3.27.0: app:dde0151a src/merge/executor.ts sourceKey bez quality, takeCitationQuality, remapCitations; app:5721b016 unionCitations · 3.28.0: app:80c2ffb9 src/merge/* (shareId, Census ↔ census), strings.ts merge.sharedJoined · 3.33.0: app:46973902 src/merge/merged-import.ts, src/import-origin.ts · research:f19661bb (origin.import) -->

<a id="A8.5"></a>
## A8.5 Kreator Scalanie drzew

Każdy import drzewa genealogicznego do drzewa i każde scalenie dwóch drzew prowadzi jeden kreator. Pokazuje tylko te
kroki, w których jest coś do zrobienia. Do drzewa nic się nie zapisuje, dopóki zapis nie zostanie potwierdzony w kroku
**Podsumowanie**.

| Skąd | Kreator | Obsługa |
|---|---|---|
| plik GEDCOM | **Import drzewa** | **Import → Import GEDCOM**; z Zarządzania drzewami zaczyna się opcją **Nowe drzewo** |
| inne drzewo | **Scalanie drzew** | **Zmień strukturę…** › **Dodaj osoby z tego drzewa do innego…** › **Całe drzewo** ([A14.5](A14-trees-and-structure.md#A14.5)); celem jest otwarte drzewo, przy otwartym drzewie inne |
| wybór osób drzewa (ród, lista, linia, widok, ręcznie) | **Scalanie drzew** | **Zmień strukturę…** › **Dodaj osoby z tego drzewa do innego…** › **Wybór…** |
| plik GEDCOM lub Strom (JSON) do otwartego drzewa | **Import drzewa** | **Zmień strukturę…** › **Dodaj z pliku do tego drzewa…** |
| inne drzewo do otwartego drzewa | **Scalanie drzew** | **Zmień strukturę…** › **Dodaj tu osoby z innego drzewa…** ([A14.5](A14-trees-and-structure.md#A14.5)) |
| plik GEDCOM lub drzewo Strom (`.json`) upuszczone na okno aplikacji | **Import drzewa** | przeciągnięcie pliku na okno; celem jest otwarte drzewo ([A8.5.1](#A8.5.1)) |
| plik upuszczony na wiersz drzewa w Zarządzaniu drzewami, wiersz drzewa przeciągnięty na inny wiersz | **Import drzewa** / **Scalanie drzew** | Zarządzanie drzewami; celem jest drzewo wiersza, na który upuszczono ([A8.5.1](#A8.5.1)) |
| zmiany wysłane z innego Stromu, odpowiedź na udostępnione drzewo | **Otrzymane zmiany** | podgląd otrzymanych zmian → **Przejrzyj szczegółowo**; okno odpowiedzi → **Przejrzyj i scal** ([A8.5.2](#A8.5.2)) |

- **Kroki:** **Skąd i dokąd** ([A8.6](#A8.6)), **Te same osoby** ([A8.7](#A8.7)), **Kogo dodać** ([A8.8](#A8.8)), **Co
  obowiązuje** ([A8.9](#A8.9)), **Podsumowanie** ([A8.10](#A8.10)) i po zapisie **Gotowe** ([A8.11](#A8.11)). Pierwszy
  krok i **Podsumowanie** są zawsze, pozostałe tylko wtedy, gdy jest w nich coś do rozstrzygnięcia:
  - **Te same osoby**, gdy znaleziono choć jedną parę;
  - **Kogo dodać**, gdy nowa grupa osób nie ma powiązania z drzewem albo gdy wybiera się tylko niektóre osoby;
  - **Co obowiązuje**, gdy drzewa są sprzeczne co do rodziców, partnera lub ślubu, a przy zakresie **Decyduj dana po
    danej** gdy różnią się dane.

  Pominięty krok można otworzyć z podsumowania. Decyzja może dodać krok; krok, który już jest na drodze, nie znika.
- U góry stoi zadanie kroku w jednym zdaniu, ile zostało do rozstrzygnięcia i „Krok 2 z 3 · Te same osoby”; kliknięcie
  pokazuje wszystkie kroki. Główny przycisk prowadzi do następnej nierozstrzygniętej rzeczy („Następne do
  rozstrzygnięcia (4)”), potem do następnego kroku albo **Przejdź do podsumowania**, a na końcu zapisuje.
- Porównanie dużego drzewa pokazuje postęp i szacunek czasu. **Przerwij** nic nie gubi: wybór z pierwszego kroku
  zostaje, a porównanie można uruchomić ponownie.
- Kreator zamknięty przed zapisem mówi „Nic nie zapisano. Rozstrzygnięto 12 z 40 par; można to zapisać i dokończyć
  później.”, a decyzje można **Zapisz na później**. Zapisane scalanie czeka w Zarządzaniu drzewami pod swoim drzewem
  docelowym jako **Niedokończone scalanie** ([A14.1](A14-trees-and-structure.md#A14.1)). Gdy drzewo docelowe w
  międzyczasie się zmieniło, kreator mówi to przy kontynuacji; propozycje zostają przeliczone, rozstrzygnięte pary
  zostają.
- Scalenie, które ostatnio się nie zakończyło (zamknięte okno, awaria), aplikacja zgłasza przy następnym otwarciu:
  drzewo i plik są bez zmian.
- **Granice:** plik GEDCOM do pustego drzewa nadal wstawia się przez **Wstaw do drzewa** bez kreatora
  ([A2](A2-loading-a-family-tree.md)). Scalenie dwóch osób jednego drzewa to inna sprawa
  ([A5.6](A5-tree-check.md#A5.6)).
- **Obowiązuje od:** aplikacja 3.32.0; tylko potrzebne kroki i ich dzisiejsze nazwy w aplikacji nowszej niż 3.41.0
  (wcześniej zawsze sześć kroków). Przed 3.32.0 scalenie zawsze zakładało nowe drzewo ([A8.1](#A8.1)). Dawniejsze
  **Scal z innym drzewem…** w ⋯ Zarządzania drzewami i **Scal widok z…** zastąpiło w tej samej wersji **Zmień
  strukturę…**.

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/wizard-steps.ts (cesta), wizard-task.ts (úkol a zbytek), wizard-ui.ts (hlavní tlačítko, zavření) · strings.ts mergeWizard.steps, stepOf, stepsAll, btnNextPending, btnToSummary, closeMsg, structure.optInto, optFrom · dirigent:spec/204 -->
<!-- zdroj: app:debf50cc (3.32.0) src/merge/ui.ts startMerge, repeatLine, resume, step6Env · src/merge/wizard-steps.ts stepInfo (přeskočené kroky) · src/merge/wizard-ui.ts title (titleImport, titleTrees, titleShare, titleCompare) · src/ui/import-export.ts openGedcomGuide (prázdný strom → showGedcomResultDialog), src/ui/merge-ui.ts (crashed, pendingMergeFound) · src/ui/share-ui.ts reviewChangePacketInMerge · strings.ts mergeWizard.steps, cntJoined, cntNew, cntSkipped, cntPending, cntTotal, comparing, comparingNote, stop, closeMsg, savedLater, resumeChanged, crashed, treeManager.mergeInto, menu.mergeViewInto, shareDiff.reviewDetail, merge.pendingMerges · CHANGELOG.cs.md 3.32.0 · dirigent:spec/134-bezpecne-slouceni-stromu §1–§13 · dirigent:test/vysledek-1123-scenare-app.md · app:52171573 (dotaz 10: větší okno, lišta kroků s počty, pod 1100 px číslem) · 6e36ad08 (V-N4: cílový strom v nadpisu, stavovém řádku, Porovnat, řádku rozpracovaného) · a9bc0b6b, f0c5a3fb (139: Sloučit do jiného stromu a Sloučit pohled do… nahrazené Změnit strukturu; mergeViewInto bez volajícího) · strings.ts structure.pendingRow -->

<a id="A8.5.1"></a>
### A8.5.1 Plik lub drzewo upuszczone myszą

Plik GEDCOM i drzewo Strom (`.json`) można przenieść do kreatora przeciągnięciem: na okno aplikacji albo na wiersz
drzewa w Zarządzaniu drzewami. Co się stanie, zależy od pliku i od miejsca, w którym zostanie upuszczony.

- **Na okno aplikacji:**
  - jeden plik `.ged` otwiera kreator **Import drzewa** z celem w otwartym drzewie (**Nowe drzewo**, **Dodaj do
    drzewa**, **Tylko porównaj**);
  - jeden plik `.json` zostaje najpierw odczytany. Drzewo otwiera ten sam kreator; zaszyfrowane drzewo najpierw pyta
    o hasło. Kopia zapasowa **Eksportuj wszystko** i paczka zmian z innego Stromu idą drogą importu JSON. Inny plik
    `.json` jest dla badania, które przyjmuje partie, materiałem ([R11.4](R11-material-from-the-user.md#R11.4));
    w przeciwnym razie aplikacja mówi „{plik} nie jest czytelnym plikiem drzewa genealogicznego (.json). Nic się nie
    zmieniło.”;
  - kilka plików naraz trafia przy badaniu, które przyjmuje partie, do partii; w przeciwnym razie rozstrzyga pierwszy
    plik;
  - podczas przeciągania jeden plik typu JSON jest traktowany jako drzewo: napis nad oknem mówi, że otworzy się
    kreator, nie partia;
  - inny plik okno odrzuca: „Tutaj można przeciągnąć tylko pliki GEDCOM (.ged) i drzewa Strom (.json).” Pusty ekran
    proponuje „Wystarczy upuścić plik .ged lub .json, a otworzy się”.
- **Na wiersz drzewa w Zarządzaniu drzewami:**
  - plik `.ged` lub `.json` upuszczony na wiersz otwiera kreator z opcją **Dodaj do drzewa** i drzewem tego wiersza
    jako celem. Otwarte drzewo zostaje otwarte; zamknięcie kreatora wraca do Zarządzania drzewami;
  - wiersz drzewa przeciągnięty myszą na inny wiersz otwiera kreator **Scalanie drzew**: przeciągnięte drzewo jest
    importem, drzewo pod nim celem;
  - wiersz pod przeciąganym plikiem ma przerywane obramowanie i mówi, co zrobi upuszczenie: „Upuszczenie: dodanie
    {plik} do drzewa {drzewo}”;
  - drzewo, do którego teraz nie można zapisać (zablokowane, śledzone na żywo, z nowszej wersji aplikacji), nie staje
    się celem: kreator zostaje przy opcji **Dodaj do drzewa** bez wybranego celu, a kafelek tego drzewa w pierwszym
    kroku mówi dlaczego. Inne drzewo nie wybiera się samo;
  - wiersz upuszczony sam na siebie, upuszczenie dotykiem albo w aplikacji tylko do odczytu nic nie robi. Menu ⋯
    wiersza zostaje.
- **Granice:** bez kreatora nic się nie zapisze; zapis obowiązuje jak każde scalenie i można go cofnąć
  ([A8.12](#A8.12)).
- **Obsługa:** przeciągnięcie pliku na okno albo na wiersz Zarządzania drzewami; przeciągnięcie wiersza drzewa na inny
  wiersz.
- **Obowiązuje od:** aplikacja 3.32.0

<!-- zdroj: app:b907d506 src/drop-route.ts dropRoute (guide-ged, json, batch, refuse), jsonDropKind (tree / šifrovaný, app-file: záloha Exportovat vše a balíček změn, other), dragLooksLikeJson · strings.ts onlyGedcom, dropHint, unreadableJson · app:73ee4625 src/tree-drop.ts treeRowDrop (sám na sebe, jen ke čtení nic), treeRowFileRoute, počáteční cíl (blokovaný strom nevybrán, důvod na dlaždici kroku 1, keepAdd) · src/ui/tree-management.ts (čárkovaný řádek, dotyk nic, ⋯ zůstává) · strings.ts mergeWizard.dropOnTree · dirigent:spec/134 K10.2, K10.3 -->

<a id="A8.5.2"></a>
### A8.5.2 Odpowiedź na udostępnione drzewo

Plik, który krewny odeśle na **Wyślij rodzinie** ([S11.4](S11-protecting-living-people.md#S11.4)), aplikacja
rozpoznaje i proponuje scalić go do drzewa, z którego go udostępniono. Rozpoznaje cały odesłany plik i pakiet zmian
(**Tylko zmiany od ostatniego udostępnienia**).

- **Cały plik:** okno „{nadawca} odsyła udostępnione drzewo” z wiadomością nadawcy: „Ten plik jest odpowiedzią na
  udostępnione drzewo „{drzewo}”. Scalić uzupełnione dane?” **Przejrzyj i scal** przełącza na to drzewo i otwiera
  kreator **Otrzymane zmiany** ([A8.5](#A8.5)); **Importuj jako nowe drzewo** zakłada z pliku nowe drzewo; **Najpierw
  podgląd** zamyka okno. Bez imienia nadawcy stoi „Ktoś z rodziny”.
- **Pakiet zmian:** podgląd „{nadawca} przesyła zmiany” nad drzewem, z którego udostępniono. **Przyjmij zmiany**
  zapisuje je jako jeden krok cofania, **Przejrzyj szczegółowo** prowadzi je przez kreator. Bez tego drzewa albo bez
  zapisanej zawartości udostępnienia aplikacja mówi, że potrzebny jest cały plik. Pakiet otwarty ponownie: „Te zmiany
  już są w drzewie – nie ma czego przyjąć.”
- **Od aplikacji 3.38.0:**
  - **także po kolejnym udostępnieniu:** drzewo pamięta każdy swój plik (ostatnich 50), nie tylko ostatni. Odpowiedź
    na wcześniejsze udostępnienie i pakiet zmian do niego rozpoznaje się, nawet gdy drzewo w międzyczasie udostępniono
    ponownie. Z udostępnień starszą wersją aplikacji drzewo zna tylko ostatni plik;
  - **ta sama osoba:** osoba odpowiedzi łączy się w kreatorze z osobą drzewa, z której powstała, jako pierwsza, i to
    automatycznie, z powodem „ta sama osoba udostępnionego drzewa” ([A8.7](#A8.7)). Tylko gdy obie są zastępcze „?”
    albo żadna i płeć się nie wyklucza. Osoba dodana przez krewnego jest nowa i łączy się w pary jak każda inna;
  - **chronione osoby żyjące:** gdy udostępnienie chroniło osoby żyjące (tryb inny niż **Pełne dane**,
    [S11.2](S11-protecting-living-people.md#S11.2)), osoby żyjące drzewa są w odpowiedzi chronione jak w chronionym
    pliku ([S11.6](S11-protecting-living-people.md#S11.6)): połączone nie nadpisują w drzewie imion, nazwisk ani dat,
    inicjały nie zapisują się jako inna forma imienia, a rok urodzenia nie zastępuje daty. Dotyczy to całego pliku
    i pakietu zmian. Po udostępnieniu z **Pełne dane** nie chroni się nikogo;
  - **nieznana ochrona** (udostępnienie ze starszej wersji aplikacji, która trybu ochrony nie pamięta): chroni się
    osoby żyjące drzewa, które w odpowiedzi wyglądają na chronione: imię tylko z inicjałów, puste albo „Osoba żyjąca”,
    data urodzenia najwyżej rok i żadnego miejsca urodzenia ani zgonu. Okno odpowiedzi i pierwszy krok mówią to:
    „Ochrona pierwotnego udostępnienia nie jest znana (starsza wersja); imiona z inicjałów i skrócone daty nie
    nadpiszą danych drzewa.”;
  - **nieprzejęte poprawki:** tego, co krewny zmienił u chronionych osób żyjących, w pliku nie ma (udostępnienie tego
    nie zawierało). Pakiet zmian niesie, u kogo i które dane się zmieniły, nigdy wartości; powstaje, nawet gdy innych
    zmian nie ma. Podgląd pakietu pokazuje je w części „Nie zostanie przejęte: chronione osoby żyjące” („Udostępnienie
    chroniło osoby żyjące, dlatego tych zmian nie ma w pliku.”) w wierszach „{imię} — zmieniono: {dane}”, a taki
    pakiet nie zgłasza, że zmiany już są w drzewie. W kreatorze pokazuje je szczegółowe zestawienie w grupie **Nie
    zostanie przejęte** ([A8.10](#A8.10)); przy całym pliku według porównania z udostępnioną zawartością. Starsza
    aplikacja tę część pakietu pomija;
  - **chronione domy:** tak samo nie przejmuje się zmian domów, które udostępnienie chroniło razem z ich żyjącymi
    mieszkańcami (nazwa, położenie). Podgląd pakietu ma je wtedy w części „Nie zostanie przejęte: chronione osoby
    żyjące i domy” („Udostępnienie chroniło osoby żyjące i ich domy, dlatego tych zmian nie ma w pliku.”) z wierszem
    domu „chroniony dom, zmieniono: Położenie”. Cały odesłany plik niesie to samo wyliczenie. Położenie domu, które
    krewny ukrył, nie usuwa położenia w drzewie; przejmuje się tylko to, że jest ukryte;
  - **okno odpowiedzi** liczy, co plik wnosi względem udostępnienia: „Plik odpowiada na udostępnienie „Horákowie”
    (Marie, 3.12) i wnosi 2 nowe osoby i zmiany u 3 osób (data, miejsce); 1 informacja czeka na rozstrzygnięcie.” Do
    kreatora prowadzi **Przejrzyj i scal**; **Importuj jako nowe drzewo** jest odnośnikiem pod nim;
  - **poprawki u istniejących osób:** kreator zaczyna od zakresu **Zmiany z udostępnienia: nowe osoby i poprawki**
    ([A8.5.3](#A8.5.3)). Podgląd pakietu ma część „Do rozstrzygnięcia: N” ([A8.5.3](#A8.5.3));
  - **plik innego udostępnienia:** pakiet zmian, który nawiązuje do innego udostępnienia tego samego drzewa, nie
    zostanie użyty ([A7.10.1](A7-book-pages-and-export.md#A7.10.1)).
- **Aplikacja nowsza niż 3.41.0 – odpowiedź bez zapisanego stanu** (prezent z wyłączonym **Uwzględnić uzupełnienia od
  krewnych**, [A7.9.3](A7-book-pages-and-export.md#A7.9.3), albo usunięty stan,
  [S6.5](S6-tree-from-another-program.md#S6.5)):
  - cały plik można otworzyć i scalić jak inne drzewo, tylko bez porównania z tym, co wysłano. Okno o tym mówi; imiona
    z inicjałów i skrócone daty także wtedy nie nadpisują danych drzewa;
  - pakietu zmian nie da się otworzyć: zamiast niego można scalić całe przysłane drzewo.
- **Granice:** odpowiedź rozpoznaje aplikacja na urządzeniu, na którym powstało udostępnienie: tam jest drzewo
  i zapisana zawartość udostępnienia.
- **Obsługa:** otwarcie odesłanego pliku albo import do aplikacji; okno odpowiedzi, podgląd pakietu zmian.
- **Obowiązuje od:** aplikacja 1.6.0; pakiet zmian aplikacja 1.8.0

<!-- zdroj: app:79039ce6 src/ui/share-ui.ts · strings.ts share.replyNoBaseline, share.baselineMissing -->
<!-- zdroj 3.38.0: app:24a07080 src/share.ts replyProtectedIds (privacy null → looksProtected), looksProtected · src/ui/share-ui.ts replyProtection (balíček i celý soubor, replyUnknownPrivacy: privacy === null), replyCountsText, replyHeldHouses, importChangePacket (otherShare) · src/share-diff.ts heldBack domů, keepBackedDetails · strings.ts share.replyCounts, replyUnknownPrivacy, shareDiff.sectionHeldBackHouses, heldBackNoteHouses, heldHouse, sectionToDecide · CHANGELOG.cs.md 3.38.0 · dirigent:spec/179 K5.1–K5.3 · dirigent:prace/1210-app-179-poslat-rodine-2, 1210-app-179-opravy -->
<!-- zdroj: app:a1418f4b (1.6.0), 60e374bc (1.8.0) · src/share.ts classifyShareFile, replyProtectedIds · src/ui/share-ui.ts maybeShowShareSurface, handleImportedShareEnvelope, showShareReplyDialog, shareReplyMerge (MergerUI.startMerge kind share, replyProtection), shareReplyImport, importChangePacket (treeNotFound, baselineMissing, alreadyApplied jen bez účinku a bez heldBack) · index.html share-reply-modal · strings.ts share.replyTitle, replyIntro, replyMerge, replyView, replyImport, unknownSender, shareDiff.previewTitle, accept, reviewDetail, treeNotFound, baselineMissing, alreadyApplied · 3.38.0: app:9096145a src/tree-manager.ts setLastExportId (sharedExportIds, SHARED_EXPORT_IDS_KEPT 50), findTreeBySharedExportId · 84c91a83 src/merge/matching.ts matchSharedTree (isPlaceholder, gendersCompatible, MERGED_BEFORE_SCORE), strings.ts merge.matchReasons.shared_tree · 0001db69 src/share.ts replyProtectedIds (privacy ≠ full, livingPersonIds), share-baselines getBaselinePrivacy · 7aeea9b2, 51dce35c src/share-diff.ts heldBack, src/ui/share-ui.ts replyProtection, strings.ts shareDiff.sectionHeldBack, heldBackNote, changedFields, mergeWizard.heldBackLabel, heldBackItem · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-ux-opravy C4, C5, C8, C9 -->

<a id="A8.5.3"></a>
### A8.5.3 Poprawki krewnego u istniejących osób

Przy odpowiedzi na udostępnione drzewo ([A8.5.2](#A8.5.2)), do której jest zapisany stan udostępnienia, kreator
rozstrzyga według tego, co krewny względem udostępnienia zmienił. To, co krewny zostawił tak, jak dostał, się nie
liczy; zmiany właściciela od udostępnienia zostają.

- **Skąd i dokąd:** z góry wybrany jest zakres **Zmiany z udostępnienia: nowe osoby i poprawki**: „Przejmuje to, co
  nie pogorszy danych drzewa; różniące się wartości rozstrzyga krok Co obowiązuje.” Pod nim liczby: „Względem
  udostępnienia z 3.12 plik wnosi: 2 nowe osoby · poprawki u istniejących osób 3 (data, miejsce) · do rozstrzygnięcia
  1 · drzewo nie przejmie 2 (chronione osoby żyjące i domy).” Pozostałe zakresy są pod **Więcej możliwości**.
- **Inny zakres:** przy **Tylko brakujące osoby** i **Tylko uzupełnij istniejące** kreator ostrzega „Plik zmienia 4
  informacje u istniejących osób; opcja „Tylko brakujące osoby” ich nie przejmie.”, przy **Brakujące osoby i puste
  dane** „… przejmie tylko puste dane.”

| Dana, którą krewny zmienił, a drzewo ma inaczej | Domyślnie |
|---|---|
| dana, dla której drzewo ma powód: oznaczona „udokumentowane”, „potwierdzone” albo „z badań”, fakt w stanie udokumentowane lub prawdopodobne, cytowane źródło przy urodzeniu lub zgonie | do rozstrzygnięcia w kroku **Co obowiązuje**, do tego czasu obowiązuje drzewo |
| imię, nazwisko, nazwisko po ślubie, tytuły, płeć | przejmuje się tylko uściślenie; inna wartość do rozstrzygnięcia w kroku **Co obowiązuje** |
| data, miejsce i pozostałe dane | przejmuje się poprawka krewnego |
| portret | dodaje się obok portretu drzewa |
| pusta dana drzewa | uzupełnia się |

- **Co obowiązuje** ma domyślną regułę **Dokładniejsze, jeśli nie przeczy** i notatkę „W odpowiedzi na udostępnienie
  domyślna jest reguła „Dokładniejsze, jeśli nie przeczy”: przejmuje się to, co nie pogorszy danych drzewa.
  Informacja, do której drzewo ma źródło lub potwierdzenie i która się różni, czeka tutaj.” ([A8.9](#A8.9)).
- **Szczegółowe zestawienie** w podsumowaniu ma grupy **Poprawki u istniejących osób** (każda przejęta poprawka jednym
  wierszem „Data urodzenia: 1950 → 12.3.1950”; przy osobie żyjącej tylko nazwa danej) i **Rozstrzygnięte w kroku Co
  obowiązuje** (różnice rozstrzygnięte węższą regułą, wyborem wartości albo powodem drzewa, z podsumowaniem
  „obowiązuje drzewo 1 · obowiązuje plik 2”) ([A8.10](#A8.10)).
- **Pakiet zmian:** **Przyjmij zmiany** zapisuje poprawki według tej samej reguły. Dana imienia i nazwiska, płci albo
  urodzenia i zgonu (daty i miejsca), dla której drzewo ma powód, a pakiet ją zmienia, zostaje według drzewa. Podgląd
  pokazuje ją w części „Do rozstrzygnięcia: 1”: „Drzewo ma inną informację ze źródłem. „Przyjmij zmiany” zostawi ją
  tak, jak jest w drzewie; wybrać można w „Przejrzyj szczegółowo”.” w wierszach „Data urodzenia: drzewo 12.3.1950,
  zmiana 1950”; po przyjęciu „1 informacja pozostawiona według drzewa”.
- **Zmniejszone zdjęcie:** zmniejszona kopia zdjęcia drzewa ([A7.10.2](A7-book-pages-and-export.md#A7.10.2)) nie
  jest zmianą.
- **Granice:** bez zapisanego stanu udostępnienia (udostępnienie ze starszej wersji aplikacji, usunięty wpis
  udostępnienia) zakresu **Zmiany z udostępnienia** nie ma i kreator zaczyna jak przy innym pliku. Chronione osoby
  żyjące i chronione domy nie zostaną przejęte ([A8.5.2](#A8.5.2)).
- **Obsługa:** kreator **Otrzymane zmiany**: kroki **Skąd i dokąd**, **Co obowiązuje** i **Podsumowanie**; podgląd
  pakietu zmian.
- **Obowiązuje od:** aplikacja 3.38.0
- **Od aplikacji 3.44.0:** zmiany miejsca, której nie da się z pewnością przypisać do miejsca drzewa (w udostępnieniu
  dwa miejsca były zapisane tak samo), aplikacja nie zgaduje i drzewo zostawia swoje. Pakiet zmian pokazuje ją
  w części „Do rozstrzygnięcia: N”: informację o osobie można wybrać w **Przejrzyj szczegółowo**, miejsce zostaje.
  Przy całym pliku jest w podsumowaniu w grupie **Nie zostanie przejęte** jako „miejsca zapisane w udostępnieniu tak
  samo” albo „miejsca i domy, które drzewo zachowuje”.

<!-- zdroj 3.44.0: app:ad926be69, a79c8c270 · strings.ts (K rozhodnutí, Strom nepřevezme) -->
<!-- zdroj 3.38.0: app:24a07080 src/merge/plan-rules.ts SHARE_ASKED, treeBacks (protectionOf, factStatusOf proven/probable, factSourceIds narození/úmrtí), resolveShareField (photo both, walk, isRefinement), changedSinceShare (zmenšená kopie není změna), shareDifferences · src/merge/plan.ts keepUnchangedSinceShare · src/merge/wizard-ui.ts freshChoices (scope s, pravidlo all precise při baseline) · src/merge/steps/step1-what.ts scopeHtml (dlaždice s, shareCounts, scopeLoses, scopeBFills, moreOptions) · index.html .merge-s1-scopes.has-share (Další možnosti jen na úzké obrazovce) · src/merge/steps/step5-plan.ts shareGroups (gFixes, gDecided, decidedSum, living jen název) · src/share-diff.ts keepBackedDetails · src/ui/share-ui.ts toDecide (sectionToDecide, toDecideNote, toDecideRow), appliedKept · strings.ts mergeWizard.scopeS, scopeSDesc, shareCounts, shareHeldWhat, scopeLoses, scopeBFills, shareRuleNote, gFixes, gDecided, decidedSum, moreOptions · dirigent:spec/179 K5.1, K5.2 · dirigent:prace/1210-app-179-poslat-rodine-2, 1210-app-179-opravy -->

<a id="A8.6"></a>
## A8.6 Krok Skąd i dokąd

Pierwszy krok mówi, które drzewo się zmieni, a które pozostanie, i wybiera się w nim, co stanie się z importem i z
osobą, która już jest w drzewie.

- **Kierunek:** „Osoby z drzewa Vlkovi zostaną dodane do drzewa Horákovi.” Przy każdej stronie stoi, co się z nią
  stanie: „zmieni się”, „pozostanie bez zmian”, przy pliku „plik się nie zmieni”. Przy dwóch drzewach **Zamień
  kierunek** odwraca, co do czego się dodaje; każdy kierunek zachowuje swoje decyzje. Inny cel daje **Inne drzewo…**.

| Opcja | Co się dzieje |
|---|---|
| **Dodaj do drzewa** | osoby importu zostają dodane do wybranego drzewa |
| **Utwórz z tego nowe drzewo** | powstaje nowe drzewo z osobami importu; nie będzie połączone z badaniem; istniejące drzewa zostają bez zmian |
| **Tylko porównaj (nic nie zostanie zapisane)** | przechodzi się te same kroki, ale nic się nie zapisuje (drzewo, kopie zapasowe ani pliki); zestawienie można na końcu zapisać |
| **Zapisz jako JSON** | **Pobierz JSON** pobiera przekonwertowane dane jako plik `.json`; do drzewa nic się nie zapisuje |

- **Co się stanie z osobami, które już są w drzewie:** kreator zaczyna od zakresu **Tylko brakujące osoby**. Pozostałe
  zakresy i opcje z tabeli są pod **Więcej możliwości**.

  | Zakres | Przy połączonych osobach | Nowe osoby |
  |---|---|---|
  | **Tylko brakujące osoby** (zalecane) | dane nie są nadpisywane, chyba że zostanie to wyraźnie wybrane | zostają dodane |
  | **Brakujące osoby i puste dane** | uzupełniają się tylko puste dane | zostają dodane |
  | **Decyduj dana po danej** | różnice wybiera się w kroku **Co obowiązuje** ([A8.9](#A8.9)) | zostają dodane |
  | **Tylko uzupełnij istniejące** | dane według kroku **Co obowiązuje** | nikt nowy nie zostaje dodany |

- **Drzewo nie przejmie:** to, czego aplikacja z pliku nie przejmie, jest wymienione z liczbą i przykładem; **Zapisz
  listę…** zapisuje listę. Nic z tego nie zginie po cichu.
- **Kopia drzewa:** gdy drzewo docelowe ma już wszystkie osoby i scalenie nic by nie wniosło, kreator mówi „Wszystkie
  45 osób już jest w drzewie Horákovi. Scalenie nic nie wniesie; nic nie zostanie zapisane.”
- Ten sam plik scalony do drzewa ponownie kreator rozpoznaje i mówi, ile osób jest nowych; osoby połączone ostatnio
  się nie podwajają. Dodają się więc tylko osoby, które ostatnio pominięto. To samo dotyczy drzewa: „Drzewo Horákovi
  zostało już tu scalone (12. 11. 2026). Nowych jest tylko 5 osób; 40 połączono z tamtym wcześniejszym scaleniem
  i nie zostaną zdublowane.”
- **Reguły według programu:** plik GEDCOM z programu, dla którego zapisano regułę, ma zakres i wybory kroku **Co
  obowiązuje** wypełnione: „Wypełnione według reguły zapisanej dla plików z {program} (można zmienić).”
  ([A8.6.1](#A8.6.1))
- Kopia drzewa i drzewo bez badania mają w pierwszym kroku opis „kopia drzewa „{nazwa}” · bez badania”; przy celu bez
  badania stoi „{drzewo} nie ma badania: po scaleniu nic nie jest wysyłane.”
  ([S1.10](S1-connecting-app-and-research.md#S1.10)).
- **Granice:** celem nie może być drzewo zablokowane (odblokować można w Zarządzaniu drzewami) ani drzewo z nowszej
  wersji aplikacji. Drzewo, na którym właśnie działa śledzenie badania na żywo (◎ **Śledź agenta w drzewie**), jest
  tylko do odczytu; kreator proponuje przy nim **Wyłącz śledzenie i scal tutaj**: przed zapisem zapisze się kopia
  zapasowa, wysyłanie do badania zostanie wstrzymane, a zmiany trafią tam dopiero po wyborze w ostatnim kroku. Kopia
  drzewa badania i drzewo bez badania mogą być celem, nawet gdy gdzie indziej śledzi się na żywo. Z drzewa otwartego
  tylko do odczytu import jest możliwy tylko jako nowe drzewo.
- **Obsługa:** przycisk „Porównaj 45 osób z drzewem Horákovi”; **Więcej możliwości**, **Zamień kierunek**.
- **Obowiązuje od:** aplikacja 3.32.0; kierunek w jednym zdaniu, zakresy pod **Więcej możliwości** i nazwy bez liter
  a)–d) w aplikacji nowszej niż 3.41.0
- **Od aplikacji 3.33.0:** plik z ochroną osób żyjących ([S11.6](S11-protecting-living-people.md#S11.6)) zaczyna od
  wyboru nowego drzewa, także z JSON; plik upuszczony na wiersz drzewa w Zarządzaniu drzewami ma za cel to drzewo.
  Pierwszy krok mówi „Plik jest chroniony ({tryb}): brakuje w nim danych N osób żyjących.”, przy **Dodaj do drzewa**
  także „Osoby żyjące zostaną dodane jako chronione (bez danych).” Chroniona osoba połączona z osobą drzewa nie
  nadpisuje jej imion, nazwisk ani dat. Nowe drzewo nazywa się „{plik} (kopia chroniona)”.
- **Od aplikacji 3.38.0:** odpowiedź na udostępnione drzewo, przy którego udostępnieniu osoby żyjące były chronione,
  ma osoby żyjące drzewa chronione tak samo, także bez oznaczenia chronionego pliku ([A8.5.2](#A8.5.2)). Odpowiedź z
  zapisanym stanem udostępnienia zaczyna od zakresu **Zmiany z udostępnienia: nowe osoby i poprawki** z liczbami
  względem udostępnienia ([A8.5.3](#A8.5.3)).

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step1-what.ts (routeOf, scopeHtml: defaultScope a, Další možnosti, ways), src/merge/direction.ts (každý směr svá rozhodnutí) · strings.ts mergeWizard.taskRoute, route*, swap, otherTree, optNewTree, optCompare, scopeA–scopeD, taskCopy, stateCopy, btnCompare · dirigent:spec/204 -->
<!-- zdroj 3.38.0: app:0001db69 src/share.ts replyProtectedIds, src/ui/share-ui.ts replyProtection → startMerge protectedIds · dirigent:prace/1210-app-ux-opravy C9 -->
<!-- zdroj: app:debf50cc src/merge/steps/step1-what.ts (mode, scope, notTaken, swap, repeat), src/merge/ui.ts repeatLine (isRepeatOf podle otisku souboru, importedBefore), src/merge/plan.ts:715–717 (d: updateOnly, a: joinedDetails none, b: empty) · strings.ts mergeWizard.modeNew, modeNewDesc, modeAdd, modeAddDesc, modeCompare, modeCompareDesc, modeJson, modeJsonDesc, btnJson, whichTree, existingWhat, scopeA–scopeD, scopeADesc–scopeDDesc, notTaken, notTakenNote, saveList, swap, repeat, blockLive, blockLiveAction, blockLocked, blockReadOnly, blockNewer · app:166fbffd, 5c4bcc0c (1123-134 bod 10: blokuje jen strom s běžícím sledováním, kopie stromu výzkumu jde; nabídka Vypnout sledování a sloučit sem) src/live-follow-block.ts · CHANGELOG.cs.md 3.32.0 („tentýž soubor sloučený znovu přidá jen osoby, které se minule vynechaly“) · spec 134 K0.7 · app:7b967fd8 strings.ts mergeWizard.repeatTree (134 N1 doplněk) · bcb2a0fa strings.ts research.copyOf, structure.mergeNoResearch · app:02165311 strings.ts mergeWizard.repeat, repeatTree (datum dřívějšího sloučení v závorce) · app:fcddfcab (Jen porovnat: otisk všech stromů, záloh a souborů před a po; writePlan/applyPlan plán porovnání odmítnou) src/merge/write.ts · app:ad0ea45a strings.ts mergeWizard.prefilledFrom · 3.33.0: app:47500acc, 0ad8f5e9 src/merge/ui.ts:233 (initialMode new bez cíle), :726 protectedIds, src/merge/plan.ts:306, :496, src/merge/write.ts:106 newTreeName, src/merge/steps/step1-what.ts merge-s1-protected, merge-s1-protected-merge, strings.ts privacy.importProtected, importProtectedMerge, protectedCopyName -->

<a id="A8.6.1"></a>
### A8.6.1 Reguły dla plików jednego programu

Zakres z pierwszego kroku i reguły kroku **Co obowiązuje** można zapamiętać dla plików GEDCOM z tego samego programu.
Następny plik z tego programu zacznie kreator z nimi; można je zmienić.

- **Zapisanie:** w kroku **Podsumowanie**, pod **Szczegółowe zestawienie…**, stoi pole wyboru „Zapamiętać dla plików z
  {program}: Decyduj dana po danej, Obowiązuje moje drzewo” (z regułami według rodzaju danej „…, z wyjątkami według
  rodzaju danej”). Pod nim: „Następnym razem pierwszy krok zostanie tak wypełniony (można zmienić). Zapisane reguły są
  w Ustawieniach → Dane i prywatność.” Pole jest domyślnie niezaznaczone, także przy wypełnionym pierwszym kroku.
- **Kiedy się zapisuje:** dopiero po zapisie; przy **Tylko porównaj** po **Zapisz zestawienie…**. Zamknięty kreator
  nic nie zapisuje.
- **Co się zapisuje:** zakres i reguły dla całego scalenia i według rodzaju danej. Reguły dla jednej osoby lub jednej
  wartości się nie zapisują: należą do ludzi jednego drzewa. Dla jednego programu obowiązuje jedna reguła; nowsza
  zastępuje starszą.
- **Gdzie:** w ustawieniach tego urządzenia, nie w drzewie. **Ustawienia** → **Dane i prywatność** → **Zapisane reguły
  importu** („Wypełniają pierwszy krok kreatora importu dla plików z tego samego programu.”) ma wiersz dla każdego
  programu (zakres · reguły) z **Usuń**. Bez zapisanej reguły grupa się nie pokazuje.
- **Wypełnienie:** pierwszy krok następnego pliku z tego samego programu ma zakres i reguły z zapisanej reguły, a pod
  zakresem zdanie „Wypełnione według reguły zapisanej dla plików z {program} (można zmienić).” Niedokończone scalanie
  zachowuje swoje wybory.
- **Granice:** tylko plik GEDCOM, który podaje program, który go utworzył (nagłówek pliku, `HEAD.SOUR`), i tylko przy
  **Dodaj do drzewa** i **Tylko porównaj**. Drzewo, wybór i plik `.json` programu nie podają; **Nowe drzewo** nie ma
  zakresu ani reguł.
- **Obsługa:** krok **Podsumowanie** › **Szczegółowe zestawienie…**; **Ustawienia** → **Dane i prywatność** →
  **Zapisane reguły importu**.
- **Obowiązuje od:** aplikacja 3.32.0

<!-- zdroj: app:ad0ea45a src/merge/saved-rules.ts sourceProgram (jen ged s program), canRemember (add | compare, ne json), ruleFromChoices (scope, rules.all, rules.kind; ne osoba ani hodnota), applySavedRule, rememberLabel, savedRuleDetail · src/merge/steps/step5-plan.ts:549 (políčko nad tlačítkem, rememberNote) · strings.ts mergeWizard.rememberRules, rememberNote, rememberKinds, prefilledFrom, settings.rulesSetting, rulesSettingHint, rulesRowDetail, rulesRemove, groupData · dirigent:spec/134 K10.4 -->

<a id="A8.7"></a>
## A8.7 Krok Te same osoby

Krok pyta o jedną parę po drugiej: „Czy to ta sama osoba?” Połączenie, które się zapisze, jest zawsze widoczne i można
je cofnąć.

| Odpowiedź (klawisz) | Co dzieje się z osobą importu |
|---|---|
| **Tak, ta sama osoba** (T) | łączy się z osobą drzewa |
| **Nie, inna osoba** (N) | zostaje dodana jako nowa |
| **Wybierz inną osobę…** (I) | łączy się z inną osobą drzewa |
| **Nie dodawaj** (X) | nie zostaje dodana |

- **Para:** oba zapisy stoją obok siebie, każdy ze swoim drzewem lub plikiem, a pod nimi **Zgodne:** i **Różni się:**.
  Strzałki ↑ ↓ przechodzą do następnej pary. **Zmień** przywraca rozstrzygniętą parę do pytania. Jak szuka się par,
  opisuje [A8.2](#A8.2).
- **Połączono automatycznie:** para z wynikiem 80 i więcej jest połączona z góry i kreator o nią nie pyta: „8 osób
  rozpoznano automatycznie.” Zmienić ją można w przeglądzie.
- **Przegląd:** **Pokaż wszystkich N osób** otwiera listę według grup **Czeka na decyzję**, **Rozstrzygnięto**,
  **Połączono automatycznie** i **Nowe**, z wyszukiwaniem i **Cofnij połączenie wybranych**; z powrotem prowadzi
  **Wróć do par**. Gdy żadna para nie czeka, krok otwiera się od razu w przeglądzie.
- **Inna płeć:** para o tym samym imieniu i nazwisku i tych samych danych, ale innej płci, jest proponowana, lecz
  nigdy nie łączy się sama ani zbiorczo. Po „Tak, ta sama osoba” kreator pyta „Która płeć obowiązuje?” (klawisze 1 i
  2). Dopóki nie zostanie wybrana, para nie jest rozstrzygnięta; **Cofnij „Tak”** cofa odpowiedź. Wybrana płeć
  zapisuje się z całym scaleniem przy każdym zakresie, a cofnięcie scalenia ją przywraca. Bez tego wyboru płeć osoby
  drzewa się nie zmienia.
- Decyzja przelicza propozycje u krewnych; rozstrzygnięte pary się nie zmieniają.
- **Powtórne scalenie:** scalenie tego samego źródła drugi raz rozpoznaje osoby, które wniosło lub połączyło
  wcześniejsze, niecofnięte scalenie. Łączą się automatycznie, z powodem „już wcześniej połączono z tego źródła”, i
  nic się nie dubluje.
- **Zbiorczo:** od 10 czekających par resztę można załatwić jednym wyborem: **Dodaj wszystkie jako nowe (N)** (kreator
  ostrzega, że może to zdublować osoby, które już są w drzewie) albo **Nie dodawaj żadnej (N)**; jedno i drugie można
  cofnąć. Pary z tymi samymi rodzicami, dzieckiem lub partnerem i pary o innej płci zbiorczy wybór pomija: rozstrzyga
  się je pojedynczo.
- Dopóki zostaje nierozstrzygnięta para, scalenia nie można zapisać.
- **Partner połączonej osoby:** gdy osoba importu jest połączona, a jej wspólne dzieci też, jej partner z importu
  zostaje zaproponowany w parze z drugim rodzicem tych dzieci w drzewie, z powodem „małżonek i dzieci to te same
  osoby”, także przy innym nazwisku (rodowym × po ślubie). Warunki: płeć się nie różni i jedno imię jest takie samo
  (inicjał lub skrócona forma imienia tylko przy podobnym nazwisku albo gdy to nazwisko partnera po ślubie). Wynik
  jest poniżej progu 80, rozstrzyga więc człowiek. Słabsza para innej osoby bez takiego dowodu (imienniczka,
  szwagierka) ustępuje. Mąż potwierdzony lub wybrany ręcznie przyprowadzi tak także żonę.
- Para połączona w kroku **Co obowiązuje** opcją **Ta sama osoba** ([A8.9](#A8.9)) ma tutaj powód „ta sama osoba,
  wybrano w kroku Co obowiązuje”.
- **Granice:** kroku nie ma przy nowym drzewie ani wtedy, gdy nikogo nie rozpoznano: wszystkie osoby są nowe.
- **Obsługa:** krok **Te same osoby**; przegląd **Pokaż wszystkich N osób**.
- **Obowiązuje od:** aplikacja 3.32.0; jedno pytanie na parę, przegląd i pary o innej płci w aplikacji nowszej niż
  3.41.0
- **Od aplikacji 3.38.0:** w odpowiedzi na udostępnione drzewo osoba, która powstała z osoby drzewa, łączy się z nią
  jako pierwsza i automatycznie, z powodem „ta sama osoba udostępnionego drzewa” ([A8.5.2](#A8.5.2)).

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step2-who.ts (dvojice, přehled, hromadně od 10), src/merge/matching.ts findSexDiffering, sameButSex, GENDER_DIFF_SCORE · strings.ts mergeWizard.taskPairsQ, decSame, decNew, decOther, decSkip, decKeys, whySame, whyDiff, showAllPeople, backToPairs, grpWaiting, grpDecided, grpAuto, grpNew, unjoinSel, genderAsk, genderUndo, genderWait, restAdd, restSkip, whyReasons · dirigent:spec/204 -->
<!-- zdroj 3.38.0: app:84c91a83 src/merge/matching.ts matchSharedTree (MERGED_BEFORE_SCORE 100) · strings.ts merge.matchReasons.shared_tree · dirigent:prace/1210-app-ux-opravy C5 -->
<!-- zdroj: app:debf50cc src/merge/steps/step2-who.ts pairRows (AUTO_CONFIRM_SCORE → same, jinak maybe), decisions, recalc, rest · src/merge/executor.ts AUTO_CONFIRM_SCORE = 80 · src/merge/wizard-steps.ts stepInfo (step2 skip newTree, person-pending blokuje) · strings.ts mergeWizard.grpMaybe, grpSame, grpNew, rows, whyYes, whyNo, decSame, decNew, decOther, decSkip, decKeys, keysHint, recalc, restLabel, restAdd, restSkip, restAddWarn, sameNote · spec 134 §4 · app:1046e99b (1123-134 N1, N3) strings.ts merge.matchReasons.merged_before, exact_name, exact_name_gender_birthdate, name_gender_birthyear · app:878f29b7, f6dc2c4f strings.ts mergeWizard.restOneByOne (134 N2: stejní rodiče, dítě, partner) · 0af3e450, 642b2d05 (dotaz 10: řádek ovládání, candidatesIn, importCol, recordsMore, recordsLess, pairsHide, pairsShow, zbytek v patě) · app:e1c98f45 (K10.5: otevření na první nerozhodnuté dvojici Možná stejní, jinak skupina naposled; K rozhodnutí N a · N k rozhodnutí jako tlačítka, jen nenapojené → krok 3, při 0 a po zápisu nic) strings.ts mergeWizard.cntPending, subPending · app:fd66ae63 (K10.6: partner spojené osoby se společnými spojenými dětmi, pod AUTO_CONFIRM_SCORE, pohlaví, jedno křestní jméno, iniciála či zkrácený tvar jen při podobném příjmení nebo příjmení po sňatku; slabší dvojice ustoupí; manžel potvrzený v kroku 2 přivede manželku) strings.ts merge.matchReasons.partner_shared_children · app:d6333eab strings.ts mergeWizard.joinedInStep4 · dirigent:spec/134 K10.5, K10.6 -->

<a id="A8.8"></a>
## A8.8 Krok Kogo dodać

Nowe osoby połączone z drzewem zostają dodane wszystkie. Kreator pyta tylko o grupy osób, których nic nie łączy z
drzewem, a wybór tylko niektórych osób jest dobrowolny.

- **Grupa bez powiązania z drzewem:** o każdą pyta się raz: „12 osób o nazwisku Vlkovi nie ma powiązania z osobami
  drzewa Horákovi.” Bez odpowiedzi scalenie się nie zapisze; udzieloną odpowiedź cofa **Zmień**.

  | Odpowiedź | Co dzieje się z grupą |
  |---|---|
  | **Dodaj mimo to** | zostaje dodana bez powiązania z drzewem |
  | **Połącz z osobą…** | wybiera się osobę drzewa, której rodzicem, dzieckiem lub partnerem jest osoba grupy |
  | **Osobne drzewo** | po zapisie powstaje z niej osobne drzewo |
  | **Nie dodawaj** | nie zostaje dodana |

- **Wybierz tylko niektóre…** otwiera wybór: **Wszyscy nowi**, **Tylko połączeni, do N kroków** (tylko osoby połączone
  z drzewem przez najwyżej N krewnych), **Przodkowie osoby…**, **Potomkowie osoby…** (z liczbą pokoleń), **Ród /
  nazwisko…** i **Ręcznie**. Wybór przodków, potomków albo rodu odznacza pozostałych nowych.
- **Nowi połączeni:** lista nowych osób ze ścieżką do drzewa („połączy się przez osobę …”), wyszukiwaniem, **Filtry**
  (**Nazwisko**, **Lata**, **Miejsce**, **Ze źródłem**, **Łączący**, **Żyjący**), **Pomiń żyjących (N)**
  i **Podglądem** gałęzi.
- Odznaczenie osoby, przez którą z drzewem łączą się inni, pyta: **Pomiń też ich**, **Zostaw jako niepołączonych**,
  **Zostaw osobę …** albo **Zostaw jako „?”** (w jej miejscu zostanie łączące „?” bez danych, a krewni zostaną
  połączeni).
- **Granice:** powiązanie, które dałoby dziecku trzeciego rodzica, się nie zapisze. Zakres **Tylko uzupełnij
  istniejące** nikogo nowego nie dodaje i kroku nie ma; nowe drzewo bierze wszystkie osoby.
- **Obsługa:** krok **Kogo dodać**; gdy nie ma go na drodze, z podsumowania prowadzi do niego **Wybierz tylko
  niektóre…**.
- **Obowiązuje od:** aplikacja 3.32.0; pytanie o grupy i dobrowolny wybór w aplikacji nowszej niż 3.41.0

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step3-whom.ts (otázka na skupinu, pickSome) · strings.ts mergeWizard.groupLine, groupLabel, gLoose, gLooseSub, gConnect, gOwn, gOwnSub, gSkip, pickSome · dirigent:spec/204 §6 -->
<!-- zdroj: app:debf50cc src/merge/steps/step3-whom.ts, step3-model.ts, src/merge/plan-select.ts (scope d → 'scope', :392), src/merge/wizard-steps.ts (step3 skip allNew, group-pending) · strings.ts mergeWizard.vAll, vLinked, vAnc, vDesc, vRod, vManual, variants, pickAnc, pickDesc, pickRod, generations, tabLinked, tabGroups, linksVia, skipLiving, s3Tools, fSurname, fYears, fPlace, fSource, fLinking, fLiving, previewBtn, branchPreview, unlinkTitle, unlinkAll, unlinkLoose, unlinkKeep, unlinkQ, unlinkQDesc, groupsLead, gConnect, gLoose, gOwn, gSkip, relParent, relChild, relPartner, connectThird, groupsWhy · spec 134 §5, §6 -->

<a id="A8.9"></a>
## A8.9 Krok Co obowiązuje

Krok rozstrzyga, co obowiązuje, gdy połączone osoby się różnią. Bez wyboru człowieka obowiązuje drzewo.

- **Rodzice, partner, ślub:** każda sprzeczność to jedno pytanie z imionami z obu drzew: „Kto jest rodzicami osoby
  Marie Horáková?”, „Kto jest partnerem osoby …?”, „Które dane o małżeństwie osoby … obowiązują?” Odpowiedzi
  wymieniają osoby i skąd są: „Jan i Anna Horákovi (drzewo Horákovi)”, „Josef i Anna Horákovi (drzewo Vlkovi)”, albo
  **Oba**. Z góry wybrane jest drzewo docelowe.
- **Dla wszystkich tak samo:** od dwóch sprzeczności tego samego rodzaju odpowiedzieć można raz, jak w jednym albo w
  drugim drzewie; wyjątki można zmienić przy poszczególnych osobach. **Oba** wybiera się tylko pojedynczo. Od czterech
  sprzeczności widać pierwszą i wyjątki, pozostałe rozwija „i 5 kolejnych różnic z tym samym pytaniem”.
- **Dzieci jednej pary**, których rodzice mają tę samą sprzeczność, są jednym pytaniem i rozstrzyga się je raz za
  wszystkie.
- **Pętla** przodek–potomek jest tylko zgłaszana i nigdy się nie zapisze.
- **Nieznani rodzice „? + ?”:** gdzie drzewo ma zamiast rodziców puste „?”, a import prawdziwych rodziców, prawdziwi
  zastępują ich bez pytania, także u rodzeństwa. Podsumowanie mówi to jednym zdaniem, „Nieznani rodzice „? + ?”
  zostaną zastąpieni prawdziwymi: …”, a **Zostaw „? + ?”** to anuluje; cofnięcie scalenia przywraca „?”. Pytaniem
  zostaje „?”, które niesie własną daną lub inne powiązanie, oraz przypadek, gdy import daje rodzeństwu różnych
  rodziców.
- **Ta sama osoba:** przy trzecim rodzicu lub drugim partnerze, który jest dla drzewa nowy, jest dodatkowo opcja „Ta
  sama osoba: A = B”, gdy po drugiej stronie stoi jedna osoba drzewa, której import nie zna. Łączy obie osoby jak
  decyzja kroku **Te same osoby** (ręcznie wybrana para). Sprzeczności, które przez to odpadną, znikną. Pod pytaniami
  stoi „Połączono jako tę samą osobę: {osoba importu} = {osoba drzewa}” z **Cofnij** (przywraca decyzję, która
  obowiązywała wcześniej). Nie jest proponowana przy innej płci, przy osobie drzewa połączonej już z kimś innym, przy
  połączeniu, które utworzyłoby pętlę, ani przy łączącym „?”.
- **Pozostałe dane** są w jednym zdaniu z przykładem: „Obowiązuje drzewo Horákovi: różniące się dane połączonych osób
  zostaną – np. …” **Reguły według rodzaju danych…** rozwija je w reguły: **Obowiązuje moje drzewo** (domyślnie),
  **Obowiązuje import**, **Zachowaj oba** (wartość importu zapisuje się obok, „Import podaje: …”), **Dokładniejsze,
  jeśli nie przeczy** i **Decyduj pojedynczo**.
- Regułę można nadać całemu scaleniu, rodzajowi danej (**Imię**, **Urodzenie**, **Zgon**, **Miejsca**, **Wydarzenia**,
  **Notatki**, **Zdjęcia**, **Płeć**, **Ślub**), osobie i jednej wartości. Węższa reguła ma pierwszeństwo: całość →
  rodzaj danej → osoba → wartość. Przy każdej regule widać, ile różnic zostanie, zmieni się albo zapisze obok.
- **Dane chronione:** danej w drzewie oznaczonej „udokumentowane”, „potwierdzone” albo „z badań” wybór zbiorczy nie
  zmieni; można ją zmienić tylko pojedynczo. Nadpisanie udokumentowanej danej pyta **Nadpisać udokumentowaną
  daną?**; po zapisie dana jest „Z drzewa”, a dokument zostaje przy osobie jako źródło.
- **Granice:** przy zakresach **Tylko brakujące osoby** i **Brakujące osoby i puste dane** krok pokazuje tylko
  sprzeczności rodziców, partnerów i ślubów; bez nich nie ma go na drodze. Przy nowym drzewie nie ma go nigdy.
- **Obsługa:** krok **Co obowiązuje**; gdy nie ma go na drodze, można go otworzyć z podsumowania.
- **Obowiązuje od:** aplikacja 3.32.0; pytania z imionami, jedna odpowiedź dla wszystkich i zastępowanie „? + ?” w
  aplikacji nowszej niż 3.41.0 (wcześniej każdą sprzeczność wybierało się osobno jako **Zostaw moje**, **Z importu**
  albo **Oba**)
- **Od aplikacji 3.38.0:** przy odpowiedzi na udostępnione drzewo z zakresem **Zmiany z udostępnienia** domyślna jest
  reguła **Dokładniejsze, jeśli nie przeczy**, a krok pokazuje tylko to, co krewny względem udostępnienia zmienił.
  Dana, dla której drzewo ma powód (źródło, potwierdzenie, stan faktu), oraz inne imię, nazwisko lub płeć czekają
  tutaj na rozstrzygnięcie; do tego czasu obowiązuje drzewo ([A8.5.3](#A8.5.3)).

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step4-rules.ts relRowHtml, relationsHtml (REL_SHOWN, hromadně jen strom nebo import), src/merge/real-parents.ts (FamilyFill, BLANK_PERSON_KEYS, namedElsewhere) · strings.ts mergeWizard.relQParents, relQPartner, relQMarriage, relOption, relBoth, relSame, relAsk, relAllSame, relExceptions, relMoreSame, relKeepUnknown, sumPlaceholders, ruleDefaultLine, rulesMore · dirigent:spec/204 §7 -->
<!-- zdroj: app:debf50cc src/merge/steps/step4-rules.ts (relOnly, s4SkippedTitle, protected), src/merge/plan.ts:438 relationConflicts, :534 (scope a), :542 (scope b jen prázdné) · src/merge/wizard-steps.ts step4 (newTree, scope a/b skip) · strings.ts mergeWizard.ruleAll, ruleOrder, rMine, rImport, rBoth, rPrecise, rEach, rDefault, importSays, kinds, protectedLine, protKinds, protTitle, protText, protAfter, relConf, relKinds, relAlways, keepMine, fromImport, both, loopNever, step4Skipped, s4SkippedTitle, relOnly · spec 134 §7, K0.3 · app:d6333eab (K10.7, K10.8: děti jednoho páru se stejným rozporem jeden řádek, počet řádků; Stejná osoba u třetího rodiče či druhého partnera, spojení jako rozhodnutí kroku 2, Zpět; ne jiné pohlaví, osoba spojená s jiným, smyčka, „?“) strings.ts mergeWizard.relChildren, samePerson, samePersonTitle, joinedSame, undoSame · dirigent:spec/134 K10.7, K10.8 -->

<a id="A8.10"></a>
## A8.10 Podsumowanie i zapis

Krok **Podsumowanie** mówi w kilku zdaniach, co stanie się po zapisie. Zapisuje się dopiero jego przyciskiem i tylko
to, co pokazuje.

- **Zdania:** „Do drzewa Horákovi zostaną dodane 3 osoby.”, „8 osób zostanie połączonych z osobami, które już tam są
  (6 automatycznie, 2 rozstrzygnięte).”, u ilu osób i par uzupełnią się lub zmienią dane, ile przybędzie powiązań, ile
  osób nie zostanie dodanych i które drzewo lub plik się nie zmieni. Każde zdanie rozwija się w listę osób; **Zmień**
  prowadzi do kroku, w którym o tym rozstrzygnięto.
- **Szczegółowe zestawienie…** pokazuje wszystkie zmiany według grup (**Wróć do podsumowania** je zamyka): **Nowi**,
  **Połączeni**, **Zmiany danych**, **Uzupełnione dane**, **Uzupełnione dane par**, **Połączone źródła**, **Pary i
  powiązania**, **Źródła**, **Miejsca**, **Zdjęcia i pliki**, **Niedodani** (przy każdej osobie dlaczego: krok i
  wybór) i **Nie zostanie przejęte**. Pozycję można odznaczyć. **Zapisz zestawienie…** zapisuje je jako tekst (`.txt`)
  i jako dane (`.json`); tekst kończy się liczbami słownie („Połączeni 40 · Nowi 5 · Niedodani 0 · Do decyzji 0 · = 45
  osób w imporcie”). Danych zapisywanych osobom żyjącym w zapisanym zestawieniu nie ma: jest przy nich tylko nazwa
  danej.
- **Uzupełnione dane** (tylko gdy jakieś są): puste dane połączonych osób, które zapis uzupełni, w wierszach osoba ·
  dana (e-mail, inne formy imienia i nazwiska, wydarzenia, źródła, otwarte pytanie…).
- **Połączone źródła:** źródło z drzewa źródłowego łączy się tylko z tym samym źródłem drzewa docelowego (ten sam
  numer badania, cytat albo tytuł, archiwum i miejsce): „1 źródło połączone z istniejącym”. Grupa **Źródła** wymienia
  tylko nowe. Źródła drzewa źródłowego nie łączą się między sobą: dwa zapisy jednej księgi metrykalnej, które różnią
  się tylko numerem źródła w badaniu, zostają dwa. Wynik ma więc te same źródła bez względu na kierunek (**Zamień
  kierunek**).
- **Liczby zgadzają się wszędzie:** nowe pary i zmiany danych to w podsumowaniu, w kroku **Gotowe**, w zapisie
  scalenia i w oknie cofnięcia ta sama liczba co to, co się zapisze. Łączący „?” bez dzieci ani zakres **Tylko
  uzupełnij istniejące** pary nie dodają ani nie zgłaszają; dwie osoby importu połączone z jedną osobą zmieniają daną
  raz (także w kroku **Co obowiązuje**).
- Inne zdjęcie o tej samej nazwie i rozmiarze jest w **Zmiany danych** jako „Zdjęcie: photo (3222) → inne zdjęcie o
  tej samej nazwie i rozmiarze” (także w kroku **Co obowiązuje**, w Historii scaleń, w cofnięciu i w zapisanym
  zestawieniu).
- **Gdzie zapisać** (w szczegółowym zestawieniu): **Zapisz do …** albo **Zapisz do nowego drzewa** (kopia drzewa
  docelowego z importem; drzewo docelowe zostaje bez zmian).
- **Kopia zapasowa:** przed zapisem do drzewa powstaje kopia **Przed scaleniem**, zawsze, także przy wyłączonych
  automatycznych kopiach zapasowych. Zostaje, dopóki scalenie można cofnąć; rotacja kopii jej nie usunie. Gdyby nie
  było na nią miejsca, kreator pyta (**Zostaw obie (ponad limit)** albo **Usuń najstarszą inną kopię**). Bez kopii nic
  się nie zapisze: „Kopia się nie udała, więc nic nie zapisano.”
- **Zabezpieczenia:** gdy drzewo docelowe w międzyczasie się zmieniło, zestawienie zostaje przeliczone i nic nie
  zapisuje się na ślepo. Przed zapisem sprawdza się sumy i odwołania; gdy się nie zgadzają: „Sumy się nie zgadzają:
  nic nie zapisano.” Zamknięcie okna w trakcie zapisu niczego nie zepsuje: zapis się dokończy albo nic się nie zapisze.
- Zapis to jeden krok **Cofnij**.
- **Zapamiętanie reguł:** przy pliku GEDCOM, który podaje swój program, w szczegółowym zestawieniu stoi „Zapamiętać
  dla plików z {program}: …” ([A8.6.1](#A8.6.1)).
- **Granice:** przy **Tylko porównaj** głównym przyciskiem jest **Zapisz zestawienie…**: zapisuje zestawienie i zamyka
  kreator. Nic się nie zapisuje: drzewo, kopie zapasowe i pliki zostają, jak były, a planu porównania aplikacja nie
  dopuści do zapisu. Kontrola nie liczy do **Zmiany danych** pustych danych uzupełnionych zakresem **Brakujące osoby i
  puste dane**.
- **Obsługa:** przycisk „Dodaj 3 osoby i połącz 8” (bez nowych osób „Połącz 8 osób”), przy nowym drzewie „Utwórz
  drzewo z N osobami”.
- **Obowiązuje od:** aplikacja 3.32.0; zdania podsumowania, **Szczegółowe zestawienie…** i zapisane zestawienie bez
  danych osób żyjących w aplikacji nowszej niż 3.41.0
- **Od aplikacji 3.38.0:** przy odpowiedzi na udostępnione drzewo, przy którego udostępnieniu osoby żyjące były
  chronione, **Nie zostanie przejęte** wymienia także poprawki chronionych osób żyjących: wiersz osoby „chroniona
  osoba żyjąca, zmienione w odpowiedzi: {dane}”, w podsumowaniu „chronione osoby żyjące N”. Wartości nie ma w pliku,
  więc nic z nich się nie zapisuje ([A8.5.2](#A8.5.2)). Tak samo wymienia chronione domy: „chroniony dom, zmienione w
  odpowiedzi: Położenie”, w podsumowaniu „chronione domy N”. Z zakresem **Zmiany z udostępnienia** wyliczenie ma też
  grupy **Poprawki u istniejących osób** i **Rozstrzygnięte w kroku Co obowiązuje** ([A8.5.3](#A8.5.3)).

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/summary.ts (věty), src/merge/steps/step5-plan.ts, src/merge/plan-export.ts protectedPlan (údaje žijících, příklady nepřevzatých řádků) · strings.ts mergeWizard.sum*, sumDetail, sumBack, gCoupleFills, btnWriteSum · dirigent:spec/204 §8 -->
<!-- zdroj 3.38.0: app:7aeea9b2, 51dce35c src/merge/steps/step5-plan.ts (held, heldBackItem, heldBackLabel) · src/ui/share-ui.ts replyProtection · strings.ts mergeWizard.heldBackLabel, heldBackItem · dirigent:prace/1210-app-ux-opravy C8 -->
<!-- zdroj: app:debf50cc src/merge/steps/step5-plan.ts (skupiny, retentionAsk, targetChanged), src/merge/write.ts (backupBeforeMerge keepFor, storageFull, badTotals, one undo step strings.undo.mergeTrees) · src/data.ts:2047 backupBeforeMerge (bez ohledu na automatické zálohy, keepFor mimo rotaci) · src/snapshots.ts planRetention (keepFor se nesmaže) · strings.ts mergeWizard.gNew, gJoined, gFields, gLinks, gSources, gPlaces, gMedia, gSkipped, gNotTaken, skipWhy, whereTo, writeInto, writeNew, writeNewDesc, backupLine, savePlan, btnWrite, btnNewTree, backupFailed, retentionAsk, keepBoth, dropOldest, targetChanged, replanned, writingSafe, badTotals · dirigent:test/vysledek-1123-scenare-app.md N1 (doplněná prázdná pole se v kroku 5 nepočítají) · spec 134 §8, K0.2, K0.4, K0.5 · app:235afcd5 (134 N4, S-N2, S-N1: gFills, btnWrite …, doplnit F, jeden počet párů a údajů) · 834ceab8 (134 S-N3: gSourcesJoined, sourcesJoinedSum, prameny zdroje se mezi sebou nespojují) · a2567f81 strings.ts mergeWizard.otherPhoto · app:fcddfcab (K10.1) src/merge/write.ts (plán compare se nezapíše), src/merge/plan-export.ts exportPlan (počty slovy cntTotal), src/merge/ui.ts savePlan (.txt a .json), src/merge/wizard-ui.ts primary (compare: savePlan, finishCompare) · app:ad0ea45a step5-plan.ts merge-s5-remember -->

<a id="A8.11"></a>
## A8.11 Krok Gotowe i Historia scaleń

Po zapisie krok **Gotowe** mówi, co się stało, a scalenie zostaje w drzewie jako zapis, do którego można później
wrócić.

- **Co się stało:** „Scalono z drzewem …”, zdania podsumowania w czasie przeszłym i „Sumy się zgadzają: N osób w
  imporcie = połączone + nowe + niedodane”; kopia **Przed scaleniem** jest w Kopiach zapasowych.
- **Działania:** **Pokaż w drzewie**, **Zapisz jako listę osób** ([A11](A11-lists-of-people.md)), **Sprawdź drzewo**
  ([A5](A5-tree-check.md)), **Cofnij scalenie…** ([A8.12](#A8.12)) i **Szczegółowe zestawienie…**.
- Po scaleniu pliku innego programu do istniejącego drzewa karta **Co dalej** się nie pokazuje; sprawdzanie danych
  jest tutaj. Nowe drzewo z pliku innego programu kartę dostaje ([S6.4](S6-tree-from-another-program.md#S6.4)).
- Szczegółowe zestawienie i Historia scaleń podają też **Uzupełnione dane** i liczbę połączonych źródeł, z tymi samymi
  liczbami co przed zapisem.
- **Historia scaleń:** każde scalenie do drzewa z datą, źródłem, liczbami (nowe, połączone, dane) i stanem
  **obowiązuje**, **częściowo cofnięte** albo **cofnięte**. Przy scaleniu **Otwórz zestawienie** i **Cofnij…**; w oknie
  także **Kopie…** i **Historia zmian…**. Całe drzewo przywracają kopie zapasowe; tu można cofnąć tylko to, co wniosło
  jedno scalenie.
- **Granice:** zapis scaleń drzewo nosi od wersji danych 26; starsze wersje aplikacji otwierają takie drzewo tylko do
  odczytu. Scaleń sprzed aplikacji 3.32.0 w historii nie ma.
- **Obsługa:** działania drzewa → **Historia scaleń…** (tylko przy drzewie, które ma scalenia); Zarządzanie drzewami,
  ⋯ przy drzewie → **Historia scaleń…**.
- **Obowiązuje od:** aplikacja 3.32.0; zdania w czasie przeszłym w aplikacji nowszej niż 3.41.0

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step6-done.ts · strings.ts mergeWizard.doneTitle, sum*Past, undoMerge, stPartial, stUndone, undoEllipsis -->
<!-- zdroj: app:debf50cc src/merge/steps/step6-done.ts (notes inHistory, noNextCard), src/merge/ui.ts step6Env (noNextCard = !newTree && gedcom) · src/ui/tree-actions.ts:199 menuHistory (jen se záznamy) · src/ui/merge-history-ui.ts · strings.ts mergeWizard.doneTitle, doneTotals, doneBackup, showInTree, saveAsList, checkTree, undoMerge, inHistory, noNextCard, menuHistory, histTitle, histLead, stValid, stPartial, stUndone, histCounts, openList, undoEllipsis, histBackups, histChanges · CHANGELOG.cs.md 3.32.0 (datová verze 26) · spec 134 §9 · app:235afcd5, 834ceab8 (doplněné údaje a spojené prameny v kroku 6 a historii) -->

<a id="A8.12"></a>
## A8.12 Cofnięcie scalenia

**Cofnij scalenie** bierze z powrotem tylko to, co wniosło jedno scalenie. Praca wykonana po scaleniu nie znika.

- **Co się cofa:** **Zostaną usunięte** nowe osoby scalenia z jego parami, źródłami, miejscami i plikami; **Zostaną
  przywrócone** zmienione dane do wartości sprzed scalenia; **Zostaną przywrócone w drzewie** pary, osoby, źródła i
  pliki drzewa, z którymi scalenie się powiązało, jak były przed nim; **Połączenia zostaną cofnięte**: osoby drzewa
  zostaną, tylko bez danych ze scalenia.
- **Zostanie, bo od tego czasu się zmieniło:** osoba lub dana edytowana po scaleniu, dana potwierdzona, osoba z nowym
  krewnym, rzecz, na której opiera się późniejsze scalenie, i rzecz, którą cytuje coś, co zostaje. Przy każdej pozycji
  można wybrać **Zostaw** albo **Cofnij**.
- Obraz, który scalenie zastąpiło, przywraca tylko kopia **Przed scaleniem**. Kreator pokazuje też różnicę wobec
  przywrócenia kopii: kopia cofnęłaby też wszystko inne, co od scalenia stało się w drzewie.
- **Cofnij wszystko** albo **Wybierz tylko niektóre…** (cofa się tylko to, co jest zaznaczone). Częściowo cofnięte
  scalenie można cofać dalej. Cofnięcie robi kopię zapasową **Przed cofnięciem scalenia**, zawsze, także przy
  wyłączonych automatycznych kopiach; rotacja jej nie usunie, dopóki scalenie można ponowić. Cofnięcie jest w historii
  zmian i można je odwrócić (**Ponów scalenie**).
- Osobne drzewo, które scalenie założyło z grupy bez powiązania ([A8.8](#A8.8)), zostaje; okno je wymienia.
- **Granice:** w zablokowanym drzewie scalenie można cofnąć po odblokowaniu w Zarządzaniu drzewami; w drzewie tylko do
  odczytu, gdy będzie można je edytować. Gdy na scaleniu opiera się późniejsze scalenie, kreator to mówi. Cofnięcie
  scalenia, które jest już w badaniu, opisuje [A8.13](#A8.13).
- **Obsługa:** krok **Gotowe** → **Cofnij scalenie…**; **Historia scaleń…** → **Cofnij…**; przycisk „Usuń N osób”.
- **Obowiązuje od:** aplikacja 3.32.0

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d strings.ts mergeWizard.undoTitle, uWhat, undoLead, undoOwnTrees, segUndo, pickAll, pickLead, redo, backups pre-merge-undo -->
<!-- zdroj: app:debf50cc src/merge/undo-plan.ts, src/merge/undo-view.ts, src/ui/merge-history-ui.ts (zápis se zálohou write.ts writeUndo, AuditLogManager, toast s redo) · strings.ts mergeWizard.undoTitle, undoLead, uRemove, uRestore, uUnjoin, uRemoveDesc, uRestoreDesc, uUnjoinDesc, uKeepHead, uEdited, uProven, uRelative, uLaterMerge, uUsed, uPicture, segKeep, segUndo, vsBackup, pickSome, pickAll, pickLead, btnUndo, builtOn, partlyDone, lockedUndo, undoReadOnly, undoNothing, undone, redo · spec 134 §10 · app:235afcd5 strings.ts mergeWizard.uTree, uTreeDesc · e2a6d712 strings.ts backups pre-merge-undo „Před odvoláním sloučení“ (134 N5, keepFor) -->

<a id="A8.13"></a>
## A8.13 Scalenie do drzewa z badaniem

Do drzewa połączonego z badaniem scalenie zapisuje się w aplikacji, a do badania nic nie trafia samo. O wysłaniu
rozstrzyga człowiek w kroku **Gotowe**.

- Połączenie drzewa z badaniem zostaje. Nowe osoby i powiązania czekają w aplikacji („niewysłane do badań · N osób”),
  dopóki nie zostanie wybrane **Wyślij do badań…**; bez tego zostają tylko w aplikacji.
- Do badania dane trafiają jako „Z drzewa (niezweryfikowane)”, nigdy jako udokumentowane. Osoby badania zachowują
  numery, stan danych i cytaty. Badanie dostaje zmiany przez most; agent nie jest uruchamiany. Gdy agent właśnie
  pracuje, wysłanie czeka na koniec jego kroku.
- Badanie w starszej wersji nie zna wysyłania po scaleniu: całe drzewo wysyła się przez **Co zostanie wysłane**
  ([S1](S1-connecting-app-and-research.md)).
- **Co zostanie wysłane:** zdanie wstępne ma te same liczby co lista pod nim: „Do badań Horákovi: 5 nowych osób,
  2 inne zmienione osoby, 3 pary, 4 źródła.” Łączący „?” nie jest nową osobą; nowa para liczy się przy swoich
  partnerach, a **Pary** to tylko własne zmiany pary. Bez dokładnej listy zostaje zdanie z tym, co scalenie wniosło.
- **Cofnięcie przed wysłaniem:** badanie nic nie dostaje. **Po wysłaniu:** w aplikacji cofnięcie następuje od razu,
  a to, co usunie, trafia do badania z następnym wysłaniem jak każde inne usunięcie
  ([S2.6](S2-edits-from-the-app.md#S2.6)). Cofnięcie w aplikacji usuwa także osoby, którym wysłanie nadało numer
  badania (numer nie jest edycją).
  - Okno mówi „Scalenie wysłano do badań {data}, więc badania mają już jego osoby. To, co cofnięcie usunie w aplikacji,
    trafi do badań z następnym wysłaniem: badania też to usuną albo najpierw zapytają – gdy potwierdza to zapis, gdy
    w międzyczasie zmieniło się to w badaniach albo gdy naraz brakuje wielu osób.”
  - Krok w terminalu to tylko dodatkowa możliwość: „W aplikacji cofnięcie nastąpi od razu. Całe wysłanie można też
    cofnąć jednym krokiem w terminalu badań:” z poleceniem `strom sync undo I0042` i **Kopiuj**; przy znanym numerze
    materiału także **Cofnij w badaniu**, które proponuje też komunikat „Scalenie cofnięte…”. Bez znanego numeru
    pokazuje `I…`, gdzie numer znaleźć (`strom input list`), i link do pomocy **Osoba usunięta w aplikacji**
    ([S2.6](S2-edits-from-the-app.md#S2.6)).
  - Badanie 1.45.0 i starsze samo osób nie usunie. Okno to mówi („Cofnięcie w aplikacji nie usunie ich stamtąd.”)
    i krok w terminalu jest potrzebny; do tego czasu badanie przy następnej wersji przywróci osoby, a aplikacja
    zaproponuje ich usunięcie.
- **Granice:**
  - **Nowe drzewo** z importu nie będzie połączone z badaniem; zapis do nowego drzewa (kopia celu z importem) to
    kopia bez badania ([S1.10](S1-connecting-app-and-research.md#S1.10));
  - kopia drzewa z badania i drzewo bez badania po scaleniu nic nie wysyłają;
  - gdy z badaniem jest połączone źródło, a cel nie, połączenie nie przechodzi do celu; kreator proponuje zamianę
    kierunku;
  - gdy połączone są oba drzewa, powiązanie ani numery źródła nie przechodzą, a osoby źródła są w badaniu celu nowe;
  - gdy te same osoby są też w innym drzewie połączonym z badaniem, kreator na to zwraca uwagę.
- **Obowiązuje od:** aplikacja 3.32.0
- **Od aplikacji 3.33.0 z badaniem 1.38.0:** „Z drzewa” dotyczy także drzewa, które samo nie miało zapisu o imporcie
  (starsze drzewo, drzewo wpisane ręcznie, plik Stromu): scalenie mu go zakłada. Badanie trzyma takie dane jako
  z drzewa, nie jako potwierdzone przez człowieka ([S6.10](S6-tree-from-another-program.md#S6.10)).

<!-- zdroj: app:debf50cc src/merge/ui.ts step6Research (mergeHold, unsentMerges), src/merge/research-hold.ts, research-marks.ts, same-people.ts · strings.ts mergeWizard.researchKept, resStep5, resPending, sendRes, keepLocal, notSent, resSendLead, resSendNote, resSent, resUndoStep, resUndoHelp, resUndoHelpLink, resComesBack, copy, resAgent, resOld, resNewTree, resSwap, resSwapBtn, resTwo, resSamePeople, modeNewDesc · src/help/topics.ts:38 HELP_LINKS.mergeUndoResearch = 'S2.6' · undoResearchStep (jen záznam I\d+) · research:src/commands/sync.ts:627 sync undo · spec 134 K9.1–K9.6 · app:7a317a1e resSendLeadList (134 V-N5) · 20fb4782 (134 V-N3: číslo výzkumu není úprava, resSent, resUndoStep) · fd794063, 023879dd src/ui/research-undo-step.ts (Kopírovat, undoStepInput, undoStepRun, hlášení odvolání) · f3c66503 (zápis do nového stromu = kopie bez výzkumu) · 3.33.0: app:46973902 src/merge/merged-import.ts, src/import-origin.ts · research:f19661bb (origin.import) · app:7508fd23 src/merge/undo-view.ts undoResearchView (deletionsGo: resSentGoes, resUndoStepChoice; jinak resSent, resUndoStep, resComesBack), src/ui/deleted-things-ui.ts deletionsTakenByResearch (sync.deleted) -->
