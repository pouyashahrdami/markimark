/**
 * components/results/ResultsDashboard.tsx
 *
 * Tabbed interface showing results from each analysis dimension.
 * Each tab displays the streaming/completed result for that dimension.
 */

'use client'

import { useState } from 'react'
import { useModelConfigStore } from '@/stores/modelConfigStore'
import { ANALYSIS_DIMENSIONS } from '@/types/analysis'
import { ResultCard } from './ResultCard'
import { ExportButton } from './ExportButton'

export function ResultsDashboard() {
  const analysisSession = useModelConfigStore((state) => state.analysisSession)
  const [activeTab, setActiveTab] = useState(ANALYSIS_DIMENSIONS[0].id)

  if (!analysisSession) {
    return (
      <div className="w-full h-full bg-background border border-border rounded-lg flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Run an analysis to see results here.</p>
        </div>
      </div>
    )
  }

  const activeResult = analysisSession.results[activeTab]

  return (
    <div className="w-full h-full bg-background border border-border rounded-lg flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border bg-secondary flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold">Analysis Results</h2>
          <p className="text-sm text-muted-foreground">Started: {analysisSession.startedAt.toLocaleTimeString()}</p>
        </div>
        <ExportButton session={analysisSession} />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 px-6 py-4 border-b border-border overflow-x-auto">
        {ANALYSIS_DIMENSIONS.map((dim) => {
          const result = analysisSession.results[dim.id]
          const isActive = activeTab === dim.id

          return (
            <button
              key={dim.id}
              onClick={() => setActiveTab(dim.id)}
              className={`px-3 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-foreground hover:bg-secondary/80'
              }`}
            >
              <span className="mr-1">{dim.icon}</span>
              {dim.id === activeTab ? result.content ? '✓' : '◯' : ''}
            </button>
          )
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {activeResult ? <ResultCard result={activeResult} /> : <div>Loading...</div>}
      </div>
    </div>
  )
}
