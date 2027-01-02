# Kupą, mości panowie!

Dawna nazwa robocza: „Szlacheckie intrygi" (stąd nazwa folderu).

Karciana gra taktyczna (2–3 osoby), Trylogia Sienkiewicza. Leży w repo `wojna-funduszy` w folderze `kupa-mosci-panowie/` (za zgodą właściciela); komendy uruchamiać z tego folderu.

- `postacie.csv`: 36 kart postaci. `Rama` = kategoria: 1 Szabla, 2 Fortel, 3 Autorytet.
- Punkty 0-4. Życzenie właściciela po partiach testowych: **karta ma jeden efekt albo żaden** (7 kart bez efektu, mają dosłowny cytat z Trylogii w tym samym panelu, bo układ kart ma być spójny): 4 zwykłe rodzaje (kombos, polowanie, blokada, słaby punkt) + sztuczki (Roch i Braun zmieniają stronę, gdy wróg ma Zagłobę / Oleńkę; Zagłoba, Rzędzian, Tatarzy, Czarniecki, Kordecki, Sobieski, Bohun, Konfederaci, Husaria szarża, Longinus trzy głowy, Jan Kazimierz wraca na rękę), bo właściciel lubi pojedyncze nietypowe efekty; słabe karty bez efektu są za to w wielu cudzych kombosach. **Każdy efekt ma się zgadzać z książkami i robić klimat**, Kmicic raczej lepszy niż gorszy i ciekawy (premia za Janusza, bo mu przysiągł), Bogusław nie może być wobec niego bezradny (postrzelił go). Nie dokładać nowych rodzajów bez prośby. Uściślenia zasad: `ZASADY_KART.md`.
- `balans/talie.py`: źródło prawdy dla punktów, tekstów i działania kart. Po zmianie: `python3 balans/zapisz_csv.py`, potem `python3 balans/raport.py NOWA 2 12000` (ok. 45 s) i `NOWA 3 4500`; oba naraz: `balans/rownosc.py 9600 3600 41`. Cel: wpływ karty w granicach ok. ±4 p.p. `PELNA` (prawie każda karta z efektem) i `STARA` (2-3) do porównań. `balans/porownaj.py [2|3]`: czy 1. runda ustawia partię; `balans/blokady.py`: czy gra się zacina; `balans/partia.py`: pełne partie słowami (`PRZYKLADOWE_PARTIE.md`). Zasada „Pogoń" (dodatkowa wymiana dla przegrywającego) odrzucona przez właściciela: komplikuje grę. Nie dokładać zasad specjalnych. Runda 1 (życzenie właściciela): po jednej odkrytej, druga karta od końca (A B B A), trzecia zakryta razem. Punktacja: żeton za rundę = 1, finał = 3 (suma punktów rund sprawdzona, gorsza).
- `wydarzenia.csv` + `layout_wydarzenia.json`: 20 wydarzeń; 1/0 w kolumnach kategorii = co punktuje. `Rama` zawsze 1. Obrazki w `assets/wydarzenia/`.
- Rewersy: `assets/rewersy/{postacie,wydarzenia}/rewers.jpg`, takie same po obrocie o 180°.
- `layout_postacie.json`: pozycje i fonty. `grafika/ramki.js`: rysuje ramki do `assets/ramki/` (Playwright).
- Obrazki: `assets/postacie/<nazwa z kolumny Foto>`, prawie kwadratowe (okno 786×834 px), przycinane do środka. Brak pliku = szara sylwetka.
- Punkty stoją w dużym znaku cechy w lewym górnym rogu (szable / lis / korona, styl poważny, heraldyczny); lewy pasek z pionową nazwą ma być czytelny w wachlarzu na ręce; kształt znaku mówi, jaki to typ punktów. Te same znaki są na wydarzeniach.
- `grafika/zdjecia.py`: pobiera kadry z Filmwebu (id zdjęcia + kadr dla każdej karty). Kadry są chronione prawem autorskim: nie commitować, tylko prywatny prototyp. Zagłoba tylko ze starszych filmów („Potop", „Pan Wołodyjowski"). Komplet zdjęć; źródła spoza Filmwebu w słowniku `INNE`. Roch: kadr od właściciela, tylko lokalnie.
- `grafika/tor.js`: tor rund (2 i 3 graczy) i żetony do `out/tor_i_zetony.pdf`.
- `grafika/efekty.js [cb]`: ramki postaci z efektem jako hasło + portrety (`assets/karty/<Nr>.png`, z kadrami, nie commitować); treść z `m` w `talie.py` przez `balans/karty.json`. Po partii testowej właściciel: za dużo czytania, więc nie wracać do zdań. Uruchamiać po `zapisz_csv.py`, przed `generate_cards.py`. Krótsza partia (4 rundy na 2 os., 5 na 3) sprawdzona: balans się trzyma.
- `grafika/instrukcja.js [cb]`: instrukcja (2 strony) i ściągi graczy; po zmianie zasad poprawić tu i w `ZASADY_KART.md`.
- `grafika/makieta.js [cb]`: wszystkie ruchy partii narysowane krok po kroku (strona na 2 i na 3 graczy); musi się zgadzać z `graj()` w `silnik.py`.
- PDF-y mają być lekkie dla drukarki: szarości (`--gray`), zwykłe JPEG-i, nie progresywne.
- 9 na kartce, karty stykają się bez przerw (życzenie właściciela: łatwo ciąć; margines 5 mm, `--trim 1.3` ucina biały brzeg) = karta ok. 6,3 × 9,5 cm.
- Duże karty (4 na kartce, ok. 9,4 × 14 cm): `--per-page 4 --margin-mm 6`, robi je `czarnobiale.py` -> `out/*_duze_cb.pdf`.
- Wersja czarno-biała: `python3 czarnobiale.py` -> `out/*_cb.pdf` (pasek czarny = Szabla, biały = Fortel, szary = Autorytet). Po każdej zmianie kart zrobić też ją.

    pip install -r requirements.txt
    node grafika/ramki.js && node grafika/efekty.js
    for t in postacie wydarzenia; do
      python3 generate_cards.py --layout layout_$t.json --csv $t.csv --assets assets --out out/$t --format jpeg
      python3 cards_9up_duplex_a4.py out/$t assets/rewersy/$t out/$t.pdf --cut-lines
    done
