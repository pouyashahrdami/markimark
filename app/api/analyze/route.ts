/**
 * app/api/analyze/route.ts
 *
 * POST /api/analyze
 *
 * Streams a single analysis dimension using the Vercel AI SDK.
 * Accepts: idea, dimensionId, model config, prior results
 * Returns: streaming text response
 *
 * API keys are supplied by the client at runtime.
 * Keys are never stored—only used for the duration of the request.
 * This is a security consideration for self-hosted deployments.
 *
 * See docs/API.md for request/response format.
 */

import { streamText } from 'ai'
import type { NextRequest } from 'next/server'
import { createModel } from '@/lib/ai/providers'
import { buildPrompt } from '@/lib/ai/prompts'
import { analyzeRequestSchema } from '@/lib/ai/schema'

/**
 * Configure route handler runtime and timeout.
 * - runtime: 'nodejs' is required for streaming with some providers
 * - maxDuration: 60 seconds for long-running analyses
 */
export const runtime = 'nodejs'
export const maxDuration = 60

/**
 * POST /api/analyze
 *
 * Request body (JSON):
 * {
 *   "idea": "...",
 *   "dimensionId": "problem-validation",
 *   "config": { provider, apiKey, model, temperature, maxTokens, topP },
 *   "priorResults": { ... }  (optional)
 * }
 *
 * Response:
 * - Content-Type: text/event-stream
 * - Streams text chunks as they arrive from the AI model
 */
export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json()
    const parsed = analyzeRequestSchema.safeParse(body)

    if (!parsed.success) {
      // Return validation errors as JSON
      return Response.json(
        {
          error: 'Invalid request',
          details: parsed.error.flatten(),
        },
        { status: 422 }
      )
    }

    const { idea, dimensionId, config, priorResults, searchResults } = parsed.data

    // Create the AI model instance with user-supplied config
    const model = createModel(config)

    // Build the prompt for this dimension (inject web search results if present)
    const { system, user } = buildPrompt(
      dimensionId,
      idea,
      (priorResults ?? {}) as Record<string, any>,
      searchResults ?? []
    )

    // Call streamText with the configured model and prompts
    // This returns a StreamTextResult which we convert to a data stream
    // Note: maxTokens and topP are passed to the model provider via createModel()
    // These parameters are set in the model configuration, not in streamText()
    const result = streamText({
      model,
      system,
      prompt: user,
      temperature: config.temperature,
    })

    // Convert to a text stream response for Vercel AI SDK integration
    // This returns a ReadableStream that the client can consume
    return result.toTextStreamResponse()
  } catch (error) {
    // Log the error for debugging
    console.error('[/api/analyze] Error:', error)

    // Return error response
    const message = error instanceof Error ? error.message : 'Unknown error'
    return Response.json(
      {
        error: 'Analysis failed',
        message,
      },
      { status: 500 }
    )
  }
}
