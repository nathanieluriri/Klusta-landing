import { readFileSync, readdirSync } from 'node:fs'
import { defineConfig } from 'vite'

const pages = readdirSync('.').filter((f) => f.endsWith('.html'))
/* signal, weave, knot or first: the folder in brand/ that the whole site uses */
const BRAND = process.env.BRAND || 'signal'
const art = (name) => readFileSync(`brand/${BRAND}/${name}.svg`, 'utf8')
const part = (name) => readFileSync(`partials/${name}.html`, 'utf8')
  .replace('<!-- brand -->', BRAND).replace('<!-- logo-small -->', () => art('inline-small')).replace('<!-- logo -->', () => art('inline'))

const partials = {
  name: 'partials',
  transformIndexHtml: {
    order: 'pre',
    handler: (html, { path }) => {
      const file = path.split('/').pop() || 'index.html'
      return html
        .replace(/<!-- (head|header|footer) -->/g, (_, name) => part(name))
        .replaceAll(`href="./${file}" data-nav`, `href="./${file}" aria-current="page" data-nav`)
    },
  },
}

export default defineConfig({
  base: './',
  define: { BRAND: JSON.stringify(BRAND), MARK: JSON.stringify(art('mark-on-light')) },
  plugins: [partials],
  build: { rollupOptions: { input: Object.fromEntries(pages.map((p) => [p.replace('.html', ''), p])) }, chunkSizeWarningLimit: 700, modulePreload: { polyfill: false } },
})
