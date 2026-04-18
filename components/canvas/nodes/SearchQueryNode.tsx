'use client'

import { memo } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'

export interface SearchQueryNodeData {
  query: string
  index: number
  [key: string]: unknown
}

export const SearchQueryNode = memo(function SearchQueryNode({ data }: NodeProps) {
  const nodeData = data as SearchQueryNodeData
  return (
    <div
      style={{
        width: 200,
        background: 'rgba(0, 10, 16, 0.95)',
        border: '1px solid rgba(0, 212, 255, 0.4)',
        borderRadius: 2,
        padding: '7px 10px',
        boxShadow: '0 0 10px rgba(0,212,255,0.15)',
        fontFamily: 'var(--font-geist-mono, monospace)',
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: '#00d4ff', border: '2px solid #000', boxShadow: '0 0 4px #00d4ff' }}
      />

      {/* Label */}
      <div style={{ fontSize: 8, letterSpacing: '0.15em', color: '#00a8cc', marginBottom: 4, textTransform: 'uppercase' }}>
        QUERY {nodeData.index + 1}
      </div>

      {/* Query text */}
      <div style={{
        fontSize: 10,
        color: '#00d4ff',
        lineHeight: 1.4,
        wordBreak: 'break-word',
        textShadow: '0 0 6px rgba(0,212,255,0.3)',
      }}>
        &ldquo;{nodeData.query}&rdquo;
      </div>

      <Handle
        type="source"
        position={Position.Right}
        style={{ background: '#00d4ff', border: '2px solid #000', boxShadow: '0 0 4px #00d4ff' }}
      />
    </div>
  )
})
