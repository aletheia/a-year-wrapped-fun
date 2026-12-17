import test from 'node:test'
import assert from 'node:assert/strict'
import { editions, readLocation, slideHash } from '../src/components/editions.js'
import { initialAnswers, personalSlides, profiles } from '../src/components/personal.js'

test('2026 opens by default and old links still open the 2025 edition', () => {
  assert.equal(readLocation('').deck.year, 2026)
  assert.equal(readLocation('', '2025.bianchiluca.com').deck.year, 2025)
  assert.equal(readLocation('#2026', '2025.bianchiluca.com').deck.year, 2026)
  assert.equal(readLocation('#meeting').deck.year, 2025)
  assert.equal(readLocation('#2026/meeting').deck.year, 2026)
  for (const deck of editions) {
    deck.slides.forEach((_, index) => {
      assert.deepEqual(readLocation(slideHash(deck, index)), { deck, index })
    })
  }
})

test('personal links preserve the nickname, profile, year and all six chapters', () => {
  for (const ai of Object.keys(profiles)) {
    const answers = { ...initialAnswers, year: 2025, name: 'Giò / ☕ #?&', ai }
    const deck = { year: answers.year, answers, slides: personalSlides(answers) }
    assert.equal(deck.slides.length, 6)
    assert.equal(deck.slides[4].heading, profiles[ai].heading)
    assert.equal(deck.slides[5].heading, 'Al 2026!')
    deck.slides.forEach((_, index) => {
      assert.deepEqual(readLocation(slideHash(deck, index)), { deck, index })
    })
  }
})

test('daily and weekly projections include zeroes and half-hours', () => {
  const answers = { ...initialAnswers, name: 'Vale', sleep: 6.5, calls: 8, coffee: 0, ai: 'manual' }
  const { deck } = readLocation(slideHash({ answers }))
  assert.deepEqual(deck.slides.slice(1, 4).map(s => s.value), [2372.5, 0, 416])
})

test('malformed personal links fall back to Luca’s cover', () => {
  for (const bad of [{ ai: '__proto__' }, { name: ' ' }, { name: 'a'.repeat(25) },
    { year: 'not-a-year' }, { calls: 'Infinity' }, { coffee: -1 }, { sleep: 1.2 }, { sleep: 25 }]) {
    const answers = { ...initialAnswers, name: 'A', ai: 'agents', ...bad }
    assert.deepEqual(readLocation(slideHash({ answers })), readLocation(''))
  }
})
