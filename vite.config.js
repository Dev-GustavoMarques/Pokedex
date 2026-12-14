import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Configuração do Vite: o servidor de desenvolvimento e o empacotador.
export default defineConfig({
  plugins: [react()], // entende JSX e recarrega componentes sem perder o estado
  base: './',         // caminhos relativos: o build funciona em qualquer pasta (ex.: GitHub Pages)
})
