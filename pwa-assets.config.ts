import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

// Genera los íconos de la app a partir de public/icon.svg:
//   npm run generate-icons
export default defineConfig({
  preset: {
    ...minimal2023Preset,
    transparent: { ...minimal2023Preset.transparent, padding: 0 },
    maskable: { ...minimal2023Preset.maskable, padding: 0, resizeOptions: { background: '#f06292' } },
    apple: { ...minimal2023Preset.apple, padding: 0, resizeOptions: { background: '#f06292' } },
  },
  images: ['public/icon.svg'],
})
