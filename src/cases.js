// Values are explicit contracts. Never derive expected results from the adapter.
const rows = [
  ['istanbul', 'match', ['İstanbul', 'istanbul'], true],
  ['igdir', 'match', ['IĞDIR', 'ığdır'], true],
  ['izmir-prefix', 'match', ['İzmir', 'iz'], true],
  ['isparta-prefix', 'match', ['Isparta', 'ıs'], true],
  ['different-i', 'match', ['KIR', 'kir'], false],
  ['dotless', 'match', ['I', 'ı'], true],
  ['dotted', 'match', ['İ', 'i'], true],
  ['different-s', 'match', ['Şişli', 'sisli'], false],
  ['decomposed', 'match', ['S\u0327is\u0327li', 'şişli'], true],
  ['combining-dot', 'match', ['I\u0307zmir', 'izmir'], true],
  ['upper-city', 'upper', ['izmir'], 'İZMİR'],
  ['lower-city', 'lower', ['İSTANBUL'], 'istanbul'],
  ['lower-light', 'lower', ['IŞIK'], 'ışık'],
  ['upper-mixed', 'upper', ['ışık ve ipek'], 'IŞIK VE İPEK'],
  ['fraction', 'number', [12345.67], '12.345,67'],
  ['negative', 'number', [-1200.5], '-1.200,50'],
  ['zero', 'number', [0], '0,00'],
  ['lira', 'currency', [12345.67, 'TRY'], '₺12.345,67'],
  ['small-lira', 'currency', [0.05, 'TRY'], '₺0,05'],
  ['holiday', 'date', ['2026-04-23T00:00:00Z'], '23.04.2026'],
  ['utc-boundary', 'date', ['2025-12-31T22:15:00Z'], '31.12.2025'],
  ['leap-day', 'date', ['2024-02-29T12:00:00Z'], '29.02.2024']
]

export const cases = Object.freeze(rows.map(([id, operation, args, expected]) =>
  Object.freeze({ id, locale: 'tr-TR', operation, args: Object.freeze(args), expected })
))
export const operations = Object.freeze([...new Set(cases.map(c => c.operation))])
