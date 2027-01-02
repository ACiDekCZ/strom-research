<a id="S5"></a>
# S5 Badanie z innego urządzenia

Jak telefon, tablet lub inny komputer w sieci domowej łączy się z badaniem na komputerze, co można na nim zobaczyć
i zrobić i kiedy połączenie nie działa. Opisuje aplikację Strom 3.21.2 i badanie 1.25.2; zmiany z nowszej wersji mają
przy sobie jej numer.
Od badania 1.38.0 i aplikacji 3.33.0 urządzenie otwiera badanie w aplikacji Strom, którą wysyła mu komputer
z badaniem ([S5.8](#S5.8)–[S5.17](#S5.17)). Reguły S5.1–S5.7 opisują połączenie i stronę telefonu **Badania Strom**;
zostaje ona dla telefonów sparowanych wcześniej i dla komputera z wyłączonymi urządzeniami ([S5.9](#S5.9)).
Od badania 1.40.0 telefon sparowany przez stronę na komputerze z włączonymi urządzeniami tylko wysyła zdjęcia, które
jeszcze trzyma, i mówi, że łączy się teraz przez aplikację Strom ([S5.3](#S5.3)).

<a id="S5.1"></a>
## S5.1 Połączenie z telefonem należy do komputera i włącza je tylko człowiek

Połączenie z telefonem jest jedno dla całego komputera, nie dla jednego drzewa. Włączyć je może tylko człowiek,
potwierdzeniem w oknie na komputerze. Wyłączyć je można w każdej chwili; sparowane telefony po wyłączeniu zostają
sparowane, a po włączeniu znów się łączą.

- **Granice:** stronę dla telefonu wysyła badanie, nie aplikacja. Bez działającego badania
  ([S1](S1-connecting-app-and-research.md)) telefon nic nie widzi. Okno „Włączyć połączenie z telefonem?” pokazuje się
  na komputerze samo; bez odpowiedzi w ciągu 5 minut lub po **Anuluj** połączenie zostaje wyłączone. Agent połączenia
  nie włączy, może je tylko wyłączyć. Gdzie badanie nie może pokazać okna (komputer bez środowiska graficznego),
  włącza się je w terminalu.
- **Obsługa:** aplikacja: **Badanie → Więcej → Połącz telefon…** → **Włącz połączenie** → na komputerze okno
  „Włączyć połączenie z telefonem?” → **Włącz**; **Wyłącz połączenie** w tym samym oknie · terminal:
  `strom phone on` (Enter oznacza nie), `strom phone off`, `strom phone` (stan); menu **Ustawienia → Połączenie
  z telefonem**.
  Gdy połączenie jest włączone, przycisk **Badanie** ma kropkę, a pozycja w menu nazywa się **Telefon** z etykietą
  **włączone · 2** (liczba sparowanych telefonów).
- **Obowiązuje od:** badanie 1.18.0, aplikacja 3.14.0
- **Od badania 1.38.0 (aplikacja 3.33.0):** połączenie służy także urządzeniom z aplikacją Strom ([S5.9](#S5.9)); okno
  pyta „Włączyć połączenie z urządzeniami?”, a pozycja w aplikacji to **Badanie → Więcej → Połącz urządzenie…**.

<!-- zdroj: research:src/core/phone.ts askPhoneOn, phoneOff, phoneState · src/core/dialog.ts WAIT_SECONDS · src/commands/phone.ts · src/cli/menu-settings.ts:79 · app:src/ui/phone-ui.ts:150 phoneAvailable, :731, :918 phoneMenuItem · src/ui/research-actions-ui.ts:365, :460 · strings.ts phone.menuConnect, phone.menuOn, phone.statusKeep -->

<a id="S5.2"></a>
## S5.2 Telefon paruje się kodem QR z komputera

Telefon łączy się przez zeskanowanie kodu QR, który pokazuje okno **Połącz telefon** (albo terminal). Kod jest ważny
10 minut i dla jednego telefonu. Sparowany telefon badanie potem pamięta, a strona otwiera się bez nowego kodu.

- **Granice:** telefon musi być w tej samej sieci lokalnej co komputer ([S5.5](#S5.5)). Kod w adresie strony nie jest
  wysyłany do komputera i po sparowaniu przestaje być ważny; w oknie jest wtedy **Nowy kod**. Sparowanie jest ważne
  400 dni. Nazwa telefonu na liście wynika z przeglądarki, np. „iPhone (Safari)”. Po sparowaniu na telefonie otwiera
  się drzewo, do którego kod był pokazany ostatnio. Strona mówi językiem, który miała aplikacja przy pokazaniu kodu.
  Komputer z kilkoma sieciami (Wi-Fi i kabel) proponuje kod dla każdej z nich (**Inna sieć: …**).
- **Obsługa:** aplikacja: w oknie **Połącz telefon** kod QR z tekstem **Kod jest ważny jeszcze przez … i dla jednego
  telefonu.**; po zeskanowaniu **Sparowano: iPhone (Safari)** i **Połącz kolejny telefon** · telefon: aparat (iPhone)
  albo aparat lub Google Lens (Android) · terminal: `strom phone qr` (tylko w terminalu człowieka, nie agentowi).
  Na stronie **Ikona na ekranie początkowym** dodaje ikonę, która otwiera stronę bez parowania; dodać ją można do 10
  minut od sparowania.
- **Obowiązuje od:** badanie 1.18.0, aplikacja 3.14.0
- **Od badania 1.38.0 (aplikacja 3.33.0):** nowy kod jest zawsze kodem dla aplikacji Strom ([S5.10](#S5.10)); telefon
  sparowany wcześniej paruje się nim z aplikacją. Dopóki nie zostanie sparowany ponownie, otwiera dalej stronę
  **Badania Strom**.

<!-- zdroj: research:src/core/phone.ts PAIR_MS, PHONE_KEY_DAYS, HOME_MS, pairCode, pairPhone, pageLang, phoneName · src/commands/phone.ts qr · app:src/ui/phone-ui.ts · strings.ts phone.qrValid, phone.qrOther, phone.paired, phone.qrExpiredHint -->

<a id="S5.3"></a>
## S5.3 Strona telefonu pokazuje badanie tylko do odczytu

Strona **Badania Strom** pokazuje stan badania jednego drzewa, ale nic w nim nie rozstrzyga ani nie uruchamia.
Kolejność części: **Teraz** (czy i od kiedy trwa praca), **Ustalenia**, **Ostatnie 24 h** (osoby, źródła, zapisy),
**Przebieg** (ostatnie zmiany) i na końcu **Co czeka**.

- **Granice:** odpowiadać na pozycje w **Co czeka** można tylko na komputerze („Decyzje podejmuje się na komputerze
  w Przeglądzie badania.”, [R6](R6-awaiting-action.md), [S4](S4-research-from-the-app.md)). Strona nie pokazuje
  ścieżek do plików, numerów rekordów, wydatków ani modelu agenta. **Ustalenia** to tylko to, co o rodzinie zapisał
  agent (nowa osoba, rodzina, imię i nazwisko, dziecko, znaleziona, poprawiona lub nowo udokumentowana dana, nowe
  źródło, rozwiązana sprzeczność, rozstrzygnięte pytanie), nie zmiany człowieka ([S2](S2-edits-from-the-app.md));
  standardowo za ostatnie 24 h, starsze do 31 dni wstecz. **Przebieg** pokazuje najwyżej 20 zmian, **Co czeka** 20
  pozycji z propozycją kolejnych; reszta jest w **Przeglądzie badania** na komputerze.
  Przy Archiwum Strom (drzewo bez agenta) strona nie pokazuje pracy agenta.
- **Obsługa:** telefon: przełącznik **Drzewa badań na tym komputerze** (wszystkie drzewa z badaniem na tym
  komputerze, archiwum z oznaczeniem **archiwum**); strona odświeża się sama co 10 s, dopóki jest widoczna.
- **Obowiązuje od:** badanie 1.18.0; Archiwum Strom 1.20.0; strona po polsku 1.25.0
- **Od badania 1.38.0:** stronę dostają telefony sparowane wcześniej, a przy `devices.mode off` wszystkie telefony
  ([S5.9](#S5.9)); telefon sparowany z aplikacją Strom ma zamiast niej ekran **Badanie** ([S5.11](#S5.11)).
- **Od badania 1.40.0:** na komputerze z włączonymi urządzeniami strona telefonu sparowanego wcześniej pokazuje tylko
  kartę **Ten telefon łączy się teraz przez aplikację Strom**. Zdjęcia, które telefon jeszcze trzyma, wysyła („Z tego
  telefonu wysyłane są jeszcze 2 zdjęcia. Nowe zdjęcia trafiają po ponownym sparowaniu przez aplikację Strom.”),
  nowych już nie przyjmuje (przyciski zdjęć znikają). Gdy nic nie czeka: „Nic tu już nie czeka. Ponowne parowanie:
  na komputerze w aplikacji Strom Badanie → Więcej → Połącz urządzenie, a następnie zeskanować kod QR tym
  telefonem.” Z wyłączonymi urządzeniami (`devices.mode off`) strona jest jak wcześniej.

<!-- zdroj: research:fd3172b6 src/core/phone.ts phonePage (moved.* jen se zapnutými zařízeními, {item} = Připojit zařízení) · assets/phone/phone.js MOVED (movedCard, unsent, tlačítka fotek skrytá) · assets/lang/cs.json ui.phone.page.moved.title, moved.sending, moved.done · dirigent:spec/094 K3.10, U20, spec/157 -->
<!-- zdroj: research:src/core/phone-send.ts state, log LOG_PHONE, waiting WAITING_SHOWN · src/core/phone-finds.ts FINDS_BACK_DAYS · src/core/phone-watch.ts · assets/phone/phone.js (v1.25.2) · assets/lang/cs.json ui.phone.page.* -->

<a id="S5.3.1"></a>
### S5.3.1 Linie z telefonu

W badaniu 1.26.0 strona ma kartę **Linie · w kolejności pracy**. Z niej można linię przesunąć wyżej lub niżej
i wstrzymać lub wznowić, tak samo jak na komputerze ([R2](R2-lines-and-queue.md)).

- **Granice:** linia rozwija się po stuknięciu. Przy Archiwum Strom badanie odrzuca zmianę linii. Odpowiadać na **Co
  czeka** nadal można tylko na komputerze.
- **Obsługa:** telefon: **Przesunąć wyżej**, **Przesunąć niżej**, **Wstrzymać**, **Wznowić**.
- **Obowiązuje od:** badanie 1.26.0

<!-- zdroj: research:HEAD src/core/phone-send.ts POST /phone/line/<key> · assets/lang/cs.json ui.phone.page.lines.* · CHANGELOG 1.26.0 -->

<a id="S5.4"></a>
## S5.4 Zdjęcia z telefonu idą do badania partiami

Zdjęcia dokumentów z telefonu (zrobione na stronie lub wybrane z galerii) wysyła się do badania wybranego drzewa
jako jedną partię. Do partii można dopisać notatkę i osobę. **Przekaż do badania** zamyka partię, a badanie robi
z niej zadania do posortowania, tak samo jak przy **Dodaj materiały…** ([S4](S4-research-from-the-app.md)).

- **Od badania 1.36.0:** zadania do posortowania powstają tylko z włączonym ustawieniem badania **Pliki wysłane do
  badania agent przejrzy sam** ([R11.6](R11-material-from-the-user.md#R11.6)); w przeciwnym razie zdjęcia czekają
  w Materiałach nieuporządkowane, a uporządkować je można w aplikacji na komputerze (**Uporządkuj agentem…**,
  [A3.5.8](A3-evidence-in-the-app.md#A3.5.8)).

- **Od badania nowszego niż 1.46.0 (aplikacja nowsza niż 3.41.0)** ustawienie nazywa się **Przetwarzanie materiałów
  agentem**, a opcja **Samo po przesłaniu** ([S4.4.11](S4-research-from-the-app.md#S4.4.11)); zdjęcia, które
  poczekały, przetwarza **Przetwórz agentem…**.

- **Granice:** zdjęcia zapisują się bez zmian, w pełnej rozdzielczości i poza historią drzewa. Pliku, który badanie
  już ma, nie wysyła się ponownie („już jest w badaniu, nie jest wysyłane”). Jedno zdjęcie może mieć najwyżej
  500 MB. Gdzie komputer nie potrafi przekształcić formatu HEIC, strona przyjmuje tylko JPEG. Partia, której nikt nie
  przekaże, przekazuje się sama godzinę po ostatnim zdjęciu.
  Zdjęcia zrobione na stronie nie zapisują się w galerii telefonu. Niewysłane zdjęcia czekają w telefonie i wysyłają
  się same po przywróceniu połączenia; po tygodniu bez otwarcia strony przeglądarka może je usunąć.
  Przy Archiwum Strom zdjęcia zapisują się w archiwum na komputerze.
- **Obsługa:** telefon: **Zrób zdjęcie**, **Z galerii** → **Zdjęcia do wysłania** → notatka i osoba (od 2 liter,
  najwyżej 8 propozycji) → **Gotowe** → **Przekaż do badania** (przy archiwum **Zapisz w Archiwum Strom**);
  **Anuluj przekazanie**, **Następna partia**;
  przy niewysłanych zdjęciach **Zachowaj w telefonie**, **Odrzuć**.
- **Obowiązuje od:** badanie 1.18.0; **Zapisz w Archiwum Strom** 1.20.0

<!-- zdroj: research:src/core/phone-send.ts media, batch/<id>/done, originalMax · src/core/batches.ts PHONE_BATCH_IDLE_MS, batch.why.phone · assets/phone/phone.js · assets/lang/cs.json ui.phone.page.commit*, keep.*, st.already, offline.queue -->

<a id="S5.5"></a>
## S5.5 Kiedy telefon się nie połączy

Telefon dociera do komputera tylko w tej samej sieci lokalnej, przez prywatny adres komputera w Wi-Fi lub kablu,
i tylko gdy badanie na komputerze działa. Inne urządzenia ani sam komputer strony nie dostaną.

- **Granice:**
  - inna sieć: Wi-Fi dla gości, dane komórkowe, VPN lub sieć wirtualna nie wystarczą; komputer bez sieci lokalnej
    zgłasza „Komputer nie jest teraz w żadnej sieci lokalnej.”, a połączenie uruchamia się samo po podłączeniu do
    Wi-Fi;
  - zapora: Windows w oknie dla `node.exe` wymaga zaznaczenia **Sieci prywatne** i **Zezwalaj na dostęp**, sieć musi
    mieć typ Prywatna, nie Publiczna; Mac może wymagać **Pozwól**; w Linuksie zapora musi zezwalać na port
    połączenia;
  - port: badanie próbuje portów 47800–47819; gdy są zajęte, zgłasza „Port … jest używany przez inny program.”;
  - zmiana adresu komputera: wcześniej sparowane telefony i zakładki przestają być ważne, telefon trzeba sparować
    ponownie (żółty pasek **Adres komputera zmienił się na …** z przyciskiem **Nowy QR**); pomaga zarezerwowanie
    adresu w routerze;
  - badanie nie działa: okno pokazuje „Telefon łączy się przez działające badanie.”, a połączenie przywraca się samo
    z badaniem;
  - badanie starsze niż 1.18.0: „Ta wersja badania nie łączy telefonu.”;
  - komputer śpi lub jest wyłączony: po dwóch nieudanych odświeżeniach strona pokazuje „Komputer teraz nie
    odpowiada” z ostatnimi danymi i ich czasem; połączenie próbuje się przywrócić samo.
- **Obsługa:** aplikacja: gdy telefon nie odezwie się w ciągu minuty od pokazania kodu, okno proponuje listę
  **Telefon jeszcze się nie odezwał. Do sprawdzenia:** z linkiem **Jak to zrobić**; przy błędzie pozycja
  **Telefon** z etykietą **błąd połączenia** pokazuje się bezpośrednio w menu **Badanie**. Okno proponuje telefon
  tylko na komputerze z myszą, nie w Safari i tylko przy drzewie z badaniem. Śledzenie badania
  ([S4](S4-research-from-the-app.md)) otwarte linkiem na telefonie pokazuje „Badanie działa na komputerze”.
- **Obowiązuje od:** badanie 1.18.0, aplikacja 3.14.0; przywracanie z badaniem po restarcie badanie 1.19.0

<!-- zdroj: research:src/core/phone.ts lanAddresses, remoteAllowed, PHONE_PORT, PORT_TRIES, revivePhone · assets/phone/phone.js S.fails · app:src/phone.ts:235 PHONE_SILENT_MS, :286 phoneAddressChanged · src/ui/phone-ui.ts:150 · src/ui/research-ui.ts:1514 · strings.ts phone.err*, phone.check*, phone.down*, phone.older, phone.addr* -->

<a id="S5.6"></a>
## S5.6 Odłączony telefon już nic nie zobaczy

Odłączenie odbiera dostęp jednemu telefonowi. Wyłączenie połączenia zatrzymuje stronę dla wszystkich telefonów, ale
sparowanie zostawia.

- **Granice:** **Odłącz** można cofnąć tylko przez 15 s (**Cofnij**); potem telefon trzeba sparować ponownie.
  Odłączony telefon zobaczy na stronie „Telefon nie jest sparowany z tym komputerem”; niewysłane zdjęcia zostają
  w nim i wyślą się po nowym sparowaniu. Po zmianie adresu komputera okno przy nowym sparowaniu proponuje **Odłącz
  stary** wpis tego samego telefonu.
- **Obsługa:** aplikacja: **Połącz telefon** → **Sparowane telefony · 2** → **Odłącz** / **Cofnij** · terminal:
  `strom phone list`, `strom phone remove …`; menu **Ustawienia → Połączenie z telefonem**.
- **Obowiązuje od:** badanie 1.18.0, aplikacja 3.14.0

<!-- zdroj: research:src/core/phone.ts phoneEntries stale, maybeReplaces · src/core/live.ts (v1.25.2):3755-3857 phone/remove, phone/restore PHONE_RESTORE_MS · src/commands/phone.ts · app:src/ui/phone-ui.ts UNDO_MS · strings.ts phone.rowUnpair, phone.rowUndo, phone.replacesBtn -->

<a id="S5.7"></a>
## S5.7 Aplikacja Strom w telefonie nie steruje badaniem

Aplikacja Strom otwarta w telefonie lub tablecie nie łączy się z badaniem na komputerze. Wysyłanie zmian do badania
i jego pozostałe działania są możliwe tylko na komputerze, na którym działa badanie; do telefonu należy strona
**Badania Strom** ([S5.3](#S5.3)).

- **Granice:** przy drzewie, które ma już swoje badanie, **Badanie przodków** w telefonie pokazuje tylko wyjaśnienie:
  zmiany zrobione w telefonie zostają w tej przeglądarce, a do badania trafiają przez otwarcie drzewa na komputerze
  badania (po eksporcie do pliku). Link do śledzenia badania otwarty w telefonie pokazuje „Badanie działa na
  komputerze” ([S4](S4-research-from-the-app.md)).
  **Połącz telefon…** w telefonie nie jest proponowane.
- **Obsługa:** aplikacja w telefonie: **Więcej → Drzewo → Badanie przodków**.
- **Obowiązuje od:** aplikacja 3.9.0; link do śledzenia w telefonie 3.12.0
- **Od aplikacji 3.22.0:** linie ([R2](R2-lines-and-queue.md)) aplikacja w telefonie pokazuje tylko do odczytu ze
  zdaniem „Linie można zmieniać w Stromie na komputerze, na którym działa badanie.”; stuknięcie pokazuje linię
  w drzewie.
- **Od aplikacji 3.33.0 (badanie 1.38.0):** dotyczy to aplikacji otwartej ze strony internetowej. Aplikacja Strom,
  którą telefonowi lub tabletowi wysyła komputer z badaniem, otwiera badanie tego komputera ([S5.8](#S5.8)).

<!-- zdroj: app:src/ui/tree-actions.ts:257 treeResearchRow · src/ui/research-promo-ui.ts:272 showResearchInfoDialog · src/ui/research-ui.ts:1514 onPhone · src/ui/phone-ui.ts:150 phoneAvailable · strings.ts:9864 research.phoneHasResearch, :9423 connect.reasonPhoneLive · HEAD src/ui/research-directions-ui.ts dirPhoneOnly (fa73007) -->

<a id="S5.8"></a>
## S5.8 Telefon, tablet lub inny komputer otwiera badanie w aplikacji Strom

Urządzenie w tej samej sieci domowej co komputer z badaniem (telefon, tablet lub inny komputer) otwiera badanie tego
komputera w aplikacji Strom, którą wysyła mu komputer. Z drzewem i badaniem pracuje się na nim jak na komputerze,
poza zgodami, ustawieniami badania i kilkoma innymi działaniami ([S5.12](#S5.12)). Samo badanie działa dalej tylko na
komputerze.

- **Granice:**
  - urządzenie niczego nie instaluje: adres z kodu QR ([S5.10](#S5.10)) otwiera aplikację Strom, którą wysyła badanie
    ([S5.16](#S5.16)); bez działającego badania i bez włączonego połączenia ([S5.9](#S5.9)) urządzenie nic nie widzi;
  - rodzaj urządzenia na liście wynika z przeglądarki: iPad i tablet z Androidem to **tablet**, iPhone i telefon
    z Androidem **telefon**, pozostałe (także komputer z Windows z ekranem dotykowym) **komputer**;
  - wygląd aplikacji zależy od szerokości okna, nie od dotyku: okno szerokie najwyżej na 640 px (lub niskie okno
    w poziomie, najwyżej 1024 × 500 px) ma wygląd telefonu z ekranem **Badanie** ([S5.11](#S5.11)); szersze okno
    otwiera od razu drzewo;
  - kilka drzew z badaniem na komputerze daje wybór **Drzewa badania**; wybrane drzewo urządzenie zapamiętuje;
  - nowego drzewa, importu, usuwania drzewa, połączonego pliku i kopii przeglądarki na urządzeniu nie ma, bo drzewo
    należy do badania na komputerze; eksport do pliku działa.
- **Obsługa:** urządzenie: przełącznik drzew u góry (drugi wiersz ze stanem połączenia, np. **łączy się z komputerem
  …**); **Połączenie…** (na telefonie arkusz, gdzie indziej okno): komputer, **połączono · szyfrowane · sieć domowa**,
  od kiedy i ostatnia synchronizacja, **To urządzenie** ze **Zmień nazwę**, **Ikona na ekranie głównym**, **Odłącz to
  urządzenie**.
- **Obowiązuje od:** badanie 1.38.0, aplikacja 3.33.0

<!-- zdroj: research:1.38.0 src/core/devices.ts kindOf · src/core/device-gateway.ts GET / a /pair · app:3.33.0 src/device/device-mode.ts · src/device/device-store.ts deviceKindOf, proposeDevice · src/breakpoints.ts MOBILE_MAX, MQ_PHONE_BAR · src/ui/device-mode-ui.ts phoneViewport, deviceSwitcherLine · src/ui/device-conn-ui.ts · src/ui/device-start-ui.ts · strings.ts device.treesTitle, device.treesNote, device.notHere, device.connState, device.connSince · CHANGELOG 3.33.0, 1.38.0 · dirigent:spec/094 K3.12 -->

<a id="S5.9"></a>
## S5.9 Urządzenia włącza tylko człowiek, wyłączyć je może każdy

Urządzenia działają tylko wtedy, gdy włączone jest połączenie ([S5.1](#S5.1)) i ustawienie badania `devices.mode`.
Połączenie włącza człowiek w oknie na komputerze lub w swoim terminalu; `devices.mode` jest włączone samo. Oba można
w każdej chwili wyłączyć, a sparowane urządzenia zostają sparowane.

- **Granice:**
  - okno na komputerze „Włączyć połączenie z urządzeniami?” mówi, co urządzenia mogą: „… zobaczy je i będzie je
    edytować jak tutaj oraz wysyłać do niego zdjęcia; zgody zostają na tym komputerze. Wszystko między nimi jest
    szyfrowane, inne urządzenia w sieci nic nie zobaczą.”; bez odpowiedzi w ciągu 5 minut lub po **Anuluj**
    połączenie zostaje wyłączone, a przez następną minutę okno się nie pokazuje;
  - przy wyłączonym połączeniu sparowane urządzenia nic nie widzą i zgłaszają niedostępny komputer
    ([S5.15](#S5.15)); po włączeniu znów się łączą;
  - `devices.mode off` zostawia tylko stronę telefonu ([S5.3](#S5.3)): komputer nie pobiera aplikacji dla urządzeń,
    nie proponuje nowego kodu dla urządzenia ani okna urządzeń, a sparowane urządzenia nic nie widzą, ale zostają
    sparowane; wyłączyć może każdy, także agent;
  - ponowne włączenie `devices.mode` (`on` i `unset`) jest możliwe tylko w terminalu człowieka; agent, skrypt,
    `--yes` ani `--json` go nie włączą, a badanie odrzuca je jako sprawę zgody (kod 4); ustawienie nie ma zmiennej
    środowiskowej ani wartości dla drzewa, a nieczytelna konfiguracja oznacza wyłączone.
- **Obsługa:** aplikacja: **Badanie → Więcej → Połącz urządzenie…** → **Włącz połączenie** → na komputerze okno →
  **Włącz**; **Wyłącz połączenie** w tym samym oknie („Po wyłączeniu urządzenia pozostają sparowane i po włączeniu
  połączą się ponownie.”) · terminal: `strom phone on` (Enter oznacza nie), `strom phone off`, `strom phone` (stan,
  np. „połączenie z urządzeniami: włączone, w sieci lokalnej pod …” i „sparowane urządzenia: 2 (strom phone list)”);
  `strom config set devices.mode off`, z powrotem `strom config set devices.mode on`; menu **Ustawienia →
  Urządzenia** (stan **włączone, sparowane urządzenia: 2**; **Wyłącz połączenie z urządzeniami**, **Połącz
  urządzenie – telefon, tablet albo inny komputer (kod QR)**).
- **Obowiązuje od:** badanie 1.38.0, aplikacja 3.33.0

<!-- zdroj: research:1.38.0 src/core/devices.ts devicesOn · src/core/config.ts devices.mode · src/commands/setup.ts devicesDecision (NeedsConsentError, EXIT.needsConsent 4) · src/core/phone.ts askPhoneOn, phoneWindowText, DECLINED_MS · src/core/dialog.ts WAIT_SECONDS · src/commands/phone.ts sayState · src/cli/menu-settings.ts phoneStep · src/core/live.ts withDevices · assets/lang/cs.json ui.phone.window.devices*, ui.phone.*.devices, ui.settings.phone.devices* · app:3.33.0 src/ui/phone-ui.ts POST phone/on, phone/off · strings.ts phone.enable, phone.disable, phoneDevices.statusKeep, phoneDevices.offBody · CHANGELOG 1.38.0 -->

<a id="S5.10"></a>
## S5.10 Połącz urządzenie: kod QR, nazwa, lista i rozparowanie

Urządzenie łączy się przez zeskanowanie kodu QR z okna **Połącz urządzenie** albo z terminala. Kod jest ważny
10 minut i dla jednego urządzenia. Każde urządzenie ma na liście własny wiersz i własny klucz; zmienić nazwę
i rozparować można każde osobno.

- **Granice:**
  - w danej chwili ważny jest tylko jeden kod: okno i terminal pokazują ten sam, a nowy zastępuje nieużyty; użyty lub
    wygasły kod urządzenie odrzuca („Ten kod jest już nieważny.”, „Kod jest ważny 10 minut, raz i tylko w tej samej sieci domowej.” i droga „Na
    komputerze z badaniem: Badanie → Więcej → Połącz urządzenie… (przy włączonym połączeniu Urządzenia) → nowy
    kod.”), a w oknie jest **Nowy kod**;
  - nowy kod jest zawsze kodem dla aplikacji Strom; telefon sparowany wcześniej ze stroną telefonu paruje się nim
    z aplikacją;
  - sekret kodu zostaje od razu usunięty z adresu na urządzeniu i nie jest wysyłany do komputera; sparowanie nie ma
    okresu ważności (strona telefonu 400 dni, [S5.2](#S5.2));
  - komputer z kilkoma sieciami pokazuje kod dla jednej z nich i proponuje **Inna sieć: …**;
  - gdy urządzenie nie odezwie się w ciągu minuty, okno proponuje **Urządzenie jeszcze się nie odezwało.
    Sprawdzić:** („ta sama sieć domowa, nie sieć dla gości ani dane komórkowe”);
  - nazwę proponuje urządzenie według przeglądarki i systemu (np. „iPhone · Safari”, „Komputer · Edge”), najwyżej
    60 znaków;
  - **połączone teraz** oznacza, że urządzenie odezwało się w ciągu ostatniej półtorej minuty;
  - **Rozparuj** od razu odbiera urządzeniu klucz; cofnąć to można przez 15 s (**Cofnij**), potem urządzenie trzeba
    sparować ponownie; zdjęcia i zmiany czekające na urządzeniu zostają ([S5.15](#S5.15));
  - **Ikona na ekranie głównym** dostaje od urządzenia własny kod (ważny 24 h) i jest na liście osobnym wierszem przy
    swoim urządzeniu;
  - ikona na ekranie głównym, która nie jest jeszcze sparowana, pokazuje „Ikona na ekranie głównym nie jest jeszcze
    sparowana.” i „Zeskanować kod QR na komputerze z badaniem: Badanie → Więcej → Połącz urządzenie… (przy włączonym
    połączeniu Urządzenia).”;
  - pozycję proponuje tylko aplikacja na komputerze z badaniem, z myszą i nie w Safari (jak przy telefonie,
    [S5.5](#S5.5)); w terminalu `strom phone remove` usuwa tylko telefon sparowany ze stroną telefonu.
- **Obsługa:** aplikacja na komputerze: **Badanie → Więcej → Połącz urządzenie…** (przy włączonym połączeniu pozycja
  nazywa się **Urządzenia** z etykietą **włączone · 2 połączone**, przy wyłączonym i sparowanych urządzeniach
  **wyłączone**, przy błędzie **problem z połączeniem** bezpośrednio w menu **Badanie**) → kod QR z „Kod ważny jeszcze
  …, dla jednego urządzenia.” i **Kopiuj adres** → **Sparowano: …**, **Połącz kolejne urządzenie**; lista
  **Sparowane urządzenia · 2** z rodzajem, **połączone teraz** lub **ostatnio …**, **Zmień nazwę** (Enter zapisuje,
  Esc cofa), **Rozparuj** / **Cofnij**; nowe urządzenie ogłasza „Połączono nowe urządzenie: …” z linkiem
  **Urządzenia…** · urządzenie: iPhone i iPad aplikacja Aparat, Android Aparat lub Google Lens, komputer przepisuje
  adres do przeglądarki; **Połączenie… → Zmień nazwę**, **Odłącz to urządzenie** · terminal: `strom phone qr` (tylko
  w terminalu człowieka; `--address` dla innej sieci), `strom phone list` (telefony i urządzenia z rodzajem).
- **Obowiązuje od:** badanie 1.38.0, aplikacja 3.33.0

<!-- zdroj 1129: app:00f4286a strings.ts phoneDevices.intro (agent ze zařízení v terminálu na počítači, souhlasy tady; spec 094 K3.15), device.codeBad, codeBadNote, codeBadHow, homeUnpaired, homeUnpairedHow, moved (Výzkum → Další → Připojit zařízení… / Zařízení) · src/ui/device-offline-ui.ts deviceDownKindOf otherAddress → moved · CHANGELOG.cs.md 3.33.0 -->

<!-- zdroj: research:1.38.0 src/core/devices.ts PAIR_MS, devicePairCode, devicePairShown, USED_MS, NAME_MAX, DEVICE_CONNECTED_MS, HOME_MS · src/core/live.ts POST phone/pair, PUT/DELETE phone/devices/<id>, PHONE_RESTORE_MS · src/commands/phone.ts qr, list, remove · assets/lang/cs.json ui.phone.qr.devices · app:3.33.0 src/ui/research-actions-ui.ts (phone v r.more, přesun při chybě) · src/ui/phone-ui.ts phoneMenuItem, phoneAvailable, loadDeviceQr, PHONE_SILENT_MS, UNDO_MS · src/device/device-mode.ts codePairs · src/device/device-store.ts proposeDevice · strings.ts phoneDevices.*, device.codeBad, device.newToast · CHANGELOG 3.33.0, 1.38.0 -->

<a id="S5.11"></a>
## S5.11 Na telefonie najpierw jest ekran Badanie

Telefon (wąskie okno, [S5.8](#S5.8)) otwiera najpierw ekran **Badanie**: kto i od kiedy pracuje, co czeka na
człowieka, znaleziska i linie. Drzewo pobiera się do telefonu dopiero po jego otwarciu.

- **Granice:**
  - części w tej kolejności: **Teraz** (przebiegi, „pracuje od …”, za 24 h osoby · źródła · zapisy), **Czeka · 3**,
    **Znaleziska** (za ostatnie 24 h, **Pokaż starsze znaleziska** najwyżej 31 dni wstecz), **Linie · w kolejności
    pracy**; w poziomie Teraz i Czeka są po lewej, Znaleziska i Linie po prawej;
  - **Czeka** pokazuje najwyżej 5 pozycji, reszta jest w **Przeglądzie badania** na komputerze; pozycja z odpowiedzią
    zostaje widoczna 10 minut; na zadanie, gałąź i hipotezę można odpowiedzieć także z telefonu, wartość sprzeczności
    wybiera się na komputerze („Rozstrzyga się na komputerze …”);
  - linię można przesunąć, zakończyć i ponownie uruchomić; nową można założyć od aplikacji 3.44.0 ([S5.12](#S5.12));
  - ekran odświeża się sam według zmian w badaniu i nie pokazuje modelu agenta, ścieżek do plików ani wydatków;
  - drzewo (Rodzina, Tabela, **Pokaż w drzewie**) pobiera się po otwarciu („… · pobierze się po otwarciu”);
    **Wstecz** wraca na ekran Badanie;
  - osobę do zdjęć wyszukuje się w badaniu na komputerze (najwyżej 8 osób), a drzewo nie jest w tym celu pobierane.
- **Obsługa:** telefon: dolny pasek **Badanie | Rodzina | (+) | Tabela | Więcej** (**Potomkowie** pod **Więcej**);
  **Dziennik i kolejka** (do aplikacji 3.33.0 **Przebieg i kolejka**); linia **Przesuń wyżej**, **Przesuń niżej**, **Na początek**, **Zakończ linię**,
  **Wznów**; (+) **Zrób zdjęcie**, **Z galerii**, **Plik** → **Osoba do zdjęć**.
- **Obowiązuje od:** badanie 1.38.0, aplikacja 3.33.0

<!-- zdroj: research:1.38.0 src/core/glance.ts (GLANCE_WAITING) · app:3.33.0 src/ui/phone-research-ui.ts PHONE_WAITING_MAX, WAITING_ANSWERED_KEEP_MS, FINDS_OLDER_DAYS, PEOPLE_SEARCH_MAX, phoneComputerOnlyNote · src/device/device-research-data.ts watchDeviceResearch · strings.ts deviceResearch.* · dirigent:spec/094 K3.13 -->

<a id="S5.11.1"></a>
### S5.11.1 Kiedy telefon pobiera zmiany badania

Telefon połączony z badaniem sam wczytuje zmiany tylko wtedy, gdy otwarty jest ekran **Badanie** albo przegląd
badania. Gdzie indziej pokazuje tylko ich liczbę („3 nowe”), a drzewo nie zmienia się pod ręką.

- **Granice:**
  - po otwarciu ekranu **Badanie** wszystkie czekające zmiany wczytują się naraz. Gdy ekran zostanie opuszczony
    wcześniej, drzewo pozostaje bez zmian, a zmiany czekają dalej;
  - przesuwanie i powiększanie drzewa ma pierwszeństwo przed wczytywaniem; zdjęcia przychodzą po drzewie;
  - zmiany z tego telefonu są odczytywane z powrotem na każdym ekranie. Gdy taka zmiana trafi na zmianę z badania,
    aplikacja pyta i niczego nie nadpisuje;
  - dotyczy telefonu (wąskie okno, [S5.8](#S5.8)). Tablet i komputer pobierają zmiany na bieżąco.
- **Obsługa:** telefon: otworzyć **Badanie** na dolnym pasku.
- **Obowiązuje od:** aplikacja 3.44.0

<!-- zdroj: app:8677aa410, 27e261c8d, 96097fbb3, a5ebd1d2b, 657089de3 liveRests, liveOnPhone (body.device-phone) · dirigent:spec/160 U11 -->

<a id="S5.12"></a>
## S5.12 Co można z urządzenia, a co tylko na komputerze

Na urządzeniu można czytać wszystko, co badanie pokazuje w aplikacji, i robić zmiany człowieka. Zgody i ustawienia
badania zostają na komputerze. Agenta można uruchomić także z urządzenia; pracuje w terminalu na komputerze
([S5.13](#S5.13)). Czego urządzeniu nie wolno, badanie odrzuca, a aplikacja ukrywa działanie („Tylko na komputerze
z badaniem.”).

- **Granice:**
  - z urządzenia można: **Wyślij do badania**, materiał (przypisać, ukryć, edytować, usunąć, posortować), czytanie
    zapisów i źródeł, odpowiedzi w **Co czeka**, potwierdzenie faktów, zachowanie i rozstrzygnięcie sprzeczności,
    rozstrzygnięcie hipotezy, kolejność i stan linii, kolejka, zatrzymanie przebiegu, weryfikacja; w ustawieniach
    przebiegów tylko obniżenie, a pytanie przed sortowaniem tylko włączyć;
  - tylko na komputerze: zgody (pieczęć, zezwolenia archiwów i inne, [R14](R14-seal-and-integrity.md)), ustawienia
    badania („Zgody i ustawienia badania są na komputerze …”), nowe drzewo, import i zarządzanie drzewami, samo
    połączenie z urządzeniami; do badania 1.48.0 także nowa linia, opowieści i księgi;
  - sprzeczność rozstrzygnięta na urządzeniu bez uzasadnienia ma uzasadnienie „rozstrzygnięto na urządzeniu …”
    (w języku badania); co jest już rozstrzygnięte gdzie indziej, badanie odrzuca.
- **Obsługa:** urządzenie: działania badania jak na komputerze; odrzucone działanie pokazuje „Tylko na komputerze
  z badaniem.”
- **Obowiązuje od:** badanie 1.38.0, aplikacja 3.33.0
- **Od badania 1.40.0 (aplikacja 3.35.0)** z urządzenia można także:
  - domy: lista domów i strona domu, zamówienie historii domu, potwierdzenie albo słowo człowieka o domu,
    wspomnienie albo pliki do domu, opowieść o domu ([S10](S10-houses.md)); szukanie historii domu i rozmowa o nim
    uruchamiają agenta w terminalu na komputerze ([S5.13](#S5.13)). Włączenie albo wyłączenie samej Historii domów to
    ustawienie, tylko na komputerze;
  - odłożyć, porzucić i przywrócić zadanie ([S4.2](S4-research-from-the-app.md#S4.2)); zadanie odłożone z powodu
    decyzji o archiwum przywraca tylko ta decyzja na komputerze;
  - zakończyć przebieg od razu (**Zakończ teraz**, [S4.1.8](S4-research-from-the-app.md#S4.1.8)).

  Ustawień badania i tego, o czym decyduje tylko komputer, urządzenie nadal nie ma, a aplikacja ich na nim nie
  pokazuje. Do badania 1.48.0 tylko na komputerze zostaje też: plik albo skany księgi jako odpowiedź w **Co czeka**,
  przejęcie pliku badania albo zachowanie własnego, poprawka wyniku Kontroli drzewa z **Co czeka**, odłożony plik
  księgi, tryb gałęzi poza liniami, historia miejsca i czytanie dokumentu przez agenta. Plik drzewa można wysłać do
  badania bezpośrednio nadal tylko na komputerze. Ze starszym badaniem nic z tego na urządzeniu się nie pokazuje.
- **Od badania 1.42.0 (aplikacja 3.37.0):** historia miejsc z urządzenia: ukryć, usunąć i przywrócić wydarzenia, także
  wiele naraz, oraz kolejność, odłożenie i anulowanie zadań historii w kolejce
  ([S4.8](S4-research-from-the-app.md#S4.8)). Tylko na komputerze: **Wyszukiwanie** i **Historia miejsc sama**, do
  badania 1.48.0 także **Zaplanuj** („Planować można tylko na komputerze z badaniem.”,
  [S4.8.7](S4-research-from-the-app.md#S4.8.7)). Zadania dla agenta są do badania 1.48.0 tylko do odczytu: etykiety
  przy materiałach, **Kolejka**, **Zakończone zadania dla agenta** i **Co zmieniło zadanie**; zlecić zadania ani
  cofnąć jego zmian z urządzenia nie można ([S4.9.5](S4-research-from-the-app.md#S4.9.5)). Znacznik **Badanie
  wyłączone** mówi na urządzeniu, że badanie na komputerze nie działa albo komputer nie odpowiada, i niczego nie
  oferuje ([S1.11.2](S1-connecting-app-and-research.md#S1.11.2)). Listy osób, widoki tabeli i kadry portretów idą
  z urządzenia także na komputer, a oznaczenia **To nie błąd** są na urządzeniu tak jak na komputerze ([S5.18](#S5.18)).
- **Od aplikacji 3.37.0 (badanie 1.42.0):** sprzeczność i hipotezę rozstrzyga się na urządzeniu tak jak na komputerze:
  wybór, nieobowiązkowy **Powód** i **Wyślij**, także rodzice dziecka, osoba usunięta w jednej kopii i kilka pozycji
  naraz ([R5.6.3](R5-conflicts.md#R5.6.3), [R5.6.4](R5-conflicts.md#R5.6.4)). Bez powodu zapisuje się „rozstrzygnięto
  na urządzeniu …”. Przywrócić hipotezę jako otwartą można do badania 1.48.0 tylko na komputerze z badaniem. Ekran
  **Badanie** na telefonie nadal nie ma wyboru wartości sprzeczności ([S5.11](#S5.11)).
- **Od aplikacji 3.37.0 (badanie 1.42.0):** sprzeczność między źródłami rozstrzyga się na urządzeniu tą samą kartą
  co na komputerze: twierdzenie albo **Inny wniosek**, obowiązkowy **Powód**, **Wyślij**
  ([R5.6.6](R5-conflicts.md#R5.6.6)). Tylko gdy pozwala na to bramka badania; zapis niesie nazwę urządzenia. Przy
  starszej bramce karta mówi „Rozstrzyga się na komputerze z badaniem lub na sparowanym urządzeniu.”
- **Aplikacja nowsza niż 3.41.0, badanie nowsze niż 1.46.0:** z urządzenia można zaostrzyć drogę archiwum
  ([R9.2.1](R9-archives.md#R9.2.1)) oraz przyjąć wynik przekazanego zadania, cofnąć przyjęcie i zabrać zadanie
  z powrotem; przekazać zadanie można tylko na komputerze ([R2.5.4](R2-lines-and-queue.md#R2.5.4)).
- **Od aplikacji 3.37.0 (badanie 1.42.0):** na sprawdzenie witryny można odpowiedzieć także z urządzenia, gdy
  pozwala na to bramka badania; odpowiedź niesie nazwę urządzenia ([R6.2.2](R6-awaiting-action.md#R6.2.2)). Wiersza
  sparowania w panelu badania ([R5.6.2](R5-conflicts.md#R5.6.2)) urządzenie nie ma: urządzenie paruje się przez
  połączenie z urządzeniami.
- **Od aplikacji 3.44.0 (badanie 1.49.0)** z urządzenia działa także:
  - **pliki:** plik albo skany księgi jako odpowiedź w **Co czeka**, oryginały do osoby, pary i źródła, strony
    dokumentu do przeczytania przez agenta i **Przeczytaj ponownie…** przy źródle ([R8.8](R8-reading-scans.md#R8.8)).
    Gdy komputer śpi, czekają na urządzeniu ([S5.15](#S5.15));
  - **pytania o wysłanie drzewa:** przejąć plik badania albo zachować własny; osoby i dane usunięte w aplikacji oraz
    osoby, których w wysłanym brakuje. Najpierw pokazuje się podgląd;
  - poprawka wyniku Kontroli drzewa przy czekającym zadaniu i jej cofnięcie, także z podglądem;
  - **historie:** zatwierdzenie z całego tekstu (**Zatwierdzić historię?**, **Nowa wersja historii**). Gdy tekst
    w międzyczasie się zmieni, wczyta się na nowo;
  - **hipotezy:** **Przywrócić hipotezę jako otwartą?** z nieobowiązkowym powodem i **Dodaj argument lub wariant…**;
  - **nowa praca:** nowa linia i propozycje linii, zadanie dla agenta i cofnięcie jego zmian
    ([S4.9.5](S4-research-from-the-app.md#S4.9.5)), zadanie do listy osób, ustalanie miejsc, historia miejsca
    z **Zaplanuj**, tryb jednej gałęzi poza liniami i odłożony plik księgi. Praca trafia tylko do kolejki; agenta nie
    uruchamia;
  - terminal na komputerze do dalszych kroków ([S5.13](#S5.13)).

  Tylko na komputerze zostaje:
  - pieczęć, podpis i zezwolenie na archiwum (z urządzenia tylko surowsza droga, [R9.2.1](R9-archives.md#R9.2.1));
  - parowanie aplikacji i urządzeń, przejęcie badania i przekazanie zadania;
  - badanie wielu domów naraz, listy źródeł regionów i historia domów sama;
  - tryb całego drzewa bez sieci, **Wyszukiwanie** i **Historia miejsc sama**;
  - **Oceń ponownie z agentem** i kontrole drzewa przez AI z rozstrzygnięciem ich wyników;
  - instalacja, aktualizacje i ustawienia badania (domyślny agent, model, prywatne obrazy, poprawki ksiąg).
    Z urządzenia ustawienia można tylko zaostrzyć: mniej biegów naraz, włączyć pytanie przed sortowaniem, wyłączyć
    drugiego czytelnika i więcej pytań w jednym odczycie.

  Urządzenie pokazuje tylko to, co badanie na komputerze zgłasza, że przyjmie. Żądanie wysłane ponownie po przerwie
  nie zapisze się dwa razy.

<!-- zdroj 1.49.0: research:5d3b09fe src/core/device-allow.ts (allowlist, 403 device.computer-only; odpověď držena 24 h) · app:c733ec9f src/research-link.ts DEVICE_ALLOWS (waiting-import, -deleted, -missing, -fix, book-aside, branch-mode, history-place, history-plan, story-approve, hypothesis-reopen, -argue, waiting-file, media-send, read-document, read-again, places-*, agent-task, agent-task-undo, list-task, direction-new, -suggest, review/research/finish; false: archives-sign, seal, archive, here-pair, handover, house-regions, house-sources, houses-auto, offline-tree, history-mode, history-places-self, review-run, health-run, audit-decide, setup, settings-pictures, books-fix) · dirigent:spec/157 U7 -->
<!-- zdroj 3.37.0 (ověření webu): research:5d187c35 src/core/device-gateway.ts (akce check, device.actions waiting.check), src/core/checkapp.ts (device jmenované) · app:5d40004f src/research-link.ts DEVICE_ALLOWS waiting-check: waiting.check · src/ui/here-pair-ui.ts herePairRowShown (inDeviceMode → ne) · dirigent:spec/175 K1.1 -->
<!-- zdroj 3.37.0: app:research-decide.ts decideMode device (brána dovolí), decide.bulk v device.actions (jinak po jedné) · src/ui/device-decide-ui.ts · src/ui/phone-research-ui.ts phoneComputerOnlyNote conflict (beze změny) · research:src/core/device-gateway.ts device/conflict, device/hypothesis, device/decide · src/core/phrases.ts device.decided · reopen 403 device.computer-only -->
<!-- zdroj 1.42.0: app:9ae66a9a, 90781add src/research-link.ts:324, :381 (history-plan, history-mode, history-places-self na zařízení false), :590 hide · strings.ts history.planOnComputer, searchSetDevice · dirigent:spec/171 K7, O-B -->
<!-- zdroj: research:fd3172b6 src/core/device-allow.ts (houses request/confirm/material/story, POST houses = houses.auto odmítnuto; queue; runs/stop {finish}) · src/core/live.ts device.houses, queue.state, run.finish · app:a85c48b3 src/research-link.ts DEVICE_ALLOWS (houses-read … house-story s device.houses, run-finish, queue-state; houses-auto, offline-tree, waiting-file, waiting-import, waiting-fix, book-aside, branch-mode, history-place, media-send, read-document false) · src/house-bridge.ts · CHANGELOG.cs.md 3.35.0 „Zařízení“ · dirigent:spec/157 K1.1–K1.4, K2.2, K2.3, K3.3 -->
<!-- zdroj: research:1.38.0 src/core/device-allow.ts (allowlist, 403 device.computer-only) · src/core/device-gateway.ts conflict.decide, hypothesis.decide · src/core/phrases.ts device.decided · app:3.33.0 src/research-link.ts DEVICE_ALLOWS · src/ui/device-mode-ui.ts · strings.ts device.onlyComputer, device.onlyComputerAll, device.notHere · dirigent:spec/094 K3.5 -->

<a id="S5.13"></a>
## S5.13 Agent uruchomiony z urządzenia działa w terminalu na komputerze

Z urządzenia można uruchomić agenta: pracę nad kolejką lub linią, rozmowę, kroki dla miejsc, szukanie w historii,
rozmowę o zadaniu, agenta przy sprzeczności i płatną poprawkę, która czyta ponownie. Agent zawsze jednak działa
w terminalu na komputerze; urządzenie tylko go uruchamia i pokazuje, że działa. Wstęp okna **Połącz urządzenie** ([S5.10](#S5.10)): „Tam
działa wszystko jak tutaj; agent uruchomiony stamtąd pracuje w terminalu na tym komputerze, a zgody zostają tutaj.”

- **Granice:**
  - urządzenie przed startem pokazuje pytanie, które zadałby terminal; jego zgoda obowiązuje raz, 10 minut, dla tego
    linku i tego urządzenia („Potwierdzenie już nie obowiązuje: zapytać ponownie.”);
  - szacunek kosztu w pieniądzach i inne zgody potwierdza się przy komputerze („Czeka na komputerze …: terminal prosi
    o potwierdzenie.”);
  - terminal na komputerze pisze „▶ Uruchomiono z urządzenia … (badanie …): …”; gdy w ciągu 30 s nie przyjdzie znak
    przebiegu, urządzenie zgłasza, że się nie uruchomił;
  - odmowa: komputer bez możliwości otwarcia terminala („Na komputerze … nie można otworzyć terminala. Nic nie
    zostało uruchomione.”), to samo otwarte przed chwilą, badanie zapisane nowszą wersją badania; inne linki agenta
    „Tylko na komputerze.”;
  - tylko przy drzewie z badaniem, nie przy Archiwum Strom.
- **Obsługa:** urządzenie: **Uruchom na komputerze …** / **Otwórz na komputerze …**, **Wstecz**; zatrzymać można
  w **Teraz** (⋯ → **Zatrzymaj przebieg**, **Niech działa dalej**) lub Ctrl-C w terminalu.
- **Obowiązuje od:** badanie 1.38.0, aplikacja 3.33.0
- **Od aplikacji 3.44.0 (badanie 1.49.0):** z urządzenia można otworzyć terminal na komputerze także dla rewizji,
  poszukiwania przodków lub potomków osoby, poprawki i jej cofnięcia oraz zakończenia sesji.

<!-- zdroj 1.49.0: app:c733ec9f src/research-link.ts DEVICE_ALLOWS review: link.review, research: link.research, finish: link.finish, fixes · strings.ts terminalRow · dirigent:spec/157 K3.2 -->
<!-- zdroj 1129: app:00f4286a strings.ts phoneDevices.intro (agent ze zařízení v terminálu na počítači, souhlasy tady; spec 094 K3.15), device.codeBad, codeBadNote, codeBadHow, homeUnpaired, homeUnpairedHow, moved (Výzkum → Další → Připojit zařízení… / Zařízení) · src/ui/device-offline-ui.ts deviceDownKindOf otherAddress → moved · CHANGELOG.cs.md 3.33.0 -->

<!-- zdroj: research:1.38.0 src/commands/links.ts deviceLink, deviceMay · src/core/deviceagent.ts YES_MS, markAsking · src/core/device-gateway.ts agent.start (jen at.research) · assets/lang/cs.json ui.link.device.* · app:3.33.0 src/device/device-agent.ts DEVICE_AGENT_PROOF_MS · src/ui/device-agent-ui.ts · strings.ts deviceAgent.*, deviceResearch.stopText, live.stopRun · dirigent:spec/094 K3.15 -->

<a id="S5.14"></a>
## S5.14 Zmiany z kilku urządzeń: kto co wysłał, sprzeczności i cofanie

Każde wysłanie z urządzenia niesie nazwę tego urządzenia. Badanie ustala ją samo według klucza urządzenia, nie według
tego, co twierdzi wysłanie. Sprzeczność dwóch wysłań i cofnięcie wysłania rządzą się tak samo jak przy przeglądarkach
([S2.2.1](S2-edits-from-the-app.md#S2.2.1), [R5.6.1](R5-conflicts.md#R5.6.1)).

- **Granice:**
  - urządzenie nigdy nie wysyła jako inne; zapisy agenta nazwy urządzenia nie niosą;
  - sprzeczność dwóch wysłań wymienia oba urządzenia („z urządzenia …”, **Zachowaj z …**, nazwa skrócona do części
    przed „ · ”); wysłanie bez nazwy to „wcześniejszego wysłania” / „późniejszego wysłania”;
  - cofnięcie jednego wysłania zostawia część danej, którą od tego czasu zmieniło inne urządzenie lub badanie, i mówi
    o tym;
  - na ekranie **Badanie** telefonu wartość sprzeczności wybiera się na komputerze ([S5.11](#S5.11)).
- **Obsługa:** aplikacja: w sprzeczności **Zachowaj z …** przy każdej stronie · terminal: `strom input list` pokazuje,
  skąd wysłanie przyszło.
- **Obowiązuje od:** badanie 1.38.0, aplikacja 3.33.0; nazwa wysłania i cofanie badanie 1.37.0, aplikacja 3.32.0

<!-- zdroj: research:1.38.0 src/core/live.ts deviceOf (X-Strom-Device jen od brány) · src/core/devicevia.ts · src/core/sync.ts withSendClient · src/core/conflicts.ts sentDevices · assets/lang/cs.json ui.conflict.device.earlier, .later · app:3.33.0 src/conflict-devices.ts shortDeviceName · strings.ts device.fromDevice, device.keepFrom · CHANGELOG 1.37.0 Víc zařízení nad jedním výzkumem · dirigent:spec/094 P2 -->

<a id="S5.15"></a>
## S5.15 Gdy urządzenie nie jest w sieci domowej lub komputer nie odpowiada

Urządzenie bez połączenia pokazuje ostatni znany stan drzewa i badania tylko do odczytu. Zdjęcia i zmiany czekają na
urządzeniu i wyślą się, gdy komputer będzie dostępny; bez potwierdzenia nic nie zostaje odrzucone.

- **Granice:**
  - poza siecią domową komputera badanie się nie otwiera („Badanie jest dostępne tylko w sieci domowej komputera
    …”); to samo po wyłączeniu połączenia;
  - komputer, który nie odpowiada przez 8 s, jest niedostępny; połączenie próbuje się przywrócić samo (najpierw po
    2 s, potem dłużej, najwyżej co minutę) i od razu po powrocie urządzenia do sieci;
  - wiersz „Komputer … jest niedostępny. Pokazany stan jest ostatnim znanym (…).”; drzewo jest tylko do odczytu,
    działania badania są szare, a **Dodaj materiały…** działa dalej (zdjęcia do kolejki);
  - **Czeka na tym urządzeniu**: zdjęcia wysyłają się same, zmiany same lub przyciskiem **Wyślij do badania**; po
    powrocie „Połączono ponownie – wysyła się …”;
  - **Odrzuć…** usuwa zdjęcia i zmiany z kolejki dopiero po potwierdzeniu i nie da się tego cofnąć;
  - duży plik idzie szyfrowanymi blokami po 1 MiB i po przerwaniu jest kontynuowany; niedokończony plik komputer
    trzyma 24 h, potem wysyła się od początku; ZIP może mieć niecałe 4 GB; z jednego urządzenia idzie naraz jeden
    plik;
  - zegar urządzenia może się różnić od komputera najwyżej o 2 minuty;
  - rozparowane urządzenie („To urządzenie nie jest już sparowane z komputerem …”) usuwa klucz, ostatni stan drzewa
    i stan badania; zdjęcia i zmiany w kolejce zostają i wyślą się po nowym sparowaniu; drzewo z niewysłanymi
    zmianami zostaje tylko do odczytu, dopóki zmiany nie zostaną zapisane lub odrzucone;
  - po zmianie adresu komputera urządzenie sparowane pod starym adresem jest rozparowane („adres komputera się
    zmienił – sparować ponownie”) i potrzebuje nowego kodu QR. Urządzenie, które zastaje komputer pod innym adresem, pisze „Komputer … ma teraz
    inny adres. Na komputerze: Badanie → Więcej → Urządzenia → nowy kod QR.”
- **Obsługa:** urządzenie: **Spróbuj ponownie**; **Czeka na wysłanie: … ›** → **Czeka na tym urządzeniu** →
  **Odrzuć…**; **Zapisz zdjęcia na urządzeniu**.
- **Obowiązuje od:** badanie 1.38.0, aplikacja 3.33.0
- **Od aplikacji 3.44.0 (badanie 1.49.0)** na urządzeniu czeka także to, co można nowo wysłać ([S5.12](#S5.12)), gdy
  komputer śpi albo nie odpowiada:
  - **odpowiedź z plikami:** „Odpowiedź czeka na tym urządzeniu i zostanie wysłana, gdy komputer ją przyjmie.” Gdy
    zadanie dostało w międzyczasie inną odpowiedź albo już na nią nie czeka, nie wysyła się jej, a wiersz to mówi.
    Odpowiedź, o której nie wiadomo, czy się zapisała, czeka na człowieka;
  - **oryginały** wysyłają się same;
  - **strony do przeczytania:** „Strony do odczytania czekają na tym urządzeniu.” Odczyt nigdy nie uruchamia się sam,
    zawsze uruchamia go człowiek z jego okna (**Otwórz**).

<!-- zdroj 1.49.0: app:c733ec9f strings.ts answerKept, readWaits, readState · dirigent:spec/157 U7 -->
<!-- zdroj: research:1.38.0 src/core/device-uploads.ts, src/core/tidy.ts DEVICE_UPLOAD_KEEP_MS · src/core/device-gateway.ts ZIP_MAX, device.busy, CLOCK_MS · src/core/phone.ts (jen stejná podsíť) · src/core/devices.ts stale · app:3.33.0 src/device/device-connection.ts (GATEWAY_TIMEOUT_MS, backoff, device.disabled → unreachable, 401 → forgetPairing) · src/device/media-blocks.ts MEDIA_BLOCK · src/ui/device-offline-ui.ts refreshDeviceOffline, askDiscardDeviceWaiting, deviceForgetHeldTree · src/device/device-store.ts forgetPairing · strings.ts device.down, device.homeOnly, device.pending*, device.discardText, device.back, device.unpaired, phoneDevices.rowStale -->

<a id="S5.15.1"></a>
### S5.15.1 Zdjęcia dużego drzewa zostają w badaniu

Drzewo z wieloma zdjęciami trzyma na urządzeniu tylko małe podglądy. Całe zdjęcie wczytuje się z badania dopiero
wtedy, gdy jest potrzebne, na przykład po otwarciu.

| Urządzenie | Zdjęcia zostają w badaniu od |
|---|---|
| telefon | 500 zdjęć lub 150 MB |
| komputer, tablet | 5000 zdjęć lub 2 GB |

- **Bez połączenia z badaniem** widać podglądy i całe zdjęcia, które już są na urządzeniu. Przy pozostałych stoi
  „Zdjęcie jest w badaniu, pojawi się po połączeniu.”
- **Zapisz wszystkie zdjęcia na tym urządzeniu** w Ustawieniach pobiera wszystkie brakujące zdjęcia. Po wyłączeniu
  pobrane zdjęcia zostają na urządzeniu.
- **Granice:**
  - wyniki, eksporty, kopie i scalanie najpierw pobierają całe zdjęcia z badania. Gdy niektórych nie da się wczytać,
    człowiek decyduje, czy kontynuować bez nich; podgląd nigdy nie trafia do pliku zamiast zdjęcia;
  - zaszyfrowane drzewo ma zdjęcia zawsze w całości na urządzeniu; tak samo przy starszym badaniu, które nie daje
    podglądów;
  - przełącznik widać tylko przy drzewie, którego zdjęcia zostają w badaniu, albo gdy jest włączony.
- **Obsługa:** aplikacja: **Ustawienia** › **Zapisz wszystkie zdjęcia na tym urządzeniu**.
- **Obowiązuje od:** aplikacja 3.44.0, badanie 1.49.0
- **Pierwsze wczytanie dużego drzewa:** gdy system telefonu zamknie w tym czasie stronę z braku pamięci, po powrocie drzewo
  wczytuje się samo ponownie, najwyżej dwa razy.

<!-- zdroj: app:5d45d45dc -->
<!-- zdroj: app:d335a4cf7, 6bc51bbce, 37f419549, f3a60023d src/remote-photos.ts · strings.ts keepAll, keepAllHint, inResearch, continueWithout · research:bcd1843c GET /image/<sha>?thumb=, POST /images · dirigent:spec/160 U10 -->

<a id="S5.16"></a>
## S5.16 Aplikacja na urządzeniu jest kopią z komputera z badaniem

Aplikację Strom dla urządzeń pobiera komputer z badaniem i wysyła ją urządzeniom w sieci domowej. Kopię odświeża
najwyżej raz na 24 h i od razu, gdy aplikacja na komputerze zgłosi nowszą wersję. Otwarta strona na urządzeniu sama
się nie przeładowuje: nową wersję pokazuje dopiero po odświeżeniu strony lub ponownym otwarciu.

- **Od badania 1.40.0:** kopia odświeża się, gdy tylko wyjdzie nowa aplikacja Strom, nie dopiero raz na dzień:
  - do nowszej wersji wystarczy, że aplikacja na komputerze jest otwarta i połączona z badaniem (nie trzeba otwierać
    **Urządzenia**). Badanie przyjmuje ją tylko od aplikacji Strom i tylko wyższą, niż zna; starsze otwarte okno nic
    nie zmienia;
  - kopię odświeża też od razu po aktualizacji badania (nowy start mostu pyta sieć od razu, najwyżej raz na 5 minut);
  - przy wyłączonych urządzeniach nic się nie pobiera; most wraca do zgłoszonej wersji po minucie, więc po włączeniu
    urządzeń kopię odświeży.

- **Granice:**
  - kopia pochodzi ze strony, z której działa aplikacja na komputerze (stromapp.info); po błędzie próba jest
    ponawiana za godzinę; dopóki strona daje starszą wersję, niż zgłasza aplikacja na komputerze, najwyżej raz na
    5 minut;
  - komputer trzyma 2 wersje; przy `devices.mode off` nic nie pobiera;
  - dopóki kopii nie ma, urządzenie pokazuje „Komputer przygotowuje aplikację” i samo próbuje ponownie za 3 s; gdy
    pobieranie się nie uda, „Komputer nie może teraz pobrać aplikacji – czy jest połączony z internetem?” i kolejna
    próba za 15 s (**Spróbować ponownie**);
  - adres w sieci domowej nie jest https: aplikacja na urządzeniu nie ma wezwania do nowej wersji i bez sieci domowej
    się nie otwiera; ikona na ekranie głównym działa jak zakładka.
- **Obsługa:** urządzenie: odświeżyć stronę w przeglądarce albo ją zamknąć i otworzyć ponownie.
- **Obowiązuje od:** badanie 1.38.0, aplikacja 3.33.0

<!-- zdroj: research:1.40.0 45d1864a, 91ea7e4e src/core/deviceapp.ts noteDeviceAppVersion (origin aplikace, isAppVersion, jen vyšší; appSaid až po zápisu a se zapnutými zařízeními, jinak znovu za minutu), ensureDeviceApp start (ETag, DEVICE_APP_BEHIND_MS) · CHANGELOG.cs.md 1.40.0 Zařízení jako počítač · research:1.38.0 src/core/deviceapp.ts DEVICE_APP_EVERY_MS, DEVICE_APP_RETRY_MS, DEVICE_APP_BEHIND_MS, noteDeviceAppSource, serveApp (no-cache, ETag) · src/core/stromapp.ts APP_DEVICE_MODE · src/core/tidy.ts (2 verze) · src/core/device-gateway.ts PREPARING · app:3.33.0 src/pwa.ts appModeFor (embedded bez service workeru) · src/device/gateway-client.ts X-Strom-App-Version · strings.ts device.homeNote -->

<a id="S5.17"></a>
## S5.17 Wszystko zostaje w sieci domowej i jest szyfrowane

Urządzenie i komputer rozmawiają ze sobą tylko w sieci domowej, przez prywatny adres komputera w Wi-Fi lub kablu; nic
nie idzie przez internet. Każde urządzenie ma własny klucz i wszystko między nim a komputerem jest szyfrowane.

- **Granice:**
  - tylko prywatne adresy IPv4 (10.x.x.x, 172.16–31.x.x, 192.168.x.x) i tylko urządzenia z tej samej podsieci;
    nigdy VPN, maszyna wirtualna, kontener, dane komórkowe ani IPv6; komputer nie odpowiada sam sobie;
  - klucz powstaje z sekretu w kodzie QR; ani sekret, ani klucz nie idą przez sieć, a klucz komputer trzyma w pliku,
    który czyta tylko użytkownik; szyfrowanie ChaCha20-Poly1305;
  - bez klucza urządzenie nie dostaje żadnych danych badania, tylko nazwę komputera, port i wersję aplikacji;
  - urządzenie nie dostaje ścieżek do folderów komputera ani linków, które otwierają terminal;
  - internetu potrzebuje tylko komputer, do pobrania aplikacji dla urządzeń ([S5.16](#S5.16)).
- **Obsługa:** urządzenie: **Połączenie…** pokazuje **połączono · szyfrowane · sieć domowa**.
- **Obowiązuje od:** badanie 1.38.0, aplikacja 3.33.0

<!-- zdroj: research:1.38.0 src/core/phone.ts privateIPv4, virtualInterface, remoteAllowed · src/core/devices.ts (HKDF-SHA256, HMAC, ChaCha20-Poly1305, devices.json 0600) · src/core/device-gateway.ts statusForDevice, GET /device/hello, 401 device.unpaired · app:3.33.0 src/device/device-crypto.ts · strings.ts device.connState · CHANGELOG 3.33.0, 1.38.0 -->

<a id="S5.18"></a>
## S5.18 Listy, widoki, kadry portretów i znaczniki To nie błąd na urządzeniu

Urządzenie dostaje drzewo od badania, a z nim także to, co wcześniej zostawało tylko w aplikacji na komputerze. Po
otwarciu drzewa jest na urządzeniu tak jak na komputerze:

- listy osób w **Więcej → Listy** ([A11](A11-lists-of-people.md));
- zapisane widoki tabeli w menu **Widok** ([A6.7.7](A6-views.md#A6.7.7));
- portret wykadrowany ze zdjęcia: **Całe zdjęcie** pokazuje oryginał, a **Edytuj kadr** zmienia kadr
  ([A12.3](A12-portrait-and-couple-photo.md#A12.3));
- oznaczenia **To nie błąd** przy osobach i przy domach: oznaczonych wyników Kontrola drzewa nie zgłasza
  ([A5.7](A5-tree-check.md#A5.7)).

Co zmieni się na urządzeniu (nowa lista, poprawiony kadr, usunięty widok), idzie z wysłaniem do badania, a komputer ma
to po wczytaniu kolejnej wersji z badania.

- **Pilnuje kod:**
  - urządzenie i komputer scalają listy, widoki i kadry pojedynczo: wygrywa nowsza zmiana, usunięcie obowiązuje także
    po drugiej stronie ([S2.2.4](S2-edits-from-the-app.md#S2.2.4));
  - wersja drzewa, która tych zapisów nie niesie (ze starszego badania albo dla starszej aplikacji), niczego nie usuwa
    ani na urządzeniu, ani na komputerze; urządzenie zachowuje to, co miało. Niewysłana zmiana na urządzeniu
    przetrwa także wczytanie kolejnej wersji;
  - kadry badanie zwraca dopiero po pierwszym wysłaniu drzewa z aplikacji, które niosło kadry;
  - oznaczenia **To nie błąd** nie idą w pliku drzewa: urządzenie bierze je od badania oddzielnie, tak jak komputer.
- **Granice:** tylko z badaniem, które te zapisy przechowuje, i z aplikacją, której badanie je zwraca. W przeciwnym
  razie urządzenie ma tylko te listy, widoki i kadry, które samo utworzyło.
- **Aplikacja nowsza niż 3.41.0 (badanie nowsze niż 1.46.0):** to samo dotyczy list domów i materiałów
  ([A11.13](A11-lists-of-people.md#A11.13)).
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0

<!-- zdroj: app:0a1c0a22, c34a8e7a, 4017e647, e4562735 src/ged-lists.ts mergeAppItems (_UPD, _DEL, chybějící nic nesmaže, bez značky hlavičky dnešní keep*), src/research-link.ts carryOverMedia (_STROM_CROPS Y), APP_RECORDS_FEATURE · src/quality-dismiss.ts quality.house · e2e/app-records-real-bridge.spec.ts (zařízení 390×844: Whole photo, Crop, More → Lists of people, Table → pohled, Kontrola stromu bez nálezu, změna ze zařízení na počítač, starší tree.ged nic nesmaže) · strings.ts personPage.wholePhoto, labels.photoRecrop · research:9e415881 src/core/apprecords.ts, src/core/stromapp.ts appReadsAppRecords, 1d553cdc (_STROM_CROPS Y až po prvním odeslání) · CHANGELOG.cs.md 3.37.0 · dirigent:spec/168 K1.1, O1, O2 · prace/1207-app-168-u4 -->
