/**
 * components/workflow/NodeCard.tsx
 *
 * A single node card on the workflow canvas.
 * Displays title, description, and status badge.
 */

'use client'

import type { WorkflowNode } from '@/types/workflow'
import { NodeStatusBadge } from './NodeStatusBadge'

interface NodeCardProps {
  node: WorkflowNode
}

export function NodeCard({ node }: NodeCardProps) {
  return (
    <div className="w-48 bg-background border border-border rounded-lg shadow-md hover:shadow-lg transition-shadow">
      {/* Node Header */}
      <div className="px-4 py-3 border-b border-border bg-secondary">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-foreground">{node.label}</h3>
            <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{node.description}</p>
          </div>
        </div>
      </div>

      {/* Node Body */}
      <div className="px-4 py-3">
        <NodeStatusBadge status={node.status} />
      </div>
    </div>
  )
}
