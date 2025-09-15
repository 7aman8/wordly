import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

import { crx } from '@crxjs/vite-plugin'
import manifest from './public/manifest.config'

export default defineConfig({
  // define: {                                                                                                               
  //   'process.env.WHISPER_WEB_TRANSCRIBER_COI_SERVICE_WORKER_PATH': JSON.stringify('whisper_assets/coi-serviceworker.js'   
  //     ),                                                                                                                          
  //   'process.env.WHISPER_WEB_TRANSCRIBER_HELPERS_PATH': JSON.stringify('whisper_assets/helpers.js'),                      
  // },   
  plugins: [
    react(),
    tailwindcss(),
     crx({ manifest })
  ],
  publicDir: 'public',
  build: {
    rollupOptions: {
      input: {
        popup: 'index.html',
        content: 'src/contentScript.jsx',
        css: `src/index.css`
        // background: 'src/background.js',
        // offscreen: 'offscreen.html',
      },
      output: {
        // format: 'iife',
        entryFileNames: `[name].js`,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})