import { useEffect, useState } from 'react'
import { Icon } from './Graphics'

const supported = import.meta.env.PROD && 'serviceWorker' in navigator
let promptEvent
let installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches

function watchUpdates() {
  const workers = navigator.serviceWorker
  let controller = workers.controller
  workers.addEventListener('controllerchange', () => {
    const previous = controller
    controller = workers.controller
    // The first installation already has the current page.
    if (previous && controller && previous !== controller) location.reload()
  })

  workers.ready.then(registration => {
    let checking = false
    async function check() {
      if (checking || document.hidden || !navigator.onLine || registration.installing) return
      checking = true
      try {
        await registration.update()
      } catch {
        // Keep the complete offline version and retry on the next check.
      } finally {
        checking = false
      }
    }
    document.addEventListener('visibilitychange', check)
    window.addEventListener('online', check)
    window.addEventListener('pageshow', event => { if (event.persisted) check() })
    window.setInterval(check, 60_000)
    if (controller) check()
  })
}

async function prepareOffline() {
  watchUpdates()
  try {
    const registration = await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
    const worker = registration.installing
    if (!registration.active && worker) {
      await new Promise((resolve, reject) => {
        function check() {
          if (worker.state === 'redundant') reject()
          if (worker.state === 'activated') resolve()
        }
        worker.addEventListener('statechange', check)
        check()
      })
    }
    await navigator.serviceWorker.ready
    return 'ready'
  } catch {
    return 'offlineError'
  }
}

const offline = supported && prepareOffline()
if (supported) {
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault()
    promptEvent = event
  })
  window.addEventListener('appinstalled', () => {
    installed = true
    promptEvent = null
  })
}

export default function InstallApp({ ui }) {
  const [status, setStatus] = useState('saving')
  const [help, setHelp] = useState(false)
  const [hidden, setHidden] = useState(installed)
  useEffect(() => {
    if (!supported) return
    const hide = () => setHidden(true)
    window.addEventListener('appinstalled', hide)
    offline.then(setStatus)
    return () => window.removeEventListener('appinstalled', hide)
  }, [])

  async function install() {
    const prompt = promptEvent
    if (!prompt) return setHelp(!help)
    promptEvent = null
    try { await prompt.prompt() } catch { setHelp(true) }
  }

  if (!supported || hidden) return null
  return (
    <div className="install">
      <button className="share" onClick={install}><Icon name="download" />{ui.install}</button>
      <span role="status">{ui[status]}</span>
      {help && <p className="privacy">{ui.installHelp}</p>}
    </div>
  )
}
