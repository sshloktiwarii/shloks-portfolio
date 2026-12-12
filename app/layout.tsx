import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import Script from 'next/script';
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

const SITE_URL = 'https://shloktiwari.dev';
const SITE_TITLE = 'Shlok Tiwari | Core Systems & Applied AI Engineer';
const SITE_DESCRIPTION =
  'Core systems developer & toolmaker Shlok Sachindra Tiwari: Rust LLM caching, CAS rollback, Mach memory daemons, Go telemetry, and WebGL2/TypeScript apps.';

const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID?.trim();

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Shlok Tiwari',
  alternateName: 'Shlok Sachindra Tiwari',
  url: SITE_URL,
  image: `${SITE_URL}/og-image.png`,
  jobTitle: 'Core Systems Developer & Applied AI Engineer',
  description:
    'Core systems developer and toolmaker focused on low-level performance, asynchronous runtime internals, and sovereign developer tooling across Rust, Go, and Darwin/POSIX kernels.',
  email: 'mailto:shlok.tiwari.dev@gmail.com',
  sameAs: [
    'https://github.com/sshloktiwarii',
    'https://www.linkedin.com/in/shlok-tiwari-36368a3a1/',
  ],
  affiliation: {
    '@type': 'CollegeOrUniversity',
    name: "SVKM's NMIMS MPSTME",
  },
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Mumbai',
    addressCountry: 'IN',
  },
  knowsAbout: [
    'Rust',
    'Go',
    'Python',
    'C',
    'C++',
    'TypeScript',
    'JavaScript',
    'SQL',
    'HTML5',
    'CSS3',
    'Tokio',
    'Darwin Mach Microkernel',
    'POSIX PTY',
    'SQLite (WAL)',
    'TimescaleDB',
    'WebGL2',
    'GLSL',
    'Homebrew',
    'Git',
    'GitHub Actions',
    'Content-Addressed Storage',
    'SIMD BLAKE3',
    'Docker',
    'Ollama',
    'Systems Architecture',
    'Operating Systems',
    'Asynchronous Runtimes',
    'Progressive Web Apps',
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: SITE_URL,
  },
  keywords: [
    'Shlok Sachindra Tiwari',
    'Shlok Tiwari',
    'Core Systems Developer',
    'Applied AI Engineer',
    'Rust',
    'Go',
    'Python',
    'TypeScript',
    'Tokio',
    'Darwin Mach',
    'SQLite WAL',
    'TimescaleDB',
    'WebGL2',
    'SemCache',
    'AgentVault',
    'Sentinel-AI',
    'LLM-Observer',
    "SVKM's NMIMS MPSTME",
  ],
  authors: [{ name: 'Shlok Sachindra Tiwari', url: SITE_URL }],
  creator: 'Shlok Sachindra Tiwari',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: 'Shlok Tiwari',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: SITE_TITLE,
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: SITE_TITLE,
      },
    ],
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
      <body suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c'),
          }}
        />
        {children}
        {clarityId ? (
          <Script id="microsoft-clarity" strategy="afterInteractive">
            {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", ${JSON.stringify(clarityId)});`}
          </Script>
        ) : null}
      </body>
    </html>
  );
}
