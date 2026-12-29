import { readFileSync, readdirSync } from 'node:fs'
import { defineConfig } from 'vite'

/* The site's address, such as https://example.com. Share pictures need it to show in chats and posts. */
const SITE = ''

const pages = readdirSync('.').filter((f) => f.endsWith('.html'))
const art = (name) => readFileSync(`brand/${name}.svg`, 'utf8').trim()
const part = (name) => readFileSync(`partials/${name}.html`, 'utf8')
  .replaceAll('<!-- site -->', SITE || '.').replace('<!-- klusta -->', () => art('klusta')).replace('<!-- klusta-small -->', () => art('klusta-small'))

const partials = {
  name: 'partials',
  transformIndexHtml: {
    order: 'pre',
    handler: (html, { path }) => {
      const file = path.split('/').pop() || 'index.html'
      return html
        .replace(/<!-- (head|header|footer|plugs|dock) -->/g, (_, name) => part(name))
        .replaceAll(`href="./${file}" data-nav`, `href="./${file}" aria-current="page" data-nav`)
    },
  },
}

export default defineConfig({
  base: './',
  plugins: [partials],
  build: { rollupOptions: { input: Object.fromEntries(pages.map((p) => [p.replace('.html', ''), p])) }, chunkSizeWarningLimit: 700, modulePreload: { polyfill: false } },
})
