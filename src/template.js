import config from './recap.json' with { type: 'json' }

export function languageFor(preferences, saved) {
  if (saved === 'en' || saved === 'it') return saved
  for (const tag of preferences) {
    const code = tag.toLowerCase().split('-')[0]
    if (code === 'it' || code === 'en') return code
  }
  return config.app.defaultLanguage
}

export function formatNumber(value, language = 'it') {
  return value.toLocaleString(language === 'it' ? 'it-IT' : 'en-US', { useGrouping: 'always' })
}

export function fill(text, fields) {
  return text.replace(/\{(\w+)\}/g, (token, key) => Object.hasOwn(fields, key) ? fields[key] : token)
}

// A plain string is shared. Only {it, en} objects select a translation.
export function render(value, language, fields) {
  if (typeof value === 'string') return fill(value, fields)
  if (Array.isArray(value)) return value.map(item => render(item, language, fields))
  if (!value || typeof value !== 'object') return value
  if (Object.hasOwn(value, 'it') || Object.hasOwn(value, 'en')) {
    if (typeof value[language] !== 'string') throw Error('Missing translation: ' + JSON.stringify(value))
    return fill(value[language], fields)
  }
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, render(v, language, fields)]))
}

export function buildTemplate(data, language) {
  const { firstName, lastName, brand } = data.app
  const latestYear = data.editions[0].year
  const fullName = [firstName, lastName].filter(Boolean).join(' ')
  const fields = { firstName, fullName, brand, latestYear, year: latestYear, nextYear: latestYear + 1 }
  const app = { ...render(data.app, language, fields), fullName }
  const editions = data.editions.map(edition => render(edition, language, {
    ...fields, cover: app.cover, year: edition.year, nextYear: edition.year + 1,
  }))
  const creator = render(data.creator, language, { brand })
  const ui = render(data.ui, language, { firstName, fullName, brand, latestYear, count: creator.slides.length })
  return { app, editions, creator, ui, language }
}

export const templates = {
  it: buildTemplate(config, 'it'),
  en: buildTemplate(config, 'en'),
}
