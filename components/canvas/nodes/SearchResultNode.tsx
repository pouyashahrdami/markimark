'use client'

import { memo } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'

export interface SearchResultNodeData {
  title: string
  url: string
  snippet: string
  [key: string]: unknown
}

export const SearchResultNode = memo(function SearchResultNode({ data }: NodeProps) {
  const nodeData = data as SearchResultNodeData

  let domain = nodeData.url
  try { domain = new URL(nodeData.url).hostname } catch {}

  const snippet = nodeData.snippet?.slice(0, 80) ?? ''

  return (
    <div
      style={{
        width: 180,
        background: 'rgba(0, 8, 0, 0.92)',
        border: '1px solid rgba(0, 255, 65, 0.2)',
        borderRadius: 2,
        padding: '6px 10px',
        boxShadow: '0 0 8px rgba(0,255,65,0.08)',
        fontFamily: 'var(--font-geist-mono, monospace)',
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: '#00ff41', border: '2px solid #000', width: 6, height: 6, boxShadow: '0 0 4px #00ff41' }}
      />

      {/* Domain */}
      <div style={{ fontSize: 8, color: '#00a829', marginBottom: 3, letterSpacing: '0.05em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {domain}
      </div>

      {/* Title */}
      <div style={{
        fontSize: 9,
        color: '#d4f7d4',
        lineHeight: 1.3,
        marginBottom: 3,
        overflow: 'hidden',
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
      }}>
        {nodeData.title}
      </div>

      {/* Snippet */}
      {snippet && (
        <div style={{
          fontSize: 8,
          color: '#4a7a50',
          lineHeight: 1.3,
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
        }}>
          {snippet}
        </div>
      )}
    </div>
  )
})
