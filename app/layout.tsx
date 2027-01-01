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
const SITE_TITLE = 'Shlok Tiwari | Local AI Tools & Systems';
const SITE_DESCRIPTION =
  'Shlok Sachindra Tiwari, 1st-year B.Tech Computer Engineering student building local developer tools in Go, Rust, Python, Swift, and TypeScript, presented on a scrollable 3D project rail.';

const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID || '';

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Shlok Tiwari',
  alternateName: 'Shlok Sachindra Tiwari',
  url: SITE_URL,
  image: `${SITE_URL}/og-image.png`,
  jobTitle: 'Core Systems Developer & Applied AI Engineer',
  description: SITE_DESCRIPTION,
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
};

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('portfolio_theme');document.documentElement.classList.toggle('theme-dark',s==='dark');}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: { canonical: SITE_URL },
  authors: [{ name: 'Shlok Sachindra Tiwari', url: SITE_URL }],
  creator: 'Shlok Sachindra Tiwari',
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: 'Shlok Tiwari',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: SITE_TITLE }],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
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
    { media: '(prefers-color-scheme: light)', color: '#f1f4f6' },
    { media: '(prefers-color-scheme: dark)', color: '#13161b' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c'),
          }}
        />
        {children}
        {CLARITY_ID && (
          <Script id="microsoft-clarity" strategy="afterInteractive">
            {`if(!navigator.doNotTrack||navigator.doNotTrack==='0'){(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");}`}
          </Script>
        )}
      </body>
    </html>
  );
}
