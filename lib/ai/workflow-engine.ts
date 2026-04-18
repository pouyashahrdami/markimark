/**
 * lib/ai/workflow-engine.ts
 *
 * Client-side workflow orchestration for the analysis pipeline.
 *
 * Enhanced flow — for each dimension:
 * 1. 'planning-search': Call /api/search-plan to get AI-generated queries
 * 2. 'searching': Call /api/search with Brave Search API
 * 3. 'search-complete': Search results ready, pass to analysis
 * 4. 'start': Begin AI analysis (with search context injected)
 * 5. 'streaming': Stream AI response chunks
 * 6. 'complete': Dimension done
 * 7. 'error': On failure
 */

import type { ModelConfig } from '@/types/model-config'
import type { DimensionId, DimensionResult, SearchQueryResult } from '@/types/analysis'
import { ANALYSIS_DIMENSIONS } from '@/types/analysis'

export interface WorkflowEvent {
  dimensionId: DimensionId
  chunk?: string
  status: 'planning-search' | 'searching' | 'search-complete' | 'start' | 'streaming' | 'complete' | 'error'
  error?: string
  searchQueries?: string[]
  searchResults?: SearchQueryResult[]
}

/**
 * Run the 10-dimension analysis workflow with per-dimension web search.
 *
 * Yields WorkflowEvent objects as each phase progresses.
 */
export async function* runWorkflow(
  idea: string,
  config: ModelConfig,
  signal: AbortSignal
): AsyncGenerator<WorkflowEvent> {
  const results: Record<DimensionId, DimensionResult> = {} as Record<DimensionId, DimensionResult>

  for (const dim of ANALYSIS_DIMENSIONS) {
    results[dim.id] = {
      dimensionId: dim.id,
      content: '',
      isStreaming: false,
      error: null,
      completedAt: null,
    }
  }

  for (const dimension of ANALYSIS_DIMENSIONS) {
    if (signal.aborted) break

    const dimensionId = dimension.id
    let searchResults: SearchQueryResult[] = []

    try {
      // ── Phase 1: Search Planning ──────────────────────────────────────
      if (config.apiKey) {
        yield { dimensionId, status: 'planning-search' }

        let queries: string[] = []
        try {
          const planRes = await fetch('/api/search-plan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              idea,
              dimensionId,
              config,
              priorResults: results,
            }),
            signal,
          })

          if (planRes.ok) {
            const planData = await planRes.json()
            queries = planData.queries ?? []
          }
        } catch (planErr) {
          if (signal.aborted) break
          console.warn(`[workflow] Search plan failed for ${dimensionId}:`, planErr)
        }

        // ── Phase 2: Web Search ─────────────────────────────────────────
        if (queries.length > 0) {
          yield { dimensionId, status: 'searching', searchQueries: queries }

          try {
            const searchRes = await fetch('/api/search', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                queries,
                braveApiKey: config.braveApiKey ?? '',
              }),
              signal,
            })

            if (searchRes.ok) {
              const searchData = await searchRes.json()
              if (!searchData.skipped) {
                searchResults = searchData.results ?? []
              }
            }
          } catch (searchErr) {
            if (signal.aborted) break
            console.warn(`[workflow] Web search failed for ${dimensionId}:`, searchErr)
          }

          yield {
            dimensionId,
            status: 'search-complete',
            searchQueries: queries,
            searchResults,
          }
        }
      }

      // ── Phase 3: AI Analysis ──────────────────────────────────────────
      yield { dimensionId, status: 'start' }

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idea,
          dimensionId,
          config,
          priorResults: results,
          searchResults,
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

      // Stream chunks
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let fullContent = ''

      // eslint-disable-next-line no-constant-condition
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        fullContent += chunk

        yield { dimensionId, chunk, status: 'streaming' }
      }

      results[dimensionId] = {
        dimensionId,
        content: fullContent,
        isStreaming: false,
        error: null,
        completedAt: new Date(),
      }

      yield { dimensionId, status: 'complete' }
    } catch (error) {
      if (signal.aborted) break

      const errorMessage = error instanceof Error ? error.message : 'Unknown error'

      results[dimensionId] = {
        dimensionId,
        content: '',
        isStreaming: false,
        error: errorMessage,
        completedAt: new Date(),
      }

      yield { dimensionId, status: 'error', error: errorMessage }
    }
  }
}
