import { defineConfig } from 'vite'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { viteStaticCopy } from 'vite-plugin-static-copy'

export default defineConfig({
  build: {
    target: 'esnext'
  },

  plugins: [
    basicSsl(),
    
// Copy the required 8th Wall runtime assets into the final build output.
// stripBase: 4 removes the leading path segments:
// node_modules/@8thwall/<package>/dist -> .
// so only the contents of the dist folder are copied.
    viteStaticCopy({
      targets: [
        {
        // 8th Wall engine binaries required at runtime
          src: 'node_modules/@8thwall/engine-binary/dist',
          dest: 'external/xr',
          rename: {stripBase: 4}
        },
        {
        // XR Extras utilities (loading screen, coaching overlay, etc.)
          src: 'node_modules/@8thwall/xrextras/dist',
          dest: 'external/xrextras',
          rename: {stripBase: 4}
        }
      ]
    })
  ]
})