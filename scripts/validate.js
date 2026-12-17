import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { templates } from '../src/template.js'
import { initialAnswers, personalSlides } from '../src/components/personal.js'

function unique(keys, label) {
  assert.equal(new Set(keys).size, keys.length, 'Duplicate ' + label)
}

function validateDeck(slides, label) {
  assert(slides.length >= 2, label + ' needs a cover and at least one chapter')
  unique(slides.map(s => s.id), label + ' slide id')
  for (const [index, slide] of slides.entries()) {
    const where = label + '/' + slide.id
    assert(/^[a-z0-9_-]+$/i.test(slide.id || ''), 'Invalid slide id ' + where)
    assert(slide.title && slide.joke && slide.color, 'Missing title, joke or color in ' + where)
    assert(existsSync('public/art/' + slide.art + '.webp'), where + ' missing art ' + slide.art)
    if (index) assert(slide.heading || (Number.isFinite(slide.value) && slide.unit), 'Missing headline in ' + where)
    if (slide.link) assert(/^https?:\/\//.test(slide.link.url), 'Invalid link in ' + where)
    for (const [amount] of slide.bars || []) {
      assert(Number.isFinite(amount) && amount >= 0 && amount <= 100, 'Invalid percentage in ' + where)
    }
    assert(!/\{\w+\}/.test(JSON.stringify(slide)), 'Unresolved placeholder in ' + where)
  }
}

for (const { app, creator, editions, language } of Object.values(templates)) {
  assert(Object.hasOwn(templates, app.defaultLanguage), 'Invalid default language')
  assert(typeof app.autoplay.enabled === 'boolean' && Number.isInteger(app.autoplay.delayMs)
    && app.autoplay.delayMs > 0, 'Invalid autoplay settings')
  assert(existsSync('public' + app.socialImage), 'Missing social image ' + app.socialImage)
  unique(editions.map(item => item.year), 'edition year')
  for (const { year, slides } of editions) {
    assert(Number.isInteger(year), 'Invalid edition year')
    validateDeck(slides, year + '/' + language)
  }
  if (!creator.enabled) continue
  const keys = creator.questions.map(q => q.key)
  unique([...keys, 'name', 'year', 'ai'], 'question key')
  for (const { key, step, initial, max, multiplier } of creator.questions) {
    assert(step > 0 && initial >= 0 && initial <= max && initial % step === 0 && multiplier > 0,
      'Invalid question settings for ' + key)
  }
  for (const slide of creator.slides) {
    if (slide.metric) assert(keys.includes(slide.metric), 'Unknown metric ' + slide.metric)
    if (slide.jokes) assert(slide.jokes.at(-1)?.text && slide.jokes.at(-1).below == null,
      'Missing fallback joke in ' + slide.id)
  }
  assert(Object.keys(creator.profiles).length, 'Missing profiles')
  for (const ai of Object.keys(creator.profiles)) {
    const slides = personalSlides({ ...initialAnswers, name: 'Test', ai }, language)
    validateDeck(slides, 'creator/' + language + '/' + ai)
  }
}
