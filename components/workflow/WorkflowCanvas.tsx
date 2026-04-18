/**
 * components/workflow/WorkflowCanvas.tsx
 *
 * n8n-style workflow canvas displaying the 10 analysis dimensions as nodes.
 * Nodes are arranged in two columns with SVG edges connecting them.
 * No external canvas library—keeps the bundle lean.
 */

'use client'

import { useModelConfigStore } from '@/stores/modelConfigStore'
import { NodeCard } from './NodeCard'
import { ANALYSIS_DIMENSIONS } from '@/types/analysis'

export function WorkflowCanvas() {
  const workflowState = useModelConfigStore((state) => state.workflowState)

  // SVG dimensions for the canvas
  const canvasWidth = 700
  const canvasHeight = 1000

  return (
    <div className="w-full h-full bg-background border border-border rounded-lg overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border bg-secondary">
        <h2 className="text-lg font-semibold">Analysis Workflow</h2>
        <p className="text-sm text-muted-foreground">10-step startup validation framework</p>
      </div>

      {/* Canvas area with nodes and edges */}
      <div className="flex-1 relative overflow-auto p-4">
        <svg
          width={canvasWidth}
          height={canvasHeight}
          className="absolute top-0 left-0 pointer-events-none"
          style={{ zIndex: 0 }}
        >
          {/* Draw SVG edges between nodes */}
          {workflowState.edges.map((edge, idx) => {
            const fromNode = workflowState.nodes.find((n) => n.id === edge.fromId)
            const toNode = workflowState.nodes.find((n) => n.id === edge.toId)

            if (!fromNode || !toNode) return null

            // Calculate edge path (cubic bezier from fromNode to toNode)
            // Node cards are 200px wide, ~80px tall
            const x1 = fromNode.position.x + 200 // right edge of from node
            const y1 = fromNode.position.y + 40 // middle of from node height
            const x2 = toNode.position.x // left edge of to node
            const y2 = toNode.position.y + 40

            const cpX = (x1 + x2) / 2 // control point x
            const path = `M ${x1} ${y1} C ${cpX} ${y1}, ${cpX} ${y2}, ${x2} ${y2}`

            return (
              <path
                key={`edge-${idx}`}
                d={path}
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
                className="text-muted-foreground"
              />
            )
          })}
        </svg>

        {/* Render nodes */}
        <div className="relative" style={{ zIndex: 1 }}>
          {workflowState.nodes.map((node) => (
            <div
              key={node.id}
              style={{
                position: 'absolute',
                left: `${node.position.x}px`,
                top: `${node.position.y}px`,
              }}
            >
              <NodeCard node={node} />
            </div>
          ))}
        </div>
      </div>

      {/* Footer info */}
      <div className="px-6 py-3 border-t border-border bg-secondary text-xs text-muted-foreground">
        {workflowState.isRunning ? (
          <span>
            🔄 Running:{' '}
            <strong>
              {ANALYSIS_DIMENSIONS.find((d) => d.id === workflowState.activeNodeId)?.title ||
                'Starting...'}
            </strong>
          </span>
        ) : (
          <span>Ready to analyze. Enter an idea and click Run.</span>
        )}
      </div>
    </div>
  )
}
