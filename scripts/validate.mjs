#!/usr/bin/env node
/**
 * Strict Orca Language Pack Validator for Eszetael/orca-polski.
 * Mirrors upstream Orca's exact authoring & catalog checks:
 *  - src/shared/plugins/artifacts/plugin-language-pack-artifact.ts
 *  - src/shared/plugins/languages/plugin-translation-string-policy.ts
 *  - src/shared/plugins/languages/plugin-protected-copy.ts
 *  - src/shared/plugins/languages/plugin-translatable-chrome.ts
 *  - docs/schemas/plugins/orca-plugin.v2.schema.json
 * Plus:
 *  - Placeholder parity ({{var}})
 *  - Polish plural completeness (_one / _few / _many / _other)
 *  - Translation coverage against upstream en.json
 *
 * Usage:
 *   node scripts/validate.mjs [--ref main|v1.4.321] [--upstream-dir <path>] [--strict-coverage] [--warn-placeholders]
 */

import { readFileSync, existsSync, appendFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')

const MAX_ENTRIES = 50_000
const MAX_DEPTH = 16
const MAX_CHARS = 8192
const SOURCE_LENGTH_FLOOR = 64
const SOURCE_LENGTH_MULTIPLIER = 4
const PLURAL_SUFFIX_RE = /_(?:zero|one|two|few|many|other)$/
const BIDI_CONTROL_RE = /\p{Bidi_Control}/u
const DANGEROUS_KEYS = new Set(['__proto__', 'prototype', 'constructor'])
const PLACEHOLDER_RE = /\{\{[^}]+\}\}/g

const args = process.argv.slice(2)
function getArg(name, fallback) {
  const idx = args.indexOf(name)
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback
}
const REF = getArg('--ref', 'main')
const UPSTREAM_DIR = getArg('--upstream-dir', null)
const STRICT_COVERAGE = args.includes('--strict-coverage')
const WARN_PLACEHOLDERS = args.includes('--warn-placeholders')

async function fetchWithRetry(url, attempts = 3) {
  let lastErr
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const res = await fetch(url)
      if (res.ok || (res.status < 500 && res.status !== 429)) {
        return res
      }
      lastErr = new Error(`Failed to fetch ${url}: HTTP ${res.status}`)
    } catch (err) {
      lastErr = err
    }
    if (attempt < attempts) {
      await new Promise((r) => setTimeout(r, attempt * 2000))
    }
  }
  throw lastErr
}

async function loadUpstreamText(localName, repoPath) {
  if (UPSTREAM_DIR) {
    const p = resolve(UPSTREAM_DIR, localName)
    if (existsSync(p)) return readFileSync(p, 'utf8')
  }
  const url = `https://raw.githubusercontent.com/stablyai/orca/${REF}/${repoPath}`
  const res = await fetchWithRetry(url)
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: HTTP ${res.status}`)
  }
  return await res.text()
}

function isCatalogObject(v) {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function hasUnsafeKeyChar(key) {
  if (key.includes('.')) return true
  for (let i = 0; i < key.length; i++) {
    if (key.charCodeAt(i) <= 31) return true
  }
  return false
}

function hasForbiddenChar(val) {
  for (let i = 0; i < val.length; i++) {
    const c = val.charCodeAt(i)
    if ((c <= 0x1f && c !== 0x0a) || (c >= 0x7f && c <= 0x9f) || c === 0x2028 || c === 0x2029 || c === 0xfeff) {
      return true
    }
  }
  return BIDI_CONTROL_RE.test(val)
}

function flatten(obj, prefix = '', out = new Map()) {
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? `${prefix}.${k}` : k
    if (typeof v === 'string') {
      out.set(p, v)
    } else if (isCatalogObject(v)) {
      flatten(v, p, out)
    }
  }
  return out
}

function parseChromePaths(tsSource) {
  const m = tsSource.match(/new Set\(\[([\s\S]*?)\]\)/)
  if (!m) throw new Error('Could not parse TRANSLATABLE_PLUGIN_CHROME from plugin-translatable-chrome.ts')
  const set = new Set()
  for (const match of m[1].matchAll(/'([^']+)'/g)) {
    set.add(match[1])
  }
  return set
}

function buildProtectedPredicate(protectedJson, chromePaths) {
  const prefixes = protectedJson.prefixes ?? []
  const keys = new Set(protectedJson.keys ?? [])
  const root = 'auto.components.settings.'

  const isProtectedCopy = (path) => {
    if (prefixes.some((p) => path.startsWith(p))) return true
    let cand = path
    while (cand) {
      if (keys.has(cand) || (cand.includes('_') && keys.has(cand.replace(PLURAL_SUFFIX_RE, '')))) {
        return true
      }
      const dot = cand.lastIndexOf('.')
      cand = dot === -1 ? '' : cand.slice(0, dot)
    }
    return false
  }

  return (path) => {
    if (isProtectedCopy(path)) return true
    if (!path.startsWith(root)) return false
    if (chromePaths.has(path)) return false
    return /^plugin/i.test(path.slice(root.length))
  }
}

function buildEnglishLookup(enMap) {
  return (path) => {
    const exact = enMap.get(path)
    if (exact !== undefined) return exact
    const base = path.replace(PLURAL_SUFFIX_RE, '')
    return base === path ? undefined : (enMap.get(`${base}_other`) ?? enMap.get(base))
  }
}

async function main() {
  const errors = []
  const warnings = []

  // 1. Validate manifest
  const manifestPath = resolve(ROOT, 'orca-plugin.json')
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  if (manifest.manifestVersion !== 2) errors.push('orca-plugin.json: manifestVersion must be 2')
  if (manifest.execution !== 'data') errors.push('orca-plugin.json: execution must be "data"')
  if (manifest.publisher !== undefined) warnings.push('orca-plugin.json: publisher is deprecated and should be omitted for engines.orca >=1.4.246')
  if (!manifest.id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(manifest.id)) errors.push(`orca-plugin.json: invalid id "${manifest.id}"`)
  if (/^orca\b/i.test(manifest.name || '')) errors.push('orca-plugin.json: name must not start with "Orca"')
  if (!manifest.license) errors.push('orca-plugin.json: missing SPDX license')
  if (!existsSync(resolve(ROOT, manifest.icon || ''))) errors.push(`orca-plugin.json: missing icon at ${manifest.icon}`)
  const packs = manifest.contributes?.languagePacks ?? []
  if (packs.length === 0) errors.push('orca-plugin.json: contributes.languagePacks is empty')

  // 2. Load upstream Orca sources
  const [enRaw, protectedRaw, chromeTs] = await Promise.all([
    loadUpstreamText(REF === 'main' ? 'en_main.json' : 'en_317.json', 'src/renderer/src/i18n/locales/en.json'),
    loadUpstreamText('protected-copy-keys.json', 'src/shared/plugins/languages/protected-copy-keys.json'),
    loadUpstreamText('plugin-translatable-chrome.ts', 'src/shared/plugins/languages/plugin-translatable-chrome.ts')
  ])
  const enObj = JSON.parse(enRaw)
  const enMap = flatten(enObj)
  const protectedJson = JSON.parse(protectedRaw)
  const chromePaths = parseChromePaths(chromeTs)
  const isProtected = buildProtectedPredicate(protectedJson, chromePaths)
  const englishLookup = buildEnglishLookup(enMap)

  // 3. Validate each language pack
  for (const pack of packs) {
    const packPath = resolve(ROOT, pack.path)
    const plObj = JSON.parse(readFileSync(packPath, 'utf8'))
    if (!isCatalogObject(plObj)) {
      errors.push(`${pack.path}: root must be a JSON object`)
      continue
    }

    // Structural walk matching walkPluginLanguagePackCatalog
    let entries = 0
    let ignoredProtected = 0
    let lengthViolations = 0
    let newlineViolations = 0
    let charViolations = 0
    let placeholderViolations = 0

    const stack = [{ node: plObj, path: '', depth: 0 }]
    const plMap = new Map()

    while (stack.length > 0) {
      const frame = stack.pop()
      if (frame.depth > MAX_DEPTH) {
        errors.push(`${pack.path}: depth exceeds ${MAX_DEPTH} at ${frame.path}`)
        continue
      }
      for (const [key, val] of Object.entries(frame.node)) {
        entries++
        if (entries > MAX_ENTRIES) {
          errors.push(`${pack.path}: exceeds ${MAX_ENTRIES} entries`)
          break
        }
        if (key.length === 0 || key.length > 128 || DANGEROUS_KEYS.has(key) || hasUnsafeKeyChar(key)) {
          errors.push(`${pack.path}: unsafe key "${key}" at ${frame.path}`)
          continue
        }
        const path = frame.path ? `${frame.path}.${key}` : key
        if (typeof val === 'string') {
          plMap.set(path, val)
          if (isProtected(path)) {
            ignoredProtected++
            warnings.push(`protected string present (ignored by Orca): ${path}`)
            continue
          }
          if (hasForbiddenChar(val)) {
            charViolations++
            errors.push(`${path}: contains forbidden control or bidi character`)
          }
          const src = englishLookup(path)
          if (val.includes('\n') && !src?.includes('\n')) {
            newlineViolations++
            errors.push(`${path}: adds line break not in English`)
          }
          const limit = src === undefined
            ? MAX_CHARS
            : Math.min(MAX_CHARS, Math.max(SOURCE_LENGTH_FLOOR, SOURCE_LENGTH_MULTIPLIER * src.length))
          if (val.length > limit) {
            lengthViolations++
            errors.push(`${path}: length ${val.length} exceeds ${limit} (EN len ${src?.length ?? 'N/A'})`)
          }
          if (src !== undefined) {
            const enPh = (src.match(PLACEHOLDER_RE) ?? []).sort()
            const plPh = (val.match(PLACEHOLDER_RE) ?? []).sort()
            if (enPh.length !== plPh.length || enPh.some((p, i) => p !== plPh[i])) {
              placeholderViolations++
              const msg = `${path}: placeholder mismatch EN=${JSON.stringify(enPh)} vs PL=${JSON.stringify(plPh)}`
              if (WARN_PLACEHOLDERS) {
                warnings.push(msg)
              } else {
                errors.push(msg)
              }
            }
          }
        } else if (isCatalogObject(val)) {
          stack.push({ node: val, path, depth: frame.depth + 1 })
        } else {
          errors.push(`${path}: value must be string or object`)
        }
      }
    }

    // Coverage & Polish plurals report
    let translatableCount = 0
    let translatedCount = 0
    const missingKeys = []
    for (const key of enMap.keys()) {
      if (isProtected(key)) continue
      translatableCount++
      if (plMap.has(key)) translatedCount++
      else missingKeys.push(key)
    }

    let pluralPairs = 0
    let polishCompletePlurals = 0
    const incompletePlurals = []
    for (const key of enMap.keys()) {
      if (isProtected(key)) continue
      if (key.endsWith('_other')) {
        const base = key.slice(0, -6)
        if (enMap.has(`${base}_one`) && !isProtected(`${base}_one`)) {
          pluralPairs++
          if (plMap.has(`${base}_one`) && plMap.has(`${base}_few`) && plMap.has(`${base}_many`) && plMap.has(`${base}_other`)) {
            polishCompletePlurals++
          } else {
            incompletePlurals.push(base)
          }
        }
      }
    }

    const coverage = translatableCount > 0 ? ((translatedCount / translatableCount) * 100).toFixed(2) : '0.00'
    console.log(`=== Validation Summary (${pack.locale} @ ${pack.path} vs stablyai/orca@${REF}) ===`)
    console.log(`Total catalog entries:    ${entries} / ${MAX_ENTRIES}`)
    console.log(`Translatable EN keys:     ${translatableCount}`)
    console.log(`Translated keys:          ${translatedCount} (${coverage}%)`)
    console.log(`Missing translatable:     ${missingKeys.length}`)
    console.log(`Polish plural pairs:      ${polishCompletePlurals} / ${pluralPairs} complete (_one/_few/_many/_other)`)
    console.log(`Protected keys in pack:   ${ignoredProtected}`)
    console.log(`Length violations:        ${lengthViolations}`)
    console.log(`Newline violations:       ${newlineViolations}`)
    console.log(`Forbidden char errors:    ${charViolations}`)
    console.log(`Placeholder mismatches:   ${placeholderViolations}${WARN_PLACEHOLDERS ? ' (warning only)' : ''}`)

    if (process.env.GITHUB_STEP_SUMMARY) {
      appendFileSync(
        process.env.GITHUB_STEP_SUMMARY,
        [
          `### Validation Summary (\`${pack.locale}\` vs \`stablyai/orca@${REF}\`)`,
          '',
          '| Metric | Value |',
          '| --- | --- |',
          `| Catalog entries | ${entries} / ${MAX_ENTRIES} |`,
          `| Coverage | ${translatedCount} / ${translatableCount} (${coverage}%) |`,
          `| Missing translatable | ${missingKeys.length} |`,
          `| Polish plural pairs | ${polishCompletePlurals} / ${pluralPairs} |`,
          `| Hard catalog violations (length / newline / chars) | ${lengthViolations} / ${newlineViolations} / ${charViolations} |`,
          `| Placeholder mismatches | ${placeholderViolations}${WARN_PLACEHOLDERS ? ' (warning only)' : ''} |`,
          `| Protected keys (ignored by Orca) | ${ignoredProtected} |`,
          ''
        ].join('\n')
      )
    }

    if (STRICT_COVERAGE && missingKeys.length > 0) {
      errors.push(`Missing ${missingKeys.length} translatable keys (first 10: ${missingKeys.slice(0, 10).join(', ')})`)
    }
  }

  if (warnings.length > 0) {
    console.log(`\nWarnings (${warnings.length}):`)
    for (const w of warnings.slice(0, 25)) console.log(`  WARN: ${w}`)
    if (warnings.length > 25) console.log(`  ... and ${warnings.length - 25} more`)
  }

  if (errors.length > 0) {
    console.error(`\nFAILED with ${errors.length} error(s):`)
    for (const e of errors.slice(0, 40)) console.error(`  ERR: ${e}`)
    if (errors.length > 40) console.error(`  ... and ${errors.length - 40} more`)
    process.exit(1)
  }

  console.log('\nPASSED: 0 errors.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
