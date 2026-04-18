/**
 * lib/ai/schema.ts
 *
 * Zod validation schema for the /api/analyze POST request body.
 * Ensures the client sends valid data before we call the AI provider.
 */

import { z } from 'zod'
import type { DimensionId } from '@/types/analysis'

/**
 * Schema for the /api/analyze request body.
 */
export const analyzeRequestSchema = z.object({
  idea: z.string().min(10, 'Idea must be at least 10 characters').max(5000, 'Idea must be under 5000 characters'),

  dimensionId: z.enum([
    'problem-validation',
    'customer-definition',
    'customer-discovery',
    'market-size',
    'competition',
    'business-model',
    'mvp-validation',
    'founder-market-fit',
    'kill-criteria',
    'final-checklist',
  ] as const),

  config: z.object({
    provider: z.enum(['openai', 'anthropic', 'ollama'] as const),
    apiKey: z.string().min(1, 'API key is required'),
    model: z.string().min(1, 'Model name is required'),
    baseUrl: z.string().url().optional(),
    temperature: z.number().min(0).max(2).default(0.7),
    maxTokens: z.number().min(256).max(4096).default(2048),
    topP: z.number().min(0).max(1).default(1.0),
  }),

  priorResults: z
    .record(
      z.string(),
      z.object({
        dimensionId: z.string(),
        content: z.string(),
        isStreaming: z.boolean(),
        error: z.string().nullable(),
        completedAt: z.string().nullable(),
      })
    )
    .optional()
    .default({}),

  searchResults: z
    .array(
      z.object({
        query: z.string(),
        hits: z.array(
          z.object({
            title: z.string(),
            url: z.string(),
            snippet: z.string(),
          })
        ),
      })
    )
    .optional()
    .default([]),
})

/**
 * Inferred type from the schema.
 */
export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>
