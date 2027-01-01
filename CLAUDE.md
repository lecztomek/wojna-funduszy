# Wojna Funduszy

## Token budget & delegation

Goal: minimum total tokens (incl. cached). Main session stays on Opus (keeps prompt cache).

Delegate only when it saves tokens — a subagent starts cold, so tiny lookups (1–2 Grep/Read calls) are cheaper done directly in the main session.

| Task | Agent | Model |
|---|---|---|
| Find files/symbols, explore repo, read logs, simple mechanical tasks | `scout` | Haiku |
| Implement from clear spec, refactor, tests, code review | `builder` | Sonnet |
| Architecture, hard debugging, design trade-offs | `architect` | Opus |

Rules:
- Pass only necessary context: goal, exact files/paths, constraints, expected output format. Never paste whole files the agent can read itself.
- Require concise results (agents' prompts enforce length limits).
- One agent at a time by default; parallel only for truly independent, large tasks.
- Don't re-analyze what an agent already returned; don't ask two agents the same question.
- Main session: keep replies short, avoid re-reading files already in context.


## Project

- Katalog główny: gra „Wojna Funduszy" (karty, plansza, zasady) i wspólna maszynka do kart. Plików starej gry nie zmieniać bez prośby; zmiany w maszynce muszą być zgodne ze starymi layoutami.
- `kupa-mosci-panowie/`: osobna gra karciana „Kupą, mości panowie!" z własną instrukcją w `CLAUDE.md` i własną kopią maszynki. Kadrów z filmów nie commitować.
- Skończone zmiany commitować i wypychać prosto na `main`, bez pytania.
- Repo ma ~280 MB grafik: nie otwierać obrazów i PDF-ów bez potrzeby.

### Maszynka do kart

Karty = CSV (separator `;`, wiersz = karta) + layout JSON (pozycje, fonty, ikony, tła) + folder assets. Uruchamiać z katalogu głównego (fonty leżą tutaj):

    pip install -r requirements.txt
    python3 generate_cards3.py --layout layout_wydarzenia4.json --csv wydarzenia4.csv --assets assets --out out/karty --format jpeg
    python3 cards_9up_duplex_a4.py out/karty <folder_z_rewersem> out/karty.pdf --cut-lines

- Używać `generate_cards3.py` (najnowsza wersja, `generate_cards2.py` jest stara). Opcje layoutu `place.photo`, `place.icon_rows`, `place.value_icons` są opisane w docstringach i kodzie. Wzór: `layout_wydarzenia4.json` + `wydarzenia4.csv`.
- `cards_9up_pdf.py`: arkusz jednostronny, dowolna siatka (`--grid`).
- `out/` jest generowane, nie commitować.
- `MegiSans.otf` to wersja demo: zamiast kropki `.` rysuje znaczek twórcy fontu. Do opisów z kropkami użyć innego fontu z polskimi znakami.
- `cards_9up_duplex_a4.py` ustawia rewersy lustrzanie, za swoimi awersami. Domyślnie druk z obrotem wzdłuż dłuższej krawędzi; dla krótszej `--flip short`.
