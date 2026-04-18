/**
 * stores/modelConfigStore.ts
 *
 * Zustand store for managing:
 * 1. AI model configuration (provider, API key, temperature, etc.)
 * 2. Workflow execution state (which nodes are running, completed, etc.)
 * 3. Analysis results accumulation
 *
 * API keys are NOT persisted. They are only held in memory during a session.
 * Use `zustand/middleware/persist` with custom serializer to exclude apiKey if persistence is added later.
 *
 * This is a plain module — not a Client Component.
 * The ModelConfigProvider wraps the tree with 'use client'.
 */

import { create } from 'zustand'
import type { ModelConfig, AIProvider } from '@/types/model-config'
import { DEFAULT_MODEL_CONFIG } from '@/types/model-config'
import type { WorkflowState, NodeStatus } from '@/types/workflow'
import type { DimensionId, DimensionResult, AnalysisSession, SearchQueryResult } from '@/types/analysis'
import { ANALYSIS_DIMENSIONS } from '@/types/analysis'

/**
 * Store state interface.
 */
export interface ModelConfigStoreState {
  // Model configuration
  config: ModelConfig

  // Workflow execution state
  workflowState: WorkflowState
  analysisSession: AnalysisSession | null

  // Per-dimension search data
  searchData: Record<string, { queries: string[]; results: SearchQueryResult[] }>

  // Selected dimension for results panel
  selectedDimensionId: DimensionId | null

  // Config setters
  setProvider: (provider: AIProvider) => void
  setApiKey: (key: string) => void
  setBraveApiKey: (key: string) => void
  setModel: (model: string) => void
  setBaseUrl: (url: string) => void
  setTemperature: (value: number) => void
  setMaxTokens: (value: number) => void
  setTopP: (value: number) => void

  // Workflow state management
  setNodeStatus: (nodeId: string, status: NodeStatus) => void
  setActiveNodeId: (nodeId: string | null) => void
  setWorkflowRunning: (isRunning: boolean) => void
  resetWorkflow: () => void

  // Analysis session management
  startSession: (idea: string) => void
  updateDimensionResult: (dimensionId: DimensionId, content: string, isStreaming: boolean) => void
  setDimensionSearchData: (dimensionId: DimensionId, queries: string[], results: SearchQueryResult[]) => void
  completeSession: () => void
  clearSession: () => void

  // UI state
  setSelectedDimension: (dimensionId: DimensionId | null) => void

  // Reset all
  reset: () => void
}

/**
 * Initialize workflow state with all 10 dimensions.
 */
function initializeWorkflowState(): WorkflowState {
  const nodes = ANALYSIS_DIMENSIONS.map((dim, idx) => ({
    id: dim.id,
    label: dim.title,
    description: dim.description,
    status: 'idle' as NodeStatus,
    position: {
      // Two-column layout: columns 0–4 on left, 5–9 on right
      x: idx < 5 ? 100 : 500,
      y: (idx % 5) * 160 + 100,
    },
    dependsOn: idx > 0 ? [ANALYSIS_DIMENSIONS[idx - 1].id] : [],
  }))

  // Edges follow sequential execution (each node depends on the previous)
  const edges = nodes.slice(1).map((node) => ({
    fromId: node.dependsOn[0],
    toId: node.id,
  }))

  return {
    nodes,
    edges,
    isRunning: false,
    activeNodeId: null,
  }
}

/**
 * Initialize analysis session with empty results for all dimensions.
 */
function initializeSession(idea: string): AnalysisSession {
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

  return {
    idea,
    startedAt: new Date(),
    results,
  }
}

/**
 * Create and export the Zustand store.
 */
export const useModelConfigStore = create<ModelConfigStoreState>((set) => ({
  // Initial state
  config: DEFAULT_MODEL_CONFIG,
  workflowState: initializeWorkflowState(),
  analysisSession: null,
  searchData: {},
  selectedDimensionId: null,

  // Config setters
  setProvider: (provider) =>
    set((state) => ({
      config: { ...state.config, provider },
    })),

  setApiKey: (apiKey) =>
    set((state) => ({
      config: { ...state.config, apiKey },
    })),

  setBraveApiKey: (braveApiKey) =>
    set((state) => ({
      config: { ...state.config, braveApiKey },
    })),

  setModel: (model) =>
    set((state) => ({
      config: { ...state.config, model },
    })),

  setBaseUrl: (baseUrl) =>
    set((state) => ({
      config: { ...state.config, baseUrl: baseUrl || undefined },
    })),

  setTemperature: (temperature) =>
    set((state) => ({
      config: { ...state.config, temperature: Math.max(0, Math.min(2, temperature)) },
    })),

  setMaxTokens: (maxTokens) =>
    set((state) => ({
      config: { ...state.config, maxTokens: Math.max(256, Math.min(4096, maxTokens)) },
    })),

  setTopP: (topP) =>
    set((state) => ({
      config: { ...state.config, topP: Math.max(0, Math.min(1, topP)) },
    })),

  // Workflow state management
  setNodeStatus: (nodeId, status) =>
    set((state) => ({
      workflowState: {
        ...state.workflowState,
        nodes: state.workflowState.nodes.map((node) =>
          node.id === nodeId ? { ...node, status } : node
        ),
      },
    })),

  setActiveNodeId: (activeNodeId) =>
    set((state) => ({
      workflowState: {
        ...state.workflowState,
        activeNodeId,
      },
    })),

  setWorkflowRunning: (isRunning) =>
    set((state) => ({
      workflowState: {
        ...state.workflowState,
        isRunning,
      },
    })),

  resetWorkflow: () =>
    set(() => ({
      workflowState: initializeWorkflowState(),
    })),

  // Analysis session management
  startSession: (idea) =>
    set((state) => ({
      analysisSession: initializeSession(idea),
      workflowState: {
        ...state.workflowState,
        isRunning: true,
        activeNodeId: ANALYSIS_DIMENSIONS[0].id,
      },
    })),

  updateDimensionResult: (dimensionId, content, isStreaming) =>
    set((state) => {
      if (!state.analysisSession) return state

      return {
        analysisSession: {
          ...state.analysisSession,
          results: {
            ...state.analysisSession.results,
            [dimensionId]: {
              ...state.analysisSession.results[dimensionId],
              content,
              isStreaming,
              completedAt: !isStreaming ? new Date() : null,
            },
          },
        },
      }
    }),

  setDimensionSearchData: (dimensionId, queries, results) =>
    set((state) => ({
      searchData: {
        ...state.searchData,
        [dimensionId]: { queries, results },
      },
    })),

  completeSession: () =>
    set((state) => ({
      workflowState: {
        ...state.workflowState,
        isRunning: false,
        activeNodeId: null,
      },
    })),

  clearSession: () =>
    set(() => ({
      analysisSession: null,
      workflowState: initializeWorkflowState(),
      searchData: {},
    })),

  // UI state
  setSelectedDimension: (selectedDimensionId) =>
    set(() => ({ selectedDimensionId })),

  // Reset everything
  reset: () =>
    set(() => ({
      config: DEFAULT_MODEL_CONFIG,
      workflowState: initializeWorkflowState(),
      analysisSession: null,
      searchData: {},
      selectedDimensionId: null,
    })),
}))
