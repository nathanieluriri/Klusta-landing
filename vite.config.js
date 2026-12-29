import { readFileSync, readdirSync } from 'node:fs'
import { defineConfig } from 'vite'

const pages = readdirSync('.').filter((f) => f.endsWith('.html'))
const part = (name) => readFileSync(`partials/${name}.html`, 'utf8')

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
  plugins: [partials],
  build: { rollupOptions: { input: Object.fromEntries(pages.map((p) => [p.replace('.html', ''), p])) }, chunkSizeWarningLimit: 700, modulePreload: { polyfill: false } },
})
