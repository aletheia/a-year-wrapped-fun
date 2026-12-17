import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { templates } from './template'
import Wrapped from './components/Wrapped'

for (const [key, color] of Object.entries(templates.it.app.theme)) {
  document.documentElement.style.setProperty('--' + key, color)
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Wrapped />
  </StrictMode>,
)
