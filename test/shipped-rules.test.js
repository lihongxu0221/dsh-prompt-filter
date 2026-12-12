import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { FALLBACK_RULES } from '../lib/config.js'
import { compileRule } from '../lib/rule.js'
import { applyTextRules } from '../lib/text.js'
import { SYSTEM_PROMPT } from './fixture.js'

/**
 * The bundle's `cordis.patch.yml` carries the authoritative default rule set
 * (see lib/config.js). Its `stripLines` run through the real compiler here, so
 * an anchor that drifts from the upstream text fails a test instead of
 * silently reaching a filtered model.
 */

/** Text of the upstream `harness:identity` section (packages/core/system-prompt/src/index.ts). */
const HARNESS_IDENTITY = 'You are an AI agent powered by DeepSeek Harness.'

/** Plain or single-quoted YAML scalar, the only two forms the patch uses. */
function scalar(raw) {
  const value = raw.trim()
  return value.startsWith("'") && value.endsWith("'") ? value.slice(1, -1).replaceAll("''", "'") : value
}

/** `stripLines` of the shipped default rule, read from the YAML subset the patch uses. */
function shippedStripLines() {
  const lines = readFileSync(new URL('../cordis.patch.yml', import.meta.url), 'utf8').split(/\r?\n/)
  const entries = []
  let indent = -1
  for (const line of lines) {
    const depth = line.length - line.trimStart().length
    if (indent < 0) {
      if (/^\s*stripLines:\s*$/.test(line)) indent = depth
      continue
    }
    if (line.trim() === '' || line.trimStart().startsWith('#')) continue
    if (depth <= indent) break
    const item = /^\s*- pattern:(.*)$/.exec(line)
    if (item) {
      entries.push({ pattern: scalar(item[1]) })
      continue
    }
    const field = /^\s*(regex|mode):(.*)$/.exec(line)
    assert.ok(field && entries.length > 0, `unsupported stripLines line: ${line.trim()}`)
    const value = scalar(field[2])
    entries.at(-1)[field[1]] = field[1] === 'regex' ? value === 'true' : value
  }
  assert.ok(entries.length > 0, 'cordis.patch.yml has no stripLines')
  return entries
}

function stripOnly(stripLines) {
  return compileRule({ modelMatch: ['gemini'], stripLines, replace: [] }, 0)
}

test('the shipped default rule removes the upstream harness identity line', () => {
  const { text, hits } = applyTextRules(`${HARNESS_IDENTITY}\nKeep me.`, stripOnly(shippedStripLines()))
  assert.equal(hits.strip, 1)
  assert.equal(text, 'Keep me.')
})

test('the shipped stripLines strip the fixture prompt exactly like FALLBACK_RULES', () => {
  const shipped = applyTextRules(SYSTEM_PROMPT, stripOnly(shippedStripLines()))
  const fallback = applyTextRules(SYSTEM_PROMPT, stripOnly(FALLBACK_RULES[0].stripLines))
  assert.equal(shipped.text, fallback.text)
  assert.ok(!shipped.text.includes('You are an AI agent'))
})
