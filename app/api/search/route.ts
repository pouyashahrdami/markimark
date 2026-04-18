/**
 * app/api/search/route.ts
 *
 * POST /api/search
 *
 * Runs web searches via the Brave Search API for a list of queries.
 * Returns structured results: title, url, snippet per hit.
 *
 * If braveApiKey is missing, returns {results: [], skipped: true}.
 */

import type { NextRequest } from 'next/server'
import type { SearchQueryResult, SearchHit } from '@/types/analysis'

export const runtime = 'nodejs'
export const maxDuration = 30

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { queries, braveApiKey } = body as {
      queries: string[]
      braveApiKey?: string
    }

    // If no key provided, skip gracefully
    if (!braveApiKey || braveApiKey.trim() === '') {
      return Response.json({ results: [], skipped: true })
    }

    if (!Array.isArray(queries) || queries.length === 0) {
      return Response.json({ results: [], skipped: false })
    }

    // Run all queries in parallel, max 5
    const querySlice = queries.slice(0, 5)

    const searchPromises = querySlice.map(async (query): Promise<SearchQueryResult> => {
      try {
        const url = `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}&count=5`
        const res = await fetch(url, {
          headers: {
            'X-Subscription-Token': braveApiKey,
            'Accept': 'application/json',
          },
        })

        if (!res.ok) {
          console.warn(`[/api/search] Brave returned ${res.status} for query: ${query}`)
          return { query, hits: [] }
        }

        const data = await res.json()

        // Brave Search response shape: { web: { results: [...] } }
        const webResults = data?.web?.results ?? []
        const hits: SearchHit[] = webResults.slice(0, 5).map((r: any) => ({
          title: r.title ?? '',
          url: r.url ?? '',
          snippet: r.description ?? r.extra_snippets?.[0] ?? '',
        }))

        return { query, hits }
      } catch (err) {
        console.warn(`[/api/search] Failed query "${query}":`, err)
        return { query, hits: [] }
      }
    })

    const results = await Promise.all(searchPromises)

    return Response.json({ results, skipped: false })
  } catch (error) {
    console.error('[/api/search] Error:', error)
    const message = error instanceof Error ? error.message : 'Unknown error'
    return Response.json({ error: 'Search failed', message }, { status: 500 })
  }
}
