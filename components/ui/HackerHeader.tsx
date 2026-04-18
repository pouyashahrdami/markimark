'use client'

import { useModelConfigStore } from '@/stores/modelConfigStore'
import { ANALYSIS_DIMENSIONS } from '@/types/analysis'

export function HackerHeader() {
  const workflowState = useModelConfigStore((s) => s.workflowState)
  const analysisSession = useModelConfigStore((s) => s.analysisSession)

  const activeNodeId = workflowState.activeNodeId
  const isRunning = workflowState.isRunning

  const activeDimension = activeNodeId
    ? ANALYSIS_DIMENSIONS.find((d) => d.id === activeNodeId)
    : null

  const completedCount = workflowState.nodes.filter((n) => n.status === 'complete').length
  const hasSession = !!analysisSession

  let statusText = 'IDLE'
  let statusColor = '#4a7a50'

  if (isRunning && activeDimension) {
    statusText = `ANALYZING // ${activeDimension.title.toUpperCase()}`
    statusColor = '#9d4edd'
  } else if (hasSession && !isRunning && completedCount > 0) {
    statusText = completedCount === 10 ? 'ANALYSIS COMPLETE' : `${completedCount}/10 DIMENSIONS DONE`
    statusColor = completedCount === 10 ? '#00ff41' : '#ffd60a'
  }

  return (
    <div
      className="panel"
      style={{
        position: 'fixed',
        top: 16,
        left: 16,
        zIndex: 100,
        padding: '12px 20px',
        minWidth: 280,
        maxWidth: 400,
      }}
    >
      {/* Corner accent */}
      <div style={{
        position: 'absolute',
        top: 0, left: 0,
        width: 16, height: 16,
        borderTop: '2px solid #00ff41',
        borderLeft: '2px solid #00ff41',
        borderRadius: '2px 0 0 0',
      }} />
      <div style={{
        position: 'absolute',
        bottom: 0, right: 0,
        width: 16, height: 16,
        borderBottom: '2px solid #00ff41',
        borderRight: '2px solid #00ff41',
        borderRadius: '0 0 2px 0',
      }} />

      {/* Title */}
      <div
        className="glow-text"
        style={{
          fontSize: 22,
          fontWeight: 900,
          letterSpacing: '0.12em',
          lineHeight: 1,
          fontFamily: 'var(--font-geist-mono, monospace)',
        }}
      >
        MARKIMARK
      </div>

      {/* Subtitle */}
      <div style={{
        fontSize: 9,
        color: '#4a7a50',
        letterSpacing: '0.15em',
        marginTop: 4,
        fontFamily: 'var(--font-geist-mono, monospace)',
      }}>
        // STARTUP INTEL SYSTEM v0.1
      </div>

      {/* Divider */}
      <div className="neon-divider" style={{ marginTop: 10, marginBottom: 10 }} />

      {/* Status line */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        fontFamily: 'var(--font-geist-mono, monospace)',
      }}>
        {/* Blink dot */}
        <div style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: statusColor,
          boxShadow: `0 0 6px ${statusColor}`,
          animation: isRunning ? 'blink 0.8s step-end infinite' : 'none',
          flexShrink: 0,
        }} />
        <div style={{
          fontSize: 10,
          color: statusColor,
          letterSpacing: '0.08em',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          {statusText}
          {isRunning && <span className="animate-blink" style={{ marginLeft: 4, color: statusColor }}>_</span>}
        </div>
      </div>

      {/* Progress indicator */}
      {hasSession && (
        <div style={{ marginTop: 8 }}>
          <div style={{
            display: 'flex',
            gap: 2,
          }}>
            {ANALYSIS_DIMENSIONS.map((dim) => {
              const node = workflowState.nodes.find((n) => n.id === dim.id)
              const status = node?.status ?? 'idle'
              const color = status === 'complete' ? '#00ff41'
                : status === 'error' ? '#ff3040'
                : status === 'running' ? '#9d4edd'
                : '#1a3a1a'
              return (
                <div
                  key={dim.id}
                  title={dim.title}
                  style={{
                    flex: 1,
                    height: 3,
                    background: color,
                    borderRadius: 1,
                    boxShadow: status === 'complete' ? '0 0 4px #00ff41' : 'none',
                    transition: 'background 0.3s',
                  }}
                />
              )
            })}
          </div>
          <div style={{
            fontSize: 8,
            color: '#4a7a50',
            marginTop: 3,
            letterSpacing: '0.08em',
          }}>
            {completedCount}/10 DIMENSIONS
          </div>
        </div>
      )}
    </div>
  )
}
