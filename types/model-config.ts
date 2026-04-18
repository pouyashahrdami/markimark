/**
 * types/model-config.ts
 *
 * Type definitions for AI provider configuration.
 * Users supply API keys at runtime; keys are never persisted.
 *
 * Supported providers:
 * - OpenAI (gpt-4o, gpt-4-turbo, etc.)
 * - Anthropic (claude-sonnet-4-5, claude-opus-4-1, etc.)
 * - Ollama (local, OpenAI-compatible API)
 */

export type AIProvider = 'openai' | 'anthropic' | 'ollama'

/**
 * ModelConfig represents the user's AI model selection and parameters.
 *
 * @property provider - Which AI service to use
 * @property apiKey - API key for the provider (never stored, only used during a request)
 * @property model - Model identifier (e.g., "gpt-4o", "claude-sonnet-4-5")
 * @property baseUrl - Optional custom base URL for Ollama or OpenAI-compatible services
 * @property temperature - Model "creativity" (0–2, default 0.7)
 * @property maxTokens - Max tokens per response (default 2048)
 * @property topP - Nucleus sampling (0–1, default 1.0)
 */
export interface ModelConfig {
  provider: AIProvider
  apiKey: string
  model: string
  baseUrl?: string
  temperature: number
  maxTokens: number
  topP: number
  braveApiKey?: string
}

/**
 * Default model names per provider.
 * Used to pre-populate the model selector dropdown.
 */
export const PROVIDER_DEFAULT_MODELS: Record<AIProvider, string> = {
  openai: 'gpt-4o',
  anthropic: 'claude-sonnet-4-5',
  ollama: 'llama3.2',
}

/**
 * Human-readable labels for each provider.
 */
export const PROVIDER_LABELS: Record<AIProvider, string> = {
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  ollama: 'Ollama (local)',
}

/**
 * Default configuration.
 * Used as the initial state in the Zustand store.
 */
export const DEFAULT_MODEL_CONFIG: ModelConfig = {
  provider: 'openai',
  apiKey: '',
  model: PROVIDER_DEFAULT_MODELS.openai,
  baseUrl: undefined,
  temperature: 0.7,
  maxTokens: 2048,
  topP: 1.0,
  braveApiKey: '',
}
