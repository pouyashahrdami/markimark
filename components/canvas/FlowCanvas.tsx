'use client'

import { useEffect, useMemo, useCallback } from 'react'
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { useModelConfigStore } from '@/stores/modelConfigStore'
import { ANALYSIS_DIMENSIONS } from '@/types/analysis'
import { IdeaNode } from './nodes/IdeaNode'
import { DimensionNode } from './nodes/DimensionNode'
import { SearchQueryNode } from './nodes/SearchQueryNode'
import { SearchResultNode } from './nodes/SearchResultNode'
import { VerdictNode } from './nodes/VerdictNode'

const nodeTypes = {
  ideaNode: IdeaNode,
  dimensionNode: DimensionNode,
  searchQueryNode: SearchQueryNode,
  searchResultNode: SearchResultNode,
  verdictNode: VerdictNode,
}

// Layout constants
const IDEA_X = 0
const IDEA_Y = 0
const DIM_X = -130
const DIM_Y_START = 200
const DIM_Y_GAP = 220
const QUERY_X_OFFSET = 300
const QUERY_Y_GAP = 90
const RESULT_X_OFFSET = 220
const RESULT_Y_GAP = 70
const VERDICT_X = -130
const VERDICT_Y_OFFSET = 240

function FlowCanvasInner() {
  const workflowState = useModelConfigStore((s) => s.workflowState)
  const analysisSession = useModelConfigStore((s) => s.analysisSession)
  const searchData = useModelConfigStore((s) => s.searchData)

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])

  // Derive node status for each dimension (combining workflow + new search statuses)
  const dimensionStatuses = useMemo(() => {
    const map: Record<string, string> = {}
    for (const node of workflowState.nodes) {
      map[node.id] = node.status
    }
    return map
  }, [workflowState.nodes])

  // Build the full node+edge graph from current state
  const buildGraph = useCallback(() => {
    const idea = analysisSession?.idea ?? ''
    const newNodes: Node[] = []
    const newEdges: Edge[] = []

    // ── Idea node ──────────────────────────────────────────────────────
    newNodes.push({
      id: 'idea',
      type: 'ideaNode',
      position: { x: IDEA_X, y: IDEA_Y },
      data: { idea },
      draggable: true,
    })

    // ── Dimension nodes ────────────────────────────────────────────────
    ANALYSIS_DIMENSIONS.forEach((dim, i) => {
      const dimY = DIM_Y_START + i * DIM_Y_GAP
      const dimNodeId = `dim-${dim.id}`
      const status = dimensionStatuses[dim.id] ?? 'idle'

      newNodes.push({
        id: dimNodeId,
        type: 'dimensionNode',
        position: { x: DIM_X, y: dimY },
        data: {
          dimensionId: dim.id,
          title: dim.title,
          description: dim.description,
          icon: dim.icon,
          status,
        },
        draggable: true,
      })

      // Edge: idea → first dimension, then dim → next dim
      if (i === 0) {
        newEdges.push({
          id: `e-idea-${dimNodeId}`,
          source: 'idea',
          target: dimNodeId,
          animated: true,
          style: { stroke: '#00ff41', strokeWidth: 1.5 },
        })
      } else {
        const prevDimId = `dim-${ANALYSIS_DIMENSIONS[i - 1].id}`
        newEdges.push({
          id: `e-${prevDimId}-${dimNodeId}`,
          source: prevDimId,
          target: dimNodeId,
          animated: status !== 'idle',
          style: {
            stroke: status === 'complete' ? '#00ff41' : status === 'error' ? '#ff3040' : '#4a7a50',
            strokeWidth: 1.5,
          },
        })
      }

      // ── Search query + result nodes for this dimension ──────────────
      const dimSearch = searchData[dim.id]
      if (dimSearch?.queries?.length) {
        dimSearch.queries.forEach((query, qi) => {
          const queryNodeId = `sq-${dim.id}-${qi}`
          const queryY = dimY + qi * QUERY_Y_GAP - ((dimSearch.queries.length - 1) * QUERY_Y_GAP) / 2
          const queryX = DIM_X + QUERY_X_OFFSET

          newNodes.push({
            id: queryNodeId,
            type: 'searchQueryNode',
            position: { x: queryX, y: queryY },
            data: { query, index: qi },
            draggable: true,
          })

          newEdges.push({
            id: `e-${dimNodeId}-${queryNodeId}`,
            source: dimNodeId,
            target: queryNodeId,
            animated: true,
            style: { stroke: '#00d4ff', strokeWidth: 1, strokeDasharray: '4 3' },
          })

          // Search results for this query
          const queryResults = dimSearch.results?.[qi]?.hits ?? []
          queryResults.slice(0, 3).forEach((hit, ri) => {
            const resultNodeId = `sr-${dim.id}-${qi}-${ri}`
            const resultX = queryX + RESULT_X_OFFSET
            const resultY = queryY + ri * RESULT_Y_GAP - ((queryResults.length - 1) * RESULT_Y_GAP) / 2

            newNodes.push({
              id: resultNodeId,
              type: 'searchResultNode',
              position: { x: resultX, y: resultY },
              data: { title: hit.title, url: hit.url, snippet: hit.snippet },
              draggable: true,
            })

            newEdges.push({
              id: `e-${queryNodeId}-${resultNodeId}`,
              source: queryNodeId,
              target: resultNodeId,
              animated: false,
              style: { stroke: '#00ff41', strokeWidth: 1, opacity: 0.4 },
            })
          })
        })
      }
    })

    // ── Verdict node ───────────────────────────────────────────────────
    const lastDimY = DIM_Y_START + (ANALYSIS_DIMENSIONS.length - 1) * DIM_Y_GAP
    const verdictY = lastDimY + VERDICT_Y_OFFSET
    const lastDimComplete = dimensionStatuses['final-checklist'] === 'complete'
    const lastDimError = dimensionStatuses['final-checklist'] === 'error'

    // Try to extract verdict from final-checklist result
    let verdict: 'go' | 'no-go' | 'pending' = 'pending'
    const finalContent = analysisSession?.results['final-checklist']?.content ?? ''
    if (lastDimComplete) {
      const goMatch = /\bGO\b/i.test(finalContent) && !/NO.GO/i.test(finalContent)
      const noGoMatch = /NO.GO/i.test(finalContent)
      if (noGoMatch) verdict = 'no-go'
      else if (goMatch) verdict = 'go'
    }
    if (lastDimError) verdict = 'no-go'

    newNodes.push({
      id: 'verdict',
      type: 'verdictNode',
      position: { x: VERDICT_X, y: verdictY },
      data: { verdict },
      draggable: true,
    })

    const lastDimNodeId = `dim-${ANALYSIS_DIMENSIONS[ANALYSIS_DIMENSIONS.length - 1].id}`
    newEdges.push({
      id: 'e-final-verdict',
      source: lastDimNodeId,
      target: 'verdict',
      animated: lastDimComplete,
      style: {
        stroke: lastDimComplete ? '#00ff41' : '#4a7a50',
        strokeWidth: lastDimComplete ? 2 : 1.5,
      },
    })

    return { newNodes, newEdges }
  }, [analysisSession, dimensionStatuses, searchData])

  useEffect(() => {
    const { newNodes, newEdges } = buildGraph()
    setNodes(newNodes)
    setEdges(newEdges)
  }, [buildGraph, setNodes, setEdges])

  return (
    <div style={{ width: '100%', height: '100%', background: 'transparent' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.15, maxZoom: 1.2 }}
        minZoom={0.05}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
        style={{ background: 'transparent' }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={28}
          size={1}
          color="rgba(0,255,65,0.12)"
          style={{ background: 'transparent' }}
        />
        <Controls
          style={{ bottom: 24, left: 24 }}
          showInteractive={false}
        />
        <MiniMap
          style={{ bottom: 24, right: 24 }}
          maskColor="rgba(0,0,0,0.8)"
          nodeColor={(node) => {
            if (node.type === 'ideaNode') return 'rgba(0,255,65,0.6)'
            if (node.type === 'dimensionNode') return 'rgba(0,255,65,0.4)'
            if (node.type === 'searchQueryNode') return 'rgba(0,212,255,0.4)'
            if (node.type === 'searchResultNode') return 'rgba(0,255,65,0.2)'
            if (node.type === 'verdictNode') return 'rgba(255,255,255,0.3)'
            return 'rgba(74,122,80,0.4)'
          }}
        />
      </ReactFlow>
    </div>
  )
}

export function FlowCanvas() {
  return (
    <ReactFlowProvider>
      <FlowCanvasInner />
    </ReactFlowProvider>
  )
}
