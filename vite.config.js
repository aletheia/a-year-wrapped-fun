import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { templates } from './src/template.js'

const { app, editions } = templates.it
const cover = editions[0].slides[0]
const metadata = {
  title: cover.title, description: app.description, shortName: app.shortName,
  icon: app.icon, coverArt: '/art/' + cover.art + '.webp',
  socialImage: app.socialImage, socialAlt: app.socialAlt, background: app.theme.background,
}

export default defineConfig({
  plugins: [react(), {
    name: 'recap-metadata',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace(/\{\{(\w+)\}\}/g, (_, key) =>
          metadata[key].replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;'))
      },
    },
  }],
})
