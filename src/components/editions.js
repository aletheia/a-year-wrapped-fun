import { slides2025 } from './slides2025.js'
import { slides2026 } from './slides2026.js'
import { personalSlides, readAnswers } from './personal.js'

export const editions = [
  { year: 2026, slides: slides2026 },
  { year: 2025, slides: slides2025 },
]

export function slideHash(deck, index = 0) {
  const page = index ? '/' + deck.slides[index].id : ''
  if (deck.answers) return '#mio' + page + '?' + new URLSearchParams(deck.answers)
  return '#' + deck.year + page
}

export function readLocation(hash, hostname) {
  // A year-specific hostname selects the cover only. Explicit links always win.
  if (!hash && hostname === '2025.bianchiluca.com') hash = '#2025'
  const [route, query] = hash.slice(1).split('?')
  const [key, chapter] = route.split('/')
  const answers = key === 'mio' && readAnswers(new URLSearchParams(query))
  let deck = editions.find(item => String(item.year) === key)
  let id = chapter
  if (answers) {
    deck = { year: answers.year, answers, slides: personalSlides(answers) }
  } else if (!deck) {
    // Older links from the 2025 edition used just the chapter id.
    deck = editions.find(item => item.year === 2025 && item.slides.some(s => s.id === key)) || editions[0]
    id = key
  }
  const index = Math.max(0, deck.slides.findIndex(s => s.id === id))
  return { deck, index }
}
