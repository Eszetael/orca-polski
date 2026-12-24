# Polski dla Orca / Polish Language Pack for Orca

[![Validate Polish Language Pack](https://github.com/Eszetael/orca-polski/actions/workflows/validate.yml/badge.svg)](https://github.com/Eszetael/orca-polski/actions/workflows/validate.yml)

Nieoficjalny, społecznościowy pakiet języka polskiego (`pl`) dla [Orca IDE](https://onorca.dev), przygotowany w **Eszetael_Lab**.

- **Wersja bazowa Orca:** `1.4.321` (z pełnym pokryciem również `stablyai/orca@main`)
- **Pokrycie tłumaczenia:** `100%` (wszystkie **26 244** przetłumaczalnych kluczy `v1.4.321` / **26 283** na `main`; zachowana kompatybilność ze starszymi wersjami `1.4.x`)
- **Polska liczba mnoga:** pełny zestaw 4 form CLDR (`_one`, `_few`, `_many`, `_other`) dla wszystkich **580** kluczy z licznikiem (np. *1 plik / 3 pliki / 5 plików*)
- **Typ wtyczki:** `data` (wyłącznie tłumaczenia — nie uruchamia żadnego kodu i nie wymaga dodatkowych uprawnień)
- **Zgodność z katalogiem:** automatyczna walidacja CI (push, PR oraz codzienny sprawdzian wobec `stablyai/orca@main` i `status.json` katalogu) — alarmuje wyłącznie na realnych błędach grożących odrzuceniem wtyczki (manifest, struktura, limity długości `4x`, znaki nowej linii, znaki zakazane, status `listed`); dryf placeholderów `{{...}}` na nieopublikowanym `main` raportuje jako ostrzeżenie, natomiast lokalna walidacja przed wydaniem (`node scripts/validate.mjs --ref main --strict-coverage`) wymusza pełną zgodność placeholderów i spójność terminologii ([GLOSSARY.md](GLOSSARY.md))

---

## Instalacja / Installation

### Z Marketplace w Orca
1. Otwórz **Settings → Plugins** w Orca.
2. Wyszukaj **Polski** (`eszetael.polski`) i kliknij **Install**.
3. Przejdź do **Settings → Appearance → Language** (lub **General → Language**) i wybierz **Polski**.

### Z linii poleceń (CLI)
```bash
orca plugin install Eszetael/orca-polski
```
*(Na Linuxie, jeśli komenda `orca` koliduje z czytnikiem ekranu GNOME, użyj `orca-ide plugin install Eszetael/orca-polski`.)*

---

## Walidacja lokalna / Local Validation

```bash
# Walidacja względem bieżącego stablyai/orca@main (wymagany Node.js >= 20)
node scripts/validate.mjs --ref main --strict-coverage

# Oficjalny walidator wbudowany w Orca CLI
orca-ide plugin validate .
```

---

## Zgłaszanie poprawek / Contributing

Zauważyłeś niezręczne tłumaczenie, brakujący klucz lub literówkę? Otwórz Issue albo Pull Request ze zmianą w `locales/pl.json`. Przed wysłaniem PR sprawdź [GLOSSARY.md](GLOSSARY.md) i uruchom `node scripts/validate.mjs --ref main`.

## Historia zmian / Changelog

Zobacz [CHANGELOG.md](CHANGELOG.md).

## Autor i licencja / Author & License

- **Autor:** Radosław Szal ([Eszetael](https://github.com/Eszetael)) · **Eszetael_Lab**
- **Licencja:** [MIT](LICENSE)
