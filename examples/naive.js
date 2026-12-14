// Deliberately ignores the requested locale to illustrate common regressions.
export default {
  lower: text => text.toLowerCase(),
  upper: text => text.toUpperCase(),
  match: (text, query) => text.toLowerCase().includes(query.toLowerCase()),
  number: value => value.toFixed(2),
  currency: (value, currency) => new Intl.NumberFormat('en-US', {
    style: 'currency', currency
  }).format(value),
  date: iso => new Date(iso).toISOString().slice(0, 10)
}
