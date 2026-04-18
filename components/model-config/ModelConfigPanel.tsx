/**
 * components/model-config/ModelConfigPanel.tsx
 *
 * Sidebar panel where users configure their AI model.
 * - Select provider (OpenAI, Anthropic, Ollama)
 * - Enter API key
 * - Select model
 * - Tune temperature, max tokens, top_p
 */

'use client'

import { ProviderSelector } from './ProviderSelector'
import { ApiKeyInput } from './ApiKeyInput'
import { ModelInput } from './ModelInput'
import { ModelSliders } from './ModelSliders'

export function ModelConfigPanel() {
  return (
    <div className="w-full max-w-sm p-6 bg-background border border-border rounded-lg shadow-sm">
      <h2 className="text-lg font-semibold mb-6">AI Model Configuration</h2>

      <div className="space-y-4">
        {/* Provider Selector */}
        <ProviderSelector />

        {/* API Key Input */}
        <ApiKeyInput />

        {/* Model Selector */}
        <ModelInput />

        {/* Temperature Slider */}
        <ModelSliders />

        {/* Help text */}
        <div className="mt-8 pt-4 border-t border-border text-sm text-muted-foreground">
          <p>
            💡 <strong>Tip:</strong> Bring your own API key. We never store credentials.
          </p>
        </div>
      </div>
    </div>
  )
}
