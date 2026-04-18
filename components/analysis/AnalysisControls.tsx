/**
 * components/analysis/AnalysisControls.tsx
 *
 * Buttons to control the analysis workflow: Run, Stop, Reset.
 * Validates that the user has provided a valid idea, API key, and model before running.
 */

'use client'

import { useCallback, useRef } from 'react'
import { useModelConfigStore } from '@/stores/modelConfigStore'
import { runWorkflow } from '@/lib/ai/workflow-engine'

interface AnalysisControlsProps {
  idea: string
  onClearIdea: () => void
}

export function AnalysisControls({ idea, onClearIdea }: AnalysisControlsProps) {
  const config = useModelConfigStore((state) => state.config)
  const workflowState = useModelConfigStore((state) => state.workflowState)
  const startSession = useModelConfigStore((state) => state.startSession)
  const completeSession = useModelConfigStore((state) => state.completeSession)
  const clearSession = useModelConfigStore((state) => state.clearSession)
  const setNodeStatus = useModelConfigStore((state) => state.setNodeStatus)
  const setActiveNodeId = useModelConfigStore((state) => state.setActiveNodeId)
  const setWorkflowRunning = useModelConfigStore((state) => state.setWorkflowRunning)
  const updateDimensionResult = useModelConfigStore((state) => state.updateDimensionResult)

  const abortControllerRef = useRef<AbortController | null>(null)

  // Validate input
  const canRun = idea.length >= 10 && config.apiKey && config.model && !workflowState.isRunning

  const handleRun = useCallback(async () => {
    if (!canRun) return

    // Initialize workflow
    startSession(idea)
    setWorkflowRunning(true)

    // Create abort controller for this run
    abortControllerRef.current = new AbortController()

    try {
      // Run the workflow generator
      for await (const event of runWorkflow(idea, config, abortControllerRef.current.signal)) {
        if (event.status === 'start') {
          // Node starting
          setNodeStatus(event.dimensionId, 'running')
          setActiveNodeId(event.dimensionId)
        } else if (event.status === 'streaming') {
          // Accumulate streaming chunk
          const existing = useModelConfigStore.getState().analysisSession?.results[event.dimensionId]?.content || ''
          updateDimensionResult(event.dimensionId, existing + (event.chunk || ''), true)
        } else if (event.status === 'complete') {
          // Node complete
          setNodeStatus(event.dimensionId, 'complete')
        } else if (event.status === 'error') {
          // Node error
          setNodeStatus(event.dimensionId, 'error')
          updateDimensionResult(event.dimensionId, '', false)
        }
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        console.error('Workflow error:', error)
      }
    } finally {
      setWorkflowRunning(false)
      setActiveNodeId(null)
      completeSession()
    }
  }, [canRun, idea, config, startSession, setWorkflowRunning, setNodeStatus, setActiveNodeId, updateDimensionResult, completeSession])

  const handleStop = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
  }, [])

  const handleReset = useCallback(() => {
    handleStop()
    clearSession()
    onClearIdea()
  }, [handleStop, clearSession, onClearIdea])

  return (
    <div className="flex gap-3">
      {!workflowState.isRunning ? (
        <>
          <button
            onClick={handleRun}
            disabled={!canRun}
            className={`flex-1 px-4 py-2 rounded-md font-medium transition-colors ${
              canRun
                ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                : 'bg-muted text-muted-foreground cursor-not-allowed'
            }`}
          >
            🚀 Run Analysis
          </button>
          <button
            onClick={handleReset}
            className="px-4 py-2 rounded-md border border-input bg-background hover:bg-secondary text-foreground transition-colors"
          >
            🔄 Reset
          </button>
        </>
      ) : (
        <button
          onClick={handleStop}
          className="flex-1 px-4 py-2 rounded-md font-medium bg-red-600 text-white hover:bg-red-700 transition-colors"
        >
          ⏹️ Stop Analysis
        </button>
      )}
    </div>
  )
}
