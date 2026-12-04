import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// Contrato de tipos que declara el servicio (go-coffee/src/contrato).
// El panel lo importa como "@contrato", igual que el portal del cliente.
const carpetaContrato = fileURLToPath(new URL('../go-coffee/src/contrato', import.meta.url))
const carpetaDominio = fileURLToPath(new URL('../go-coffee/src/dominio', import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@contrato': `${carpetaContrato}/contrato.ts`,
    },
  },
  server: {
    // El portal del cliente usa 5173; el panel administrativo, 5174.
    port: 5174,
    strictPort: true,
    fs: { allow: ['.', carpetaContrato, carpetaDominio] },
  },
  preview: { port: 5174, strictPort: true },
})