import { useState } from 'react'
import { Icon } from './Graphics'
import { initialAnswers, readAnswers } from './personal'

export default function Creator({ answers, onCreate, template: { ui, editions, creator } }) {
  const { questions, profiles } = creator
  const [details, setDetails] = useState(false)
  const [values, setValues] = useState(answers || initialAnswers)
  const [error, setError] = useState('')
  const update = (key, value) => {
    setValues(current => ({ ...current, [key]: value }))
    setError('')
  }

  function submit(e) {
    e.preventDefault()
    if (!values.name.trim()) return setError('nameError')
    if (!values.ai) return setError('profileError')
    if (!details) {
      setDetails(true)
      return
    }
    const result = readAnswers(new URLSearchParams(values))
    if (result) onCreate(result)
    else setError('inputError')
  }

  return (
    <form className="creator" onSubmit={submit}>
      <p className="step" aria-live="polite">{details ? ui.step2 : ui.step1}</p>
      {!details ? (
        <>
          <div className="identity">
            <label>{ui.name}
              <input placeholder={ui.example} name="name" autoComplete="off" maxLength={creator.maxName}
                value={values.name} onChange={e => update('name', e.target.value)} />
            </label>
            <label>{ui.yearLabel}
              <select name="year" value={values.year} onChange={e => update('year', Number(e.target.value))}>
                {editions.map(({ year }) => <option key={year}>{year}</option>)}
              </select>
            </label>
          </div>
          <fieldset>
            <legend>{ui.profile}</legend>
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
          <p>{ui.hint}</p>
          {questions.map(({ key, label, max, step }) => (
            <div className="quantity" key={key}>
              <label htmlFor={key}>{label}</label>
              <div>
                <button type="button" aria-label={`${ui.less} – ${label}`} disabled={Number(values[key]) <= 0}
                  onClick={() => update(key, Math.max(0, Number(values[key]) - step))}>−</button>
                <input type="number" id={key} name={key} value={values[key]} required min="0" max={max} step={step}
                  inputMode={step < 1 ? 'decimal' : 'numeric'} onChange={e => update(key, e.target.value)} />
                <button type="button" aria-label={`${ui.more} – ${label}`} disabled={Number(values[key]) >= max}
                  onClick={() => update(key, Math.min(max, Number(values[key]) + step))}>+</button>
              </div>
            </div>
          ))}
          <p className="privacy">{ui.privacy}</p>
        </>
      )}
      {error && <p role="alert">{ui[error]}</p>}
      <div className="form-actions">
        {details && <button className="circle prev" type="button" aria-label={ui.back} onClick={() => setDetails(false)}><Icon name="arrow" /></button>}
        <button className="action" type="submit">{details ? ui.generate : ui.continue} <Icon name="arrow" /></button>
      </div>
    </form>
  )
}
