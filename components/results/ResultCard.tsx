/**
 * components/results/ResultCard.tsx
 *
 * Displays a single dimension's result.
 * Shows streaming status, error state, or completed content.
 */

'use client'

import type { DimensionResult } from '@/types/analysis'
import { StreamingText } from './StreamingText'

interface ResultCardProps {
  result: DimensionResult
}

export function ResultCard({ result }: ResultCardProps) {
  return (
    <div className="p-6 h-full flex flex-col">
      {/* Status */}
      <div className="mb-4 flex items-center gap-2">
        {result.isStreaming && <span className="text-lg animate-spin">🔄</span>}
        {!result.isStreaming && result.error && <span className="text-lg">❌</span>}
        {!result.isStreaming && !result.error && result.content && <span className="text-lg">✅</span>}
        <span className="text-sm text-muted-foreground">
          {result.isStreaming && 'Analyzing...'}
          {!result.isStreaming && result.error && 'Error'}
          {!result.isStreaming && !result.error && result.content && 'Complete'}
          {!result.isStreaming && !result.error && !result.content && 'Waiting...'}
        </span>
      </div>

      {/* Error message */}
      {result.error && (
        <div className="p-4 bg-red-100 border border-red-300 rounded-md text-red-800 dark:bg-red-900 dark:text-red-200">
          <p className="font-medium">Error</p>
          <p className="text-sm">{result.error}</p>
        </div>
      )}

      {/* Content */}
      {result.content && (
        <div className="flex-1 overflow-auto">
          <StreamingText content={result.content} />
        </div>
      )}

      {/* Empty state */}
      {!result.isStreaming && !result.error && !result.content && (
        <div className="flex items-center justify-center flex-1 text-muted-foreground">
          <p>Waiting for analysis to reach this dimension...</p>
        </div>
      )}
    </div>
  )
}
