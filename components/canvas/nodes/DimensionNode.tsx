'use client'

import { memo, useCallback } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import { useModelConfigStore } from '@/stores/modelConfigStore'
import type { DimensionId } from '@/types/analysis'
import type { NodeStatus } from '@/types/workflow'

export interface DimensionNodeData {
  dimensionId: DimensionId
  title: string
  description: string
  icon: string
  status: NodeStatus | 'planning' | 'searching'
  progress?: number
  [key: string]: unknown
}

const STATUS_STYLES: Record<string, { color: string; label: string; glow: string }> = {
  idle:      { color: '#4a7a50', label: 'IDLE',      glow: 'rgba(74,122,80,0.2)' },
  queued:    { color: '#ffd60a', label: 'QUEUED',    glow: 'rgba(255,214,10,0.2)' },
  planning:  { color: '#ff6b35', label: 'PLANNING',  glow: 'rgba(255,107,53,0.25)' },
  searching: { color: '#00d4ff', label: 'SEARCHING', glow: 'rgba(0,212,255,0.25)' },
  running:   { color: '#9d4edd', label: 'ANALYZING', glow: 'rgba(157,78,221,0.25)' },
  complete:  { color: '#00ff41', label: 'COMPLETE',  glow: 'rgba(0,255,65,0.25)' },
  error:     { color: '#ff3040', label: 'ERROR',     glow: 'rgba(255,48,64,0.25)' },
  skipped:   { color: '#4a7a50', label: 'SKIPPED',   glow: 'rgba(74,122,80,0.1)' },
}

export const DimensionNode = memo(function DimensionNode({ data }: NodeProps) {
  const nodeData = data as DimensionNodeData
  const setSelectedDimension = useModelConfigStore((s) => s.setSelectedDimension)
  const styleInfo = STATUS_STYLES[nodeData.status] ?? STATUS_STYLES.idle

  const handleClick = useCallback(() => {
    setSelectedDimension(nodeData.dimensionId)
  }, [nodeData.dimensionId, setSelectedDimension])

  const isActive = ['planning', 'searching', 'running'].includes(nodeData.status as string)

  return (
    <div
      onClick={handleClick}
      style={{
        width: 260,
        background: 'rgba(5, 12, 5, 0.95)',
        border: `1px solid ${styleInfo.color}`,
        borderRadius: 2,
        padding: '10px 14px',
        boxShadow: isActive
          ? `0 0 20px ${styleInfo.glow}, 0 0 40px ${styleInfo.glow}, inset 0 0 20px rgba(0,0,0,0.5)`
          : `0 0 8px ${styleInfo.glow}, inset 0 0 20px rgba(0,0,0,0.3)`,
        fontFamily: 'var(--font-geist-mono, monospace)',
        cursor: 'pointer',
        transition: 'box-shadow 0.3s ease',
        userSelect: 'none',
      }}
    >
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: styleInfo.color, border: '2px solid #000', boxShadow: `0 0 6px ${styleInfo.color}` }}
      />

      {/* Status badge + icon row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 14 }}>{nodeData.icon}</span>
          <span style={{
            fontSize: 9,
            letterSpacing: '0.15em',
            color: styleInfo.color,
            textTransform: 'uppercase',
            padding: '2px 6px',
            border: `1px solid ${styleInfo.color}`,
            borderRadius: 1,
            background: styleInfo.glow,
          }}>
            {isActive && <span style={{ marginRight: 4, animation: 'blink 1s step-end infinite' }}>▶</span>}
            {styleInfo.label}
          </span>
        </div>
      </div>

      {/* Title */}
      <div style={{
        fontSize: 11,
        fontWeight: 700,
        color: nodeData.status === 'complete' ? '#00ff41' : nodeData.status === 'error' ? '#ff3040' : '#d4f7d4',
        marginBottom: 4,
        textShadow: nodeData.status === 'complete' ? '0 0 8px rgba(0,255,65,0.4)' : 'none',
      }}>
        {nodeData.title}
      </div>

      {/* Description */}
      <div style={{
        fontSize: 9,
        color: '#4a7a50',
        letterSpacing: '0.02em',
        lineHeight: 1.4,
      }}>
        {nodeData.description}
      </div>

      {/* Progress bar for active states */}
      {isActive && (
        <div style={{
          marginTop: 8,
          height: 2,
          background: 'rgba(255,255,255,0.1)',
          borderRadius: 1,
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            background: styleInfo.color,
            boxShadow: `0 0 6px ${styleInfo.color}`,
            width: nodeData.progress != null ? `${nodeData.progress}%` : '60%',
            animation: 'progressIndeterminate 1.5s ease-in-out infinite',
          }} />
        </div>
      )}

      {/* Click hint */}
      {nodeData.status === 'complete' && (
        <div style={{ marginTop: 6, fontSize: 8, color: '#4a7a50', letterSpacing: '0.1em' }}>
          CLICK TO VIEW ANALYSIS
        </div>
      )}

      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: styleInfo.color, border: '2px solid #000', boxShadow: `0 0 6px ${styleInfo.color}` }}
      />
    </div>
  )
})
