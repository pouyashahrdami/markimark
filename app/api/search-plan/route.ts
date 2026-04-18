/**
 * app/api/search-plan/route.ts
 *
 * POST /api/search-plan
 *
 * Given a startup idea and analysis dimension, uses AI to generate
 * 3-5 targeted web search queries for researching that dimension.
 *
 * Uses generateText (not streaming) since the caller needs the full
 * result before proceeding to the search phase.
 */

import { generateText } from 'ai'
import type { NextRequest } from 'next/server'
import { createModel } from '@/lib/ai/providers'
import type { ModelConfig } from '@/types/model-config'

export const runtime = 'nodejs'
export const maxDuration = 30

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { idea, dimensionId, config, priorResults } = body as {
      idea: string
      dimensionId: string
      config: ModelConfig
      priorResults?: Record<string, any>
    }

    if (!idea || !dimensionId || !config?.apiKey) {
      return Response.json(
        { error: 'Missing required fields: idea, dimensionId, config.apiKey' },
        { status: 422 }
      )
    }

    const model = createModel(config)

    // Build a dimension-specific search planning prompt
    const dimensionLabels: Record<string, string> = {
      'problem-validation': 'problem validation — is the pain real and frequent?',
      'customer-definition': 'customer definition — who is the ideal customer profile?',
      'customer-discovery': 'customer discovery — interviews and discovery tactics',
      'market-size': 'market size — TAM, SAM, SOM estimation',
      'competition': 'competitive landscape — direct and indirect competitors',
      'business-model': 'business model — pricing, acquisition, unit economics',
      'mvp-validation': 'MVP validation — minimum viable product testing',
      'founder-market-fit': 'founder-market fit — team credibility and domain expertise',
      'kill-criteria': 'kill criteria — risks that would invalidate the idea',
      'final-checklist': 'final go/no-go checklist and synthesis',
    }

    const dimensionLabel = dimensionLabels[dimensionId] ?? dimensionId

    const priorSummary = priorResults
      ? Object.entries(priorResults)
          .filter(([, v]) => v?.content)
          .map(([k, v]) => `${k}: ${(v.content as string).slice(0, 120)}...`)
          .join('\n')
      : ''

    const prompt = `You are a startup research analyst. A founder has a startup idea:

"${idea}"

You need to research the analysis dimension: **${dimensionLabel}**
${priorSummary ? `\nPrior research context:\n${priorSummary}` : ''}

Generate exactly 4 specific, targeted web search queries that would help thoroughly research this dimension for this specific startup idea. The queries should:
- Be precise and include relevant industry terms from the idea
- Cover different angles (market data, competitors, customer pain, trends)
- Be phrased as a real Google/Brave search query (not a question)
- Be immediately actionable to find real data

Return ONLY a valid JSON array of 4 strings. No explanation. No markdown. Just the JSON array.
Example format: ["query one here", "query two here", "query three here", "query four here"]`

    const result = await generateText({
      model,
      prompt,
      temperature: 0.4,
      maxTokens: 400,
    })

    // Parse the AI response as a JSON array
    let queries: string[] = []
    try {
      const text = result.text.trim()
      // Extract JSON array even if surrounded by extra text
      const match = text.match(/\[[\s\S]*\]/)
      if (match) {
        queries = JSON.parse(match[0])
      } else {
        queries = JSON.parse(text)
      }
      // Ensure it's an array of strings, max 5 items
      queries = queries
        .filter((q) => typeof q === 'string' && q.length > 0)
        .slice(0, 5)
    } catch {
      // Fallback: extract lines that look like queries
      queries = result.text
        .split('\n')
        .map((l) => l.replace(/^[-*"\d.]+\s*/, '').replace(/[",]$/, '').trim())
        .filter((l) => l.length > 5)
        .slice(0, 4)
    }

    if (queries.length === 0) {
      // Last-resort fallback
      queries = [
        `${idea} market size 2024`,
        `${idea} competitors analysis`,
        `${idea} customer pain points`,
        `${dimensionId} startup research`,
      ]
    }

    return Response.json({ queries })
  } catch (error) {
    console.error('[/api/search-plan] Error:', error)
    const message = error instanceof Error ? error.message : 'Unknown error'
    return Response.json({ error: 'Search plan failed', message }, { status: 500 })
  }
}
