import type { Metadata } from 'next'
import localFont from 'next/font/local'
import ThemeProvider from '@/components/ThemeProvider'
import { siteConfig } from '@/lib/config'
import './globals.css'

// Fonts are self-hosted (src/app/fonts) instead of using next/font/google:
// Google Fonts sometimes returns extensionless font URLs that crash the
// next/font loader at build time. See src/app/fonts/README.md.

// Memphis redesign: Fredoka's rounded geometry is the display voice's
// whole signature — replaces Balthazar (a serif doesn't fit a Memphis
// direction). Only the weights the type scale actually uses.
const fredoka = localFont({
  src: [
    { path: './fonts/fredoka-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/fredoka-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/fredoka-latin-700-normal.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-display',
  display: 'swap',
})

// Space Grotesk carries over the "distinct from display" job Inter
// was doing for body copy, just with more character.
const spaceGrotesk = localFont({
  src: [
    { path: './fonts/space-grotesk-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/space-grotesk-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/space-grotesk-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-body',
  display: 'swap',
})

// Third, distinct type family reserved for kickers, stat counters, and
// nav/eyebrow labels — gives copy a "data/editorial" accent instead of
// leaning on Inter for every weight in the hierarchy.
const plexMono = localFont({
  src: [
    { path: './fonts/ibm-plex-mono-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/ibm-plex-mono-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: `${siteConfig.name} — ${siteConfig.memberCount} People, One Discord, Always Online`,
    template: `%s | ${siteConfig.name}`,
  },
  description:
    "CatCafe India is one of India's largest active Discord communities — a social Discord server where you can make friends, chat, and hang out with 2,500+ Indians online right now. Free and instant to join.",
  keywords: [
    'india discord server',
    'social discord server',
    'cat cafe india',
    'catcafe india',
    'hangout',
    'india',
    'make friends',
    'promotion',
    'advertise',
    'community',
    'cat cafe discord',
    'cat cafe india discord',
    'catcafe',
    'cat cafe',
    'indian discord server',
    'indian social server',
    'discord server',
    'make friends online',
    'discord community',
    'indian discord community',
    'discord server india',
    'server',
    'chat',
    'friends'
  ],
  authors: [{ name: `${siteConfig.name} Team` }],
  verification: {
    google: "w6NUiZO5uyHHC7uKJOp4nGC1Tq3a8Zm7yf8cjt1foMo"
  },
  alternates: {
    canonical: siteConfig.siteUrl,
  },
  openGraph: {
    title: `${siteConfig.name} — One of India's Largest Active Discord Communities`,
    description:
      "A social Discord server for India — make friends, chat, and hang out. 5,600+ online right now. Free to join, takes about 10 seconds.",
    url: siteConfig.siteUrl,
    siteName: siteConfig.name,
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} Discord Server`,
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${siteConfig.name} — One of India's Largest Active Discord Communities`,
    description:
      "A social Discord server for India — make friends, chat, and hang out. 5,600+ online right now.",
    images: ['/og-image.png'],
  },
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
  icons: {
    // Full icon set generated from /public/logo.webp.
    // `favicon.ico` (multi-res 16/32/48, dark-backed) covers legacy
    // browsers and Google Search's favicon crawler; the PNGs cover
    // modern browsers/PWA install prompts at their native sizes.
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-16.png', sizes: '16x16', type: 'image/png' },
      { url: '/icon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    // Apple requires a fully opaque icon — iOS applies its own rounded
    // mask, so this is square with a solid backing, not transparent.
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    shortcut: ['/favicon.ico'],
  },
  manifest: '/site.webmanifest',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Organization/WebSite structured data — helps search engines
  // understand the entity behind the site (name, url, logo, socials)
  // independent of on-page copy.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    url: siteConfig.siteUrl,
    logo: `${siteConfig.siteUrl}/logo.webp`,
    description:
      "CatCafe India is one of India's largest active Discord communities — a social Discord server to make friends, chat, and hang out.",
    sameAs: [siteConfig.discordInvite],
  }

  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body className={`${fredoka.variable} ${spaceGrotesk.variable} ${plexMono.variable} antialiased font-body`} suppressHydrationWarning>
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider>
          <div className="premium-bg min-h-screen">
            {/* Site-wide grid lines — fixed, z-0, sits behind every
                page's content (see globals.css). The morphing blob
                field was removed: too much constant background motion
                competing with foreground content. */}
            <div className="m-grid-lines" aria-hidden="true" />
            <div className="relative z-10">{children}</div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
