/**
 * components/model-config/ProviderSelector.tsx
 *
 * Dropdown to select AI provider (OpenAI, Anthropic, Ollama).
 */

'use client'

import { useModelConfigStore } from '@/stores/modelConfigStore'
import type { AIProvider } from '@/types/model-config'
import { PROVIDER_LABELS, PROVIDER_DEFAULT_MODELS } from '@/types/model-config'

export function ProviderSelector() {
  const config = useModelConfigStore((state) => state.config)
  const setProvider = useModelConfigStore((state) => state.setProvider)
  const setModel = useModelConfigStore((state) => state.setModel)

  const providers: AIProvider[] = ['openai', 'anthropic', 'ollama']

  const handleChangeProvider = (newProvider: AIProvider) => {
    setProvider(newProvider)
    // Auto-switch to that provider's default model
    setModel(PROVIDER_DEFAULT_MODELS[newProvider])
  }

  return (
    <div>
      <label className="block text-sm font-medium mb-2">AI Provider</label>
      <select
        value={config.provider}
        onChange={(e) => handleChangeProvider(e.target.value as AIProvider)}
        className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
      >
        {providers.map((provider) => (
          <option key={provider} value={provider}>
            {PROVIDER_LABELS[provider]}
          </option>
        ))}
      </select>
    </div>
  )
}
