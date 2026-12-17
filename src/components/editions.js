import { templates } from '../template.js'
import { personalSlides, readAnswers } from './personal.js'

export const { editions } = templates.it

export function slideHash(deck, index = 0) {
  const page = index ? '/' + deck.slides[index].id : ''
  if (deck.answers) return '#mio' + page + '?' + new URLSearchParams(deck.answers)
  return '#' + deck.year + page
}

export function readLocation(hash, hostname, language = 'it') {
  const { editions } = templates[language]
  // A year-specific hostname selects the cover only. Explicit links always win.
  if (!hash && hostname) {
    const match = editions.find(item => item.host === hostname)
    if (match) hash = '#' + match.year
  }
  const [route, query] = hash.slice(1).split('?')
  const [key, chapter] = route.split('/')
  const answers = key === 'mio' && readAnswers(new URLSearchParams(query))
  let deck = editions.find(item => String(item.year) === key)
  let id = chapter
  if (answers) {
    deck = { year: answers.year, answers, slides: personalSlides(answers, language) }
  } else if (!deck) {
    // Legacy links used just the chapter id.
    deck = editions.find(item => item.legacyLinks && item.slides.some(s => s.id === key)) || editions[0]
    id = key
  }
  const index = Math.max(0, deck.slides.findIndex(s => s.id === id))
  return { deck, index }
}
