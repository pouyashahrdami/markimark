/**
 * components/results/ExportButton.tsx
 *
 * Exports analysis results as JSON or markdown.
 * Allows user to download or copy to clipboard.
 */

'use client'

import { useState } from 'react'
import type { AnalysisSession } from '@/types/analysis'

interface ExportButtonProps {
  session: AnalysisSession
}

export function ExportButton({ session }: ExportButtonProps) {
  const [copied, setCopied] = useState(false)

  const handleDownloadJSON = () => {
    const data = {
      idea: session.idea,
      startedAt: session.startedAt.toISOString(),
      results: session.results,
    }

    const json = JSON.stringify(data, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `markimark-analysis-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleCopyToClipboard = () => {
    const text = Object.entries(session.results)
      .map(([_, result]) => result.content)
      .join('\n\n---\n\n')

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={handleCopyToClipboard}
        className="px-3 py-2 text-sm bg-secondary text-foreground rounded-md hover:bg-secondary/80 transition-colors"
      >
        {copied ? '✅ Copied' : '📋 Copy'}
      </button>
      <button
        onClick={handleDownloadJSON}
        className="px-3 py-2 text-sm bg-secondary text-foreground rounded-md hover:bg-secondary/80 transition-colors"
      >
        📥 Download
      </button>
    </div>
  )
}
