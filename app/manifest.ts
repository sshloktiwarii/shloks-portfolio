import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Shlok Tiwari — Applied AI & Full-Stack Systems Engineer',
    short_name: 'Shlok Tiwari',
    description:
      'Applied AI infrastructure, AI product tooling, observability pipelines, and interactive WebGL2 engineering workbench.',
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#f7f8fc',
    theme_color: '#2544d6',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
