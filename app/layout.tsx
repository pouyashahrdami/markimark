/**
 * app/layout.tsx
 *
 * Root layout — hacker/terminal aesthetic.
 * Uses Geist Mono as the sole font (monospace everywhere).
 */

import type { Metadata, Viewport } from 'next'
import { Geist_Mono } from 'next/font/google'
import './globals.css'
import { ModelConfigProvider } from '@/components/providers/ModelConfigProvider'

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'MARKIMARK // STARTUP INTEL SYSTEM',
  description: 'AI-powered startup idea validation. Matrix-style analysis across 10 dimensions. Bring your own API key.',
}

export const viewport: Viewport = {
  themeColor: '#000000',
  colorScheme: 'dark',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${geistMono.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="h-full overflow-hidden">
        <ModelConfigProvider>{children}</ModelConfigProvider>
      </body>
    </html>
  )
}
