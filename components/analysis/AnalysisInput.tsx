/**
 * components/analysis/AnalysisInput.tsx
 *
 * Textarea for entering the startup idea.
 * Used by AnalysisControls to get the idea before starting the workflow.
 */

'use client'

import { useState } from 'react'
import { AnalysisControls } from './AnalysisControls'

export function AnalysisInput() {
  const [idea, setIdea] = useState('')

  return (
    <div className="w-full bg-background border border-border rounded-lg shadow-sm">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border bg-secondary">
        <h2 className="text-lg font-semibold">Your Startup Idea</h2>
        <p className="text-sm text-muted-foreground">Describe your startup idea. Be specific and detailed.</p>
      </div>

      {/* Content */}
      <div className="p-6 space-y-4">
        <textarea
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          placeholder="Paste your startup idea here. Include: problem, target customer, initial solution idea, and why you think it could work..."
          className="w-full h-32 px-4 py-3 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
        />

        {/* Character count */}
        <div className="text-xs text-muted-foreground text-right">
          {idea.length} / 5000 characters
        </div>

        {/* Controls */}
        <AnalysisControls idea={idea} onClearIdea={() => setIdea('')} />
      </div>
    </div>
  )
}
