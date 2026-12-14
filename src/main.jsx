// Ponto de entrada: carrega fontes e estilos globais e monta o <App /> na página.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Fontes instaladas pelo npm (não dependem do Google Fonts)
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import '@fontsource/big-shoulders-display/800'
import '@fontsource/big-shoulders-display/900'

import './estilos/global.css'
import App from './App.jsx'

createRoot(document.getElementById('raiz')).render(
  // StrictMode só age em desenvolvimento: avisa sobre usos problemáticos do React
  <StrictMode>
    <App />
  </StrictMode>,
)
