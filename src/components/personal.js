export const formatNumber = value => value.toLocaleString('it-IT', { useGrouping: 'always' })

export const questions = [
  { key: 'sleep', label: 'Ore di sonno a notte', max: 24, step: 0.5 },
  { key: 'coffee', label: 'Caffè al giorno', max: 99, step: 1 },
  { key: 'calls', label: 'Ore in call a settimana', max: 168, step: 1 },
]

export const profiles = {
  manual: {
    label: 'Faccio tutto a mano', art: 'keyboard', heading: '100% umano',
    joke: 'Ogni errore è fatto a mano. Anche quelli di battitura. Una piccola produzione artigianale.',
  },
  chat: {
    label: 'Chiedo un secondo parere', art: 'debate', heading: 'Doppia spunta',
    joke: 'Prima chiedo consiglio all’AI. Poi apro una nuova chat per sapere se mi posso fidare della prima.',
  },
  vibe: {
    label: 'Vado di vibe coding', art: 'click', heading: 'Vibe coder',
    joke: 'Il mio linguaggio di programmazione preferito? «Prima funzionava, torna indietro».',
  },
  agents: {
    label: 'Coordino una squadra di agenti', art: 'agent', heading: 'Capo dei bot',
    joke: 'Ho un agente che lavora, uno che lo controlla e uno che mi avvisa quando devo fare tutto io.',
  },
}

export const initialAnswers = { name: '', year: 2026, sleep: 7, coffee: 2, calls: 5, ai: '' }

export function readAnswers(params) {
  const name = params.get('name')?.trim()
  const year = Number(params.get('year'))
  const ai = params.get('ai')
  if (!name || name.length > 24 || ![2025, 2026].includes(year) || !Object.hasOwn(profiles, ai)) return null
  const answers = { name, year, ai }
  for (const { key, max, step } of questions) {
    const raw = params.get(key)
    const value = Number(raw)
    if (!raw?.trim() || !Number.isFinite(value) || value < 0 || value > max || value % step !== 0) return null
    answers[key] = value
  }
  return answers
}

export function personalSlides({ name, year, sleep, coffee, calls, ai }) {
  const profile = profiles[ai]
  return [
    {
      id: 'inizio', title: `Il ${year} di ${name}`, art: 'skate', color: '#ffde38',
      joke: `Il ${year} di ${name}.`,
    },
    {
      id: 'sonno', title: 'Modalità riposo', art: 'moon', color: '#9dcaff',
      value: sleep * 365, unit: 'ore di sonno',
      joke: sleep === 0 ? 'Alla voce «sonno» ho messo zero. Anche il questionario mi ha chiesto se sono un robot.'
        : sleep < 7 ? 'Io e la sveglia siamo in una relazione a distanza. Ogni sera la metto un po’ più lontano.'
        : sleep < 9 ? 'Ho passato mesi a occhi chiusi. Per il resto dell’anno ho improvvisato.'
        : 'Il mio progetto più lungo dell’anno? Un sogno. Ho anche fatto il seguito.',
      aside: `Stima su ${formatNumber(sleep)} ${sleep === 1 ? 'ora' : 'ore'} a notte per 365 notti.`,
    },
    {
      id: 'caffe', title: 'Carburante', art: 'coffee', color: '#a7e7c7',
      value: coffee * 365, unit: 'caffè bevuti',
      joke: coffee === 0 ? 'Vado avanti a forza di volontà. Il barista pensa che mi sia trasferito all’estero.'
        : coffee === 1 ? 'Uno solo al giorno. Prima di quel caffè non rispondo delle mie azioni.'
        : 'Il barista sa come mi chiamo, cosa prendo e come sto. Il mio medico ne sa due su tre.',
      aside: `Stima su ${coffee} caffè al giorno per 365 giorni.`,
    },
    {
      id: 'meeting', title: 'Vita in call', art: 'meeting', color: '#91dfec',
      value: calls * 52, unit: 'ore in riunione',
      joke: calls === 0 ? 'Il mio calendario è così libero che qualcuno ha provato a prenotarlo per un matrimonio.'
        : calls < 5 ? 'Il segreto? Quando chiedono «ci sentiamo cinque minuti?» rispondo con un vocale di sei.'
        : 'A forza di dire «mi sentite?» ho iniziato a farlo anche quando entro in cucina.',
      aside: `Stima su ${calls} ${calls === 1 ? 'ora' : 'ore'} a settimana per 52 settimane.`,
    },
    {
      id: 'ai', title: 'Io e l’AI', art: profile.art, color: '#ffabc7',
      heading: profile.heading, joke: profile.joke,
    },
    {
      id: 'finale', title: `Il ${year} di ${name}`, art: 'toast', color: '#ffde38',
      heading: `Al ${year + 1}!`,
      joke: `${formatNumber(sleep * 365)} ore di sonno, ${formatNumber(coffee * 365)} caffè e ${formatNumber(calls * 52)} ore in call. Per il prossimo anno ho un piano.`,
      aside: calls ? 'Spostare le call al bar e recuperare un po’ di sonno.' : 'Continuare a non dare a nessuno il link al mio calendario.',
    },
  ]
}
