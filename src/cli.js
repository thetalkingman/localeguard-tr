#!/usr/bin/env node
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { check, operations } from './index.js'

const help = [
  'localeguard-tr --adapter ./app.js [--only match,lower] [--json]',
  'Operations: ' + operations.join(', '),
  'Use a trusted local module. It runs with your Node process permissions.',
  'Exit codes: 0 passed, 1 failed checks, 2 configuration or import error.'
].join('\n')

function parse(argv) {
  const options = {}
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i]
    if (flag === '--json') options.json = true
    else if (flag === '--only' || flag === '--adapter') {
      const value = argv[++i]
      if (!value || value.startsWith('--')) throw new Error('Missing value for ' + flag)
      if (flag === '--only') options.only = value.split(',').map(s => s.trim())
      else options.path = value
    } else throw new Error('Unknown argument: ' + flag)
  }
  if (!options.path) throw new Error('Specify --adapter ./your-module.js')
  return options
}

function format(report) {
  const lines = []
  for (const row of report.results.filter(row => !row.pass)) {
    lines.push('FAIL ' + row.id + '  ' + row.operation + '(' + JSON.stringify(row.args) + ')')
    if ('error' in row) lines.push('  Error: ' + JSON.stringify(row.error))
    else lines.push('  Expected ' + JSON.stringify(row.expected) + ', got ' + JSON.stringify(row.actual))
    if (row.points) lines.push('  Expected ' + row.points.expected.join(' '), '  Received ' + row.points.actual.join(' '))
  }
  lines.push(report.passed + '/' + report.total + ' passed, ' + report.failed + ' failed')
  return lines.join('\n')
}

const args = process.argv.slice(2)
if (args.includes('--help') || args.includes('-h')) console.log(help)
else {
  try {
    const options = parse(args)
    const module = await import(pathToFileURL(resolve(options.path)).href)
    const report = await check(module.default ?? module, options)
    console.log(options.json ? JSON.stringify(report, null, 2) : format(report))
    process.exitCode = report.failed ? 1 : 0
  } catch (error) {
    console.error('localeguard-tr: ' + error.message)
    process.exitCode = 2
  }
}
