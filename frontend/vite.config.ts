import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Aspire injecte l'adresse de MarketService ; sinon on prend celle du profil http local.
const apiUrl =
  process.env.services__marketservice__https__0 ??
  process.env.services__marketservice__http__0 ??
  'http://localhost:5080'

export default defineConfig({
  plugins: [react()],
  server: {
    port: Number(process.env.PORT ?? 5173),
    proxy: {
      '/api': { target: apiUrl, changeOrigin: true, secure: false },
    },
  },
})
