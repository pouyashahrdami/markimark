/**
 * app/layout.tsx
 *
 * Root layout for the entire application.
 * Wraps the app tree with ModelConfigProvider (Zustand context).
 */

import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { ModelConfigProvider } from '@/components/providers/ModelConfigProvider'
import { AppHeader } from '@/components/ui/AppHeader'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'MarkiMark — AI Startup Analyzer',
  description: 'Open-source n8n-like AI automation platform for startup idea analysis. Bring your own API key.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <AppHeader />
        <ModelConfigProvider>{children}</ModelConfigProvider>
      </body>
    </html>
  )
}
