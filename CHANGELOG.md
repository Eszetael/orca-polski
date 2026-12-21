# Changelog

Wszystkie istotne zmiany w pakiecie `eszetael.polski` (Polski dla Orca).

## [1.4.317] — 2026-12-21

### Naprawiono
- Naprawiono 3 klucze odrzucone przez walidator długości `stablyai/orca-community-plugins` (`max(64, 4 × długość EN)`) po skróceniu tekstów źródłowych w nowszych wydaniach Orca:
  - `auto.components.settings.claudeSubagentNavigation.description`
  - `auto.components.settings.SshTargetForm.allowRemoteCliControl`
  - `auto.components.settings.SshTargetForm.allowRemoteCliControlHelp`
- Naprawiono 8 rozjazdów placeholderów `{{...}}` po zmianach w upstream (m.in. uogólnione `{{provider}}` w `components.native-chat.usage.*`, `{{value0}}` w `browser.sshEgress.routedDetail`, usunięty `{{server}}` w `remoteOwnerNotConfigured`).
- Usunięto 17 nowo chronionych kluczy bezpieczeństwa (`protected-copy-keys.json`), przywracając `0` ostrzeżeń `ignoredProtectedStrings` na Orca `1.4.315+` / `1.4.317` / `main`.

### Dodano
- Przetłumaczono **2 754** nowych kluczy UI wprowadzonych między `v1.4.292` a `v1.4.317` / `main` (**100,00%** pokrycia).
- Zaktualizowano **506** istniejących kluczy, których treść angielska uległa zmianie od `v1.4.292`.
- Dodano pełną, natywną polską odmianę liczby mnogiej (`_one`, `_few`, `_many`, `_other` wg reguł CLDR `Intl.PluralRules('pl')`) dla wszystkich **584** par kluczy z licznikiem w całym katalogu (2 336 form).
- Dodano lokalny walidator `scripts/validate.mjs` odzwierciedlający reguły `stablyai/orca` (limity długości `4x`, znaki kontrolne/bidi, zakaz dodanych `\n`, klucze chronione, spójność placeholderów, pokrycie).
- Dodano workflow GitHub Actions (`.github/workflows/validate.yml`) uruchamiany przy pushu/PR oraz codziennie o 07:00 UTC przeciwko `stablyai/orca@main`, aby wykrywać zmiany upstream zanim wpłyną na katalog społecznościowy.
- Dodano słownik terminologii `GLOSSARY.md`.

## [1.4.292] — 2026-12-06
- Pełna aktualizacja tłumaczenia pod Orca `1.4.292` (100% pokrycia przetłumaczalnych kluczy).

## [1.4.263] — 2026-11-19
- Pierwsze wydanie pakietu języka polskiego dla Orca `1.4.263` (100% pokrycia).
