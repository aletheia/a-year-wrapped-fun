import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../src/recap.json' with { type: 'json' }
import { buildTemplate, formatNumber, languageFor, templates } from '../src/template.js'
import { readLocation, slideHash } from '../src/components/editions.js'
import { initialAnswers, personalSlides } from '../src/components/personal.js'

test('browser language preferences, saved override and fallback', () => {
  assert.equal(languageFor(['it-CH', 'en']), 'it')
  assert.equal(languageFor(['de', 'EN-GB', 'it']), 'en')
  assert.equal(languageFor(['en-US'], 'it'), 'it')
  assert.equal(languageFor(['fr'], 'invalid'), data.app.defaultLanguage)
  assert.equal(formatNumber(2372.5, 'it'), '2.372,5')
  assert.equal(formatNumber(2372.5, 'en'), '2,372.5')
})

test('links keep the same chapter, art and figures in either language', () => {
  for (const deck of templates.it.editions) {
    deck.slides.forEach((slide, i) => {
      const { deck: translated, index } = readLocation(slideHash(deck, i), '', 'en')
      const other = translated.slides[index]
      assert.equal(index, i)
      for (const key of ['id', 'art', 'value', 'color']) assert.equal(other[key], slide[key])
      assert.equal(translated.year, deck.year)
      assert.doesNotMatch(JSON.stringify(other), /\{\w+\}/)
    })
  }
})

test('a different owner, year, brand and deck length come from the template alone', () => {
  const alternate = structuredClone(data)
  Object.assign(alternate.app, { firstName: 'Francesca', lastName: 'Verdi', brand: 'Recap' })
  alternate.editions = [{ year: 2031, slides: [
    { id: 'start', title: '{cover} {year} {brand}' },
    { id: 'end', title: '{fullName}', heading: '{nextYear}' },
  ] }]
  const { app, ui, editions } = buildTemplate(alternate, 'en')
  assert.equal(app.shortName, '2031 Recap')
  assert.equal(editions[0].slides[0].title, 'Francesca’s 2031 Recap')
  assert.equal(editions[0].slides[1].heading, '2032')
  assert.match(ui.home, /Francesca Verdi/)
  assert.match(ui.backYear, /2031/)
  assert.throws(() => buildTemplate({ ...alternate, ui: { close: { it: 'Chiudi' } } }, 'en'), /translation/)
})

test('a personal URL can be opened in English without translating the nickname', () => {
  const answers = { ...initialAnswers, name: 'Giò {year} #&', ai: 'agents', sleep: 6.5, coffee: 1, calls: 0 }
  const { deck } = readLocation(slideHash({ answers }), '', 'en')
  assert.deepEqual(deck.answers, answers)
  assert.deepEqual(deck.slides, personalSlides(answers, 'en'))
  assert.match(deck.slides[0].title, /Giò \{year\} #&/)
  assert.match(deck.slides[1].aside, /6.5 hours/)
  assert.match(deck.slides[2].aside, /1 coffee a day/)
  assert.match(deck.slides.at(-1).joke, /2,372.5/)
  assert.match(deck.slides.at(-1).aside, /calendar/)
})
