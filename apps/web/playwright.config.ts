import { defineConfig } from '@playwright/test'

// Testa o build de produção em porta própria; funciona com o `pnpm dev` aberto.
const PORT = 5174

export default defineConfig({
  testDir: './a11y',
  testMatch: '**/*.a11y.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Usa o Google Chrome instalado na máquina, sem baixar outro navegador.
    channel: 'chrome',
    viewport: { width: 1280, height: 900 },
  },
  webServer: {
    command: `pnpm exec vite build && pnpm exec vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
  },
})
