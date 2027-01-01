import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Shlok Tiwari | Local AI Tools & Systems',
    short_name: 'Shlok Tiwari',
    description:
      'Scrollable 3D project rail for local developer tools in Go, Rust, Python, Swift, and TypeScript: VouchProxy, SemCache, AgentVault, Sentinel-AI, VerciLumn, Optics Lab, Horizon, and SIH 2026 PWA.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f1f4f6',
    theme_color: '#b82924',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
