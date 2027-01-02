<a id="A3"></a>
# A3 Udokumentowanie w aplikacji

Jak w aplikacji zapisuje się źródła, cytuje się je, dołącza wycinki i pliki oraz gdzie aplikacja sama pokazuje, czego
brakuje. Opisuje aplikację Strom 3.21.2 (i badanie 1.25.2); zmiany z nowszej wersji mają przy sobie jej numer. Jak pewna
jest dana i jak liczy się udokumentowanie osoby, opisuje [R3.8](R3-verification-and-citation.md#R3.8); import źródeł
z GEDCOM jest w [A2](A2-loading-a-family-tree.md).

<a id="A3.1"></a>
## A3.1 Źródło to jeden zapis

Źródło to jeden konkretny zapis: chrzest, ślub, zgon. Drzewo ma jedną listę źródeł. Osoby i dane tylko się do nich
odwołują, więc jeden zapis może dokumentować wiele osób i wiele danych.

- Pola: **Tytuł** (obowiązkowe), **Archiwum**, **Sygnatura**, **Folio/strona**, **Skan**, **Dalsza lokalizacja**,
  **URL**, **Notatka**. Gdzie wpis stoi w księdze, opisuje [A3.9](#A3.9). Pod **Więcej: transkrypcja, data zapisu,
  wiarygodność** są **Transkrypcja zapisu**, **Data zapisu** i **Wiarygodność źródła**. Sekcja jest otwarta, gdy któreś z nich
  jest wypełnione.
- **Data zapisu** mówi, kiedy zapis sporządzono. Może się różnić od daty zdarzenia, np. chrzest zapisany później.
- **Wiarygodność źródła** ma trzy stopnie: **Oryginał**, **Odpis / indeks**, **Niepewne**. Drugie kliknięcie
  wybranego stopnia go anuluje. Jak traktuje ją badanie, opisuje
  [R3.2.1](R3-verification-and-citation.md#R3.2.1).
- **Granice:** bez tytułu źródła nie da się zapisać („Brak tytułu źródła”). Nieprawidłowa **Data zapisu** się nie
  zapisze. Wartość wiarygodności 0 z importu GEDCOM pokazuje się jako **Niepewne** i zostaje, dopóki nie wybierze się
  innego stopnia. Usunięcie źródła usuwa wszystkie jego cytaty; aplikacja najpierw pyta i mówi, w ilu miejscach jest
  cytowane.
- **Obsługa:** **Akcje → Źródła** (lista źródeł drzewa z liczbą cytatów „n×”, wyszukiwanie od 11 źródeł, sortowanie
  według tytułu); **Edycja źródła**, **Dodaj źródło**. Pozycja **Źródła** w menu **Akcje** jest tylko przy drzewie,
  które można edytować, i tylko wtedy, gdy jakieś źródło już istnieje lub włączone jest **Ustawienia → Karta osoby →
  Pola zaawansowane**.
- **Obowiązuje od:** aplikacja 1.4.0; **Wiarygodność źródła** i **Data zapisu** 3.1.0; **Sygnatura**, **Folio/strona**,
  **Skan** i **Dalsza lokalizacja** 3.27.0 (wcześniej **Archiwum / instytucja** i **Sygnatura / strona**)
- **Od aplikacji 3.27.0:** **Wiarygodność źródła** to domyślna wiarygodność jego cytatów. Cytat, który ma własną
  wiarygodność (z importu GEDCOM, [A2.6.1](A2-loading-a-family-tree.md#A2.6.1)), zachowuje ją, nawet gdy domyślna się
  zmieni; pozostałe cytaty idą za zmianą. Dana pokazuje wiarygodność swojego cytatu ([A3.6](#A3.6),
  [S7.1](S7-reliability-and-verification.md#S7.1)). Wcześniej wiarygodność oceniała tylko całe źródło.

<!-- zdroj: app:src/types.ts Source · od 3.27.0: app:9732853b strings.ts sources.fieldRepository/fieldCallNumber/fieldFolio/fieldImage/fieldReference · src/ui/sources.ts:214 renderSourcesList, :327 deleteSource, :531 fillSourceEditor, :576 wireSourceEditor, :667 renderQualityControl, :733 saveSourceFromModal · src/ui/tree-management.ts:675 isSourcesMenuOffered · src/settings.ts:320 isAdvancedFields · strings.ts sources.titleHint/fieldTitle/fieldRepository/fieldReference/fieldUrl/fieldNote/more/fieldTranscript/fieldRecordDate/recordDateHint/reliabilityLabel (index.html source-quality-label)/quality1-3/titleRequired/citations/deleteConfirm, advanced.settingLabel · 3.27.0 výchozí spolehlivost: app:dde0151a src/citation-quality.ts setCitationQuality, citation-quality-shown.test.ts (formulář = výchozí) -->

<a id="A3.1.1"></a>
### A3.1.1 Transkrypcja i Transkrypcja zweryfikowana

**Transkrypcja zapisu** to tekst zapisu tak, jak go odczytał użytkownik. Przy drzewie połączonym z badaniem
ustawienie **Moje transkrypcje źródeł** określa, jak traktuje ją badanie
([R3.5.1](R3-verification-and-citation.md#R3.5.1)). Edytor pokazuje zależnie od tego jedno z trzech:

- pole wyboru **Transkrypcja zweryfikowana**: przy ustawieniu **Wskazówka** zawsze; przy **Udokumentowane** tylko
  przy źródle wysłanym przed przełączeniem i od tego czasu niezmienionym albo przy źródle, które już jest zaznaczone;
- wiersz „Obowiązuje jako pierwszy odczyt (ustawienie drzewa „Udokumentowane”)”: przy **Udokumentowane** i nowym lub
  zmienionym źródle;
- nic: drzewo bez badania, źródło bez transkrypcji albo transkrypcja, którą badanie odczytało samo.
- Przy transkrypcji, którą odczytało badanie, edytor ostrzega: poprawka zapisze się jako odczyt użytkownika, a badanie
  porówna ją ze skanem. W podglądzie źródła pod transkrypcją jest „Transkrypcję odczytał użytkownik / odczytało
  badanie / odczytali użytkownik i badanie”.
- **Granice:** zaznaczenie nie zmienia stopnia pewności w aplikacji, rozstrzyga badanie. Gdy pola wyboru nie widać,
  **Transkrypcja zweryfikowana** zostaje tylko wtedy, gdy transkrypcja się nie zmieniła.
- **Obsługa:** edytor źródła, **Więcej: transkrypcja, data zapisu, wiarygodność**; w **Akcje → Źródła** filtr
  **Transkrypcja niezweryfikowana** (tylko przy drzewie **Udokumentowane** ze starszymi niezweryfikowanymi źródłami).
- **Obowiązuje od:** aplikacja 3.9.0
- **Od aplikacji 3.24.0:** tłumaczenie transkrypcji, które wysłało badanie ([R3.4](R3-verification-and-citation.md#R3.4)),
  jest pod transkrypcją jako zwinięta sekcja **Tłumaczenie transkrypcji**: w podglądzie źródła i na karcie źródła na
  stronie osoby. Notatka źródła się przez to nie zmienia; edytor notatki pokazuje ją całą. Źródło bez tłumaczenia
  wygląda jak wcześniej.
- **Od aplikacji 3.25.0:** transkrypcję, którą czytało tylko badanie, można w podglądzie źródła potwierdzić bez zmiany
  tekstu ([A3.1.3](#A3.1.3)).

<!-- zdroj: app:src/research-sync.ts:357 researchReadSource, :365 isOlderSource, :377 verifiedOffer, :385 unverifiedOlderSources · src/ui/sources.ts:618 renderSourceReading, :658 sourceVerifiedValue, :296 renderSourcesFilter, :377 renderSourceViewer · strings.ts sources.verified/verifiedHintGuide/verifiedHintOlder/verifiedByTree/readBy/userReadingNote/filterUnverified · překlad (od 3.24.0): src/source-translation.ts SOURCE_TRANSLATION_LABELS, splitSourceTranslation · strings.ts viewerTranslation, translation · commit c2942b0 -->

<a id="A3.1.2"></a>
### A3.1.2 Usuń źródło w śledzonym drzewie

Przy drzewie, które aplikacja śledzi na żywo z badania, źródło można usunąć bezpośrednio w badaniu. Badanie wycofuje
źródło ([R3.10](R3-verification-and-citation.md#R3.10)): z danych i opowieści znikają jego cytaty, daty, miejsca,
imiona ani tekst opowieści się nie zmieniają, a usunięcie można cofnąć.

- Okno **Źródła** jest przy śledzonym drzewie tylko do odczytu: bez edycji i dodawania, w wierszu źródła jest tylko
  kosz. Gdy badanie nie odpowiada, kosz jest nieaktywny i po najechaniu mówi „Usunięcie źródła działa, gdy badanie
  jest uruchomione.” Na urządzeniu dotykowym w wierszu zamiast kosza jest **⋯** z arkuszem od dołu: **Otwórz
  źródło** i **Usuń źródło…**.
- Okno **Usunąć źródło?** najpierw sprawdza w badaniu, co opiera się na źródle („Sprawdzanie w badaniu, co odwołuje
  się do źródła…”), i dopiero potem pozwala usunąć. Pod nagłówkiem **Co opiera się na źródle** mówi, ile cytatów
  przy danych i ile opowieści cytuje źródło, oraz po wierszach:
  - **Dane** i **Bez źródła**: które dane zostaną bez źródła („Dane pozostaną, tylko bez cytowania.”) i które mają
    też inne źródło;
  - **Mniej pewne**: ile danych stanie się mniej pewnych;
  - **Opowieści**: „Tekst opowieści pozostanie; źródło wypadnie tylko z listy źródeł opowieści.” Kod źródła
    w tekście pozostanie, tylko już nie jako odnośnik;
  - **Rozbieżności**: rozbieżność pozostaje i zostanie oznaczona „źródło wycofane – do przejrzenia”
    ([S3.4.1](S3-what-the-research-knows.md#S3.4.1)); przy rozstrzygniętej „decyzja pozostaje”. Rozbieżność nie
    zamyka się sama;
  - **Zadania** (otwarte, w toku, odłożone, czeka): zadanie tylko na tym źródle zakończy się jako porzucone, z innego
    zadania źródło wypadnie z miejsc zadania; mówi też, gdy nad zadaniem właśnie pracuje agent. **Cofnij** przywróci
    zadania do obecnego stanu;
  - **Pliki**: plik pozostanie w Materiałach, tylko bez powiązania ze źródłem; obrazy z archiwum pozostaną przy
    źródle. Gdy źródło powstało z pliku drzewa genealogicznego, okno to mówi; usunąć także plik można w Materiałach
    ([A3.5.17](#A3.5.17)).

  Źródło, którego nic nie cytuje, ma tylko „Nic nie cytuje źródła.”
- Po **Usuń źródło** powiadomienie mówi „Źródło … usunięte w badaniu.” z **Cofnij**. **Cofnij** przywraca źródło
  wraz z cytatami; cytatu, którego dana w międzyczasie się zmieniła, przywrócić nie można, a powiadomienie mówi, ile
  ich jest. Później źródło można przywrócić w badaniu (`strom source restore`).
- **Pilnuje kod:**
  - usunięcie obowiązuje tylko dla wykazu, który okno pokazało, i najwyżej 15 minut. Gdy wykaz w międzyczasie się
    zmienił albo potwierdzenie wygasło, okno pokazuje nowy wykaz i usunięcie trzeba potwierdzić ponownie;
  - gdy badanie właśnie zapisuje, usunięcie zostanie za chwilę ponowione. Przy źródle, którego w badaniu już nie ma,
    drzewo wczyta się ponownie; źródło już wycofane okno zgłosi;
  - badanie tylko do odczytu (zapieczętowane na innym komputerze) usunięcia nie zaoferuje.
- **Granice:**
  - tylko przy śledzonym drzewie badania, które umie usuwać źródła, i tylko przy źródle z badania; nie przy kopii
    drzewa. Usunięcie przy edycji drzewa z badania opisuje [S2.6.1](S2-edits-from-the-app.md#S2.6.1);
  - **Cofnij** potrzebuje uruchomionego badania; inaczej powiadomienie mówi, że źródło można przywrócić w badaniu.
    Źródła scalonego albo wycofanego w badaniu inaczej przywrócić nie można.
- **Obsługa:** aplikacja: **Akcje → Źródła** → kosz (na urządzeniu dotykowym **⋯** → **Usuń źródło…**) → **Usuń
  źródło**; powiadomienie → **Cofnij**. Pozycja **Źródła** jest przy śledzonym drzewie w menu tylko wtedy, gdy
  usunięcie można zaoferować.
- **Obowiązuje od:** aplikacja 3.31.0 z badaniem 1.36.0

<!-- zdroj: app:d527ffdd src/source-retract.ts sourceRetractOfferedIn (null bez sledování, jen ke čtení, kopie link.copy, bez brány source.retract; off když most neodpovídá), RETRACT stavy · 9d91f035, 4178ef85 src/ui/sources.ts sourcesReadOnly, openSourceRowSheet, source-retract-ui.ts (dialog, toast Vrátit, /source/restore) · src/ui/tree-management.ts isSourcesMenuOffered (zamčený strom jen se sourceRetractOffered) · strings.ts sources.retract.* (trashOff, rowMenu, menuDelete, menuOpen, title, intro, loading, usesTitle, counts, rows, bare, hasOther, lowered, storyKeep, storyCode, conflictReview, conflictDecided, conflictNever, taskState, taskDropped, taskNarrowed, taskDoing, tasksBack, filesStay, images, fileTree, undoLater, noCites, go, changed, expired, busyWait, gone, already, readonly, toast, undo, restored, restoredPart, restoreDown, notRestorable) · SPEC.md 1120-app-117-smazani · research:e6bbfb40 src/core/sourceretract.ts RETRACT_CONFIRM_MS · spec 117 §1–§3, J3 -->

<a id="A3.1.3"></a>
### A3.1.3 Potwierdzenie transkrypcji badania

Transkrypcję, którą czytało tylko badanie, może użytkownik potwierdzić: sam przeczytał zapis i transkrypcja się
zgadza. Tekst się nie zmienia; transkrypcja obowiązuje wtedy także jako odczyt użytkownika
([R3.5.2](R3-verification-and-citation.md#R3.5.2)).

- W podglądzie źródła na końcu wiersza „Transkrypcję odczytało badanie“ jest mały przycisk **Potwierdź
  transkrypcję** („Transkrypcja zgadza się z zapisem. Będzie obowiązywać także jako odczyt użytkownika.“). Po
  potwierdzeniu wiersz brzmi „Transkrypcję odczytało badanie, użytkownik potwierdził ją ‹data›“, a przycisk to
  **Cofnij potwierdzenie** („Transkrypcja znów będzie obowiązywać tylko jako odczyt badania.“).
- **Granice:**
  - tylko przy źródle z transkrypcją, którą badanie zna i czytało tylko ono; transkrypcji, którą użytkownik
    przeczytał inaczej, potwierdzić nie można;
  - tylko w drzewie połączonym z badaniem, którego most przyjmuje potwierdzenia; nie w Archiwum Strom, w badaniu
    czekającym na agenta ani w drzewie otwartym tylko do odczytu;
  - gdy badanie nie działa, przycisk jest w spoczynku ze zdaniem „Potwierdzić można, gdy badanie działa.“ (przy
    cofnięciu „Cofnąć potwierdzenie można, gdy badanie działa.“);
  - potwierdzenie zapisuje badanie, nie aplikacja. Odpowiedź widać od razu; do drzewa trafi z następną wersją
    badania;
  - badanie może odmówić, a aplikacja powie dlaczego: transkrypcja w międzyczasie się zmieniła („Nowe brzmienie
    można potwierdzić, gdy dotrze.“), źródło jest scalone, wycofane albo nie ma go już w badaniu, albo badanie
    zapisała ostatnio nowsza wersja Strom Research;
  - potwierdzenie nie zmienia stopnia pewności w aplikacji; decyduje badanie.
- **Obsługa:** aplikacja: **Akcje → Źródła** → źródło → **Potwierdź transkrypcję** / **Cofnij potwierdzenie**;
  dotyczy także drzewa, które aplikacja śledzi na żywo z badania.
- **Obowiązuje od:** aplikacja 3.25.0, badanie 1.29.0

<!-- zdroj: app:v3.30.0 src/source-confirm.ts (SOURCES_CONFIRM_FEATURE sources.confirm, SOURCE_CONFIRM_TIMEOUT_MS, sourceConfirmAction, sourceConfirmOffer: agentless, readOnly, rest) · src/ui/source-confirm-ui.ts (prohlížeč pramene, odpověď hned, strom až s další verzí výzkumu _STROM_READ/_CONF/_TXT) · strings.ts sources.readConfirmed, sources.confirm.action/actionTitle/undo/undoTitle/restConfirm/restUndo/changed/merged/retracted/reader/none/archive/locked · CHANGELOG.cs.md 3.25.0 · research:src/core/confirm.ts -->

<a id="A3.2"></a>
## A3.2 Cytat: co źródło dokumentuje

Cytat mówi, którą daną źródło dokumentuje. Cytuje się do osoby, do jej urodzenia i zgonu, do pojedynczego zdarzenia
osoby, do ślubu i do wspólnego zdarzenia pary. Z cytatów aplikacja liczy poziom udokumentowania osoby
([R3.8.1](R3-verification-and-citation.md#R3.8.1)).

- W edycji osoby: sekcja **Źródła** (cytaty do osoby), **+ źródło** pod polem urodzenia i zgonu, cytaty przy każdym
  zdarzeniu; przy związku **Cytuj źródło (księga ślubów…)**. Cytat to etykieta z tytułem źródła; kliknięcie otwiera
  podgląd źródła, × usuwa cytat (**Usuń cytowanie**), źródło zostaje.
- Poza edycją osoby (menu osoby **Źródła**, wyróżnienie [A3.7](#A3.7)) w wyborze źródła pokazuje się **Dokumentuje**:
  **Osobę** / **Urodzenie** / **Zgon**. Zgon tylko przy osobie ze zgonem. Gdy urodzenie nie ma jeszcze źródła, wybór
  zaczyna się na **Urodzenie**.
- **Granice:** cytat nie ma stopnia pewności. Źródło dołączone tylko do osoby dokumentuje osobę, nie urodzenie.
  Drzewo tylko do odczytu, drzewo zablokowane i osoba zablokowana nie pozwalają cytować. Przy osobie sekcje źródeł
  i załączników są widoczne, gdy włączone jest **Pola zaawansowane** albo gdy coś jest już wypełnione.
- **Obsługa:** zob. wyżej; wybór źródła opisuje [A3.2.1](#A3.2.1).
- **Aplikacja nowsza niż 3.42.0:** **+ źródło** przy urodzeniu, zgonie, wydarzeniu i ślubie jest widoczne także bez
  **Pól zaawansowanych**. Przy nowej osobie najpierw zapisywana jest osoba, potem otwiera się wybór źródła; przy nowym
  wydarzeniu link pojawia się po zapisaniu. W oknie nowego partnera jest przy urodzeniu i zgonie, dla ślubu dopiero
  w panelu **Relacje**. **Pola zaawansowane** nadal sterują źródłami osoby jako całości i załącznikami.
- **Obowiązuje od:** aplikacja 1.4.0; **Dokumentuje** i **+ źródło** 3.5.0

<!-- zdroj: app:src/ui/sources.ts:1220 renderSourceChips, :1288-1306 unciteBirthSource…unciteEventSource, :1331 showSourcePickerForPersonId, :1343 showSourcePickerForFact, :1356 renderSourcePickerFact, :1399 showSourcePickerForPartnership · src/ui/person-sources-ui.ts:114 canCiteOnPerson · src/settings.ts:320 · strings.ts sources.sectionTitle/citeAdd/citePartnership/remove/pickerFactLabel/pickerFactPerson, advanced.settingHint -->

<!-- zdroj: app:5ff06ef3 src/ui (+ pramen u události i bez Pokročilých polí, nová osoba se nejdřív uloží) -->

<a id="A3.2.1"></a>
### A3.2.1 Wybór źródła

- **Cytuj źródło** otwiera wybór. Szuka się w tytule, archiwum, sygnaturze i transkrypcji. Źródeł już cytowanych przy
  tej samej danej się nie proponuje.
- **Ostatnio używane**: do 5 źródeł, osobno dla każdego drzewa w tej przeglądarce. Pokazują się tylko wtedy, gdy
  drzewo ma więcej niż 8 źródeł, a wyszukiwanie jest puste.
- **Nowe źródło…** wypełnia tytuł według tego, co się cytuje: „Urodzenie – Marie Vlková, 1865”, „Ślub – Josef Horák
  i Marie Vlková, 1890”. Roku brak, gdy nie jest znany. Nowe źródło zostaje od razu zacytowane.
- **Inna strona** przy źródle w wyborze: nowe źródło z tym samym tytułem, archiwum, odnośnikiem, wiarygodnością
  i notatką; z sygnatury znika strona, z notatki wiersze ze stroną i z datą zapisu. Gdy tytuł księgi wymienia osobę
  z drzewa, proponuje się tytuł według cytowanej danej.
- **Kolejny zapis z tej samej księgi** (podgląd i edytor źródła): nowe źródło z tym samym archiwum i odnośnikiem;
  sygnatura bez numeru i daty zapisu, czyli księga, skan i strona („ks. 12, skan 5, s. 3, wpis 2 (3.04.1801)” →
  „ks. 12, skan 5, s. 3”). Sygnatura, w której aplikacja nie rozpozna części z zapisem, zostaje cała i zaznaczona do
  sprawdzenia. Otwarte z etykiety cytatu zostaje od razu tam zacytowane.
- **Obowiązuje od:** aplikacja 3.1.0 (**Ostatnio używane**, **Kolejny zapis z tej samej księgi**); **Inna strona**
  3.9.0; 3.25.0: **Kolejny zapis z tej samej księgi** bez numeru i daty zapisu
- **Od aplikacji 3.27.0:** szuka się także w sygnaturze, folio i skanie. Przy źródle z polami ([A3.9](#A3.9))
  **Kolejny zapis z tej samej księgi** przejmuje archiwum, sygnaturę i odnośnik; **Folio/strona**, **Skan** i **Dalsza
  lokalizacja** zostają puste, a kursor stoi w **Folio/strona**. **Inna strona** przy źródle z polami przejmuje także
  sygnaturę. Starsze źródło (lokalizacja jednym tekstem) zachowuje się jak dotąd.
- **Od aplikacji 3.38.0:**
  - **Inna strona** przy źródle z polami wypełnia **Skan** kolejnym numerem („poprzedni 48 + 1”; z × **Usuń wstępne
    wypełnienie**). Odnośnik, który kończy się numerem poprzedniego skanu, idzie razem z nim: „…/48” → „…/49”,
    „…_048” → „…_049” („numer skanu w adresie: 48 → 49”); tak samo po nadpisaniu lub usunięciu skanu.
    **Folio/strona** zostaje puste, a pod nim stoi „poprzednio: fol. 12”. Nadpisany skan nie jest już przeliczany;
  - bez numeru skanu (skan pusty albo niebędący liczbą) **Inna strona** pomija w odnośniku numer skanu poprzedniego
    zapisu: z „…/48”, „?pg=48” albo „#page=48”. Odnośnik, w którym numeru skanu nie ma, zostaje bez zmian;
  - **wybór bez wyszukiwania** ma zawsze trzy grupy, żadne źródło dwa razy: **Ostatnio używane** (najwyżej 5), **Z
    rodziny** (źródła cytowane przy rodzicach, ich ślubie, rodzeństwie, partnerach i dzieciach osoby, przy której się
    cytuje, z informacją, przy kim: „u ojca Josef Horák”, „u rodziców”) i **Pozostałe** (według tytułu).
    Z wyszukiwaniem lista jest jedna, według tytułu;
  - **wpis innej osoby:** źródło, którego tytuł wymienia pełnym imieniem i nazwiskiem inną osobę z drzewa
    („Urodzenie – Josef Horák, 1851” przy cytowaniu u Marie Horákovej), ma etykietę „wpis innej osoby”, a wybranie go
    tworzy z niego **Inną stronę**. Zacytować je bezpośrednio można małym odnośnikiem **cały wpis** („Zacytuj właśnie
    ten wpis”). Wpis ślubu, który wymienia także partnera osoby, pozostaje jej wpisem.

<!-- zdroj 3.38.0: app:b48638f2 src/source-page.ts nextImage, imageNumberInUrl, urlForImage, makeOtherPage (image → odkaz s ním, jinak bookUrl) · src/source-picker-groups.ts familyCitations, pickerGroups (recent nejvýš 5, rodina, ostatní, nic dvakrát), namesAnotherPerson · src/ui/sources.ts renderSourcePickerList (bez podmínky > 8 pramenů), otherPage hints · strings.ts sources.fromFamily, others, otherPersonRecord, wholeRecord, wholeRecordTitle, citedAt, citedAtParents, citedRel, prevFolio, prevImagePlus, urlImage, prefillClear · dirigent:spec/178 §6, §8 · dirigent:prace/1210-app-178-p2 -->
<!-- zdroj 3.38.0: app:0fbe7d4d src/source-page.ts bookUrl (cesta, parametr, kotva; bez snímku beze změny), src/ui/sources.ts otherPageFromPicker · src/__tests__/source-page.test.ts · dirigent:prace/1210-app-ux-opravy C3 -->
<!-- zdroj: app:src/ui/sources.ts:1427 renderSourcePickerList, :322 sourceMatches, :1475 currentCitationSourceIds, :1505 noteRecentSource, :1526 otherPageFromPicker, :1554 createSourceFromPicker, :1569 suggestedSourceTitle, :1181 startSameBookEntry · src/settings.ts:12 RECENT_SOURCES_MAX · strings.ts sources.pickTitle/searchPlaceholder/recent/all/createNew/newTitleMarriage/otherPage/otherPageTitle/sameBook · 3.25.0: app:7327b758 src/source-page.ts sameBookReference (ENTRY_PART, DATE_PART, whole), src/ui/sources.ts:1217 (nepoznaný tvar označený) · CHANGELOG.cs.md 3.25.0 · dirigent:test/vysledek-1107-nejista-mista.md · 3.27.0: app:9732853b (další zápis s poli, Jiná stránka se signaturou), c3278633 sourcePlaceSearchText -->

<a id="A3.2.2"></a>
### A3.2.2 Kolejność cytatów i cytat główny

Dana z kilkoma cytatami ma je wszędzie w jednej kolejności: etykiety w edycji osoby i przy ślubie, dymek przy
znaczniku danej, **Źródła** osoby. Gdzie aplikacja bierze tylko jeden cytat, bierze pierwszy: wyciąg na stronie osoby,
ślub na stronach rodzin, numery źródeł w księdze rodu, kolumny cytatów w widoku **Tabela** ([A6.7](A6-views.md#A6.7))
i pierwsze źródło przy **Zweryfikuj** ([S7.3](S7-reliability-and-verification.md#S7.3)). Tę samą kolejność ma badanie
([R3.4.5](R3-verification-and-citation.md#R3.4.5)).

- **Kolejność:**
  1. cytat główny, który wybrał użytkownik;
  2. zapis pierwotny wydarzenia: źródło, które odnotowuje ten rodzaj wydarzenia, z cytatem **Oryginał** i zapisane
     najwyżej 12 miesięcy od danej. Przy urodzeniu i chrzcie zapis urodzenia lub chrztu, przy zgonie, pochówku
     i kremacji zapis zgonu lub pochówku, przy ślubie, zapowiedziach i zaręczynach zapis ślubu, przy spisie ludności
     spis. Zapisane wcześniej stoi przed zapisanym później, źródło bez **Data zapisu** za zapisanymi z datą. Brakująca
     lub nieczytelna data danej nie rozstrzyga;
  3. pozostałe cytaty z wiarygodnością **Oryginał**;
  4. pozostałe według wiarygodności: **Odpis / indeks**, **Niepewne**, potem bez wiarygodności;
  5. według liczbowej części numeru źródła (źródło bez numeru za numerowanymi), na końcu kolejność, w jakiej cytaty
     dodano.
- Jakie wydarzenia źródło odnotowuje, aplikacja wie z pliku GEDCOM (`1 DATA` › `2 EVEN`,
  [A2.6](A2-loading-a-family-tree.md#A2.6)); badanie pisze to przy swoich źródłach. Źródło bez tego nie jest zapisem
  pierwotnym.
- **Cytat główny:** jeden cytat danej użytkownik może oznaczyć jako główny. Stoi pierwszy, jego etykieta ma ★ przed
  tytułem i wyróżnioną ramkę, jej przycisk mówi „cytat główny”. W dymku jest przy nim „★ główny”, w **Źródła** osoby
  i w **Dokumentuje** podglądu źródła ★ za daną. Cytat, który jest pierwszy tylko według kolejności, znacznika nie ma.
- **Pasek w podglądzie źródła:** podgląd otwarty z cytatu danej (etykieta, wiersz dymku, wiersz **Źródła** osoby)
  pokazuje u góry, co cytat dokumentuje („Urodzenie · Marie Vlková”) i gdzie stoi w kolejności: „2. z 3 cytatów”;
  przy pierwszym także dlaczego („jest pierwszy: zapis urodzenia, oryginał”, „oryginał”, „najwyższa wiarygodność”);
  „Cytat główny dla urodzenia”; „Jedyny cytat dla urodzenia”. Pod tym przyciski **Oznacz jako główny** albo **Usuń
  oznaczenie głównego** i **Usuń cytowanie** ([A3.2.3](#A3.2.3)).
- **Granice:**
  - zapisanych list cytatów się nie przestawia; kolejność liczy się przy wyświetlaniu i eksporcie;
  - **Oznacz jako główny** jest tylko przy danej z 2 i więcej cytatami, i tylko w drzewie bez badania albo z badaniem,
    które cytat główny przechowuje (badanie 1.34.0 i nowsze). Tylko tam pokazuje się też ★;
  - drzewo badania, które kolejność cytatów ustala samo, ma cytaty w kolejności z pliku badania; cytat główny stoi
    pierwszy;
  - przy osobie zablokowanej i w drzewie tylko do odczytu przycisków nie ma;
  - oznaczenie, zamiana i usunięcie oznaczenia to jeden krok **Cofnij** („Cytat główny dla urodzenia: …”, „Cytat
    główny dla urodzenia usunięty; kolejność znów automatyczna”). Usunięcie cytatu głównego lub jego źródła i zmiana
    wydarzenia bez niego usuwają oznaczenie w tym samym kroku; **Cofnij** przywraca miejsce i ★;
  - wspólne wydarzenie ([A10.1](A10-shared-events.md#A10.1)) ma cytat główny wspólny dla wszystkich kopii; kopie,
    które różnią się nim, są kopiami, które się różnią ([A10.3](A10-shared-events.md#A10.3));
  - źródło scalone z innym przenosi oznaczenie na źródło, z którym zostało scalone. Scalanie drzew
    ([A8](A8-merging-trees.md)) zostawia oznaczenie tej strony, która je ma; gdy mają je obie, strony zachowanej.
- **Obsługa:** podgląd źródła otwarty z cytatu danej → **Oznacz jako główny** · **Usuń oznaczenie głównego**. Terminal
  badania: `strom event main` ([R3.4.5](R3-verification-and-citation.md#R3.4.5)).
- **Obowiązuje od:** aplikacja 3.29.0

<!-- zdroj: app:e361220d src/citation-order.ts FACT_RECORDS, recordOfFact, PRIMARY_RECORD_MONTHS 12, orderedCitationSteps (main, primary jen QUAY 3, written, QUAY, number, list), citationMain (jeden krok Zpět, sdílená kopie, remap, merge/executor.ts), data v21 · 9c0ca227 (★ a pořadí: sources.ts chipy, relationships-panel, status-tip „★ hlavní“, person-sources, person-page, family-pages-html, book-blocks, table-sources, verify.ts) · 192d53ec src/citation-bar.ts citeBar, whyFirst, citeMainToast · src/citation-gates.ts citationMainOffered, citationFileOrder, citationMainShown · strings.ts sources.mainMark, citeAt, citePos, citeFirstWhy, whyPrimary, whyOriginal, whyQuality, citeMainAt, citeOnly, setMain, clearMain, mainSetToast, mainClearedToast · spec 095 K1.1, §2 -->

<a id="A3.2.3"></a>
### A3.2.3 Usuń cytowanie

**Usuń cytowanie** odłącza źródło od jednej danej. Źródło zostaje w **Źródła** drzewa razem ze swoimi wycinkami
i załącznikami, pozostałe dane cytują je dalej.

- **Pilnuje kod:**
  - bez potwierdzenia, także przy cytacie głównym. Pasek w podglądzie mówi wtedy „Odłączono od urodzenia · źródło
    zostaje w katalogu”, a przyciski znikają;
  - komunikat wymienia daną i źródło: „Cytat usunięty z urodzenia: … · źródło zostaje”, przy cytacie głównym „…, już
    nie główny: …”, przy wspólnym wydarzeniu „… u wszystkich N osób: …” (usuwa się ze wszystkich kopii);
  - jeden krok **Cofnij**: **Cofnij** w komunikacie przywraca cytat na jego miejsce razem z ★. Komunikat stoi także nad
    otwartym podglądem, więc **Cofnij** da się użyć tam;
  - w drzewie badania, które usunięcia nie przejmuje, pod przyciskami jest „Badanie jeszcze nie przejmuje usunięć.”,
    a pierwsze usunięcie w oknie mówi „Badanie nie przejmie tego usunięcia; po wczytaniu jego wersji cytat wróci.”,
    kolejne już tylko „badanie nie przejmie”. Co badanie z usunięciem zrobi, opisuje
    [S2.3.1](S2-edits-from-the-app.md#S2.3.1).
- **Granice:** przy osobie zablokowanej i w drzewie tylko do odczytu przycisku nie ma. Całe źródło usuwa się
  w **Akcje → Źródła** ([A3.1](#A3.1)).
- **Obsługa:** podgląd źródła otwarty z cytatu danej → **Usuń cytowanie**; × na etykiecie cytatu w edycji osoby
  ([A3.2](#A3.2)).
- **Obowiązuje od:** aplikacja 1.4.0 (× na etykiecie); pasek i komunikat 3.29.0

<!-- zdroj: app:192d53ec src/citation-bar.ts citeBar (gone, note = editable && removeNotTaken), unciteToast (unciteWarned jednou na strom v okně), citeBarHtml · src/citation-gates.ts citationRemoveTaken (feature citations.remove) · strings.ts sources.citeGone, uncitedToast, uncitedMainToast, uncitedSharedToast, sourceStays, uncitedNotTaken, uncitedNotTakenShort, unciteNote, undo.uncite · spec 095 §3 -->

<a id="A3.2.4"></a>
### A3.2.4 Ta sama księga także dla rodzeństwa

Rodzeństwo bywa zapisane w tej samej księdze metrykalnej. Ze źródła urodzenia jednej osoby można dać każdemu
z rodzeństwa własne źródło urodzenia: inną stronę tej samej księgi.

- **Propozycja:** pod źródłem urodzenia w edycji osoby stoi **Ta sama księga także dla rodzeństwa…** z liczbą „2 z 3
  osób z rodzeństwa bez źródła urodzenia”. Tylko gdy co najmniej jedna osoba z rodzeństwa źródła urodzenia nie ma.
  Rodzeństwo to dzieci rodziców osoby (oboje rodzice ci sami albo jeden wspólny); osób zablokowanych się nie
  proponuje.
- **Okno Ta sama księga dla rodzeństwa:** księga (sygnatura i archiwum), „Każda zaznaczona osoba dostaje własne
  źródło (inną stronę tej samej księgi) przy swoim urodzeniu.” i rodzeństwo według urodzenia. Zaznaczone są osoby
  bez źródła urodzenia; osoba ze źródłem ma „ma już źródło urodzenia”.
- **Folio i skan** wpisuje się przy każdej osobie. **Skan** jest wstępnie wypełniony kolejnymi numerami („poprzedni
  + 1”, „poprzedni + 2”), folio tylko podpowiedzią („po fol. 12”). Bez folio źródło zostanie zapisane z notatką
  „uzupełnić stronę”.
- **Dodaj źródła (N)** daje każdej zaznaczonej osobie własne źródło (archiwum, sygnatura, odnośnik z jej skanem,
  wiarygodność i notatka księgi) i cytuje je przy jej urodzeniu. Całość to jeden krok **Cofnij** („źródła urodzenia
  dla 2 osób z rodzeństwa”). Edycja osoby powie potem „Źródła urodzenia dodane dla 2 osób z rodzeństwa (Josef, Jan
  Horák).”
- **Obsługa:** edycja osoby, **Urodzenie** › źródło › **Ta sama księga także dla rodzeństwa…**
- **Obowiązuje od:** aplikacja 3.38.0

<!-- zdroj 3.38.0: app:0ce76e54 src/sibling-sources.ts (sourozenci z dětí rodičů, locked pryč, siblingSourceOffer, image + k, jména, makeSiblingSource s todoPage) · src/ui/sibling-sources.ts renderSiblingSourcesOffer (birthBook, editable, nezamčená osoba, without > 0), openSiblingSourcesDialog, přidání jedním krokem undo · strings.ts siblingSources.* · dirigent:spec/178 §7 · dirigent:prace/1210-app-178-p2 -->

<a id="A3.3"></a>
## A3.3 Wycinek zapisu

Wycinek zapisu to obraz dokładnie tego zapisu, nie całej strony. Pokazuje się przy źródle, w podglądzie i w księdze.

- Trzy drogi: **Wklej ze schowka** (Ctrl+V, na Macu ⌘V; wycinek bierze się taki, jaki jest), **Wgraj obraz**
  (otwiera kadrowanie **Wycinanie wpisu**) i **Wytnij z załącznika** (obrazowe załączniki osoby, przy ślubie obojga
  partnerów). Obraz można też przeciągnąć na puste pole.
- Wycinek zapisuje się jako JPEG z dłuższym bokiem najwyżej 1200 px. **Podpis (opcjonalnie)** zostaje także po
  **Zastąp**.
- **Zapisz też całą stronę jako załącznik osoby** w kadrowaniu: cała strona zostaje dodana do osoby jako załącznik
  ([A3.4](#A3.4)). **Przytnij** można wtedy ponownie z całej strony.
- Podgląd źródła: wycinki (kliknięcie powiększa), **Otwórz stronę w archiwum ↗** (odnośnik wycinka, w przeciwnym razie
  URL źródła), **Transkrypcja**, **Dokumentuje** (lista cytatów); bez wycinka **Dodaj wycinek**. Przy wycinku, który
  zrobiło badanie, jest **Pełna jakość**: otwiera wycinek z oryginalnego skanu w badaniu.
- **Granice:** w aplikacji można dodać najwyżej dwa wycinki (zapis i ciąg dalszy z następnej strony). Badanie zapisuje
  ich do trzech ([R3.4](R3-verification-and-citation.md#R3.4)); trzeci aplikacja zachowa, kolejnego nie doda. Całą
  stronę można zapisać tylko przy osobie, nie przy ślubie i nie przy zablokowanej osobie. Obrót w kadrowaniu zrywa
  powiązanie wycinka z załącznikiem. Obrazy, których badanie nie wysłało do aplikacji, są w filtrze **Obraz tylko w badaniu
  · N** ([A3.8](#A3.8)).
- **Obsługa:** edytor źródła, blok **Wycinek zapisu**; **+ Dodaj ciąg dalszy z następnej strony**; **Przytnij**,
  **Zastąp**, **Usuń wycinek**. „Wycinki: …” w **Akcje → Źródła** pokazuje rozmiar wszystkich wycinków od 1 MB.
- **Obowiązuje od:** aplikacja 3.1.0; **Pełna jakość** 3.4.0; obrazy z badania 3.14.0 ([A3.8](#A3.8))

<!-- zdroj: app:src/types.ts:257 MAX_EXCERPTS_UI · src/excerpts.ts:12-14 EXCERPT_MAX_SIDE, EXCERPT_QUALITY · src/ui/sources.ts:853 renderExcerptBlock, :932 excerptAdderHtml, :999 addExcerptFromPaste, :1017 addExcerptFromUpload, :1047 recropExcerpt, :1099 addExcerptFromAttachment, :1121 putExcerptDraft, :1158 keepPagePersonId, :1165 excerptContextPages, :377 renderSourceViewer · src/ui/research-ui.ts:2263 excerptResearchUrl · strings.ts sources.excerpt*/viewer*/addExcerpt/excerptsTotal, crop.title/keepPage, research.fullQuality/fullQualityTitle, researchImages.filter -->

<a id="A3.4"></a>
## A3.4 Załączniki

Załącznik to plik przy osobie: skan strony, dokument, zdjęcie aktu. Załącznik sam niczego nie dokumentuje; dowodem
jest cytat źródła ([A3.2](#A3.2)). Z obrazowego załącznika można wyciąć wycinek zapisu ([A3.3](#A3.3)).

- JPG, PNG, WebP, GIF i BMP zmniejsza się do JPEG z dłuższym bokiem najwyżej 1600 px; z animowanego GIF-a zostaje
  jeden obraz, a przezroczyste miejsce dostaje białe tło. PDF zostaje bez zmian, do 2 MB. Inne typy aplikacja odrzuca
  („Nieobsługiwany typ pliku. Obsługiwane są JPG, PNG, WebP, GIF, BMP i PDF.”). WebP, GIF i BMP od aplikacji 3.44.0.
- Przy załączniku można napisać **Notatka (opcjonalnie)**. PDF otwiera się w nowej karcie.
- Pod załącznikami jest suma: „Przy tej osobie: zdjęcie …, n załączników …, n wycinków ze źródeł …”.
- **Granice:** przy drzewie połączonym z badaniem, które przyjmuje oryginały, można dodać także TIFF, HEIC i PDF
  powyżej 2 MB. W drzewie jest wtedy tylko wpis bez podglądu („podgląd utworzy badanie”), a plik dostaje tylko
  badanie. Gdy badanie nie działa, aplikacja takiego pliku nie przyjmie. Media powyżej 10 MB spowalniają zapisywanie;
  **Przegląd drzewa** o tym ostrzega.
- **Obsługa:** edycja osoby, sekcja **Załączniki** → **Dodaj załącznik**; sekcja jest widoczna z **Pola
  zaawansowane** albo gdy osoba ma załączniki.
- **Obowiązuje od:** aplikacja 1.4.0; TIFF, HEIC i duże PDF dla badania 3.9.0
- **Od aplikacji 3.30.0:** całe zdjęcie, z którego jest portret osoby, to załącznik z etykietą **Portret**. Powstaje
  sam przy wyborze nowego zdjęcia portretu. Inny załącznik graficzny oferuje **Jako portret…** (w materiałach
  i podglądzie **Użyj jako portretu…**). Usunięcie załącznika z etykietą Portret zostawia portret
  ([A12.2](A12-portrait-and-couple-photo.md#A12.2)).
- **Od aplikacji 3.30.0:** załącznik to materiał drzewa ([A3.5](#A3.5)). Ten sam plik przy kilku osobach to jeden
  plik; dodany drugi raz oferuje **Połącz też tutaj** ([A3.5.4](#A3.5.4)). Kosz przy załączniku usuwa go tylko od tej
  osoby, z **Cofnij**; ostatnie miejsce pyta jak **Usuń z drzewa…** ([A3.5.6](#A3.5.6)). Na szerszym ekranie akcje
  załącznika są w menu ⋯.

<!-- zdroj: app:src/attachments.ts:12-18 ATTACHMENT_MAX_SIDE, ATTACHMENT_QUALITY, MAX_PDF_BYTES, ATTACHMENT_WARN_BYTES · src/ui/attachments-ui.ts:28-31 ORIGINAL_ONLY_TYPES/needsOriginalOnly, :161 accept, :211 addAttachmentFile · strings.ts attachments.*, media.originalOnlyMeta/originalOnlyNeedsResearch, treeOverview.mediaWarning · 3.30.0: app:e6f0595d attachments-ui.ts štítek Portrét, asPortrait, danger.portraitSourceNote · 3.30.0 příloha jako materiál: app:2b66d7cf (verze dat 24), a275d977 (Soubor už ve stromu je), 13e4a70c src/ui/attachments-ui.ts removeAttachmentFromPerson, 30b0accd (akce v ⋯) -->

<a id="A3.4.1"></a>
### A3.4.1 Oryginały dla badania

Przy drzewie połączonym z badaniem aplikacja przy każdym obrazie i PDF zapamiętuje odcisk oryginału, zanim plik
zmniejszy. Oryginał w pełnej jakości wysyła do badania; w drzewie zostaje podgląd. Badanie zapisuje go przy osobie,
ewentualnie przy źródle i miejscu wycinka.

- Stan przy załączniku: „Oryginał czeka na wysłanie do badania”, „Oryginał jest w badaniu”, „tylko podgląd”
  z powodem, „Oryginału nie ma już w badaniu”.
- Gdy badanie nie działa, oryginały czekają w tej przeglądarce, najwyżej 2 GB i najwyżej 30 % miejsca przeglądarki.
  Nie ma ich w drzewie, w kopiach zapasowych ani w eksporcie. Aplikacja ostrzega, gdy czekają 3 dni albo gdy miejsce
  jest prawie pełne.
- **Pełna jakość** przy załączniku otwiera oryginał bezpośrednio w aplikacji, gdy badanie działa, a plik to JPEG,
  PNG, WebP lub PDF do 50 MB; w przeciwnym razie w badaniu.
- Usunięcie załącznika z czekającym oryginałem: oryginał można odrzucić albo wysłać; badanie odłączy go wtedy
  z notatką „usunięto w aplikacji”.
- **Granice:** tylko przy badaniu, które przyjmuje oryginały, i na komputerze; na urządzeniu od aplikacji 3.44.0
  z badaniem 1.49.0 ([S5.15](S5-phone.md#S5.15)). Zaszyfrowane drzewo nie zostawia oryginału czekającego w przeglądarce:
  wysyła go od razu działającemu badaniu, w przeciwnym razie zostaje tylko podgląd. Safari oryginałów nie wysyła.
- **Obsługa:** **Badanie dla drzewa → Wysyłanie oryginałów plików** (po wyłączeniu tylko podglądy); **Ustawienia →
  Dane i prywatność → Oryginały oczekujące na badanie** (tylko gdy coś czeka; odrzucić pojedynczo i wszystkie).
  Wysyłanie szczegółowiej w [S2](S2-edits-from-the-app.md).
- **Obowiązuje od:** aplikacja 3.9.0

<!-- zdroj: app:src/originals.ts:19-21 ORIGINALS_MAX_BYTES, ORIGINALS_QUOTA_SHARE, :60 originalsBudget · src/ui/originals-ui.ts:68 FULL_QUALITY_MAX_BYTES, :231 researchOriginalsLink, :241 prepareOriginal, :261 queueOriginal, :320 researchMediaAccepts, :358 fullQualityMode, :479 originalsQueueWarn · src/ui/research-tree-settings-ui.ts:232, :386 sendMedia · strings.ts media.*, mediaQueue.*, researchTree.originals/originalsDesc, research.fullQualityAppTitle -->

<a id="A3.4.2"></a>
### A3.4.2 Dane załącznika zaraz po dodaniu

Dodany załącznik od razu otwiera się do opisu, żeby nie trzeba było go szukać później.

- **Rozwinięty wiersz:** tytuł, rodzaj (wstępnie wybrany „według pliku”), notatka i **+ data**; **Pomiń** (Esc)
  zostawia załącznik bez danych, **Gotowe** (Enter) zapisuje je jako jeden krok **Cofnij** („dane załącznika
  {plik}”). Kilka plików naraz otwiera się kolejno, jeden po drugim.
- **Kto jest na zdjęciu?:** wiersz dodanego obrazu wymienia osoby, przy których jest, a **+ kolejne osoby…** otwiera
  **Połącz z…** ([A3.5.4](#A3.5.4)).
- **Portret przy zapisanej osobie** zapisuje się od razu po wyborze, nie dopiero z **Zapisz**: jeden krok **Cofnij**
  („portret osoby {imię}”). **Anuluj** go zostawia, **Cofnij** go cofa. Pod zdjęciem stoi „Portret zapisany” i „jako
  załącznik {plik}; kadr można zmienić” ([A12.2](A12-portrait-and-couple-photo.md#A12.2)).
- **Zdjęcie kilku osób:** kadr portretu ze zdjęcia grupowego zaczyna się powiększony 2×.
- **Telefon:** osoba bez portretu ma w nagłówku edycji koło **Dodaj zdjęcie** ze znakiem aparatu.
- **Obsługa:** edycja osoby, **Załączniki** › **Dodaj załącznik**; portret w części zdjęcia edycji osoby.
- **Obowiązuje od:** aplikacja 3.38.0

<!-- zdroj 3.38.0: app:9991fa34, 45c00518, ebf61e63 src/ui/attachments-ui.ts (otevřený řádek: titulek, druh podle souboru, poznámka, + datum, Přeskočit, Hotovo, Enter/Esc, víc souborů postupně, undo attachmentDetails), portrét uložené osoby hned (undo portrait, portraitSaved, portraitSavedAs), Kdo je na fotce (whoIsOnPhoto, morePeople → Připojit k…), výřez skupinové fotky 2×, telefon addPhoto · strings.ts attachments.skip, done, kindFromFile, addDate, whoIsOnPhoto, morePeople, familyOf, portraitSaved, portraitSavedAs, addPhoto, undo.attachmentDetails, undo.portrait · dirigent:spec/178 §13, §14 · dirigent:prace/1211-app-178-p3 -->

<a id="A3.5"></a>
## A3.5 Materiały

Materiał to każdy plik drzewa: skan, zdjęcie, list, akt. Ten sam plik jest w drzewie raz, nawet gdy jest przy kilku
osobach, i niesie swoje miejsca: osoby, daną lub wydarzenie, związek, źródło. Okno **Materiały** ma każde drzewo.
Przy drzewie z badaniem lub z Archiwum Strom pokazuje też pliki badania, których nigdzie w drzewie nie ma (**tylko
w archiwum**).

- Materiałem drzewa jest załącznik osoby ([A3.4](#A3.4)), całe zdjęcie portretu i zdjęcie pary
  ([A12](A12-portrait-and-couple-photo.md)), plik przy wydarzeniu lub związku i dowód źródła ([A3.5.5](#A3.5.5)).
  Gdzie plik jest zapisany, opisuje [S8](S8-where-the-data-are.md).
- Pliki można wysłać do badania także bez dodania do drzewa: **Wyślij materiał…** przy osobie i **Wyślij materiał do
  źródła…** (podgląd i edytor źródła), najwyżej 20 plików naraz, z **Notatka dla badania**. Badanie tworzy z nich
  zadanie dla agenta ([R11.1](R11-material-from-the-user.md#R11.1)). **Również jako załącznik w drzewie** daje do
  drzewa też podgląd. Cały folder wysyła **Dodaj materiały…** w menu badania
  ([R11.4](R11-material-from-the-user.md#R11.4)) i w nagłówku okna **Materiały** ([A3.5.15](#A3.5.15)). Przy
  Archiwum Strom to **Dodaj materiał…** i **Również w drzewie**
  (obrazy i PDF do 2 MB). Skan z kilkoma osobami można wysłać do całej listy osób ([A3.5.18](#A3.5.18)).
- Gdy badanie nie działa, wysłane pliki czekają w przeglądarce. Gdy badanie jeszcze nie zna osoby, zostaną wysłane po
  kolejnym wysłaniu drzewa.
- **Granice:**
  - materiał można wysłać na komputerze i ze sparowanego urządzenia ([S5.12](S5-phone.md#S5.12)), przy drzewie
    połączonym z badaniem, które przyjmuje oryginały. Badanie nigdy nie przyjmie programów, kluczy, archiwów ani
    plików drzewa genealogicznego (GEDCOM);
  - pliki badania spoza drzewa są widoczne tylko w aplikacji na komputerze („Materiały z badania są widoczne
    w aplikacji na komputerze.”); na telefonie okno pokazuje pliki drzewa;
  - przy drzewie tylko do odczytu pliki można oglądać i pobierać, nie zmieniać;
  - badanie starsze niż 1.35.0 nie obsługuje tytułów, połączeń, użycia ani porządkowania plików spoza drzewa;
    aplikacja mówi to przy akcji („… obsługuje nowsza wersja badania”).
- **Obsługa:** drzewo bez badania: **Akcje › Materiały** (z liczbą plików); drzewo z badaniem: **Materiały** w menu
  badania. Przy osobie: **Wszystkie materiały osoby (N) ›** pod załącznikami i **Materiały** w menu osoby (okno
  z filtrem na osobę).
- **Obowiązuje od:** aplikacja 3.9.0; sekcja i okno **Materiały** 3.16.0; 3.30.0: okno przy każdym drzewie, plik
  drzewa jako jeden materiał z miejscami (wersja danych 24)
- **Od aplikacji 3.31.0 z badaniem 1.36.0:** badanie przegląda pliki samo tylko z włączonym ustawieniem **Pliki
  wysłane do badania agent przejrzy sam** ([S4.4.11](S4-research-from-the-app.md#S4.4.11),
  [R11.6](R11-material-from-the-user.md#R11.6)). Wyłączone (domyślnie):
  - **Wyślij materiał…** mówi „Do drzewa nic nie zostanie dodane. Badanie zapisze pliki przy osobie. Czekają
    w Materiałach; agent przejrzy je tylko na żądanie.” (przy źródle „… przy źródle.”). Po wysłaniu komunikat
    „Wysłano do badania: 1 plik dla osoby Jan Horák. Czeka w Materiałach nieuporządkowany.” z **Uporządkuj agentem…**
    (na komputerze z oknem **Materiały**, [A3.5.8](#A3.5.8)) i **Pokaż**;
  - potwierdzenie partii **Dodaj materiały…** nie ma bloków **Prywatność** i **Szacowany koszt**, tylko „Pliki
    zostaną zapisane w badaniu, poza gitem, i czekają w Materiałach nieuporządkowane. Agent uporządkuje je tylko na
    żądanie; koszt jest podawany wcześniej.”;
  - koniec partii mówi „Pliki czekają w Materiałach nieuporządkowane. Agent uporządkuje je tylko na żądanie.” i oferuje
    **Uporządkuj agentem…** dla plików partii; gdy nie da się tego zrobić od razu, odsyła do **Uporządkuj agentem…**
    w Materiałach. Włączone: „Badanie samo uporządkuje partię. …” z liczbą **Zadania porządkowania**;
  - plik, którego agent jeszcze nie przejrzał, ma w Materiałach stan **nieuporządkowane** (włączone: **czeka na
    przetworzenie**).

  Ze starszym badaniem obowiązują dotychczasowe teksty.
- **Od aplikacji 3.33.0:** partia, w której nie ma nic nowego (badanie ma już wszystkie pliki, żadnego nie przyjęło
  ani nie odrzuciło), kończy się przy archiwum „✓ Już w Materiałach”: „Ten plik jest już w Materiałach: „<tytuł>”.”,
  przy większej liczbie plików „Te N pliki są już w Materiałach:” / „Tych N plików jest już w Materiałach:” z najwyżej
  pięcioma tytułami i „… i N więcej”. **Otwórz w Materiałach** otwiera okno tylko z tymi plikami (chip **Pliki: N**,
  niezapamiętywany), a nie pustą partię. Komunikat partii w tle to „Już w Materiałach”. Partia z domu dołącza takie
  pliki do domu ([S10.8](S10-houses.md#S10.8)). Partia z nowymi plikami kończy się jak dotąd.

<!-- zdroj: dirigent:spec/102-sprava-materialu-a-pramenu · app:2b66d7cf src/types.ts STROM_DATA_VERSION 24, Attachment.places (MediaPlace), migrace v23→v24 (stejný soubor u více osob jeden záznam) · src/media.ts allMedia, treeMedia · app:1ebf7896 src/ui/materials-ui.ts materialsWindowOn, materialsListOn · src/ui/tree-management.ts (Akce › Materiály) · src/ui/research-actions-ui.ts:373 · src/ui/attachments-ui.ts attachments-all-materials · app:a275d977 menu osoby Materiály · src/ui/material-ui.ts MATERIAL_MAX_FILES, MATERIAL_NOTE_MAX, REFUSED_EXT, materialAvailable · strings.ts material.*, materials.desktopOnlyResearch, treeReadOnly, olderEdit, assignNewer, agentSort.older · app:CHANGELOG.cs.md 3.30.0 · 3.33.0: app:fc290355 src/ui/batch-ui.ts noteHad (media/known, GET/PUT /media, zip known, batch/done files[].known), batchNothingNew (received 0, refused 0, had > 0, materialsListOn), batchHadHtml (5 titulků), openInMaterials s filtrem souborů · src/ui/materials-ui.ts filtr souborů (čip, nepamatuje se) · strings.ts batch.hadTitle, hadOne, hadMany, hadMore, materials.fFiles -->

<a id="A3.5.1"></a>
### A3.5.1 Okno Materiały

Okno pokazuje każdy plik raz: pliki drzewa ze wszystkimi osobami, przy których są, a obok archiwum także pliki
badania.

- **Grupuj:** **Według daty dodania** (z osobami, przy których plik dodano) albo **Według osoby**; plik tylko przy
  źródle lub związku jest pod **Bez osoby**. Obok archiwum dodatkowo **Partie** i **Według daty otrzymania**.
- **Widok** **Siatka** albo **Lista**. Lista ma kolumny **Tytuł**, **Rodzaj**, **Data**, **Osoby**, **Źródło**,
  **W drzewie** i **Użyto**; sortuje się kliknięciem w nagłówek. Kafelek pokazuje, w ilu miejscach plik jest użyty.
- **Szukaj w tytule, nazwie i notatce**; **Filtry** według osoby, rodzaju i partii. Ukryte pliki badania pokaże
  **Pokaż ukryte**.
- ⓘ przy tytule okna (**Gdzie są pliki**) mówi, gdzie są pliki: „Pliki są tylko w tej przeglądarce. Kopia: Eksportuj
  wszystko.”, albo w badaniu lub w Archiwum Strom na tym komputerze z pomniejszonymi kopiami w aplikacji; przy
  zaszyfrowanym drzewie także to, że badanie na dysku zaszyfrowane nie jest.
- Osoba bez imienia lub zapisana jako „?” to **Nieznana osoba** (z latami, gdy je ma).
- **Granice:** na telefonie okna nie ma w menu **Więcej**; otwiera się od osoby. Gdy badanie nie działa, okno pokazuje
  stan z czasu, gdy działało, i mówi, co można zmieniać: tytuły i połączenia plików drzewa zapiszą się z drzewem,
  materiał spoza drzewa dopiero z działającym badaniem.
- **Sortuj ▾** na pasku okna sortuje Siatkę i Listę jednakowo, wewnątrz grup: **Domyślna kolejność** albo kolumna
  (**Tytuł**, **Rodzaj**, **Data**, **Osoby**, **Źródło**, przy archiwum **W drzewie**, **Użyto**) i **Rosnąco** /
  **Malejąco**. Kliknięcie w nagłówek Listy zmienia to samo sortowanie. Sortowanie jest zapamiętane na tym urządzeniu.
  Na tablecie i w oknie do 1024 px jest w **Filtry**.
- **Aplikacja nowsza niż 3.41.0:** filtr **Lista** pokazuje pliki jednej listy materiałów w jej kolejności
  ([A11.13](A11-lists-of-people.md#A11.13)). Kolejność można zmieniać przeciąganiem albo Alt+strzałkami (na ekranie
  dotykowym nie); filtr nie jest zapamiętywany.
- **Obsługa:** zob. [A3.5](#A3.5); zaznaczanie plików: **Zaznacz**, Ctrl/Cmd+A zaznacza to, co pokazują filtry.
- **Obowiązuje od:** aplikacja 3.30.0
- **Od aplikacji 3.31.0:** na telefonie okno otwiera się też z **Więcej → Dla rodziny**: pierwszy wiersz **Materiały**
  z liczbą plików. Na tablecie **Materiały** zostają na pierwszym poziomie **Więcej**.
- **Od aplikacji 3.33.0:** w drzewie z numerami domów za filtrem osoby jest filtr **Dom**: **Dowolny dom** (pliki co
  najmniej jednego domu), potem domy drzewa, do których jest jakiś plik, z liczbą plików, najwięcej plików pierwsze;
  pole „Szukaj domu lub miejscowości…” szuka bez względu na znaki diakrytyczne. Dom obejmuje też numery połączone
  ręcznie. Nagłówek mówi, co filtr zostawił („3 pliki domu Bělokamen čp. 16”, „12 plików domów”), filtr liczy się do
  **Filtry · N**. Na urządzeniu zapamiętuje się tylko **Dowolny dom**, jeden dom nie (jak osoba). Do 1024 px filtr
  jest w arkuszu **Filtry** pod osobą. Strona domu ma przy **Materiały domu** odnośnik **Pokaż w Materiałach ›**,
  który otwiera okno na tym domu ([S10.8](S10-houses.md#S10.8)); tylko w aplikacji, nie w zapisanej stronie. Filtr
  i odnośnik są tylko z badaniem, które mówi, do których domów plik należy; ze starszym badaniem ich nie ma.
- **Od aplikacji 3.40.0 z badaniem 1.45.0:** obrazy GIF, TIFF i WebP także mają podgląd (w oknie, w części osoby,
  przy wyborze portretu, przy źródłach, przy materiale domu i w podglądzie pliku), gdy badanie umie go zrobić: przy
  GIF pierwsza klatka, przy TIFF pierwsza strona. TIFF, którego badanie nie przeczyta, zachowuje ikonę swojego typu;
  WebP, którego badanie nie przekształci, aplikacja robi jak dotąd z pliku. Ze starszym badaniem nic się nie zmienia.

<!-- zdroj 3.40.0: research:7edba304 (GIF, BMP, TIFF dekóduje strom sám: fax G3/G4, LZW, Deflate, PackBits, JPEG; WebP přes systém; feature material.thumb.kinds), research:8f5fc1fc (nepřečtený TIFF, nepřevedený WebP → 415) · app:cc11372a (?thumb= u GIF, TIFF, WebP jen s material.thumb.kinds; okno Materiály, oddíl osoby, výběr portrétu, prameny, materiál domu, prohlížeč; 415: ikona typu, WebP z vlastního souboru) · CHANGELOG.cs.md 3.40.0 -->
<!-- zdroj: 3.33.0: app:dd4b37f4 src/materials-overview.ts (domy: any nebo klíče domu, houseRefs, seznam Kterýkoli dům + domy podle počtu, hledání bez diakritiky, pamatuje jen any), src/ui/materials-window.ts (Dům ▾ za Osobou, list Filtry ≤ 1024, záhlaví summaryHouse / summaryAnyHouse, Filtry · N, nabízí jen strom s domy a výzkum s material.houses), src/ui/house-page-ui.ts, src/house-page.ts showInMaterials (jen v aplikaci, s materiály) · strings.ts materials.fHouse, anyHouse, anyHouseChip, houseSearch, houseFiles, summaryHouse, summaryAnyHouse; houses.page.showInMaterials · research:c29010f7 material.houses · spec 145 T9 §8 -->
<!-- zdroj: app:c9775287 src/materials-overview.ts chooseSort, sortOverviewGroups (uvnitř skupin), src/ui/materials-window.ts mwSortChipHtml, mwSortMenu, mwSortColumns (intree jen model archive), mwSetSort → writeListPrefs (localStorage), filtry ≤ 1024 · strings.ts materials.sortBy, sortChip, sortDefault, sortAscending, sortDescending · app:1ebf7896 src/ui/materials-ui.ts, src/ui/materials-window.ts (skupiny, Kde soubory jsou) · app:a1127378 sloupce seznamu, Ctrl/Cmd+A · app:b198b1c2 src/media-uses.ts materialPersonLabel (Neznámá osoba) · app:e6e16634 staleEdit · app:prace/1117-app-102-materialy D1 (telefon: bez řádku Materiály ve Více) · strings.ts materials.groupAdded, groupPerson, groupBatch, groupDate, whereTitle, whereApp, whereArchiveResearch, whereEncryptedResearch, search, showHidden, unknownPerson, staleEdit · 3.31.0: app:122a5096 src/ui/bottom-sheet.ts materialsRow (s počtem materialsAppCount) jako první řádek stránky menu.forFamily jen isPhoneBar, jinak v první úrovni · strings.ts materials.menu, menu.forFamily · dirigent:prace/1122-app-mobil-drobnosti -->

<a id="A3.5.2"></a>
### A3.5.2 Tytuł, rodzaj i data

Plik może mieć **tytuł**, **rodzaj** (**Zdjęcie**, **Dokument**, **Akt**, **Inne**) i **datę**. Tytuł pokazuje się
zamiast nazwy pliku; pusty tytuł oznacza nazwę pliku.

- Data to rok, data lub przedział („ok. 1920”); tego, czego nie da się odczytać, aplikacja nie zapisze („Nie da się
  odczytać daty.”).
- Strona osoby, księga rodu i zapisana strona opisują plik całym tytułem, rodzajem i rokiem daty.
- Edycja pliku drzewa to jeden krok **Cofnij**; plik spoza drzewa edytuje się w badaniu, z komunikatem i **Cofnij**.
- GEDCOM niesie tytuł jako `TITL` (nazwę pliku jako `_STROM_NAME`) i rodzaj jako `TYPE` pod `FORM`
  ([A2](A2-loading-a-family-tree.md)).
- **Granice:** plik spoza drzewa można edytować tylko z działającym badaniem 1.35.0 lub nowszym („Tytuł materiału
  spoza drzewa obsługuje nowsza wersja badania.”).
- **Obsługa:** podgląd pliku: ołówek, **Dodaj tytuł** lub F2 (Enter zapisuje, Esc anuluje); okno **Załącznik**
  (**Tytuł i dane…**: tytuł, rodzaj, data, notatka).
- **Obowiązuje od:** aplikacja 3.30.0; plik spoza drzewa z badaniem 1.35.0

<!-- zdroj: app:30b0accd src/ui/material-viewer-ui.ts, src/ui/material-details-ui.ts (titulek, druh, datum, F2) · app:6d8fba0e DataManager (titulek vedle názvu) · app:dfb50772 src/ged-exporter.ts TITL, _STROM_NAME, TYPE pod FORM · strings.ts materials.kind, titleHint, datePh, dateInvalid, olderEdit, attachmentDialog, titleAndData, addTitle · research:a7df632d POST /material/edit -->

<a id="A3.5.3"></a>
### A3.5.3 Gdzie użyto

Każdy plik pokazuje, gdzie jest użyty: osoby, portret, związek, wydarzenia, źródła i wycinki, w tej kolejności.
Każdy wiersz to odnośnik do osoby lub źródła.

- Dowód źródła mówi też, gdzie źródło jest cytowane („dowód · cytowane przy Urodzenie”).
- Powyżej pięciu miejsc pokazują się cztery i „+ N więcej”.
- × przy miejscu (**Odłącz:**) usuwa plik tylko z tego miejsca, z komunikatem i **Cofnij**. Ostatnie miejsce pliku,
  którego nic innego nie trzyma, najpierw pyta ([A3.5.6](#A3.5.6)).
- Obok archiwum są dwie części: **W drzewie** i **W archiwum**, z osobami przypisanymi w archiwum i z tym, do czego
  badanie plik użyło (wycinki, źródła badania, otwarte zadania).
- Plik, który jest plikiem źródła badania, ma na górze **Plik źródła**: źródła, jak plik do nich należy, kto je
  cytuje, oraz „Plik jest w badaniu; w drzewie jest przez źródło.” ([A3.5.14](#A3.5.14)).
- **Granice:** drzewo tylko do odczytu pokazuje miejsca bez ×. Użycie w archiwum pokaże tylko badanie 1.35.0
  i nowsze; gdy badanie nie działa, jest według stanu, który aplikacja ostatnio znała.
- **Obsługa:** podgląd pliku (panel, na telefonie wysunięty arkusz); okno **Załącznik**.
- **Obowiązuje od:** aplikacja 3.30.0
- **Od aplikacji 3.33.0 z badaniem 1.38.0:** plik, który badanie prowadzi jako materiał domu, ma w części **W drzewie**
  za swoimi miejscami wiersze **Dom** ([S10.8](S10-houses.md#S10.8)). Dom drzewa jest linkiem („Bělokamen čp. 16 ·
  U Horáků”): zamyka podgląd i okno **Materiały** i otwiera stronę domu. Dom, który ma tylko badanie, jest zwykłym
  tekstem (miejscowość, numer, nazwa domu). Wiersze domów liczą się do „N miejsc”, nie zwijają się i nie mają ×;
  przy wierszu domu nie pokazuje się „W drzewie jeszcze nigdzie.”. Tylko przy archiwum, tylko przy badaniu, które
  wiersze domów oferuje, i nie przy plikach z drzewa genealogicznego.

<!-- zdroj: app:4bf66048 src/ui/material-uses-ui.ts (prameny první, usesSourceOf, keptViaSource) · app:1ccc666c src/media-uses.ts (pořadí person, portrait, couple, event, source, excerpt) · src/ui/material-uses-ui.ts COLLAPSE_OVER=5, COLLAPSED_ROWS=4 · app:55d66efd sourceCitedAt · strings.ts materials.used, usedInTree, usedInArchive, usedType, docCitedAt, moreN, unlink, usesArchive, usesOlder, usesStale · research:a7df632d GET /material/<I…>/uses · 3.33.0: app:f527db12 src/ui/material-uses-ui.ts materialHouseRow (caps.houses, ne item.tree, houseNamedTitle, zavře prohlížeč a okno, openHousePage; jen výzkum: obec číslo · název nebo klíč za „|“), počet míst s domy, bez sbalení a × · src/ui/materials-ui.ts caps.houses (feature material.houses) · strings.ts materials.usedType.house · research:c29010f7 houses na GET /material a GET /material/<I…>/uses -->

<a id="A3.5.4"></a>
### A3.5.4 Połącz z…

**Połącz z…** daje plik do osób, do wydarzenia, do związku lub do źródła, jednym krokiem **Cofnij**.

- Przy źródle plik jest jego dowodem; przy związku załącznikiem związku. Zdjęcie pary zmienia się przy związku
  ([A12.4](A12-portrait-and-couple-photo.md#A12.4)).
- Materiał tylko w archiwum łączy się ze swoją pomniejszoną kopią z badania: wtedy jest też w drzewie, w eksporcie,
  w księdze i na telefonie.
- Ten sam plik dodany drugi raz: **Plik już jest w drzewie** oferuje **Połącz też tutaj**, **Dodaj jako nowy plik**
  albo anulowanie. Obok archiwum łączy się bez pytania.
- Usunięcie osoby lub źródła mówi, które pliki zostaną, a które znikną.
- **Granice:** najwyżej 50 osób naraz. Materiał tylko w archiwum można połączyć tylko wtedy, gdy badanie działa.
  Osobę, której badanie jeszcze nie zna, badanie dostanie z kolejnym zapisem drzewa.
- **Obsługa:** podgląd pliku (**Połącz z…** lub P; strzałki zmieniają cel, Enter łączy); zaznaczenie w oknie
  **Materiały**.
- **Obowiązuje od:** aplikacja 3.30.0
- **Od aplikacji 3.31.0:** osoba, do której należą już wszystkie wybrane pliki (miejscem w drzewie lub przypisaniem
  w badaniu), stoi nad listą jako chip z oznaczeniem „już połączono”, bez ×, a na liście jest zaznaczona i nie da
  się jej zmienić. „Na razie nikt” obok niej się nie pokazuje.
- **Od aplikacji 3.32.0:** w drzewie śledzonym na żywo z badania **Połącz z…** jest dostępne jak gdzie indziej
  (⋯ w **Materiałach** osoby, wiersze załączników, podgląd pliku). Okno mówi „Drzewo jest śledzone na żywo i jest
  tylko do odczytu. Połączenie będzie możliwe po zakończeniu śledzenia, wybór zostanie zachowany.” i proponuje
  **Zakończ śledzenie**; do tego czasu połączyć się nie da. Zablokowana osoba nadal tej akcji nie ma.
- **Od aplikacji 3.33.0:** przy pliku, który ma też badanie, **Połącz z…** zapisze wybrane osoby (także osobę danej
  lub wydarzenia) również do badania przez most, jak ⋯ **Przypisz do osoby…**. Okno **Materiały** pokaże je wtedy
  przy pliku od razu, a następne porządkowanie pliku nie zaproponuje ([A3.5.19](#A3.5.19)). Gdy badanie zapisu nie
  przyjmie, powiadomienie o błędzie zaproponuje ponowną próbę. **Cofnij** cofa tylko drzewo; osoby zapisane do
  badania zostają. Tylko przy działającym moście.
- **Od aplikacji 3.33.0:** karta **Dom** dołącza pliki badania do domu ([S10.8](S10-houses.md#S10.8)). Pole „Szukaj
  domu – miejscowość, numer lub nazwa” szuka wśród domów drzewa: liczba według numeru domu, słowa według miejscowości
  i nazwy; pokazuje najwyżej 60 domów („Brak pasującego domu.”). Pod nim: „Badanie prowadzi plik jako materiał domu;
  drzewo pozostaje bez zmian.” Po dołączeniu „Dołączono do domu <dom>.” i dom ma plik w **Materiały domu**. Gdy
  badanie zapisu nie przyjmie, błąd zaproponuje ponowną próbę (nie przy nieprawidłowym domu i miejscowości, której
  badanie nie ma wśród miejsc).
  - karta jest tylko w drzewie z badaniem, które przyjmuje materiał domów, i tylko gdy wszystkie wybrane pliki są
    plikami badania;
  - dołączyć można tylko przy działającym moście, nie w drzewie śledzonym na żywo;
  - zapisuje tylko do badania, drzewo się nie zmienia.
- **Od aplikacji 3.38.0:** otwarte z załącznika osoby (**+ kolejne osoby…**, [A3.4.2](#A3.4.2)) proponuje najpierw
  rodzinę osoby w grupie „Rodzina: {imię}” (rodzice, partnerzy, dzieci, rodzeństwo), potem całe drzewo. Przy
  wyszukiwaniu grup nie ma.

<!-- zdroj: app:a275d977 src/ui/material-attach-ui.ts openAttachDialog, MAX_PEOPLE=50, materialKeptByArchive, dup dialog · strings.ts materials.attach, attachTarget, coupleNote, archiveOnlyResearch, dupTitle, dupAttach, dupNew, dupLinkedToast, assignMax, noRefnTreeResearch · 3.31.0: app:9eee6b2c src/ui/material-attach-ui.ts attachFixedPeople (místo ve stromu nebo REFN ve výzkumu, u všech souborů), src/person-picker.ts fixedChips · strings.ts materials.attachAlready, noneChosen · dirigent:prace/1122-app-portret-dev · 3.32.0: app:6a3f1550 (1123-app-vyrez-pripojit) src/ui/material-uses-ui.ts canEditMedia(id, {exceptFollow:true}), isTreeLocked({exceptFollow}) · src/ui/material-attach-ui.ts:215 followedNote + endFollow · strings.ts materials.attachFollowed · dirigent:test/vysledek-1123-app-vyrez-pripojit.md B · 3.33.0: app:223a4272 src/ui/material-attach-ui.ts attachResearchAssign (REFN osob míst, soubory s file a ne tree, bez osob výzkumu researchPersonsOf), writeAssign s caps.assign a bridgeUp, materialErrorToast s opakováním · dirigent:spec/147 K3, prace/1127-app-147-materialy (Omezení: Zpět jen strom) · 3.33.0 Dům: app:7389ceb2 src/ui/material-attach-ui.ts (cíl house: houseResearchBridge, houseFeature house.material, soubory /^I\d{1,9}$/; collectHouses, houseMatches, MAX_SOURCES 60, houseNamedTitle; bridgeUp, ne sledovaný strom; POST /houses/material {house, files}; houseMaterialsChanged; houseMaterialError) · strings.ts materials.attachTarget.house, attachHousePh, attachNoHouses, houseAttachNote, attachedToast.house -->

<a id="A3.5.5"></a>
### A3.5.5 Źródło z pliku i dowód źródła

Źródło może mieć **dowód**: plik, z którego pochodzi. Dowód to miejsce pliku przy źródle; pliku nie wstawia się
ponownie.

- **Utwórz źródło z tego pliku…** otwiera edytor źródła wypełniony z pliku: nazwa z tytułu, data zapisu z daty, plik
  jako dowód i **Cytuj przy** z osobą, od której plik jest, i z wydarzeniem, którego rok pasuje. Zapis to jeden krok
  **Cofnij**: źródło, dowód i cytowanie.
- Nowe źródło przy osobie oferuje **Dowód z materiałów osoby**: pliki osoby **Bez źródła** i **Przy innym źródle**,
  powyżej 12 plików z wyszukiwaniem (**Szukaj w tytule i nazwie**).
- Podgląd źródła pokazuje **Pochodzi z**: dowody z × i **Połącz dowód…**. Wycinek odsyła do pliku, z którego go
  wycięto („Wycinek z … ›”).
- GEDCOM niesie dowód jako `OBJE` przy źródle; plik w kilku miejscach to jeden rekord `OBJE`
  ([A2](A2-loading-a-family-tree.md)).
- **Granice:** materiał tylko w archiwum staje się dowodem ze swoją pomniejszoną kopią tylko wtedy, gdy badanie
  działa. Aplikacja nigdy nie zapisze pliku dwa razy.
- **Obsługa:** podgląd pliku, ⋯ przy załączniku, okno **Załącznik** i w **Połącz z…** przy źródle **Nowe źródło
  z tego pliku…**; edytor źródła, pole **Dowód**.
- **Obowiązuje od:** aplikacja 3.30.0

<!-- zdroj: app:0c532b5a src/ui/source-docs-ui.ts (hlavička §5–§7: Vytvořit pramen, Doklad z materiálů osoby, Z čeho je), OFFER_SEARCH_OVER=12 · app:55d66efd · strings.ts sources.docLabel, docHint, attachDoc, citeAtLabel, offerTitle, offerNoSource, offerOther, offerSearch, viewerFrom, excerptFrom · materials.makeSource, newSourceFromFile · app:dfb50772 src/ged-exporter.ts objeOf (OBJE u SOUR, _SOUR u osoby), recordOf (soubor na více místech = záznam OBJE @M…@) -->

<a id="A3.5.6"></a>
### A3.5.6 Usuń z drzewa i Przywróć

**Usuń z drzewa…** usuwa plik ze wszystkich miejsc w drzewie. Co stanie się z plikiem, zależy od tego, czy trzyma go
archiwum.

- Okno najpierw mówi, co odsyła do pliku: dowód źródła („Źródło zostanie bez dowodu.”), wycinek („Wycinek
  pozostanie.”), portret („Portret pozostanie, kadru nie będzie można zmienić.”).
- **Bez archiwum:** **Usunąć plik z drzewa?** plik usuwa. „Plik nie jest zapisany nigdzie indziej. Przywróci go tylko
  Cofnij lub kopia (Eksportuj wszystko).”
- **Z archiwum** (plik jest w badaniu lub w Archiwum Strom): plik zostaje w archiwum, ukryty z powodem **Usunięto
  z drzewa**; nieobowiązkowy powód to **Nie dotyczy rodziny** lub **Duplikat**. W **Pokaż ukryte** przycisk
  **Przywróć** przywraca go razem z połączeniami, do miejsc, które w drzewie nadal są.
- Kilka plików z zaznaczenia to jeden krok **Cofnij**. **Usuń osobę…** usuwa wybraną osobę z zaznaczonych plików;
  plik bez innego miejsca jest zapowiedziany z góry.
- Kosz przy załączniku osoby usuwa plik tylko od tej osoby, z komunikatem i **Cofnij**; ostatnie miejsce pyta jak
  **Usuń z drzewa…**.
- **Granice:** plik zostaje w archiwum tylko wtedy, gdy archiwum go ma: od badania 1.35.0 każdy plik drzewa po
  zapisie, przy starszym badaniu tylko wysłany oryginał. Archiwum przejmuje usunięcie z zapisem drzewa
  ([R11.5.1](R11-material-from-the-user.md#R11.5.1)).
- **Obsługa:** podgląd pliku; zaznaczenie w oknie **Materiały** → ⋯.
- **Obowiązuje od:** aplikacja 3.30.0

<!-- zdroj: app:a275d977, c2ae8441 src/ui/material-attach-ui.ts openRemoveFromTreeDialog (rmRefs, materialKeptByArchive = caps.list && item.file) · src/data.ts removeMedia (keep → removed + places), removeMediaMany, restoreMedia (jen místa, která ve stromu jsou) · app:13e4a70c src/ui/attachments-ui.ts removeAttachmentFromPerson · strings.ts materials.removeFromTree, rmRefDoc, rmKeepDoc, rmKeepExcerpt, rmKeepPortrait, rmArchiveResearch, rmAppTitle, rmApp, reason, restore, selRemovePerson, selRemovePersonLast · research:91ab6230, a7df632d -->

<a id="A3.5.7"></a>
### A3.5.7 Przejrzyj i zmiany zbiorcze

Okno **Materiały** przegląda wiele plików naraz: filtry pokazują, czego brakuje, a zaznaczenie zmienia wszystkie
zaznaczone pliki jednocześnie.

- Filtry z liczbami: **Bez tytułu**, **Bez źródła**, obok archiwum **W drzewie** i **Tylko w archiwum**.
- **Przejrzyj (N)** otwiera podgląd z polami pierwszego pliku: Enter lub → zapisuje i przechodzi do następnego, ←
  wstecz, **Pomiń**, Esc kończy; P łączy, S tworzy źródło. Na telefonie pliki przełącza się przesunięciem.
- Zaznaczenie: **Przejrzyj**, **Pokaz slajdów** (aplikacja nowsza niż 3.41.0, [A6.9](A6-views.md#A6.9)), **Połącz
  z…**, **Tytuł…**, **Rodzaj…**, **Data…**; pod ⋯ **Usuń z drzewa…**, **Usuń osobę…** i obok archiwum **Przypisz do
  osoby…** i **Ukryj…**.
- **Tytuł…** umie **Dodaj numer według kolejności w partii**, z podglądem. **Rodzaj…** i **Data…** pomijają pliki,
  które wartość już mają, jeśli nie zaznaczy się zastąpienia.
- **Granice:** pliki drzewa zmieniają się jednym krokiem **Cofnij**. Pliki badania partiami po 500, powyżej 500
  z postępem i anulowaniem; odrzucone pliki komunikat wymienia.
- **Obsługa:** okno **Materiały** → **Zaznacz** lub filtr.
- **Obowiązuje od:** aplikacja 3.30.0

<!-- zdroj: app:a1127378 src/ui/materials-window.ts (filtry, výběr, Projít), src/ui/material-bulk-ui.ts BULK_CHUNK=500 · app:13e4a70c (tažení na telefonu) · strings.ts materials.fNoTitle, fNoSource, fInTree, fOnlyArchive, review, setTitle, setKind, setDate, titleNumber, titleOverwrite, bulkProgress, bulkRejected, reviewSwipe -->

<a id="A3.5.8"></a>
### A3.5.8 Uporządkuj agentem

**Uporządkuj agentem…** wysyła pliki badania agentowi. Agent zaproponuje dla każdego tytuł, datę, rodzaj i połączenia
(osoby, wydarzenie, źródło) z krótkim uzasadnieniem. Nic się nie zapisze, dopóki propozycja nie zostanie przyjęta.

- Okno pokazuje pliki i pole **Co wiadomo o plikach** (nieobowiązkowe, własne słowa jako wskazówka). Mówi, że to, co
  agent otworzy, trafia do dostawcy modelu, i że porządkowanie zużywa subskrypcję lub kredyt. Pliki wysyła tylko
  przycisk **Uporządkuj agentem** w oknie, raz.
- Okno można zamknąć; postęp i gotowa propozycja są w pasku okna **Materiały**.
  - **Od aplikacji 3.30.0:** pasek pokazuje „Oczekiwanie na agenta…”, potem „Agent porządkuje · k z n” ze wskaźnikiem,
    ile plików agent już ocenił. Badanie, które liczby ocenionych nie podaje, ma „Agent porządkuje · N plików” z paskiem
    bez liczby; przy ograniczeniu ruchu w systemie ten pasek stoi. Pod tym „Okno można zamknąć, propozycja poczeka
    w Materiałach.”
- **Propozycja agenta** ma **Propozycje**, **Nieprzypisane** i **Załatwione**, a przy każdym pliku **Przyjmij**,
  **Edytuj**, **Odrzuć**; dalej **Przyjmij wybrane** i **Przyjmij wszystkie**. Pewność propozycji: pewne,
  prawdopodobne, niepewne.
  - **Od aplikacji 3.30.0:** w **Nieprzypisane** przy pliku bez propozycji stoi cichym wierszem, dlaczego propozycji
    nie ma: „Czytelnik nic nie powiedział o pliku”, „Plik ma już wszystko, co zaproponowano”, „Propozycji nie dało się
    użyć”, „Agent pominął plik” albo „Nie udało się odczytać pliku”. Co czytelnik napisał o pliku, stoi pod tym w jednym
    wierszu, w całości po najechaniu. Badanie, które powodu nie podaje, albo powód, którego aplikacja nie zna: wiersz
    bez powodu jak wcześniej.
  - **Od aplikacji 3.30.0:** plik, o którym agent powie, że nie dotyczy rodziny, stoi w **Nieprzypisane** pierwszy,
    ze znacznikiem **Nie dotyczy rodziny** ([A3.5.9](#A3.5.9)).
  - Pliki tekstowe (.txt, .md) agent czyta według treści, nie jako obraz
    ([R11.5.3](R11-material-from-the-user.md#R11.5.3)).
- Tytuł, data i rodzaj od człowieka zostają; propozycja agenta zostanie użyta tylko wtedy, gdy wybierze się **Użyj
  propozycji**.
- Przyjęte się zapisze: pliki drzewa jednym krokiem **Cofnij** razem z drzewem, materiał spoza drzewa do archiwum.
  Źródło badania, którego drzewo jeszcze nie ma, przyjdzie do drzewa z numerem badania, a zapis go nie podwoi.
  Przyjętą propozycję można w jej wierszu cofnąć przez **Cofnij**.
- **Co się wysyła:** z partii i ze wszystkich nieuporządkowanych tylko pliki bez własnego tytułu albo bez osoby, bez
  kopii, plików źródła, plików, których agent ostatnio nie przypisał, oraz plików tekstowych i danych; pliki
  zaznaczone ręcznie idą wszystkie ([A3.5.11](#A3.5.11)).
- Pasek porządkowania jest jeden nad całym archiwum ([A3.5.10](#A3.5.10)); partię porządkuje się z jej ⋯.
- **Aplikacja nowsza niż 3.41.0 (badanie nowsze niż 1.46.0):** pozycja menu nazywa się **Przetwórz agentem…**,
  przycisk okna **Przetwórz agentem**, a pasek pisze „Agent przetwarza · k z n”. Jeden przebieg potrafi też ramki na
  zdjęciach. Ze starszym badaniem obowiązują nazwy i zachowanie opisane wyżej.
  - **Co robi agent:** **Tytuł, data, przypisanie** (tytuł, data, rodzaj, osoby, wydarzenie, źródło i dom) oraz
    **Osoby i domy na zdjęciach** (ramki głów i domów; imiona i nazwiska tylko według podpisów i znanych osób, nie
    według wyglądu). Co najmniej jedna opcja zostaje włączona; bez zdjęcia w wyborze druga jest niedostępna. Opcja
    domyślna odpowiada ustawieniu badania ([S4.4.11](S4-research-from-the-app.md#S4.4.11)); **Następnym razem tak
    samo** zapisuje w nim wybór.
  - **Propozycja agenta** pokazuje przy pliku także ramki i **Dom: …**. Tytuł, datę, każde powiązanie i ramki można z
    propozycji wyjąć (×) i znów **Przywróć**. Kliknięcie miniatury powiększa zdjęcie: ‹ › do następnego wiersza,
    **Tylko niepewne**, **Usuń ramkę**, **Wróć do listy**. Stopka mówi, co się zapisze; wyjęte części się nie zapiszą.
  - **Przyjmij** zapisuje wszystko przy pliku jednym zapisem, a **Cofnij** cofa go w
    całości. Niepewna ramka zostaje na zdjęciu jako propozycja; pewna ramka z niepewnym imieniem zostaje potwierdzona
    bez imienia. Gdy ktoś w międzyczasie zmienił ramki zdjęcia, z tego pliku nic się nie zapisuje, a wiersz mówi
    dlaczego.
  - Tytułów, dat, powiązań i ramek potwierdzonych przez człowieka agent nie zmienia.
  - Ramki zaproponowane poza przetwarzaniem ogłasza pasek „Ramki do potwierdzenia: N zdjęć” z **Przejrzyj**.
- **Granice:**
  - tylko przy badaniu 1.35.0 i nowszym, które ma agenta, i tylko wtedy, gdy badanie działa; przy Archiwum Strom
    i przy badaniu, które czeka na agenta, oferty w ogóle nie ma;
  - najwyżej 30 partii po 50 plików jako jeden przebieg ([A3.5.12](#A3.5.12)), przy badaniu bez przebiegów 50
    plików; 2000 znaków tekstu;
  - badanie może porządkowanie odrzucić: wyczerpany limit czytania, zbyt wiele czekających porządkowań, agent teraz
    nie może pracować. Jak porządkuje badanie, opisuje [R11.5.3](R11-material-from-the-user.md#R11.5.3);
  - tylko w aplikacji na komputerze.
- **Obsługa:** okno **Materiały**: zaznaczenie, pasek porządkowania, ⋯ partii; koniec partii z aplikacji.
- **Obowiązuje od:** aplikacja 3.30.0, badanie 1.35.0
- **Od aplikacji 3.32.0 z badaniem 1.37.0:** przy badaniu z **Porządkowanie agentem bez pytania** (włączyć można
  w aplikacji po potwierdzeniu albo w terminalu, [S4.4.13](S4-research-from-the-app.md#S4.4.13)) okno nie podaje
  kosztu przed porządkowaniem. Porządkowanie nadal startuje tylko przyciskiem w oknie; etykieta AI i liczba plików
  zostają.

<!-- zdroj: app:9752aead (jeden pruh nad archivem, pruhy dávek a nabídka nad vším pryč, dávka z ⋯), 2fbab382 src/material-sort.ts sortNext, 1047b9d6 (běh do 1 500 souborů, bez material.sortRun jedna dávka) · app:1affd46e, d5b6ef8e src/ui/material-sort-ui.ts (odeslání jen klikem v dialogu), src/materials.ts SORT_MAX_FILES=50, SORT_MAX_TEXT=2000 · src/ui/materials-window.ts materialSortGate (sel-sort) · src/ui/batch-ui.ts doneSort · app:2a6dd268 pramen z výzkumu s REFN S… · strings.ts materials.agentSort.* (will, keep, privacy, cost, tooMany, errLimit, errQueue, errNotReady, offRun, phone, write, useProposal, undoRow) · research:87376d11 POST /material/sort, cc709045 material.sort jen s agentem · app:32f1e29f src/ui/material-sort-ui.ts (counted jen s job.filesDone: run k z n, progressbar aria-valuenow; jinak runFiles, is-indeterminate; runNote), strings.ts agentSort.queued, run, runFiles, runNote · app:30688d6b src/materials.ts parseSortUnproposed, material-sort-ui.ts (unassigned && !p → unproposed[why], said na jednom řádku s title), strings.ts agentSort.unproposed.* · research:ae866bb7 filesDone, unproposed, čtení textu · app:8a8131be src/material-sort.ts sortNeedy, sortWholeOffered (narrowed, remembered, jedna dávka se stejným počtem), materials-window.ts sortWholeClosed, strings.ts agentSort.stripWhole, closeWhole · app:a947b426 sortCandidates (dávka, filtr, celé okno: jen bez titulku nebo osoby; výběr vše) · 3.32.0: app:7674ee44 src/ui/material-sort-ui.ts (sort.confirm no: bez věty o ceně) · dirigent:spec/102 U8 · app:e202b83c, 7d2da946, 71bfb669, a0d48ff1, 2c240764, 3adc418f · research:f07d1fb2 · dirigent:spec/199 -->

<a id="A3.5.9"></a>
### A3.5.9 Nie dotyczy rodziny

Gdy agent podczas porządkowania ([A3.5.8](#A3.5.8)) powie, że plik wyraźnie nie dotyczy rodziny (zrzut ekranu,
paragon, cudze zdjęcie z wakacji, plik wysłany przez pomyłkę), plik ma w **Propozycja agenta** w **Nieprzypisane**
znacznik **Nie dotyczy rodziny**. Ukryć go może tylko człowiek; ani aplikacja, ani badanie same go nie ukryją ani
nie usuną.

- Taki plik nie ma propozycji tytułu, daty, rodzaju ani połączeń. Wiersz pokazuje pewność (pewne, prawdopodobne,
  niepewne: na ile pewne jest, że plik do rodziny nie należy) i „Dlaczego nie: …” z tym, co agent na pliku zobaczył.
- Agent oznacza tak tylko plik wyraźnie spoza rodziny; plik, którego tylko nie umie przypisać, zostaje
  w **Nieprzypisane** bez znacznika ([R11.5.3](R11-material-from-the-user.md#R11.5.3)).
- Te pliki stoją w **Nieprzypisane** pierwsze. Nad nimi jest **Ukryj jako Nie dotyczy rodziny (N)**, przy każdym
  **Ukryj…**. Oba otwierają okno **Ukryć plik?** z wybranym powodem **Nie dotyczy rodziny** (można go zmienić na
  **Duplikat** lub **Bez powodu**); plik ukrywa dopiero przycisk **Ukryj**. Powiadomienie ma **Cofnij**. Po oknie,
  także anulowanym, propozycja agenta wraca na **Nieprzypisane**.
- Ukryty plik ma w wierszu „Ukryte · nie dotyczy rodziny” i **Przywróć**. Zostaje w badaniu razem z oryginałem i jest
  widoczny w **Pokaż ukryte** ([A3.5.1](#A3.5.1)). **Przejrzyj ręcznie (N)** pomija ukryte pliki.
- **Granice:**
  - ukryć można tylko plik badania spoza drzewa, który nie jest jeszcze ukryty. Plik w drzewie ma znacznik bez
    **Ukryj…**; z drzewa usuwa go **Usuń z drzewa…** ([A3.5.6](#A3.5.6));
  - **Ukryj…** i **Przywróć** działają tylko przy działającym badaniu; inaczej są wyłączone;
  - badanie, które znacznika nie wysyła, zostawia **Nieprzypisane** jak wcześniej.
- **Obsługa:** okno **Materiały** → pasek propozycji → **Propozycja agenta** → **Nieprzypisane**; terminal:
  `strom material show <id>`, ukrycie `strom input hide I… --why unrelated`
  ([R11.5.2](R11-material-from-the-user.md#R11.5.2)).
- **Obowiązuje od:** aplikacja 3.30.0, badanie 1.35.0

<!-- zdroj: app:f2bebc4c (v 401eaca4) src/materials.ts SortProposal.unrelated, parseSortProposal · src/material-sort.ts sortRows (unrelated: bez polí a vazeb), sortUnrelatedHideable (origin ≠ tree, file, !hidden, bez places) · src/ui/material-sort-ui.ts (Nepřiřazeno: unrelated první, msp-flag reason.unrelated, conf, unassignedWhy + why; hideUnrelated, hide, restore, hiddenLabel; hideCan: caps.assign, jinak null; bridgeUp && base, jinak vypnuto; reopen na tab unassigned; Projít ručně bez skrytých) · src/ui/material-actions-ui.ts openHideDialog (důvod unrelated předvybraný, ctx.back) · strings.ts materials.agentSort.hideUnrelated, unassignedWhy, reviewByHand, materials.hide, hideTitle, reasonLabel, reason, hideConfirm, hiddenLabel, hiddenToastResearch, restore · research:f36b3941 (ve vydání 1.35.0) src/core/sort.ts unrelated -->

<a id="A3.5.10"></a>
### A3.5.10 Pasek porządkowania i koniec propozycji

Okno **Materiały** ma jeden pasek porządkowania nad całym archiwum. Pokazuje stan wszystkich plików badania, także
gdy filtr pokazuje tylko część; pod partiami pasków nie ma.

- **Stany paska:**
  - nieuporządkowane pliki: „N plików bez tytułu lub osoby” z **Uporządkuj agentem…**, **Przejrzyj ręcznie** i ×;
  - agent porządkuje: postęp ([A3.5.8](#A3.5.8), [A3.5.12](#A3.5.12)) z **Anuluj**; gdy propozycje już czekają,
    także **Załatw propozycję (N)**;
  - propozycja czeka: „Propozycja agenta: N do załatwienia” z **Załatw propozycję (N)** i **Zamknij propozycję…**;
  - po propozycji: „Gotowe: załatwiono a · nieprzypisane u · zostało N nieuporządkowanych” z **Uporządkuj kolejne
    (N)…**, **Przejrzyj ręcznie** (pliki, których agent nie przypisał) i ×;
  - nic nie zostało: „Wszystkie pliki mają tytuł i osobę.”
- × ukrywa pasek, dopóki nie zmieni się jego stan. Partia dodana przy otwartym oknie ogłasza się w pasku „Dodano N
  plików · M bez tytułu lub osoby” ([A3.5.15](#A3.5.15)).
- **Koniec propozycji:** gdy wszystko jest załatwione, okno **Propozycja agenta** mówi „Gotowe · przyjęto a ·
  odrzucono r · nieprzypisane u” (przy przebiegu także „Za cały przebieg: …”), a pod tym:
  - „W archiwum zostało N nieuporządkowanych plików” z **Uporządkuj kolejne (N)…**: propozycja się zamyka i otwiera
    się okno **Uporządkuj agentem**; inaczej „W archiwum nie ma już nic do uporządkowania.”;
  - kopie z tą samą treścią, które nie zostały wysłane: **Ukryj jako Duplikat (N)…**;
  - „N plików agent nie przypisał”: zostają bez tytułu i osoby, mają etykietę **Agent nie przypisał** i następnym
    razem nie trafią do agenta ([A3.5.14](#A3.5.14)).
- Propozycję, w której nic nie czeka, zamyka zamknięcie okna. **Zamknij propozycję…** pyta **Zamknąć propozycję?**:
  niezałatwione propozycje się nie zapiszą, a pliki zostaną nieuporządkowane; przyjęte zostają przyjęte.
- **Granice:**
  - na telefonie pasek pokazuje tylko stan; propozycja jest w aplikacji na komputerze. Drzewo tylko do odczytu:
    tylko stan i „Drzewo jest tylko do odczytu.”;
  - gdy badanie nie działa, pasek jest wyłączony i mówi dlaczego;
  - badanie bez przebiegów partiami oferuje **Uporządkuj kolejne 50…** z „Agent bierze naraz najwyżej 50 plików.
    Partiami porządkuje nowsza wersja badania.”
- **Aplikacja nowsza niż 3.41.0 (badanie nowsze niż 1.46.0):** zamiast **Uporządkuj kolejne (N)…** jest **Przetwórz
  kolejne (N)…**, a zamiast „Agent porządkuje” „Agent przetwarza”. Koniec propozycji liczy też ramki („… · ramek f”) i
  oferuje **Kto jest na zdjęciach?** z liczbą głów bez imienia ([A3.5.20](#A3.5.20)).
- **Obsługa:** okno **Materiały** → pasek porządkowania; ⋯ partii → **Uporządkuj agentem…**; okno **Propozycja
  agenta**.
- **Obowiązuje od:** aplikacja 3.30.0, badanie 1.35.0
- **Od aplikacji 3.33.0:**
  - pliki, które agent pominął lub nie odczytał, trafią do niego następnym razem ponownie, a koniec propozycji to
    mówi: „Agent je pominął lub nie odczytał: następnym razem trafią do niego ponownie.”, przy części z nich „N plików
    agent pominął lub nie odczytał: następnym razem trafią do niego ponownie. Pozostałe …”. Tylko pozostałe mają
    etykietę **Agent nie przypisał** i nie są wysyłane ponownie;
  - plik, którego propozycję przyjęto lub odrzucono, jest załatwiony i pasek nie liczy go do nieuporządkowanych
    ([A3.5.19](#A3.5.19));
  - gdy porządkowanie lub przebieg się skończy, okno **Materiały** wczyta listę z badania ponownie.

<!-- zdroj: app:9752aead src/material-sort.ts sortStripState (A–F nad celým archivem i s filtrem; × jen v A a E), src/ui/material-sort-ui.ts materialSortStripView, konec návrhu (endTitle, endRun, restLine, restNote, leftLine, leftNote, nothingLeft, endFoot, closeAsk, closeText), materialSortCloseAsk · src/ui/materials-window.ts mwSortWholeClose (sortClosedState do změny stavu), ⋯ dávky (sort) · app:17585b94 materialsBatchAdded (stripAdded) · app:0b0c9d4f (telefon, strom jen ke čtení, výzkum neběží, starší výzkum bez běhů: olderNext, olderRun) · strings.ts materials.agentSort.stripWhole, reviewHand, handle, pending, doneLine, sortNextN, allSorted, closeProposal, readOnlyNote, phoneShort, hideCopies, copiesLine · 3.33.0: app:223a4272 src/ui/material-sort-ui.ts konec návrhu (again = left-out | reader-failed → leftNoteAgain, leftNoteSome), mwLoad po konci třídění i běhu, src/material-sort.ts sortLeftIds (left-out a reader-failed se neukládají), sortStripState next = sortNext bez left · strings.ts materials.agentSort.leftNote, leftNoteSome, leftNoteAgain · dirigent:spec/147 K5, K6 -->

<a id="A3.5.11"></a>
### A3.5.11 Co uporządkować: partie i co się nie wysyła

Okno **Uporządkuj agentem** najpierw mówi, co się wyśle, w ilu partiach i co się nie wyśle. Pliki idą w partiach po
najwyżej 50.

- **Co uporządkować:** kafelki z liczbami. Na górze to, skąd okno przyszło (**Tylko zaznaczone** albo **Tylko partia
  „…”**), potem zawsze **Wszystkie nieuporządkowane**; powyżej 10 partii także **Tylko pierwsze 50** („1 partia;
  reszta potem przez „Uporządkuj kolejne””).
- **Kolejność:** najpierw obrazy i PDF, potem inne pliki, pliki tekstowe i danych na końcu; w tym według partii
  i folderu, pliki jednego folderu razem.
- **Co się nie wysyła** (z partii i ze wszystkich nieuporządkowanych): kopie z tą samą treścią co starszy plik (idzie
  tylko starszy), plik, który jest plikiem źródła, pliki, których agent ostatnio nie przypisał, oraz pliki tekstowe
  i danych (.md, .txt, .json, .csv). Okno mówi to jednym zdaniem ze **Szczegóły**: przy kopiach **Ukryj jako Duplikat
  (N)…**, przy nieprzypisanych **Pokaż w Materiałach**, przy tekstowych pole **Wyślij też pliki tekstowe i danych
  (N)**.
- **Tylko zaznaczone** wysyła wszystkie zaznaczone pliki oprócz ukrytych; kopie i pliki źródła wśród nich okno
  podaje liczbą i wysyła je też.
- Okno mówi „Wysłanych zostanie N plików w M partiach po najwyżej 50. …”, a przycisk to **Uporządkuj agentem · M
  partii**. Powyżej 10 partii mówi wyraźnie, że każda partia zużywa subskrypcję lub kredyt i że gdy limit się
  wyczerpie, przebieg się zatrzyma; na próbę wystarczy **Tylko pierwsze 50**.
- **Granice:**
  - najwyżej 30 partii (1 500 plików) jako jeden przebieg ([A3.5.12](#A3.5.12)); co jest ponad to, wyśle dopiero
    **Uporządkuj kolejne**;
  - badanie bez przebiegów partiami bierze jedną partię (50 plików);
  - plik źródła aplikacja rozpozna tylko według badania. Kopie i pliki, których agent nie przypisał, mówi badanie;
    gdy tego nie umie, aplikacja rozpozna kopie po treści plików, które zna, a nieprzypisane po propozycjach, które
    pamięta.
- **Aplikacja nowsza niż 3.41.0 (badanie nowsze niż 1.46.0):** kafelki są pod nagłówkiem **Co przetworzyć** i doszły
  **Zdjęcia bez ramek**: zdjęcia, na których nikt jeszcze nie szukał osób i domów. Przy pliku, który ma już tytuł i
  przypisanie, uzupełniane są tylko ramki. Opcja w ⋯ pliku to **Nie przetwarzaj** / **Znów
  przetwarzać**.
- **Obsługa:** okno **Materiały**: pasek porządkowania, zaznaczenie, ⋯ partii → okno **Uporządkuj agentem**.
- **Obowiązuje od:** aplikacja 3.30.0, badanie 1.35.0

<!-- zdroj: app:1047b9d6 src/ui/material-sort-ui.ts openSortDialog (base: selection | batch | all, 'first' nad SORT_MANY_BATCHES=10, plan, planOne, costBig, overRun, goRun, selWarn, drawLeft s details), src/material-sort.ts SORT_MAX_BATCHES=30, sortRunBatches · app:2fbab382 src/material-sort.ts sortNext (obrázky a PDF první, text poslední jen s withText, dávka a složka, výběr vše bez skrytých; kopie, zdroje, left jen mimo výběr), sortIsText, sortCopyOf (material.sameAs, jinak otisk), sortLeftMap (material.left, jinak paměť aplikace) · strings.ts materials.agentSort.scopeLegend, scopeAll, scopeSel, scopeBatch, scopeFirst, scopeFirstSub, leftCopies, leftText, leftSources, leftLeft, showLeft, details, withText, withTextHint · app:e202b83c src/material-sort.ts sortFramesNeedy, sortOnlyFrames -->

<a id="A3.5.12"></a>
### A3.5.12 Przebieg partiami

Więcej niż jedna partia idzie jako jeden przebieg: badanie porządkuje partie jedną po drugiej, a propozycję każdej
gotowej partii można załatwić od razu.

- Pasek i wskaźnik są jedne dla całego przebiegu: „Agent porządkuje · partia b z M · k z n”, na początku partii „…
  się zaczyna”. Okno **Propozycja agenta** pokazuje „Partia b z M trwa · dojdą kolejne propozycje”; nowe propozycje
  dochodzą na koniec listy z powiadomieniem i **Pokaż**.
- Przebieg idzie dalej także po zamknięciu okna i po ponownym wczytaniu aplikacji. Powiadomienie o końcu przychodzi
  raz, na końcu przebiegu.
- **Anuluj** zatrzymuje przebieg od razu: partia w pracy się kończy, czekające nie ruszą. Gdy są gotowe propozycje,
  pyta **Odrzucić gotowe propozycje?** i mówi, które partie nie ruszą i ile plików zostanie nieuporządkowanych;
  **Zachowaj** zostawia je do załatwienia.
- **Partia, która się nie odbyła:** po końcu przebiegu pasek w kolorze błędu mówi „Partia b z M się nie odbyła:”
  z powodem, co zostaje nieuporządkowane, **Załatw propozycję (N)**, **Spróbuj ponownie…** i **Zamknij**. Pozostałe
  partie w tym czasie idą dalej.
- **Przebieg zatrzymany gdzie indziej:** „Porządkowanie zatrzymało się po partii b z M.” z **Kontynuuj (N
  partii)…**. **Spróbuj ponownie…** i **Kontynuuj** otwierają okno z **To, co zostało z przebiegu**; nowe partie
  dochodzą do otwartej propozycji.
- **Partia czeka**, gdy odczyty, o które aplikacja może prosić, są wyczerpane: „Partia b z M czeka” i „Ruszy sama za
  około N min.” (lub godz.).
- **Granice:** najwyżej 30 partii po 50 plików; tylko badanie, które umie przebieg partiami
  ([R11.5.5](R11-material-from-the-user.md#R11.5.5)). Każda partia zużywa subskrypcję lub kredyt i liczy się do
  odczytów aplikacji.
- **Obsługa:** okno **Uporządkuj agentem**; pasek okna **Materiały**; okno **Propozycja agenta**.
- **Obowiązuje od:** aplikacja 3.30.0, badanie 1.35.0

<!-- zdroj: app:acc877d6 src/ui/material-sort-ui.ts (běh výzkumu čtený do konce, jeden pruh a ukazatel, runBatch, runBatchFiles, runStarting, runInWindow, moreArrived, show; po novém načtení sledovaný znovu; toast jednou na konci) · app:687dd41b materialSortCancel (cancelMaterialSortRun, discardAsk, discardRun, discardKeep), batchFailed, runErrorText (errLimit, batchErr), leftAfterError, retry, stopped, stoppedNote, resume, scopeRest, runWaiting, runWaitText (waitApp, waitRetry) · app:0b0c9d4f (bez toastu při otevřeném okně návrhu) · research:0cc2cfca src/core/sort.ts SORT_RUN_MOST_FILES=1500 -->

<a id="A3.5.13"></a>
### A3.5.13 Rewers i portret w propozycji

Agent może w propozycji powiedzieć, który z wysłanych plików jest rewersem innego zdjęcia lub strony i który obraz
jest portretem osoby. Propozycja pokazuje to jako żeton przy pliku.

- **Rewers:** przy awersie żeton „Rewers:” z podglądem i nazwą rewersu. Przyjęcie zapisuje rewers razem z awersem:
  rewers dostaje jego datę, rodzaj i powiązania oraz tytuł „… (rewers)”. Wiersz pokazuje obie nazwy („… + …
  (rewers)”) i „2 strony”.
- **Portret:** żeton „Portret:” z osobą. Po przyjęciu plik dostaje miejsce przy osobie i otwiera się edytor portretu
  ([A12](A12-portrait-and-couple-photo.md)).
- × usuwa żeton z propozycji; reszta propozycji zostaje.
- **Granice:**
  - rewers tylko między plikami, które dostał ten sam czytelnik badania: jeden rewers do jednego awersu, nigdy rewers
    rewersu ani plik tekstowy ([R11.5.3](R11-material-from-the-user.md#R11.5.3));
  - portret jest proponowany tylko przy obrazie i tylko przy osobie, która nie ma portretu i da się edytować.
- **Obsługa:** okno **Propozycja agenta** → **Propozycje**.
- **Obowiązuje od:** aplikacja 3.30.0, badanie 1.35.0

<!-- zdroj: app:2fbab382 src/ui/material-sort-ui.ts withPortraits (obrázek, osoba bez photo, canEditPortrait), čipy own() s × (dropped), rubFiles, twoSides, accept (sortBackRow s rubSuffix, portrét: místo personId) · strings.ts materials.agentSort.rubChip, portraitChip, rubSuffix, rubFiles, twoSides · research:0cc2cfca src/core/sort.ts SORT_LINK_TYPES back, portrait -->

<a id="A3.5.14"></a>
### A3.5.14 Agent nie przypisał, Ta sama treść i Plik źródła

Kafelki i wiersze okna **Materiały** mają przed osobami etykietę, która mówi, dlaczego plik został nieuporządkowany,
albo że jest uporządkowany przez źródło.

- **Agent nie przypisał:** plik, do którego agent przy porządkowaniu nic nie zaproponował. Podgląd pliku pokazuje
  przy nim „Dlaczego nie” z powodem. Filtr **Agent nie przypisał** (z liczbą) stoi za pozostałymi filtrami. Następne
  porządkowanie takich plików nie wyśle, chyba że zostaną zaznaczone ręcznie.
- **Ta sama treść:** plik z tą samą treścią co starszy plik; porządkowanie wyśle tylko starszy.
- **Plik źródła** (przy kilku źródłach „Plik N źródeł”): plik, z którego badanie zrobiło źródło. Etykieta stoi przed
  osobami, które źródło cytują, a **W drzewie** zależy od tego, czy źródło jest w drzewie. W **Lista** kolumna
  **Źródło** pokazuje etykietę z tytułem pierwszego źródła. Taki plik jest uporządkowany: nie liczy się do **Bez
  osoby** ani **Bez źródła** i nie ma etykiety **Agent nie przypisał**. **Gdzie użyto** pokazuje przy nim źródła
  jako pierwsze ([A3.5.3](#A3.5.3)).
- **Granice:** **Agent nie przypisał** i **Ta sama treść** ma tylko plik bez tytułu albo bez osoby, który nie jest
  ukryty. **Plik źródła** tylko z badaniem, które pliki źródeł zgłasza
  ([R11.5.4](R11-material-from-the-user.md#R11.5.4)); bez niego pliki pokazują się jak dotąd.
- **Obsługa:** okno **Materiały** (kafelki, **Lista**, **Filtry**); podgląd pliku.
- **Obowiązuje od:** aplikacja 3.30.0, badanie 1.35.0
- **Od aplikacji 3.33.0:** plik, którego propozycję przyjęto lub odrzucono, ma **Propozycja przyjęta** lub
  **Propozycja odrzucona**, nigdy **Agent nie przypisał**, i nie ma go w filtrze **Agent nie przypisał**
  ([A3.5.19](#A3.5.19)). Przy pliku, który nie dotyczy rodziny, podgląd pliku poda w „Dlaczego nie” **Nie dotyczy
  rodziny**; bez zapisanego powodu „Czytelnik nic nie powiedział o pliku”, nigdy „Agent pominął plik”.

<!-- zdroj: app:2fbab382 src/ui/materials-window.ts (agentLeft, copyOf jen u souboru bez titulku nebo osoby, ne skrytý ani zdroj pramene), mwSortTagHtml, filtr left (fLeft), src/ui/material-viewer-ui.ts (unassignedWhy + said nebo unproposed[why]) · app:4bf66048 src/materials-overview.ts, src/ui/materials-window.ts mwSourceOfTag, src/ui/material-uses-ui.ts (zdroj pramene: přiřazený, bez Bez osoby a Bez pramene) · strings.ts materials.agentSort.fLeft, tagLeft, tagCopy, tagSourceOf, sourceOfN, usesSourceOf, viaInput, viaMedia, viaExcerpt, citedBy, keptViaSource · research:0cc2cfca src/core/live.ts GET /material (uses.of, left, sameAs) · 3.33.0: app:223a4272 src/ui/materials-window.ts mwSortMarks (sortLeftDecided → sortDecided, ne agentLeft), mwSortTag (tagAccepted, tagRefused), src/ui/material-viewer-ui.ts (unrelated → reason.unrelated, jinak unproposed nothing-said) · strings.ts materials.agentSort.tagAccepted, tagRefused · dirigent:spec/147 K6 -->

<a id="A3.5.15"></a>
### A3.5.15 Dodaj materiały… w oknie

**Dodaj materiały…** w nagłówku okna **Materiały** otwiera nad oknem kreator **Dodawanie materiałów do badania**
([R11.4](R11-material-from-the-user.md#R11.4)).

- Pliki i foldery przeciągnięte na okno pokazują „Upuść tutaj: dodaj do materiałów” i otwierają z nimi kreator. Nic
  nie zostanie wysłane bez potwierdzenia w kreatorze.
- Partia dodana przy otwartym oknie ogłasza się w pasku porządkowania ([A3.5.10](#A3.5.10)), a lista wczytuje się
  ponownie.
- **Aplikacja nowsza niż 3.41.0 (badanie nowsze niż 1.46.0):** krok wysłania mówi, co będzie po przesłaniu („**Po
  przesłaniu:** …”): pliki poczekają w Materiałach albo agent od razu je przetworzy. **Zmień dla tej paczki**
  obowiązuje tylko dla niej; **Następnym razem tak samo** zapisuje wybór w ustawieniu badania, gdy tylko partia się
  zamknie (na urządzeniu tej opcji nie ma). W Archiwum Strom i przy badaniu bez agenta wiersza nie ma.
- **Granice:** tylko przy badaniu, które przyjmuje partie, i przy drzewie, które da się zmieniać; drzewo bez badania
  przycisku nie ma. Na telefonie nie da się przeciągać; **Dodaj materiały…** i **Gdzie są pliki** są tam w ⋯
  nagłówka.
- **Obsługa:** okno **Materiały** → **Dodaj materiały…**; przeciągnięcie plików lub folderów na okno.
- **Obowiązuje od:** aplikacja 3.30.0

<!-- zdroj: app:17585b94 src/ui/materials-window.ts mwAddMaterials (showBatchDialog), mwWireDrop (ne na telefonu), mwFillHeadMenu (telefon: add, where), materialsBatchAdded · src/ui/materials-ui.ts materialsAddOffered (windowAddOffered: model archive, batchAvailable, ne jen ke čtení) · strings.ts materials.addMaterials, dropTitleMaterials, dropSubMaterials, agentSort.stripAdded · app:5124859e · research:f07d1fb2 (batch.what) -->

<a id="A3.5.16"></a>
### A3.5.16 Usuń trwale

**Usuń trwale…** usuwa pliki badania z archiwum i z drzewa. Idzie to tylko przez okno, które najpierw mówi, co
odwołuje się do plików; w aplikacji nie da się tego cofnąć.

- Okno **Usunąć trwale N plików?** pokazuje podgląd (przy kilku plikach pierwsze pięć i „i N kolejnych”), **Co
  odwołuje się do plików** według badania (wiersze **Źródło**, **Wycinki**, **Drzewo**, **Osoby**, **Zadania**), że
  pliki zostaną usunięte z archiwum badania i z drzewa, oraz pole **Rozumiem, usunięcia nie da się cofnąć
  w aplikacji**.
- Przycisk **Usuń trwale** działa tylko wtedy, gdy badanie potwierdziło wykaz i pole jest zaznaczone; fokus ma
  **Anuluj**. Pliki poza drzewem, które jeszcze nie są ukryte, oferują też **Tylko ukryj – można cofnąć**.
- **Co się stanie:** źródło zostaje, tylko bez swojego pliku; źródło z tą samą treścią traci obraz, tekst i cytaty
  zostają; wycinki z tych plików zostaną usunięte; miejsca w drzewie usunie następna wersja drzewa z badania; plik
  zniknie z materiałów osób; zadanie bez innych plików zostanie porzucone. Treść, którą ma też inny plik albo inne
  badanie na tym komputerze, zostaje zapisana i usuwa się tylko wpis.
- Gdy wykaz się w międzyczasie zmienił albo potwierdzenie wygasło (obowiązuje 15 minut), okno pokazuje nowy wykaz,
  odznacza pole i usunięcie trzeba potwierdzić ponownie.
- Po usunięciu powiadomienie „Usunięto trwale: N plików.” bez **Cofnij**. Pliki znikają z okna i z propozycji
  agenta. Zostają tylko we wcześniejszych kopiach zapasowych badania (przy Archiwum Strom archiwum). Ani agent, ani
  drzewo nigdy nie usuwają same.
- **Granice:**
  - tylko pliki archiwum badania albo Archiwum Strom; plik, który jest tylko w drzewie, usuwa **Usuń z drzewa…**
    ([A3.5.6](#A3.5.6));
  - najwyżej 500 plików naraz („Naraz można usunąć najwyżej 500 plików.”);
  - tylko z badaniem, które umie usuwać, i z działającym mostem; nigdy w drzewie tylko do odczytu;
  - na wąskim ekranie okno jest arkuszem od dołu;
  - plik drzewa genealogicznego i plik, z którego powstało obowiązujące źródło, opisuje [A3.5.17](#A3.5.17).
- **Obsługa:** okno **Materiały** → zaznaczenie → ⋯ → **Usuń trwale…** (ostatnia pozycja); podgląd pliku (ostatnia
  akcja). Terminal: `strom input delete` ([R11.5.6](R11-material-from-the-user.md#R11.5.6)).
- **Obowiązuje od:** aplikacja 3.30.0, badanie 1.35.0

<!-- zdroj: app:05e13ef7 src/ui/material-delete-ui.ts openDeleteDialog (suchý běh, potvrzení mostu, zaškrtnutí, Zrušit s fokusem, hideInstead, changed, expired, toast bez Zpět, list zespodu), src/material-delete.ts deletableFiles (origin ≠ tree, file), src/materials.ts DELETE_MAX_FILES=500, MATERIAL_DELETE_FEATURE · src/ui/materials-window.ts sel-delete (caps.delete, ne jen ke čtení, bridgeUp), src/ui/material-viewer-ui.ts (inArchive, poslední akce) · app:6949d833, f214eda6 (množné číslo, understandHint) · strings.ts materials.del.* · research:0cc2cfca src/core/materialdelete.ts DELETE_MOST_FILES, DELETE_CONFIRM_MS -->

<a id="A3.5.17"></a>
### A3.5.17 Plik drzewa genealogicznego w Materiałach

Okno **Materiały** pokazuje też pliki drzew genealogicznych, które ma badanie: zaimportowany GEDCOM albo plik JSON
aplikacji. Można je obejrzeć i usunąć trwale; gdy powstało z nich źródło, tylko razem z nim.

- Kafelek i wiersz w **Lista** pokazują rodzaj i rozmiar („Plik drzewa genealogicznego · 184 kB”) oraz etykietę
  **Plik źródła**, gdy powstało z niego źródło ([A3.5.14](#A3.5.14)). Plik drzewa genealogicznego nigdy nie jest **W
  drzewie**: nie ma tej etykiety i filtr **W drzewie** go nie liczy, nawet gdy źródło z niego jest w drzewie. Filtr
  **Rodzaj** ma wiersz **Pliki drzew genealogicznych** tylko wtedy, gdy jakiś jest.
- Pliki drzew genealogicznych są poza porządkowaniem przez agenta, akcjami zbiorczymi, **Bez osoby** i liczbami
  **Przejrzyj**. Tytuł, rodzaj, data ani osoby się przy nich nie zmieniają.
- Menu pliku (na wąskim ekranie arkusz od dołu) ma tylko **Szczegóły** i **Usuń trwale…**. **Szczegóły** są bez
  podglądu i wymieniają źródło, które z pliku powstało („plik źródła …”).
- **Usuń trwale…** przy pliku, z którego nie powstało źródło: okno jak w [A3.5.16](#A3.5.16), ze zdaniami „Plik
  drzewa zostanie usunięty z archiwum badania. W aplikacji nie da się tego cofnąć.” i „Nic nie odwołuje się do
  pliku: nie powstało z niego źródło.”, bez **Tylko ukryj – można cofnąć**.
- **Usuń trwale…** przy pliku, z którego powstało źródło, które nadal obowiązuje: dwuczęściowe okno **Usunąć źródło
  i plik?** („Z pliku powstało źródło …. Plik zostanie usunięty po źródle, oba naraz.”):
  - **Najpierw zostanie usunięte źródło**: co opiera się na źródle, jak w oknie **Usunąć źródło?**
    ([A3.1.2](#A3.1.2));
  - **Potem zostanie usunięty plik**: co odwołuje się do pliku; źródło „zostanie usunięte w pierwszym kroku”;
  - „Źródło można później przywrócić w badaniu, ale już bez pliku.”, jedno pole **Rozumiem, pliku nie da się
    przywrócić w aplikacji** i przycisk **Usuń źródło i plik**.

  Oba zapisują się naraz, jednym zapisem w badaniu. Powiadomienie „Usunięto źródło … i plik ….” nie ma **Cofnij**,
  a źródło potem znika z drzewa.
- **Pilnuje kod:** gdy wykaz w międzyczasie się zmienił, okno pokazuje nowy, odznacza pole i usunięcie trzeba
  potwierdzić ponownie. Nieudany zapis niczego nie usuwa („Zapis w badaniu się nie powiódł. Nic nie zostało
  usunięte.”) i pozwala spróbować ponownie.
- **Granice:** tylko z badaniem, które zgłasza pliki drzew genealogicznych w materiale; bez niego okno ich nie
  pokazuje. Usuwanie jak w [A3.5.16](#A3.5.16): tylko z działającym mostem i nigdy w drzewie tylko do odczytu.
- **Obsługa:** okno **Materiały** → plik drzewa genealogicznego → ⋯ → **Szczegóły** / **Usuń trwale…**; filtr
  **Rodzaj → Pliki drzew genealogicznych**. Terminal: `strom input delete I… --retract-sources S…`
  ([R11.5.6](R11-material-from-the-user.md#R11.5.6)).
- **Obowiązuje od:** aplikacja 3.31.0 z badaniem 1.36.0

<!-- zdroj: app:36601947 src/materials-overview.ts (druh tree za bránou material.trees, trees=1; mimo třídění, hromadné akce, bez osoby, počty Projít; podrobnosti nejdou upravit), src/material-delete.ts treeFileSource, retractSources, blockedBy (409 material.source-live) · 2a406d67 dlaždice a řádek (Soubor rodokmenu · velikost, štítek zdroje), filtr Druh, nabídka Podrobnosti + Smazat natrvalo… (list zespodu), Podrobnosti bez náhledu, dialog bez pramene bez Jen skrýt · b40b22e4 dvoudílný dialog · d9af4b16 (ne Ve stromu, ani štítek, ani filtr) · e2e/material-tree-delete.spec.ts (hlavička) · strings.ts materials.treeFile, kindTrees, treeFileOf, treeDetails, del.textTree, noRefsTree, bothTitle, bothIntro, partSource, partFile, laterNoFile, fileSourceSub, understandFile, bothGo, bothChanged, bothNone, bothToast · SPEC.md 1120-app-117-smazani, 1120-app-108-diry · spec 117 §5–§7 -->

<a id="A3.5.18"></a>
### A3.5.18 Materiał do listy osób

Skan, na którym jest kilka osób z drzewa (arkusz spisu, strona księgi metrykalnej), można wysłać do badania do całej
listy osób zamiast do jednej osoby. Pole **Dotyczy** jest pierwszym polem okna **Wysyłanie materiału do badania**:
**Osoba** (osoba, z której okno otwarto), przy źródle **Tylko źródło**, a pod **Lista osób** listy drzewa
([A11](A11-lists-of-people.md)).

- **Co zostaje wysłane:** lista taka, jaka jest w chwili wysłania: nazwa, rodzaj, reguła listy automatycznej i numery
  jej osób w badaniu; osoba okna jest pierwsza, nawet gdy na liście nie ma. Badanie zapisuje materiał do listy
  i zachowuje listę bez zmian ([R11.7](R11-material-from-the-user.md#R11.7)). Zdanie nad przyciskiem mówi dokąd:
  „Badanie zapisze pliki przy wszystkich osobach z listy (5) …”, przy źródle „… przy źródle i wszystkich osobach
  z listy (5) …”.
- **Lista do 50 osób:** pliki dostają wszystkie jej osoby, które badanie zna.
- **Lista ponad 50 osób:** „Lista ma ponad 50 osób: badanie otrzyma jej nazwę i spis osób, a osoby wyszuka samo.”
  (przy liście automatycznej „… jej nazwę i regułę …”). Pliki dostaje tylko osoba okna, przy źródle nikt.
- **Granice:**
  - osoby z listy, których badanie jeszcze nie zna, nie zostaną powiązane z materiałem („Osoby z listy, których
    badanie jeszcze nie zna (2), nie zostaną powiązane z materiałem.”). Lista, z której badanie nie zna nikogo, ma
    w menu „badanie nie zna jeszcze tych osób”, a materiał idzie jak dotąd do osoby okna;
  - pustej listy nie można wybrać („pusta”). Lista automatyczna oblicza się ponownie przy otwarciu menu;
  - **Również jako załącznik w drzewie** daje załącznik tylko osobie okna: „Załącznik pojawi się tylko przy osobie
    Jan Horák, nie przy pozostałych osobach z listy.”;
  - wybór obowiązuje tylko w otwartym oknie; każde otwarcie zaczyna od osoby lub źródła;
  - gdy badanie listy nie przyjmie, okno zostaje otwarte z plikami („Nie udało się wysłać listy do badania; pliki
    zostały w oknie.”). Gdy badanie nie ma listy, do której odwołuje się plik, aplikacja wysyła mu ją ponownie;
  - pole jest tylko przy badaniu, które przyjmuje materiał do listy; przy źródle tylko przy badaniu, które przyjmuje
    także skan źródła do listy. W przeciwnym razie okno pola nie ma, a pliki idą jak dotąd do osoby lub źródła. Pola
    nie ma także wtedy, gdy badanie nie działa, a pliki nie mogą czekać w przeglądarce (zaszyfrowane drzewo, Safari).
- **Obsługa:** **Wyślij materiał…** przy osobie lub **Wyślij materiał do źródła…** → **Dotyczy** → lista. Menu (na
  telefonie arkusz od dołu): Enter, spacja lub ↓ je otwiera, ↑/↓ przesuwa, Enter wybiera, Esc zamyka. Od 9 list ma
  pole **Szukaj listy…**. Po wysłaniu komunikat „Wysłano do badania: 3 pliki do listy „Sčítání 1869” (5 osób). …”;
  w Archiwum Strom „Zapisano w Archiwum Strom: … do listy …”.
- **Obowiązuje od:** aplikacja 3.32.0 z badaniem 1.37.0

<!-- zdroj: app:cd621161 src/material-list.ts (MATERIAL_LIST_PEOPLE 50, PUT lists/<listRef> name/kind/rule/persons/missing/at, materialListRef, snímek s osobou dialogu první, X-Strom-Person všichni známí do 50 jinak jen osoba dialogu, '' u pramene, bez známých osob materiál jako dřív), src/ui/material-concern-ui.ts (Týká se: Osoba / Pramen / Jen pramen, Seznam osob, FIND_FROM 9, prázdný disabled, listUnknown, popover a list na telefonu, klávesy, volba jen v otevřeném dialogu), src/ui/material-ui.ts (brány media.list a media.list.source, 404 media.no-list → seznam znovu, listFailed dialog otevřený, cantWait pole skryté) · 27452fd4 e2e/material-list.spec.ts · f5315651, 53752e6a · strings.ts material.concern, concernPerson, concernSource, concernLists, sourceOnly, listEmpty, listFind, listUnknown, whereList, whereListBig, whereSourceList, bigRule, bigPersons, missingNote, alsoAttachListHint, listFailed, sentToastList, sentWaitToastList, savedArchiveToastList · dirigent:spec/137 K2, prace/1123-app-137-linie-material (B1–B3) · research:de5f709d, 778846e6 (media.list, media.list.source) -->

<a id="A3.5.19"></a>
### A3.5.19 Propozycja przyjęta i odrzucona

Plik, o którego propozycji z porządkowania ([A3.5.8](#A3.5.8)) zdecydował człowiek, jest załatwiony, przyjęty czy
odrzucony. Następne porządkowanie go nie zaproponuje, a pasek porządkowania ([A3.5.10](#A3.5.10)) nie liczy go do
nieuporządkowanych ani do **Uporządkuj kolejne (N)…**.

- **Propozycja przyjęta:** plik, który ma wszystko, co mu zaproponowało ostatnie zakończone porządkowanie (tytuł,
  rodzaj i data zgodne z propozycją, wszystkie zaproponowane osoby), jest załatwiony, nawet gdy propozycja nie miała
  żadnej osoby. Dotyczy to także plików przyjętych wcześniej; nic się z tego powodu nie zapisuje
  ([R11.5.3](R11-material-from-the-user.md#R11.5.3)).
- **Propozycja odrzucona:** po **Odrzuć** plik zostaje bez tytułu i osoby, ale jest załatwiony. **Cofnij**
  w **Załatwione** cofa decyzję i plik następnym razem zostanie zaproponowany ponownie.
- **Etykieta:** plik, który po decyzji nadal nie ma tytułu lub osoby, ma w oknie **Materiały** etykietę
  **Propozycja przyjęta** lub **Propozycja odrzucona** zamiast **Agent nie przypisał** ([A3.5.14](#A3.5.14)), zaraz
  po zamknięciu propozycji. **Przejrzyj ręcznie** takich plików nie bierze.
- **Plik, który jest też w drzewie:** przyjęcie propozycji przy pliku drzewa, który ma też badanie, zapisze tytuł,
  rodzaj, datę i osoby do drzewa i przez most do badania, jak ⋯ **Przypisz do osoby…**. Okno **Materiały** pokaże
  wtedy osoby przy pliku od razu i po ponownym wczytaniu, a plik nie jest **Bez osoby**. To samo dotyczy **Połącz z…**
  ([A3.5.4](#A3.5.4)). Osoby, przy których plik jest w drzewie, okno liczy do osób pliku.
- **Drzewo śledzone na żywo** z badania jest tylko do odczytu: przyjęcie przy pliku, który ma też badanie, zapisze
  przez most tylko część badania; drzewo się nie zmieni, a propozycja nie jest zgłaszana jako „Nie zapisano”.
- **Ten sam plik i podobne zdjęcie:** pliku z tą samą treścią badanie drugi raz nie zapisze
  ([R11.1](R11-material-from-the-user.md#R11.1)); kopia z tą samą treścią, która już jest w badaniu, ma **Ta sama
  treść**, a porządkowanie wyśle tylko starszy plik ([A3.5.14](#A3.5.14)). To samo zdjęcie w innej rozdzielczości
  lub inny skan tej samej fotografii ma inną treść: Strom nie rozpozna go jako tego samego pliku; oba pliki zostają
  i każdy porządkuje się osobno.
- **Granice:**
  - trwale i na wszystkich urządzeniach decyzję pamięta badanie 1.38.0 i nowsze: aplikacja wyśle mu ją przez most
    ([R11.5.4](R11-material-from-the-user.md#R11.5.4)). Ze starszym badaniem, albo gdy most w tej chwili nie działa,
    decyzja obowiązuje tylko w tej przeglądarce;
  - późniejsze porządkowanie, które do pliku coś zaproponuje, zastąpi wcześniejszą decyzję;
  - **Cofnij** w powiadomieniu po **Połącz z…** cofa tylko drzewo; osoby zapisane do badania zostają.
- **Obsługa:** okno **Materiały** → **Propozycja agenta** (**Przyjmij**, **Edytuj**, **Odrzuć**, **Cofnij**);
  podgląd pliku → **Połącz z…**.
- **Obowiązuje od:** aplikacja 3.33.0, badanie 1.38.0

<!-- zdroj: app:223a4272 src/material-sort.ts sortLeftIds (decided → why accepted | refused), sortLeftDecided, sortWrite researchId (soubor stromu s file, ne tree; osoby osoby a události), sortLeftMap (material.left, jinak paměť prohlížeče sortLeft) · src/ui/material-sort-ui.ts tell (POST …/decided jen s caps.decided a bridgeUp; Odmítnout refused, Vrátit open, přijetí accepted), bridgeWrite (/material/edit, /material/assign; researchPersonsOf), bridged (sledovaný strom: jen most, ne refused → notWritten), leftItems bez rozhodnutých · src/materials-overview.ts overviewItems (treePersons z rec.persons) · src/materials.ts MATERIAL_DECIDED_FEATURE material.decided, decideMaterialSort, LEFT_WHYS accepted, refused · src/ui/materials-window.ts sortDecided, drawnLeft (štítek hned po zavření návrhu) · strings.ts materials.agentSort.tagAccepted, tagRefused, notWritten · e2e/material-sort-147.spec.ts · research:c673ac14 src/core/material.ts leftBySorts, takenOver; src/core/live-sort.ts decided · research:src/commands/intake.ts (sha256 known), src/core/material.ts sameAs (SHA-256) · dirigent:spec/147 K1–K6 (K7 jen návrh), prace/1127-app-147-materialy, prace/1127-vyzkum-147-prijate -->

<a id="A3.5.20"></a>
### A3.5.20 Kto jest na zdjęciach

Okno **Kto jest na zdjęciach** przechodzi przez potwierdzone ramki osób, które nie mają imienia, jedna głowa po
drugiej. Imię zawsze wybiera człowiek; nic nie jest wybrane z góry.

- **Kolejność:** najpierw zdjęcia, na których zostało najmniej głów bez imienia; na zdjęciu od lewej do prawej.
  Pominięte głowy wracają dopiero, gdy innych już nie ma.
- **Kogo proponuje:** **Możliwe imię od agenta**, **Osoby przy zdjęciu bez ramki**, **Ostatnio wybrane** i
  wyszukiwanie przez pisanie. **+ Nowa osoba** jest tylko przy zdjęciu, które ma samo drzewo; ostatnie wpisane słowo
  przyjmuje się jako nazwisko.
- **Dalsze opcje:** pominięcie głowy, **Pomiń zdjęcie** i **To nie osoba** (usuwa ramkę).
- **Zapis** idzie całymi zdjęciami, a **Cofnij** cofa całe zdjęcie.
- **Granice:** tylko gdy badanie działa. Pominięte głowy i możliwe imiona od agenta pamięta tylko ta przeglądarka.
- **Obsługa:** okno **Materiały**: wiersz filtrów, ⋯ zaznaczenia, ⋯ partii; koniec propozycji ([A3.5.10](#A3.5.10)).
  Klawisze: 1–5 wybiera propozycję, Enter potwierdza, → pomija, ← wstecz, Esc kończy.
- **Obowiązuje od:** aplikacja nowsza niż 3.41.0 z badaniem nowszym niż 1.46.0

<!-- zdroj: app:6f3e067e, fc314dc2, b5071832 src/photo-who.ts (whoQueue, whoApply, WHO_KEEP_MAX 5000), src/ui/photo-who-ui.ts · app:3adc418f · dirigent:spec/199 §7 -->

<a id="A3.6"></a>
## A3.6 Źródła osoby

Menu osoby **Źródła** pokazuje wszystkie źródła osoby w jednym miejscu, bez otwierania edycji: cytowane do osoby,
do urodzenia i zgonu, do zdarzeń, do ślubów i do wspólnych zdarzeń par.

- Jeden wiersz na źródło, pod nim to, co dokumentuje: „Osoba”, „Urodzenie 1865”, „Ślub 1890”… Wiersz pokazuje też
  wiarygodność.
  Od aplikacji 3.27.0 to wiarygodność cytatów: gdy cytaty źródła zgadzają się co do wiarygodności, jest przy
  wierszu raz; gdy się różnią, po każdej danej stoi jej własna („Urodzenie 1865 Odpis / indeks · Zawód Oryginał”).
- Kolejność: według najstarszego roku tego, co źródło dokumentuje, w przeciwnym razie według **Data zapisu**; bez
  daty na końcu, potem według tytułu.
- **Cytuj źródło** otwiera wybór z **Dokumentuje** ([A3.2](#A3.2)).
- **Znajdź źródło w badaniu**: tylko przy osobie bez źródła, którą badanie zna, i tylko przy badaniu z agentem.
  Otwiera terminal badania z przeglądem osoby.
- **Granice:** przy drzewie tylko do odczytu lub zablokowanym pozycja jest w menu tylko wtedy, gdy osoba ma jakieś
  źródło. Liczba źródeł jest przy pozycji menu.
- **Obsługa:** menu osoby (kliknięcie karty) → **Źródła**.
- **Od aplikacji 3.22.0:** źródła opowieści są przy samej opowieści. Pod tekstem opowieści jest jedna zwinięta sekcja
  **Na czym opiera się tekst (N)**, gdzie N to liczba źródeł:
  - **Źródła**: każde źródło raz. Najpierw źródła, na które wskazuje sama opowieść, potem źródła, które cytują jej
    dane. Źródło z adresem internetowym to odnośnik, który otwiera się w nowym oknie;
  - **Fakty**: dane, na których opiera się tekst, w czytelnej postaci („Zgon 25.9.1857, Lhota”), bez kodów badania;
  - **Notatka autora**, gdy opowieść ją ma.
- Sekcja jest w oknie **Opowieść**, na stronie osoby, w porównaniu wersji opowieści i (tylko do odczytu) w edycji
  osoby. Kod źródła w tekście (`[S0164]`) pokazuje się jako nazwa źródła w nawiasie, gdy strom ją ma. Strona osoby
  wymienia źródło opowieści także wśród swoich źródeł, z **Opowieść** lub **Opowieść o małżeństwie** jako tym, co
  dokumentuje. Menu **Źródła** źródeł opowieści nie wymienia.
- **Granice:** w druku i w księdze rodu pod tekstem nic nie ma; źródła opowieści są w księdze ponumerowane w liście
  źródeł. Jak badanie zachowuje źródła opowieści: [R3.9](R3-verification-and-citation.md#R3.9).
- **Obowiązuje od:** aplikacja 3.3.0; **Znajdź źródło w badaniu** 3.19.0; **Na czym opiera się tekst** 3.22.0

<!-- zdroj: app:src/person-sources.ts:54 personSourceRows · src/ui/person-sources-ui.ts:114 canCiteOnPerson, :120 showPersonSourcesDialog, :187 find hidden · src/ui/context-menu.ts:191-203 readItems · src/ui/research-actions-ui.ts:1173 personFindSourceUrl · strings.ts personSources.*, research.findSource · src/story-sources.ts storyBasisSourceIds, storyFactText, storyBasisDetailsHtml · src/ui/person-page.ts:1738 storyBasisHtml · strings.ts storyBasis, basisSources, basisFacts, authorNote · CHANGELOG.cs.md 3.22.0 · 3.27.0: app:dde0151a src/person-sources.ts rowQuality, PersonSourceCite.quality, src/ui/person-sources-ui.ts source-quality-tag · app:66fc3f7f (údaj a štítek se nezalomí) -->

<a id="A3.7"></a>
## A3.7 Gdzie brakuje dowodów

**Przegląd drzewa → Jakość danych → Gdzie brakuje dowodów** wypisuje grupy osób, którym brakuje źródła lub rodziców.
Przycisk **Pokaż w drzewie** wyróżnia je w drzewie i prowadzi przez nie jedną po drugiej. Grupa bez nikogo się nie
wypisuje.

- **Osoby bez źródła**: w całym drzewie („n z N”).
- **Urodzenia bez źródła**: przodkowie wybranej osoby („n z N przodków”). Przy drzewie z badaniem zamiast tego
  **Urodzenia niesprawdzone w badaniu**: urodzenia przodków, które nie są Udokumentowane.
- **Końce linii**: osoby bez rodziców, które są przodkami wybranej osoby albo mają dzieci i nie weszły do rodziny
  przez małżeństwo.
- Gdy niczego nie brakuje: „Wszyscy mają źródło i rodziców.”
- Pod grupami jest zawsze przycisk **Udokumentowanie w drzewie**. Włącza tryb **Udokumentowanie**: każda karta dostaje
  ramkę według poziomu udokumentowania osoby ([R3.8.1](R3-verification-and-citation.md#R3.8.1)), ciągłą przy
  Udokumentowane, przerywaną przy Częściowo udokumentowane i kropkowaną przy Nieudokumentowane. Pasek u góry pokazuje
  liczby wszystkich trzech poziomów; liczba wyróżnia tylko tę grupę, z **Następna osoba ›**. Jeden znacznik na karcie
  to co innego ([S7.2](S7-reliability-and-verification.md#S7.2)).
- Przy wyróżnieniu: **Następna osoba ›**, **Cytuj** (przy grupach bez źródła) i × **Zakończ wyróżnianie**. Kolejność
  jest według pokolenia, potem według imienia. Na końcu: „Gotowe, w tym wyborze nie został już nikt.”
- **Granice:** przy urodzeniu, które ocenia badanie, zamiast **Cytuj** jest przycisk **Źródła**. Kolejny cytat danej
  nie udokumentuje; rozstrzyga badanie. **Cytuj** brakuje przy drzewie tylko do odczytu i przy zablokowanej osobie.
  Kontrolę drzewa jako całości opisuje [A5](A5-tree-check.md).
- **Obsługa:** **Przegląd drzewa → Jakość danych → Gdzie brakuje dowodów → Pokaż w drzewie** (z innego drzewa
  **Otwórz drzewo i pokaż**).
- **Obowiązuje od:** aplikacja 3.4.0; **Urodzenia niesprawdzone w badaniu** i **Źródła** zamiast **Cytuj** 3.13.1

<!-- zdroj: app:src/stats.ts:185-240 computeEvidenceGaps · src/ui/evidence-ui.ts:81 walkOrder, :325-358 pill · src/tree-overview.ts:215 birthResearchStatus · src/ui/tree-overview.ts:1946-1975 · strings.ts treeOverview.evidenceTitle/evNoSource/evBirthNoSource/evBirthUnproven/evLineEnds/evOfTotal/evOfAncestors/evAllGood/evLevels, treeHealth.citeAction/sourcesAction/next/highlightDone/highlightEnd · app:7eb903a3 src/ui/tree-overview.ts:1974 tov-ev-levels, :2293 showEvidenceLevelsFromOverview · src/ui/evidence-ui.ts showEvidenceLevels, renderEvidencePill, toggleEvidenceLevelGroup · index.html .person-card.evl-full/partial/none (solid, dashed, dotted) · strings.ts treeHealth.evidenceMode -->

<a id="A3.8"></a>
## A3.8 Obraz tylko w badaniu

Obraz tylko w badaniu to skan albo wycinek źródła, który jest zapisany w badaniu na komputerze, a którego aplikacja
jeszcze nie ma. Źródło jest w aplikacji także bez niego; obraz pokaże się po wczytaniu z badania, które działa na tym
komputerze.

- **Dlaczego obrazu nie ma w aplikacji:** przy źródle stoi powód: „Obraz jest w badaniu, ale nie trafił do aplikacji
  (ustawienia badania).”, „… (limit rozmiaru).” albo „Obraz jest przygotowywany w badaniu i przyjdzie z następną
  wersją.” Badanie dodaje obrazy do pliku dla aplikacji według swoich ustawień i limitu rozmiaru.
- **Gdzie go widać:** w **Źródła** filtr **Obraz tylko w badaniu · N** z etykietą *obraz tylko w badaniu* przy źródle
  i wierszem pod filtrem („N obrazów z M źródeł jest zapisanych tylko w badaniu na tym komputerze, w aplikacji pokaże
  się po wczytaniu.”); w menu **Badanie** wiersz **Obrazy tylko w badaniu · N**, który otwiera **Źródła** z filtrem
  i pokazuje postęp wczytywania.
- **Wczytanie:**
  - **Wczytaj obraz z badania** przy źródle wczytuje jego obrazy;
  - **Wczytaj wszystkie z badania…** najpierw pokazuje liczbę źródeł i obrazów, rozmiar („Zostaną zapisane przy
    drzewie w tej przeglądarce.”), ile obrazów badanie dopiero przygotuje, i wolne miejsce w przeglądarce. Potem postęp
    z **Wstrzymaj** i **Zatrzymaj**; okno można zamknąć, a wczytywanie trwa dalej. Niewczytane zostają w filtrze;
  - wczytane obrazy zostają przy drzewie w tej przeglądarce, oddzielnie od danych drzewa.
- **Granice:**
  - wczytać można tylko z badania, które działa na tym komputerze („Zostanie wczytany, gdy badanie będzie działać na
    tym komputerze.”). Na telefonie albo innym urządzeniu: „Obraz jest w badaniu na komputerze. Na tym urządzeniu
    pojawi się, gdy drzewo zostanie przeniesione razem z obrazami z badania.”;
  - **Usuń z aplikacji** usuwa obrazy z przeglądarki z powrotem; zostają w badaniu i można je wczytać ponownie.
    Obrazy, które przyszły w pliku badania, zostają;
  - **Wczytywanie obrazu źródła przy otwarciu** wczytuje tylko otwarte źródło i tylko wtedy, gdy badanie działa na tym
    komputerze; lista źródeł sama niczego nie wczytuje;
  - eksport oferuje **Obrazy źródeł**: **Bez obrazów źródeł**, **Tylko te w aplikacji** albo **Wszystkie z badania**
    (wczytają się przed eksportem, tylko gdy badanie działa na tym komputerze).
- **Wyniki (aplikacja nowsza niż 3.41.0):** eksport (JSON, HTML, GEDCOM), księga, strony rodu, zapisana strona osoby
  i Prezent niosą także obrazy, których aplikacja nie ma: gdy badanie działa, wczytują się podczas tworzenia;
  w eksporcie jest więc z góry wybrane **Wszystkie z badania**. Ilu obrazów w wyniku brakuje, mówi zdanie w oknie, nie
  plik („Badanie nie działa: w wyniku brakuje 3 obrazów źródeł.”). Obrazy źródeł, które pomija ochrona osób żyjących,
  nie są wczytywane. **Wyślij rodzinie** obrazów, które są tylko w badaniu, nie wysyła.
- **Zwalnianie miejsca (aplikacja nowsza niż 3.41.0):** gdy pamięć przeglądarki jest zapełniona w 80%, obrazy wczytane
  z badania same z niej ustępują, najpierw te najdłużej nieotwierane, aż zapełnienie spadnie do 70%. Można je wczytać
  ponownie; obrazy, których badanie już nie ma, obrazy z pliku badania, zdjęcia ani załączniki nie ustępują. Podczas
  tworzenia wyniku nic nie jest zwalniane.
- **Obsługa:** aplikacja: **Źródła** → filtr **Obraz tylko w badaniu** → **Wczytaj wszystkie z badania…**; przy źródle
  **Wczytaj obraz z badania**, **Więcej opcji → Usuń z aplikacji**; **Ustawienia → Obrazy źródeł** (**Wczytywanie
  obrazu źródła przy otwarciu**, **Usuń z aplikacji…**, **Wczytaj wszystkie…**); **Badanie → Obrazy tylko w badaniu ·
  N**.
- **Obowiązuje od:** aplikacja 3.14.0 z badaniem 1.18.0
- **Od aplikacji 3.25.0:** filtr i etykieta nazywają się **Obraz tylko w badaniu** (wcześniej **Obraz w badaniu**),
  wiersz pod filtrem mówi, gdzie obrazy są, a **?** otwiera tę regułę.

<!-- zdroj: app:eb3a44b6 src/output-research-images.ts missingImageKeys, src/research-images.ts freeResearchImages, imagesToFree, src/storage-space.ts (0,8 → 0,7) · strings.ts researchImages.output, export -->
<!-- zdroj: app:src/strings.ts researchImages.* (held.scope/limit/later, heldTag, filter, bulkLine, bulkLoad, bulkSummary, bulkReady, bulkSpace, bulkCanClose, bulkLeft, menuRow, removeFromApp(Note), heldBridgeOff, heldDevice, settings.section/auto/autoDesc/remove/loadAll/removeKeep, export.legend/none/app/all/allOff) · src/help/topics.ts imagesHeld · CHANGELOG.cs.md 3.14.0, 3.25.0 · commit 68b31a48 -->

<a id="A3.9"></a>
## A3.9 Gdzie stoi wpis w księdze

Gdzie wpis stoi, zapisuje się przy źródle w polach. Po archiwum, sygnaturze, folio i skanie wpis da się odnaleźć
ponownie także wtedy, gdy archiwum zmieni adresy skanów albo księga nie ma numerów stron.

- **Pola:**
  - **Archiwum**: archiwum, parafia, biblioteka;
  - **Sygnatura**: sygnatura księgi, numer inwentarzowy;
  - **Folio/strona**: folio albo strona, tak jak numeruje je księga, także ze słowem („fol. 12v”, „pag. 112”);
  - **Skan**: numer skanu w przeglądarce archiwum. **?** obok pola mówi, po co: „Numer skanu w przeglądarce archiwum.
    Po archiwum, sygnaturze, folio i skanie wpis da się odnaleźć także po zmianie adresu.”;
  - **Dalsza lokalizacja**: reszta, np. numer wpisu, kolumna, tom.
- **Starsze źródło** ma miejsce wpisu jednym tekstem w **Dalsza lokalizacja**, a nowe pola puste. Gdy **Folio/strona**
  i **Skan** są puste, a tekst wymienia folio albo skan, edytor proponuje pod polami „Z lokalizacji: fol. 31 recto ·
  skan 3 · reszta „nr 2””. **Przejmij** wypełnia trzy pola („Przejęto z lokalizacji „…”. Zapisze się po Zapisz.”),
  **Cofnij** je przywraca. Nic nie zapisuje się samo: przejęte pola zapisują się dopiero z **Zapisz**, jednym krokiem
  wstecz. Rozpoznanie to kod aplikacji, taki sam jak w badaniu ([R3.4.3](R3-verification-and-citation.md#R3.4.3)).
- **Sprzeczność:** gdy **Dalsza lokalizacja** wymienia inny skan albo folio niż pole, edytor to mówi („Lokalizacja
  podaje skan 35, pole Skan mówi 34. W GED obowiązuje pole.”) i proponuje **Zmień lokalizację na „…”** (albo **Usuń
  sprzeczną część**). Zapisać można także ze sprzecznością; do GEDCOM trafia pole.
- **Gdzie widać:**
  - podgląd źródła pod wycinkami: **Księga** (archiwum · sygnatura) i **Wpis** (folio · skan · dalsza lokalizacja),
    przy starszym źródle **Lokalizacja** w całości; pod nimi link do strony w archiwum, bez linku „Brak linku. Wpis da
    się odnaleźć po księdze i wpisie.”;
  - **Akcje → Źródła** i wybór źródła: archiwum · sygnatura · folio · skan w skrócie („skan 34”);
  - etykieta cytatu: dymek ma trzy wiersze (tytuł, księga, wpis);
  - strona osoby, księga rodu i strony rodzin podają także sygnaturę, folio i skan;
  - Tabela: kolumny w [A6.7.11](A6-views.md#A6.7.11) i [A6.7.12](A6-views.md#A6.7.12).
  Źródło bez nowych pól wygląda wszędzie jak dotąd.
- **Granice:**
  - wyczyszczone pole usuwa się ze źródła. Przy drzewie badania wyczyszczenie przenosi się także do badania
    ([S2.2.2](S2-edits-from-the-app.md#S2.2.2));
  - **Kolejny zapis z tej samej księgi** i **Inna strona** z polami opisuje [A3.2.1](#A3.2.1);
  - GEDCOM: księga jako `REPO` z `CALN`, jedna czytelna `PAGE` i własne znaczniki Strom ([A2.6](A2-loading-a-family-tree.md#A2.6),
    [A2.7](A2-loading-a-family-tree.md#A2.7));
  - pag. i fol. ani strona przednia i odwrotna (r/v) nie są rozróżniane osobno: są częścią tekstu **Folio/strona**.
- **Obsługa:** edytor źródła (**Edycja źródła**, **Dodaj źródło**): **Archiwum**, **Sygnatura**, **Folio/strona**,
  **Skan**, **Dalsza lokalizacja**, **URL**; propozycja **Z lokalizacji:** z **Przejmij** i **Cofnij**.
- **Obowiązuje od:** aplikacja 3.27.0
- **Od aplikacji 3.31.0:** przy skanie, który badanie ustaliło ze swoich zarejestrowanych skanów, GEDCOM nie wycina
  z lokalizacji innego skanu: dostaje całą lokalizację, a za nią skan z pola, gdy lokalizacja go nie podaje
  ([A2.6](A2-loading-a-family-tree.md#A2.6)).

<!-- zdroj: app:c3278633 src/types.ts Source.callNumber/folio/image (reference = další umístění), src/source-location.ts hasPlaceFields, recognizeLocation, locatorOverlap, composePage, sourcePlaceParts, sourcePlaceLine (short: imageShort), test/fixtures/source-locations.json (38 případů společných s výzkumem) · 9732853b src/ui/sources.ts:1269 (návrh sleduje psaní), :1363-1400 řádek pod poli (taken/conflict/proposal jen při prázdném foliu i snímku), :1429 Vrátit; prázdná pole odebrána · 2f4a9c2f prohlížeč (viewerBook/viewerEntry/viewerLocation/viewerNoUrl), Správa a výběr, bublina čipu, person-page.ts, book-blocks.ts, family-pages-html.ts · strings.ts sources.fieldRepository(Ph)/fieldCallNumber(Ph)/fieldFolio(Ph)/fieldImage(Ph)/fieldImageHelp/imageHelpLabel/fieldReference(Ph)/proposalFrom/proposalRest/proposalTake/proposalTaken/proposalUndo/conflictImage/conflictFolio/conflictFix/conflictFixEmpty/imageShort · spec 075 K1.1, rozhodnutí 1, 2, 5 · dirigent:prace/1111-app-citace-pole · 3.31.0: app:2e68d373 src/source-location.ts composePage (imageDerived) -->

<a id="A3.9.1"></a>
### A3.9.1 Podziel według propozycji

Starsze lokalizacje wszystkich źródeł można podzielić na pola naraz: folio/strona i skan trafiają do własnych pól,
reszta zostaje w **Dalsza lokalizacja**. Dzieli kod, bez agenta, i jednym krokiem da się to także cofnąć.

- **Oferta:** w **Akcje → Źródła** i nad Tabelą › Źródła wiersz „Lokalizacje 12 źródeł można podzielić na pola.”
  z **Podziel według propozycji…**. Okno **Podziel lokalizacje na pola** pokazuje podgląd: **Źródło**, **Lokalizacja
  dotąd**, **Folio/strona**, **Skan**, **Dalsza lokalizacja**; najpierw 6 źródeł, **Pokaż wszystkie (n)** wczytuje
  kolejne przy przewijaniu. Ile lokalizacji nie rozpoznano („… pozostaną bez zmian”), stoi pod podglądem, a pod tym
  najwyżej trzy przykłady („Np. „Księga N 7, wpis bez numeru”.”), każdy raz i najwyżej 60 znaków („…”).
- **Zasada:** „Pole, które jest już wypełnione, nie zostanie nadpisane. Część, którą pole podaje inaczej, zostaje
  w lokalizacji.” Wartość, która zostaje, ma w podglądzie „· bez zmian”. Wiersz notatki „Sygnatura: …” z wcześniejszego
  importu GEDCOM przenosi się do pustego pola **Sygnatura** (kolumna **Sygnatura** z „· z notatki”).
- **Podziel (n)** zmienia wszystkie n źródeł jednym krokiem, także te, których podgląd jeszcze nie pokazał. Komunikat
  „Podzielono n lokalizacji.” oferuje przez 8 sekund **Cofnij**; cofnąć można też Ctrl+Z (na Macu ⌘Z). Dopóki podział
  jest ostatnim krokiem, **Źródła** mówią „Lokalizacje podzielone … (n źródeł).” z **Cofnij…**, a okno otwiera się
  z wierszem **Cofnij podział z …**. Gdy nie ma już nic do podziału: „Innych lokalizacji do podziału teraz nie ma.”
- **Drzewo badania:** dzieli badanie, tylko gdy działa i umie dzielić ([R3.4.4](R3-verification-and-citation.md#R3.4.4)).
  Podgląd pochodzi z badania; **Podziel** prosi je o podział dokładnie tego, co pokazał podgląd, a postęp zostaje na
  przycisku, dopóki badanie nie zapisze. Aplikacja przejmuje potem nową wersję badania sama, gdy różnią się tylko
  lokalizacje źródeł i nic nie czeka na wysłanie. **Cofnij** cofa podział przez badanie.
- **Granice:**
  - drzewo badania bez działającego badania: w **Źródła** tylko zdanie „Podział lokalizacji działa, gdy badanie jest
    uruchomione.”, w Tabeli nic. Archiwum Strom, drzewo tylko do odczytu i drzewo zablokowane podziału nie oferują;
  - źródła zmienione w międzyczasie: „Źródła w międzyczasie się zmieniły. Podgląd pokazuje stan obecny.”; badanie zajęte
    innym zadaniem: „Badanie pracuje teraz nad innym zadaniem. Podział będzie możliwy za chwilę.” ze **Spróbuj
    ponownie**;
  - cofnięcie odmawia w całości, gdy źródło zmieniło się po podziale: mówi ile i podaje pierwsze trzy, nic się nie
    cofa. W aplikacji bez badania po późniejszej zmianie drzewa „Cofnięcie nie jest już możliwe: drzewo zmieniło się od
    podziału.”;
  - nierozpoznana lokalizacja zostaje, jaka jest. Źródło, które ma już folio lub skan w polu, nie liczy się do
    nierozpoznanych: reszta jego lokalizacji („nr 5”) nie jest niczym do podziału. W drzewie badania przykłady
    nierozpoznanych pochodzą z badania; gdy ich nie przyśle, podgląd pokazuje tylko liczbę.
- **Obsługa:** **Akcje → Źródła → Podziel według propozycji…**; Tabela › Źródła, wiersz nad tabelą; **Podziel (n)**,
  **Cofnij**, **Cofnij…**. Badanie w terminalu: `strom source split` ([R3.4.4](R3-verification-and-citation.md#R3.4.4)).
- **Obowiązuje od:** aplikacja 3.27.0; drzewo badania z badaniem 1.31.0

<!-- zdroj: app:8dd21adf src/source-split.ts SplitSourceKind (local/bridge/needsResearch/archive/none), localSplitPlan (řádek poznámky „Signatura:“ v každém jazyce importu), splitOffer (needsResearch jen v Prameny) · src/ui/source-split-ui.ts:37 TOAST_MS 8000, sourceSplitKind (read-only/zamčený → none, archiv → archive, most + feature sources.split → bridge) · 5a59f01d src/source-split-bridge.ts (GET/POST sources/split, undo), příklady nerozpoznaných přes most (unrecognizedExamples, výzkum ff760309) a lokální plán jako výzkum (zbytek u pole folia/snímku = nic, NFC, bez duplicit, nejvýš 3, ořez 60 znaků po grafémech): app:34cb5996 src/source-split.ts localSplitPlan, SPLIT_UNRECOGNIZED_EXAMPLES, src/source-split-bridge.ts examplesOf, src/ui/source-split-ui.ts:614, strings.ts sources.split.unrecEx · src/ui/misc.ts:1352 Ctrl/⌘+Z · strings.ts sources.split.* (offer, open, needsResearch, doneLine, undoOpen, title, lead, rule, sigNote, col*, kept, fromNote, all, shown, unrec, go, progress, toast, undo, undoRow, nothingLeft, errPlan, errBusy, retry, errUndoLater, errUndo) · spec 075 K4.2 · research:c4fe4fac -->
