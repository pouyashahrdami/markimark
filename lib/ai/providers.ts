/**
 * lib/ai/providers.ts
 *
 * Factory module for creating Vercel AI SDK model instances.
 * Supports OpenAI, Anthropic, and Ollama (via OpenAI-compatible API).
 *
 * This runs server-side only (inside route handlers).
 * API keys are passed in, never stored.
 */

import { createOpenAI } from '@ai-sdk/openai'
import { createAnthropic } from '@ai-sdk/anthropic'
import { LanguageModel } from 'ai'
import type { ModelConfig } from '@/types/model-config'

/**
 * Create a Vercel AI SDK model instance based on the user's configuration.
 *
 * @param config - User's model configuration (provider, API key, model name, etc.)
 * @returns A LanguageModel instance ready to be used with streamText()
 *
 * @throws Error if the provider is unsupported or if required config is missing
 */
export function createModel(config: ModelConfig): LanguageModel {
  const { provider, apiKey, model, baseUrl } = config

  switch (provider) {
    case 'openai': {
      // OpenAI provider adapter
      if (!apiKey) throw new Error('OpenAI API key is required')

      const openai = createOpenAI({ apiKey })
      return openai(model)
    }

    case 'anthropic': {
      // Anthropic provider adapter
      if (!apiKey) throw new Error('Anthropic API key is required')

      const anthropic = createAnthropic({ apiKey })
      return anthropic(model)
    }

    case 'ollama': {
      // Ollama exposes an OpenAI-compatible HTTP API.
      // Create an OpenAI instance pointing to the Ollama server.
      // Ollama ignores the apiKey parameter but SDK requires it.
      if (!model) throw new Error('Ollama model name is required')

      const ollamaBaseUrl = baseUrl ?? 'http://localhost:11434/v1'

      const openai = createOpenAI({
        apiKey: 'ollama', // Ollama does not validate this
        baseURL: ollamaBaseUrl,
      })

      return openai(model)
    }

    default:
      throw new Error(`Unsupported provider: ${provider}`)
  }
}
