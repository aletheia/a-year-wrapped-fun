import { useState, useEffect } from 'react'
import { slideHash } from './editions'
import { Icon } from './Graphics'
import { formatNumber } from './personal'

async function createStory(slide, { year, answers }) {
  const img = new Image()
  img.src = '/art/' + slide.art + '.webp'
  await Promise.all([img.decode(), document.fonts.load('120px Anton'), document.fonts.load('700 56px "DM Sans"')])

  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1920
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = slide.color
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#100e0b'
  ctx.font = '700 44px "DM Sans"'
  ctx.fillText(`${answers?.name || 'Luca Bianchi'}   /   Wrapped ${year}`, 540, 205, 930)
  const scale = 630 / Math.max(img.width, img.height)
  const w = img.width * scale
  const h = img.height * scale
  ctx.drawImage(img, 540 - w / 2, 588 - h / 2, w, h)

  const title = slide.value != null ? formatNumber(slide.value) + (slide.suffix || '') : slide.heading || (answers ? 'Il mio Wrapped' : 'Luca’s Wrapped')
  const unit = slide.unit || (slide.id === 'inizio' ? String(year) : slide.title)
  ctx.font = '220px Anton'
  const size = Math.min(220, 220 * 930 / ctx.measureText(title.toUpperCase()).width)
  ctx.font = size + 'px Anton'
  ctx.fillText(title.toUpperCase(), 540, 1170)
  ctx.font = '700 56px "DM Sans"'
  ctx.fillText(unit, 540, 1260, 930)
  ctx.font = '600 52px "DM Sans"'
  const lines = ['']
  const copy = ['toast', 'floppy'].includes(slide.art) ? slide.joke + ' ' + slide.aside : slide.joke
  for (const word of copy.split(' ')) {
    const next = (lines.at(-1) + ' ' + word).trim()
    if (lines.at(-1) && ctx.measureText(next).width > 920) lines.push(word)
    else lines[lines.length - 1] = next
  }
  lines.forEach((line, i) => ctx.fillText(line, 540, 1500 + (i - (lines.length - 1) / 2) * 62, 930))
  ctx.font = '700 36px "DM Sans"'
  const footer = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
    ? `#${answers ? 'IlMio' : 'Luca'}Wrapped${year}`
    : location.host + location.pathname.replace(/\/$/, '')
  ctx.fillText(footer, 540, 1750, 900)
  return canvas.toDataURL('image/png')
}

export default function SharePanel({ slide, deck }) {
  const [story, setStory] = useState('')
  const [status, setStatus] = useState('')
  const [manual, setManual] = useState(false)
  const url = deck.answers ? new URL(slideHash(deck), location.href).href : location.href

  useEffect(() => {
    let active = true
    createStory(slide, deck).then(src => {
      if (active) setStory(src)
    }).catch(() => {
      if (active) setStatus('Immagine non disponibile. Puoi condividere il link.')
    })
    return () => { active = false }
  }, [slide, deck])

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setStatus('Link copiato!')
    } catch {
      setManual(true)
      setStatus('Seleziona e copia il link qui sotto.')
    }
  }

  async function share() {
    try {
      await navigator.share({ title: deck.slides[0].title, text: deck.answers ? deck.slides[0].joke : slide.joke, url })
    } catch (error) {
      if (error.name !== 'AbortError') setStatus('Condivisione non disponibile. Copia il link.')
    }
  }

  return (
    <div className="share-panel">
      {story && <img className="preview" alt={`Storia da scaricare – ${slide.title}`} src={story} />}
      {deck.answers && <p className="privacy">Il link apre il mini Wrapped dalla copertina e include nome e risposte.</p>}
      {navigator.share && <button className="action" onClick={share}><Icon name="share" /> Condividi il link</button>}
      <button className="action" onClick={copy}><Icon name="link" /> Copia link</button>
      {story && <a className="action" download={`wrapped-${deck.year}-${slide.id}.png`} href={story}>
        <Icon name="download" /> Scarica storia
      </a>}
      <p role="status">{status}</p>
      {manual && <input readOnly aria-label="Link" onFocus={e => e.target.select()} value={url} />}
    </div>
  )
}
