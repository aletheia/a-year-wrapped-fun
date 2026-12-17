import { useState, useEffect, useRef } from 'react'
import { readLocation, slideHash } from './editions'
import { templates, fill, formatNumber, languageFor } from '../template'
import InstallApp from './InstallApp'
import Creator from './Creator'
import { Icon, Illustration, Year } from './Graphics'
import SharePanel from './SharePanel'
import './Wrapped.css'

const pad = number => String(number).padStart(2, '0')
const currentPage = language => readLocation(location.hash, location.hostname, language)
const languageKey = 'wrapped.language'
const autoplayKey = 'wrapped.autoplay'

function preference(key) {
  try { return localStorage.getItem(key) } catch { return null }
}

function remember(key, value) {
  try { localStorage.setItem(key, value) } catch { /* Keep the choice in memory. */ }
}

function initialLanguage() {
  return languageFor(navigator.languages?.length ? navigator.languages : [navigator.language], preference(languageKey))
}

function LanguageButton({ language, onChange }) {
  const title = templates[language].ui.switchLanguage
  const next = language === 'it' ? 'en' : 'it'
  return <button className="circle language" aria-label={title} title={title}
    onClick={() => onChange(next)}>{next.toUpperCase()}</button>
}

function Counter({ value, language }) {
  const [count, setCount] = useState(value)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const start = performance.now()
    let frame
    function update(time) {
      const t = Math.min(1, Math.max(0, time - start) / 800)
      setCount(t === 1 ? value : Math.floor(value * (1 - (1 - t) ** 3)))
      if (t < 1) frame = requestAnimationFrame(update)
    }
    frame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(frame)
  }, [value])

  return <span aria-hidden="true">{formatNumber(count, language)}</span>
}

function CoverLine({ text, width }) {
  // Measure in em after Anton loads so long names leave room for the year stamp.
  const label = useRef(null)
  useEffect(() => {
    const element = label.current
    document.fonts.ready.then(() => {
      if (!element.isConnected) return
      const em = parseFloat(getComputedStyle(element.parentElement).fontSize)
      element.style.fontSize = '1em'
      element.style.fontSize = Math.min(1, width * em / element.offsetWidth) + 'em'
    })
  }, [text, width])
  return <span><b ref={label}>{text}</b></span>
}

function Cover({ deck, start, template: { app, creator, ui } }) {
  const slide = deck.slides[0]
  const cover = deck.answers ? creator.cover : app.cover
  return (
    <section className="slide cover" data-enter>
      <h1 aria-label={slide.title}>
        <CoverLine text={cover} width={2.38} />
        <Year year={deck.year} />
        <CoverLine text={app.brand} width={3.5} />
      </h1>
      <Illustration art={slide.art} />
      <div className="intro">
        <p>{slide.joke}</p>
        <button className="action" onClick={start}>{ui.start} <Icon name="arrow" /></button>
      </div>
    </section>
  )
}

function Chapter({ slide, children, language }) {
  const { title, value, unit, heading, joke, art, rows, bars, aside, link, suffix = '' } = slide
  return (
    <section className={`slide chapter ${art} ${heading ? "statement" : ""} ${children ? "finale" : ""}`}>
      <div className="headline">
        <p className="category">{title}</p>
        {value != null ? (
          <h1 aria-label={`${formatNumber(value, language)}${suffix} ${unit}`}>
            <Counter value={value} language={language} />{suffix}
            <span className="unit">{unit}</span>
          </h1>
        ) : <h1>{heading}</h1>}
      </div>
      <Illustration art={art} />
      <div className="details">
        <p className="joke">{joke}</p>
        {rows && <ul className="facts">{rows.map(([stat, label]) => (
          <li key={label}><strong>{typeof stat === 'number' ? formatNumber(stat, language) : stat}</strong> {label}</li>
        ))}</ul>}
        {bars && <ul className="bars">{bars.map(([amount, label]) => (
          <li key={label}>
            <strong>{formatNumber(amount, language)}%</strong>
            <span className="meter" aria-hidden="true"><span style={{ width: amount + '%' }} /></span>
            {label}
          </li>
        ))}</ul>}
        {aside && <p className="aside">{aside}</p>}
        {children}
        {link && (
          <a className="song" href={link.url} target="_blank" rel="noopener noreferrer">
            {link.quote && <q>{link.quote}</q>}
            <strong>{link.label} <Icon name="external" /></strong>
          </a>
        )}
      </div>
    </section>
  )
}

function playChime(context, index, notes) {
  const note = notes[index % notes.length]
  const oscillator = context.createOscillator()
  const envelope = context.createGain()
  const time = context.currentTime
  oscillator.type = 'triangle'
  oscillator.frequency.value = note
  oscillator.frequency.setValueAtTime(note * 1.5, time + 0.075)
  envelope.gain.setValueAtTime(0, time)
  envelope.gain.linearRampToValueAtTime(0.16, time + 0.01)
  envelope.gain.exponentialRampToValueAtTime(0.0001, time + 0.32)
  oscillator.connect(envelope).connect(context.destination)
  oscillator.start()
  oscillator.stop(time + 0.33)
}

function Archive({ deck, change, editions }) {
  return (
    <div className="archive-list">
      {editions.map(edition => (
        <button key={edition.year} onClick={() => change(edition)}
          aria-current={deck === edition ? 'true' : undefined}>
          <img alt="" src={`/art/${edition.slides[0].art}.webp`} width="78" height="78" />
          <span><b>{edition.year}</b> {edition.slides[0].joke}</span>
          <Icon name="arrow" />
        </button>
      ))}
    </div>
  )
}

export default function Wrapped() {
  const [language, setLanguage] = useState(initialLanguage)
  const template = templates[language]
  const { app, editions, ui, creator } = template
  const canCreate = creator.enabled && creator.showCreateButton !== false
  const [{ deck, index }, setPage] = useState(() => currentPage(language))
  const { slides, year, answers } = deck
  const last = slides.length - 1
  const [panel, setPanel] = useState(null)
  const [sound, setSound] = useState(false)
  const [autoplay, setAutoplay] = useState(() => {
    const saved = preference(autoplayKey)
    return saved === null ? app.autoplay.enabled : saved === 'true'
  })
  const [visible, setVisible] = useState(() => !document.hidden)
  const playing = autoplay && visible && !panel && index < last
  const playbackLabel = autoplay ? ui.pause : ui.play
  const audio = useRef(null)
  const dialog = useRef(null)
  const slide = slides[index]

  function switchLanguage(next) {
    remember(languageKey, next)
    setLanguage(next)
    setPage(currentPage(next))
  }

  useEffect(() => {
    document.title = slides[0].title
    document.documentElement.lang = language
    document.querySelector('meta[name="description"]').content = app.description
    document.querySelector('link[rel="manifest"]').href = language === 'it' ? '/manifest.json' : '/manifest.en.json'
  }, [slides, language, app])

  function changeDeck(next) {
    dialog.current.close()
    const hash = slideHash(next)
    if (hash !== location.hash) history.pushState(null, '', hash)
    setPage(currentPage(language))
    window.scrollTo(0, 0)
  }

  function toggleSound() {
    if (!sound) {
      audio.current ??= new AudioContext()
      audio.current.resume()
      playChime(audio.current, index, app.notes)
    }
    setSound(!sound)
  }

  function go(next) {
    if (dialog.current.open) dialog.current.close()
    if (next < 0 || next > last || next === index) return
    history.replaceState(null, '', slideHash(deck, next))
    setPage({ deck, index: next })
    if (sound) playChime(audio.current, next, app.notes)
    window.scrollTo(0, 0)
  }

  function openPanel(name) {
    setPanel(name)
    if (!dialog.current.open) dialog.current.showModal()
    else dialog.current.querySelector('.panel-heading button').focus()
    dialog.current.scrollTop = 0
  }

  useEffect(() => {
    const sync = () => {
      dialog.current.close()
      setPage(currentPage(language))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [language])

  useEffect(() => () => { audio.current?.close() }, [])

  useEffect(() => {
    const sync = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [])

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => {
      if (!document.hidden && !dialog.current.open) go(index + 1)
    }, app.autoplay.delayMs)
    return () => clearTimeout(timer)
  }, [playing, index, deck, sound, app.autoplay.delayMs])

  const lastWheel = useRef(-Infinity)
  useEffect(() => {
    if (panel) return
    let start
    const fits = () => document.documentElement.scrollHeight <= window.innerHeight + 1
    function onKey(e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === ' ' && e.target.closest('button,a')) return
      if (!fits() && ['ArrowDown', 'ArrowUp', ' '].includes(e.key)) return
      const keys = { ArrowRight: index + 1, ArrowDown: index + 1, ' ': index + 1,
        ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: last }
      if (Object.hasOwn(keys, e.key)) {
        e.preventDefault()
        go(keys[e.key])
      }
    }
    function onWheel(e) {
      if (!fits() || e.ctrlKey || !e.deltaY) return
      const gap = e.timeStamp - lastWheel.current
      lastWheel.current = e.timeStamp
      if (gap > 180) go(index + Math.sign(e.deltaY))
    }
    function onStart(e) {
      start = e.touches.length === 1 ? e.touches[0] : null
    }
    function onEnd(e) {
      if (!start || window.visualViewport?.scale > 1) return
      const dx = start.clientX - e.changedTouches[0].clientX
      const dy = start.clientY - e.changedTouches[0].clientY
      const distance = Math.abs(dx) > Math.abs(dy) ? dx : fits() ? dy : 0
      if (Math.abs(distance) > 48) go(index + Math.sign(distance))
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchend', onEnd, { passive: true })
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchend', onEnd)
    }
  }, [index, deck, panel, sound])

  return (
    <div className={answers ? "wrap personal" : "wrap"} style={{ '--paper': slide.color }}>
      <header>
        <button className="brand" onClick={() => answers || year !== editions[0].year ? changeDeck(editions[0]) : go(0)}
          aria-label={ui.home}>
          <img width="44" height="44" src={app.icon} alt="" /> <span>{answers?.name || app.fullName}</span>
        </button>
        <LanguageButton language={language} onChange={switchLanguage} />
        {'AudioContext' in window && app.notes.length > 0 && (
          <button className="circle" aria-pressed={sound} aria-label={ui.sound} title={sound ? ui.mute : ui.unmute} onClick={toggleSound}>
            <Icon name={sound ? 'sound' : 'muted'} />
          </button>
        )}
        <button className="share" aria-label={ui.share} onClick={() => openPanel('share')}>
          <Icon name="share" /> {ui.share}
        </button>
      </header>

      <main aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
        {index === 0 ? <Cover template={template} key={slides[0].title} deck={deck} start={() => go(1)} /> : (
          <Chapter language={language} key={year + slide.id} slide={slide}>
            {index === last && (
              <div className="ending">
                {answers ? (
                  <>
                    <button className="action" onClick={() => openPanel('share')}>{ui.share} <Icon name="share" /></button>
                    <button className="share" onClick={() => openPanel('edit')}><Icon name="edit" /> {ui.edit}</button>
                    {canCreate && <button className="text-button" onClick={() => openPanel('create')}>{ui.another}</button>}
                    <button className="text-button" onClick={() => changeDeck(editions[0])}>{ui.backTo}</button>
                  </>
                ) : deck !== editions[0] ? (
                  <button className="action" onClick={() => changeDeck(editions[0])}>{ui.backYear} <Icon name="arrow" /></button>
                ) : (
                  <>
                    {canCreate && <button className="action" onClick={() => openPanel('create')}>{ui.create} <Icon name="arrow" /></button>}
                    {editions.length > 1 && <button className={canCreate ? 'share' : 'action'} onClick={() => openPanel('archive')}><Icon name="archive" /> {ui.archive}</button>}
                  </>
                )}
              </div>
            )}
          </Chapter>
        )}
      </main>

      <nav aria-label={ui.nav}>
        <button className="picker" onClick={() => openPanel('index')} aria-label={fill(ui.page, { page: index + 1, total: slides.length })}>
          <Icon name="grid" /> <b>{pad(index + 1)}</b> / {pad(slides.length)}
        </button>
        <div className="progress">
          {slides.map(({ id, title }, i) => (
            <button key={id} aria-label={title} title={title} aria-current={index === i ? 'step' : undefined}
              className={i <= index ? 'read' : ''} onClick={() => go(i)} />
          ))}
        </div>
        <button className="progress compact" onClick={() => openPanel('index')} aria-label={ui.choose}>
          {slides.map(({ id }, i) => <span key={id} className={i <= index ? 'read' : ''} />)}
        </button>
        <div className="arrows">
          {index < last && (
            <button className="circle autoplay" aria-label={playbackLabel} title={playbackLabel}
              onClick={() => {
                remember(autoplayKey, String(!autoplay))
                setAutoplay(!autoplay)
              }}>
              <Icon name={autoplay ? 'pause' : 'play'} />
              {playing && (
                <svg className="countdown" aria-hidden="true" viewBox="0 0 48 48"
                  key={[year, slide.id, language, sound].join('-')}>
                  <circle cx="24" cy="24" r="18" pathLength="1"
                    style={{ animationDuration: app.autoplay.delayMs + 'ms' }} />
                </svg>
              )}
            </button>
          )}
          <button className="circle prev" disabled={!index} aria-label={ui.prev} onClick={() => go(index - 1)}>
            <Icon name="arrow" />
          </button>
          <button className="circle next" aria-label={index === last ? ui.restart : ui.next} onClick={() => go(index === last ? 0 : index + 1)}>
            <Icon name={index === last ? 'replay' : 'arrow'} />
          </button>
        </div>
      </nav>

      <dialog ref={dialog} className={panel ? `panel-${panel}` : undefined} onClose={() => setPanel(null)} aria-labelledby="panel-title"
        onClick={e => { if (e.target === e.currentTarget) dialog.current.close() }}>
        <div className="panel">
          <div className="panel-heading">
            <h2 id="panel-title">{panel && fill(ui[panel], { year })}</h2>
            <LanguageButton language={language} onChange={switchLanguage} />
            <button className="circle" aria-label={ui.close} onClick={() => dialog.current.close()}><Icon name="close" /></button>
          </div>
          {panel === 'share' && <SharePanel key={language} template={template} slide={slide} deck={deck} />}
          {panel === 'archive' && <Archive editions={editions} deck={deck} change={changeDeck} />}
          {(panel === 'create' || panel === 'edit') &&
            <Creator template={template} answers={panel === 'edit' ? answers : null} onCreate={answers => changeDeck({ answers })} />}
          {panel === 'index' && slides.map(({ title, id }, i) => (
            <button className="chapter-link" key={id} onClick={() => go(i)} aria-current={i === index ? 'step' : undefined}>
              <span>{pad(i + 1)}</span> {title} <Icon name="arrow" />
            </button>
          ))}
          {panel === 'index' && (
            <div className="index-links">
              {editions.length > 1 && <button onClick={() => openPanel('archive')}><Icon name="archive" /> {ui.archiveLink}</button>}
              {(answers || canCreate) && <button onClick={() => openPanel(answers ? 'edit' : 'create')}><Icon name="edit" /> {answers ? ui.edit : ui.createLink}</button>}
            </div>
          )}
          {(panel === 'index' || panel === 'share') && <InstallApp ui={ui} />}
        </div>
      </dialog>
    </div>
  )
}
