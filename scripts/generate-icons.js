import sharp from 'sharp'
import { writeFile } from 'node:fs/promises'
import { templates } from '../src/template.js'

const { icon, theme } = templates.it.app
const sizes = [
  ['icon-192.png', 192, 16],
  ['icon-512.png', 512, 42],
  ['icon-maskable.png', 512, 72],
  ['apple-touch-icon.png', 180, 15],
  ['favicon-32.png', 32, 0],
  ['favicon-16.png', 16, 0],
]

for (const [file, size, pad] of sizes) {
  const image = sharp('public' + icon, { density: 450 }).resize(size - 2 * pad, size - 2 * pad)
  if (pad) {
    const background = theme.background
    image.flatten({ background }).extend({ top: pad, bottom: pad, left: pad, right: pad, background })
  }
  await image.png().toFile('public/' + file)
}

for (const { app, language, editions } of Object.values(templates)) {
  const manifest = {
    id: '/', start_url: '/', scope: '/', display: 'standalone',
    lang: language, name: editions[0].slides[0].title, short_name: app.shortName,
    description: app.description, background_color: theme.background, theme_color: theme.background,
    categories: ['entertainment', 'lifestyle'],
    icons: sizes.filter(([file]) => file.startsWith('icon-')).map(([file, size]) => ({
      src: '/' + file, sizes: size + 'x' + size, type: 'image/png',
      purpose: file === 'icon-maskable.png' ? 'maskable' : 'any',
    })),
  }
  const file = language === 'it' ? 'manifest.json' : 'manifest.en.json'
  await writeFile('public/' + file, JSON.stringify(manifest, null, 2) + '\n')
}
