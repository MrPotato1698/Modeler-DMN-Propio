import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'IBÑ DMN Rules Engine',
  description: 'Motor de reglas de negocio DMN - Sustituyendo Camunda 8',
  icons: {
    icon: [
      {
        url: '/favicon-dark.svg',
        type: 'image/svg+xml',
      },
      {
        url: '/favicon.svg',
        media: '(prefers-color-scheme: dark)',
        type: 'image/svg+xml',
      },
      {
        url: '/icon.webp',
        type: 'image/webp',
      },
    ],
    shortcut: '/favicon.svg',
    apple: '/icon.webp',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className="bg-background">
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
