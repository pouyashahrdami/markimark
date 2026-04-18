'use client'

import { memo } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'

export interface VerdictNodeData {
  verdict?: 'go' | 'no-go' | 'pending'
  summary?: string
  [key: string]: unknown
}

export const VerdictNode = memo(function VerdictNode({ data }: NodeProps) {
  const nodeData = data as VerdictNodeData
  const verdict = nodeData.verdict ?? 'pending'

  const verdictStyle = {
    go: { color: '#00ff41', label: '[ GO ]', glow: 'rgba(0,255,65,0.4)', border: '#00ff41' },
    'no-go': { color: '#ff3040', label: '[ NO GO ]', glow: 'rgba(255,48,64,0.4)', border: '#ff3040' },
    pending: { color: '#4a7a50', label: '[ PENDING ]', glow: 'rgba(74,122,80,0.2)', border: 'rgba(74,122,80,0.5)' },
  }[verdict]

  return (
    <div
      style={{
        width: 300,
        background: 'rgba(0, 4, 0, 0.98)',
        border: `2px solid ${verdictStyle.border}`,
        borderRadius: 2,
        padding: '14px 20px',
        boxShadow: `0 0 30px ${verdictStyle.glow}, 0 0 60px ${verdictStyle.glow}`,
        fontFamily: 'var(--font-geist-mono, monospace)',
        textAlign: 'center',
      }}
    >
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: verdictStyle.color, border: '2px solid #000', boxShadow: `0 0 6px ${verdictStyle.color}` }}
      />

      <div style={{ fontSize: 8, letterSpacing: '0.2em', color: '#4a7a50', marginBottom: 10, textTransform: 'uppercase' }}>
        FINAL VERDICT
      </div>

      <div style={{
        fontSize: 24,
        fontWeight: 900,
        color: verdictStyle.color,
        textShadow: `0 0 20px ${verdictStyle.color}, 0 0 40px ${verdictStyle.glow}`,
        letterSpacing: '0.1em',
        marginBottom: 8,
      }}>
        {verdictStyle.label}
      </div>

      {nodeData.summary && (
        <div style={{
          fontSize: 9,
          color: '#4a7a50',
          lineHeight: 1.5,
          marginTop: 8,
        }}>
          {nodeData.summary}
        </div>
      )}
    </div>
  )
})
