'use client'

import { memo } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'

export interface IdeaNodeData {
  idea: string
  [key: string]: unknown
}

export const IdeaNode = memo(function IdeaNode({ data }: NodeProps) {
  const nodeData = data as IdeaNodeData
  return (
    <div
      style={{
        width: 380,
        background: 'rgba(0, 8, 0, 0.95)',
        border: '2px solid #00ff41',
        borderRadius: 2,
        padding: '16px 20px',
        boxShadow: '0 0 30px rgba(0,255,65,0.4), 0 0 60px rgba(0,255,65,0.15), inset 0 0 30px rgba(0,255,65,0.04)',
        fontFamily: 'var(--font-geist-mono, monospace)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Corner accents */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: 12, height: 12, borderTop: '2px solid #00ff41', borderLeft: '2px solid #00ff41' }} />
      <div style={{ position: 'absolute', top: 0, right: 0, width: 12, height: 12, borderTop: '2px solid #00ff41', borderRight: '2px solid #00ff41' }} />
      <div style={{ position: 'absolute', bottom: 0, left: 0, width: 12, height: 12, borderBottom: '2px solid #00ff41', borderLeft: '2px solid #00ff41' }} />
      <div style={{ position: 'absolute', bottom: 0, right: 0, width: 12, height: 12, borderBottom: '2px solid #00ff41', borderRight: '2px solid #00ff41' }} />

      {/* Header */}
      <div style={{
        fontSize: 9,
        letterSpacing: '0.2em',
        color: '#00a829',
        textTransform: 'uppercase',
        marginBottom: 10,
        display: 'flex',
        alignItems: 'center',
        gap: 6,
      }}>
        <span style={{ color: '#00ff41' }}>▶</span>
        IDEA INPUT // INTEL TARGET
      </div>

      {/* Idea text */}
      <div style={{
        fontSize: 13,
        color: '#d4f7d4',
        lineHeight: 1.6,
        wordBreak: 'break-word',
        textShadow: '0 0 8px rgba(212,247,212,0.3)',
      }}>
        {nodeData.idea || '[ AWAITING INPUT ]'}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: '#00ff41', border: '2px solid #000', boxShadow: '0 0 8px #00ff41' }}
      />
    </div>
  )
})
