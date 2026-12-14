function lower(text, locale) {
  return text.normalize('NFC').toLocaleLowerCase(locale).normalize('NFC')
}

export default {
  lower,
  upper: (text, locale) => text.normalize('NFC').toLocaleUpperCase(locale).normalize('NFC'),
  match: (text, query, locale) => lower(text, locale).includes(lower(query, locale)),
  number: (value, locale) => new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2, maximumFractionDigits: 2
  }).format(value),
  currency: (value, currency, locale) => new Intl.NumberFormat(locale, {
    style: 'currency', currency
  }).format(value),
  date: (iso, locale) => new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric'
  }).format(new Date(iso))
}
