import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-geist',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-geist-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Shlok Tiwari | Applied AI & Full-Stack Engineer',
  description:
    'Interactive portfolio of Shlok Sachindra Tiwari: tools that cut duplicate AI API calls, back up coding-agent edits, track local agent latency, and power fast web interfaces.',
  keywords: [
    'Shlok Sachindra Tiwari',
    'Shlok Tiwari',
    'Applied AI Engineer',
    'AI Product Engineering',
    'Full-Stack AI',
    'SemCache',
    'AgentVault',
    'Sentinel-AI',
    'LLM-Observer',
    'Next.js',
    'Rust',
    'Go',
    'Three.js',
  ],
  authors: [{ name: 'Shlok Sachindra Tiwari' }],
  metadataBase: new URL('https://shloktiwari.dev'),
  openGraph: {
    title: 'Shlok Tiwari | Applied AI & Full-Stack Engineer',
    description:
      'Interactive portfolio and live tool demos from Shlok Sachindra Tiwari: LLM request caching, AI agent file rollback, local debugging, and web apps.',
    url: 'https://shloktiwari.dev',
    siteName: 'Shlok Tiwari',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Shlok Tiwari | Applied AI & Full-Stack Engineer',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Shlok Tiwari — Applied AI & Full-Stack Systems Engineer',
    description:
      'Interactive Engineering Workbench and shipped Applied AI tooling across TypeScript, Python, Rust, Go, and WebGL2.',
    images: ['/og-image.png'],
    creator: '@sshloktiwarii',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/icon.svg',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f8fc' },
    { media: '(prefers-color-scheme: dark)', color: '#141720' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
