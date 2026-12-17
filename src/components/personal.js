import { templates, formatNumber, render } from '../template.js'

const { creator, editions } = templates.it
export const { profiles, questions } = creator
export const initialAnswers = {
  name: '', year: editions[0].year, ai: '',
  ...Object.fromEntries(questions.map(({ key, initial }) => [key, initial])),
}

export function readAnswers(params) {
  const name = params.get('name')?.trim()
  const year = Number(params.get('year'))
  const ai = params.get('ai')
  if (!creator.enabled || !name || name.length > creator.maxName ||
    !editions.some(item => item.year === year) || !Object.hasOwn(profiles, ai)) return null
  const answers = { name, year, ai }
  for (const { key, max, step } of questions) {
    const raw = params.get(key)
    const value = Number(raw)
    if (!raw?.trim() || !Number.isFinite(value) || value < 0 || value > max || value % step !== 0) return null
    answers[key] = value
  }
  return answers
}

export function personalSlides(answers, language = 'it') {
  const { creator, ui } = templates[language]
  const { name, year, ai } = answers
  const fields = { name, year, nextYear: year + 1 }
  for (const { key, multiplier } of questions) {
    fields[key] = formatNumber(answers[key] * multiplier, language)
  }
  return creator.slides.map(({ profile, metric, jokes, whenZero, ...slide }) => {
    if (profile) Object.assign(slide, creator.profiles[ai])
    if (whenZero && !answers[whenZero.key]) slide.aside = whenZero.aside
    if (!metric) return render(slide, language, fields)

    const { multiplier } = questions.find(q => q.key === metric)
    const amount = answers[metric]
    slide.value = amount * multiplier
    if (jokes) slide.joke = jokes.find(({ below }) => below == null || amount < below).text
    return render(slide, language, {
      ...fields, multiplier, amount: formatNumber(amount, language),
      hours: amount === 1 ? ui.hour : ui.hours, cups: amount === 1 ? ui.cup : ui.cups,
    })
  })
}
