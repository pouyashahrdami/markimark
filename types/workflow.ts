/**
 * types/workflow.ts
 *
 * Type definitions for the n8n-like workflow canvas.
 * Nodes represent the 10 analysis dimensions.
 * Edges represent dependencies between nodes.
 * Workflow state tracks execution progress.
 */

/**
 * Possible states a node can be in during analysis.
 */
export type NodeStatus = 'idle' | 'queued' | 'running' | 'complete' | 'error' | 'skipped'

/**
 * WorkflowNode represents a single analysis dimension step on the canvas.
 *
 * @property id - Unique identifier (matches DimensionId)
 * @property label - Display name (e.g., "Is the Pain Real?")
 * @property description - Short description of what this step does
 * @property status - Current execution state
 * @property position - Canvas coordinates for rendering
 * @property dependsOn - Array of node IDs that must complete before this node runs
 */
export interface WorkflowNode {
  id: string
  label: string
  description: string
  status: NodeStatus
  position: { x: number; y: number }
  dependsOn: string[]
}

/**
 * WorkflowEdge represents a visual connection (dependency) between two nodes.
 */
export interface WorkflowEdge {
  fromId: string
  toId: string
}

/**
 * WorkflowState represents the current state of the analysis workflow.
 * Tracks node statuses, which nodes are executing, and overall execution progress.
 *
 * @property nodes - Array of all analysis dimension nodes
 * @property edges - Array of dependency edges
 * @property isRunning - True while analysis is in progress
 * @property activeNodeId - ID of the node currently executing (null if idle)
 */
export interface WorkflowState {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  isRunning: boolean
  activeNodeId: string | null
}
