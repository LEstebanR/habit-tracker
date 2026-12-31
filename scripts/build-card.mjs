// Arma la tarjeta que los asistentes muestran en la conversación: un solo HTML,
// sin peticiones externas, con los componentes y estilos de la app.
import { readFile, writeFile } from 'node:fs/promises'

import tailwind from '@tailwindcss/postcss'
import postcss from 'postcss'

const base64 = async (path) => (await readFile(path)).toString('base64')

const bundle = await Bun.build({
  entrypoints: ['mcp-app/index.tsx'],
  target: 'browser',
  minify: true,
  define: { 'process.env.NODE_ENV': '"production"' },
})
if (!bundle.success) throw new AggregateError(bundle.logs, 'No compiló')
const script = await bundle.outputs[0].text()

const { css } = await postcss([tailwind({ optimize: true })]).process(
  await readFile('app/globals.css', 'utf8'),
  { from: 'app/globals.css' }
)

// Desde memoria, porque el CSP de los asistentes no deja cargar fuentes por URL.
const fonts = `for (const [name, data] of ${JSON.stringify([
  ['Familjen', await base64('assets/familjen-latin.woff2')],
  ['Sofia', await base64('assets/sofia-latin.woff2')],
])}) {
  const face = new FontFace(name, Uint8Array.from(atob(data), (c) => c.charCodeAt(0)), { weight: '400 700' })
  document.fonts.add(face)
  face.load()
}`

const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hoy también</title>
<style>${css}</style>
<style>:root{--font-familjen:Familjen,sans-serif;--font-sofia:Sofia,sans-serif}</style>
</head>
<body>
<div id="root"></div>
<script>${fonts}</script>
<script type="module">${script.replaceAll('</script', '<\\/script')}</script>
</body>
</html>`

await writeFile(
  'lib/card.gen.ts',
  `// Generado por scripts/build-card.mjs\nexport const CARD_HTML = ${JSON.stringify(html)}\nexport const ICON = 'data:image/png;base64,${await base64('assets/icon-96.png')}'\n`
)
console.log(`Tarjeta: ${Math.round(html.length / 1024)} KB`)
