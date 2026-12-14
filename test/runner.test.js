import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { cases, check, codePoints } from '../src/index.js'
import intl from '../examples/intl.js'
import naive from '../examples/naive.js'

test('each fixture has its own stable ID and immutable inputs', () => {
  assert.equal(new Set(cases.map(item => item.id)).size, 22)
  assert.equal(cases.length, 22)
  assert.throws(() => cases[0].args.push('x'), TypeError)
})

test('reference adapter passes the entire contract', async () => {
  const report = await check(intl)
  assert.equal(report.passed, 22, JSON.stringify(report.results.filter(r => !r.pass)))
  assert.equal(report.failed, 0)
})

test('baseline reproduces false positives and false negatives', async () => {
  const report = await check(naive)
  assert.equal(report.failed, 20)
  const row = id => report.results.find(r => r.id === id)
  assert.equal(row('different-i').actual, true)
  assert.equal(row('istanbul').actual, false)
  assert.equal(row('lower-city').points.actual[1], 'U+0307')
})

test('composed and decomposed text agree without erasing distinct letters', () => {
  assert.ok(intl.match('S\u0327is\u0327li', 'ŞİŞLİ', 'tr-TR'))
  assert.ok(!intl.match('Şişli', 'sisli', 'tr-TR'))
  assert.ok(!intl.match('I', 'i', 'tr-TR'))
})

test('code points preserve combining marks and astral characters', () => {
  assert.deepEqual(codePoints('i\u0307😀'), ['U+0069', 'U+0307', 'U+1F600'])
})

test('async match receives locale last and works without formatting methods', async () => {
  const report = await check({ async match(...args) {
    assert.equal(args.at(-1), 'tr-TR')
    return intl.match(...args)
  } }, { only: ['match'] })
  assert.equal(report.passed, 10)
})

test('a rejected promise fails that case and leaves the remaining cases runnable', async () => {
  const report = await check({ async date(iso, locale) {
    if (iso.startsWith('2026')) throw new Error('unsupported year')
    return intl.date(iso, locale)
  } }, { only: ['date'] })
  assert.equal(report.failed, 1)
  assert.equal(report.results[0].error, 'unsupported year')
  assert.equal(report.passed, 2)
})

test('wrong result types are rejected before JSON serialization', async () => {
  const report = await check({ number: () => 10n }, { only: ['number'] })
  assert.equal(report.failed, 3)
  assert.match(JSON.stringify(report), /received bigint/)
})

test('no green reports for an invalid selection or missing method', async () => {
  await assert.rejects(check({}, { only: ['date'] }), /Missing adapter method/)
  await assert.rejects(check(intl, { only: [] }), /Choose/)
  await assert.rejects(check(intl, { only: ['dates'] }), /Choose/)
})

function run(...args) {
  return spawnSync(process.execPath, ['src/cli.js', ...args], {
    encoding: 'utf8', cwd: fileURLToPath(new URL('../', import.meta.url))
  })
}

test('CLI produces JSON with exit status 0 on success', () => {
  const cli = run('--adapter', 'examples/intl.js', '--only', 'number,currency', '--json')
  assert.equal(cli.status, 0, cli.stderr)
  assert.equal(JSON.parse(cli.stdout).passed, 5)
})

test('CLI exposes a useful diff with exit status 1', () => {
  const cli = run('--adapter', 'examples/naive.js', '--only', 'lower')
  assert.equal(cli.status, 1)
  assert.match(cli.stdout, /U\+0307/)
  assert.match(cli.stdout, /0\/2 passed/)
})

test('CLI flags, import errors, or missing adapters exit 2', () => {
  for (const args of [[], ['--bad'], ['--adapter'], ['--adapter', 'missing.js'], ['--only', '--json']]) {
    const cli = run(...args)
    assert.equal(cli.status, 2)
    assert.match(cli.stderr, /localeguard-tr/)
  }
})

test('help needs no adapter', () => {
  assert.equal(run('--help').status, 0)
})
