# Słownik terminologii (Glossary) — Polski dla Orca

Spójne tłumaczenie kluczowych pojęć interfejsu Orca IDE (Eszetael_Lab).

| Angielski | Polski | Uwagi |
|---|---|---|
| `worktree` | `worktree` | Nieodmienne („Utwórz worktree”, „Bieżący worktree”, „w tym worktree”) |
| `workspace` | `obszar roboczy` | l.mn. `obszary robocze` |
| `agent` | `agent` | l.mn. `agenci` / `agentów` |
| `subagent` | `podagent` | l.mn. `podagenty` / `podagentów` |
| `bot` | `bot` | „Otwórz w bocie”, `boty` |
| `plugin` | `wtyczka` | l.mn. `wtyczki` |
| `skill` | `umiejętność` | l.mn. `umiejętności` |
| `hook` | `hook` | l.mn. `hooki` / `hooków` |
| `thread` | `wątek` | l.mn. `wątki` |
| `session` | `sesja` | l.mn. `sesje` |
| `pane` | `panel` | l.mn. `panele` |
| `tab` | `karta` | l.mn. `karty` |
| `branch` | `gałąź` | l.mn. `gałęzie` |
| `commit` | `commit` | l.mn. `commity` |
| `pull request` | `pull request` / `PR` | Zgodnie z formą w tekście źródłowym |
| `remote` | `zdalny` / `zdalny serwer` | Zależnie od kontekstu |
| `host` | `host` | „na tym hoście” |
| `shortcut` / `keybinding` | `skrót` / `skrót klawiszowy` | — |
| `artifact` | `artefakt` | l.mn. `artefakty` |
| `prompt` | `prompt` | l.mn. `prompty` |
| `orchestration` | `orkiestracja` | „Orkiestracja agentów” |
| `checkpoint` | `punkt kontrolny` | l.mn. `punkty kontrolne` |
| `command palette` | `paleta poleceń` | — |
| `sidebar` | `pasek boczny` | — |
| `toolbar` | `pasek narzędzi` | — |

## Zasady stylu i walidacji
1. **Forma grzecznościowa:** konsekwentnie wielką literą `Ty / Twój / Ciebie` w komunikatach kierowanych do użytkownika oraz tryb rozkazujący w przyciskach (`Otwórz`, `Zapisz`, `Kopiuj`, `Ponów`).
2. **Liczba mnoga w języku polskim:** wszystkie klucze z `{{count}}` posiadają pełny zestaw 4 form `Intl.PluralRules('pl')`: `_one` (1 plik), `_few` (2–4 pliki), `_many` (0, 5–21 plików), `_other` (ułamki, np. 1,5 pliku).
3. **Placeholdery:** każdy token `{{...}}` oraz znacznik `<...>` musi pozostać niezmieniony względem `en.json`.
4. **Limit długości:** każde tłumaczenie spełnia warunek katalogu Orca: `<= min(8192, max(64, 4 × długość EN))` i nie dodaje znaków nowej linii (`\n`) nieobecnych w tekście źródłowym.
5. **Klucze chronione:** komunikaty bezpieczeństwa (`protected-copy-keys.json`) są pomijane celowo, aby wtyczka nie generowała ostrzeżeń `ignoredProtectedStrings`.
