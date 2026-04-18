/**
 * lib/ai/workflow-engine.ts
 *
 * Client-side workflow orchestration for the analysis pipeline.
 *
 * This module runs the 10-step analysis sequentially:
 * 1. For each dimension, POST to /api/analyze with prior results as context
 * 2. Stream the response back to the client
 * 3. Accumulate results
 * 4. Proceed to the next dimension
 *
 * Uses an AsyncGenerator pattern so the caller can receive status events
 * and streaming chunks in real time.
 */

import type { ModelConfig } from '@/types/model-config'
import type { DimensionId, DimensionResult } from '@/types/analysis'
import { ANALYSIS_DIMENSIONS } from '@/types/analysis'

export interface WorkflowEvent {
  dimensionId: DimensionId
  chunk?: string
  status?: 'start' | 'streaming' | 'complete' | 'error'
  error?: string
}

/**
 * Run the 10-dimension analysis workflow.
 *
 * This is an AsyncGenerator that yields events as each dimension progresses:
 * - 'start': Analysis of this dimension is beginning
 * - 'streaming': A chunk of text has arrived from the AI
 * - 'complete': This dimension's analysis is done
 * - 'error': Analysis failed for this dimension
 *
 * @param idea - The user's startup idea
 * @param config - AI model configuration
 * @param signal - AbortSignal to cancel the workflow
 * @yields WorkflowEvent objects as analysis progresses
 *
 * @example
 * for await (const event of runWorkflow(idea, config, signal)) {
 *   if (event.status === 'streaming') {
 *     updateDimensionResult(event.dimensionId, event.chunk)
 *   }
 * }
 */
export async function* runWorkflow(
  idea: string,
  config: ModelConfig,
  signal: AbortSignal
): AsyncGenerator<WorkflowEvent> {
  // Accumulated results from prior dimensions (used as context for later ones)
  const results: Record<DimensionId, DimensionResult> = {} as Record<DimensionId, DimensionResult>

  // Initialize empty results for all dimensions
  for (const dim of ANALYSIS_DIMENSIONS) {
    results[dim.id] = {
      dimensionId: dim.id,
      content: '',
      isStreaming: false,
      error: null,
      completedAt: null,
    }
  }

  // Run each dimension sequentially
  for (const dimension of ANALYSIS_DIMENSIONS) {
    // Check if workflow was cancelled
    if (signal.aborted) {
      break
    }

    const dimensionId = dimension.id

    try {
      // Emit 'start' event
      yield {
        dimensionId,
        status: 'start',
      }

      // POST to /api/analyze with this dimension's request
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          idea,
          dimensionId,
          config,
          priorResults: results,
        }),
        signal,
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`API error (${response.status}): ${errorText}`)
      }

      if (!response.body) {
        throw new Error('No response body from API')
      }

      // Read the streaming response
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let fullContent = ''

      // eslint-disable-next-line no-constant-condition
      while (true) {
        const { done, value } = await reader.read()

        if (done) {
          break
        }

        // Decode the chunk and yield it
        const chunk = decoder.decode(value, { stream: true })
        fullContent += chunk

        yield {
          dimensionId,
          chunk,
          status: 'streaming',
        }
      }

      // Emit 'complete' event and store the result
      results[dimensionId] = {
        dimensionId,
        content: fullContent,
        isStreaming: false,
        error: null,
        completedAt: new Date(),
      }

      yield {
        dimensionId,
        status: 'complete',
      }
    } catch (error) {
      // If the error is an abort, stop gracefully
      if (signal.aborted) {
        break
      }

      // Otherwise, emit error event and store the error
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'

      results[dimensionId] = {
        dimensionId,
        content: '',
        isStreaming: false,
        error: errorMessage,
        completedAt: new Date(),
      }

      yield {
        dimensionId,
        status: 'error',
        error: errorMessage,
      }

      // Continue to the next dimension instead of breaking
      // (so later dimensions can still run)
    }
  }
}
