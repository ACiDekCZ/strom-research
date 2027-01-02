# Co je nového ve Strom výzkumu

[English](CHANGELOG.md) · Čeština · [Deutsch](CHANGELOG.de.md) · [Polski](CHANGELOG.pl.md)

Změny každé verze ve zkratce. Úplné poznámky a instalační řádky jsou na
[GitHub Releases](https://github.com/ACiDekCZ/strom-research/releases) (anglicky).

## 1.49.0

*Připravuje se: bety do 1.49.0-beta.11. Oddíl bude úplný s vydáním.*

*2. 1. 2027 · patří k aplikaci Strom 3.44.0.*

- **Telefon, tablet nebo další počítač umí víc:** spárované zařízení v domácí síti nově umí skoro vše, co aplikace Strom
  dělá s výzkumem na tomto počítači: odpovědět na otázky k odeslaným změnám, přidat soubor k čekajícímu úkolu nebo
  originál k osobě, nechat přečíst stránky dokumentu, schválit vyprávění, znovu otevřít hypotézu nebo k ní přidat
  námitku, založit novou linii výzkumu, zadat agentovi úkol a vrátit, co změnil. Požadavek poslaný znovu po výpadku
  spojení se nezapíše dvakrát. Výzkum založený na počítači později se na zařízení objeví sám, bez nového párování.
  Souhlasy, nastavení archivů a párování zůstávají na počítači. Aplikace Strom to nabízí od 3.44.0. Obrázek domu vybraný
  v aplikaci ručně se i s výřezem, zdrojem a autorem dostane také na další zařízení téhož výzkumu; soukromý nejde nikam
  jinam.
- **Linie výzkumu bere jen to, co k ní patří:** linie potomků a linie jedné otázky braly úkoly o komkoli z rodokmenu;
  nově berou jen úkoly svých osob a stejně jde podle nich i kontrola stromu a hromadné ověření linie. Úkoly o domech,
  knihách, pramenech a místech dostane linie, jejímž osobám slouží; ostatní zůstávají ve společné frontě a linie, které
  úkoly dojdou, řekne, kolik jich tam je. Linie potomků nově také sama navrhuje hledání chybějících sňatků, dalších dětí
  a úmrtí, nejvýš deset úkolů naráz; nikdy u nikoho, kdo může žít, ani v letech, jejichž zápisy archivy obvykle ještě
  nezpřístupňují. Úkoly, které starší verze takové linii přidělila omylem, se od ní odpojí a nic se nemaže.
- **Co zrovna nejde, zkusí se znovu samo:** snímek, který prohlížeč agenta neuložil, nepřipojený prohlížeč a archiv
  nebo katalog, který neodpovídá, už nejdou hned za člověkem. Strom pokračuje jinými úkoly a zkusí to znovu po hodině,
  šesti hodinách a dni (`browser.again` v nastavení). Prohlížeč hledá nebo mlčící archiv zkouší jeden úkol za všechny
  ostatní, a jakmile to jde, vrátí se všechny; jediná otázka přijde až po čtyřech pokusech a víc než dni. Seznam úkolů
  ukazuje, co čeká a kdy bude další pokus. Na přihlášení, kontrolu, zda je u počítače člověk, placený přístup a
  odmítnutí se strom ptá dál hned. Snímky jde mezitím uložit i ručně: `strom task show` řekne, ze které stránky a do
  které složky.
- **Rodokmen z jiného programu přinese i to, co má u citací:** poznámka a přepis u citace se stanou pramenem u téhož
  údaje, s označením, že jsou z cizího rodokmenu a neověřené. Obrázky a PDF, které soubor uvádí, se převezmou až po
  souhlasu člověka s vypsanými složkami; co chybí nebo není jisté, strom vypíše. U dříve převzatého rodokmenu: `strom
  input files I0001 --notes`, jeho snímky `strom input files I0001 --take`, s `--folder`, když jsou v počítači jinde.
- **Snímky ve WebP, TIFF, GIF a BMP:** agent a čtenáři je nově také přečtou, vícestránkový TIFF po stránkách; originál
  zůstává beze změny. Uříznutý nebo poškozený snímek se nečte a strom řekne proč. Výřezy pramenů se dělají i z těchto
  formátů, z HEIC a z PDF, a jeden nečitelný snímek už nezastaví rodokmen pro aplikaci Strom: vynechá se jen jeho výřez
  a strom jmenuje pramen i snímek.
- **Knihy pod webem, na kterém opravdu jsou:** otázka na web stojí nově pod tímto webem, ne pod archivem, kterému
  některá z jeho knih patří. Kde web knihy jen eviduje a snímky nemá, nabídne *Co čeká* místo toho úkol pro agenta:
  najít adresu každé knihy u jejího archivu (`strom recordset catalog <web>`). Nic se tím nepovolí.
- **Prohlížeč Codexu a vlastní hooky strom hlídá důsledněji:** po kliknutí v Codexu pokračuje agent jen přes celé
  adresy, dokud strom nepřečte adresu stránky, na kterou kliknutí vedlo; na stránce archivu dělá jeden krok po druhém.
  Codex si jednou vyžádá potvrzení nového hooku stromu (`/hooks` v Codexu); do té doby agent po každém kliknutí
  pokračuje jen přes adresy a `strom doctor` řekne, zda hook čeká. Vlastní hook, jehož soubory se změnily, se nespustí,
  dokud ho člověk znovu nezapne příkazem `strom hook on <jméno>`; už zapnuté hooky běží dál tak, jak jsou, a hook, který
  zapnutý není, může vyzkoušet jen člověk.
- **Menší změny a opravy:** fotky rodokmenu, které připojený telefon ještě nestihl načíst, se po aktualizaci stromu
  načítají dál a telefon je nehlásí jako chybějící. Poznámka pramene upravená v aplikaci Strom se přenese do výzkumu a
  `strom sync undo` ji vrátí. Rodokmen s desítkami tisíc osob se načte celý; import dřív skončil chybou a nic se
  natrvalo neuložilo. Opakované načtení téhož souboru se porovná během sekund. Při předání takového stromu z aplikace
  Strom je poznat, jak daleko převzetí je a jak skončilo; nepovedené po sobě nic rozdělaného nenechá a jde zopakovat do
  téhož výzkumu. Velmi dlouhá poznámka už nezdrží odeslání změn z aplikace, událost s tečkou mezi slovy („vysoký · modré
  oči“) nepřidá k osobě poznámku navíc a text připsaný za řádek s příčinou narození se neztratí. K linii výzkumu jde
  napsat poznámku jen pro sebe (`strom research edit <G…> --own-note "<text>"`): agent ji nečte a nikam se nepředává.
  Opětovné čtení pramene z fotky ležící na boku ukazuje správné místo stránky. `strom source add` připomene pramen,
  který výzkum už má ze stejné knihy, druhu, data a strany. `strom house request` bere nové i nedokončené prameny
  najednou. Chybová hlášení na spárovaném zařízení neukazují složky počítače. Složka uvnitř výzkumu nahrazená odkazem,
  který vede ven, se odmítne s vysvětlením. `strom doctor` je u velkého výzkumu rychlejší. Velký rodokmen načítaný do
  výzkumu, kde už lidé jsou (z aplikace i přes `strom sync --apply`), se po přerušení uprostřed (vypnutý počítač,
  ukončený program) při dalším spuštění celý vrátí a opakované načtení nikoho nezaloží dvakrát; do té doby to řekne
  `strom status` i `strom doctor`. Výzkum, který se stěhoval z počítače na počítač víckrát, už po druhém převzetí
  nehlásí při kontrole trvale chybu a jeho balíček jde rozbalit i na počítači, kde výzkum kdysi byl.
## 1.48.0

*30. 12. 2026 · patří k aplikaci Strom 3.43.0.*

- **Domy: prameny každého území si výzkum zjistí sám:** se zapnutou *Historií domů* agent jednou zjistí, odkud se dá
  čerpat historie domů v každém území, kde se domy zkoumají (Čechy, Morava, Sasko…): adresy, topografie, katastr,
  pozemkové knihy, pomístní jména, letecké snímky, obrázky, číslování domů. Seznam platí pro všechny obce a domy území a
  v případě potřeby se obnoví jen jeho dotčená část, třeba když pramen přestane odpovídat. Čekají na něj jen domy území,
  které ještě seznam nemá. `strom house sources` ukáže území a jejich seznamy, `strom house sources find --region
  <území>` zařadí území na začátek fronty, i s vypnutou *Historií domů*. Nové výchozí prameny dodává strom pro Sasko a
  Malopolsko. Člověk může přidat vlastní pramen, opravit adresu nebo pramen vyřadit a zvolit, podle kterých pramenů se
  dům prozkoumá: jen podle těch, které se ještě neprošly, jen podle vybraných, nebo znovu podle všech (`strom house
  request A0001 --scope all`). Zda pramen projde sám agent, se řídí nastavením jeho webu, stejně jako u archivu.
  Naskenované katastrální mapy z archivu zeměměřictví (ÚAZK) proto nově otevírá agent v prohlížeči, list po listu a
  pomalu, a uloží z nich místo domu s parcelními čísly. Co si člověk nechává pro sebe, zůstává jeho. Aplikace Strom
  ukazuje území, jejich prameny i tuto volbu od 3.43.0.
- **Domy: kolik se z pramene přečetlo a rozpor přečtený znovu:** staré topografie, které agent u české obce prochází, se
  nově řídí zemí: v Čechách Schaller a Sommer, na Moravě Wolný a Vlastivěda moravská, ve Slezsku Kneifl a Ens. U každého
  prošlého pramene `strom house show` řekne, kolik se přečetlo: celý, jen některé roky nebo strany, nebo část. „Nenašlo
  se“ platí jen pro to, co se přečetlo; pramen, který se neotevřel nebo se přečetl jen zčásti, tak v seznamu zůstane a
  prameny, které přibyly později, zůstávají nové. Držitel nebo obyvatel se zapisuje s roky, nebo s výslovným údajem, že
  roky nejsou známé. Postup také lépe odlišuje přečíslování domů od stěhování. Když nález odjinud odporuje prameni, ve
  kterém se nic nenašlo, zapíše se to k domu a samo se nic znovu nečte. Člověk může nechat jednou přečíst jen ten pramen
  a jen zadané roky (`strom house reread`, jedno sezení agenta); výsledek se zapíše vedle rozporu a dřívější záznam
  zůstane. `--settled yes` označí rozpor za vyřešený, `--settled no` to vezme zpět. Aplikace Strom umí obojí od 3.43.0.
- **Reliéf terénu a snímky z 50. let:** mapa domu v Česku má v aplikaci Strom novou vrstvu, reliéf terénu, na kterém
  mohou být vidět stopy zaniklého domu. U domu s vlastním bodem na mapě může agent uložit výřez reliéfu nebo leteckých
  snímků z 50. let mezi materiály domu (`strom house add look-map A0001 --layer cz-relief`, nebo `cz-ortho-1950`). Je to
  jen vodítko, samo nikdy není důkazem, kde dům stál.
- **Víc otázek jedním čtením:** na jednu knihu často čeká víc úkolů a každý ji četl zvlášť. Se zapnutou volbou *Víc
  otázek jedním čtením* se agent při čtení knihy zeptá i na otázky nejvýš čtyř dalších čekajících úkolů k téže knize a
  letům a každý úkol dostane vlastní výsledek. Snímek bez odpovědi je pro ten úkol nepřečtený a nález se ověří na
  snímku, až na úkol přijde řada. Stejné snímky se kvůli nim nemusí číst znovu; čtení s více otázkami trvá déle a stojí
  víc. Volba je vypnutá, dokud ji nezapne člověk: v menu vedle druhého čtenáře, v aplikaci Strom od 3.43.0, nebo
  příkazem `strom config set read.together on`. Co přináší a co stojí: `strom doc R8.3.8`.
- **Kratší čekání mezi úkoly:** velký výzkum přejde ve `strom run` k dalšímu úkolu mnohem dřív: soubor stromu pro
  aplikaci Strom a úklid se dělají vedle dalšího úkolu a hlášení čtenářů se už po každém úkolu nečtou znovu. Když se ten
  soubor nepodaří zapsat, třeba kvůli plnému disku, řekne to konec běhu.
- **Vše, co agent rozhodl o úkolech, a co bylo v aplikaci zrušeno:** aplikace Strom (od 3.43.0) ukáže po stránkách
  všechna rozhodnutí agenta o úkolech k přehodnocení, ne jen posledních sto. Jde v nich hledat podle slov, osoby nebo
  čísla úkolu a zúžit je podle toho, jak agent rozhodl. `strom task list --review` uvádí jejich skutečný počet. Co bylo
  v aplikaci Strom přidáno a zase zrušeno dřív, než to výzkum zapsal, mohlo s dřívější verzí ve výzkumu zůstat. strom to
  teď jednou dohledá a v *Co čeká* se zeptá, zda to odvolat, nebo ponechat (`strom sync deleted`). Nabízí jen to, co je
  jisté, a nic, co dokládá záznam; odvolané jde vrátit.
- **Archivy, jejichž podmínky nejsou známé:** *Co čeká*, nastavení archivů a `strom doctor` nově říkají, jak strom s
  takovým archivem zachází, odkdy a proč, třeba kvůli jedné knize z výzkumu. Volba zůstává na člověku. U archivu, jehož
  stahovač není dopsaný, to strom řekne. U úkolu, který v archivu čeká na člověka, je napsáno proč: přihlášení, placený
  přístup, ověření, že je u počítače člověk, podmínky archivu, nebo vlastní nastavení.
- **Drobné opravy:** hodnota napsaná v aplikaci, která se shoduje s návrhem agenta, se už neztratí a návrh, který úprava
  předběhla, se ukáže s dnešní hodnotou; jde přijmout i návrh, že neplatí žádná varianta hypotézy; dlouhý název pramene
  z aplikace zůstane celý; výsledek předaného úkolu počká, až strom uloží ostatní práci; balíček výzkumu se před
  rozbalením zkontroluje; o mostu k aplikaci Strom, který na vytíženém počítači teprve nabíhá, strom řekne, že se
  spouští; soubor poslaný z telefonu znovu už neskončí chybou spojení; uzavření sezení už neukončí úkol, který ještě
  čeká na člověka.

## 1.47.0

*28. 12. 2026 · patří k aplikaci Strom 3.42.0.*

- **Úpravy z aplikace Strom:** úprava provedená v aplikaci platí hned, i když údaj dokládá záznam; původní údaj zůstává
  odložený s pramenem a jde vrátit. Otázka zůstává tam, kde výzkum údaj mezitím změnil (po `strom config set sync.edits
  user` platí úprava i tam), u smazaného údaje, který dokládá záznam, a kde nejde poznat, zda byla část údaje odebrána.
  Starší otázky, které by dnes s jistotou nevznikly, se při prvním spuštění po záloze samy uzavřou; vrátí je `strom
  fixes undo app-edits`. Chybí-li v souboru z aplikace naráz přes deset osob a přes desetinu stromu, položí se jedna
  otázka na všechny a do odpovědi se nic neodebere (`strom sync missing`). Název, který rodu dal člověk v aplikaci (od
  3.42.0), zůstává ve výzkumu a aplikace ho dostane i na jiném zařízení; v předaném úkolu není nikdy. Popis pojmenované
  události a vojenské služby se nově posílá do aplikace v poznámce události. Hodnota, kterou zvolil člověk, zůstane
  první i po dalším načtení. Seznamy domů a souborů z aplikace se uchovají a vrátí beze změny (`strom list` je ukáže).
  Při spojení osob zůstane u údaje pramen, který mají obě. Odeslání už neskončí chybou, když čeká otázka na smazaný údaj
  a jeho osoba se mezitím v aplikaci spojila s jinou nebo smazala, a sourozenci vedení v rodině bez známých rodičů se po
  doplnění rodičů přesunou všichni. Co se v aplikaci přidalo, změnilo nebo odebralo a zase vrátilo, než to výzkum stihl
  zapsat, už ve výzkumu nezůstane.
- **Předání úkolů jinému člověku nebo na jiný počítač, a zpět:** `strom task hand T0002 --to "Marie"` zapíše úkol do
  jednoho souboru i s osobami, prameny a snímky, které potřebuje (`--own "notebook"` pro vlastní počítač); do jednoho
  souboru jde předat i víc úkolů nebo celou linii (`strom task hand T0002 T0005`, nebo `strom task hand G0003`). Nejdřív
  se ukáže náhled: co odejde, co zůstane a kde může být ještě jmenovaný někdo žijící. Na druhé straně se nejdřív
  aktualizuje strom (`strom update`), pak `strom unpack` otevře soubor jako malý samostatný výzkum a `strom task return`
  zapíše výsledek do jednoho souboru k odeslání zpět; z více úkolů jde hotové vrátit kdykoli. `strom task accept` před
  zápisem ukáže, co výsledek přináší: co se liší od zdejšího, čeká na rozhodnutí, jen změny z vlastního počítače přijdou
  rovnou, a nic se nemaže. `strom task undo` vrátí celé přijetí; výzkum je pak potřeba v aplikaci Strom znovu načíst,
  než se v ní něco upraví. Dokud výsledek nepřijde, nikdo tu na úkolu nepracuje (`strom task hand T0002 --back` vezme
  úkol zpět). Výsledek může nejdřív posoudit agent (`--review`): porovná ho s výzkumem a se snímky a ke každé položce
  navrhne odpověď s důvodem. *Kdo rozhoduje výsledky předaných úkolů* se nastavuje zvlášť pro vlastní počítač a pro
  jiného člověka: rozhoduje člověk, dokud se nezvolí AI, v terminálu nebo pro jeden výzkum v aplikaci Strom na počítači
  s výzkumem (od 3.42.0). strom pak zapíše jen to, čím si je agent jistý, a zbytek čeká; zda je osoba od jiného člověka
  tatáž jako některá ve stromu, rozhoduje vždy člověk. Aplikace Strom (od 3.42.0) na tomto počítači umí totéž bez
  terminálu, s jedním úkolem i s více, a výsledek jde přijmout i na spárovaném telefonu nebo tabletu. Údaj, pramen a
  hledání říkají, od koho přišly, jen v aplikaci.
- **Ochrana žijících platí i v textech zemřelých:** poznámky, příběhy, svědci a prameny je v souboru GEDCOM ven
  (`strom export gedcom --living`) i v úkolu předaném jinému člověku píší stejně jako jejich záznam; dosud v nich
  zůstávala celá jména. Poznají se i ve výčtu („Jiří a Kateřina Lhotákovi“), pod příjmením partnera a podle křestního
  jména v jiném jazyce. Domácký tvar jména se pozná, jen když je u osoby zapsaný, a samotné křestní jméno zůstává.
- **Úkoly: nejdřív linie, a k přehodnocení je rozhoduje agent:** úkoly mimo linie stojí v Co čeká až za prací na
  liniích, s důvodem jako ve frontě, a počítají se zvlášť („Čeká: 5 + 2 mimo linie“). Hlavní osoba stromu je teď ta, ke
  které vede nejvíc linií, takže ji linie mimo rodinu už nezmění; když se změní, strom to řekne jednou, i s příkazem,
  který novou osobu ponechá natrvalo, a s příkazem, který vrátí dřívější. Když změna ve stromu mohla úkolu vzít smysl,
  agent ho teď sám ponechá, přeformuluje, zahodí nebo sloučí, uvede důvod a každé takové rozhodnutí jde vrátit, ve
  `strom task list --review` i v aplikaci Strom. Člověk dál rozhoduje o vlastních úkolech, o těch, kde si agent není
  jistý, a o návrzích, které už čekají. *Kdo rozhoduje hypotézy a úkoly k přehodnocení* je jedno nastavení: **dřívější
  volba pro hypotézy teď platí i pro úkoly**; po `strom config set hypotheses.decide person` rozhoduje obojí člověk a
  agenta jde znovu zvolit i v aplikaci Strom na počítači s výzkumem (od 3.42.0). `strom run` přehodnotí i jeden nebo dva
  takové úkoly, jakmile ve frontě nic jiného není, a označení zmizí, když se osoba do stromu vrátí nebo se otázka znovu
  otevře.
- **Druhý čtenář snímků:** jiný agent nebo model přečte snímky podruhé, naslepo, a strom porovná obě čtení ve slovech
  a datech, na kterých stojí údaje; kde se liší, ukáže obě a jak rozpor zapsat. Buď každý zápis, ze kterého se
  zapisuje údaj (`always`), nebo jen ty, kde první čtení nechalo pochybnost (`smart`: méně čtení, ale nenajde se každá
  chyba). Výchozí stav je vypnuto; zapnout ho může jen člověk, příkazem `strom agents second`, v průvodci nastavením
  nebo v aplikaci Strom, protože pracuje na předplatné nebo kredit svého účtu. `strom readings` říká, kdo který snímek
  četl, a `strom readings again` založí úkoly na zápisy, které četl jen jeden čtenář.
- **Víc souborů naráz a soubory ukládané ručně:** návrhy třídění přijaté v aplikaci Strom najednou se uloží jedním
  zápisem, za sekundy místo minut; soubor, který uložit nejde, řekne proč a ostatní se uloží (v terminálu `strom input
  save`). `strom task manual` vypíše úkoly, které čekají na soubor uložený z webu: odkaz, složku, čísla snímků a co už
  je uložené; `--all` přidá i ostatní čekající úkoly. Jedno čtení fotky teď může navrhnout název, datum a vazby i
  rámečky osob a domů na ní (`strom material sort --what data,regions`). Se zapnutým nastavením *Rámečky osob a domů
  navržené na fotkách* udělá agent obojí v úkolu, který nové soubory třídí, nejvýš po 12 souborech, místo druhého úkolu
  nad stejnými fotkami. Rámečky zůstávají návrhem, dokud je člověk nepřijme, a osoba se navrhuje jen podle toho, koho
  se fotka týká, nikdy podle tváře. Zpět vrátí soubor do původního stavu a co mezitím někdo změnil ručně, zůstane.
- **Méně otázek: archivy a samostatná práce:** na archiv, o kterém nikdo nerozhodl, se strom už předem neptá: jde tam
  výchozí cestou (pomalu, přes prohlížeč agenta, nebo ručně) a řekne to. Když pomalou cestu zastaví pravidla archivu
  nebo jeho kontrola, zda je u počítače člověk, pokračuje strom sám přes prohlížeč. Když může pomoct jen člověk
  (připojit prohlížeč, přihlásit se, projít kontrolou, povolit stahování), čeká jedna otázka za celý archiv a jeho
  úkoly se potom samy vrátí. Na archiv, kde to jde jen ručně, se strom neptá, a archiv, který stromu odepřel přístup,
  nechá být. Dřívější rozhodnutí platí dál; po `strom config set archive.way ask` se strom ptá na každý archiv jako
  dosud, s `manual` zůstanou všechny na ruční uložení. Cesta k archivu jde nastavit i v aplikaci Strom (od 3.42.0), u
  jednoho archivu nebo u všech, o kterých nikdo nerozhodl; je u ní vidět, co říká sám archiv a kolik úkolů na něj čeká.
  Telefon a tablet ji mohou jen zpřísnit. U archivu, kde to jde jen ručně, teď strom odmítne `strom allow archive
  <host> --way slow` i `--way browser`. `strom config set run.gate off` vypne podmínku samostatné práce natrvalo: práce
  spuštěná z aplikace Strom začne hned a spotřebu agenta nic nehlídá. Nastavit to může jen člověk v terminálu. Víc běhů
  v jednom rodokmenu naráz jde povolit odkazem z aplikace, který se zeptá v terminálu; telefon ani agent počet nikdy
  nezvýší.
- **Drobné opravy:** `strom house funds` znovu najde archivní fondy obce, na nové adrese národního katalogu archivů
  (archiv.gov.cz), a když katalog seznam nevydá, řekne to, místo aby tvrdil, že obec žádný fond nejmenuje; agent, který
  čte snímky nebo posuzuje výsledek, skončí spolu se stromem, který ho spustil, i když se jeho terminál zavře; `strom
  doctor` je pro člověka a agent v sezení se to hned dozví; `strom app --live` řekne, že aplikace Strom výzkum sleduje,
  až když se opravdu spojí, a `strom live` ukáže, kdy se aplikace naposledy ozvala; most k aplikaci Strom u velkého
  výzkumu méně zatěžuje procesor, aplikaci odpovídá dřív, a když skončí hned po startu, zase se spustí; Codexu jako
  čtenáři snímků se už neodmítá zápis zprávy; když služba druhému čtenáři odmítne model, strom to řekne; na pomalý
  archiv se čeká, dokud posílá, a o useknutý snímek se požádá ještě jednou; kontrola, která ve `strom doctor` selže, se
  ohlásí a ostatní doběhnou; seznamy drží pořadí podle čísel i nad 9999; na macOS strom pozná složku s diakritikou v
  názvu, i když od systému nedostane jazyk; `strom ask` se už neptá na důvěru ke složce s kódem stromu: agent ji smí jen
  číst; výřezy snímků nad 2 GB se uklízejí i za běhu agentů a potřebný výřez se udělá znovu; zvolený terminál, který
  neodpovídá, se zkusí ještě jednou; menu říká, kolik místa na disku jde uvolnit, jednou za sedm dní, ne při každém
  otevření (v *Nastavení → Údržba* je to vidět vždy).

## 1.46.0

*24. 12. 2026 · patří k aplikaci Strom 3.41.0.*

- **Smazáno v aplikaci Strom:** co se smaže v aplikaci Strom (údaj, osoba, dítě nebo partner z páru, kmotr či
  svědek, kontakt, titul, umístění v prameni, datum souboru, údaj o domě, poloha místa), odvolá se i ve výzkumu a
  historie zůstává. Na to, co dokládá záznam, co výzkum mezitím změnil nebo co okno možná nikdy nemělo, se výzkum
  zeptá v Co čeká, stejně jako na každý smazaný přepis, stranu nebo citaci. Vše jde vrátit; osoby spojené v
  aplikaci v jednu se za smazané nepovažují. S osobou, která měla partnera a neměla s ním děti, se odvolá i jejich
  svatba a rozvod; dokládá-li je záznam, výzkum se nejdřív zeptá. Pramen, který nikdo necituje, ve výzkumu zůstane
  a strom to řekne.
- **Smazáno dříve:** co se v aplikaci Strom smazalo před touto verzí a výzkum to jen poznamenal, je celé vypsané v
  Co čeká: odvolat vybrané, nebo ponechat vše (`strom sync deleted`, i z aplikace Strom); rozhodnutí jde vrátit.
- **Vráceno přes Zpět:** co se v aplikaci Strom smaže, odešle a pak vrátí, vrátí se i do výzkumu: poznámky, jména i
  celé osoby s rodinou. Otázka na smazání se pak sama uzavře. Vrátí se přesně totéž: stejná narození, svatby,
  prameny, poznámky, jména, seznamy i pořadí dětí. Otázka rozhodnutá pro jednu stranu, pak slovy a pak pro druhou
  stranu vrátí vše, nebo řekne, proč to nejde. Vrátí se i pramen odebraný od jména nebo páru, také když týž pramen
  cituje událost.
- **Dvě okna jednoho stromu:** starší okno aplikace Strom už nepřepíše novější hodnotu bez otázky, obě hodnoty
  čekají na rozhodnutí; co jedno okno přidalo a druhé nikdy nenačetlo, se neodvolá, a soubor odebraný v jednom
  prohlížeči se už nevrátí z druhého. Co bylo smazáno a potvrzeno, se už nevrátí z jiného prohlížeče, který to má
  jen z dřívějška.
- **Úpravy z aplikace Strom:** text připsaný na konec dlouhé poznámky se dostane do výzkumu a nová událost přinese
  i svou poznámku (pohřeb, exhumace). Změna, kterou odeslání nezapsalo, se s dalším zkusí znovu. Úprava nebo
  odebrání podrobnosti se dostane ke správné události: k jednomu ze dvou pohřbů, k vojenské službě, ke křtu
  dospělého. Odeslání neupraveného stromu už nepřidá poznámku k prameni, který cituje jen pár nebo jméno, a neptá
  se na údaje, které aplikace drží v jiné podobě, třeba odchod do důchodu. Dvě události téhož druhu (dva pohřby,
  dvě bydliště) si nechají každá svůj den, místo, dům i prameny, i když se jejich dny prohodí nebo se jedna ze dvou
  stejných smaže. Událost přidaná vedle upravené nebo smazané téhož druhu se zapíše vždy, stejně jako poznámka
  připsaná k povolání. Událost smazaná a zapsaná znovu stejně se vrátí, jak byla, a spojení dvou záznamů jedné
  osoby už nezapíše jejich stejnou událost dvakrát. Velký výzkum přijímá úpravy více než dvakrát rychleji.
- **Běh, který pokračuje:** `strom run` pokračuje, i když zadání jednoho úkolu nejde připravit: úkol se odloží s
  důvodem a vezme se další; po třech za sebou běh skončí a tyto úkoly se vrátí do fronty. Vyprávění o rozporu nebo
  hypotéze už běh nezastaví, když jsou zapnuté dějiny míst.
- **Dva údaje se stejným číslem:** číslo údaje patří jen jednomu údaji, i po přerušeném zápisu; výzkum, který
  takovou dvojici už má, opraví `strom fixes run fact-numbers` a oba údaje si nechají své prameny.
- **Přepnutí rodokmenu:** nabídka i rozhovor pokračují v rodokmenu založeném nebo vybraném v nabídce, i když se
  strom spustil ze složky jiného rodokmenu; `strom trees use` řekne, když ve složce dál platí její rodokmen.
  Oprava: `strom fixes undo image-pages` vrátí první adresu i po dvou kolech. Přijetí návrhu nového znění úkolu
  delšího než 500 znaků už neskončí chybou: uloží se celý text. `strom doctor` už nespadne, když jméno čeká na
  rozhodnutí, jak je jisté, a dvě spojené osoby si ponechají, jak jisté jejich stejné jméno je.

## 1.45.0

*22. 12. 2026 · patří k aplikaci Strom 3.40.0.*

- **Odpovědi:** balení historie výzkumu ustoupí zápisu, takže odpověď z aplikace Strom už na něj nečeká minuty;
  aplikace Strom i telefon opravují odpověď z jejího celého znění, ne jen ze začátku ukázaného v seznamu;
  zápis aplikace Strom, který přijde, když výzkum drží jiný její zápis, na něj počká a zapíše se na řadě, v pořadí, v
  jakém přišly.
- **Přehlednější Co čeká:** otázka k místu uvádí své osoby a roky zvlášť; úkol pro agenta říká přímo u položky, kde
  hledat a kdy je hotový; řádek úrovně archivu říká už jen od kdy, proč a kdy byla ověřena.
- **Pojmenovaní čtenáři:** sezení čtenářů skenů nesou název výzkumu, slovo čtenář a to, co čtou, místo sezení bez
  názvu v aplikaci agenta.
- **Kontroly jako v aplikaci Strom:** `strom check` dělá kontroly stromu aplikace Strom: alternativní narození nebo
  úmrtí s jiným datem, sourozenci stejného jména, děti matky narozené příliš blízko; manželka s příjmením manžela bez
  otce je tip ukázaný zvlášť, nikdy varování; exhumace není událost po smrti, ať je pojmenovaná v kterémkoli jazyce
  aplikace Strom nebo bez typu.
- **Rozhodnutí do údaje:** hodnotu, kterou rozhodnutý rozpor zvolil, zapíše do údaje člověk (`strom conflict apply`,
  i z aplikace Strom); stará hodnota zůstává v historii údaje.
- **Domy:** historie domu se zkoumá pro dobu, kdy v něm žila rodina, a dá se posunout o jednoho držitele dál do
  minulosti nebo do budoucnosti (`strom house extend`, i z aplikace Strom). Lidé z historie domu, kteří nejsou ve
  stromu, nalezení podle příjmení nebo zapsaní agentem ze záznamu, jsou hypotézy, o kterých rozhoduje jen člověk;
  jejich dovýzkum je samostatný úkol a rodinu lze hledat i v už hotové historii (`strom house family`), podle jména
  obyvatele před tím, co o něm říká záznam, i podle tvarů příjmení, které člověk spojil v jednu rodinu. Držitel nebo
  obyvatel, který už ve stromu je, se propojí s touto osobou a nestane se možnou rodinou: samočinně tam, kde jméno s
  manželem či manželkou nebo s údajem osoby v tomto domě sedí na jedinou osobu (jen podle jména, obce a let je osoba
  nabídnuta jako kandidát), nebo ručně, i z aplikace Strom, a ruční propojení strom nikdy nezmění; už hotové historie
  opraví `strom fixes run house-people` a `strom fixes undo house-people` opravu vrátí. Dům vyžádaný z okna Domy
  aplikace Strom jde na začátek fronty nebo počká, až na něj přijde řada, a může si přinést obec ze svých údajů; dům,
  jehož polohu nelze dohledat, dostane jeden úkol k ručnímu určení; čekající dům ukazuje své pořadí ve frontě. Opravy:
  bod domu, který výzkum už má, se při synchronizaci znovu nenabízí; úkol z přijatého nálezu kontroly domů se počítá k
  domům; dům se pozná podle celého místa a stát se nikdy nebere za obec.
- **Prameny u svého snímku:** pramen čtený ze skenu vede na snímek, na kterém je jeho zápis, ne na celou knihu, i u
  starších pramenů (`strom fixes image-pages`); seznam snímků knihy se zapíše jednou z její stránky v archivu v
  prohlížeči agenta (`strom recordset pages`), nebo bez prohlížeče od konektoru archivu, který umí najít každý snímek
  knihy (`strom recordset pages --connector`, po každé knize vypíše průběh); kde odkaz archivu na snímek plyne z
  adresy knihy (SOA Praha, SOA Třeboň, Landesarchiv Berlin), bez seznamu i bez agenta; také prameny bez vlastní
  adresy, podle adresy jejich knihy, a nové prameny rovnou.
- **Další náhledy:** materiály GIF, BMP a TIFF (i faxové skeny) mají náhled, WebP tam, kde je systém umí převést;
  materiál bez náhledu ukáže v aplikaci Strom svou ikonu.

## 1.44.0

*19. 12. 2026 · patří k aplikaci Strom 3.39.0.*

- **Seznamy a odpovědi z aplikace Strom:** seznam zadaný v aplikaci Strom slovy se stane úkolem výzkumu: agent seznam
  naplní, u každé osoby s důvodem a pramenem, seznam jde dál upravovat ručně a osoba ručně odebraná se nikdy nevrátí
  (`strom list`); seznam zadává jen člověk, nikdy agent. Na žádost člověka agent napíše popis seznamu – nadpisy, body a obrázky jeho
  osob z materiálu (`strom list describe`). Odpověď napsaná v aplikaci Strom k úkolu, který na ni čeká (dotaz rodině, upřesnění,
  na co úkol čeká), jde ve frontě jako první a úkol ji ukazuje jako odpovězenou; dokud ji agent nezpracuje, jde opravit
  nebo vzít zpět.
- **Navržené linie:** výzkum navrhuje nové linie podle samotného stromu – předky bez rodičů, kteří ještě nejsou v žádné
  linii, a větev, která narostla mimo všechny linie (`strom research suggest`). Zavřený návrh se vrátí, jen když jeho
  větev opravdu narostla; aplikace Strom ukazuje návrhy v Liniích.
- **Přehodnocení úkolů a kontrola stromu vedle běžícího výzkumu:** po změně ve stromu – rozhodnuté hypotéze, vyřešeném
  rozporu, sloučených nebo odebraných osobách – se otevřené úkoly, kterých se týká, označí k přehodnocení
  (`strom task review`); agent jen navrhuje každý ponechat, přeformulovat, sloučit nebo zrušit, rozhodnutí zůstává člověku, i v
  aplikaci Strom, s možností vrátit. Hypotéza rozhodnutá agentem sama přesune dítě do rodiny, kterou rozhodnutí určí,
  a Co čeká nabízí vrátit ho zpět (`strom hypothesis move`).
  Kontrola stromu spuštěná hned se rozběhne vedle běhů, které už pracují,
  když to dovolí limit souběžných běhů; kontrola vrácená nedokončená při časovém limitu pokračuje v témže běhu, nejvýš
  do svého odhadu a ještě jedné session.
  Odhad kontroly už výzkum nedrží, takže kontrola spuštěná z aplikace Strom se rozběhne napoprvé.
  Kontrola zadaná z aplikace Strom se zapíše hned, její vestavěná část následuje. Nálezy kontroly přijaté jako další
  (`strom audit accept --next`, i z aplikace Strom) dají své úkoly na začátek fronty v zadaném pořadí.
- **Obrázek domu:** strom hledá obrázky každého domu ve volných zdrojích v jeho okolí – ve svobodné sbírce médií, mezi
  památkově chráněnými stavbami znalostní báze a ve starých volných obrázcích jeho obce – a přidá pohled vyříznutý
  z ortofotomapy. Obrázek, který ukazuje přímo ten dům, se převezme do materiálů domu s autorem, licencí a odkazem na
  původní zdroj (`strom house add look-picture`), pohled na celou ves zůstává odkazem, obrázky nalezené dřív se
  převezmou na vyžádání (`strom house picture`) a aplikace Strom z nich udělá portrét domu. Dům bez obrázku dostane
  úkol obrázek dohledat a snímek z panoramatu čeká jako úkol pro člověka. Obrázek bez volné licence se převezme jen
  tam, kde to výzkum dovolí, a jen pro soukromé použití.
- **Kde dům stojí:** obrázek domu se hledá, až když je známo, kde dům stojí; domy jedné obce dostanou jeden úkol na
  určení polohy s adresáři, plány, katastrem a starými mapami, s domy téže ulice, které už polohu mají, a
  s přejmenováními a přečíslováními ulic v obci (`strom house add street`). Dům, jehož polohu nejde určit, se tak
  zapíše (`strom house add location --none`) a hledání jeho obrázku se uzavře bez session agenta, dokud se nenajde
  něco nového. Domy celé obce jde zadat najednou – kde stojí, jejich historii i vyprávění – z aplikace
  Strom nebo `strom house locate --town`, nejdřív s náhledem, co to obnáší, a bez zápisu před souhlasem; polohu domu,
  jehož historie čeká, dohledá ta historie, ne samostatný úkol.
  Kostra domů obce projde knihy jejích dějin podle názvu, historický místopisný slovník a adresář
  své doby; strom vyhledá archivní fondy, které obec jmenují, v národním katalogu – každý s archivem, číslem
  a přístupností (`strom house funds --town`) – a co je jen v badatelně, třeba pozemkové knihy 20. století, se zapíše
  i s fondem. Staré obrázky se už nehledají ve zdroji, který neuvádí jejich licenci.
- **Rámečky na fotkách:** osoby – hlava nebo celá postava – a domy jde na fotkách materiálu orámovat v aplikaci Strom,
  i dotykem na telefonu, nebo přes `strom input regions`. Na pokyn najít osoby a domy na fotce navrhne rámečky agent
  a každý se na fotce potvrdí, nebo zahodí; koho osoba ukazuje, navrhne jen podle souvislostí fotky, nikdy podle
  obličeje. Po povolení v nastavení dostane takové hledání sám každý soubor roztříděný jako fotka. Když aplikace Strom
  pošle jinou pracovní kopii fotky, rámečky se označí ke kontrole, nikdy se neposunou.
  Rámeček se zapíše hned, i když agent právě zavírá svou session.
- **Dvě příjmení a úpravy z aplikace Strom:** jméno po sňatku se dá ukazovat jako jedno úřední jméno s oběma
  příjmeními, nejdřív tím po sňatku a za ním rodným (`strom name primary … --both`); obě jména zůstávají ve výzkumu
  zvlášť a soubor GEDCOM i aplikace Strom tu volbu nesou oběma směry.
  Místo nebo údaj opravený v aplikaci Strom jen ve velkých a malých písmenech se
  zapíše jako úprava; odeslání z aplikace Strom už nesmaže ořezy portrétů, které aplikace nemohla mít, a ořezy smazané
  dřívějším odesláním se po aktualizaci jednou samy vrátí, předtím se výzkum zazálohuje.
  Odeslání z aplikace Strom se zapisuje na pozadí: aplikace hned ví, že se posílá, a když se nezapíše, dozví se proč.
  Poznámka odstraněná v aplikaci Strom – u osoby, páru, události nebo účastníka – a další jméno odstraněné tam se
  stáhnou i ve výzkumu, s historií (`strom note restore` a `strom name restore` je vrátí); poznámka přepsaná v aplikaci
  je oprava, nikdy druhá poznámka vedle ní. Co výzkum od té doby změnil nebo co synchronizace agenta najde
  u uživatelových údajů, se nestáhne: odeslání to řekne i s příkazem, nikdy „nic nového“.
  Vyprávění, poznámka materiálu a autor a archiv pramene napsané nebo odebrané v aplikaci Strom přijdou do výzkumu s
  jejím odesláním také, s předchozím zněním v historii (`strom story restore`, `strom note restore`); co se změnilo na
  obou stranách, zůstane na výběr. Vyprávění, které do agentovy synchronizace přinese soubor, se zapíše jako koncept
  ke schválení, a pramen může mít autora (`strom source edit --author`).
- **Drobné opravy:** agent si ve své session už nevyžaduje celý přehled před každým příkazem; nastavení gitu výzkumu,
  která by spustila program, se odmítnou s vysvětlením; u fotky přiřazené k osobě se už znovu nezjišťuje, koho
  ukazuje; oprava odpovědi bez očekávané hodnoty řekne, co chybí; údaj ověřený proti originálům se k ověření znovu
  nabídne, jen když přibude nový originál, a „přečíst znovu“ se nenabídne modelem, který jeho zápisy už četl. Rada pro
  nový kontext po skončení session jmenuje linii výzkumu, aby se pokračovalo tou samou. Na Windows se most, jehož
  číslo procesu po restartu převzal jiný program, pozná a spustí znovu a `strom live stop` jiný program nikdy
  neukončí. Starý zámek gitu se uvolní i po skončeném gitu jiného programu. Vazba dítěte, kterou výzkum nezná, se po
  načtení stromu z aplikace Strom už nehlásí jako nezapsaná změna. Odkaz z aplikace Strom najde i výzkum mimo složku
  rodokmenů: strom si ho zapamatuje a `strom doctor` na dosud nezapamatovaný upozorní. Na Windows zůstane okno odkazu,
  který skončí chybou, otevřené a `strom live` je rychlejší.
  Úkol čekající na snímky archivu, na které se už žádný dotaz neptá, se vrátí do fronty.
  Soubor materiálu jde označit „netřídit“ (`strom input edit --no-sort`) a soubor domu už nečeká na roztřídění.
  Oprava po aktualizaci proběhne jen se zálohou, která její výzkum obsahuje. Hlášení problému (`strom error`) skryje
  v poznámce celá data a telefonní čísla. `strom query --years` najde rok uvnitř rozpětí OD–DO a rozpětí MEZI–A
  přesahující zadané roky jen jako „možná“; najde předky všech generací a `--count` je rychlý.
  Když podmínka samostatné práce teď nespouští práci spuštěnou ručně, jde ji spustit bez dotazu (Nastavení →
  Samostatná práce agenta, nebo `strom config set run.gate.anyway start`); práce, která běží sama, dál čeká a strop
  se nikdy nepřekročí. Každý text seznamu z aplikace Strom se bere bez znaků, které by obrátily jeho slova.

## 1.43.0

*12. 12. 2026 · patří k aplikaci Strom 3.38.0.*

- **Windows – strom z prostředí agenta:** agent na Windows spouští strom z Git Bash, kde je; z PowerShellu nebo cmd jde
  text přes soubor (`strom --args-file`), takže se žádný znak citovaného textu nečte jako příkaz. Hlídání výzkumu
  odmítne strom přes cmd.exe s takovými znaky a řekne cestu přes soubor.
- **Spárování aplikace Strom:** okno s kódem pro spárování zavřené bez kódu už neblokuje další pokus: když se aplikace
  zeptá znovu, ukáže se nový kód v novém okně.
- **Windows – složky a soubory:** složky, soubory a okno terminálu při předání se otevírají bez cmd.exe, takže název
  s `%` nebo `&` otevře přesně to, co jmenuje; okno terminálu zůstane otevřené i po skončení stromu a při uzamčeném
  PowerShellu je otevře Průzkumník.
- **Fronta v aplikaci Strom:** mnoho úkolů najednou – další, poslední, zpět do běžného pořadí, odložit, vzdát nebo
  probudit – a změna vrácená přesně, jak byla; seznam filtrovaný podle více druhů a zdrojů zároveň a úkol nalezený
  podle svého místa ve frontě (`12` nebo `#12`).
- **Volba agenta, modelu a důkladnosti:** aplikace Strom ukáže každého agenta s jeho modely a důkladnostmi (i proč
  tu běžet nemůže) a nastaví je pro strom nebo pro jeden výzkum; `strom run --model` a `--effort` platí jen pro tento
  běh. Model, který agent odmítne, běh zastaví, s vlastními slovy agenta.
- **Čtenáři pod Codexem:** čtenáři skenů se spouštějí mimo sandbox Codexu, takže slepé druhé čtení při revizi proběhne
  i bez plných oprávnění.
- **Velký výzkum:** první stav po spuštění mostu a strom pro aplikaci po změně jsou rychlejší; zámek, který zanechal
  git skončený v půli, uvolní další zápis po 10 minutách, bez `strom repair`.
- **Bezpečnost:** čtenáři a strom, který spouštějí, nečtou nic, co zapsal sandbox agenta, a výzkum, jehož nastavení
  gitu by spustilo program, je odmítnut i s cestou k nápravě.

## 1.42.0

*8. 12. 2026 · patří k aplikaci Strom 3.37.0.*

- **Domy z aplikace Strom:** `strom intake` rodokmenu z aplikace Strom (GEDCOM i JSON) převezme domy, které tam lidé
  dostali, jako údaje od člověka; `strom sync` je ponechá a vrátí – i se spojením domů v jeden a jejich odlišením, bodem
  člověka na mapě a skrytou polohou. Přečíslování na dům odlišený se znovu nenavrhuje. Nové údaje domu dostane aplikace
  Strom od verze 3.37.0; starší dostane domy jako dosud.
  Ve dvou oknech aplikace `strom sync` porovná, co aplikace říká o domě, s kopií, kterou dostala: okno, které na domě nic
  nezměnilo, nikdy nevrátí, co člověk změnil v jiném. `strom house show` řekne, kdo dům pojmenoval (člověk, import),
  které domy jsou s ním spojené a které od něj odlišené.
- **Dějiny podle plánu člověka:** `strom history plan` zařadí do fronty dějiny regionu, jeho neprohledané roky nebo
  místa – i na její začátek, nebo k novému hledání; s `experiments.historyMode planned` se hledá jen naplánované. Úkol,
  který člověk zahodil, se sám znovu nezaloží; plánovat a zahazovat umí i aplikace Strom a u regionu a místa vidí jeho
  úkoly, zahozené úkoly a rodokmeny, ve kterých je.
- **Víc událostí najednou:** `strom history delete`, `restore`, `hide` a `show` berou víc událostí, celý region nebo
  místo (`--region`, `--place`, `restore --all`), i z aplikace Strom; dějiny místa z aplikace se naplánují hned a dějiny
  všech míst postupně tam jde zapnout pro jeden výzkum. Celý region nebo místo se smaže až po otázce; bez terminálu,
  kde by se zeptat šlo, jen s `--yes`.
- **Dokumenty v iCloudu na Macu:** výzkum v Dokumentech, které uchovává iCloud a jejichž soubory jsou jen online, už
  nenechá strom čekat beze slova: pomalý git se po pár sekundách ohlásí a git, který jen čte, se po dvou minutách zastaví,
  `strom doctor` řekne, že složku uchovává iCloud, a nastavení navrhne složku mimo něj.
  Ani limit archivu vyčerpaný na víc než čtvrt hodiny už výzkum nezastaví: `strom fetch` hned řekne hotový příkaz,
  který snímky stáhne na pozadí, a agent mezitím pracuje dál. Na ty snímky se mezitím nečeká a `strom run` se k úkolu
  vrátí, až dorazí. Ani hledání v katalogu archivu v sezení už na jeho limit nečeká.
- **Úkol vlastními slovy:** pokyn jako „zpracovat tyto soubory, osoby doplnit do stromu“ se soubory materiálu, kterých
  se týká, z aplikace Strom nebo `strom task add "…" --instruction --material I…`; ve frontě jde hned za úkol, na kterém
  se pracuje, agent na něm jen doplňuje (nic z výzkumu se nepřepíše ani neodebere) a `strom task show` vypíše, co změnil.
  Jeho změny vrací jen člověk, celé najednou (`strom task undo`), a jen dokud na ně nic nenavázalo. Odmítnuté vrácení
  řekne každou změnu, která na ně navázala, v jazyce výzkumu a zda byla zapsána v aplikaci Strom, nebo v terminálu.
- **Zapnutí z aplikace Strom:** výzkum, který aplikace ukazuje jako vypnutý, se zapne přímo z ní – i po `strom live stop`,
  kdy most naběhne na nové adrese a ta přijde do okna aplikace. Po startu mostu dostane aplikace stav velkého výzkumu
  dřív, už nečeká za obdobími Deníku, o která si řekla předtím.
- **Doporučená hloubka uvažování medium:** průvodce nastavením a `strom config` navrhují nejdřív `medium`, i pro čtení
  pramenů: v testu se s ní staré rukopisy četly stejně dobře jako s `high`, za zhruba tři čtvrtiny ceny a dvě třetiny
  času. Už uložená hloubka zůstává, jak je. Remote Control se popisuje tak, jak funguje: jen v rozhovoru
  (`strom chat`, `strom run --interactive`); `strom run`, kde agent pracuje o samotě, ho už nepředává – takové sezení
  se na telefonu stejně nikdy neukázalo. Na Windows se agent nainstalovaný přes npm spouští přímo, jeho slova projdou,
  jak jsou, a cmd.exe je nikdy nezmění.
- **Rozhodování v aplikaci Strom na tomto počítači:** aplikaci jde spárovat s výzkumem kódem, který ukáže okno systému;
  potom rozhoduje rozpor úpravy podle strany (i rodičů dítěte a odebrané osoby), hypotézu i víc najednou, každé s
  důvodem, bez terminálu – zapsané stejně jako `strom conflict resolve` a `strom hypothesis decide`. Co mezitím
  rozhodl někdo jinde, se řekne i s tím, kdo a kdy; program s adresou mostu bez spárování nerozhodne nic.
  `strom phone list` spárování ukáže a `strom phone remove dv_…` ho zruší. Funguje od aplikace Strom 3.37.0.
  Rozpor pramenů se tam rozhoduje také, na tomto počítači i na spárovaném zařízení: výběrem tvrzení nebo vlastním
  závěrem člověka, vždy s jeho důvodem a po jednom, zapsané stejně jako `strom conflict resolve`; údaj člověka se tím
  nikdy nezmění a tvrzení změněná mezitím se ukážou, jak jsou teď. Na Windows se okno s kódem ke spárování ukáže i ve
  Windows PowerShell 5.1, jeho slova čitelně v jazyce Windows, a okno, které nečekaně skončí, spárování hned ukončí místo deseti minut čekání.
  Stránku, kterou agent nevidí, člověk ověří přímo v aplikaci
  spárované s výzkumem – funguje, jen k prohlížení nebo nefunguje, s poznámkou – na tomto počítači i na zařízení
  domácí sítě; zapíše se jako `strom task wake T… --check` (i se jménem zařízení). Co se mezitím změnilo jinde, se
  nezapíše. Aplikace také vidí, jestli je ještě spárovaná, a spárování může sama zrušit; odložený soubor knihy se už
  nepočítá jako „jen v terminálu“, protože ho vyřídí i aplikace. Rozpor o osobě v Co čeká říká, o koho jde, i hodnoty
  obou stran, a rozhodnutí bez důvodu má na počítači i na zařízení stejnou větu.

## 1.41.0

*4. 12. 2026 · patří k aplikaci Strom 3.36.0.*

- **Rodokmen rozšířený pro výzkum:** `strom export gedcom --person <kdo> --extended` přidá k rodokmenu osoby každou
  rodinu mimo strom, kterou by otevřená hypotéza napojila na někoho z něj, celou, se stopou toho napojení: hypotéza jako
  poznámka na obou stranách (a značky, které čte aplikace Strom); bez úkolů, čekání a pracovních poznámek. Žijící jsou
  chránění jako ve zbytku souboru, i v textech hypotéz.
- **Převzetí otevřených hypotéz:** `strom intake` rodokmenu rozšířeného pro výzkum – z aplikace Strom i z exportu jiného
  výzkumu – přinese jeho otevřené hypotézy jako otevřené hypotézy o lidech, se kterými přišly; znovu převzatý soubor
  druhou nezaloží. Otázka delší, než hypotéza pojme, se zkrátí po celých znacích a celý text zůstane v poznámce
  hypotézy.
- **Dva výzkumy čtou zároveň:** dva výzkumy, které týž den čtou tutéž knihu, mají každý svou složku čtenáře – jedno
  čtení už druhému nic nesmaže.
- **Hledání seskupené podle typu:** `strom find` ukáže nalezené ve skupinách podle typu (lidé první), u každého pole,
  ve kterém text stojí; víc typů najednou (`--type person,house`), text v uvozovkách se najde přesně, jak je napsaný.
  Když text mají i soubory výzkumu, konec to řekne a nabídne `strom grep`.
- **Nejdřív lidé toho jména:** `strom find "<jméno>" --type person` vypíše lidi s tím jménem – i ve variantě jména –
  před těmi, kdo ho mají jen v příběhu či poznámce; agent, který hledá jméno přečtené na podkladu zaslaném k lidem,
  hledá jen mezi lidmi.
- **Aplikace hledá ve výzkumu:** hledání aplikace Strom sahá přes most i do výzkumu – rychle i ve velkém výzkumu a most
  mezitím dál odpovídá.
- **Žijící chránění v souboru ven:** `strom export gedcom --out` mimo složku výzkumu chrání žijící výchozím režimem
  Iniciály, jako výstupy aplikace Strom; všechny jejich údaje jen s `--living full` a `strom config get gedcom.living`
  ukáže, co platí. V Iniciálách svazek dvou žijících nenese rok.

## 1.40.0

*2. 12. 2026 · patří k aplikaci Strom 3.35.0.*

- **Domy a deník:** `strom diary` vypráví i o domech: u každého sezení domy, na kterých pracovalo, a co o nich zapsalo,
  u každého dne jeho domy v počtech i ve větách o tom, co se našlo; hledání v deníku najde dům podle čísla, jména, obce
  a položek. Podoba domu, o kterou byla po jeho historii žádost, je na řadě hned také, na místě historie. Adresa z
  aplikace Strom „dom nr 31“, „No 31“ nebo „№ 31“ je dům 31, nikdy samostatný dům vedle něj. Seznam domů říká u každého
  domu stav vyprávění a podoby – schválené, koncept, není známo, nebo úkol na cestě – pro aplikaci Strom (i `strom house
  list --json`). Výsledek sezení v deníku je to, co říkají jeho hledání, přidané osoby zvlášť: „Přidáno do stromu: …“.
- **Aplikace Strom a zařízení:** telefon nebo tablet připojený přes aplikaci Strom pracuje s domy a úkol odloží, vzdá
  nebo vrátí, jako to dělá počítač; běh jde ukončit hned – agent zapíše, co našel – z obou, nejen po dokončení úkolu.
  Telefon spárovaný starou stránkou telefonu odešle fotky, které drží, a přejde do aplikace Strom, jejíž kopie pro
  zařízení se obnoví hned, jak vyjde nová verze aplikace Strom. Most výzkumu (`strom live`) v klidu skoro nezatěžuje
  počítač a sám skončí po 2 hodinách bez práce (`live.idleMinutes`, výchozí 120); úkol zapsaný chvíli po commitu i
  rozhodnutí o nálezech kontroly stromu se v aplikaci ukážou hned. „Ověřit údaje“ čte i jméno osoby, se zápisem narození
  nebo křtu, a znovu požádáno bez nových pramenů nic nezaloží (`strom verify facts --again` je přečte znovu).
- **Rodokmen osoby v souboru:** `strom export gedcom --person <kdo> --out <soubor>` zapíše výřez „Rodokmenu osoby“
  aplikace Strom – předky, potomky, sourozence, potomky předků do `--depth`, partnery – otevřený na osobě, mimo výzkum a
  s ničím z něj nesvázaný; žijící chránění, `--for-self` ponechá domácnost osoby celou. `--living omit` (i nastavení
  `gedcom.living omit`) vynechá žijící úplně, jako „Vynechat žijící“ v aplikaci Strom; export řekne, kolik žijících
  který soubor nese a jak.
- **Snímky ukládané ručně:** když snímky čekají na ruční uložení, strom řekne jediný krok, po kterém by je agent uložil
  sám (rozšíření prohlížeče, oprávnění, nebo jiný agent), v Co čeká, `strom doctor` i aplikaci Strom; rozsah snímků přes
  prohlížeč agenta je pryč: snímky ukládají dávky. Kde archiv nabízí celou knihu najednou (jeden ZIP po přihlášení),
  řeknou `strom task books`, Co čeká i aplikace Strom, jak ji získat; zda je kniha ke stažení celá, přepíná jen člověk
  (`strom task books whole`) a její ZIP uložený do složky knihy ve schránce se bezpečně rozbalí. Na Windows bere strom,
  co prohlížeč uložil, ze složky Stažené soubory, kterou určuje systém; `browser.downloads` nastavuje jen člověk.
- **Snímky příliš slabé ke čtení:** když je kopie snímku pro přečtení zápisu příliš slabá, agent si zápis sám přiblíží
  ve svém prohlížeči a uloží jen tu část, ostrou jako snímek archivu (`strom media save --crop`), dřív než o ostřejší
  sken požádá. Čekání na snímky, které výzkum už má, čeká na jejich ostřejší kopii a probudí ho nová kopie nebo její
  část – ze schránky, z aplikace Strom i z prohlížeče agenta; úkoly, které starší verze nechala viset, se jednou samy
  opraví, napřed se výzkum zálohuje. V názvu souboru se číslo stejné ve všech názvech složky (signatura, inventární
  číslo, roky) nikdy nebere jako číslo snímku a přednost má čítač s nulami na konci: `…_sign_323_inv_…_1784_…_0297.jpg`
  je snímek 297.
- **Nápověda Stromu v rozhovoru:** `strom ask` otevře rozhovor s vlastním agentem, který odpovídá na otázky o Stromu z
  dokumentace, kterou strom nese, z nápovědy příkazů, ze stavu stromu a z kódu nainstalované verze – a nic nemění. Chyba
  bez vlastní cesty dál nabídne `strom ask --error <kód>`; `strom doc <kód>` řekne, co hláška znamená, co dělat a
  pravidla k ní.
- **Archivy:** archivy českého a slovenského státu na gov.cz každý zvlášť – záznam jednoho archivu nikdy nedrží knihy
  jiného. Stránky Martin-Opitz-Bibliothek se otevírají po jedné a pomalu, jak žádá jeho odpověď z 30. listopadu, a
  odpověď se cituje s trvalým odkazem. ARchiv ONline Východočeských archivů podle jeho odpovědi z 1. prosince: kniha se
  stahuje celá, kde to jde, a každá citace uvádí signaturu, která zůstane, i když se změní jeho odkazy.
- **Drobnosti:** příkaz, který sezení spustilo (`$ strom …`), je ve výpisu běhu obarvený celý; `strom config get` řekne
  čísla, která znamená automatické tempo („auto (5 120 20 180)“); `strom update` řekne probíhající práci slovy; `strom
  doctor` řekne, zda má plugin prohlížeče Codexu v terminálu svou dovednost; v němčině je historie domů „Hausgeschichte“
  jako v aplikaci Strom; most řekne, kdy začalo sezení, ve kterém běh pracuje; smazání pramene sníží jistotu jména,
  které neslo jen ono, a `strom source restore` ji vrátí; hlášení údajů, které stojí jen na čtení jiným modelem, uvede,
  o které jde, a revizi, která je přečte znovu (`strom review P… --reread`), a zmizí, jakmile je převzalo druhé čtení;
  další `strom demo` nabídne novější ukázku z webu; podmínka týdne předplatného pustí první sezení nového týdne hned
  (prvních 2 % týdne).

## 1.39.0

*1. 12. 2026 · patří k aplikaci Strom 3.34.0.*

- **Deník výzkumu:** `strom diary` ukáže den po dni, nejnovější nahoře, na čem výzkum pracoval: u každého dne sezení,
  hotové a odložené úkoly, nové osoby a údaje a cenu, hned pod tím několika větami, co se ten den našlo; pak každé
  sezení – úkol lidskými slovy, linii, prohledanou knihu, archiv a snímky, výsledek (nalezeno, nic nenalezeno, čeká na
  snímky), celý souhrn a další krok. `--day`, `--days`, `--line`; přerušené sezení to řekne, sezení přes půlnoc patří
  ke dni, kdy začalo. Skládá se z toho, co výzkum už má, bez AI a bez zápisu; `--json` a most (`GET diary`) dávají
  totéž aplikaci Strom.
  Deník nabízí i prohlížení rodokmenu v menu.
- **Snímky přes prohlížeč agenta tempem člověka:** u archivu, kde je povolena cesta „přes prohlížeč“ (třeba Acta
  Publica Moravského zemského archivu), ukládá rozsah snímků, který úkol potřebuje, agent sám, jeden po druhém přes
  `strom media save`, nikdy celou knihu – už nezůstává na ručním uložení. Tempo hlídá strom pro každý archiv napříč
  sezeními i výzkumy: aspoň 5 s mezi snímky s malým náhodným přídavkem, nejvýš 20 za sebou a pak pauza 3 minuty,
  nejvýš 120 za hodinu; nikdy rychleji ani víc, než dovolují podmínky archivu. Po hodinovém stropu agent dělá jinou
  práci nebo úkol vrátí na později. Výchozí hodnoty jsou nastavením tohoto počítače (`browser.pace`, „5 120 20 180“),
  vlastní pro jeden archiv přes `strom allow host <host> --pace/--per-hour/--burst`; obojí mění jen člověk. Žádný
  prohlížeč připojený: úkol čeká na prohlížeč agenta a vrátí se sám, jakmile ten otevře stránku; připojených víc a žádný
  na tomto počítači: jednou se zeptá, který, a odpověď se pro tento počítač zapamatuje (`browser.name`). Každý snímek
  navíc agent ukládá rychleji a úsporněji: celý ukládací skript stromu už u každého snímku znovu nevypisuje; tempo
  archivu zůstává stejné. Takovým prohlížečem je i prohlížeč Codexu v terminálu, stejně jako prohlížeč agenta v Chrome,
  jakmile je v Codexu potvrzený hook stromu a doplněk prohlížeče Codexu má v terminálu svůj skill (návod pro agenta, jak
  prohlížeč spustit); bez skillu (doplněk nainstalovaný aplikací ChatGPT ho tam nemá) a v samostatném běhu bez osobních
  doplňků agenta Codex prohlížeč nemá, snímky uloží člověk a `strom doctor` to řekne.
- **Víc v deníku a hledání v něm:** v `strom diary --json`, v mostu a v aplikaci Strom každý údaj říká, kde se našel
  (záznam, jeho kniha a archiv, folio a snímek), údaj rodiny jmenuje oba partnery, údaje sloučené osoby jsou u té, do které se sloučila, čekající úkol říká, na co čeká
  (snímky které knihy, dopis, rodina), a každé sezení vypíše prameny a vyprávění, které přidalo. `strom diary --from <den>`
  dá období (most nejvýš 92 dní najednou), `--brief` jen počty, osoby, údaje a hledání; `strom diary --search <text>`
  hledá v celém výzkumu – jména, místa, archivy, knihy, slova údaje nebo úkolu – a u 50 nejnovějších shod řekne den
  a sezení. Most dává totéž aplikaci Strom (`GET diary/search`) a také historii změn za období (`GET log?since=&until=`),
  s údajem, když období obsahuje víc, než vrátil.
- **Snímek, z jehož uložení nic nebylo:** když skript, který ukládá snímek přes prohlížeč agenta, odpoví, že se nic
  neuložilo (karta ukazovala jiný snímek nebo prohlížeč odpověď zadržel), agent ten snímek uloží znovu – úkol už nečeká
  na povolení stahování; konec sezení vrátí úkol do fronty se snímky, které zbývají. Znovu zadané ukládání vynechá
  snímky, které už jsou zaevidované, a řekne to. Stejně se bere snímek, o kterém předchozí verze řekla, že ho prohlížeč
  zadržel, aniž věděla, co odpověděl skript: znovu ho uloží agent, na povolení stahování se nečeká.
- **Zpět agentovi i víc z „Co čeká“:** web k prohlédnutí či ověření a jakékoli jiné čekání u archivu, kam smí
  prohlížeč agenta – i dřív zapsané – se z „Co čeká“ vrátí agentovi, jakmile tam jeho prohlížeč dosáhne (prohlížeč
  archivu jen ke čtení z obrazovky s tou poznámkou), jednotlivě i za celou skupinu archivu; agent už takové snímky či
  stránky nenechá na člověku dřív, než tam zkusí svůj prohlížeč, a o odložené ostřejší kopii rozhodne sám.
- **Snímky v dávkách, které strom řídí:** v prohlížeči agenta se řada snímků za sebou
  (`strom media save --image 2-80`) ukládá v dávkách: agent jednou otevře stránku prvního snímku a opakuje jedno krátké
  volání a strom načte stránku každého dalšího snímku uvnitř karty archivu v čase, který mu zamluvil – tempo archivu
  zůstává stejné (aspoň 5 s mezi snímky, pauza po 20, nejvýš 120 za hodinu), společné se všemi ostatními sezeními
  a výzkumy počítače, a nevyužitý čas se vrací. První snímek knihy jde sám na zkoušku, že ukládání tam funguje, pak
  dávky po 5, 10 a 20; po jakémkoli problému po jednom snímku, dokud tři nepřijdou za sebou. Odmítnutí archivu, jeho
  žádost o zpomalení, kontrola, zda je u počítače člověk, nebo přihlášení zastaví všechno hned. Chrome sám uloží
  z jedné stránky jeden soubor: soubory dávky, které zadržel, se řeknou hned po první dávce i se svolením, které člověk
  dá archivu jednou (stahování více souborů). Archiv, jehož stránky se uvnitř jeho karty neotevřou, ostatní agenti
  a krátké řady jdou po jednom snímku jako dosud. Stránka, která mezitím
  odejde na jiný web (vypršelé přihlášení, kontrola jinde), dávku ukončí: po jednom snímku, dokud nepřijdou tři, a archiv
  se nikdy nebere jako ten, jehož stránky se uvnitř karty neotevřou. Více zadržených snímků se řekne jedním řádkem, s jedním příkazem pro
  všechny po povolení.
  Volání agenta, která ukládají snímky, už nejsou odmítnuta ani v jeho automatickém režimu a v režimu plných oprávnění, ani
  v `strom run` a v rozhovoru spuštěném ze stromu; v těch dvou jsou volání dávky navíc mnohem kratší. Ukládání přerušené
  uprostřed (běh zastavený ručně) převezme příští sezení agenta samo.
  `strom media save --image 1-4` s jednou adresou bez `{n}` řekne přesné tvary (jedno `--at` pro každý snímek, nebo
  `{n}` tam, kde je v adrese číslo snímku); `--recordset` jen když se strom ptá, která kniha. V dávkách jdou i rozsahy s mezerou (`--image 1-5,62-66`), s jedním `--at`
  pro každý snímek nebo s jednou adresou s číslem, jak ho píše archiv (`{n*10:5}` pět číslic krát 10, `{n-1}` o jedno méně).
- **Instalace a `strom update` za běhu:** na Macu bez gitu se průvodce na git podívá před první otázkou a počká na
  okno Applu, které ho instaluje; jakmile git je, pokračuje sám, bez gitu skončí s cestou dál. Po průvodci instalátor
  řekne, že příkaz strom funguje v novém okně, a jak se spouští v tomto. `strom update` za běhu řekne, ve kterém výzkumu běh pokračuje na předchozí verzi, dokud se nespustí znovu; ta
  verze zůstane nainstalovaná, dokud běh neskončí.
- **Poslání stromu z aplikace Strom:** narození nebo bydliště bez data, místa a zdroje, které aplikace neposílá, se už
  nehlásí jako „už v něm není“; absolvování, které aplikace vede jako vzdělání, se už nevrací jako nové vzdělání
  a bydliště páru vedené v poznámce aplikace jako úprava v aplikaci.

## 1.38.0

*29. 11. 2026 · patří k aplikaci Strom 3.33.0.*

- **Přehlednější menu v terminálu:** každá obrazovka říká, kde je (Strom › Nastavení › Údržba), volby jako
  `[1]  Popisek   stav`, přepínač s tím, jak je teď a na co přepne, zpět vždy poslední jako `[0]` (i cesta stahovače v
  Nastavení → Archivy), výzva říká, co udělá Enter, a příkaz k opsání stojí na vlastním řádku; v terminálu, který to
  umí, jsou klávesy a příkazy zvýrazněné. Kde má pracovat agent, stojí první fronta úkolů s tím, co je v ní na řadě;
  jen jedna linie výzkumu je o krok dál. `strom demo` vyzkouší strom na ukázkovém výzkumu smyšlené rodiny (cs, en, de,
  pl), mimo vlastní stromy a nastavení, otevřený v aplikaci Strom; všechno v něm jde prohlédnout, nic nenabízí agenta;
  `strom demo --remove` ho smaže.
- **Materiál roztříděný jednou, nastavení výzkumu slovy:** soubor, kterému poslední třídění navrhlo název, druh,
  datum nebo osoby a který je už má podle návrhu, se počítá za hotový a znovu se netřídí; co člověk o návrhu rozhodl
  v aplikaci Strom (přijato, odmítnuto a proč), zůstane u třídění. Název, druh, datum a poznámka souboru zadané
  v materiálu zůstanou, i když z něj aplikace Strom udělá portrét nebo přílohu bez nich a rodokmen pošle dvakrát (brály
  se jako odebrané v aplikaci). Nastavení změněné z aplikace nebo z menu se
  v posledních změnách ukáže názvem a hodnotou v jazyce výzkumu („Vypnuto ve výzkumu: Dotaz před tříděním materiálu“), už ne jako klíč
  (`sort.confirm`).
- **Agent se zorientuje s méně pokusy:** `strom place find <jméno>` a `strom place <jméno>` navedou na `strom place
  list <jméno>`; `strom source list --note <text>` vypíše jedním voláním prameny, jejichž poznámka něco říká (třeba že
  adresu dal rejstřík); `strom media view` vysvětluje, jak si prohlédnout obrázek registrovaný jen po částech a jeho
  výřez; u eBadatelny (SOA Praha) se agent drží limitů archivu, platných pro člověka i automatizovaný systém (nejvýš 2
  snímky za sekundu, jeden ZIP naráz, 10 ZIPů za 24 hodin), a nikdy nenavrhne cestu, jak je obejít. Kontrola, kterou
  strom dělá před každým příkazem agenta v shellu, čeká až 60 sekund místo 10 (na pomalém Windows, když vedle
  rozhovoru pracoval agent sám, se nestihla), nikdy nedělá první spuštění nové verze a kontrola, která trvala dlouho,
  se zapíše pro `strom error`; výzkum dostane nový limit při prvním spuštění této verze.
- **Z rodokmenu, ne rukou člověka:** lidé rodokmenu importovaného nebo sloučeného v aplikaci Strom, které starší
  aplikace poslala bez značky importu, se brali jako zápis člověka (✓ potvrdil člověk); poslání, které je značí, je
  teď opraví samo, a starší poslání člověk jednou určí – v aplikaci v Co čeká („Přišlo to z rodokmenu?“) nebo příkazem
  `strom sync as-import I…`: nejdřív náhled, výzkum se zálohuje, jen údaje od té doby neupravené a nepotvrzené,
  `--undo` to vrátí. Křestní jméno se závorkami mezi slovy („(Vincent) François (Paul)“) je jméno, jak je zapsané;
  zápisy člověka v terminálu projdou hned i tam, kde sezení agenta převzal jiný běh. Pořadí sňatků osoby seřazené v
  aplikaci Strom ručně výzkum drží a vrací stejně; vrácené v aplikaci na pořadí podle dat i ve výzkumu.
- **Telefon, tablet nebo další počítač doma:** se zapnutým propojením (`strom phone on`, nebo Výzkum → Další →
  Připojit zařízení… v aplikaci Strom) otevře telefon, tablet nebo další počítač ve stejné domácí síti po naskenování
  QR kódu výzkum v aplikaci Strom z tohoto počítače, vidí ho a upravuje jako u počítače a posílá do něj fotky; souhlasy
  zůstávají na počítači. Každé zařízení se páruje vlastním klíčem, vše mezi nimi je šifrované a nic neopouští domácí
  síť; zařízení jde přejmenovat a odpárovat a nastavení `devices.mode off` nechá jen stránku telefonu, zpět ho zapne
  člověk ve svém terminálu.
- **Historie domů:** `strom house` vede záznam každého domu, kde rodina žila – jeho čísla v čase, držitele, obyvatele,
  co se s ním dělo, jeho místo na mapě a co se pro něj prošlo; domy přímých předků výzkum zkoumá jen se zapnutým
  nastavením „Historie domů“ a jednotlivý dům jde vyžádat vždy, i z aplikace Strom. Nad místem domu smí aplikace
  ukázat letecké snímky z 50. let (Česko). Prozkoumaný dům, který řekne dost (dvě generace stromu, nebo tři držitelé a
  obyvatelé s prameny), dostane se zapnutými vyprávěními své vyprávění, každý údaj s pramenem, nejisté řečeno jako
  nejisté; koncept do schválení, pak se už nepřepíše; `strom house story` a aplikace ho vyžádají kdykoli. Výzkum domu
  prochází seznam pramenů jeho země (v Česku adresní registr, pomístní jména, vodní toky, ortofota, topografie) a do
  domu zapisuje jen to, co něco řeklo; obec si drží své obrázky (jen pod svobodnou licencí, s tím, co ukazují) a
  pomístní jména, každý dům krátkou podobu a kontrolu, zda je o ní co dál číst; podoba domu následuje jako vlastní
  úkol jen tam (nastavení „Podoba domů“, výchozí zapnuto); dům jde z aplikace Strom probrat s agentem. Údaj převzatý
  ze staršího výzkumu, jehož pramen je na webu (historie obce v PDF), výzkum domu přečte a potvrdí nebo opraví s
  místem v prameni; adresa, která se neotevře, zůstane jednou řádkou v tom, co se prošlo. Materiál výzkumu u každého
  souboru uvádí domy, ke kterým patří, aby je aplikace Strom ukázala tam, kde je soubor použit. Seznam domů říká,
  který stojí na mapě a u kterého je známá podoba (pro statistiky aplikace Strom).
- **Kontrola stromu:** `strom health` zdarma a bez zápisu řekne, na čem výzkum stojí a co dělat dál: vlastní kontrola
  stromu, o kolik strom za 30 dní narostl, linie, které stojí, žádosti odeslané dávno bez odpovědi, co čeká na
  rozhodnutí, opravy, fakta k ověření po liniích, konce větví bez hledání, neroztříděný materiál – a kroky v pořadí, každý jako příkaz k napsání, v jazyce výzkumu;
  aplikace Strom to ukáže u kvality dat. Kontroly agentem (příběhy a poznámky proti faktům, kde hledat dál, místa,
  prameny, jména v rodině, nedokončené importy a další) se zadávají jako úkol na začátek fronty, v terminálu (`strom
  health --ai`, `--dry` řekne, co to stojí) nebo z aplikace Strom s odhadem; agent jen čte a navrhuje, nejvýš 30
  nálezů za běh, každý s důkazem, a `--changed` projde jen to, co se od minulé kontroly změnilo. Přijatý nález se
  stane úkolem ve frontě, odmítnutý se už neohlásí (`strom audit accept|dismiss|undo`, také v aplikaci Strom).
  **Ochrana žijících v souboru GEDCOM ke sdílení:** `strom export gedcom --living` zapíše kopii, v níž mají žijící jen
  iniciály a rok narození (`surname`: jen příjmení, `hidden`: bez jména), jejich místo v rodině zůstane a zemřelí jsou
  beze změny; žijící je, kdo nemá úmrtí, pohřeb ani kremaci a narodil se před méně než 110 lety, posouzeno i podle
  sňatků a dětí – stejné pravidlo jako ve výstupech aplikace Strom. Kopie jde do `output/tree-initials.ged` mimo
  historii, nebo s `--out` kamkoli mimo složku výzkumu; nastavení „Ochrana žijících v souborech GEDCOM ven“
  (`gedcom.living`) z ní udělá výchozí. `output/tree.ged` zůstává beze změny a export i `strom pack` nově říkají, že
  obsahují všechny údaje žijících osob. Chráněný soubor to má v hlavičce a `strom sync` ho nikdy nepřevezme
  (`strom intake` ho uloží jen jako materiál); help `--research` říká, že vynechá sourozence a boční větve.
- **Opravy čtení znovu, knih a snímků a dodatečné opravy:** dřívější čtení, které nezachovalo otázku (staršího nástroje), se přečte znovu
  celé místo odmítnutí, jeho výsledek se zapíše celý dřív, než pramen řekne hotovo, kolo s většinou míst nepřečtených
  řekne proč a nenabízí nic dalšího k zaplacení, a čtení, které udělala oprava, se znovu nenabízí; kniha dostane počet
  snímků, který udává katalog archivu, kniha stažená celá dostane počet na slovo člověka (`strom fixes`), na snímky
  ukládané znovu se čeká, dokud nepřijde každá nová kopie, a rada ke snímku po částech jmenuje poloviny, ve kterých
  je.
  Dopis nebo e-mail odeslaný dřív jde zapsat jako odeslaný v den, kdy skutečně odešel (`strom
  task sent T… --date YYYY-MM-DD`, v nabídce Co čeká se den zeptá, Enter = dnes), a špatně zapsaný den jde u odeslané
  žádosti dodatečně opravit (vypíše se den předtím, stejný příkaz s ním opravu vrátí); jak dlouho žádost čeká a 30 dní
  bez odpovědi se počítá od toho dne, podle kalendáře počítače, kolem půlnoci nikdy o den vedle. Den může poslat i
  aplikace Strom, za jednu žádost i za celé místo. `strom media renumber M…=n --reason` změní jen číslo
  zaregistrovaného snímku (soubor, citace i výřezy zůstanou; dva prohozené jedním příkazem; jiný sken na novém čísle
  se odmítne, části a kopie, které zůstaly na starém, se vypíšou, historie čísel v `strom media show`, stejný příkaz
  obráceně opravu vrátí); snímek přiřazený k prameni omylem jde z pramene sundat i s jeho výřezy (`strom source edit
  S… --media-remove M… --reason`) a `strom media retract` u citovaného snímku odkáže na obojí.

## 1.37.0

*25. 11. 2026 · patří k aplikaci Strom 3.32.0.*

- **Záznam archivu už nedrží portál ze seznamu stromu:** kniha s adresou na portálu, který seznam stromu zná (Porta
  fontium, Acta Publica…), už nedělá portál tak přísný jako archiv, pod kterým je zapsaná – portál se řídí svými
  podmínkami. Vlastní portál archivu pod jinou adresou (seznam u něj uvádí podmínky na webu archivu, třeba eBadatelna
  SOA v Praze) drží dál. Úroveň, kterou strom drží z dřívějška, zůstává, dokud nerozhodne člověk v „Co čeká“. Kde záznam archivu
  web drží dál, `strom doctor` a `strom allow archive` jmenují archiv, jeho knihu i web. Kapitola R12.2 příručky už
  neuvádí neexistující `strom run --chrome`.
- **Číslo snímku kdekoli v názvu:** snímky uložené ručně do složky čekajícího úkolu se převezmou i pod jmény portálu –
  `__0236.jpg`, `Lhota_11__125.jpg` (portál doplňuje nuly jen na tři číslice, od snímku 100 už ne),
  `fond12_kniha3_236.jpg`: z několika čísel v názvu to, které patří k chtěným snímkům, to, které se mezi soubory složky
  mění, jinak poslední před příponou. Datum a čas snímku obrazovky se za číslo snímku nikdy nebere, ani rok za ním (`33
  1784.jpg`), když není známo, které snímky; jméno se dvěma chtěnými čísly se nehádá, ale ohlásí se i se souborem.
  Jméno, které nedává číslo snímku, už nezdrží ostatní (`000.jpg` zůstane ležet a ohlásí se jednou, bez rady přejmenovat). Soubory pojmenované podle
  aktů na nich (`001-004.jpg`) nebo jinak než čísly snímků se převezmou v pořadí složky, když se 20 minut nic dalšího
  neuloží; akty zůstanou zapsané u každého snímku a úkol se vrátí se seznamem, který soubor je který snímek. Další list
  pod stejným číslem (`7a.jpg`) se pozná podle obsahu: kopie, přiblížená část, nebo samostatný sken uložený pod svým
  jménem, nikdy neschovaný – ve stejné i pozdější dávce, i po návratu úkolu a při `strom media add --inbox <složka>`. Úkol, ke kterému přišla jen část snímků, se po stejné době ticha vrátí s tím, co přišlo a co
  chybí – sken na hranici dvou ročníků se počítá jednou.
- **Vyčerpaný limit webu se už nečeká naprázdno:** po `web.perHost` agent slyší, kdy web zase dá stránky – limit tohoto
  počítače, nebo v jeho sezení už žádné – a co do té doby: úkol zůstane otevřený, jiná práce, jinak konec sezení; žádná
  stránka znovu dřív ani čekání. `strom run` úkol na takovém webu zatím vynechá a vezme jiný; když jiný není, počká,
  až bude volných stránek dost (bez agenta, nic se neodešle), nebo skončí a řekne kdy. Úkol čekající na snímek, který
  prohlížeč agenta nikdy neuložil (stránka odmítnutá), se s koncem sezení vrátí do fronty a nikdy se o něm neřekne,
  že ho prohlížeč zadržel. Běh skončený takto je pro aplikaci Strom hotový běh, ne chyba.
  Snímky, které ukládá prohlížeč agenta, jsou jeho práce: dokud sezení agenta ukládá snímky přes svůj prohlížeč
  (`strom media save`), úkol už není v „Co čeká“ – ani v počtech, štítcích či oznámeních – a aplikace Strom ho dostane
  jako běžící práci (`working[].saving`: kolik z daných snímků je uloženo). Na člověka čeká jen snímek, který
  prohlížeč zadržel – povolit stahování více souborů z webu, řečeno hned na začátku – a sezení, které skončilo
  uprostřed: ukládání zastaveno na jeho snímku, pokračuje příští sezení. Dřív zapsaná čekání se tak ukážou bez zásahu.
  Když příčina pomine, takový úkol – i úkol se snímky, kam vede jen prohlížeč, jakmile tam prohlížeč agenta dosáhne,
  nebo jen ke čtení z obrazovky prohlížeče archivu – se z „Co čeká“ vrátí agentovi, jednotlivě i za celý archiv
  najednou (i z aplikace Strom: `waiting[].retry` říká, proč čeká teď a kolik snímků): na řadě hned, nejvýš třikrát
  za den, a když se zase zadrží, čeká znovu a řekne to.
  Snímek uložený znovu s `--again` se rovnou převezme jako obraz snímku, dosavadní se stáhne a zůstane zachovaný –
  žádné `strom media aside --take` u každého snímku. Víc snímků najednou stojí mnohem méně: `strom media save --image
  40,41,45` (nejvýš deset, stránka ke každému nebo jedna adresa s `{n}`) dá jeden kratší skript pro všechny – každý
  snímek dál na vlastní stránce lidským tempem – a jedno `strom media add --inbox --waiting` je převezme; agent s podřízenými
  agenty předá víc než tři pomocníkovi stromu `strom-image-saver` (malý kontext, model `model.cheap` osoby, stejné hlídání).
  Řádně uložená kopie má přednost před snímkem obrazovky, i když má méně pixelů, a `strom media cites M… --move-to M…`
  na ni převede zdroje, které citují snímek obrazovky – ten zůstane zachovaný.
- **Odeslání z aplikace lehčí a rychlejší:** odeslání z aplikace Strom se plánuje jednou místo dvakrát a soubory, které
  výzkum už má, putují odkazem (svým otiskem) místo celých dat; odeslání, které jmenuje soubor, jejž výzkum nenajde, se
  odmítne celé dřív, než se cokoli uloží, a aplikace ho pošle znovu i s daty. „Co čeká“ odeslání, které se ještě
  počítá, nikdy neukáže jako 0 změn. Víc zařízení nad jedním výzkumem: odeslání nese prohlížeč nebo počítač, ze kterého
  přišlo (v `strom input list`, v historii i v commitu); rozpor dvou odeslání jmenuje obě zařízení; vrácení jednoho
  odeslání ponechá část údaje, kterou od té doby změnilo jiné zařízení nebo výzkum, a řekne to.
- **E-maily osoby jsou kontakt, ne bydliště:** e-maily z GEDCOMu (bydliště z MyHeritage jen s e-mailem, starší poznámka
  aplikace Strom „E-mail: …“) se stanou kontaktem osoby, ukázaným zvlášť od údajů ve `strom person show` a na kartě
  osoby – nikdy událostí ani místem, kde osoba žila, a agent je nedostane. Synchronizace s aplikací e-maily přidává
  i odebírá jako jiné úpravy. Nová kontrola `strom fixes contact-residences` převede bydliště, která ze e-mailů udělal
  starší strom, na kontakt (bydliště stažené, nikdy smazané, vrátí ho `strom fixes undo`).
  **Sčítání zapsaná jako vlastní událost:** sčítání osoby zapsané jako událost pojmenovaná „Sčítání lidu“ („Census“,
  „Volkszählung“…) jde do aplikace Strom jako sčítání, takže načtení verze výzkumu už taková sčítání pokaždé neukazuje
  přeškrtnutá; záznam ve výzkumu zůstává, jak byl zapsán. `strom check` upozorní na dvě sčítání jedné osoby se stejným
  datem a záznam citovaný dvakrát má svá slova v poznámce údaje jen jednou.
  **Náboženství jako údaj:** náboženství, které zápis u osoby uvádí – slovem ve sloupci nebo značkou v něm –, se
  zapíše jako údaj Náboženství (RELI) s citací zápisu a jeho datem; nikdy se neodvozuje od rodičů, farnosti, matriky
  ani obřadu, ani z nejistě přečteného slova. Další zápis se stejným vyznáním jen přidá k údaji citaci; změněné
  vyznání je samostatný údaj. Když přepis vlastního zápisu osoby náboženství uvádí a výzkum ho jako údaj nemá,
  připomene to agentovi brief při práci na té osobě.
- **Materiál k seznamu osob:** aplikace Strom může poslat sken k celému seznamu osob (sčítací arch, stránka matriky)
  místo k jedné osobě. Materiál si seznam pamatuje tak, jak byl poslán – název, druh, pravidlo a ID jeho osob; do 50
  osob jsou osobami materiálu, delší seznam je uveden názvem a souborem všech jeho osob. Úkol pro agenta nese název
  seznamu a říká porovnat každé jméno ze skenu nejdřív s těmito osobami, celý strom až potom.
  Poslat se dá i sken pramene: zůstane obrazem pramene, pamatuje si seznam stejně a úkol přečíst ho má osoby seznamu
  (do 50) mezi dotčenými.
  **Třídění materiálu bez dotazu:** nastavení `sort.confirm` (pro výzkum s `--for-tree`, jinak pro tento počítač):
  `ask` – výchozí, jako dosud: souhlas člověka s placenými čteními před každým tříděním – nebo `no`: `strom material
  sort` třídí hned, když o to člověk požádá, a řekne, že se neptalo; nikdy samo od sebe a běh, který nikdo nesleduje,
  se ptá dál. `no` nastaví jen člověk ve vlastním terminálu nebo v aplikaci Strom na tomto
  počítači (řekne to jedna řádka v logu mostu), nikdy agent; zpět na dotaz může kdokoli.
  **Materiál z aplikace zařazený do stromu:** soubor z dávky poslané aplikací Strom (i jiný materiál poslaný z ní), který
  výzkum zařadí jako záznam, dokument nebo fotku osob, se nově dostane do stromu aplikace k nim – dva partneři jednoho
  svazku k jejich svazku – takže ho aplikace ukáže u osoby, ne jen v okně Materiály. Žijící nejsou výjimka: co bylo
  o nich posláno, se zařadí a zapíše jako u kohokoli jiného (ochrana žijících patří k exportu). Soubor, který ve stromu
  místo má nebo jehož místo bylo v aplikaci odebráno, zůstane, jak je; osoba odebraná ze souboru u něj místo nedostane.
- **Výzkum pro kopii rodokmenu:** odkaz aplikace Strom, který zakládá nový výzkum, může navrhnout jeho název (kopie
  stromu: „… (kopie)“); terminál ho nabídne k ponechání nebo přepsání a most aplikaci řekne složku, kde nové výzkumy
  vznikají. Strom předaný s čísly jiného výzkumu (kopie stromu, který výzkum měl, ze starší aplikace) dostane pro své
  osoby a prameny čísla nového výzkumu podle vlastních značek souboru – nikdy čísla toho druhého výzkumu, citace
  pramenů zůstanou.
- **Co nejvíc pomůže:** každá věc, která čeká na vyřízení a stojí za ní úkoly, říká, jak moc její vyřízení rozšíří
  rodokmen – nová generace nad osobou, ke které výzkum míří, přímá linie, úkoly, které uvolní – a proč, pár slovy
  v jazyce výzkumu; aplikace Strom podle toho může dát na první místo to, co nejvíc pomůže.
  V terminálu totéž `strom task list --state waiting --order gain`.

## 1.36.0

*22. 11. 2026 · patří k aplikaci Strom 3.31.0.*

- **Zkouška hromadného ověření hned:** úkoly zkoušky hromadného ověření (`strom verify bulk --try`) stojí na začátku
  fronty – vezme je příští sezení – a aplikace Strom je dá zpracovat hned, každý úkol jedno sezení, odkazem, který úkoly
  jmenuje. Každý úkol fronty má svůj druh práce (ověření, záznamy, materiál, místa, příběhy…): `strom task list --kind`
  a podle něj filtruje i aplikace Strom.
- **Ručně ukládané snímky bezpečněji:** číslo snímku se z názvu souboru bere jen tehdy, když ho název říká jednoznačně
  (kopie správce souborů „33 2.jpg“ je snímek 33; název se dvěma čísly a bez počítadla žádné nedostane); soubory dávky
  se číslují pořadím jen tehdy, když žádný z nich nemá číslo v názvu; složka se převezme až po dostažení celé dávky
  (rozestahovaný .crdownload nebo .part vedle ní ji zdrží). Soubor, který je tentýž sken jako jiný snímek, se nikdy
  nesmaže: odloží se vedle a řekne se to. Soubor uložený pod číslem už zapsaného snímku, který ukazuje jinou stránku (jiný
  tvar nebo jiný rukopis), už snímek nenahradí: odloží se vedle a zeptá se na něj Co čeká i aplikace Strom – ponechat
  snímek, vzít nový soubor jako tento snímek, nebo mu dát vlastní číslo (`strom media aside`). Ostřejší kopie se
  převezme jen tehdy, když jde jistě o tentýž sken – porovnává se rukopis, ne předtištěný formulář; když to rozhodnout
  nejde, soubor se také odloží a zeptá se na něj.
- **Agent z aplikace Strom bez potvrzení:** nastavení tohoto počítače `run.confirm` (Nastavení → 1 → „Spouštění agenta z
  aplikace Strom“): `ask` – výchozí, jako dosud – nebo `no`, a to, o co aplikace Strom požádá a co jen spouští agenta na
  předplatné nebo kredit AI (rozhovor, úkol, práce na frontě, rozpor ponechaný agentovi, určení míst – u více dávek míst
  se zeptá jen na počet a Enter spustí aspoň jednu), se spustí hned; v terminálu to řekne jedna řádka i to, kde se dotaz
  znovu zapíná. Ptá se dál: dotaz s cenou v penězích, souhlasy, mazání, odeslání žádosti, podmínka samostatné práce a
  jakýkoli příkaz agenta. Dotaz vypíná jen člověk – v terminálu nebo v aplikaci Strom na tomto počítači (řekne to jedna
  řádka v logu mostu), nikdy agent.
- **Smazání pramene:** pramen jde ve výzkumu smazat – `strom source retract` v terminálu nebo smazáním pramene v
  aplikaci Strom, jen člověkem, nikdy agentem (ten ho smí jen navrhnout s tím, co by podle `--dry-run` vzal). Hodnoty
  zůstanou; citace se z údajů odeberou a uchovají v prameni, údaj může být méně jistý, úkol stojící jen na něm se vzdá
  a rozhodnutý rozpor, který na něm stál, se označí k přezkoumání (`strom conflict keep` rozhodnutí ponechá). Co to
  vezme, se řekne předem a člověk to potvrdí; pramen jde i s citacemi obnovit (`strom source restore` nebo Vrátit v
  aplikaci Strom). Pramen smazaný v aplikaci Strom při úpravách rodokmenu se ve výzkumu smaže s dalším odesláním – jen
  odesláním celého rodokmenu člověkem; jinak Změny řeknou, proč ne. Smazaný pramen se už nevrátí s pozdějším souborem
  ani importem. V terminálu `strom source show` řekne, že je pramen smazaný, kdy a co ho vrátí, a
  `strom source list --retracted` smazané prameny vypíše.
- **Sčítání lidu:** výzkum smí jako pramen použít sčítání lidu – domácnost v jednom roce ukáže, kdo s kým bydlel a
  odkud kdo přišel. Vypnuto, dokud ho člověk nezapne, v nastavení výzkumu („Sčítání lidu v tomto výzkumu“) nebo
  v aplikaci Strom; agent ho smí jen jednou navrhnout. Domácnost se zapíše všem jejím členům ve stromu najednou
  (`strom census add`): vztah k přednostovi, věk, datum, místo a dům a citace archu stejně u každého; lidé mimo strom jen
  v poznámce. Vztah se převezme tak, jak ho píšou formuláře sčítání („přednosta“, „manželka přednosty“ a jejich slova
  v angličtině, němčině a polštině).
- **Jména – jak jistá a po sňatku:** jméno osoby se cituje jako údaj, i s tím, jak je jisté: agent cituje jméno, jak ho
  dává zápis, který četl (`strom cite P… S… --status`, `name add --status`, `person add --name-status`; doloženo jen
  podle originálu zápisu), a jména, která starší výzkum citoval ze zápisů, se jednou sama stanou pravděpodobnými
  (nikdy doloženými; jméno, které člověk napsal nebo potvrdil, zůstává; `strom fixes undo name-status` je vrátí).
  Aplikace Strom, která to ukazuje, nechá jméno ověřit spolu se zápisem narození a potvrdí ho podle skenu jako údaj.
  U ženy vdané víckrát je jméno nyní to po posledním sňatku – příjmení manžela z nejpozdější
  svatby, i v ženském tvaru; jméno zvolené v aplikaci Strom jako nynější se převezme a platí, dokud se nezvolí znovu.
  Soubor pro aplikaci Strom dává jména po sňatku na konec, nynější úplně poslední, takže i starší aplikace Strom ukáže
  to správné.
- **Více agentů a výzkumů najednou bez střetů a méně ztracených kroků v dlouhých bězích:**
  každé sezení drží svůj úkol, dokud jeho agent dává znamení života –
  úkol, který drží jiný agent, zůstává jemu, a úkol agenta, který se odmlčel, se po `task.hold` převezme (co zapsal,
  zůstává, úkol se vrací do fronty). Archiv, který omezuje automatický přístup (lidské tempo, jen prohlížeč, hodinový
  limit stahovače), používá najednou jen jedno sezení ze všech výzkumů se společnou složkou: úkol na něm počká, dokud ho
  používá jiné sezení, a mezitím jde jiná práce; samostatná práce, které zbyly jen takové úkoly, čeká na archiv nejvýš
  `archive.wait` a na počítači běží najednou jen jedno hromadné stahování snímků z takového archivu, další čeká ve
  frontě za ním. Archivu se během čekání nic neposílá. Menu ukazuje i agenty, kteří pracují přímo, a aplikace Strom se
  dozví, kdo drží úkol nebo archiv, odkdy a nejpozději dokdy. Časy jsou nastavení tohoto počítače: `task.hold`,
  `archive.hold` (držení archivu bez požadavku na něj) a `archive.wait`, každé ve výchozím stavu 30 minut, od 5 minut do
  24 hodin. Každá linie může mít vlastní běh agenta: `strom run --research G…` (v menu volbou linie, běh pak ve vlastním
  okně pojmenovaném po linii) bere úkoly té linie, druhý běh téže linie se odmítne a práce na celé frontě nechává linie
  s vlastním během stranou; v jednom výzkumu pracuje najednou nejvýš `run.parallel` běhů (výchozí 3, zvýšit je smí jen
  člověk) – čerpání předplatného se sčítá. Nová linie uvnitř jiné nabídne převzít otevřené úkoly o svých lidech (`strom
  research gather`). Aplikace Strom vidí každý běh, spouští a zastavuje je po liniích (`strom run stop`); běhy na jednom
  počítači sdílejí limit předplatného, plány prohlížeče, stránky webu i čtenáře skenů.
  Pravidla agenta říkají pracovat ve vlastní záložce prohlížeče; po záložce mimo jeho skupinu nebo stránce, která
  neodpovídá, hned dostane, co dělat (nová záložka; práce v prohlížeči odložena až po druhém vypršení času). Dlouhý text
  `strom readings` nebo `strom searched` skončí kolem 20 kB řádkem, jak ho zúžit, a `--full` pro všechno (`--json`
  zůstává celý; `strom searched` má stránky jako ostatní seznamy). Dávka s chybnými řádky řekne i to, které řádky nebyly
  zkontrolovány, protože závisí na chybném. Volby, které agenti hádají a které znamenají přesně jinou, se vezmou a
  řeknou na řádku (`strom recordset list --parish` jako `--place`, `strom media list --image 5` jako `--images 5-5`,
  `strom readings --recordset`, `strom search add --query`); `strom person list --surname` najde příjmení i s jeho tvary
  jako `strom query --surname`. Záznam brány označí čekání, přes které běh spuštěný člověkem pokračoval (`pace`). Každý
  běh si zapíše, proč skončil (`.strom/runs/<běh>.end.json`: tytéž důvody, jaké ukazuje aplikace Strom, sezení, cena,
  poslední a další úkol).
- **Drobné opravy:** Rozsah snímků přes prohlížeč agenta: archiv v seznamu stromu může dostat rozsah snímků najednou (nejvýš 20, snímek po snímku lidským tempem, se zastavením u první kontroly nebo odmítnutí archivu; další rozsah z toho archivu až po ručním uložení zbylých snímků), každý archiv jen s vlastním souhlasem člověka (`strom allow archive <archiv> --range` nebo v menu); zatím ho nemá žádný archiv. Fotky z aplikace Strom docházejí mnohem rychleji: poslání fotek nebo dávky souborů z aplikace Strom
  do velkého výzkumu už u každého souboru nečte všechny záznamy obrázků výzkumu: co výzkum už má, se hledá v rejstříku
  otisků souborů (v `.strom/cache`, sestaví se znovu sám, když chybí nebo je zastaralý), a most zapisuje, co aplikace
  pošle, jedním stále běžícím procesem stromu místo nového procesu pro každý soubor. Novější aplikace Strom předá celou
  dávku najednou: každý soubor se zkontroluje a potvrdí hned, jak dorazí, a dávka se zapíše při uzavření – jedno
  uložení, jedna přestavba souboru rodokmenu a jedno oznámení aplikaci – a pracující agent se k výzkumu dostane mezi
  jednotlivými částmi. Starší aplikace Strom posílá jako dřív, jen rychleji.
  Soubor dávky, který při jejím uzavření drží jiný program (antivir, synchronizace nebo zálohování), už není chyba:
  nic se neztratí, aplikace Strom chvíli počká a dozví se proč a výzkum soubory dávky za chvíli zapíše sám.
  Dávka uzavřená bez třídění, jejíž soubory se roztřídily v aplikaci Strom (Roztřídit agentem…), už v menu aplikace
  nezůstává „neroztříděná“: soubor, kterým třídění prošlo až do konce, se počítá jako roztříděný – i ve výzkumu
  roztříděném takto dřív, aniž se v něm cokoli změní.
  Aplikace Strom ukáže v Materiálech importované soubory rodokmenu (GEDCOM, JSON
  aplikace) a smaže je natrvalo jako každý soubor materiálu; ten, ze kterého vznikl pramen, jen spolu s tímto pramenem,
  v jednom kroku s jedním potvrzením (`strom input delete … --retract-sources`).
  Osobu odebranou od souboru materiálu (Přiřadit v aplikaci Strom, `strom input assign --remove`) už k němu třídění
  agenta znovu nepřipojí; po opětovném přidání soubor k osobě zase patří.
  Archiv, který strom drží přísněji, než říká jeho vlastní seznam podmínek archivů (stahovač nebo
  záznam ve výzkumu je tak jednou přečetl), už tam potichu nevypíná prohlížeč agenta: `strom doctor`, `strom run` i
  `strom allow archive` řeknou, od kdy, proč a co říká seznam, Co čeká i aplikace Strom se člověka jednou zeptají, zda
  úroveň ponechat, nebo vzít podmínky archivu (`strom allow archive <host> --keep` nebo `--level <úroveň>`), a pak se do
  fronty vrátí jen úkoly, které nová úroveň otevře; kde člověk archiv svolil „přes prohlížeč“, kontrola stránky tam
  agenta posílá do jeho prohlížeče místo ke svolení, které už platí; na stahovač či archiv zapsaný přísněji než seznam
  se upozorní; úkol oddělený příkazem `strom task audit --fix` jmenuje snímky knihy jejím názvem, bez ID a slovesa;
  `strom task wait --images` zadané znovu pro tutéž knihu snímky spojí (jiná kniha se odmítne: jedna kniha na úkol); dvě
  zkoušky hromadného ověření po sobě jdou v pořadí zadání, starší první; brána limitů předplatného je přečte za vteřinu
  či dvě, bez procházení uložených konverzací na počítači; v aplikaci Strom ukazuje každá citace rodokmenu znovu svůj
  vlastní řádek rodokmenu (ukazatel vytvořený importem zůstává stranou) a číslo snímku známé jen z evidovaných skenů je
  tak označené, aby ho aplikace k umístění přidala, aniž by z něj vystřihla číslo jiného snímku. `strom pack` a `strom
  trees remove` jmenují skeny z archivů jako skeny (které jdou s sebou, které se vynechají) a záloha před odstraněním
  řekne, že v ní jsou rodinné fotky a originály.
  V terminálu jmenují otázka a varianty hypotézy lidi a rodiny, které uvádějí kódem, jménem s kódem (v Co čeká i když
  aplikace Strom žádá o rozhodnutí) a agent je tak i píše; jméno napsané před kódem – osoby nebo partnerů rodiny – se
  nikdy neopakuje.
  Běhy vedle sebe v jednom stromu („spustit další vedle něj“, konverzace vedle běhu): běh, jehož další úkol těsně před
  začátkem vzal jiný, pokračuje dalším volným úkolem místo konce celého běhu; žádný úkol se nevezme dvakrát.
  Linie ukončená uvnitř širší, která běží, už nenechá své úkoly čekat navždy: počítají se k nejužší běžící linii, do
  které patří jejich osoby (na úkolech se nic nemění, takže znovu spuštěná linie je má zpátky); úkoly pozastavené linie
  čekají jako dřív.
  Soubor poslaný do výzkumu už agenta sám nespustí, ani ve výzkumu založeném dřív: ani dávka z aplikace Strom nebo
  z telefonu, ani jednotlivý soubor či sken pramene z aplikace, ani podklady přidané v nabídce (tam se zeptá, zda je
  agent projde). Soubory čekají v Materiálech, dokud se neroztřídí ručně nebo přes Roztřídit agentem…; samostatné
  procházení zapíná pro výzkum jen člověk (`strom config set intake.auto on --for-tree`, Nastavení → 1, nebo
  nastavení výzkumu v aplikaci Strom). Už založené úkoly zůstávají.
  Když prohledané snímky knihy nepokrývají roky kolem data známého jen z věku (narozen asi 1761 podle věku při úmrtí),
  agent se dozví, které roky chybí a kde kniha pokračuje, dřív než se na „nenalezeno“ spolehne – kolik let na každou
  stranu, určuje nastavení výzkumu `search.ageMargin` (výchozí 5).
  Rozhovor o linii z aplikace Strom se u ukončené linie odmítne jednou větou – nic se neptá ani nespouští. Snímek jiné
  knihy se už nestáhne do knihy omylem: `strom fetch` odmítne knihu, jejíž snímky přišly z jiné knihy konektoru, nebo
  knihu z portálu jiného konektoru, a řekne, která kniha to je; odvolaný snímek knihu k ničemu neváže.
  Odeslání z aplikace Strom už nesebere poznámku k souboru materiálu, který aplikace ve svém stromu nikdy neměla:
  takové odeslání zastavilo každý další zápis výzkumu (přijetí třídění v aplikaci hlásilo jen „exit 1“); otevření
  aplikace Strom nebo další zápis poznámku vrátí a zapíše, co čekalo. Zápis z aplikace, který kontrola výzkumu odmítne, nic nezanechá a aplikace se
  dozví proč.

## 1.35.0

*19. 11. 2026 · patří k aplikaci Strom 3.30.0.*

- **Knihy s nejvíc úkoly:** strom řekne, které knihy archivů potřebuje nejvíc úkolů výzkumu – otevřených, odložených
  i čekajících –, aby jedno ruční stažení posloužilo mnoha z nich najednou: v nabídce stromu (Co čeká › knihy s nejvíc
  úkoly) a příkazem `strom task books`, u každé archiv, roky, kolik úkolů čeká, snímky na disku a chybějící, potřebné
  snímky, které ještě nejsou na disku, a složka pro její snímky. Nabízí jen knihy, které jde stáhnout a nejsou ještě
  celé na disku: celou knihu tam, kde to podmínky archivu dovolují (s vlastními slovy archivu), jinak snímky, na které
  čekají úkoly. Stažení je dobrovolné: bez něj agent čte knihu dál online. Agent se na začátku úkolu dozví, které další
  úkoly potřebují stejnou knihu, aby je udělal spolu, a `strom task list --book` je vypíše.
- **Knihy v aplikaci Strom a jejich nastavení:** most dává aplikaci Strom knihy s nejvíc úkoly a u každé, co z ní jde
  stáhnout, a v tom, co čeká, i ve frontě říká u každého úkolu jeho knihu. Od kolika úkolů se kniha nabízí
  (`books.minTasks`, výchozí 5) a zda další sezení pokračuje v téže knize (`queue.sameBook`, výchozí vypnuto: po sezení
  nad knihou, jejíž snímky jsou na disku, přijde na řadu nejdřív další úkol téže knihy, nejvýš 5 sezení po sobě) má
  každý výzkum svoje – nastaví se v aplikaci Strom, v nabídce stromu (Nastavení › Archivy › Knihy s nejvíc úkoly) nebo příkazem
  `strom config set … --for-tree`. Odkaz z aplikace otevře složku knihy, bez terminálu.
- **Čekající úkol pod knihou, kterou je třeba prohledat:** úkol, který čeká na prohledání knihy na webu archivu, je
  v aplikaci Strom zařazený pod tou knihou, ne pod knihou, kde se našla stopa: pod knihou, kterou mu dal agent
  (`strom task wait|edit --book`), jinak pod jedinou knihou, kterou jmenuje jeho text. Dokud se kniha teprve hledá,
  čeká úkol bez knihy a pro jeho snímky se nenabízí složka jiné knihy. Co čeká v nabídce stromu řadí úkoly dál podle
  toho, na koho čekají (archiv, úřad, rodina).
  Úkol, který čeká na snímky ukládané ručně, se vrátí sám jen tehdy, když jeho čekání jmenuje knihu výzkumu a čísla
  snímků (`strom task wait T… --images B…:57-58`), jedna kniha na úkol. strom teď odmítne čekání, které snímky jmenuje
  jen slovy, chce snímky několika knih najednou nebo knihu, kterou výzkum ještě nemá, a místo toho řekne přesné příkazy.
  `strom task audit` najde čekání takto zapsaná dřív (starší verzí) a každé opraví jedním krokem – úkol čeká na snímky
  své knihy, každá další kniha dostane vlastní úkol a už uložené snímky se rovnou převezmou – s cestou zpět, dokud se
  mezitím nic nezměnilo; čekání jde také nechat, jak je. Rozhovor o takovém úkolu (`strom chat --task`) tím začne a
  agent opravu zapíše až po souhlasu člověka.
  Aplikace Strom dostane u každého čekajícího úkolu tytéž nálezy a čekání v ní jde opravit, opravu vrátit nebo čekání nechat, jak je.
- **Snímky knihy od člověka:** snímky uložené ručně do složky knihy, na kterou nečeká žádný úkol, si strom vezme (most
  nebo příští sezení) podle čísla snímku v názvu a všechny úkoly té knihy je čtou z disku; soubory JPEG 2000 portálu,
  jehož názvy počítají snímek × 10 (MZA Brno), se přepočtou zpět. U úkolu, který neví, které snímky knihy potřebuje,
  se sken poslaný z aplikace Strom už neodmítne, když jeho název nedává číslo snímku nebo jich dává víc (rok a číslo
  aktu, datum a čas z fotoaparátu): dostane další volné číslo knihy (za nejvyšším, které tam je), víc najednou po
  sobě; číslo zadané v aplikaci nebo jediné číslo v názvu má dál přednost. Most aplikaci Strom řekne další volné
  číslo, aby ho mohla nabídnout. Kopie uloženého snímku, kterou udělal správce souborů (`33 2.jpg`, `33 - Copy (2).jpg`, `33a kopie.jpg`), je snímek, který jmenuje její číslo; soubor pojmenovaný jen číslem se nikdy nepřečísluje podle pořadí na jiný snímek a soubor, který je stejným skenem jako jiný snímek, se odloží vedle něj a řekne se to – nikdy se potichu nesmaže. Úkol probuzený dodanými snímky přijde na řadu hned: úkol, který čekal na snímky
  knihy, se vrátí do fronty jako další na řadě, jako by byl ručně posunut dopředu (po rozdělané práci), když snímky
  dodá člověk – poslané k němu z aplikace Strom, uložené do jeho složky sdílené schránky nebo převzaté přes `strom
  media add --inbox`. Víc úkolů probuzených najednou jde dopředu všechny, mezi sebou v obvyklém pořadí. Platí to
  jednou: po sezení na úkolu zase obvyklé pořadí. Úkol probuzený jinak (odpověď archivu, rozhodnutí, dopis, snímky
  stažené agentem nebo stahovačem) zůstane na svém místě a ručně nastavené pořadí (na konec, větev, která se nezkoumá)
  platí dál.
  Braniborský archiv (BLHA) podle své odpovědi z 18. listopadu 2026: jednotlivé snímky jeho duplikátů matrik (Rep. 5KB,
  CC-0) jde ukládat prohlížečem člověka v lidském tempu a nechat je číst agenta – nikdy prohledávání jeho databáze ani
  celá kniha; cituje se „BLHA, Rep. 5KB Nr. <n>“ s číslem snímku.
- **Poznámky z aplikace Strom:** poznámka kmotra nebo svědka upravená v aplikaci Strom 3.29.0 a novější se vrací do
  výzkumu, ze souboru i z toho, co aplikace posílá rovnou přes most. Poznámka, která je jen začátkem poznámky výzkumu
  (jak ji držela starší aplikace, nebo zkrácená v aplikaci – i řezem mezi písmenem a jeho čárkou), se sama nikdy
  nepřevezme: strom sync to řekne jedním řádkem a na člověka čeká otázka (v tom, co čeká, i v aplikaci Strom), zda
  kratší poznámku převzít, nebo ponechat poznámku výzkumu. Ptá se jednou: stejný strom poslaný znovu už se neptá a řekne, že otázka dál čeká. Když
  strom vrací poznámky, které odeslání z aplikace Strom zapsalo k podobnému údaji, poznámku změněnou od té doby nechá
  být a na člověka čeká úkol ji zkontrolovat (v tom, co čeká, i v aplikaci Strom), nikdy jen řádek v historii.
- **Windows: po kontrole přihlášení nic neběží dál, okno odkazu s titulkem:** kontrola, zda je agent v terminálu přihlášený, ukončí vše, co
  spustila, když trvá příliš dlouho, a čtečky už nevypisují varování Node DEP0190.
  Terminál, který na Windows otevře odkaz aplikace Strom, má titulek Strom Research (druhá instalace se svým jménem),
  ne cestu k node.exe. `strom doctor` a hlášení `strom error` uvádějí, kolik mostů k aplikaci Strom na počítači běží,
  ke kterému výzkumu každý patří, jeho paměť a součet, a označí most, jehož výzkum už neexistuje; nic se neukončuje.
- **Žádné změny, které v aplikaci Strom nevznikly:** po zápisu z aplikace Strom už „nezapsáno“ neuvádí citaci rodiny
  s jedním rodičem (starší aplikace Strom ji posílá s prázdným sňatkem) ani pramen úprav v aplikaci Strom (ty
  aplikace nikdy nedostává) jako odebrané.
  Odkaz aplikace Strom, který otevírá terminál nebo něco dělá v počítači, výzkum aplikaci potvrdí, jakmile terminál
  naskočí nebo je hotovo, takže aplikace přestane čekat hned a ozve se, jen když se nic neotevřelo.
- **Rodinný materiál: v balíku zvlášť, s dávkami, odložený, dokud tu agent není, fotky a soubory aplikace Strom uložené s místy ve stromu:** `strom pack` a odebrání rodokmenu z
  tohoto počítače rozlišují skeny z archivů od rodinných fotek a originálů: balík říká, kolik čeho nese, a odebrání se
  na rodinné fotky a originály ptá zvlášť (bez výslovného ano zůstanou) – znovu je nikdo nestáhne. Balík nese i dávky,
  ve kterých aplikace Strom poslala rodinný materiál (název, lidé, poznámka), a rozbalení je vrátí. Balík, který by měl
  přes 4 GB, se odmítne dřív, než se cokoli zapíše, jednou větou: takový výzkum přenese zkopírovaná celá složka. Výzkum,
  který čeká na svého agenta, odloží úkoly k materiálu, který mezitím přijde, jako archiv; do fronty se vrátí, jakmile
  na něm agent zase pracuje.
  Portréty, fotky páru a soubory připojené v aplikaci Strom
  k osobě, páru, události nebo prameni se při odeslání stromu z aplikace uloží do výzkumu: každý soubor jednou (podle
  obsahu), jako záznam rodinného materiálu s titulkem, druhem, datem, poznámkou a svými místy ve stromu. Nový portrét
  si ponechá předchozí jako starší verzi. Soubor odebraný z místa v aplikaci se odebere jen tehdy, když aplikace pošle
  všechny své soubory, a jen to, co aplikace už dostala (nikdy soubor přidaný v jiném okně ani to, co přidal výzkum);
  `strom sync undo` ho vrátí a soubor sám se nikdy nemaže. Výzkum dává soubory aplikaci Strom zpět se stromem, balíček
  (`strom pack`) je přenese, originál páru poslaný z aplikace je materiálem obou partnerů a strom převzatý z aplikace
  přinese své soubory s sebou. Starší data výzkumu nepotřebují nic: schéma přejde na 3 samo, nic se nepřepisuje.
  Co aplikace Strom ukazuje z materiálu, říká, kde je který soubor použit
  (osoby, páry, události, prameny), kde z něj vznikly výňatky nebo citace a které úkoly ho potřebují; soubor odebraný ze
  všech míst ve stromu se ukáže jako odebraný a jde vrátit. Titulek, druh a datum se upravují u jednoho i mnoha souborů
  najednou (`strom input edit`, i z aplikace, s cestou zpět) a osoba přidaná k souboru stromu se stane jeho místem.
  Ve výzkumu s agentem jde vybrané soubory nechat roztřídit čtenářem (`strom material sort` nebo z aplikace): navrhne
  titulek, datum, druh a místa s důvodem a jistotou, nic nezapíše, nikdy nepřepíše, co nastavil člověk, a počítá se do
  limitů čtení z aplikace. Čtení jsou placená: třídění začne až po souhlasu člověka (v terminálu, v okně systému nebo
  v dialogu aplikace), nikdy samo ani na pokyn agenta.
  U souboru, který se rodiny zjevně netýká (snímek obrazovky, účtenka, omylem nahraný soubor), to čtenář řekne
  i s důvodem, aby ho šlo v aplikaci Strom skrýt; samo se nic neskryje ani nesmaže.
  Třídění čte textový soubor (.txt, .md) jako text a posoudí ho podle toho, co v něm stojí, během práce říká, kolik souborů už má hotových (aplikace Strom to ukazuje), a u každého souboru bez návrhu řekne proč (nic neřekl, nic nového, vynechán, čtení selhalo). Čtenář může také říct, který soubor je rubem jiné fotky nebo strany z těch, které dostal, a který obrázek je portrétem osoby, aby to aplikace Strom nabídla.
  Třídění materiálu se bez dotazu spustí jen tehdy, když ho přijal a podepsal most aplikace Strom; záznam zapsaný jinak
  (nebo zařazený starší verzí) se nespustí a je potřeba ho zadat znovu v aplikaci.
  Aplikace Strom u každého souboru ukazuje prameny z něj vytvořené, z něj vystřižené nebo s obrázkem stejného obsahu,
  i s osobami, které je citují, a zda je má její strom; soubor, u kterého třídění nic nenavrhlo, a soubor se stejným
  obsahem jako jiný jsou označené, aby se neposílaly znovu, a ve výzkumu s mnoha obrázky přijde seznam několikrát
  rychleji. Z aplikace jde najednou třídit až 1 500 souborů: po dávkách po 50, jedna za druhou, dokud běží most, každá
  v limitech čtení aplikace a ukázaná hned, jak je hotová; celý běh jde zastavit najednou. Soubor rodinného materiálu
  jde smazat natrvalo – jen člověkem (`strom input delete` nebo v aplikaci Strom po výčtu všeho, čeho se týká), nikdy
  agentem: jeho prameny si nechají text i citace, jeho obrázky a výřezy zmizí, jen když stejný obsah nedrží jiný soubor
  ani jiný výzkum, a zůstane jen v dřívějších zálohách výzkumu.

## 1.34.0

*15. 11. 2026 · patří k aplikaci Strom 3.29.0.*

- **Hlavní citace a jedno pořadí citací:** citace každého údaje jdou v každém souboru v jednom pořadí – nejdřív hlavní
  citace, pak záznam samotné události, další originály a zbytek podle toho, jak jsou jisté. Hlavní citaci volí jen
  člověk, v aplikaci Strom nebo v terminálu přes `strom event main`; agent ji nikdy nemění. `strom person|family|event
  show` ukážou pořadí i to, která citace je hlavní.
- **Citace odebrané v aplikaci Strom:** citace, kterou uživatel v aplikaci odebere, zůstane odebraná i po novém načtení
  verze výzkumu a výzkum ji znovu necituje; vrácení toho odeslání ji vrátí. Změna údaje, který výzkum mezitím stáhl, se
  v tichosti nikdy nezapíše: aplikace se dozví proč.
- **Samostatná práce s podmínkou:** když limit plánu agenta přeruší sezení, práce počká do obnovy limitu (v terminálu
  i v aplikaci Strom jako pauza), pak se znovu zeptá podmínky a pokračuje; přerušený úkol se vrátí do fronty. Hlášení
  agenta, že limit došel, se čte jako limit plánu i s časem obnovy.
- **Poznámky z aplikace Strom:** úpravy poznámky údaje od uživatele se vracejí do výzkumu, každá ke svému údaji,
  dřívější text zůstane v historii poznámky; odebraná poznámka nic neodebere. Vlastní událost kmotra nebo svědka z GEDCOM
  aplikace se pojmenuje v jazyce výzkumu.
  Vlastní druhé narození nebo úmrtí aplikace a její zápis narození či úmrtí se poznají i v polštině a nehlásí se jako
  nepřevzaté.
- **Domov, ve kterém už výzkum je:** `strom setup --home <složka> --use-existing` (i nastavení po souhlasu) vezme tu
  složku za domov tak, jak je – nic se nepřesouvá a stará složka zůstane, jak byla.
- **Odmítnuté příkazy:** příkaz, který oprávnění agenta odmítla, se uchová celý, i víceřádkový, takže ho `strom error`
  vidí celý; zkracuje ho až jeho hlášení.
- **Jiný rodokmen pod jménem výzkumu:** odeslání z aplikace Strom, ve kterém skoro nejsou osoby výzkumu, jen jiné
  (třeba ukázkový strom aplikace), se odmítne a nic se nezapíše; je-li to záměr, vezme ho `strom sync <soubor> --force`.
- **Nepřihlášený agent v terminálu:** čtenáři `strom read` i samostatná práce spouštějí program agenta v terminálu,
  který má vlastní přihlášení, ne to z desktopové aplikace. Když řekne, že není přihlášený, nic se nespustí a hláška
  řekne, jak se přihlásit; stejně se řekne i u čtenáře, který tak skončí, nikdy jen „auth“. `strom doctor` má vlastní
  řádek, jestli je agent v terminálu přihlášený.

## 1.33.0

*15. 11. 2026 · patří k aplikaci Strom 3.28.0.*

- **Archivy, kam smí jen prohlížeč člověka:** agent tam už nezkouší stahovač stromu ani hledání v katalogu. Jejich
  snímky jdou po jednom přes prohlížeč agenta (`strom media save`), jakmile to člověk povolí „přes prohlížeč“, jinak je
  člověk uloží ručně; brief i odmítnutí hned říkají tento další krok.
- **Snímky ukládané přes prohlížeč:** kniha se vezme z toho, na co úkol čeká, nebo ze stránky archivu; uložený soubor
  nese značku výzkumu, takže se nikdy nevezme soubor jiného výzkumu ze sdílené složky stažených souborů. Najdou se i prohlížeče snímků vestavěné do kódu stránky (OpenSeadragon
  uvnitř Reactu); prohlížeč, ke kterému strom nedosáhne, je ohlášen spolu s tím, co místo toho udělá člověk.
- **Hledání a historie:** hledání, které něco našlo, se zapisuje až po svém zdroji a bez zdroje řekne pořadí; zdroj
  nalezený omylem se odebere přes `strom search edit --drop-found`. `strom history hide|show` zkontrolují, co dostaly,
  dřív než se na cokoli zeptají; jedna událost se čte přes `strom history list --event <id>`.
- **Zápisy po snímcích, které právě přišly:** sezení začaté na úkolu, jehož uložené snímky právě přišly, se zapíše;
  výzkum, jehož každý zápis byl potom odmítnut, zapisuje znovu sám od sebe.
- **Z aplikace Strom:** údaj poslaný zpět v jiném tvaru téhož druhu (událost typu Census místo sčítání) se pozná jako
  tentýž údaj – beze změny, když se nic nezměnilo, úprava toho údaje, když se změnilo datum.
- **Slabé a očekávané snímky:** slabý snímek se uloží ještě jednou přes `strom media save --again` jako nová kopie vedle
  první, nic se neodebere a snímkem je ta nejostřejší; snímek, na který čeká úkol, řekne, kdo na něj čeká a další krok;
  stahování, které se ještě zapisuje, se počká, a `strom fetch --take` vezme seznam snímků i vedle plánu stránek.
- **Indexy:** index jiné farnosti se nikdy nenabídne přes příslušnost, která neříká kterou farnost; počítají se roky
  příslušnosti.
- **Příkazy, jak je agenti píší:** jiný název volby nebo příkazu se přijme, nebo se odpoví tím správným;
  `strom grep --in` se začátkem názvů souborů čte tyto soubory.

## 1.32.0

*14. 11. 2026 · patří k aplikaci Strom 3.28.0.*

- **Otázky nad rodokmenem jedním voláním: `strom query`.** Kolik mlynářů je v rodu, kdo žil v čísle 12, kdo se
  narodil ve Lhotě v 18. století: řádek za každý údaj osoby s hodnotou, místem, číslem popisným, datem, jistotou
  a prameny a s tím, jak je osoba příbuzná výchozí osobě, slovy — v jazyce výzkumu, se stranou (otcova, matčina)
  a generací, jak to říká kalkulačka vztahů aplikace Strom. Filtry podle druhu, povolání, hodnoty, místa, čísla, let,
  příjmení (i jeho dalších tvarů), pramene a stavu; čí údaje: přímá linie, pokrevní příbuzní (výchozí, i boční větve),
  i s partnery, nebo celý strom. `--count` a `--by generation|kin|place|decade|surname` je spočítají. Odvolané osoby
  a údaje nikdy, vyvrácené jen na požádání. **I vyprávění: `strom query --story <slovo>`** vypíše osoby a páry, v jejichž
  vyprávění slovo je, každou s větou a prameny, o které se opírá. Číslo domu zapsané i se slovem (č. 7, Nr. 7) už nemá
  slovo dvakrát, ani na kartě osoby.
- **Povolání i v českých, německých, latinských a polských tvarech:** mlynar najde i Müller a molitor; osoby se slovem
  jen ve jméně nebo poznámce se počítají zvlášť, se `strom find`, který je najde.
  **Vlastní tvary výzkumu: `strom occupation add|list|remove`.** Tvar, který seznam nemá (jiný jazyk, starý
  pravopis, povolání, které nezná), se přidá ručně, bez agenta — `strom occupation add olejník de:Ölschläger` — a zůstane
  u výzkumu; agent stejně přidá, co najde v pramenech, a řekne to, ručně přidané nikdy nemění. `strom query` řekne,
  když slovo není v žádném seznamu (hledá se jen tento tvar), i jak jeho tvary přidat. Vestavěný seznam zná o 40 řemesel
  a stavů z matrik víc (kostelník, hrobník, koželuh, lazebník, zvonař …).
- **Agent odpovídá na otázky nad rodokmenem příkazem `strom query`,** se jménem a ID osoby v závorce (aby šla otevřít v
  aplikaci Strom: `strom app --person P…`; aplikace před 3.21 otevře strom), celým vztahem a pramenem jeho názvem, a říká, jak jistý je každý údaj: vodítko ani pravděpodobný údaj
  nikdy jako fakt. Vyprávění jen ukazuje, kde hledat; čí je zápis, kdo je kdo a ověřování údajů jde dál jako dosud, z
  pramenů.
- **Události sdílené v aplikaci Strom** (sčítání domácnosti, stěhování) a vlastní událost kmotra nebo svědka na svatbě
  s rolí u cizí události se čtou z jejího GEDCOM i JSON, drží se u každého údaje a vracejí se, jak přišly; od aplikace
  3.28 se o tom, kdo událost sdílí, rozhoduje v aplikaci a synchronizace bere její změnu jako změnu uživatele. `ROLE`
  účastníka z GEDCOM 7 se čte i v souboru jiného programu. Sčítání osoby v JSON aplikace se už nevynechá. Výzkum založený ze stromu aplikace Strom převezme z jejího JSON vše, co dává její GEDCOM: sdílené události a role,
  kmotry, svědky a všechny účastníky události, příčinu úmrtí, věk a čísla domů, rozvod s datem, vztah každého dítěte
  ke každému rodiči, jméno po sňatku. Vlastní dlouhé poznámky uživatele zůstávají celé, už se nezkracují na 500 znaků.
  Výzkum založený ze stromu aplikace s dlouhou poznámkou s emoji mohl osobu nebo rodinu vynechat; další synchronizace
  ji doplní.
- **Fronta z aplikace Strom:** hledání v celé frontě (číslo úkolu nebo osoby, jméno, slova úkolu, jeho kniha, archiv nebo
  místo, bez ohledu na diakritiku; hledaný text se nikam neukládá); „jako další“ dá naposledy zvolený úkol první a jde
  přesně vrátit; práce na frontě otevře terminál, který ukáže, co se pustí, a spustí to až po „ano“ – určitý počet úkolů
  (`strom run --tasks N`, skončí po N vyřízených), nebo samostatnou práci jen pod podmínkou. Most k aplikaci ve velkém výzkumu mnohem méně pracuje, když se nic nemění.
- **Nastavení pro prohlížeče archivů, které prohlížeč vykresluje pomalu.** Kde prohlížeč vykreslí kartu jen zhruba
  jednou za sekundu (kreslení bez grafické karty, vzdálená plocha), potřebuje prohlížeč snímků archivu (ACTA PUBLICA)
  na jeden snímek minuty a ukládání vzdalo po 30 s se zprávou, že dlaždice nedorazily všechny. Ta zpráva teď jmenuje,
  co pomůže: `strom config set browser.tileWait 180` (60–600 s) — skript pak čeká, dokud dlaždice ještě přicházejí,
  a agentovi odpovídá „strom-wait“, dokud není hotovo. Bez nastavení se nemění nic.
- **Výzkum zapečetěný na jiném počítači jde číst bez převzetí:** náhledy `strom source split`, `strom sync <soubor>`
  a `strom input names` (co by rozdělení udělalo, co by rodokmen přinesl, která příjmení po sňatku by se přidala) se
  ukážou jako každé čtení; zápis (`--apply`, `strom sync --app`, `--undo`) dál čeká na převzetí výzkumu (`strom seal
  adopt`). `strom repair undo <razítko> --json` bez terminálu teď odpovídá jako `strom repair`: `status:
  "needs-consent"` s příkazem ke spuštění v terminálu, ne jen kódem 4.
- **Codex na Windows a jeho sandbox:** agent, kterému sandbox nedovolí číst nastavení nebo zapisovat do výzkumu, se
  dozví právě to, s příkazem ke spuštění mimo sandbox, místo aby hledal nastavení, které bylo zapnuté. Codex pouští strom
  ze sandboxu jen jako holý příkaz — bez `&`, roury nebo `cd` před ním, bez pomlčky (–) a bez uvozovek uvnitř textu
  v uvozovkách v argumentech; agent se to dozví (AGENTS.md, `strom guide`, rada sandboxu), i s cestou pro delší text:
  jeho příkaz v souboru v `notes/`, spuštěný přes `strom batch --file`. Úkol, u kterého sandbox nebo oprávnění třikrát
  za sebou nepustily strom k výzkumu (nic se nezapsalo), se odloží s důvodem a s tím, co pomůže (`strom task show`),
  a běh pokračuje dalším úkolem; vždy nejvýš jeden — když sandbox odmítá všechno, běh skončí jako dřív. `strom error`
  ukáže, které příkazy byly odmítnuty, zkrácené a zamaskované.

## 1.31.0

*12. 11. 2026 · patří k aplikaci Strom 3.27.0.*

- **`strom repair` už neodstraní práci, kterou poškozená historie skrývá.** Když se dá historie gitu výzkumu číst, ale
  je starší než jeho záznamy (cloudový disk vrátil starší `.git`, vedle něj kopie iCloudu jako `index 2`), `strom
  verify`, `strom check` i odmítnutý zápis hlásí `history-reverted` s počtem záznamů, které by oprava odstranila, a
  ukážou cestu, která nic neztratí: zálohu celé složky, `.git` ze zálohy nebo z Time Machine, nebo `strom seal accept`
  od uživatele. `strom repair`, který by odstranil víc než tři záznamy nebo jakýkoli takový záznam, řekne které a
  zeptá se uživatele v jeho terminálu; agent ho nikdy nespustí. Co oprava odložila stranou, vrátí `strom repair undo
  <razítko>` (uživatel ve svém terminálu, jedna zapečetěná operace), i po opravě z verze 1.30.

- **Jeden most na výzkum i po aktualizaci.** Most staršího stromu, který zůstal běžet vedle mostu výzkumu, skončí sám:
  když jeho nástupce najde výzkum v držení jiného mostu, při nejbližší kontrole, nebo když aktualizace smazala strom,
  ze kterého běží (dřív každých 16 sekund hlásil chybu). Předání mostu novějšímu stromu je i rychlejší: starý most
  odpovídá, zatímco se nový strom ověřuje.

- **Snímek ukládaný ze zobrazovače archivu počká, když prohlížeč jeho kartu nekreslí.** Prohlížeč nekreslí kartu za
  jinou kartou ani v zakrytém či minimalizovaném okně a zobrazovač snímků archivu pak nikdy neohlásil, že má všechny
  dlaždice: ukládání po 30 s vzdalo s „the viewer's tiles did not all come“ (ACTA PUBLICA). Čekání teď počítá jen čas,
  kdy prohlížeč kartu kreslí, a pokračuje, jakmile ji kreslí znovu; karta nekreslená 30 s se ohlásí jako taková. Když
  se zobrazovač mezitím přestránkuje, pod jménem jiného snímku se nic neuloží.

  **`strom fetch` ohlásí snímek, který stojí mnoho požadavků, stejně jako `strom connector test`.** Konektor postavený
  před verzí 1.30, který skládá každý snímek z dlaždic (sto požadavků na snímek, hodiny na knihu), stahoval bez varování.
  Teď první snímky stahování agentovi jednou řeknou, kolik stojí jeden snímek a jak dlouho tempem archivu potrvá kniha,
  i jak stahování na pozadí zastavit a co hledat nejdřív (jeden požadavek na snímek). Vychází z vlastního počítání
  stahování: archiv se kvůli tomu na nic dalšího neptá. Říká to i `strom fetch --status` a brief.

- **Připojení rodiny k vedlejší větvi je práce mimo linie.** Úkol, který by připojil lidi bez vazby na strom, pomáhal
  linii vždy, když je připojoval ke komukoli ze stromu – i k sourozenci předka, takže šel s linií, ačkoli práce mimo
  linie měla čekat na konci. Teď linii pomáhá jen připojení k člověku linie nebo k jeho partnerovi; připojení k
  vedlejší větvi patří do té větve a přijde na řadu podle její volby. Hypotéza linie a důvod uvedený agentem platí dál.
  `/status` mostu říká, jak úkol, na kterém se právě pracuje, linii pomáhá (funkce `working.helps`), aby aplikace
  mohla ukázat, proč jde s linií.

- **Výzkum v tabulce aplikace Strom.** Pro aplikaci Strom, která to umí ukázat, říká soubor pro aplikaci u každé
  osoby její místo mezi liniemi výzkumu podle stejného pravidla, jakým se řídí fronta: v linii (ve všech, do kterých
  patří), partner osoby z linie, vedlejší větev mimo linie (s linií, ke které byla přidána), nebo ostrov, který se
  stromem nic nespojuje; hlavička jmenuje linie a větve. U každé osoby jsou i úkoly, které čekají zvenku (dopis
  odeslaný nebo k odeslání, dotaz na rodinu, stránka k prohlédnutí), s tím, kde se který vyřizuje, a kdy osobu výzkum
  přidal. `GET /directions/people` mostu říká stejná místa živě, s otiskem, který opakuje `/status` (funkce
  `directions.places`).

- **Hypotéza rozhodnutá v aplikaci Strom.** U hypotézy, jejíž varianty říkají, čí je kdo dítě nebo který je to pár, se
  varianta vybere v aplikaci (nebo „žádná neplatí“, „nechat otevřenou“, „vrátit rozhodnutí“). Terminál výzkumu ukáže
  otázku s variantami a co zapíše, jednou se zeptá – Enter je ano – a proč (Enter ponechá slova aplikace) a zapíše to
  jako rozhodnutí uživatele v aplikaci Strom. Stejně se přijme i víc návrhů agenta najednou. Vybrat v aplikaci jde i hypotézu, jejíž varianty nikoho nespojují: zapíše se jen rozhodnutí, strom zůstane, jak je, a terminál to řekne před potvrzením. Zda jde o stejnou osobu
  nebo o sourozence, se dál rozhoduje v terminálu, na celé obrazovce hypotézy. Rozhodnutí je ve stromu hned: dítě nebo
  pár zvolené varianty se zapíše v témže uložení, s citací zdroje varianty, i v archivu – agent ho už znovu
  nezapisuje; co strom odmítne (dítě už má rodiče narozením), terminál řekne i proč a zapíše to agent. Při změně se
  odebere, co zapsalo předchozí rozhodnutí; při vrácení se odebere, co rozhodnutí zapsalo, pokud na tom mezitím nestojí
  další práce – další dítě, údaj nebo zdroj rodiny, sloučení, nikdy vlastní údaje osob (aplikace to ví předem); změnu,
  po které by stará vazba zůstala a nová se zapsat nedala, terminál řekne před potvrzením a Enter pak ruší, i u víc návrhů najednou; v terminálu to umí i `strom hypothesis decide --reopen` (jen uživatel). Pro aplikaci
  soubor Stromu říká, kdo a kde rozhodl, předchozí rozhodnutí, návrh agenta, co mluví proti každé variantě a kolik
  osob připojí ke stromu; `/status` mostu vypisuje čekající hypotézy (features `hypothesis.decide.link`,
  `hypotheses.accept.link`).

- **Zápis se najde znovu, i když archiv změní odkazy.** Kde zápis v knize stojí, se ukládá po polích: `strom source
  add|edit --folio` (strana nebo folio, jak je kniha čísluje, „fol. 12v“), `--image` (číslo snímku na portálu archivu)
  a `--call-number` (signatura knihy u zápisu mimo evidované knihy), vedle `--locator` pro zbytek (číslo zápisu).
  `strom source show` uvádí archiv, signaturu, folio a snímek pohromadě (snímek i z evidovaných skenů) a navrhne folio
  a snímek, které jmenuje starší umístění – sám je nikdy nezapíše; stávající prameny zůstávají, jak jsou. Soubor pro
  aplikaci Strom i jiné programy má jednu čitelnou PAGE složenou z polí („pag. 112, č. 3, snímek 57“) a signaturu jako
  CALN; samotná pole dostane aplikace Strom od verze, která je čte (feature mostu `sources.fields`), a jejich úpravy
  se vracejí synchronizací jako úpravy strany. Agent pole vyplňuje při zápisu a odkaz, který se už neotevře, podle
  nich dohledá. PAGE nikdy neřekne dvě čísla snímku ani folia: jmenuje-li starší umístění jiné číslo než pole, platí v
  ní pole (umístění samo zůstane), a `strom source edit` i `show` navrhnou zbytek umístění. Starší prameny se do polí
  rozdělí najednou příkazem `strom source split`: náhled, čím by se každý stal (umístění, v němž se nic nerozpozná,
  zůstane, jak je, až tři taková ukáže, jak stojí), rozdělení zapíše uživatel s `--apply` jedním krokem a jedním se i vrátí (`--undo`); agent ho jen
  nabídne. Rozdělit se dá i z aplikace Strom, která to nabízí (funkce mostu `sources.split`): náhled řekne, kolik
  pramenů, rozdělení se zapíše na kliknutí uživatele jedním krokem podle toho náhledu a vrátí se celé. Folio, snímek
  nebo signaturu, které uživatel smaže v aplikaci Strom, jež tato pole uchovává, smaže i výzkum (vrátí se se
  synchronizací); starší aplikace nesmaže nic. Když umístění neříká nic než folio a snímek, které už dávají pole,
  navrhne `strom source show` ho vyprázdnit a `strom source edit --locator ""` to udělá.

- **Drobnosti.** Údaj, jehož ověření uživatel posunul dopředu, je v souboru pro aplikaci Strom označený jako vyžádaný,
  takže aplikace už znovu nenabízí „Ověřit přednostně“. `strom error --note` skryje i skloňované tvary jmen a míst, která
  výzkum zná („z Brna“, „v Praze“). `strom task wait --request` najde soubor i tehdy, když je jeho jméno zadané v jiné
  normalizační formě Unicode (cesta napsaná na Macu, použitá na Windows). Co je na řadě – v menu před `strom run`
  i ve frontě aplikace Strom – je pořadí, v jakém úkoly bere `strom run`: když přijde řada na vyprávění, je první
  jedno vyprávění, ne všechna.

## 1.30.1

*9. 11. 2026 · patří k aplikaci Strom 3.26.0.*

- **Výzkum s historií poškozenou cloudovým diskem jde přijmout tak, jak je.** Když chybí nejstarší logy výzkumu a jeho
  historie (git) nejde přečíst (třeba u výzkumu, který byl v iCloud Drive), `strom verify` to řekne a u každého
  záznamu, který už nenajde zapečetěný, ukáže jedinou cestu: uživatel záznamy projde a ve vlastním terminálu spustí
  `strom seal accept`. Bez potvrzení jen spočítá, co by udělal; po potvrzení zapečetí záznamy tak, jak jsou, jednou
  operací, poškozenou historii odsune stranou (`.git-damaged-<kdy>`, nikdy nesmaže), založí novou a kopie iCloudu
  (`… 2.lock`) dá stranou. Žádný záznam se nezmění, nic se nesmaže; agent ho nikdy nespustí a jiné nálezy kontroly
  nepřijme. Dřív se na poškozené historii zastavil každý zápis i `strom check` a `strom repair` uměl jen vrátit
  starší stav.

## 1.30.0

*9. 11. 2026 · patří k aplikaci Strom 3.26.0.*

- **Údaje ověřené proti originálu.** Narození, křest, sňatek, úmrtí nebo pohřeb, který cituje původní záznam, ale
  zůstává pravděpodobný nebo možný, agent ověří proti tomu originálu: podívá se na sken a údaj buď povýší na doložený,
  nebo zapíše, proč zůstává, jak je. Starší výzkum se po aktualizaci jednou projde (jen osoby napojené na rodokmen,
  nikdo žijící; `strom fixes undo verify-originals` to vrátí), nové údaje průběžně. Ručně pro osobu, rodinu nebo jeden
  údaj, první ve frontě (`strom verify facts <koho>` nebo z aplikace Strom); hromadně pro linii, rod nebo celý strom
  s odhadem ceny – spustit to může jen uživatel (`strom verify bulk`); zastavit jde přes `strom verify stop`. Údaj, který
  uživatel v aplikaci Strom potvrdí podle skenu, agent nikdy nezmění – jen navrhne. Hodnota, kterou zadal uživatel nebo
  která přišla z rodokmenu, se nikdy nepřepíše: co se liší, je návrh k rozhodnutí uživatele. Kolik údajů čeká, řekne
  `strom check`, `strom doctor`, `strom stats` a `strom verify status`.
  Potvrzení v aplikaci Strom platí pro hodnotu, kterou uživatel viděl: údaj od té doby změněný se nepotvrdí.

- **Údaje z převzatého rodokmenu jsou chráněné.** Rodokmen z jiného programu (GEDCOM) dává vodítka: agent takový údaj
  změní jen podle záznamu, který cituje, a hodnota z rodokmenu zůstává uložená vedle („původně z rodokmenu: …“) a jde
  vrátit (`strom event revert`, `strom person revert`). Bez citovaného záznamu – a vždy, když o hypotézách rozhoduje
  uživatel – agent jen navrhuje, jako rozpor k rozhodnutí uživatele. Co uživatel zadal nebo změnil, v aplikaci Strom nebo
  ve stromu, agent nikdy nezmění: jen navrhne – ani souborem, který načte přes `strom sync`. Návrhy agenta jsou v `strom
  conflict list` a `show` poznat a uzavřou se samy, jakmile navržená hodnota platí. Výzkum založený dřív se po
  aktualizaci jednou označí (které údaje přišly z převzatého rodokmenu, které jsou uživatele): žádná hodnota se nemění a
  `strom fixes undo origins` značky vezme zpět; kolik hodnot a v kolika záznamech se označilo, řekne `strom fixes show origins`. Návrh, jehož hodnota se od jeho vzniku změnila (upravil ji uživatel), je
  zastaralý: přijmout ho nelze – přes novější hodnotu se nic nezapíše –, jen uzavřít s ponechanou hodnotou. Co návrh
  neunese (příčina změněná spolu s datem), řekne výsledek synchronizace, nikdy se neztratí.
  Hodnota, která přišla s rodokmenem z aplikace Strom a nikdo ji od té doby nezměnil, je chráněná jako hodnota uživatele.

- **Znovu převzatý rodokmen najde své lidi.** ID, která program dal lidem a rodinám (`_UID`, `EXID`, `_FSFTID`…
  z MyHeritage, Gramps, FamilySearch a dalších), se uchovají: rodokmen téhož programu převzatý znovu (nebo z jiného
  programu do výzkumu) podle nich najde lidi – nikdy dvakrát, nové údaje přibudou jako vodítka; novější soubor
  rodokmenu téhož programu, kde se změnilo jméno, pohlaví nebo datum narození, najde tutéž osobu a co se liší, přidá jako
  vodítko vedle údaje výzkumu a oznámí; osoba jen možná táž (soubor jiného programu, jiné ID FamilySearch) se oznámí,
  nikdy nespojí a nezapojí do rodiny, kde už je ta, kterou možná je, a `strom check` vypíše dvě osoby se stejným ID
  z rodokmenu k porovnání a sloučení. ID se s výzkumem vracejí do aplikace Strom. Co soubor má a
  nepřevezme se (média, vlastní značky programu), se ve výsledku spočítá. Ve výzkumu založeném dřív se ID dřívějších importů čtou z jejich souborů, takže ani znovu
  převzatý rodokmen ještě před označením nepřidá nikoho dvakrát.

- **Problém nahlášený v jednom souboru.** `strom error` zabalí, co je potřeba k poznání, co se stalo, do jednoho ZIPu
  ve složce Stažené soubory (jinak v aktuální složce): verzi, systém, `strom doctor`, agenty, konektory, most do aplikace
  Strom, výzkum jen v číslech, technické logy posledních 7 dní (`--since`) a příkazy, které skončily chybou. Nic
  z rodokmenu do něj nejde – jména, místa, poznámky, přepisy, snímky, cesty se jménem uživatele, přihlášení a tokeny jsou
  vynechané nebo nahrazené stálými kódy – a nic se neodesílá: soubor posílá uživatel sám, na adresu, kterou příkaz
  vypíše. `--about fetch|sync|agent|install|windows` přidá podrobnosti jedné oblasti (tabulka je v `strom error
  --help`), `--where` říká, kde se problém stal, `--note` ho popíše slovy uživatele (jde tak, jak je napsaná – nahradí se jen jména, která výzkum zná); údaje jmenovaných osob, rodin nebo
  knihy jen s `--with-data` a souhlasem uživatele. Agent požádaný o nahlášení problému se zeptá, kde se stal, příkaz
  spustí a řekne cestu – soubor nikdy neposílá, neotvírá ani nepřepisuje do chatu. V nabídce: Údržba → Nahlásit problém.
  Výzkum se jen čte, i rozbitý.

- **Soubor pro aplikaci Strom se zase zapíše i u výzkumu s hypotézou rozhodnutou s odůvodněním:** pro aplikaci od
  3.25.0 (nebo neznámé verze) ho `strom export gedcom` odmítl a `output/tree-strom.ged` po session zůstal starý (výzkum
  otevřený v aplikaci přes `strom app` se to netýkalo). **Sledování velkého výzkumu živě v aplikaci Strom se otevírá
  mnohem rychleji:** strom pro aplikaci se sestaví jednou pro každý stav výzkumu a zůstane uložený i po novém spuštění
  mostu, a během sledování se změna ohlásí, až je její strom připravený. Most už neskončí, když je disk výzkumu na
  chvíli nedostupný, a druhý most téhož výzkumu spuštěný navíc hned skončí a neběží dál bez povšimnutí.
  Aktualizace ve chvíli, kdy strom most spouští, už nenechá běžet dva mosty: zůstane jeden, na adrese, kterou aplikace sleduje.
  Aplikaci, která nejnovější strom už má, se znovu nic neposílá.
  Aplikace, která o to požádá, dostane strom s obrázky označenými podle obsahu a načte jen ty, které ještě nemá.

- **Údaj zobrazený nebo upravený v terminálu** (`strom event show`, `strom event edit`) se vypisuje v jazyce
  výzkumu. V aplikaci Strom už rodokmen převzatý do výzkumu nemá jako odkaz celého rodokmenu první řádek z něj:
  každý údaj uvádí svůj.
  **Rodokmeny z programů pro Windows v kódové stránce 1250 nebo 1252 („ANSI“)** se čtou se správnými písmeny – česky,
  polsky, německy, stejně jako v aplikaci Strom. Znak, který nejde přečíst, se ohlásí, nikdy se tiše nenahradí.

- **Codex v aplikaci ChatGPT, jak skutečně je.** Nastavení v ní už nemluví o hookách Codexu (ta věta patří Codexu
  v terminálu) a `strom doctor` radí potvrdit je jen v terminálu. Prohlížeč aplikace ChatGPT běží přes cloud ChatGPT
  a žádné pravidlo stromu nevolá: strom už netvrdí, že ho hlídá, a agent v ní chodí k archivu s omezením jen přes
  člověka (`strom task wait --images`). `strom doctor` a nastavení to říkají jako varování, s radou k dialogu ChatGPT
  „cloudový prohlížeč“ u takového archivu: *Zamítnout*, přístup ke všem relevantním webům nikdy. Codex v terminálu
  zůstává hlídaný – nově i jeho prohlížeč otevřený přes `createBrowserTab`.

- **Stahování snímků knihy, které konektor přeruší chybou,** řekne, které snímky nestáhl, a příkaz, který je stáhne
  (jen je – co přišlo, se znovu nežádá), skončí chybou (dosud hlásilo úspěch) a co zbývá, řekne i `strom fetch --status`
  a brief; stahování, které archiv cestou odmítne, končí jako dřív, s jeho vlastní radou. **Přepis potvrzený v aplikaci
  Strom krátce po půlnoci** nese nový den podle kalendáře tohoto počítače (dosud den předchozí).
  **Stavba konektoru:** `strom connector test` varuje, když jeden snímek stojí mnoho požadavků (dlaždice), a řekne, co
  hledat nejdřív – odkaz portálu na celý snímek nebo stažení celé knihy – s dobou, jakou by kniha trvala v tempu archivu;
  `strom connector new` cituje, co strom ví o podmínkách archivu.
  **macOS: aplikace Strom otevřená z výzkumu** (sledovat živě, soubor pro aplikaci) už nenechá v Docku mezi nedávnými
  aplikacemi ikonu Google Chrome: adresa jde rovnou do už běžícího prohlížeče, okno aplikace se otevře jako dřív.
  **Snímek, který měl uložit prohlížeč agenta a prohlížeč ho zadržel** (Chrome uloží jeden soubor webu sám, další až
  po povolení stahování více souborů), se ohlásí: Co čeká uvede web, kterému to jednou povolit v adresním řádku prohlížeče.

## 1.29.0

*8. 11. 2026 · patří k aplikaci Strom 3.25.0.*

- **Kdo rozhoduje hypotézy: uživatel, nebo AI.** Nová volba výzkumu (`strom config set hypotheses.decide`, otázka
  v úvodním nastavení spolu s ostatními volbami, Nastavení v menu stromu, nastavení výzkumu v aplikaci Strom):
  *rozhoduje AI* nebo *rozhoduje člověk*. Když rozhoduje AI, agent hypotézu rozhodne sám, jakmile
  citovaný záznam podpoří jednu verzi, vždy s verzí a důvodem; rozhodnutí uživatele nikdy nemění a větev deseti a více
  lidí mimo strom připojí jen na dva prameny bez námitky – jinak navrhne. Každé jeho rozhodnutí je označené jako
  rozhodnutí agenta, objeví se v přehledu změn a dá se kdykoli změnit; přepnutí volby nemění nic už rozhodnutého.
  Kde nic zvoleno není, rozhoduje AI – i v dříve založeném výzkumu; zpět na rozhodování člověka:
  `strom config set hypotheses.decide person`. Úvodní nastavení stromu doporučí rozhodování AI a nabídne ho jako první,
  zvolené *rozhoduje člověk* se uloží; kde rozhoduje člověk, zapne rozhodování AI znovu jen člověk, po druhém ano.

- **Každou hypotézu jde rozhodnout z menu.** Když rozhoduje uživatel, Co čeká nabízí i otevřené hypotézy bez návrhu
  agenta – rozhodnout s verzí a důvodem, nebo nechat otevřenou; když rozhoduje AI (výchozí), nabízí jen návrhy agenta.
  Z revize osoby a z odkazu aplikace Strom jde rozhodnout každou hypotézu, ať rozhoduje kdokoli, a rozhodnutou či
  odloženou hypotézu jde rozhodnout znovu s důvodem, staré rozhodnutí zůstane čitelné. Když rozhoduje uživatel, agent
  navrhne rozhodnutí všude, kde záznamy ukazují na jednu verzi.

- **Výzkum v aplikaci Strom zůstává zapnutý.** Propojení s aplikací Strom (most) se už samo nevypíná po dvou
  hodinách, kdy se ho nikdo neptá: běží, dokud se nevypne nebo dokud se nevypne počítač (`live.idleMinutes` je nově
  0; dříve nastavená hodnota zůstává). Aplikace Strom dostane přepínač u každého výzkumu a volbu v nastavení – do
  vypnutí počítače, nebo po dvou hodinách nečinnosti –, obojí se zapisuje přes most. Vypnutý v aplikaci zůstane most
  vypnutý (nová práce ve výzkumu ho nevrátí) a ponechá si adresu, takže opětovné zapnutí – z aplikace odkazem stromu,
  nebo příkazem `strom live start` – nepotřebuje nové propojení.

- **Aplikace agentů hlídané stejně jako agent v terminálu.** Vestavěný prohlížeč aplikace agenta dodržuje podmínky archivů stejně
  jako prohlížeč agenta v Chromu: archiv, který pouští jen prohlížeč člověka, je bez svolení člověka odmítnut se stejnou
  radou, povolený se zapíše a drží své tempo; místní stránky nic neomezuje. Příkazy stromu v terminálu aplikace platí
  stejně jako v příkazové řádce (co dělá jen člověk, most aplikace Strom); agent dostane pokyn spouštět strom přes svou
  příkazovou řádku. Z aplikace se nic nevypíná. Terminál aplikace pozná strom pod jakýmkoli jménem – jiného kanálu,
  druhé instalace, balíček spuštěný přes spouštěč balíčků, cestu k němu. Prohlížeč Codexu (v aplikaci ChatGPT) drží stejná
  pravidla podle adres v jeho kódu, jakmile jsou hooky stromu v Codexu potvrzené – `strom doctor` a `strom chat` řeknou,
  když čekají; kód bez adresy se nikdy neodmítne, jen zapíše. S potvrzenými hooky pustí archiv, který pouští jen
  prohlížeč člověka, se svolením „přes prohlížeč“ i prohlížeč Codexu, stejně jako prohlížeč agenta v Chrome (`strom net web
  --check --browser`, `strom doctor`, podklady agenta, aplikace Strom); bez potvrzení beze změny. Computer use zůstává
  nehlídané. Co strom u kterého agenta
  a aplikace hlídá: `strom doc R12`; agent s computer use dostane pokyn ovládat aplikaci Strom přes nástroje stránky
  v prohlížeči a výzkum přes strom.

- **Aplikace agenta bez agenta v terminálu.** Strom teď říká, co jde a co ne: rozhovor v aplikaci pokračuje, samostatná práce,
  čtení skenů a práce z aplikace Strom potřebují agenta v terminálu – řečeno dřív, než padne jakákoli otázka nebo
  odhad ceny. Nastavení a `strom doctor --fix` nabídnou jeho instalaci (lze odmítnout); `strom doctor` rozliší
  prohlížeč v rozhovoru a v samostatném běhu. Rozhovor bez něj čte skeny vlastním čtenářem skenů stromu.

- **Zdroj je přečtený uživatelem, jen když ho uživatel přečetl, a údaj doložený jen z originálu záznamu.** Čtenářem je
  uživatel u přepisu napsaného ručně v terminálu nebo potvrzeného v aplikaci Strom; co pod jeho účtem zapsaly importy,
  převody a dávky, už ne. Údaj je doložený jen s citovaným originálem záznamu s primární informací; bez něj se převede
  na pravděpodobný a důvod zůstane v jeho historii, ten, který doložil uživatel, zůstane a čeká v Co čeká na ponechání,
  nebo převedení na pravděpodobný (`strom fixes review proven-originals keep|lower`). Existující výzkumy se samy jednou
  opraví, změny jsou v přehledu změn (`strom fixes undo readers|proven-originals` je vrátí). GEDCOM z jiného programu
  nikdy neudělá uživatele čtenářem ani údaj doloženým. Potvrzení v aplikaci platí pro znění, ke kterému bylo dané, a dá
  se tam vzít zpět; s originálem záznamu s primární informací pak údaj smí být doložený, jinak nejvýš pravděpodobný.
  **Přepis, který uživatel přečetl nebo potvrdil, je uživatelův.** Mění ho jen uživatelův vlastní terminál nebo
  aplikace Strom – ať jde o jakýkoli příkaz (úprava, dávka, synchronizace, oprava, vrácení, import). Jiné znění od
  agenta se místo toho navrhne: poznámka u zdroje a jeden úkol pro uživatele na zdroj, který žádný agent nevezme ani
  neuzavře; rozhoduje se v Co čeká, odkazem z aplikace Strom nebo v aplikaci – navržené znění přijaté jako
  uživatelovo, nebo přepis ponechaný a totéž znění se už znovu nenavrhne; obojí jde vrátit (předchozí přepis i s potvrzením zpět,
  návrh čeká znovu).

- **Každý čtenář dokumentu s vlastním agentem, modelem a hloubkou uvažování a zdroj přečtený znovu z originálu.** `strom
  document read|again --agent/--model/--effort` (a `--blind-…` pro slepého čtenáře) nebo volba v aplikaci Strom; bez
  volby čte podle nastavení výzkumu, nikdy levnějším modelem. Výsledek říká, kdo četl – v terminálu, v souboru čtení i v
  aplikaci Strom. Zdroj se přečte znovu z originálu na tomto počítači (`strom document read --source S… [--clip …]` nebo
  z aplikace Strom), čtenáři přepis nevidí; nové čtení zůstane vedle zdroje, a kde se liší, postaví úkol obě znění vedle
  sebe – přepis, kdo ho četl, i potvrzení uživatele zůstanou, jak byly. Výřezy jednoho snímku, které se překrývají nebo
  dotýkají, se čtou jako jeden pohled a slova přepisu mimo přečtený výřez (záhlaví strany nad ním) se za rozdíl
  nepočítají. `strom fixes` bere čtení dvou čtenářů jako čtení prvního z nich: slepý čtenář s jiným modelem není nikdy
  dřívější model, se kterým číst znovu, a čtení, jehož některý čtenář četl dnešním modelem, se počítá jako přečtené jím.
  Přečíst znovu z originálu čte co nejlépe. Čtenáři dostanou, co výzkum o záznamu ví – druh, jazyk, datum a kde stojí,
  nikdy přepis ani jména –, a čtenář s modelem GPT navíc pokyn přepsat zápis uprostřed výřezu, sousední zápisy z okraje
  vynechat a zachovat původní pravopis písmeno po písmenu. S přepisem se porovná jen zápis zdroje (ten, který čtenář
  označí, jinak ten, který ve výřezu leží nejvíc); popisky sloupců bez protějšku („Dies:“, „Vater:“), záhlaví záznamu,
  které si píše výzkum, poznámky výzkumu i čtenáře v závorkách, dlouhé ſ proti s, nečitelné místo proti ničemu a slova
  mimo to, co přečetli oba, se za rozdíl nepočítají. Aplikace Strom dostane ve výsledku čtení, který zápis je zdroje,
  celý text slepého čtenáře, upozornění, když čtenáři určili jiný druh zápisu (sňatek × křest), a když porovnání nejde
  zapsat do výzkumu – třeba u výzkumu zapečetěného na jiném počítači –, řekne se to místo tichého vynechání. Čtenáři s
  modelem GPT (Codex, OpenCode) vidí malý výřez zvětšený až na zhruba 2000 px (nejvýš třikrát), i když je čtení snímků
  vyladěné na menší velikost (ladění měří celé strany a poloviny, nikdy malý výřez), ostatní jako dosud; zaregistrovaná
  ostřejší část snímku, která ukazuje celé místo – nebo celý výřez a mimo ní zůstane jen jeho okraj –, se použije, a u místa malého na skenu se nabídne ostřejší výřez z
  archivu – sám se nikdy nestáhne. Čtenář Codex běží bez upozorňovacího programu, pluginů, aplikací, hooků a pamětí z
  nastavení Codexu a bez prohlížeče a ovládání počítače jeho aplikace; nastavení Codexu se nemění.
  Model, který nainstalovaná verze Codex CLI nemá, ukončí čtení jako selhání čtenáře s tímto důvodem a s ním se zastaví i
  běh stromu: aktualizovat Codex (`npm install -g @openai/codex@latest`), nebo zvolit jiný model; modely z katalogu, který
  stáhl novější Codex než nainstalovaný, se nabízejí s poznámkou.
  Čtení vyžádané z aplikace Strom se přijme hned, i když jeho zařazení trvá déle (výzkum drží jiný proces): od první
  chvíle je vidět jako zařazené pod svým ID a pod ním se i přečte, a čtení, které pak zařadit nejde, je vidět jako
  selhané, i s důvodem; tentýž zdroj vyžádaný mezitím znovu se odmítne jako právě čtený.
  Volba modelu výzkumu (průvodce nastavením, Nastavení v nabídce stromu)
  u Opusu, Sonnetu i vlastního výchozího modelu agenta jmenuje model, na kterém naposledy běžel, když ho některý
  výzkum na tomto počítači viděl běžet – „Opus (teď Opus 5.5)“; `strom doctor` a nastavení to řeknou u uloženého
  modelu a aplikace Strom to dostane s nabídkou čtenářů. Neznámý se říká jako dřív. Uložený zůstává Opus nebo Sonnet,
  takže novější model své řady se použije sám; pevná verze zadaná ručně (`strom config set model.lead <model>`)
  se nabídne jako zvolená teď a zůstane pevná.
  Čtení, jehož slepý čtenář nepřečetl nic (selhal, nebo skončil bez zápisu), je čtením jen prvního čtenáře, jako čtení
  jedním čtenářem – nikdy se o všech zápisech neřekne, že se liší. Aplikace Strom dostane u každého místa, kde se dvě
  čtení liší, o jaký rozdíl jde – věcný (jméno, číslo, datum, osoba, místo, které nejde přečíst), nebo drobnost
  (pravopis, zkratka, interpunkce, popisek, velikost písmen) –, a kde je každý čtenář: čeká, čte, dočetl za tolik
  sekund, nebo selhal, i to, kterému čtenáři byl odmítnut model.
  **Zdroj přečtený znovu: co dál, volí uživatel.** Úkol vznikne jen z věcného údaje, který oba čtenáři přečtou proti
  přepisu stejně (jméno, číslo, datum, osoba, slovo, které přepis nepřečetl) – nikdy z drobností (pravopis, zkratka,
  interpunkce), z místa, na kterém se čtenáři neshodnou nebo které označí jako nečitelné, ani z místa, které už
  posoudil dřívější úkol. Úkol říká, kdo četl (agent · model · hloubka), že dva čtenáři stejného modelu jsou slabší
  doklad, a že čtení je jen vodítko: přepis se mění jen tam, kde to ukazuje sám snímek. Nová volba `read.sourceTask`
  říká, co dál: *ptát se* (výchozí) – čtení zůstane u zdroje jako neověřené, dokud uživatel nezvolí: projít ho
  s agentem hned, dát ho do fronty, nebo ho jen uložit (v terminálu hned po čtení, později `strom source reading S…`,
  nebo v aplikaci Strom); *vždy* – úkol hned; *nikdy* – bez úkolu. Jeden zdroj má najednou jeden úkol svých čtení.
  Čtení bez věcného údaje k rozhodnutí, jen s místy, kterými si čtenáři nejsou jistí, úkol samo nezaloží – ani při
  *vždy*; jen na slovo uživatele (`strom source reading S… --take queue --unsure` nebo v aplikaci Strom) dostane agent
  úkol projít každé takové místo na snímku: kde to snímek ukazuje jistě, přepis opraví i s důvodem, jinde napíše
  poznámku k prameni. Přepis potvrzený uživatelem agent nikdy nemění: místa, která nové čtení přečetlo, se místo toho
  navrhnou uživateli k posouzení (`--take review --unsure`).

- **Dále:** nápověda uvádí hodnoty každého nastavení s volbami a vysvětluje obě volby toho, kdo rozhoduje hypotézy;
  `strom help --human` uvádí všechny příkazy, které spouští jen člověk. Povolení archivu dané ve výzkumu mimo složku
  výzkumů upraví i pokyny agenta tohoto výzkumu a zadaný web (example.org) pokryje i adresy, které používají knihy
  výzkumu. Podmínky Hlavního archivu starých aktů ve Varšavě podle odpovědi archivu: snímky volně k užití, každý
  citovaný místem originálu – archiv, fond, signatura, strana nebo list. Rozpor zapsaný v dávce se štítkem pramene
  (`--claim "@s: …"`) teď cituje ten pramen; rozpor, který tak zapsala starší verze, ukazuje hodnotu bez syrového
  štítku a tam, kde to jde poznat, cituje svůj pramen v aplikaci Strom i v GEDCOMu. Skončený rozhovor už v aplikaci
  Strom nezůstává „při práci“, ani na vytíženém počítači, ani po změně jména počítače. Místo zapsané ve větě („v Lhotě
  v čp. 12“) si už neponechává předložky: kontrola nabídne obec tak, jak ji výzkum píše jinde, a záznam místa už
  nedostane jméno jako „v Lhotě v“ – taková jména zapsaná dřív se jednou opraví (vrátit: strom place undo).
  **Překrývající se výřezy jednoho obrázku jsou jeden.** Dva výřezy téhož obrázku, které označil výzkum a které se
  překrývají aspoň o 30 % menšího z nich, se spojí v jeden, který pokryje oba (výřez skoro celý uvnitř většího – detail,
  zápis vedle celé strany – zůstane); výřezy označené uživatelem zůstávají.
  Ve výzkumu z dřívějška se překrývající výřezy spojí jednou, každé spojení zapsané v historii; přepis i potvrzení
  uživatele zůstávají.
  **Úkol ve frontě z aplikace Strom.** Odkaz z aplikace na úkol ve frontě ho ukáže (co, proč, kdy hotovo) a nabídne
  projít ho s agentem hned (s tím, kolik podobné úkoly tady trvaly), dát ho ve frontě dopředu, nebo ho nechat.
  `strom doctor` říká, proč se dražší změna ladění ve prospěch přesnosti ponechává, a soubor hooků Codexu, který jen
  chybí nebo je zastaralý, už není varování – zapíše se znovu, až strom příště spustí agenta.

## 1.28.0

*6. 11. 2026 · patří k aplikaci Strom 3.24.0.*

- **Jak Strom funguje je přímo ve stromu: `strom doc`.** Dokumentace aplikace a výzkumu v češtině, angličtině, němčině
  a polštině je součástí stromu a čte se i bez internetu: `strom doc` vypíše kapitoly, `strom doc R10.1` jedno pravidlo
  i s tím, proč tak je, `strom doc <slova>` hledá v nadpisech, rejstříku pojmů a textu (bez ohledu na diakritiku a
  velikost písmen). U každého pravidla je odkaz na stejnou stránku na stromapp.info. Na otázku, jak nebo proč Strom
  něco dělá, odpovídá agent podle ní s číslem pravidla. Nápověda pro člověka (`strom help --human`) na ni odkazuje.

- **Hypotézu rozhoduje jen uživatel.** Agent už mezi soupeřícími vysvětleními nerozhoduje sám: navrhne verzi s důvody
  a hypotéza čeká v menu stromu v Co čeká – rozhodne se podle návrhu, jinak, nebo zůstane otevřená. Co rozhodnutí
  spojí, zapíše agent do stromu v další session. Dříve rozhodnuté hypotézy zůstávají, jak byly. Hypotéza, jejíž verze
  říkají, co by spojily, se rozhoduje jen s uvedenou verzí.

- **Rejstřík je vodítko, nikdy doklad.** Údaj, který cituje jen rejstřík, zůstane vodítkem, dokud se nepřečte a
  necituje samotný zápis – stejně jako u rodokmenu nebo vzpomínky.

- **Překlad vedle přepisu.** Záznam v jiném jazyce nebo písmu, než je jazyk výzkumu – latina, kurent, polština,
  azbuka –, dostane vedle doslovného přepisu i překlad do jazyka výzkumu.

- **Kde agent pracuje, pro mapu aplikace Strom.** Během práce agenta strom aplikaci říká, ke kterému místu patří kniha,
  kterou agent zkoumá – farnost nebo obec jejích zápisů, nikdy archiv –, aby ho aplikace při sledování práce mohla
  ukázat na mapě. Když to výzkum neví, nic neříká a aplikace zůstane u míst osoby. Práce na rodině uvede pár – manžela,
  jinak manželku – i rodinu samotnou, aby se aplikace mohla zaměřit na pár.

- **DigiArchiv SOA v Třeboni:** podmínky, jak je archiv potvrdil – ručně jen vybrané snímky, nikdy celá kniha, žádné
  nástroje ke stahování – a jak citovat trvalý odkaz na snímek.

- **Seznam před během ukazuje, co běh vezme.** V položce Nechat agenta pracovat samotného jsou mezi úkoly v pořadí, v jakém je agent
  vezme, i úkoly dějin míst, když na ně přijde řada – místa údajů k zařazení jdou napřed –, označené jako dějiny.

- **Podmínka běhu na jednom řádku.** Co podmínka (`run.gate`) odpověděla, jak se ptá – před každým sezením, nebo při
  ručním spuštění jednou – a její strop se před prvním sezením řeknou na jednom řádku, ne na třech. Agent, který čte
  webové stránky přes vlastního pomocníka, se už nehlásí jako bez nástroje na čtení webu; nástroj, který opravdu
  chybí, se řekne v jazyce výzkumu.

## 1.27.0

*5. 11. 2026 · patří k aplikaci Strom 3.23.0.*

- **Snímky uložené ručně vrátí svůj úkol samy.** Kde se snímky archivu ukládají ručně – archiv, kam smí jen prohlížeč
  člověka, nebo archiv, jehož podmínky nic jiného nedovolují – výzkum požádá o knihu a čísla snímků a připraví pro ně
  složku ve schránce (inbox). Co se tam uloží, se převezme samo: hned, když běží most do aplikace Strom, jinak při
  startu dalšího sezení; jinak pojmenované soubory podle pořadí, když jich je tolik, kolik snímků chybí. Úkol se vrátí
  do fronty, až jsou tam všechny snímky; u části z nich Co čeká ukazuje, kolik je uloženo z kolika a které chybí. Kniha
  takového archivu už neplatí za volně stažitelnou a výzkum k ní nenabízí stavbu stahovače – i knihy a čekání ze
  starších verzí, bez přepisu čehokoli.

- **Na to, co čeká, jde odpovědět z aplikace Strom a snímky, na které úkol čeká, z ní poslat.** Odpověď napsaná v
  aplikaci vrátí úkol do fronty stejně jako odpověď v terminálu; uloží se celá a s poznámkou, že přišla z aplikace.
  Úkol, který mezitím čeká na něco jiného, zůstane beze změny. Snímky, na které úkol čeká, jdou z aplikace rovnou k
  němu: očíslované podle snímku, který aplikace uvede, jinak podle jména souboru, jinak podle pořadí chybějících; PDF
  stránku po stránce. Snímek s číslem, které výzkum už má, se odmítne, pokud ho nemá nahradit – ten předchozí se stáhne
  a zůstane uložený, nikdy se nesmaže. Snímek shodný s jiným, už převzatým snímkem se odmítne s tím, kterému je shodný,
  a nic se nepřevezme. Převezmou se stejně jako snímky uložené ručně a úkol se vrátí, až jsou tam všechny. Web s jednou
  knihou úkolu ukazuje také svou složku a kolik snímků v ní je. Weby jednoho archivu – třeba digitální archiv a
  badatelna jednoho zemského archivu – čekají na jednom místě pod jménem archivu i s jeho adresou.

- **Agent se mostu nedotkne.** Co aplikace Strom posílá mostem, patří člověku. Hooky agenta odmítnou příkaz nebo
  stažení webu, které čte adresu mostu nebo ho volá, a agent se tajnou adresu nikdy nedozví.

- **Prohlížeč agenta se řídí stejnými pravidly jako jeho stahování webu.** Každá stránka, kterou agent otevře v Chrome,
  se počítá a zpomaluje spolu s jeho ostatními požadavky na týž web; web, jehož podmínky automatizaci zakazují, web,
  který odmítl, cesta, kterou zapovídá jeho robots.txt, i most mu zůstanou zavřené. Archiv, kam smí jen prohlížeč
  člověka, se mu otevře jen se svolením člověka „přes prohlížeč“, po jedné stránce, lidským tempem. Odkaz Svolení… v
  aplikaci Strom u toho, co čeká na snímky takového archivu, otevře tuto otázku, i když k archivu žádný stahovač nevede.
  Prohlížeč nebo ovládání počítače jiného agenta – Codexu, Antigravity – takovou kontrolu nemá: agent s ním do takového
  archivu sám nejde a snímky uloží člověk ručně. `strom doctor`, brief agenta a Co čeká jednou řeknou, s jakým agentem a
  rozšířením prohlížeče by je agent uložil sám, nebo že rozšíření chybí. Nic se nevypíná: prohlížeč a ovládání počítače
  desktopových aplikací agentů výzkum nehlídá a nedoporučuje – hlídá prohlížeč agenta v Chrome a jiný prohlížeč agent
  použije, jen když o to člověk výslovně požádá. `strom doctor` a brief agenta to říkají výslovně a agent ví, že nikdy
  nepracuje v kopii výzkumu, kterou desktopová aplikace agenta otevře ve vlastním worktree. Aplikace Strom se z mostu
  dozví, zda je prohlížeč agenta připravený, chybí rozšíření, nebo agent nemá žádný, který výzkum hlídá.

- **Prohlížeč agenta uloží snímky sám, po jednom.** Kde člověk archivu, kam smí jen prohlížeč člověka, dovolí přístup
  „přes prohlížeč“, agent otevře v Chrome jeden snímek a uloží to, co ukazuje prohlížeč snímků archivu – nikdy víc, než
  prohlížeč dává, nikdy větší než originál, lidským tempem. Uloží jen snímek, který karta ukazuje na jeho vlastní adrese
  – prohlížeč posunutý na jiný snímek se odmítne a nic se neuloží. Výzkum uložený soubor převezme ze složky stažených
  souborů do složky úkolu pod jeho číslem a úkol se vrátí, až jsou tam všechny jeho snímky. Svolení jde nově dát i
  takovému archivu ze seznamu výzkumu, ke kterému nevede žádný stahovač. Stahovač archivu, jehož prohlížeč ukazuje
  snímky po dlaždicích, ukládá přes tento prohlížeč také, i část snímku; stránku knihy otevře jednou a nikdy ji
  neobnovuje. Kontrolu, zda je u počítače člověk, agent nikdy neprochází. Archiv, jehož robots.txt brání všem robotům v
  celém webu, se bere jako archiv, kam smí jen prohlížeč člověka. Co seznam archivů výzkumu nechává na ruce člověka, se
  dál ukládá ručně – cesta k záznamům, kterou robots.txt zavírá všem robotům, jmenovitý zákaz agentů AI (jako u
  eBadatelny SOA Praha), podmínky, které nic jiného nedovolují, nebo prohlížeč snímků, který je bere z obrazového
  serveru zavřeného všem robotům.

- Podmínka samostatné práce agenta, která by nespustila úkoly spuštěné ručně, se řekne jednou, pak už jen „Přesto
  spustit?“. Podmínka týdne předplatného uvádí využití za týden proti tomu, co je zatím dovoleno, a jak se počítá.
  `strom help --human` uvádí pořadí úkolů, práci mimo linie, opravy a ponechání rozporu mezi příkazy člověka. Výzkum s
  OpenCode pokračuje i po sezení, které OpenCode řádně uzavřel, ale ohlásil jako neúspěšné, a po přechodné chybě sítě –
  totéž sezení se po krátkém čekání obnoví, v rámci času sezení. Když sandbox Codexu nepustí strom k výzkumu – i v
  rouře a na Windows i u příkazu zadaného přes PowerShell –, nebo když příkaz stromu odmítnou už pravidla Codexu, než
  se spustí (na Windows strom v rouře nebo za `;`), výzkum se hned zastaví s tím, co zůstává volbou člověka,
  a takové
  sezení úkol nikdy neodloží. Díky za hlášení na GitHubu. Změnu čtení snímků, kterou výzkum udělal sám a po které se
  četlo zřetelně méně jistě, hned vrátí – už ne až po 60 dnech – a `strom recent` to uvede.

- Výzkum zná víc archivů Česka, Německa a Polska s jejich podmínkami – co který dovoluje automatickým nástrojům, jeho
  tempo a kam smí jen prohlížeč člověka. Nově mezi nimi archivy měst Brna a Ostravy, Vojenský ústřední archiv, Arcinsys
  Hesenska, Dolního Saska a Brém a Šlesvicka-Holštýnska, invenio a pamětní kniha Spolkového archivu (jen prohlížeč
  člověka), galerie matrik bývalých východních území v AGAD, LubGens (jen prohlížeč člověka) a rejstříky polských
  genealogických spolků. Dalších pět českých, kam smí jen prohlížeč člověka: Acta Publica Moravského zemského archivu
  (snímky už ne přes stahovač, ani se svolením z dřívějška – to zůstává, jak bylo dané; přes prohlížeč nejméně 4 sekundy
  od sebe), eBadatelna SOA Praha a obrazové servery SOA Litoměřice, ZA Opava a policejních přihlášek Národního archivu
  (jen ručně). Digitální badatelny SOA Litoměřice a ZA Opava berou snímky z těchto serverů, takže i jejich snímky se
  ukládají ručně – svolení „přes prohlížeč“ se u nich nenabízí. U úkolu, který už na takové snímky čeká, se řekne jen,
  že čeká na snímky uložené ručně, bez nové rady k čekání. Stahovač, vytvořený pro takový archiv dřív, se odmítne před
  jakýmkoli požadavkem, i jeho zkouška, a řekne, co zbývá: svolení člověka „přes prohlížeč“, nebo ruční uložení.

- Se vším z 1.26.1: přerušený zápis už výzkum natrvalo nezablokuje.

## 1.26.1

*4. 11. 2026 · patří k aplikaci Strom 3.22.0.*

- **Přerušený zápis už výzkum natrvalo nezablokuje.** Příkaz zastavený mezi `git add` a commitem (ukončený agentem, nebo
  na Windows s indexem gitu drženým jiným programem) mohl nechat své soubory v indexu gitu: každý další zápis pak končil
  „data výzkumu se změnila mimo strom“, ačkoli `strom verify` ani `strom repair` nic nenašly. Nové soubory, které takový
  zápis nechá v indexu (ve složce už nejsou a v historii nikdy nebyly), nejsou ničí změna – další zápis je sám vrátí a
  pokračuje. `strom repair` vrátí vždy celý index k zapečetěnému stavu, i se změnou záznamu, která v něm zůstala. Zámek,
  který nechal git ukončený uprostřed práce (`.git/index.lock`, starší než 10 minut), `strom repair` odstraní a zápis,
  který na něm skončí, to řekne. Záznam opravdu smazaný nebo upravený mimo strom se hlásí jako dřív.

## 1.26.0

*4. 11. 2026 · patří k aplikaci Strom 3.22.0.*

- **Linie výzkumu z aplikace Strom: založit, upravit, pozastavit, seřadit.** Linii jde v aplikaci založit nebo upravit
  (osoba, směr, otázka, meze), pozastavit, ukončit nebo znovu spustit; pořadí linií je pořadí práce a stránka telefonu
  linii posune nahoru nebo dolů a pozastaví. Práce mimo linie – vedlejší větev, kam žádná linie nesahá, třeba sestra
  předka a její rodina – teď přijde občas, jeden úkol z deseti sezení, místo jen na konci. Každá taková větev může mít
  vlastní volbu (občas, na konci, normálně jako práce linií, nikdy, nebo přidat k linii) a u větve, která roste, se v Co
  čeká navrhne linie: přidat k linii, založit pro ni linii, nechat, jak je, nebo nezkoumat. Manžel nebo manželka předka
  patří k linii předka a linie s otázkou má v sobě svou osobu. Kterýkoli úkol jde udělat hned nebo dát na konec a každý
  úkol ve frontě říká, proč stojí tam, kde stojí. V terminálu: Nastavení → Samostatná práce agenta → Práce mimo linie,
  `strom offline`, `strom task order`.

- **Přepsané vyprávění nic neztratí.** Když výzkum vyprávění napíše znovu – víc údajů, lepší čtení, vyprávění převzaté
  ze staršího výzkumu – každý údaj, pramen a odkaz předchozí verze zůstane, nebo odejde jen záměrně s důvodem, který se
  uloží k vyprávění. Prameny, o které se vyprávění opírá, jsou u něj vidět, u každého údaje název a adresa, i když je
  text nejmenuje, i pramen, který text jmenuje jen kódem; aplikace Strom je dostane s vyprávěním. Údaj z vodítka v textu
  říká, odkud je.

- Velký rodokmen převzatý ve Windows (zhruba 1 500 osob a víc) už neskončí chybou gitu o příliš dlouhém příkazu
  (ENAMETOOLONG) bez jediného zapsaného údaje: vše převzaté se zapíše.

- Na velkém výzkumu (stovky úkolů ve frontě, hodně věcí k vyřízení) už aplikace Strom neříká, že výzkum neodpovídá,
  když jeho agent pracuje: spojení s aplikací spočítá stav výzkumu jednou pro každou změnu, stranou, a aplikaci mezitím
  odpovídá hned – i během denního úklidu, hledání oprav strom, čtení historie po každé změně a přípravy přehledu pro
  widget na ploše.

- Vyprávění i poznámka přijdou do aplikace Strom s mezerami, jak jsou napsané: dvě mezery mezi slovy, nezlomitelná
  ani úzká mezera už se nemění na jednu obyčejnou.

- **Co rozhoduje uživatel, zůstává jeho.** Rozpor výzkumu s úpravou z aplikace Strom, schválení vyprávění nebo jeho nové
  verze a odpověď u větve, která roste, rozhoduje jen uživatel – v aplikaci nebo v Co čeká; agenta strom odmítne a ten
  jen řekne, že to čeká. Vzít zpět, co aplikace poslala nebo co se synchronizovalo (`strom sync undo`), a zahodit strom,
  který čeká, je také jen na uživateli. Volba aplikace „Nechat na agentovi“ takový rozpor agentovi předá; strana vybraná
  v aplikaci se v terminálu jen potvrdí, důvod je nepovinný. Ztotožnění míst: „Nevím“ jde i u rozporu polohy a u návrhu
  zápisu názvu a „Vždy první kandidát (A)“ převezme kandidáta i u rozporu – nikdy přes ručně zadané souřadnice. Terminál
  mluví slovy aplikace: vodítko, doložené, vyvrácené, Nevím, Žádný z nich, stejné volby strany. Takový rozpor, který
  dřív rozhodl agent, najde `strom fixes show edit-decisions` a znovu ho otevře pro uživatele; rozhodnutí agenta zůstane
  v poznámce (`strom fixes undo edit-decisions` ho vrátí).

- **Podmínka týdne předplatného bere celá čísla od 0 do 99 a drží strop.** Menu i `strom config set` odmítnou desetinné
  číslo nebo 100 (dřív se uložilo a každý běh pak skončil) a menu nastavený strop zachová; se stropem se rozběhnuté
  sezení požádá o dokončení, když týden dosáhne stropu, ne až při 99 %. Úkol odložený do data se vrátí v ten den, jak
  teď říká i nápověda. Příchozí snímky probudí jen úkoly, které na tu knihu čekají – nikdy kontrolu webu, kterou dělá
  člověk, a dopis jen tehdy, když čeká na tu knihu.
  Úkoly takto dřív probuzené najde `strom fixes show woken-waits` a znovu čekají, jak čekaly.

## 1.25.2

*3. 11. 2026 · patří k aplikaci Strom 3.21.2.*

- **Brána týdne předplatného už neukončí běh kvůli jedné nepřečtené odpovědi.** Zeptá se znovu, pak čtvrt hodiny počká
  a řekne, co dostala. Nepřihlášený agent se ohlásí už před prvním sezením i s postupem přihlášení; výchozí složka
  agenta zadaná v prostředí se vynechá, takže agent zůstane u svého obvyklého přihlášení.
- **Ztotožnění míst: kontrola zapíše, co zjistí, do záznamu místa.** Staré názvy a pravopisy, jiné tvary místa
  v údajích a chybná fara (odebraná i s důvodem) se zapíší do záznamu i tam, kde souřadnice zadala osoba, nikdy jen
  do dějin. Tvar blízko místa, které záznam už má, se odmítne a řekne se, jak ho k tomu záznamu přidat; dva záznamy
  jednoho místa jde sloučit. Na prvním místě je dnešní název (místo dnes v Polsku polsky, německý název jako
  historický). Otázka u místa nikdy nebere osobě její souřadnice. Už ztotožněná místa se jednou samy srovnají (názvy
  zapsané i s jazykem a roky jako text, dnešní název první, souřadnice osoby, staré názvy jen v dějinách) a krok jde
  vrátit. Souhrn sezení o místech začíná tím, co se udělalo – ztotožněno, ověřeno, s otázkou, nedohledáno – a jedno
  sezení vezme víc míst sousedních oblastí. Z „v Lhotě v čp. 12“ už nezůstane místo „v Lhotě v“:
  místem je obec, jak ji výzkum píše jinde, i když ji věta skloňuje. Každý název se do záznamu místa zapíše jen jednou.
- **Fronta míst se po vyřízení míst vyprázdní.** Místo ztotožněné, ověřené, předané k otázce nebo nedohledané odejde z
  fronty se všemi svými tvary, i s tím, který fakta mezitím píší jinak; místa, která sezení už udělalo, se znovu neberou
  a počet čekajících sedí. Co ve frontě nechala dřívější verze, se odebere samo (jen vyřízená místa, krok jde vrátit);
  kontrola vyžádaná u místa, které čeká na ztotožnění, zůstane jako kontrola, a kontrola čekající u tvaru, který fakta
  nově píší jako jiné místo, přejde s nimi k tomu místu. Každý krok nad místy jde vrátit vlastním
  číslem, i když čeká jiný (také odpovědi člověka). Chybné jméno v záznamu místa — překlep ze záznamu, který už žádný
  fakt nepíše, jméno jiného místa — jde odebrat i s důvodem (`strom place names L… --drop`); sezení nad místy vidí další
  jména záznamu s jazykem a roky; kontrola může uvést, o jaký zdroj se opřela; příslušnost jde zadat i k jednomu roku.
- V rozporech úpravy z aplikace už číslo domu, které značku má, nedostane značku podruhé (polsky „nr domu nr domu 12“),
  a pomlčka v titulku je podle jazyka výzkumu.
- Plán toho, co agent udělá dál, už nespadne na čekajícím vyprávění o manželích: jmenuje oba manžele.

## 1.25.1

*3. 11. 2026 · patří k aplikaci Strom 3.21.1.*

- **Podmínky archivů ověřené znovu, přibyly polské zdroje.** Podmínky a robots.txt všech archivů, které strom zná,
  byly 3. listopadu 2026 přečteny znovu. eBadatelna SOA Praha nově nepouští k digitalizátům žádné roboty (její
  robots.txt z 2. listopadu): její snímky jen přes prohlížeč člověka, stejně jako u třeboňského archivu, který
  požadavky stromu nově odmítá. Podmínky Porta fontium jsou ocitované (po jedné stránce, pro vlastní výzkum, s
  uvedením zdroje a adresy). Nově: Skanoteka PTG (minuta mezi požadavky), GenBaza,
  BaSIA, Genealogia w Archiwach, litevské Metrikai a archivy ve Lvově, Žytomyru a Rivném (za ověřením robota nebo
  zavřené AI agentům: jen prohlížeč člověka), Polona a Slezská digitální knihovna (volná díla), Malopolská digitální knihovna (jen pro vlastní potřebu, nikdy hromadně) a pro místa v Polsku
  názvy z PRNG Geoportalu a Słownik geograficzny, s vlastním hledáním.
- **Polské texty opravené, zkopírovaný příkaz funguje.** Polské menu, zprávy, instalátor i tyto poznámky prošly
  revizí: všude stejné pojmy jako v aplikaci Strom 3.21.1 (Księga rodu, krátké pomlčky), opravená gramatika a tvary
  čísel; data se píšou jako v aplikaci, bez úvodních nul (3.11.2026), měsíc v pádu, který chce předložka
  (przed majem 1880). Příkaz `strom unpack "…"`, který se ukáže po
  zabalení výzkumu nebo před jeho odstraněním, má teď ve všech jazycích rovné uvozovky, takže po zkopírování funguje.

## 1.25.0

*3. 11. 2026 · patří k aplikaci Strom 3.21.0.*

- **Polsky.** Výzkum mluví polsky: menu, jeho hlášky, co zapisuje do výzkumu, instalátor i stránka telefonu; poznámky
  a role v souboru pro Strom jsou polsky. Polský systém se pozná sám, jinak `strom config set lang pl`. Nápověda pro
  agenta zůstává anglicky.
- **Widget Strom i na Windows, a otevře osobu.** Výzkum teď zapisuje to, co z něj ukazuje widget Strom (na čem se pracuje,
  nálezy za posledních 24 hodin, co čeká), i na Windows, do `%USERPROFILE%\.config\strom\widget`, se značkou verze
  strom, která je zapsala. Widget, který zrovna čte svůj soubor, most nikdy nezdrží. `strom uninstall` odebere i soubory
  widgetu, také na Macu; výzkum a nastavení zůstávají.
  Řádek nebo nález widgetu Strom o jedné osobě otevře v aplikaci Strom právě tu osobu (její
  stránku, strom kolem ní), to, co čeká, otevře oddíl Čeká výzkumu (aplikace, která je ještě otevřít neumí,
  otevře strom jako dosud).
- **Čísla domů za jménem obce.** Místa zapsaná jako jméno se samotným číslem (`Lhota 16`) teď jde opravit také
  (`strom fixes run street-places`): místem bude obec a číslo jejím domem – jen když člověk za každou obec zvlášť
  potvrdí, že její čísla jsou domy, a předtím vidí, kterých údajů se to týká. Části města s číslem (`Praha 5`) se
  nikdy nenabízejí. Odpověď se pamatuje ve výzkumu a `strom fixes undo street-places` vše vrátí.
- **Návrat v čase.** `strom history back <změna>` vrátí výzkum do stavu po dřívější změně: nejdřív ukáže, co se vrátí
  a co se vyřadí, a pak jen na „ano“ člověka v terminálu. Nic se nemaže: záznamy přidané od té doby se vyřadí a i sám
  návrat jde stejně vrátit. Odkaz `strom-research://back` ho otevře k jedné změně;
  přehled mostu návrat odliší.
- **Ztotožnění míst.** Výzkum ztotožňuje místa svých záznamů (`strom place identify`, `propose`, `unlocated`): místo
  jisté ze záznamů dostane souřadnice, jména a farnost v čase; kde jistota není, zeptá se člověka s nejvýš třemi
  kandidáty, nebo řekne, co by rozhodlo. Otázky čekají v oddílu Čeká, most je nabízí aplikaci Strom a `strom place
  undo` vezme poslední odpověď zpět. Frontu míst, kterou aplikace Strom zadá ztotožnit hned, lze pustit v tolika
  sezeních za sebou, kolik člověk zvolí, každý počet s časem a cenou. U každého jména místa je poznat, zda je to zápis
  ze záznamů, nebo jiné jméno místa (jiný jazyk, starý název), a jméno zadané oběma způsoby je v místě jednou. Soubor
  Strom dává aplikaci Strom 3.21.0 ztotožněná místa s jejich jmény, polohou a farností.
- **Druhy dějin.** `history.kinds` určuje, jaké druhy událostí dějiny míst hledají (války, epidemie…). `strom history
  align` nejdřív řekne, co by skryl, znovu ukázal a hledal, a provede to jen na „ano“ člověka; nic nalezeného se nemaže.
- **Vedlejší větve nakonec.** Ve výzkumu s více liniemi čeká práce, která žádné linii nepomáhá, až linie nebudou mít
  co dělat (`queue.offLine`: nakonec, podle priority, nebo nikdy).
- **Aktualizace bez přerušení práce.** `strom update` instaluje každou verzi do vlastní složky, takže rozběhnutá práce
  nebo rozhovor pokračuje se svou verzí; starší verze odstraní další aktualizace nebo `strom tidy` a `strom doctor`
  je vypíše. Most aplikaci Strom odpovídá i během vlastní obnovy a během sestavování souboru stromu.

## 1.24.0

*31. 10. 2026 · patří k aplikaci Strom 3.19.0.*

- **Místa zmapovaná jednou pro všechny výzkumy na tomto počítači.** Místo, které jiný výzkum tady už přiřadil k regionům
  dějin, se převezme, když jde jistě o totéž místo (stejný název a stejné souřadnice, farnost nebo okres) a všechny
  výzkumy ho přiřazují stejně; přechází jen přiřazení místa, nic z rodiny. Místo stejného jména, které jistě totéž
  není, dostane agent jako návrh; sám přiřazuje jen zbytek. `strom history adopt --dry-run` řekne, co by se převzalo. Otázka na zapnutí nebo vypnutí událostí
  dějin říká, že platí pro všechny výzkumy na tomto počítači, i jak to změnit jen pro jeden výzkum.
- **Opravy výzkumu pro aplikaci Strom.** Most vypíše, co `strom fixes` ve výzkumu nabízí (název, co dělá, kolik
  položek, stav, jestli jde vrátit), zdarma a bez zápisu; odkaz `strom-research://fixes` otevře opravu v terminálu
  výzkumu, kde se oprava i její vrácení vždy nejdřív potvrzuje.
- **Stránka každého skenu v aplikaci Strom.** Soubor pro Strom dává teď každému prameni stránku jeho skenu v online
  archivu: stránku jeho prvního obrázku, jinak vlastní adresu pramene. Aplikace Strom ji nabídne u výřezů, které soubor
  vynechává, a u pramenů bez výřezu. Jen veřejná webová stránka, nikdy adresa fondu; standardní soubor GEDCOM nechává
  adresu v poznámce. Datum verze výzkumu v souboru pro Strom nese i čas, takže aplikace ukáže den, kdy vznikla, i kolem
  půlnoci.
- **Vlastní rod osoby z aplikace Strom.** Když aplikace Strom u osoby označí, že zakládá vlastní rod nebo rod
  rodiny nenese, `strom sync` to uloží do výzkumu a soubor pro Strom to vrací, takže další odeslání i jiné zařízení
  ukážou stejné rody; sloučení dvou osob značku zachová. Standardní soubor GEDCOM o tom nic neříká. Potřebuje aplikaci
  Strom 3.19.0.
- **Číslo domu, věk a období tak, jak byly zapsány.** Slovo pro číslo domu („No.“, „čp.“) se dává jen před samotné číslo;
  ulice s číslem jde do souboru tak, jak je. Věk „05y“ se čte jako 5 let. Obojí se z aplikace Strom vrací stejné,
  není to úprava uživatele. Období, které vede aplikace Strom („1871/1882“, nebo otevřené na jednom konci), přijde do
  výzkumu jako od … do …, nikdy jako datum někde mezi nimi.
- **Slabý nebo odmítnutý model agenta hlásí doctor.** Když výzkum nemá zvolený model a vlastní výchozí model agenta je
  ten, který výzkum shledal pro svou práci slabým nebo odmítnutým, `strom doctor` varuje a dá příkaz k volbě; sám
  nikdy nevolí.
- **strom z npm drží svůj kanál.** strom nainstalovaný přes npm zůstává na kanálu, ze kterého byl nainstalován, i po
  vydání; kanál zvolený přes `strom update --channel` se pro něj také pamatuje.
- **Příkaz, který selže, vrátí jen své.** Příkaz, který cestou uložil a pak selhal, vrátí jen to, co přišlo po jeho
  uložení, takže výzkum nikdy nevypadá změněný mimo strom. Když se zápis odmítne, protože se výzkum změnil mimo strom,
  člověk to čte v jazyce výzkumu i s cestou, která sedí; agent to dál čte anglicky.

## 1.23.0

*30. 10. 2026 · patří k aplikaci Strom 3.18.0.*

- **Osoba ukázaná zvoleným jménem.** Žena narozená pod jedním jménem, provdaná pod druhým a po rozvodu zase u prvního
  se dá ukazovat tímto jménem znovu, aniž by se přidávalo podruhé: `strom name primary <osoba> "<jméno>"` (a
  `--clear`), nebo `strom name add --primary`. Volba patří jen uživateli, nikdy se nečte ze záznamu; opravy, citace
  i synchronizace s aplikací Strom se dál řídí rodným jménem. Soubor pro Strom zvolené jméno označí, standardní soubor
  GEDCOM ho dá na první místo. Aplikace Strom 3.18.0 osobu tímto jménem ukazuje a jméno zvolené v ní se synchronizací
  vrací do výzkumu.
- **Soubor pro aplikaci Strom bez varování.** Export pro aplikaci Strom varoval před nestandardní značkou u každé
  osoby se zvoleným jménem a u několika značek zdrojů; kontrola teď zná všechny vlastní značky Stromu.
- **Commit gitem navrch výzkumu zapečetěného dvěma klíči (Windows).** `strom check` radil zároveň `strom repair` i
  „nikdy `strom repair`“ a `strom repair` vrátil zpět práci zapsanou klíčem terminálu. `strom repair` teď vrací jen
  to, co se udělalo mimo strom, práce obou klíčů zůstává; potom klíče sjednotí `strom seal adopt` ve vlastním
  terminálu – `strom check` říká oba kroky v tomto pořadí. Spuštěný z aplikace agenta balené pro Windows nechá `strom
  repair` takový výzkum beze změny a odkáže na terminál; odmítnutý zápis tam odkáže na terminál také, už ne nejdřív
  na `strom repair`. Po commitu gitem, který nezměnil žádný záznam, `strom repair` řekne, že výzkum znovu zapečetil,
  už ne „nothing to repair“.
- **Pečetní klíč i tam, kde ho hledá starší strom (Windows).** Klíč převzatý z kopie aplikace balené pro Windows se
  teď ukládá i do `%APPDATA%\strom\keys`, kde ho hledá strom 1.22.1 nebo starší v terminálu: po návratu ke starší verzi
  zůstává výzkum na tomto počítači zapečetěný. Klíč, který tam už je, se nikdy nepřepíše.
- **Vyprávění páru schválené z aplikace Strom.** Dotaz v terminálu teď mluví o vyprávění páru, už ne o vyprávění
  osoby.
- **Vyprávění páru navrhuje výzkum sám.** Jakmile záznamy vyprávějí společný život páru (svatbu nebo dítě a další
  dva údaje) a jeden z dvojice už má vlastní vyprávění, výzkum navrhne vyprávění páru stejně jako vyprávění osoby –
  jen společný život (svatba, domácnost, bydliště, děti, ovdovění); vyprávění partnerů odkáže, neopakuje je.
  Vyprávění osoby napsané potom shrne manželství jednou větou; žádné už napsané vyprávění se kvůli tomu nezkracuje.
  `strom config set stories no` vypne i tato.
- **`strom repair` jedním jazykem.** Každý jeho řádek („obnoveno“, „není co opravit“ …) je pro člověka v jazyce
  výzkumu; agent je čte anglicky jako dřív.

## 1.22.2

*30. 10. 2026 · patří k aplikaci Strom 3.17.1.*

- **Strom z desktopové aplikace agenta a z terminálu zase zapisují do jednoho výzkumu (Windows).** Desktopová aplikace
  agenta může být pro Windows zabalená (MSIX) a každý soubor, který strom spuštěný z ní vytvořil v nastavení stromu, skončil
  v soukromé kopii aplikace: strom z aplikace a strom z terminálu měly každý vlastní pečetní klíč a každý bral zápisy
  druhého jako změnu mimo strom. Nastavení je teď mimo AppData (`%USERPROFILE%\.config\strom`) a samo se převezme ze
  staré složky i z kopie aplikace (obě zůstanou, jak byly). Rozdvojený výzkum se opraví sám, kde to jde; jinak
  klíče sjednotí `strom seal adopt` v terminálu (nabídka ho jednou nabídne) – každý záznam zkontrolovaný, nic se
  neztratí, nikdy `strom repair`. `strom update` spuštěný z takové aplikace nic nenainstaluje (viděla by to jen ona)
  a řekne, ať se spustí v terminálu; `strom doctor` najde kopii programu, kterou si aplikace drží pro sebe.
- **`strom repair` po commitu přes git, který nezměnil žádný záznam** (prázdný, jen poznámky), výzkum znovu zapečetí;
  dřív commit zůstal nezapečetěný, každý zápis byl odmítnut a nebylo co opravit.

## 1.22.1

*29. 10. 2026 · patří k aplikaci Strom 3.17.0.*

- **Událost místa se u regionu nezapíše znovu.** Když se dějiny místa hledaly dřív než dějiny regionů, do kterých
  patří, mohly dějiny regionu přidat tutéž událost ještě jednou (stejný druh, stejné roky). Region teď vynechá, co už
  má některé z jeho míst; událost, která se týkala celého regionu, se zapíše dál. To, co agent k místu čte, říká
  i to, které z jeho regionů se ještě neprošly.

## 1.22.0

*29. 10. 2026 · patří k aplikaci Strom 3.17.0.*

- **Jméno jednou v tom, co čeká.** Úkol k materiálu poslanému z aplikace Strom jmenoval ve widgetu a na stránce
  telefonu každého člověka dvakrát (podruhé v hranatých závorkách) a jeho text bez jmen nechal prázdné závorky; menu,
  `strom plan`, aplikace Strom i soubor GEDCOM ukazovaly jméno s jeho ID zopakované. Každé teď jméno řekne jednou.
- **Widget otevře správný výzkum.** Při několika stromech stejného jména v aplikaci Strom mohl widget na ploše Macu
  otevřít jiný z nich; teď otevře strom svého výzkumu.
- **Mnohem menší logy sezení.** Logy sezení a čtenářů už neuchovávají obrázky, na které se agent díval (jen jejich
  velikost a cestu k náhledu), takže jsou o 95–99 % menší.
- **Úklid, který stačí, a start, který nečeká.** `strom tidy` zvládne logy jakékoli velikosti. Náhledy skenů,
  přerušená stahování a další, co strom umí vyrobit znovu, se uklízejí i bez souhlasu; logy se pak jen zmenší, nikdy
  nesmažou. Po odmítnutí přijde otázka ještě jednou, když `.strom` výrazně přeroste samotný výzkum.
  Pomalý start na OneDrive nebo síťovém disku: menu a `strom doctor` už neotevírají každý sken, návrat do menu je
  okamžitý, doctor ukazuje průběh a řekne, když výzkum leží v cloudu nebo na síťovém disku; `strom doctor --timing`
  ukáže, co trvalo dlouho. Na dlouhém výzkumu (stovky lidí, desítky tisíc skenů) ukáže menu hned, co čeká: počet se
  drží vedle výzkumu, dokud se nezmění nic, z čeho vychází, a pak se spočítá znovu za zlomek sekundy.
- **Archiv, který neodpovídá, zastaví smyčku agenta; čtenáři nečekají na umlklou službu.** `strom fetch` řekne, kdy to
  zkusit znovu a co dělat mezitím; stejný dotaz ve stejném sezení skončí hned (exit 8) a nic neodešle. Úkol, jehož
  archiv má pauzu, počká mimo frontu (plán ho ukáže odložený do té doby) a `strom run --loop` do té doby počká, místo
  aby pouštěl sezení bez práce. Čtenář, jehož agent po opakovaném pokusu služby zmlkne, se jednou obnoví tam, kde
  skončil; když mlčí dál, hned skončí. Takový výpadek už nezmenšuje dávky čtení.
- **Brána týdne předplatného pustí víc sezení za sebou.** Když jednou čeká na náskok, pustí znovu až se dvěma body navíc
  (při 15: 17), místo jednoho sezení po každém čekání.
- **Co předek zažil.** Události v místech stromu – dějiny kraje ze stránek, které strom sám stáhl a ověřil, místní
  události z přečtených záznamů – ukáže aplikace Strom; úvodní nastavení ho nabízí zapnuté, instalace nastavená dřív
  se zeptá jednou, v prvním menu po aktualizaci (Enter: teď ne), a samo se nic nezapne. Zapnout ho může jen člověk –
  tehdy, nebo později v menu Nastavení → Samostatná práce agenta → Dějiny, z aplikace Strom, nebo
  `strom config set experiments.history on`; dokud je vypnuté, nic se nehledá. Dějiny regionů a dějiny míst jsou
  dva vypínače, každý i jen pro jeden výzkum (Nastavení → Samostatná práce agenta, `strom config set
  experiments.history|experiments.placeHistory on|off --for-tree`, nebo vypnutí z aplikace Strom) – volba výzkumu
  platí oběma směry; s vypnutými místy se nehledá ani místo, o které se požádá. Co bylo zapnuté, zůstává zapnuté
  obojí, co vypnuté, obojí vypnuté. Po zapnutí se místa zmapují hned v dalším sezení a regiony se
  prohledávají průběžně mezi sezeními rodinného výzkumu: zhruba každé 5. sezení (výchozí), každé 10., nebo jen když
  není co jiného (`strom config set experiments.historyPace`, úvodní nastavení, Nastavení); kdy, řekne `strom plan`,
  a na slovo člověka mohou jít všechny napřed (`strom run --history`, v menu „Hledat dějiny teď“).
  Nejdřív regiony s nejvíc osobami, země před státem nad ní.
  Když jsou události regionu sebrané, roky, kdy v něm lidé stromu žili víc než 15 let po sobě bez jediné události,
  se prohledají ještě jednou; prohledané roky se v žádném výzkumu znovu neotevřou, dokud se o region nepožádá znovu.
  Region se prohledává jen v letech, kdy v jeho místech žili lidé stromu (jejich údaje tam a pět let kolem nich; až
  do dneška, jen když údaje sahají do posledních 30 let) – pár let ve válce v cizině jsou jen ty roky. Když později
  nalezený předek žil v regionu dřív nebo později, nebo region sdílí jiný výzkum, prohledají se jednou jen nové roky.
  Region, v jehož letech nežil nikdo ze stromu (údaje v jeho místech leží všechny před ním nebo po něm), se
  neprohledává vůbec; přehled i aplikace Strom řeknou, že tam v těch letech nikdo ze stromu nežil.
  `strom history status` a `strom plan` ukážou roky každého regionu a co čeká.
  Co se ukazuje, spravuje člověk v aplikaci Strom nebo přes `strom history`: událost skrytá, nebo smazaná – ze všech
  výzkumů na tomto počítači, znovu se nezapíše – a obnovená; region nebo místo vynechané; regiony místa přiřazené ručně.
  `strom history list [--place L…] [--region <id>]` vypíše události v terminálu: roky, druh, text v jazyce výzkumu,
  zdroj, co je skryté nebo smazané.
  Dějiny jednoho místa a okolí – požáry, povodně, bitvy poblíž, panství, farnost, škola – se hledají na slovo
  člověka (z karty osoby v aplikaci Strom), první při nejbližším sezení, a zůstanou pro všechny výzkumy na tomto
  počítači s tímto místem. Každé místo se souřadnicemi se může hledat samo, nejdřív místa s nejvíc osobami: Nastavení
  → Samostatná práce agenta → Dějiny jednotlivých míst automaticky (vypnuté, dokud se nezapne). Událost, o kterou se
  požádá v rozhovoru, přidá agent ze stránky, kterou strom přečetl, s jejím zdrojem.
  Vyprávění ji berou jako pozadí doby: události z let, kdy člověk žil v místech svých údajů, každou s jejím zdrojem,
  nikdy jako to, co dělal (u páru jen z let, kdy žili oba); nic skrytého ani smazaného. Schválené vyprávění zůstane, jak je – dějiny přijdou až s jeho
  další verzí, která čeká na schválení. Vypnout se dá v nastavení nebo v aplikaci Strom
  (`strom config set stories.history no`).
- **Tvary jednoho příjmení.** `strom surname suggest` navrhne, které zapsané tvary příjmení patří jedné rodině: táž
  osoba zapsaná v záznamech různě (s citacemi), nebo táž hláska zapsaná jinak na stejném místě ve stejných letech –
  nikdy rodina manžela a otce téže ženy; značka čtení za jménem (`[?]`, `[!]`, `[…]`) není samostatný tvar. O nich
  rozhoduje jen člověk, v terminálu
  (`strom surname accept|reject|group`); agent jen navrhuje. Tvary jedné rodiny rozšíří hledání záznamů i lidí, kteří
  mohou být jedna osoba. `strom person compare` řekne o dvou lidech, zda jsou jedna osoba, dvě, nebo nejisté, a proč
  (už sloučení, jiné pohlaví, roky daleko od sebe, život skončený dřív, než druhý začal, jiní rodiče, jeden zápis pro
  oba…). Nález označený jako není chyba tak zůstane: `strom quality dismiss|undo|list`, jen rozhodnutí člověka – dva
  lidé takto označení se už nikdy nenavrhnou jako jedna osoba. `strom check` upozorní na událost nebo sňatek datovaný
  jistě po smrti (přibližné datum nikdy) a plán výzkumu založí úkol to prověřit, sám hotový, jakmile se datum opraví
  nebo se nález označí jako není chyba. Účastník události (kmotr, svědek) je jméno a co o něm záznam říká, patří do
  závorky na konci jako poznámka: `--with "godparent:Jan Lhoták (sedlák, Lhota č. 12)"`; jméno delší než čtyři slova
  nebo s číslem se odmítne s tím, co dát do závorky, kněz zapsaný jako svědek se má zapsat jako oddávající nebo křtící
  (`officiant`) a účastník, který může být někdo z rodiny okolo zápisu, se navrhne svým číslem, nikdy se nenapojí sám.
  Takto zapsaná dřívější jména najde `strom check` a rozdělí `strom fixes show|run participant-names` – zdarma, podle
  pravidel, i v archivu, vše jedním krokem, vrátí `strom fixes undo participant-names`; rozhoduje jen člověk.
  Aplikace Strom před 3.17 vrací období jako rozpětí (od–do jako mezi–a) a věk bez nulových jednotek (0y 2m 26d jako
  2m 26d); synchronizace to brala jako úpravu uživatele – rozpor, nebo bydliště přidané jako vodítko vedle téhož. Teď
  se neupravený strom vrátí beze změny; z aplikace, která je zachová (3.17), je rozpětí místo období zase úprava
  uživatele, a věk ze samých nul (0y 0m 0d) je totéž co 0y. Co takto zapsaly dřívější synchronizace, najde `strom fixes show app-shapes`
  a opraví `strom fixes run app-shapes` – zdarma, podle pravidel, i v archivu, vše jedním krokem, vrátí `strom fixes
  undo app-shapes`; rozhoduje jen člověk.
  Ulice není místo: místo zapsané s ulicí nebo číslem domu („Lhota, Lhotákova 12“) se při zápisu odmítne s obcí, kterou
  zapsat, a ulicí a číslem pro `--house`, v kterémkoli jazyce a písmu; dějiny míst se řídí obcí, takže místa lišící
  se jen ulicí jsou jedno. Co se takto zapsalo dřív, najde `strom check` a opraví `strom fixes show|run street-places`
  (ulice k domu, kde je prázdný nebo jmenuje tutéž) – zdarma, i v archivu, vše jedním krokem, vrátí `strom fixes
  undo street-places`; rozhoduje jen člověk.

## 1.21.0

*26. 10. 2026 · patří k aplikaci Strom 3.16.0.*

- **„Čeká“ říká, co aplikace Strom neukazuje.** Řádek v menu a `strom plan` řekne, kolik z čekajícího je jen tady
  v terminálu a kolik čeká na odpověď; zbytek je číslo, které ukazuje aplikace Strom, takže se obě shodují.
- **„Co čeká“ dává vlastní věci terminálu na začátek.** Co ukazuje jen terminál (rozpor vlastní úpravy, odeslání
  z aplikace, otázka ke čtení skenů), je pod „Jen tady v terminálu“, zbytek pod „I v aplikaci Strom“.
- **`strom input assign`, `hide` a `unskip` řeknou, co se změnilo**, v jazyce výzkumu: každý soubor, každý
  uvolněný nebo nový úkol, lidi jménem a jak změnu vrátit. Jejich JSON zůstává stejný.
- **Přehled výzkumu pro widget na ploše macOS.** Dokud běží most (`strom live`), drží se přehled každého stromu
  v souboru pro widget na ploše Macu: co se právě dělá, nálezy za poslední den a co čeká, každý text i bez jmen
  lidí. Mimo macOS se nic nezapisuje.

## 1.20.0

*25. 10. 2026 · patří k aplikaci Strom 3.16.0.*

- **Menu bez nikoho u terminálu to řekne hned.** Spuštěné tam, kde nemá kdo odpovědět (zavřený vstup, okno
  bez terminálu), skončí jednou větou v jazyce výzkumu a tím, co udělat místo toho, už ne chybou programu; otázka,
  jejíž vstup skončí dřív než odpověď, ukončí menu stejně.
- **`strom check` mluví jedním jazykem.** Pro člověka jsou všechny nálezy, součet i poznámky v jazyce výzkumu, pro
  agenta celé anglicky, nikdy směs obou. Řekne i to, co na tomto počítači chybí: soubory sdílené složky, které se
  nepřenesly (kolik, první a vrátit celou složku Strom), a soubory výzkumu v iCloud Drive, které se ještě nestáhly –
  řečeno právě tak, nikdy s odkazem na `strom repair`, a nic se přes ně nezapíše. Plný disk se všude řekne stejně,
  v jazyce výzkumu se složkou, na jejímž disku chybí místo; most aplikaci odpoví kódem `disk.full` (507)
  a `tree.not-downloaded` (409) a `strom live start` řekne, proč se most nespustil.
- **Když sandbox agenta odmítne git, je jmenováno správné místo.** Zpráva uvádí jako odepřenou historii výzkumu
  (jeho složku `.git`), ne program gitu.
- **Archiv Stromu nespustí placené čtení.** `strom read`, `strom clips` a `strom transcripts` archiv (i výzkum,
  který čeká na svého agenta) odmítne stejnou větou jako ostatní odmítnutí; nic se nečte ani nezapisuje.
  Texty archivu nic neslibují: materiál se „ukládá do Archivu Stromu“ a řekne se jen počet; složka s víc než
  20 obrázky nabídne uložení jako rodinné dokumenty; stránka telefonu v archivu říká „Uložit do Archivu Stromu“;
  telefon je v nápovědě archivu. Nápověda archivu i výzkumu, který čeká na svého agenta, nabízí jen to, co v něm
  funguje, bez úkolů a fronty; návod v balíčku archivu (`strom pack`) vede do aplikace Strom. Neohlásí ani nový
  úkol, který pak nevypíše. **V něm se rozhodují i rozpory:**
  otevřený rozpor (tentýž údaj upravený jinak v aplikaci Strom a tady) se řekne v přehledu i v „Co čeká“ a rozhodne
  se tam – hodnota z aplikace, nebo z archivu, a proč – stejně jako odkazem z aplikace; `strom conflict` je
  v nápovědě archivu. `strom person show` osoby odebrané v aplikaci Strom tím začíná, se dnem a s `strom sync undo
  I…`, které ji vrátí; výpisy jejích příbuzných ji označí „(odebráno)“. **Dva prohlížeče nad jedním archivem:**
  osobu odebranou v jednom už starší kopie z druhého nikdy nezapíše jako novou osobu — kde na ní nic nezměnila,
  odebrání platí a aplikace se dozví, které poslání ji odebralo; kde ji upravila, úpravy se uloží k ní a rozpor se
  zeptá, zda se vrátí — druhá kopie, která ji upravila jinak, dostane vlastní rozpor proti první a nikdy ji
  nepřepíše, a po rozhodnutí „nechat odebranou“ se tatáž kopie už neptá. Starší kopie bez osoby, kterou jiné okno
  nebo výzkum mezitím upravil, ji už potichu neodebere: rozpor se zeptá, zda odejde, a řekne, kdo ji upravil (jiná
  kopie aplikace, výzkum, obojí); úprava mezitím vrácená (`strom sync undo`) se nepočítá a po rozhodnutí „nechat“ se
  tatáž kopie dozví jen to. Když se po rozhodnutí „odebrat“ vrátí poslání starší kopie, výpis řekne, že osoba zůstává mimo strom,
  i jak ji vrátit (`strom conflict resolve X… --take research`). Poslání vrácené zpět (`strom sync undo`)
  a z aplikace poslané znovu odebere znovu, co odebralo. Zda osoba ve stromu zůstane, jde rozhodnout znovu: `strom history`
  uvádí každé rozhodnutí s jeho vlastním zdůvodněním a s tím, zda osoba ze stromu odešla, nebo se vrátila, a `strom conflict
  show` vypíše dřívější rozhodnutí v jazyce výzkumu.
- **Záloha před jinou verzí obsahuje i sdílenou složku.** Sdílené obrázky (skeny, originály z aplikace Strom, fotky
  z telefonu) se do ní propojí, kde to disk umí, takže místo nezabírají dvakrát, jinak se zkopírují; vynechají se
  jen tehdy, když na disku na kopii není místo, a záloha to řekne; nedokončená nahrávání z aplikace a náhledy, které
  strom umí udělat znovu, zůstanou venku. **Co zálohovat:** `strom backup` a Nastavení →
  Údržba → „Co zálohovat“ uvedou jedinou složku se všemi výzkumy
  a sdílenými obrázky i s její velikostí, nebo `strom pack` pro jeden rodokmen.
- **`strom doctor` pozná síťový nebo přesměrovaný disk.** Kde git nezjistí složku, ve které pracuje, rodokmeny tam
  nemohou vést historii; doctor to teď řekne stejně jako `strom init`.
- **Rodinný materiál se dá do pořádku v aplikaci Strom.** Osoby, ke kterým fotka nebo dokument patří, se přidávají
  a odebírají u mnoha souborů najednou nebo u celé dávky; soubor, který s rodinou nesouvisí nebo je stejný jako jiný,
  se skryje a kdykoli zase ukáže — nic se nemaže. Aplikace ukazuje název, druh a datum každého souboru
  (`strom input sort --title --date`) a malé náhledy fotek, HEIC a PDF, vytvořené jednou a uložené stranou.
  V terminálu: `strom input assign`, `strom input hide` a `strom input unskip`, které vrátí i přeskočení.
  Materiál přidaný v terminálu nebo v menu do rodokmenu, který má aplikace Strom, řekne, kde v ní je: u osoby
  → Materiály.
- **Rodokmen z jiného počítače nebo ručně přesunutý se ohlásí – nikdy ho nenahradí jiný.** Zapečetěný na jiném
  počítači (nebo s chybějícím nastavením stromu) jde číst a zápis to řekne v jazyce výzkumu s jediným krokem,
  `strom seal adopt`, který nabídne menu, nastavení (vypíše nalezené rodokmeny) i odkaz z aplikace Strom, vždy až na
  ano člověka; most odmítne zápisy aplikace kódem `seal.foreign` (409). Rodokmen, který už není tam, kde byl, se
  jmenuje s původní složkou a s tím, jak přidat novou (`strom trees use <složka>`, od té doby zapamatovanou);
  `strom app`, `strom live start` ani žádný příkaz místo něj neotevře jiný a `strom trees forget` sundá ze seznamu
  ten, který už není potřeba. `strom trees` i `/status` mostu říkají, co který rodokmen je: výzkum, výzkum čekající
  na svého agenta, nebo Archiv Stromu – pro aplikaci (`kind`) je výzkum čekající na agenta archivem, dokud na něm
  agent nezačne. Prázdná aplikace Strom (s vymazanými daty prohlížeče), která žádá nový výzkum, dostane nejdřív
  nabídku rodokmenů, které už tu jsou, a některý z nich otevře v aplikaci.

## 1.19.0

*22. 10. 2026 · patří k aplikaci Strom 3.15.0.*

- **Na archiv, který zmlkl, se čeká, místo opakovaných dotazů.** Když archiv přestane odpovídat, strom ho nechá na
  pokoji hodinu — a když týž den mlčí dál, dvě a pak čtyři hodiny — a agent se dozví, do kdy: mezitím dělá
  jinou práci, nechá stahování na pozadí na archiv počkat (až 30 minut) a pokračovat samo, nebo sezení ukončí a
  naváže později. Archiv se už mezitím neobtěžuje dotazy pořád dokola.
- **První úklid staršího výzkumu se jednou nabídne.** Výzkum, u kterého se nastřádalo hodně dat dřív, než si v tom
  strom začal sám dělat pořádek (záznamy práce, náhledy snímků a podobně), dostane v menu jednu nabídku: co by se
  smazalo, kolik a proč — bez souhlasu nic. Po souhlasu se v tom pak udržuje pořádek samo; po odmítnutí menu a
  nastavení dál říkají, co jde uvolnit. `strom pack`, odebrání rodokmenu i menu uvádějí velikost balíku, zálohy nebo
  snímků jako všude jinde (1,5 MB, u malých 24 kB), nikdy „0.0 MB“.
- **Digitální knihovny napoprvé správně.** U Krameria Národní knihovny ČR a Moravské zemské knihovny a u ANNO
  Rakouské národní knihovny dostane agent jejich vlastní vyhledávací adresy — méně neúspěšných dotazů a hádání.
- **Ostřejší část snímku se opravdu čte.** Když z archivu přišla část snímku v lepším rozlišení, agent i jeho čtenáři
  se na to místo dívají v ní — i když vyznačené místo kousek přesahuje, zbytek se řekne —, ne na celý zmenšený snímek;
  ostřejší část, která místo pokrývá jen zčásti, se uvede i s tím, jak se na ni podívat.
- **Dokument se přečte spolehlivěji.** Čtenář zapisuje čtení do své zprávy průběžně, a čtení dvou čtenářů, kde četl
  jen jeden, to tak řekne — nikdy, že se shodují.
- **Propojení s telefonem čeká na výzkum, neříká se jako chyba.** Než se po spuštění počítače spustí výzkum, `strom
  phone` i nastavení řeknou, že propojení je zapnuté a jeho server se znovu spustí se spuštěním výzkumu. Na iPhonu
  zůstane list fotek při psaní osoby nebo poznámky nad klávesnicí a nabízené osoby na očích; server telefonu se spustí
  jednou, i když ho spouští několik naráz.
- **Opravy vlastních chyb stromu k rozhodnutí.** Když strom zjistí, že některá jeho dřívější verze ve výzkumu něco
  udělala špatně, `strom fixes` a Nastavení → Údržba → Opravy řeknou, o co jde, co se našlo a co by napravení udělalo,
  i jak je náročné; bez souhlasu se nestane nic a odmítnutí platí. První: slepá čtení ze zmenšeného snímku tam, kde
  byla ostřejší část — přečtou se znovu vedle starých, nejdřív na několika, nic se nepřepíše, rozdíl se stane úkolem.
  Čtení se porovnají podle přečteného — jmen, dat a čísel přepisu, ne slov komentáře čtenáře (i v němčině, kde má
  velké písmeno každé podstatné jméno) — a úkol jednou větou řekne, který údaj se liší; kde jméno může jen začínat
  větu, čtení se za shodná nevydávají. Když není co číst znovu, `strom fixes run` to řekne. Druhá: po změně modelu nebo agenta pro čtení dřívější čtení, která stojí za nové přečtení
  — s otevřenými místy, s neshodou čtenářů, s otevřeným rozporem, nepotvrzená u pramene; řečeno jako „četl model X,
  teď se čte modelem Y“, nabídnuto jednou na agenta a model, každé se přečte znovu tak, jak se četlo (snímky jednoho
  čtení spolu, zkouška i část vždy z celých čtení). Počítá se v čteních s jejich místy a náročnost ve voláních
  čtenáře; nabízí se po stupních — jen sporná (rozchod čtenářů, otevřený rozpor, nepotvrzené u pramene), s přímou
  linií, nebo všechna — každý s tím, co stojí, nejužší první; data a svědci jen řadí. Napravit může i jiný připravený
  agent nebo model (`strom fixes run <id> --agent <a> --model <m>`), s tím, kdo četl dřív; ten, kdo tu číst nemůže, se
  odmítne hned i s těmi, kdo mohou. Čas napravení se zaokrouhluje nahoru a po zkoušce se přepočítá podle čtení, jak
  běžela souběžně.
- **Rodokmen, do kterého strom nesmí zapisovat, řekne proč.** strom zapíše do složky výzkumu pravidla pro Codex:
  příkaz strom spuštěný samotný jde mimo sandbox Codexu — i na Windows, kde sandbox držel historii výzkumu zavřenou
  a nic jiného nepustil — a co rozhoduje člověk a samotný git zůstává zakázané. Když zápisu do složky rodokmenu
  sandbox agenta přesto brání, strom to řekne a agentovi poradí, co dělat podle toho, jak běží — spouštět strom
  samotný, spustit Codex ve složce výzkumu, které důvěřuje, nebo nechat příkaz schválit mimo sandbox — místo holého
  „chybí oprávnění“, které agent převyprávěl jako „nemám přístup k rodokmenu“. Kde agent nenechá žádnou svou značku,
  pozná ho strom podle vlastní značky u agentů, které spouští, nebo podle programů, které ho spustily, a jako
  pravděpodobnou příčinu jmenuje jeho sandbox, potom OneDrive nebo řízený přístup ke složkám ve Windows. Odmítnutý
  zápis do historie se už nehlásí jako chybějící oprávnění k samotnému gitu a záloha nebo aktualizace, kterou nešlo
  zapsat, žádá složku, do které lze zapisovat, a už neradí uvolnit místo na disku. `strom doctor` a `strom check`
  zápis do výzkumu zkusí a řeknou, když nejde, i tam, kde složku nejde ani vypsat. Na disku bez pevných odkazů
  (síťové úložiště, disk přesměrovaný přes Vzdálenou plochu) strom zase zapisuje, zámek jde jinou cestou, a zámek,
  který pomalý disk ještě neukáže, už se po chvilce nepřebírá; rodokmen, který tam nejde založit, po sobě nic nenechá
  a řekne to v jazyce výzkumu. Po instalaci přes npm na Windows spustí strom příkaz `strom.cmd` i tam, kde PowerShell
  skripty odmítá.

## 1.18.0

*21. 10. 2026 · patří k aplikaci Strom 3.14.0.*

- **Fotky z telefonu nastojato.** Fotka otočená podle údaje EXIF se čte tak, jak se má dívat, nastojato; místa na ní
  vyznačená (výřezy, poloviny dvoustrany, uložená část) jsou místa obrázku, jak se ukazuje. Fotka sama zůstává, jak
  byla.
- **Fotky HEIC a dokumenty PDF jdou přečíst.** Fotky HEIC z telefonu a stránky PDF se pro čtení převádějí na JPEG —
  na macOS, Windows i Linuxu — a originál zůstává, jak přišel. Fotka HEIC jde do aplikace Strom jako výřez JPEG.
  Kde obrázek na počítači nic nepřevede, řekne to jedna věta i s tím, co by pomohlo; `strom tidy` převedené obrázky
  po 30 dnech nebo nad 500 MB uklidí.
- **Jeden dokument přečtený naráz.** `strom document read` přečte fotku, sken nebo PDF jednoho dokumentu — zápis z
  matriky, dopis, listinu, náhrobek, rub fotky: přepis slovo od slova, překlad, význam starých slov a zkratek a osoby,
  které jmenuje, i s tím, kdo ze stromu to může být. Nic se nedomýšlí: jméno, které v dokumentu není, vypadne — i
  příjmení, nikdy se nebere od otce ani z jiné rodiny —, co nejde přečíst, je označené; druhý čtenář může číst naslepo.
  Dokument na úředním formuláři, jako rodný list, si své osoby ponechá — dítě i oba rodiče s jejich podílem, i jméno a
  příjmení psané proloženě a rodné příjmení po „roz.“ —, a dokument přečtený dřív je po aktualizaci ukáže, aniž by se
  četl znovu. U každé osoby a události je i místo na stránce, kde stojí, takže aplikace Strom ukáže výřez každé z nich.
  Do stromu se z toho nic nezapíše samo. Dokument už přečtený to o sobě řekne, takže se omylem nečte podruhé. Dokument
  čtený znovu se ukazuje pod názvem svého souboru, nikdy pod kódem. Dokument poslaný z aplikace Strom najde agenta
  stejně jako terminál — i nainstalovaného do vlastní složky, přes npm nebo Homebrew — místo hlášení, že agent není
  nastavený. Čte ho každý agent, se kterým výzkum pracuje, s modelem a úsilím nastaveným pro výzkum.
- **Fotky z telefonu.** `strom phone on`, které zapíná jen člověk, pustí k počítači telefon v domácí síti (Wi-Fi
  nebo kabel — nikdy mobilní síť ani VPN). Telefon se jednou spáruje přes QR kód; jeho stránka pak fotí nebo vybírá
  z galerie a posílá fotky celé do stromu výzkumu, s poznámkou a osobou, kterou ukazují — stejně jako „Přidat
  materiály“ v aplikaci Strom. Fotka zůstává v telefonu, dokud ji počítač nemá, takže přerušené spojení nic neztratí.
- **Výzkum sledovaný z telefonu.** Stránka telefonu ukazuje, co výzkum dělá — na čem se teď pracuje, co čeká na
  rozhodnutí, posledních 24 hodin a poslední změny, obnovené každých 10 sekund, dokud je stránka na očích — jen
  k podívání: v telefonu se nic neodpovídá, nespouští ani nerozhoduje. Nedostupný počítač stránka řekne i s posledními
  údaji a jejich časem. Otevře strom, jehož QR kód ji spároval, a jde přidat na plochu jako ikona, která ji otevře
  bez nového párování. Co čeká a změny jdou na telefonu přečíst celé: text toho, co čeká, se neořezává, další položky
  nad prvních 20 se donačtou klepnutím a změna s víc řádky se rozbalí celá; Co čeká je poslední částí stránky. Změna
  starší než dnešek má u času i datum (rok jen u loňských a starších). Nálezy pod Teď ukazují, co výzkum našel od
  posledního pohledu z telefonu (aspoň posledních 24 hodin, starší klepnutím) — nové osoby, prameny, nalezené, opravené
  či nově doložené údaje, vyřešené rozpory — nové zvýrazněné; co přibude při otevřené stránce, ukáže jen počet
  v názvu záložky a malý štítek.
- **Souhlas v jednom jazyce, otázka i v terminálu.** Souhlas, který dává jen člověk (rozbalení výzkumu, odebrání
  stromu, odmítnuté okno), zazní celý v jazyce výzkumu. Co otevírá počítač ven, stojí peníze nebo spouští cizí program
  – Remote Control, stahovače bez ptaní, podmínka práce agenta o samotě, hook, vlastní tempo archivu, propojení s
  telefonem, ladění čtení – se ptá ano/ne i v terminálu; Enter znamená ne a `--yes` za člověka neodpoví. Když se
  `strom update` odmítne, řekne, že se nic nenainstalovalo a která verze zůstává, a skončí chybovým kódem; nepovedená
  instalace se řekne také v jazyce výzkumu.
- **Chybné jméno nebo poznámka odvolané.** `strom name retract` odvolá jméno špatně přečtené nebo přiřazené jinému
  člověku, `strom note retract` poznámku a `strom note edit` ji opraví – u osoby, faktu i úkolu, vždy s důvodem; nic
  se nemaže. Odvolané se už nikde neukazuje – ani agentovi, ani v GEDCOM, ani ve `strom find`, takže ho aplikace Strom
  po načtení stromu neukáže a synchronizace ho nevrátí; `strom person show --history` řekne, co to bylo, kdy a proč, a
  `strom name restore` nebo `strom note restore` ho vrátí.
- **Opravy z hlášení.** Rozloučení nabídky řekne, jak strom spustit znovu i tam, kde okno terminálu příkaz ještě nezná
  (po instalaci jedním řádkem: v novém okně `strom`, v tomto plná cesta; plná cesta i tam, kde se na jméno ozve dřív
  jiný `strom`), a když most pro aplikaci Strom běží dál, řekne to i s tím, jak ho zastavit; výběr rodokmenu v nabídce
  jde vrátit nulou. Most už nedrží složku rodokmenu, takže ji jde na Windows smazat, a sám skončí, když rodokmen zmizí
  (rodokmen smaže `strom trees remove`). Konec stromu, kde křest neuvádí otce, je uzavřený, jakmile na něm nic neběží
  – už nečeká natrvalo na rozhodnutí. Pramen přejmenovaný v aplikaci Strom se přejmenuje i ve výzkumu a signatura nebo
  strana pramene přijde do aplikace k prameni samému („Signatura / strana“), i když ho zatím nic necituje. Emoji nebo
  jiný vzácný znak, který soubor z aplikace Strom cestou poškodil (ukáže se jako ��), není přejmenování ani změna
  poznámky: výzkum si nechá svůj text. Místo nebo jiný údaj delší než řádek souboru GEDCOM (255 bajtů) už nezastaví
  jeho zápis a žádné emoji se nerozdělí tam, kde dlouhý řádek pokračuje. S `excerpts.for all` dostane v aplikaci Strom
  výřez i pramen, který zatím nikdo necituje, pokud se vedle citovaných vejde do limitu – citované se kvůli němu
  nezmenší; co se nevešlo, se řekne. Aplikace Strom se dozví, které obrazy pramene výzkum má, ale soubor je vynechal,
  a na vyžádání si je z výzkumu načte — pramen po prameni, nebo všechny najednou i s tím, kolik jich je a jak asi velké.

## 1.17.0

*19. 10. 2026 · patří k aplikaci Strom 3.13.1.*

- **Nejdřív, co by hypotézy spojovaly.** Úkoly doplnit, co by spojovaly verze otevřené hypotézy, jdou ve frontě
  první — i ve stávajícím výzkumu po aktualizaci —, takže aplikace Strom brzy ukáže tyto vazby.
- **Most aplikace Strom běží, dokud pracuje agent.** Most už neskončí po dvou hodinách klidu, dokud ve stromu
  pracuje agent (i pozastavený běh), takže aplikace Strom vidí výzkum v práci i u stromu, který právě nesleduje.
  Most ukončený pro klid se vrátí na svou adresu, když práce znovu začne; most zastavený `strom live stop` zůstane
  zastavený.
- **Přerušené stahování se ohlásí a uklidí.** Stahování, jehož proces skončil uprostřed, se ohlásí jako přerušené,
  s tím, co se uložilo a co chybí; jeho pracovní složka se uklidí.
- **Nový materiál v jazyce výzkumu.** Co přišlo (zaregistrovaný materiál, co přibylo, pravděpodobné duplicity,
  jména po sňatku, úkoly), se vypíše v jazyce výzkumu.
- **Počty tak, jak je říká jazyk.** Texty počítají v tvarech svého jazyka: 1 úkol, 2 úkoly, 5 úkolů — anglicky
  1 task, 2 tasks, německy 1 Änderung, 2 Änderungen — místo „úkol(ů)“.
- **Víc v jazyce výzkumu.** Osoby bez vlastního záznamu (`strom person list --unproven`, kam odkazuje
  `strom check`), co zapsal `strom export gedcom`, a varování počítadla ve `strom check` jsou v jazyce výzkumu,
  i s počty – velikost a kvalita obrázků tak, jak je píše jazyk výzkumu (0,4 MB · kvalita běžná).
- **Ukládání na Windows počká na antivir.** Soubor, který antivir nebo indexování vyhledávání na chvíli drží, se po
  krátkém čekání uloží – nebo přečte –, místo aby zápis selhal. Soubor držený déle zastaví příkaz celý, nic z něj
  nezůstane uložené napůl a hláška říká, že soubor drží jiný program a příkaz jde prostě spustit znovu.
- **Chyby pro agenta anglicky.** Co čte agent, je anglicky, ať je výzkum v jakémkoli jazyce; člověk u terminálu nebo
  v nabídce to čte v jazyce výzkumu jako dosud.

## 1.16.0

*17. 10. 2026 · patří k aplikaci Strom 3.13.0.*

- **Terminál pro okna výzkumu (macOS).** Co aplikace Strom otevírá v terminálu a rozhovor předaný do nového okna
  se může otevírat v iTerm2 místo v terminálu systému: první položka nastavení, průvodce, když jsou tu oba, nebo
  `strom config set terminal iterm2`. Když zvolený terminál chybí, otevře se terminál systému a okno to řekne;
  `strom doctor` ukáže, který je zvolený. Na Windows terminál určuje systém.
- **Každá osoba na kraji stromu s vlastními variantami.** Když se otevřená hypotéza napojuje na strom u více osob,
  každá nese varianty, které ji jmenují, a rodinu mimo strom, ke které patří; aplikace Strom tak může ukázat všechny,
  ne jen první.
- **Kraj stromu osobu po osobě.** `strom edge --json` vypíše každou osobu, na kterou hypotéza navazuje, s variantami
  a rodinou každé z nich.
- **Příjmení po sňatku oběma směry s aplikací Strom.** Jméno po sňatku, které aplikace Strom pošle zpět, se zapíše
  jako jméno po sňatku, nikdy jako přejmenování ani jako další tvar rodného jména; stejné příjmení je stejné jméno,
  ať s ním jde jakékoli křestní. Když se v aplikaci změní nebo smaže, staré zmizí tam, kde ho daly jen úpravy
  v aplikaci; jméno doložené záznamem zůstává. `strom intake` čte `_MARNM` jiných programů jako jméno po sňatku.
  Výzkum založený dřív z takového rodokmenu (MyHeritage, Legacy, PAF) je doplní ze souboru, který má uložený:
  `strom input names I…` je ukáže, `--apply` přidá jen tato jména s citací importu, `--undo` je vezme zpět.
- **Jeden archiv, jedna otázka.** Když obrazy jednoho archivu přicházejí z více adres (jeho web, album, server
  obrazů), svolení archivu se žádá jednou a platí pro všechny, ne adresu po adrese.
- **Linie výzkumu.** České texty všude říkají „linie výzkumu“, nikde už „směry“.

## 1.15.0

*16. 10. 2026 · patří k aplikaci Strom 3.12.0.*

- **Archiv Stromu podle volby, i s AI agentem.** Průvodce nastavením se ptá, zda nové rodokmeny budou výzkumem
  s agentem, nebo jen Archivem Stromu; v nastavení jde volbu změnit pro jeden rodokmen nebo pro nové.
- **Výzkum čeká na svého agenta.** Rodokmen, jehož AI agent na tomto počítači není, ukládá, co posílá aplikace Strom,
  jako Archiv Stromu. Jakmile je agent nainstalovaný, výzkum pokračuje sám.
- **Jedna kniha archivu se stahuje jednou.** Kniha, která už ve výzkumu je, se pojmenuje místo nového zápisu
  a stahování, takže archiv nikdy nedostane dvakrát žádost o tytéž snímky.
- **Rychlejší čtení.** Snímky čte současně pět čtenářů (nastavení `read.parallel`, 1 až 10) a dlouhé stahování
  ukazuje, kolik už je hotovo („40/109 snímků“). Čtenáři začnou už během stahování knihy: snímky se registrují
  po deseti a co nepřišlo, je řečeno přesně; Ctrl-C ponechá, co už přišlo. Archiv dostane stejné žádosti ve stejném
  tempu. Kniha se může stahovat i na pozadí, zatímco agent pracuje dál (`strom fetch --background`), nikdy z archivu,
  který dovoluje jen tempo člověka. Hledání jednoho zápisu může skončit u nálezu (`strom read --until-found`):
  přečtené snímky jsou řečeny přesně a jen ty se počítají jako prohledané.
- **Rodokmeny z jiných programů.** Soubor GEDCOM uložený se značkou BOM nebo v UTF-16 (tak ho ukládají některé programy
  ve Windows) se čte jako rodokmen; rodokmen jiného výzkumu se převezme jako cizí.
- **Čistě na jednom počítači.** Živé sledování končí čistě na každém systému, i ve Windows, a aplikace Strom se dozví,
  že skončilo. Jiný strom na stejném počítači (z npm nebo sestavený ze zdrojů) nikdy nepřevezme odkazy aplikace Strom
  ani kanál aktualizací.
- **Opravy ze skutečných výzkumů.** Denní příděl práce o samotě pustí nový týden hned, v posledních dvou hodinách
  týdne využije, co zbývá, místo čekání přes obnovení, a říká, kdy se týden obnoví. Věk zapsaný zlomkem (½ roku, 1 1/2
  léta, půl roku) se přečte a seznam snímků (`strom read --images 5-19,21-39`) se čte tak, jak je zadaný. Knihu
  stahuje sezení, které ji čte, nikdy předem pro pozdější; `strom fetch --recordset` najde knihu sám; počty a příkazy
  jsou řečeny tak, jak se píšou.
- **Co je nového.** Po `strom update` a u `strom --version` odkaz na tento přehled v jazyce výzkumu. Aplikace Strom
  ukazuje body nové verze výzkumu ve svém okně „Co je nového“.

## 1.14.0

*11. 10. 2026 · patří k aplikaci Strom 3.11.0.*

- **Podmínky každého archivu.** strom dodržuje, jak daleko každý archiv dovoluje automatický přístup: povoleno,
  omezeně, jen ručně, nebo vůbec. Kde podmínky nejsou jasné, rozhodne jednou člověk. Odmítnutí archiv na den odloží.
- **Co čeká, po místech.** Věci pro člověka jsou seřazené podle druhu a seskupené podle toho, kde se vyřizují: jeden
  archiv, jeden úřad, rodina, jeden web. Dopis nebo dotaz jde označit jako odeslaný.
- **Čtení starého písma.** Snímky ve velikosti, jakou každý pohled potřebuje, čtenář snímků na modelu, který si člověk
  zvolil, a čtení vyladěné na vlastních doložených záznamech výzkumu.
- **S aplikací Strom 3.11.0.** Rozpor mezi úpravou v aplikaci a záznamem se rozhoduje v aplikaci; hypotézy ukazují, co
  by která varianta spojila.
- **Menší podklady pro agenta, které vědí víc**, a míra uvažování je volbou člověka (`model.effort`).
- **`strom grep`** prohledává podklady, poznámky a výstupy výzkumu, i bez ohledu na diakritiku.
