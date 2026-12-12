import { reactRouter } from '@react-router/dev/vite'
import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [reactRouter()],
  resolve: {
    alias: {
      '~': fileURLToPath(new URL('./app', import.meta.url)),
    },
  },
  build: isSsrBuild
    ? {}
    : {
        // the single vendor file is ~630 kB raw, ~180 kB gzipped
        chunkSizeWarningLimit: 700,
        rolldownOptions: {
          output: {
            // Fewer, bigger client chunks. Every file is a billed CDN request
            // (Flat Rate CDN counts requests, not bytes), and the default split
            // gave a first page load ~17 JS files, many under 1 kB. Libraries go
            // to one long-lived `vendor` file that survives most deploys; code
            // shared by several routes goes to `app`; code used by a single
            // route stays in that route's chunk. Measured: 16–19 JS files
            // per first page load before, 7–8 after.
            codeSplitting: {
              groups: [
                // Rolldown always keeps its own helpers in a separate
                // `rolldown-runtime` file (0.5 kB); a group can't absorb them
                {
                  name: 'vendor',
                  test: /[\\/]node_modules[\\/]/,
                  priority: 20,
                },
                {
                  name: 'app',
                  // scripts only: post.css (articles and galleries) would
                  // otherwise ride along and block rendering on every page
                  test: /[\\/]app[\\/].*\.[jt]sx?$/,
                  minShareCount: 2,
                  priority: 10,
                },
              ],
            },
          },
        },
      },
}))
