import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Build under the current GitHub Pages project path while keeping the local preview at root.
const repository = process.env.GITHUB_REPOSITORY?.split('/').at(-1) || 'online-Safety-Global-Tracker-'
const projectBase = /^[A-Za-z0-9_.-]+$/.test(repository) ? `/${repository}/` : '/online-Safety-Global-Tracker-/'

export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss()],
  // GitHub Pages project site. Development stays at the server root.
  base: command === 'build' ? projectBase : '/',
}))
