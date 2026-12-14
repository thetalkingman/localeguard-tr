import { cases, operations } from './cases.js'
export { cases, operations }

export function codePoints(value) {
  return Array.from(value, ch => 'U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'))
}

export async function check(adapter, { only = operations } = {}) {
  if (!Array.isArray(only) || !only.length || only.some(name => !operations.includes(name))) {
    throw new TypeError('Choose one or more operations from ' + operations.join(', '))
  }
  for (const name of only) {
    if (typeof adapter?.[name] !== 'function') throw new TypeError('Missing adapter method: ' + name)
  }
  const results = []
  for (const item of cases) {
    if (!only.includes(item.operation)) continue
    const { operation, args, locale, expected } = item
    try {
      const actual = await adapter[operation](...args, locale)
      if (typeof actual !== typeof expected) {
        throw new TypeError('Expected a ' + typeof expected + ', received ' + typeof actual)
      }
      const result = { ...item, actual, pass: actual === expected }
      if (!result.pass && typeof actual === 'string') {
        result.points = { expected: codePoints(expected), actual: codePoints(actual) }
      }
      results.push(result)
    } catch (error) {
      results.push({ ...item, pass: false, error: String(error?.message ?? error) })
    }
  }
  const failed = results.filter(row => !row.pass).length
  return { total: results.length, passed: results.length - failed, failed, results }
}
