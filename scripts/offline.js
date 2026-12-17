import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { templates } from '../src/template.js'

const { app, editions, creator } = templates.it
const art = editions.flatMap(edition => edition.slides.map(slide => slide.art))
if (creator.enabled) {
  art.push(...creator.slides.filter(slide => !slide.profile).map(slide => slide.art))
  art.push(...Object.values(creator.profiles).map(profile => profile.art))
}
const paths = new Set([
  '/index.html', app.icon, '/manifest.json', '/manifest.en.json',
  ...readdirSync('dist').filter(file => /^(icon-|apple-touch-|favicon-).*\.png$/.test(file)).map(file => '/' + file),
  ...readdirSync('dist/assets').map(file => '/assets/' + file),
  ...readdirSync('dist/fonts').filter(file => file.endsWith('.woff2')).map(file => '/fonts/' + file),
  ...art.map(name => '/art/' + name + '.webp'),
])
const worker = readFileSync('src/service-worker.js', 'utf8')
const assets = JSON.stringify([...paths].sort())
const hash = createHash('sha256').update(worker).update(assets)
for (const path of paths) hash.update(readFileSync('dist' + path))
const version = hash.digest('hex').slice(0, 16)
writeFileSync('dist/sw.js', "const version = '" + version + "'\nconst assets = " + assets + '\n' + worker)
console.log('Offline cache', version, '·', paths.size, 'files')
