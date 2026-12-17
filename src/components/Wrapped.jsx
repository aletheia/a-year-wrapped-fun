import { useState, useEffect, useRef } from 'react'
import { editions, readLocation, slideHash } from './editions'
import { formatNumber } from './personal'
import Creator from './Creator'
import { Icon, Illustration, Year } from './Graphics'
import SharePanel from './SharePanel'
import './Wrapped.css'

const pad = number => String(number).padStart(2, '0')
const currentPage = () => readLocation(location.hash, location.hostname)

function Counter({ value }) {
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

  return <span aria-hidden="true">{formatNumber(count)}</span>
}

function Cover({ deck, start }) {
  const slide = deck.slides[0]
  return (
    <section className="slide cover" data-enter>
      <h1 aria-label={slide.title}>
        <span>{deck.answers ? 'Il mio' : 'Luca’s'}</span> <Year year={deck.year} /> <span>Wrapped</span>
      </h1>
      <Illustration art={slide.art} />
      <div className="intro">
        <p>{slide.joke}</p>
        <button className="action" onClick={start}>Inizia il recap <Icon name="arrow" /></button>
      </div>
    </section>
  )
}

function Chapter({ slide, children }) {
  const { title, value, unit, heading, joke, art, rows, bars, aside, suffix = '' } = slide
  return (
    <section className={`slide chapter ${art} ${heading ? "statement" : ""} ${children ? "finale" : ""}`}>
      <div className="headline">
        <p className="category">{title}</p>
        {value != null ? (
          <h1 aria-label={`${formatNumber(value)}${suffix} ${unit}`}>
            <Counter value={value} />{suffix}
            <span className="unit">{unit}</span>
          </h1>
        ) : <h1>{heading}</h1>}
      </div>
      <Illustration art={art} />
      <div className="details">
        <p className="joke">{joke}</p>
        {rows && <ul className="facts">{rows.map(([stat, label]) => (
          <li key={label}><strong>{stat}</strong> {label}</li>
        ))}</ul>}
        {bars && <ul className="bars">{bars.map(([amount, label]) => (
          <li key={label}>
            <strong>{formatNumber(amount)}%</strong>
            <span className="meter" aria-hidden="true"><span style={{ width: amount + '%' }} /></span>
            {label}
          </li>
        ))}</ul>}
        {aside && <p className="aside">{aside}</p>}
        {children}
        {art === 'party' && (
          <a className="song" href="https://www.youtube.com/watch?v=UAGJEym15Us" target="_blank" rel="noopener noreferrer">
            <q>L’anno che sta arrivando, tra un anno passerà.<br />Io mi sto preparando, è questa la novità.</q>
            <strong>Lucio Dalla su YouTube <Icon name="external" /></strong>
          </a>
        )}
      </div>
    </section>
  )
}

function playChime(context, index) {
  const notes = [262, 330, 392, 523, 440, 392, 330, 294, 392, 523]
  const oscillator = context.createOscillator()
  const envelope = context.createGain()
  const time = context.currentTime
  oscillator.type = 'triangle'
  oscillator.frequency.value = notes[index]
  oscillator.frequency.setValueAtTime(notes[index] * 1.5, time + 0.075)
  envelope.gain.setValueAtTime(0, time)
  envelope.gain.linearRampToValueAtTime(0.16, time + 0.01)
  envelope.gain.exponentialRampToValueAtTime(0.0001, time + 0.32)
  oscillator.connect(envelope).connect(context.destination)
  oscillator.start()
  oscillator.stop(time + 0.33)
}

function Archive({ deck, change }) {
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
  const [{ deck, index }, setPage] = useState(currentPage)
  const { slides, year, answers } = deck
  const last = slides.length - 1
  const [panel, setPanel] = useState(null)
  const [sound, setSound] = useState(false)
  const audio = useRef(null)
  const dialog = useRef(null)
  const slide = slides[index]

  const panelTitle = {
    index: `Indice ${year}`,
    share: 'Condividi',
    archive: 'Archivio Wrapped',
    create: 'Crea il tuo Wrapped',
    edit: 'Modifica i dati',
  }

  useEffect(() => {
    document.title = slides[0].title
  }, [slides])

  function changeDeck(next) {
    dialog.current.close()
    const hash = slideHash(next)
    if (hash !== location.hash) history.pushState(null, '', hash)
    setPage(currentPage())
    window.scrollTo(0, 0)
  }

  function toggleSound() {
    if (!sound) {
      audio.current ??= new AudioContext()
      audio.current.resume()
      playChime(audio.current, index)
    }
    setSound(!sound)
  }

  function go(next) {
    if (dialog.current.open) dialog.current.close()
    if (next < 0 || next > last || next === index) return
    history.replaceState(null, '', slideHash(deck, next))
    setPage({ deck, index: next })
    if (sound) playChime(audio.current, next)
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
      setPage(currentPage())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      audio.current?.close()
    }
  }, [])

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
          aria-label="Torna al Wrapped di Luca Bianchi">
          <img width="44" height="44" src="/favicon.svg" alt="" /> <span>{answers?.name || 'Luca Bianchi'}</span>
        </button>
        {'AudioContext' in window && (
          <button className="circle" aria-pressed={sound} aria-label="Effetti sonori" title={sound ? 'Disattiva suoni' : 'Attiva suoni'} onClick={toggleSound}>
            <Icon name={sound ? 'sound' : 'muted'} />
          </button>
        )}
        <button className="share" onClick={() => openPanel('share')}>
          <Icon name="share" /> Condividi
        </button>
      </header>

      <main aria-live="polite" aria-atomic="true">
        {index === 0 ? <Cover key={slides[0].title} deck={deck} start={() => go(1)} /> : (
          <Chapter key={year + slide.id} slide={slide}>
            {index === last && (
              <div className="ending">
                {answers ? (
                  <>
                    <button className="action" onClick={() => openPanel('share')}>Condividi <Icon name="share" /></button>
                    <button className="share" onClick={() => openPanel('edit')}><Icon name="edit" /> Modifica dati</button>
                    <button className="text-button" onClick={() => openPanel('create')}>Crea un altro Wrapped</button>
                    <button className="text-button" onClick={() => changeDeck(editions[0])}>Torna a Luca</button>
                  </>
                ) : deck !== editions[0] ? (
                  <button className="action" onClick={() => changeDeck(editions[0])}>Torna al {editions[0].year} <Icon name="arrow" /></button>
                ) : (
                  <>
                    <button className="action" onClick={() => openPanel('create')}>Crea il tuo Wrapped <Icon name="arrow" /></button>
                    <button className="share" onClick={() => openPanel('archive')}><Icon name="archive" /> Archivio Wrapped</button>
                  </>
                )}
              </div>
            )}
          </Chapter>
        )}
      </main>

      <nav aria-label="Navigazione del recap">
        <button className="picker" onClick={() => openPanel('index')} aria-label={`Apri indice, pagina ${index + 1} di ${slides.length}`}>
          <Icon name="grid" /> <b>{pad(index + 1)}</b> / {pad(slides.length)}
        </button>
        <div className="progress">
          {slides.map(({ id, title }, i) => (
            <button key={id} aria-label={title} title={title} aria-current={index === i ? 'step' : undefined}
              className={i <= index ? 'read' : ''} onClick={() => go(i)} />
          ))}
        </div>
        <button className="progress compact" onClick={() => openPanel('index')} aria-label="Scegli un capitolo">
          {slides.map(({ id }, i) => <span key={id} className={i <= index ? 'read' : ''} />)}
        </button>
        <div className="arrows">
          <button className="circle prev" disabled={!index} aria-label="Precedente" onClick={() => go(index - 1)}>
            <Icon name="arrow" />
          </button>
          <button className="circle next" aria-label={index === last ? 'Ricomincia' : 'Avanti'} onClick={() => go(index === last ? 0 : index + 1)}>
            <Icon name={index === last ? 'replay' : 'arrow'} />
          </button>
        </div>
      </nav>

      <dialog ref={dialog} className={panel ? `panel-${panel}` : undefined} onClose={() => setPanel(null)} aria-labelledby="panel-title"
        onClick={e => { if (e.target === e.currentTarget) dialog.current.close() }}>
        <div className="panel">
          <div className="panel-heading">
            <h2 id="panel-title">{panelTitle[panel]}</h2>
            <button className="circle" aria-label="Chiudi" onClick={() => dialog.current.close()}><Icon name="close" /></button>
          </div>
          {panel === 'share' && <SharePanel slide={slide} deck={deck} />}
          {panel === 'archive' && <Archive deck={deck} change={changeDeck} />}
          {(panel === 'create' || panel === 'edit') &&
            <Creator answers={panel === 'edit' ? answers : null} onCreate={answers => changeDeck({ answers })} />}
          {panel === 'index' && slides.map(({ title, id }, i) => (
            <button className="chapter-link" key={id} onClick={() => go(i)} aria-current={i === index ? 'step' : undefined}>
              <span>{pad(i + 1)}</span> {title} <Icon name="arrow" />
            </button>
          ))}
          {panel === 'index' && (
            <div className="index-links">
              <button onClick={() => openPanel('archive')}><Icon name="archive" /> Archivio</button>
              <button onClick={() => openPanel(answers ? 'edit' : 'create')}><Icon name="edit" /> {answers ? 'Modifica dati' : 'Crea il tuo'}</button>
            </div>
          )}
        </div>
      </dialog>
    </div>
  )
}
