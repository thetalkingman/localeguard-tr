# LocaleGuard TR

[Türkçe](README.tr.md) · [Offline demo](demo/index.html) · [Test cases](src/cases.js) · [Contributing](CONTRIBUTING.md)

Does searching for `istanbul` find **İstanbul**? Does searching for `kir` accidentally match **KIR**?

LocaleGuard TR runs 22 regression checks against your JavaScript functions. It catches missed matches, false positives and formatting changes. No runtime dependencies, API key or network connection required.

```js
'İstanbul'.toLowerCase().includes('istanbul')             // false
'İstanbul'.toLocaleLowerCase('tr-TR').includes('istanbul') // true
'KIR'.toLowerCase() === 'kir'                            // true
'KIR'.toLocaleLowerCase('tr-TR') === 'kir'                // false
```

The first lowercase string contains an extra combining dot (U+0307). The last comparison distinguishes dotted and dotless vowels. Removing every accent would introduce other false matches.

## Try it

Download the source and open **demo/index.html** directly in a browser. Try the KIR preset or enter your own text. The table and the JSON download compare two bundled examples on the fixed cases. Your typed text stays in the live search panel.

For the command line, use Node.js 22 or later with full ICU. From the project directory run

```sh
npm run check      # reference example, 22/22
npm run compare    # intentionally naive example, 2/22, exits 1
npm test           # tests for the runner and CLI
```

## Check your own search

Create a local file called `search-adapter.mjs`. Import the function your app actually calls. This example assumes your app exports a function named `contains` from `search.mjs`.

```js
import { contains } from './search.mjs'

export default {
  match: (text, query, locale) => contains(text, query, locale)
}
```

Pass the file to the CLI. Use only trusted local adapters, since Node executes their code with your permissions.

```sh
node src/cli.js --adapter ./search-adapter.mjs --only match
node src/cli.js --adapter ./search-adapter.mjs --only match --json > report.json
```

A failed check looks like this.

```text
FAIL different-i  match(["KIR","kir"])
  Expected false, got true
```

Use `--only lower,upper` for multiple operations or omit the flag for all six. Exit codes are **0** for success, **1** for failed checks, **2** for configuration or import errors. Keep adapter logs on stderr when using JSON output.

## What the tests assume

| Method | Cases | Expected behavior |
| --- | ---: | --- |
| `match(text, query, locale)` | 10 | Boolean substring search, case-insensitive in Turkish, accent-sensitive, canonically equivalent inputs match |
| `lower(text, locale)` and `upper(text, locale)` | 4 | Turkish case mapping with composed output |
| `number(value, locale)` | 3 | Grouped decimal with exactly two fractional digits |
| `currency(value, currency, locale)` | 2 | Turkish lira with the ₺ symbol and two fractional digits |
| `date(iso, locale)` | 3 | UTC calendar date in DD.MM.YYYY format, including leap day and year boundary |

All operations receive `tr-TR` as the final argument. Methods may return a promise. Return strings for every operation except `match`. See [the full adapter](examples/intl.js). A missing method is a configuration error. A thrown exception or incorrect return type fails that case.

These checks encode one display and search policy. Products using transliteration, fuzzy matching, local calendar dates or different precision may intentionally disagree. Choose the operations that fit your app. The runner only exercises functions you connect to it.

## Use in a test suite

```js
import assert from 'node:assert/strict'
import { check } from './src/index.js'
import adapter from './search-adapter.mjs'

const report = await check(adapter, { only: ['match'] })
const failures = report.results.filter(row => !row.pass)
assert.equal(report.failed, 0, JSON.stringify(failures, null, 2))
```

The library also exports `cases`, `operations` and `codePoints(text)`. String mismatches include Unicode code points in the report. Use the fixtures in other languages by exporting them as JSON.

```sh
node --input-type=module -e "import { cases } from './src/index.js'; console.log(JSON.stringify(cases, null, 2))" > cases.json
```

## Development

Built with assistance from OpenAI Codex. The reference and naive results are local examples. Independent implementations and real-world cases are welcome. See [contribution guidelines](CONTRIBUTING.md) and the [MIT license](LICENSE).
