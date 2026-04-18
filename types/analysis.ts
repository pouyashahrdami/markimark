/**
 * types/analysis.ts
 *
 * Type definitions for the startup idea analysis framework.
 * Defines the 10 analysis dimensions and result structures.
 *
 * Each dimension is run by the AI model and streams results back to the client.
 * Results are accumulated and used as context for subsequent dimensions.
 */

/**
 * The 10 core analysis dimensions.
 * These IDs match the WorkflowNode IDs on the canvas.
 */
export type DimensionId =
  | 'problem-validation'
  | 'customer-definition'
  | 'customer-discovery'
  | 'market-size'
  | 'competition'
  | 'business-model'
  | 'mvp-validation'
  | 'founder-market-fit'
  | 'kill-criteria'
  | 'final-checklist'

/**
 * Metadata for a single analysis dimension.
 * Defines how the dimension is rendered and executed.
 *
 * @property id - Unique identifier
 * @property title - Display name (e.g., "Is the Pain Real?")
 * @property description - What this dimension evaluates
 * @property icon - Emoji or icon identifier for the node card
 * @property order - Sequential execution order (1–10)
 * @property canRunParallelWith - Dimensions that could run in parallel (empty = sequential only)
 */
export interface AnalysisDimension {
  id: DimensionId
  title: string
  description: string
  icon: string
  order: number
  canRunParallelWith: DimensionId[]
}

/**
 * Result for a single analysis dimension.
 * Accumulated as the AI streams its analysis.
 *
 * @property dimensionId - Which dimension this result belongs to
 * @property content - Accumulated streamed text from the AI
 * @property isStreaming - True while the AI is still streaming this dimension
 * @property error - Error message if the analysis failed
 * @property completedAt - Timestamp when analysis finished
 */
export interface DimensionResult {
  dimensionId: DimensionId
  content: string
  isStreaming: boolean
  error: string | null
  completedAt: Date | null
}

/**
 * AnalysisSession represents a single run of the 10-step analysis.
 * Tracks the input idea, model config, and all accumulated results.
 */
export interface AnalysisSession {
  idea: string
  startedAt: Date
  results: Record<DimensionId, DimensionResult>
}

/**
 * A single search result hit from Brave Search.
 */
export interface SearchHit {
  title: string
  url: string
  snippet: string
}

/**
 * Results from a single search query.
 */
export interface SearchQueryResult {
  query: string
  hits: SearchHit[]
}

/**
 * All 10 analysis dimensions with metadata.
 * Ordered by execution sequence.
 */
export const ANALYSIS_DIMENSIONS: AnalysisDimension[] = [
  {
    id: 'problem-validation',
    title: '1. Is the Pain Real?',
    description: 'Validate if this is a real, recurring, expensive problem',
    icon: '🔍',
    order: 1,
    canRunParallelWith: [],
  },
  {
    id: 'customer-definition',
    title: '2. Who Is Suffering?',
    description: 'Define the narrow ICP (ideal customer profile)',
    icon: '👥',
    order: 2,
    canRunParallelWith: [],
  },
  {
    id: 'customer-discovery',
    title: '3. Talk Before You Build',
    description: 'Design discovery interview questions',
    icon: '💬',
    order: 3,
    canRunParallelWith: [],
  },
  {
    id: 'market-size',
    title: '4. Market Size',
    description: 'Estimate TAM, SAM, and SOM',
    icon: '📊',
    order: 4,
    canRunParallelWith: [],
  },
  {
    id: 'competition',
    title: '5. Competition',
    description: 'Analyze competitors and your defensibility',
    icon: '⚔️',
    order: 5,
    canRunParallelWith: [],
  },
  {
    id: 'business-model',
    title: '6. Business Model',
    description: 'Design acquisition, pricing, and unit economics',
    icon: '💰',
    order: 6,
    canRunParallelWith: [],
  },
  {
    id: 'mvp-validation',
    title: '7. MVP Test Design',
    description: 'Plan the smallest experiment to validate your riskiest assumption',
    icon: '🧪',
    order: 7,
    canRunParallelWith: [],
  },
  {
    id: 'founder-market-fit',
    title: '8. Founder-Market Fit',
    description: 'Assess why you are the right person to build this',
    icon: '🎯',
    order: 8,
    canRunParallelWith: [],
  },
  {
    id: 'kill-criteria',
    title: '9. Kill Criteria',
    description: 'Define conditions that would make you stop',
    icon: '❌',
    order: 9,
    canRunParallelWith: [],
  },
  {
    id: 'final-checklist',
    title: '10. Final Checklist',
    description: 'Synthesize all findings into a go/no-go decision',
    icon: '✅',
    order: 10,
    canRunParallelWith: [],
  },
]
