/**
 * components/results/StreamingText.tsx
 *
 * Displays streaming text with auto-scroll to bottom.
 * For MVP, renders text as-is. Can be upgraded to markdown later.
 */

'use client'

import { useEffect, useRef } from 'react'

interface StreamingTextProps {
  content: string
}

export function StreamingText({ content }: StreamingTextProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when content changes
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
  }, [content])

  return (
    <div
      ref={containerRef}
      className="text-sm leading-relaxed text-foreground whitespace-pre-wrap break-words p-4 bg-muted rounded-md overflow-auto max-h-96"
    >
      {content}
    </div>
  )
}
