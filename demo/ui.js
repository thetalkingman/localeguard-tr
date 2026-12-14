const byId = id => document.getElementById(id)
const fields = [...document.querySelectorAll('[data-en]')]
fields.forEach(el => { el.dataset.tr = el.textContent })
let english = false
const t = (tr, en) => english ? en : tr

function refreshSearch() {
  const text = byId('source').value
  const query = byId('query').value
  for (const [side, adapter] of [['left', naive], ['right', intl]]) {
    const matched = adapter.match(text, query, 'tr-TR')
    const badge = byId(side)
    badge.textContent = !query ? t('İfade gir', 'Enter a query') : matched
      ? t('✓ Bulundu', '✓ Found') : t('× Bulunamadı', '× No match')
    badge.classList.toggle('no', !matched && !!query)
    const output = byId(side + 'Points')
    output.replaceChildren()
    for (const value of [text, query]) {
      const line = document.createElement('div')
      const folded = adapter.lower(value, 'tr-TR')
      line.append(folded + '  →  ')
      for (const point of codePoints(folded)) {
        const token = document.createElement(point === 'U+0307' ? 'mark' : 'span')
        token.textContent = point
        if (point === 'U+0307') token.title = t('Birleşen üst nokta', 'Combining dot above')
        line.append(token, ' ')
      }
      output.append(line)
    }
  }
}

let current
async function refreshReport() {
  const filter = byId('filter').value
  const only = filter === 'case' ? ['lower', 'upper'] : filter ? [filter] : operations
  const [basic, localized] = await Promise.all([check(naive, { only }), check(intl, { only })])
  current = { naive: basic, intl: localized }
  byId('summary').textContent = t(
    basic.total + ' sabit örnekte geçen test sayısı · Basit JS ' + basic.passed + ' · Intl ' + localized.passed,
    'Checks passed out of ' + basic.total + ' fixed examples · Naive JS ' + basic.passed + ' · Intl ' + localized.passed
  )
  const body = byId('body')
  body.replaceChildren()
  const display = value => typeof value === 'boolean' ? (value ? t('Evet', 'Yes') : t('Hayır', 'No')) : value
  const names = { match: 'Arama', lower: 'Küçük harf', upper: 'Büyük harf', number: 'Sayı', date: 'Tarih', currency: 'Para' }
  basic.results.forEach((item, i) => {
    const tr = body.insertRow()
    tr.insertCell().textContent = t(names[item.operation], item.operation)
    tr.insertCell().textContent = item.args.join(' · ')
    tr.insertCell().textContent = display(item.expected)
    for (const row of [item, localized.results[i]]) {
      const cell = tr.insertCell()
      cell.className = row.pass ? 'ok' : 'fail'
      cell.textContent = (row.pass ? '✓ ' : '× ') + (row.error ?? display(row.actual))
      if (row.points) cell.title = row.points.actual.join(' ')
    }
  })
}

byId('lang').onclick = () => {
  english = !english
  document.documentElement.lang = t('tr', 'en')
  document.title = 'LocaleGuard TR · ' + t('Türkçe testleri', 'Turkish checks')
  fields.forEach(el => { el.textContent = el.dataset[document.documentElement.lang] })
  byId('lang').textContent = t('English', 'Türkçe')
  byId('filter').setAttribute('aria-label', t('Test grubu', 'Test group'))
  refreshSearch()
  refreshReport()
}
document.querySelectorAll('nav button').forEach((button, i) => {
  button.onclick = () => {
    const item = cases.find(c => c.id === ['istanbul', 'igdir', 'different-i', 'decomposed'][i])
    byId('source').value = item.args[0]
    byId('query').value = item.args[1]
    refreshSearch()
  }
})
byId('download').onclick = () => {
  const blob = new Blob([JSON.stringify(current, null, 2)], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'localeguard-tr-examples.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
byId('filter').onchange = refreshReport
byId('source').oninput = byId('query').oninput = refreshSearch
refreshSearch()
refreshReport()
