import { readFile, writeFile } from 'node:fs/promises'

const read = path => readFile(new URL(path, import.meta.url), 'utf8')
const html = await read('template.html')
const core = (await read('../src/cases.js')).replaceAll('export const ', 'const ') + '\n' +
  (await read('../src/index.js')).replace(/^import .*|^export \{.*\}/gm, '').replaceAll('export ', '')
const example = async name => 'const ' + name + ' = (()=>{\n' +
  (await read('../examples/' + name + '.js')).replace('export default', 'return') + '\n})()\n'
const script = [core, await example('intl'), await example('naive'), await read('ui.js')].join('\n')
await writeFile(new URL('index.html', import.meta.url), html.replace('/* bundle */', () => script))
