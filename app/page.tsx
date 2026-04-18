'use client'

/**
 * app/page.tsx
 *
 * Full-screen hacker UI with:
 * - React Flow canvas as background (the analysis graph)
 * - Floating panels overlaid on top
 */

import { FlowCanvas } from '@/components/canvas/FlowCanvas'
import { HackerHeader } from '@/components/ui/HackerHeader'
import { ConfigDrawer } from '@/components/ui/ConfigDrawer'
import { TerminalInputPanel } from '@/components/ui/TerminalInputPanel'
import { ResultsPanel } from '@/components/ui/ResultsPanel'

export default function Home() {
  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        background: '#000',
        position: 'relative',
      }}
    >
      {/* Full-screen React Flow canvas — the analysis graph lives here */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        <FlowCanvas />
      </div>

      {/* Floating UI panels on top of canvas */}
      <HackerHeader />
      <ConfigDrawer />
      <TerminalInputPanel />
      <ResultsPanel />
    </div>
  )
}
