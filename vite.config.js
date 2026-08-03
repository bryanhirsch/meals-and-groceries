import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The site is served from https://<user>.github.io/meals-and-groceries/,
// so assets must be referenced under that sub-path. Override with
// BASE_PATH=/ when serving from a custom domain or the user root.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/meals-and-groceries/',
  plugins: [react()],
})
