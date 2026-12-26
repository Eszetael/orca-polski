# Changelog

Wszystkie istotne zmiany w pakiecie `eszetael.polski` (Polski dla Orca).

## [1.4.323] — 2026-12-26

### Naprawiono
- Skrócono `activityInbox.caughtUpDetail` do 42 znaków (`„Tutaj pojawiają się powiadomienia agentów.”`) po skróceniu tekstu źródłowego na `stablyai/orca@main` do 32 znaków (twardy limit katalogu `4 × len(EN) = 128`, wykryty przez dzienny workflow CI).
- Naprawiono **8** rozjazdów placeholderów `{{...}}` po zmianach w upstream (`{{host}}` w 3 kluczach automatyzacji, `{{name}}` w `EphemeralVmCleanupStopDialog.title`, `{{shiftShortcut}}` w `sendShortcutCopy`, usunięty `{{agent}}` w `titleLimitHit`, dodane `{{command}}` i `{{distro}}` w `wslMove.offline.refusal` oraz `automations.runFailures.wslBridgeOffline`).
- Usunięto **6** nowo chronionych kluczy bezpieczeństwa (`settings.about.status.installBlocked`, `resourceManager.pty.endAllNamed`, `components.native-chat.pairedServerAsk.{alwaysAllow,deny,once}`, `bots.needs.pairedAskThisServer`), przywracając `0` ostrzeżeń `ignoredProtectedStrings` na `main`.

### Dodano / Zaktualizowano
- Przetłumaczono **547** nowych kluczy UI wprowadzonych między `v1.4.321` a `v1.4.323` / `main` (m.in. migracja hostów WSL, recenzje PR/MR, kontrolki emulatora iOS/Android, przepływy pracy w doku workerów, predykcja kolejnych promptów ACP, odzyskiwanie niezapisanego tekstu i wysyłanie zadań do botów) oraz dodano **48** dodatkowych form polskiej liczby mnogiej (`_few`/`_many`) dla 24 nowych par z licznikiem — **100,00%** pokrycia (`26 682 / 26 682` kluczy, `578 / 578` par liczby mnogiej).
- Zaktualizowano **44** istniejące klucze, których treść angielska uległa zmianie od `v1.4.321`.

## [1.4.321] — 2026-12-23

### Naprawiono
- Zaktualizowano 3 klucze hooków po zmianie w `stablyai/orca@main` z listy wpisanej na sztywno na dynamiczny placeholder `{{keys}}` (wykryte przez codzienny workflow CI):
  - `settings.groupHooks.supportedKeys`
  - `settings.groupHooks.supportedArchiveKeys`
  - `auto.components.settings.RepositoryHooksSection.787ca433ef`
- Usunięto 1 nowo chroniony klucz (`settings.mcpServers.status.notChecked`), przywracając `0` ostrzeżeń `ignoredProtectedStrings` w katalogu społecznościowym.

### Dodano / Zaktualizowano
- Przetłumaczono **164** nowych kluczy UI wprowadzonych między `v1.4.317` a `v1.4.321` / `main` (m.in. sekcje paska bocznego, plik `settings.json`, usuwanie telefonów, hooki statusu na żywo agentów, automatyczne aktualizacje CLI agentów, przenoszenie paneli terminala, cel Pi i szkice czatu) — **100,00%** pokrycia.
- Zaktualizowano **23** istniejące klucze, których treść angielska uległa zmianie od `v1.4.317`.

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
