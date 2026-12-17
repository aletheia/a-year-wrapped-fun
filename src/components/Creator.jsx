import { useState } from 'react'
import { Icon } from './Graphics'
import { initialAnswers, profiles, questions, readAnswers } from './personal'
import { editions } from './editions'

export default function Creator({ answers, onCreate }) {
  const [details, setDetails] = useState(false)
  const [values, setValues] = useState(answers || initialAnswers)
  const [error, setError] = useState('')
  const update = (key, value) => {
    setValues(current => ({ ...current, [key]: value }))
    setError('')
  }

  function submit(e) {
    e.preventDefault()
    if (!values.name.trim()) return setError('Scrivi un nome o un soprannome.')
    if (!values.ai) return setError('Scegli come usi l’AI.')
    if (!details) {
      setDetails(true)
      return
    }
    const result = readAnswers(new URLSearchParams(values))
    if (result) onCreate(result)
    else setError('Controlla i valori inseriti.')
  }

  return (
    <form className="creator" onSubmit={submit}>
      <p className="step" aria-live="polite">{details ? '2 / 2   ·   Una settimana tipo' : '1 / 2   ·   Partiamo da te'}</p>
      {!details ? (
        <>
          <div className="identity">
            <label>Nome o nickname
              <input placeholder="Es. Vale" name="name" autoComplete="off" maxLength="24"
                value={values.name} onChange={e => update('name', e.target.value)} />
            </label>
            <label>Anno
              <select name="year" value={values.year} onChange={e => update('year', Number(e.target.value))}>
                {editions.map(({ year }) => <option key={year}>{year}</option>)}
              </select>
            </label>
          </div>
          <fieldset>
            <legend>Tu e l’AI, come va?</legend>
            {Object.entries(profiles).map(([key, { label, art }]) => (
              <label className="profile" key={key}>
                <img alt="" src={`/art/${art}.webp`} width="38" height="38" />
                {label}
                <input type="radio" name="ai" value={key} checked={values.ai === key}
                  onChange={() => update('ai', key)} />
              </label>
            ))}
          </fieldset>
        </>
      ) : (
        <>
          <p>Vanno bene anche stime. Nessuno controllerà lo scontrino del bar.</p>
          {questions.map(({ key, label, max, step }) => (
            <div className="quantity" key={key}>
              <label htmlFor={key}>{label}</label>
              <div>
                <button type="button" aria-label={`Riduci – ${label}`} disabled={Number(values[key]) <= 0}
                  onClick={() => update(key, Math.max(0, Number(values[key]) - step))}>−</button>
                <input type="number" id={key} name={key} value={values[key]} required min="0" max={max} step={step}
                  inputMode={step < 1 ? 'decimal' : 'numeric'} onChange={e => update(key, e.target.value)} />
                <button type="button" aria-label={`Aumenta – ${label}`} disabled={Number(values[key]) >= max}
                  onClick={() => update(key, Math.min(max, Number(values[key]) + step))}>+</button>
              </div>
            </div>
          ))}
          <p className="privacy">Le 6 slide vengono create sul dispositivo. Il link contiene il nome e le risposte. Chi lo riceve può leggerli.</p>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="form-actions">
        {details && <button className="circle prev" type="button" aria-label="Indietro" onClick={() => setDetails(false)}><Icon name="arrow" /></button>}
        <button className="action" type="submit">{details ? 'Genera il Wrapped' : 'Continua'} <Icon name="arrow" /></button>
      </div>
    </form>
  )
}
