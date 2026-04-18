/**
 * components/model-config/ApiKeyInput.tsx
 *
 * Masked password input for API key.
 * User types once; we never echo it back.
 */

'use client'

import { useState } from 'react'
import { useModelConfigStore } from '@/stores/modelConfigStore'
import { PROVIDER_LABELS } from '@/types/model-config'

export function ApiKeyInput() {
  const [isVisible, setIsVisible] = useState(false)
  const config = useModelConfigStore((state) => state.config)
  const setApiKey = useModelConfigStore((state) => state.setApiKey)

  const providerLabel = PROVIDER_LABELS[config.provider]

  return (
    <div>
      <label className="block text-sm font-medium mb-2">API Key ({providerLabel})</label>
      <div className="relative">
        <input
          type={isVisible ? 'text' : 'password'}
          value={config.apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="Paste your API key here"
          className="w-full px-3 py-2 pr-10 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <button
          type="button"
          onClick={() => setIsVisible(!isVisible)}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground"
          aria-label={isVisible ? 'Hide API key' : 'Show API key'}
        >
          {isVisible ? '🙈' : '👁️'}
        </button>
      </div>
      <p className="text-xs text-muted-foreground mt-1">
        Your key is never stored. It's only used for the current analysis session.
      </p>
    </div>
  )
}
