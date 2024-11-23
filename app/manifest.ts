import type { MetadataRoute } from 'next'
 
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'MesserChat',
    short_name: 'MesserChat',
    description: 'A self-deployed, hacked CustomGPT',
    start_url: '/',
    display: 'standalone',
    background_color: '#111112',
    theme_color: '#5a05b1',
    icons: [
      {
        src: '/icons/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icons/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}