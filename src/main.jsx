import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Wrapped from './components/Wrapped'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Wrapped />
  </StrictMode>,
)
