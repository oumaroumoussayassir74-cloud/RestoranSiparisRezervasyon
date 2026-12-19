
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { SepetSaglayici } from './baglamlar/SepetBaglami'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SepetSaglayici>
      <App />
    </SepetSaglayici>
  </StrictMode>,
)
