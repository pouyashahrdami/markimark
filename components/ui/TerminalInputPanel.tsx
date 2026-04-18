'use client'

import { useState, useCallback, useRef } from 'react'
import { useModelConfigStore } from '@/stores/modelConfigStore'
import { runWorkflow } from '@/lib/ai/workflow-engine'

export function TerminalInputPanel() {
  const [idea, setIdea] = useState('')
  const config = useModelConfigStore((s) => s.config)
  const workflowState = useModelConfigStore((s) => s.workflowState)
  const startSession = useModelConfigStore((s) => s.startSession)
  const completeSession = useModelConfigStore((s) => s.completeSession)
  const clearSession = useModelConfigStore((s) => s.clearSession)
  const setNodeStatus = useModelConfigStore((s) => s.setNodeStatus)
  const setActiveNodeId = useModelConfigStore((s) => s.setActiveNodeId)
  const setWorkflowRunning = useModelConfigStore((s) => s.setWorkflowRunning)
  const updateDimensionResult = useModelConfigStore((s) => s.updateDimensionResult)
  const setDimensionSearchData = useModelConfigStore((s) => s.setDimensionSearchData)

  const abortControllerRef = useRef<AbortController | null>(null)

  const canRun = idea.trim().length >= 10 && !!config.apiKey && !!config.model && !workflowState.isRunning

  const handleRun = useCallback(async () => {
    if (!canRun) return

    startSession(idea.trim())
    setWorkflowRunning(true)
    abortControllerRef.current = new AbortController()

    try {
      for await (const event of runWorkflow(idea.trim(), config, abortControllerRef.current.signal)) {
        if (event.status === 'planning-search') {
          setNodeStatus(event.dimensionId, 'running')
          setActiveNodeId(event.dimensionId)
        } else if (event.status === 'searching') {
          setNodeStatus(event.dimensionId, 'running')
        } else if (event.status === 'search-complete') {
          if (event.searchQueries || event.searchResults) {
            setDimensionSearchData(
              event.dimensionId,
              event.searchQueries ?? [],
              event.searchResults ?? []
            )
          }
        } else if (event.status === 'start') {
          setNodeStatus(event.dimensionId, 'running')
          setActiveNodeId(event.dimensionId)
        } else if (event.status === 'streaming') {
          const existing = useModelConfigStore.getState().analysisSession?.results[event.dimensionId]?.content || ''
          updateDimensionResult(event.dimensionId, existing + (event.chunk || ''), true)
        } else if (event.status === 'complete') {
          setNodeStatus(event.dimensionId, 'complete')
          updateDimensionResult(
            event.dimensionId,
            useModelConfigStore.getState().analysisSession?.results[event.dimensionId]?.content || '',
            false
          )
        } else if (event.status === 'error') {
          setNodeStatus(event.dimensionId, 'error')
        }
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        console.error('[TerminalInputPanel] Workflow error:', error)
      }
    } finally {
      setWorkflowRunning(false)
      setActiveNodeId(null)
      completeSession()
    }
  }, [canRun, idea, config, startSession, setWorkflowRunning, setNodeStatus, setActiveNodeId, updateDimensionResult, setDimensionSearchData, completeSession])

  const handleStop = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
  }, [])

  const handleReset = useCallback(() => {
    handleStop()
    clearSession()
    setIdea('')
  }, [handleStop, clearSession])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && canRun) {
      e.preventDefault()
      handleRun()
    }
  }, [canRun, handleRun])

  const charCount = idea.length

  return (
    <div
      className="panel"
      style={{
        position: 'fixed',
        bottom: 16,
        left: 16,
        right: 16,
        zIndex: 100,
        padding: 0,
        overflow: 'hidden',
      }}
    >
      {/* Header bar */}
      <div className="panel-header">
        <span style={{ color: '#00ff41' }}>$</span>
        <span style={{ color: '#4a7a50' }}>IDEA INPUT</span>
        <span style={{ marginLeft: 'auto', color: '#4a7a50' }}>
          {charCount} chars
          {charCount >= 10 ? '' : ` — need ${10 - charCount} more`}
        </span>
        {!config.apiKey && (
          <span style={{ color: '#ff6b35', fontSize: 9, marginLeft: 8 }}>
            ⚠ API KEY REQUIRED
          </span>
        )}
      </div>

      {/* Input area */}
      <div style={{ display: 'flex', gap: 0, alignItems: 'stretch' }}>
        {/* Prompt character */}
        <div style={{
          padding: '12px 10px 12px 14px',
          color: '#00ff41',
          fontSize: 14,
          fontFamily: 'var(--font-geist-mono, monospace)',
          alignSelf: 'flex-start',
          paddingTop: 14,
          userSelect: 'none',
          textShadow: '0 0 8px #00ff41',
        }}>
          &gt;
        </div>

        <textarea
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={workflowState.isRunning}
          placeholder="Describe your startup idea in detail... (Ctrl+Enter to execute)"
          rows={3}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: workflowState.isRunning ? '#4a7a50' : '#00ff41',
            fontFamily: 'var(--font-geist-mono, monospace)',
            fontSize: 13,
            lineHeight: 1.6,
            resize: 'none',
            padding: '12px 0',
            caretColor: '#00ff41',
          }}
        />

        {/* Action buttons */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          padding: '10px 14px',
          borderLeft: '1px solid rgba(0,255,65,0.15)',
          justifyContent: 'center',
          alignItems: 'stretch',
          minWidth: 130,
        }}>
          {!workflowState.isRunning ? (
            <>
              <button
                className={`btn-hack ${canRun ? 'btn-hack-primary' : ''}`}
                onClick={handleRun}
                disabled={!canRun}
                style={{ fontSize: 11, padding: '7px 12px' }}
              >
                ▶ EXECUTE
              </button>
              <button
                className="btn-hack"
                onClick={handleReset}
                style={{ fontSize: 11, padding: '7px 12px' }}
              >
                ⟳ RESET
              </button>
            </>
          ) : (
            <button
              className="btn-hack btn-hack-danger"
              onClick={handleStop}
              style={{ fontSize: 11, padding: '7px 12px' }}
            >
              ■ ABORT
            </button>
          )}
        </div>
      </div>

      {/* Running progress bar */}
      {workflowState.isRunning && (
        <div style={{ height: 2, background: 'rgba(0,255,65,0.1)' }}>
          <div style={{
            height: '100%',
            background: 'linear-gradient(90deg, #00ff41, #00d4ff, #00ff41)',
            backgroundSize: '200% 100%',
            animation: 'progressIndeterminate 2s linear infinite',
          }} />
        </div>
      )}
    </div>
  )
}
