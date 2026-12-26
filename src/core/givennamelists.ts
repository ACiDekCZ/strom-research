// Given names and pet names of the families of the registers (Czech, Slovak, German, Polish, English, Latin, Italian):
// a word of a text that is one is a person's name though nobody in the tree bears it ("Hrubá Marcela a Alžběta" are two
// people, "Hrubá Skála a Alžběta" are not; gedcom/livingpairs.ts). The lists are the Strom app's (its
// given-name-gender.ts) and change only with it, so a text ends the same in both programs.

import { otherGivenForms } from "./givennames.ts";
import { nameForms } from "./nameforms.ts";

/** A man's name in every language of the registers. */
const MALE = `
  Adam Adolf Albín Aleš Alexandr Alfons Alfréd Alois Antonín Arnošt Artur Augustin Bartoloměj Bedřich Benedikt Benjamin
  Blahoslav Bohdan Bohumil Bohumír Bohuslav Boleslav Bonifác Bořek Bořivoj Bronislav Bruno Ctibor Ctirad Cyril Čeněk
  Čestmír Dalibor Daniel David Dobromil Dobroslav Dominik Drahomír Drahoslav Dušan Eduard Emanuel Emil Erik Evžen
  Ferdinand Filip Florián František Gabriel Hanuš Havel Hostivít Hubert Hugo Hynek Ignác Igor Ivan Ivo Jakub Jan Jáchym
  Jaromír Jaroslav Jeroným Jindřich Jiří Jonáš Josef Jarmil Kamil Karel Kazimír Kristián Kryštof Kvido Ladislav Leopold
  Leoš Libor Lubomír Lubor Luboš Luděk Ludvík Lukáš Lumír Marcel Marek Martin Matěj Matouš Matyáš Medard Metoděj Michal
  Mikoláš Mikuláš Milan Miloš Miloslav Miroslav Mojmír Norbert Oldřich Ondřej Oskar Otakar Ota Otto Pankrác Pavel
  Petr Prokop Přemysl Radek Radim Radomír Radoslav Radovan Rostislav Rudolf Řehoř Samuel Servác Silvestr Slavomír
  Soběslav Stanislav Svatopluk Svatoslav Šebestián Šimon Štěpán Tadeáš Teodor Tobiáš Tomáš Vavřinec Václav Valentin
  Vendelín Věroslav Viktor Vilém Vincenc Vít Vítězslav Vladimír Vladislav Vlastimil Vojtěch Vratislav Zachariáš Zbyněk
  Zbyšek Zdeněk Zdislav Zikmund Jaromil Jeremiáš Kašpar Melichar Baltazar Ambrož Benedikt Blažej Ditmar Eliáš Emerich
  Ervín Gustav Heřman Hostimil Izidor Jeroným Jonatán Julius Kliment Kornel Kosmas Lambert Lev Linhart Ludomír Lukas
  Mates Matouš Maxmilián Mečislav Miloň Mirek Mstislav Nikolas Oliver Patrik Pravoslav Rafael Robert Roman Roland
  Řehoř Sebastián Stanislav Štefan Teofil Tibor Timotej Valdemar Vasil Vavřinec Viliam Vilibald Vojen
  Vratislav Zdenko Zoltán Honza Pepa Pepík Franta Tonda Vašek Jirka Standa Kuba Vojta Ondra Fanda Lojza Vláďa
  Albrecht Alfred Andreas Anton Armin Arnold Arthur August Axel Bernd Bernhard Berthold Burkhard Christian Christoph
  Clemens Konrad Detlef Detlev Dieter Dietrich Dirk Eberhard Eckhard Egon Engelbert Erhard Erich Ernst Erwin Eugen Ewald
  Felix Frank Franz Friedrich Fritz Georg Gerd Gerhard Gernot Gottfried Gotthard Gottlieb Gregor Günter Günther Gunther
  Hans Harald Hartmut Heiko Heinrich Heinz Helmut Helmuth Herbert Hermann Horst Ingo Jakob Joachim Johann Johannes Jörg
  Jürgen Karl Karlheinz Klaus Knut Kurt Leonhard Lorenz Lothar Ludwig Lutz Manfred Markus Matthias Max Maximilian
  Michael Moritz Olaf Otmar Ottmar Ottokar Paul Peter Philipp Rainer Reinhard Reinhold Richard Rolf Rüdiger Sebastian
  Siegfried Sigmund Siegmund Stefan Stephan Thomas Thorsten Torsten Ulrich Uwe Volker Walter Walther Werner Wilhelm
  Willi Willy Wolfgang Wolfram Xaver Wendelin Bodo Waldemar Gebhard Hieronymus Ignaz Kaspar Melchior Balthasar Veit
  Vinzenz Wenzel Wenzl Matthäus Bartholomäus Benno Gerold Gisbert Hagen Theodor Tobias Hannes Jens Lars Malte Niklas
  Nils Ole Sven Timo Till Tim Tom Henning Hinrich Jost Kilian Korbinian Leon Lennart Finn Jonas Elias Ben Luis Noah Theo
  Matteo Mats Hendrik Henrik Gerrit Jannik Dennis Marco Mario Pascal Patrick Steffen Sören Gunnar Arne Björn Fabian
  Julian Kevin Marvin Nico Nicolai Nikolai Nikolaus Konstantin Leopold Wigand Wilfried Winfried Hartwig Ludger Meinrad
  Ruprecht Rupert Siegbert Ansgar Adalbert Alwin Amadeus Arno Benedikt Bertram Carsten Christof Claus Dietmar Eckart
  Edmund Egbert Elmar Emmerich Erasmus Ferdinand Florian Fridolin Gottlob Guido Günter Hubertus Ingolf Jochen Kaspar
  Klemens Kuno Leberecht Lukas Magnus Mathias Michel Nepomuk Oswald Otfried Pankraz Quirin Raimund Reiner Roderich
  Sepp Severin Sixtus Theobald Traugott Udo Ulf Ulrich Urban Valentin Vitus Wendel Wigbert Wolf Wunibald Zacharias
  Aaron Abraham Adrian Alan Albert Alexander Allen Andrew Anthony Archibald Arnold Austin Barry Bernard Bradley Brandon
  Brian Bruce Bryan Calvin Carl Cecil Charles Christopher Clarence Clifford Clyde Colin Craig Curtis Darren Dean Derek
  Donald Douglas Duncan Dwight Earl Edgar Edward Edwin Elmer Eric Ernest Eugene Everett Floyd Francis Franklin Frederick
  Gary Geoffrey George Gerald Gilbert Gordon Graham Gregory Harold Harry Harvey Henry Horace Howard Hugh Isaac Jack
  Jacob James Jason Jeffrey Jeremy Jerome John Jonathan Joseph Joshua Kenneth Keith Lawrence Leonard Leroy Lewis Lloyd
  Louis Luke Malcolm Mark Matthew Maurice Melvin Nathan Nathaniel Neil Nicholas Norman Percy Philip Ralph Raymond
  Reginald Roger Ronald Roy Russell Scott Stanley Stephen Steven Stuart Theodore Timothy Victor Vincent Warren Wayne
  Wilfred William Willis Zachary Harrison Ethan Mason Logan Liam Aiden Caleb Connor Dylan Gavin Hunter Ian Isaiah Jake
  Jared Joel Josiah Justin Kyle Landon Levi Owen Seth Tyler Wyatt Elijah Brayden Colton Cooper Dominic Easton Evan Grant
  Jaxon Kaleb Leo Lincoln Miles Nolan Wesley Xavier Ezekiel Silas Jasper Rufus Ambrose Jeremiah Ebenezer Ezra Hezekiah
  Jedediah Obadiah Thaddeus Zebulon Mordecai Amos Asa Enoch Ephraim Gideon Hiram Jethro Lemuel Micah Reuben Simeon
  Solomon Uriah Zachariah Absalom Barnabas Bartholomew Cornelius Cuthbert Godfrey Humphrey Lancelot Luther Marcus
  Mortimer Ninian Octavius Percival Phineas Septimus Sylvester Ulysses Wilbur Willard Wilfrid Wilmer Woodrow Chester
  Elbert Homer Irving Lester Lowell Lyle Marshall Merle Milton Morris Ned Orville Otis Roscoe Sherman Virgil Wallace
  Wendell Billy Bobby Danny Johnny Jimmy Tommy Timmy Eddie Freddy Benny Teddy Archie Alfie Arlo Ashton Barney Basil
  Bertie Bertram Byron Clement Conrad Dexter Elliot Elliott Ernie Everett Fletcher Garrett Gerard Giles Glenn Harley
  Hector Herbert Jeffery Jonah Jude Kenny Kirk Lance Larry Lionel Lucius Marvin Maxwell Nigel Oswald Perry Preston
  Quentin Randall Randolph Raphael Rex Rodney Roland Ross Royce Rudolph Salomon Shane Simon Spencer Stewart Terence Tobias
  Travis Trevor Vaughn Wade Walker Winston Zane Abel Alec Alonzo Alvin Ansel Augustus Benedict Brendan Clayton Damon
  Dudley Emmett Ethan Fergus Forrest Gareth Gregor Harris Hayes Jarvis Kendrick Kenneth Lambert Lorenzo Manuel Mathew
  Neville Norris Osborne Philemon Raleigh Rodger Sheldon Sterling Theo Thurston Tristan Vernon Wilson Zachery
  Adrian Aleksander Aleksy Ambroży Andrzej Antoni Arkadiusz Bartłomiej Bartosz Benedykt Bogdan Bogumił Bogusław
  Bolesław Bronisław Cezary Czesław Damian Dariusz Dawid Edmund Edward Eugeniusz Feliks Franciszek Fryderyk Grzegorz
  Gustaw Henryk Hieronim Ignacy Ireneusz Jacek Janusz Jarosław Jerzy Józef Juliusz Kacper Karol Kazimierz Kornel
  Krystian Krzysztof Leszek Lucjan Ludwik Łukasz Maciej Maksymilian Marcin Mariusz Mateusz Michał Mieczysław Mikołaj
  Miłosz Mirosław Patryk Paweł Piotr Przemysław Radosław Rafał Remigiusz Ryszard Seweryn Sławomir Stanisław Szczepan
  Szymon Tadeusz Tomasz Tymoteusz Wacław Walenty Wawrzyniec Wiesław Wiktor Wincenty Witold Władysław Włodzimierz
  Wojciech Zbigniew Zdzisław Zenon Zygmunt Ksawery Teofil Tytus Bernard Bonifacy Dionizy Emilian Euzebiusz Fabian
  Florian Gerard Hipolit Innocenty Izydor Jędrzej Joachim Konstanty Kajetan Klemens Kryspin Lech Leon Longin
  Ludomir Marceli Maurycy Metody Mścisław Narcyz Nikodem Olgierd Onufry Pius Polikarp Protazy Racibor Roch Romuald
  Sebastian Serafin Sylwester Tymon Urban Wit Witosław Zachariasz Ziemowit Zbysław Bożydar Dobiesław Kazimir Mieszko
  Joannes Ioannes Johannes Josephus Wenceslaus Venceslaus Franciscus Carolus Georgius Antonius Adalbertus Bartholomaeus
  Bernardus Christophorus Casparus Laurentius Leopoldus Ludovicus Nicolaus Paulus Petrus Procopius Sigismundus Stephanus
  Thaddaeus Valentinus Vitus Wolfgangus Fridericus Henricus Ignatius Vincentius Florianus Augustinus Benedictus
  Dominicus Fabianus Gregorius Joachimus Leonardus Marcus Matthaeus Mauritius Norbertus Philippus Rudolphus Sebastianus
  Udalricus Urbanus Adamus Aegidius Albertus Alexius Ambrosius Blasius Bonifacius Clemens Cyrillus Damianus Eduardus
  Ferdinandus Gallus Gotthardus Hubertus Isidorus Jacobus Julius Kilianus Lambertus Lucas Marcellus Methodius
  Nepomucenus Onuphrius Oswaldus Pancratius Rochus Severinus Silvester Xaverius Aloysius Aloisius Andreas Anselmus
  Arnoldus Bernhardus Bohuslaus Carolus Cajetanus Conradus Emericus Erasmus Eustachius Felicianus Godefridus Hieronymus
  Hyacinthus Innocentius Jodocus Josephus Laurentius Leo Liborius Ludovicus Martinus Mathias Matthias Maximilianus
  Nicolaus Patritius Paulinus Romanus Sigismundus Simon Stanislaus Thomas Tobias Wenceslaus Wilhelmus
  Wolfgangus Ladislaus Boleslaus Bohuslaus Jaroslaus Miroslaus Venceslaus Wratislaus Wenceslaus
  Giuseppe Giovanni Francesco Luigi Pietro Paolo Antonio Carlo Alessandro Lorenzo Matteo Riccardo Roberto Salvatore
  Vincenzo Domenico Enrico Federico Giacomo Giorgio Leonardo Massimo Raffaele Sergio Stefano Umberto Vittorio Alberto
  Angelo Dario Fabio Franco Gianni Renato Rocco Sandro Tommaso Pierre Jacques Henri Marcel Philippe
  Alešek Adámek Antoš Toník Toníček Tonek Tóno Blažek Bořík Bohouš Bohoušek Bohuš Béďa Bertík Čenda Dalimil Dalimír
  Danek Davídek Drahoš Dobroš Dušánek Edek Emilek Emánek Evžík Fanouš Ferda Ferdík Fráňa Francek Frantík Gustík
  Honzík Honzíček Ivánek Ivoš Ivošek Jakoubek Janek Jaroušek Jarda Jára Jarek Jarouš Jeník Jeníček Jenda Jindříšek
  Jiřík Jiříček Josífek Jožin Karlík Karlíček Krištof Kubík Kubíček Květoslav Květoš Květoň Ladík Lojzek Lojzík
  Luboslav Ludva Lukášek Martínek Matýsek Matýs Michálek Mikulášek Milánek Milouš Milivoj Mireček Míťa Nikolaj
  Ondrášek Ondráš Olda Otík Oto Pavlík Pavlíček Pepíček Pepča Pepek Petřík Petříček Pravoš Prokůpek Radan Radko
  Radomil Radoš Rosťa Ruda Rudla Rudek Slávek Slavoj Slavoš Stanek Stáník Svatomír Šebek Šimek Šimůnek Šimonek Štefek
  Štěpánek Tomášek Tomík Vašík Václavek Venca Viktorek Vilda Vilík Vítek Víťa Vladan Vladík Vlastík Vlastimír
  Vlastislav Vojtík Vojtíšek Vavřík Zdenda Želimír Živan Juraj Ďuro Ďurko Jožo Jožko Andrej Mišo Miško Števo Števko
  Peťo Paľo Pavol Palko Janko Janči Jano Janík Ľubo Ľudovít Laco Lacko Matúš Maroš Imrich Imro Gejza Fero Ferko Edo
  Dezider Branislav Braňo Boris Árpád Alojz Alexej Vojto Vilo Svetozár Stano Slavo Rudo Rastislav Rasťo Radúz Miro
  Metod Marko Levoslav Koloman Jaro Jarko Izák Henrich Elemér Dionýz Bystrík Aurel Alfonz Tichomír Žigmund Valér
  Vladko Adaś Alojzy Antek Arek Bartek Bolek Boguś Bronek Czarek Czesiek Darek Eryk Eustachy Felek Franek Florek
  Gabryś Genek Gienek Grzesiek Grześ Heniek Henio Iwo Iwan Jacenty Jaś Jasiek Jasio Jasiu Jędrek Jurek Józek Józio
  Julek Kacperek Karolek Kazek Kazik Kazio Krzysiek Krzyś Lolek Lucek Lutek Łukaszek Maciek Maciuś Mateuszek Mietek
  Michaś Mikołajek Miron Oktawian Olek Pawełek Pietrek Piotrek Piotruś Przemek Rafałek Romek Rysiek Rysio Ryś Sławek
  Stach Staszek Stasiek Staś Szymek Tadek Tadzio Tomek Tolek Wacek Waldek Walek Wiesiek Wiktorek Witek Władek Włodek
  Wojtek Wojtuś Zbyszek Zdzisiek Zenek Ziutek Zygmuś Apolinary Cyprian Cyryl Donat Eligiusz Faustyn Gaweł Gerwazy
  Gracjan Kasper Klaudiusz Korneliusz Lucjusz Makary Modest Prosper Saturnin Symeon Tobiasz Walerian Walery Zefiryn
  Aloys Anderl Bartl Bartel Bastian Bernhardt Ede Ekkehard Ekkehart Emmeran Ferdl Franzl Fred Frieder Friedhelm Fritzl
  Gerhardt Girgl Gundolf Hansl Hansjörg Hanspeter Hartmann Heini Heiner Heribert Hias Holger Ignatz Isidor Jobst
  Jörgen Jupp Karsten Karlchen Leander Lenz Leonhardt Loisl Marius Matthes Michl Peterl Poldl Ralf Reinhardt Reinhart
  Rudi Schorsch Seppl Siegmar Sigismund Swen Thilo Tilman Tillmann Tilo Utz Volkmar Wastl Willibald Wiggerl Wolfhard
  Xaverl Kunibert Lambrecht Eckehard Gereon Dominikus Kornelius Winfrid Wido
`;

/** A woman's. */
const FEMALE = `
  Adéla Adriana Agáta Alena Alžběta Amálie Anastázie Anděla Anežka Anna Antonie Apolena Barbora Bára Blanka Blažena
  Bohdana Bohumila Bohuslava Božena Bronislava Cecílie Dagmar Daniela Darina Denisa Dobromila Dominika Dorota
  Drahomíra Drahoslava Edita Eleonora Eliška Ema Emilie Erika Ester Eva Evelína Františka Gabriela Hana Hedvika Helena
  Hermína Ilona Irena Iva Ivana Ivona Jana Jarmila Jaromíra Jaroslava Jindřiška Jiřina Johana Josefa Julie Justýna
  Kamila Karla Karolína Kateřina Klára Kristina Kristýna Kunhuta Lenka Libuše Linda Lucie Ludmila Lýdie Magdalena
  Mahulena Marcela Marie Markéta Marta Martina Matylda Michaela Milada Milena Miloslava Miroslava Monika Naděžda
  Natálie Nela Nikol Nina Olga Otýlie Pavla Pavlína Petra Petronela Radka Radmila Regina Renata Romana Rozálie Růžena
  Sabina Silvie Simona Soňa Stanislava Světla Svatava Šárka Štěpánka Taťána Tereza Terezie Valerie Vanda Vendula Věra
  Veronika Viktorie Vilemína Vladimíra Vlastimila Zdenka Zdeňka Zita Zuzana Žofie Aloisie Anastazie Antonína Aurelie
  Bětuška Bohumíra Dorotea Elena Emílie Gertruda Hermína Hortenzie Jaroslava Jitka Jolana Julie Kamila Kornelie Leona
  Leontýna Ludmila Luisa Magda Mariana Marianna Matylda Mirka Nataša Neli Ofélie Oldřiška Otilie Pavlína Rosálie
  Rút Rút Sára Sidonie Sofie Stela Svatoslava Šarlota Taťána Teodora Uršula Valburga Vendulka Viola Vratislava
  Xenie Zlata Zora Zoe Žaneta Anička Andula Mařenka Marjánka Barunka Kačenka Lidmila Mariána Johanka Apolonie Anežka
  Adelheid Agathe Agnes Alma Amalie Angelika Anja Anke Annegret Anneliese Annemarie Antje Auguste Babette Barbara Beate
  Bettina Bianka Birgit Brigitte Brunhilde Carola Charlotte Christa Christel Christiane Christine Clara Cornelia Doris
  Dorothea Edeltraud Edith Elfriede Elisabeth Elke Ella Elsa Else Emma Erna Frieda Friederike Gerda Gertrud Gisela
  Grete Gretel Gudrun Hanna Hannelore Hedwig Heide Heidi Heike Helene Helga Herta Hertha Hildegard Hilde Ilse Ines Inge
  Ingeborg Ingrid Irene Irma Irmgard Jutta Karin Katharina Kathrin Katja Klara Kunigunde Liesel Lieselotte Lina Lisa
  Lotte Luise Margarete Margot Margit Maria Marianne Marlene Martha Mathilde Melanie Nadine Paula Renate Rosa Rosemarie
  Ruth Sabine Sandra Sieglinde Sigrid Silke Sophie Stefanie Susanne Theresa Therese Ulrike Ursula Ute Uta Waltraud
  Wilhelmine Wiebke Yvonne Franziska Johanna Josefine Kreszenz Walburga Ottilie Crescentia Afra Notburga Rosina
  Annette Antonia Bärbel Dörte Gerlinde Gundula Hermine Isolde Kerstin Lena Leonie Mia Nele Svenja Tanja Ulla Anneke
  Wilma Adele Annelie Annika Bernadette Brunhild Cäcilie Dora Elfi Elli Elfriede Emilia Erika Ernestine Eva Gabriela
  Genoveva Gesine Gretchen Hedda Henriette Ida Irmtraud Jacqueline Josepha Juliane Karoline Katarina Klothilde Leni
  Liane Lieselott Lotti Luzia Magdalene Mareike Marga Margareta Margarethe Maria Mechthild Minna Nicole Olga Petra
  Philippine Regine Resi Roswitha Sibylle Sophia Susanna Thea Theresia Trude Trudi Ulrike Vera Veronika Viktoria
  Walpurga Wanda Wiltrud Elisabetha Ottilia Mathilda Rosalia Rosalie Kunigunda Walburgis Gertraud Hildegunde Irmela
  Abigail Ada Adelaide Alice Alison Amanda Amber Amelia Amy Angela Ann Anne Annie Audrey Beatrice Bertha Betty Brenda
  Bridget Brittany Caroline Catherine Cheryl Christina Claire Constance Cynthia Daisy Deborah Debra Diana Diane Donna
  Dorothy Edna Eleanor Elizabeth Ellen Eliza Eloise Elsie Emily Esther Ethel Eunice Faith Florence Frances Gertrude
  Gladys Grace Gwendolyn Hannah Harriet Hazel Heather Helen Henrietta Isabel Isabella Jane Janet Janice Jennifer
  Jessica Joanne Josephine Joyce Judith Judy Julia Karen Katherine Kathleen Kathryn Laura Lauren Lillian Lois Lorraine
  Louise Lucy Lydia Mabel Madeline Margaret Marjorie Mary Matilda Maud Maude Megan Melissa Mildred Minnie Miriam Molly
  Nancy Naomi Natalie Nellie Nora Olive Olivia Pamela Patricia Pauline Pearl Penelope Phyllis Priscilla Rachel Rebecca
  Rhoda Rita Rose Rosemary Sally Samantha Sarah Sharon Sheila Shirley Stella Stephanie Susan Sylvia Teresa Victoria
  Violet Virginia Wilhelmina Winifred Ava Chloe Hailey Lily Madison Scarlett Sofia Aria Layla Zoey Leah Savannah Ellie
  Aurora Bessie Hattie Lula Myrtle Nettie Effie Etta Fannie Flora Georgia Hester Hilda Hope Inez Iris Jemima Josie Kate
  Katie Letitia Lettie Lottie Lucinda Mae Mamie May Mercy Millie Mollie Nell Patience Prudence Rosalind Sadie Susannah
  Tabitha Temperance Verity Viola Zelda Augusta Cora Delia Elvira Emeline Fanny Flossie Geneva Hallie Ina Isla Janie
  Jennie Lillie Lizzie Lorena Loretta Lucille Maxine Melba Nola Ophelia Polly Rena Rosetta Roxanne Selma Sybil Tillie
  Trudy Una Velma Verna Winnie Abby Agatha Alberta Alexandra Alicia Allison Alma Alyssa Anastasia
  Angelina Anita Annabel Annabelle Antoinette Arabella Ariana Arlene Barbara Belinda Bernice Bethany Brianna Brooke
  Camilla Candace Carla Carmen Carolyn Cassandra Catalina Cecilia Celeste Celia Charity Charlene Christy Clarissa
  Claudia Colleen Crystal Daphne Darlene Dolores Edwina Elaine Eileen Elise Ella Ellie Eloise Erin Estelle Eugenia
  Evangeline Felicity Fiona Francine Freda Gabrielle Gail Genevieve Georgiana Geraldine Gillian Ginger Gloria Gwen
  Harriett Heidi Helena Hermione Imogen Ingrid Irene Isabelle Ivy Jasmine Jeanette Jeannette Jenna Jessamine Jill Joy
  Juliana Juliet June Justine Katrina Kayla Kimberly Kristen Kristin Lacey Laurel Leona Lilian Lillie Linda Lisa
  Loraine Lorna Lucia Lucille Lynette Madeleine Magdalene Mandy Marcia Margery Marguerite Maria Marianne Marie Marilyn
  Marina Marlene Martha Maureen Meredith Michelle Millicent Mirabel Miranda Monica Muriel Myra Nadia Nanette Nicole
  Noreen Norma Octavia Odette Olga Pansy Paula Peggy Philippa Phoebe Rachael Ramona Regina Renee Rhonda Roberta Rosalie
  Rosanna Rosemarie Roxana Ruby Ruth Sabrina Sandra Serena Sophie Stacey Susanna Suzanne Tamara Tanya Tiffany Valerie
  Vanessa Vera Veronica Wendy Yolanda Zoe Lilly Jade Ruby Evie Freya Poppy Daisy Maisie Phoebe Isabel Rosie Esme
  Agata Agnieszka Aleksandra Alicja Alina Aniela Antonina Apolonia Beata Bogumiła Bogusława Bożena Bronisława Celina
  Czesława Danuta Dorota Edyta Elżbieta Ewa Ewelina Felicja Franciszka Genowefa Grażyna Halina Henryka Iwona Izabela
  Jadwiga Janina Joanna Jolanta Józefa Justyna Karolina Katarzyna Kazimiera Klaudia Kinga Krystyna Leokadia Lidia
  Lucyna Ludwika Małgorzata Marianna Marzena Michalina Mirosława Natalia Paulina Rozalia Stanisława Stefania Sylwia
  Urszula Weronika Wiesława Wiktoria Wioletta Władysława Zdzisława Zofia Zuzanna Teodora Tekla Petronela Bogna Maja
  Zenobia Adela Ludmiła Marzanna Agnieszka Albina Aurelia Bernadeta Blandyna Celestyna Cecylia Dobrosława Eleonora
  Eugenia Felicyta Gertruda Hildegarda Honorata Hortensja Ilona Jagoda Jagna Julianna Kamila Konstancja Kunegunda
  Lilianna Magdalena Malwina Marcjanna Marcelina Matylda Melania Nadzieja Oliwia Otylia Pelagia Salomea Scholastyka
  Serafina Sabina Teofila Wacława Walentyna Wanda Wincentyna Zenona Zyta Żaneta Ksenia Dagmara
  Anna Maria Catharina Catherina Elisabetha Theresia Dorothea Apollonia Francisca Josepha Joanna Veronica Susanna Eva
  Margaretha Margarita Ursula Regina Cunegundis Ottilia Walburga Gertrudis Ludmilla Anastasia Aloisia Benedicta
  Caecilia Christina Euphrosina Eleonora Juliana Justina Monica Petronella Salome Scholastica Thecla Wilhelmina
  Carolina Paulina Philippina Marianna Mariana Lucia Hedwiga Judith Emerentia Genovefa Crescentia Afra Thekla
  Agatha Agnes Barbara Clara Elisabeth Helena Magdalena Rosalia Sophia Victoria Antonia Barbara Brigitta Cordula
  Dorothea Francisca Johanna Josepha Juliana Leopoldina Magdalena Maximiliana Rosina Sabina Theresia Ursula Wenceslava
  Giulia Francesca Chiara Giovanna Paola Giuseppina Federica Sara Silvia Valentina Alessandra Bianca Caterina Concetta
  Elisa Gabriella Ilaria Lorenza Lucrezia Margherita Raffaella Roberta Teresa Vittoria Carla Cristina
  Alenka Andulka Anča Ančka Aneta Anetka Andělka Aninka Anina Anka Aranka Apolenka Augustina Barča Baruška Bedřiška
  Berta Běla Běta Bětka Bibiana Blaženka Bohumilka Bohunka Boženka Božka Brigita Bronka Cecilka Danka Danuše Danuška
  Darja Daria Darinka Dáša Dita Dobruše Dorka Dorotka Doubravka Drahuše Drahuška Eliščka Emanuela Emilka Evička Evka
  Evinka Evženie Fanynka Fanka Filoména Gábina Gita Gizela Háta Hanička Hanka Hedvička Helenka Irenka Irina Iveta
  Ivetka Ivanka Ivča Ivka Izolda Jaromila Janička Janka Jarka Jaruška Jarča Jarunka Jarmilka Jasna Jiřinka Jituška
  Jitunka Judita Julča Julinka Julka Káča Kačka Káťa Katka Katuška Kateřinka Karolínka Kamilka Klárka Klárinka
  Klotylda Konstancie Krasava Krista Kristýnka Květa Květoslava Květuše Květuška Ladislava Lenička Libena Líba Libuška
  Lída Lidka Lidunka Liduška Liliana Lubomíra Luboslava Lucka Lucinka Luďka Ludmilka Ludvíka Lumíra Madla Madlenka
  Magdička Majka Majda Manka Máňa Mánička Marcelka Marika Markétka Martička Martinka Mařena Mařka Maruška Maryška
  Michala Milka Miladka Milenka Milica Miluše Miluška Milunka Miruška Mojmíra Monča Monička Naďa Nanynka Natálka Noemi
  Oktávie Olina Olinka Olympie Patricie Pavlínka Petruška Petruše Polyxena Radana Radoslava Radomíra Rebeka Romanka
  Rostislava Rozárka Rozálka Rozina Růža Růženka Sabinka Silva Slávka Slavěna Slavomíra Sněžana Soňka Světlana Sylva
  Sylvie Štefka Štěpka Táňa Tatiana Terka Terezka Terinka Týna Tina Tonička Tonka Uršulka Vanesa Věnceslava Verča
  Verunka Veronka Věrka Věruška Vilma Vilemínka Viktorka Vítězslava Vlaďka Vlastička Vlastislava Violeta Vojtěška
  Zbyňka Zdena Zdislava Zinaida Zlatka Zlatuše Zlatuška Zoja Zorka Zuza Zuzka Zuzanka Žofka Žofinka Marienka Viera
  Vierka Ľubica Ľuba Ľubka Terézia Anastázia Verona Želmíra Drahuša Elenka Estera Etela Etelka Juliška Jozefína
  Margita Martuška Otília Sidónia Stanka Timea Valéria Zlatica Alica Barborka Ania Asia Basia Baśka Beatka Bogusia
  Celinka Cesia Ela Elka Elżunia Ewka Ewunia Frania Franka Gosia Gośka Grażynka Halinka Hania Hela Helcia Henia Irka
  Iwonka Iza Jadzia Jagienka Jola Jolka Józia Justynka Kasia Kaśka Kazia Krysia Kryśka Krystynka Lilka Lodzia Lucynka
  Lusia Magdusia Madzia Małgosia Małgorzatka Mania Marysia Maryna Maryla Marylka Nastka Olka Oleńka Paulinka
  Renia Renatka Róża Rózia Stasia Stefa Stefcia Tereska Terenia Tosia Tola Ula Urszulka Wandzia Wera Weronka Wiera
  Wiesia Wiola Władzia Zosia Zośka Zuzia Iga Kalina Karina Luiza Łucja Liwia Marlena Mariola Martyna Patrycja Roksana
  Sonia Violetta Wioleta Beatrycze Brygida Halszka Irmina Joasia Judyta Klementyna Olimpia Pulcheria Radosława Waleria
  Domicela Balbina Bibianna Anastazja Anielka Eufemia Eufrozyna Genia Leopoldyna Anni Annchen Anneli Annerose Betti
  Britta Burga Burgl Cilli Centa Carina Corinna Dorle Dorchen Edda Elly Emmi Emmy Evi Frida Fanni Geli Gerti
  Gitta Gitti Grit Gunda Gunhild Hanni Hannchen Hanne Heidrun Heidemarie Heiderose Helma Henny Hella Henrike Hiltrud
  Imke Inga Ingelore Ingeburg Inka Irmi Isabell Jette Johanne Julchen Karola Kathi Kätchen Käthe Kati Klärchen
  Klementine Kreszentia Kriemhild Lene Lenchen Liesl Liesbeth Lisbeth Lisette Lili Lilli Loni Lore Lorchen Lieselore
  Lisl Luischen Mariele Mariechen Marlies Marita Margret Margrit Margrete Maren Maike Meike Mechthilde Meta Mina Mitzi
  Mizzi Moni Nanni Nannerl Ortrud Reni Resl Rike Rosl Rosi Röschen Rosel Rosine Senta Siglinde Sigrun Steffi Sybille
  Traudl Traudel Traude Trudel Trudchen Ursel Uschi Vroni Walli Waltraut Waltraute Zenzi Cathrin Gunhilde
  Heidelinde Svantje Tabea Verena Wibke
`;

/** A man's in one language and a woman's in another, or of both. */
const EITHER = `
  Alex Alexis Andrea Ari Ali Ariel Ashley Aubrey Avery Billie Bobbie Camille Cameron Carol Casey Charlie Chris Claude
  Courtney Dale Dana Daniele Darcy Dominique Eden Eike Eli Elia Ellis Evelyn Frankie Gabriele Harper Hayden Helge
  Hilary Ira Jackie Jamie Jean Jesse Jessie Jo Joan Jody Jordan Jona Joscha Kai Kelly Kerry Kim Kris Lada Lee Leigh
  Leslie Lindsay Lou Luca Lynn Marian Marion Maxi Michele Mika Mischa Misha Míša Morgan Nicola Nikita Nikola Noa Noel
  Ola Ollie Parker Pat Quinn Reese Rene René Riley Robin Rory Rowan Sam Sasha Sascha Saša Shannon Sidney Simone Skylar
  Sydney Taylor Terry Toni Tracy Uli Valery Vanja Vivian Vlasta Beverly
  Andi Berti Bertl Boža Christl Franzi Friedel Friedl Gusta Gustl Hansi Jindra Jožka Kája Luďa Míla Míra Pája Péťa
  Poldi Sigi Sláva Eda Gabi Milda Wally Stáňa Ulli Venda
`;

/** The names of the lists as they are written there. */
export const listedGivenNames = (): string[] => [MALE, FEMALE, EITHER].flatMap((list) => list.split(/\s+/u).filter(Boolean));

let forms: Set<string> | undefined;

/** Whether a word (folded) is a given name of the lists, in any form a text gives it. */
export function isListedGiven(key: string): boolean {
  if (otherGivenForms(key).length) return true;
  if (!forms) {
    forms = new Set();
    for (const name of listedGivenNames()) for (const f of nameForms(name)) forms.add(f);
  }
  return forms.has(key);
}
