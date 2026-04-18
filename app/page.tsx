/**
 * app/page.tsx
 *
 * Main application page with 3-panel layout:
 * - Left: Model configuration sidebar
 * - Center-top: Workflow canvas (nodes)
 * - Right: Results dashboard
 * - Bottom: Startup idea input and controls
 *
 * This is a Server Component wrapper (no 'use client').
 * Interactive state is managed by Zustand in client components.
 */

import { ModelConfigPanel } from '@/components/model-config/ModelConfigPanel'
import { WorkflowCanvas } from '@/components/workflow/WorkflowCanvas'
import { AnalysisInput } from '@/components/analysis/AnalysisInput'
import { ResultsDashboard } from '@/components/results/ResultsDashboard'

export default function Home() {
  return (
    <div className="flex-1 flex flex-col lg:flex-row gap-6 p-6 max-w-7xl mx-auto w-full">
      {/* Left Sidebar: Model Configuration */}
      <aside className="lg:w-80 flex-shrink-0">
        <ModelConfigPanel />
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col gap-6">
        {/* Top Row: Workflow Canvas + Results Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-96">
          <div className="min-h-96">
            <WorkflowCanvas />
          </div>
          <div className="min-h-96">
            <ResultsDashboard />
          </div>
        </div>

        {/* Bottom: Analysis Input */}
        <div>
          <AnalysisInput />
        </div>
      </main>
    </div>
  )
}
