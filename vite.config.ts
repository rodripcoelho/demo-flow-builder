import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages serves from /<repo-name>/ — set GITHUB_PAGES=true in CI
export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_PAGES === 'true' ? '/demo-flow-builder/' : '/',
})
