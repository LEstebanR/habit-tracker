import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Planilla de hábitos',
    short_name: 'Hábitos',
    lang: 'es',
    start_url: '/',
    display: 'standalone',
    background_color: '#f4f7f8',
    theme_color: '#f4f7f8',
    icons: [
      { src: '/icon.svg', type: 'image/svg+xml', sizes: 'any' },
      { src: '/apple-icon', type: 'image/png', sizes: '180x180' },
    ],
  }
}
