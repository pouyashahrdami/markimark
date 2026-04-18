/**
 * components/model-config/ModelSliders.tsx
 *
 * Sliders for tuning model parameters:
 * - Temperature: 0–2 (lower = deterministic, higher = creative)
 * - Max Tokens: 256–4096
 * - Top P: 0–1 (nucleus sampling)
 */

'use client'

import { useModelConfigStore } from '@/stores/modelConfigStore'

export function ModelSliders() {
  const config = useModelConfigStore((state) => state.config)
  const setTemperature = useModelConfigStore((state) => state.setTemperature)
  const setMaxTokens = useModelConfigStore((state) => state.setMaxTokens)
  const setTopP = useModelConfigStore((state) => state.setTopP)

  return (
    <div className="space-y-4 pt-4 border-t border-border">
      {/* Temperature */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="text-sm font-medium">Temperature</label>
          <span className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded">
            {config.temperature.toFixed(1)}
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="2"
          step="0.1"
          value={config.temperature}
          onChange={(e) => setTemperature(parseFloat(e.target.value))}
          className="w-full"
        />
        <p className="text-xs text-muted-foreground mt-1">Lower = focused, Higher = creative</p>
      </div>

      {/* Max Tokens */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="text-sm font-medium">Max Tokens</label>
          <span className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded">
            {config.maxTokens}
          </span>
        </div>
        <input
          type="range"
          min="256"
          max="4096"
          step="256"
          value={config.maxTokens}
          onChange={(e) => setMaxTokens(parseInt(e.target.value))}
          className="w-full"
        />
        <p className="text-xs text-muted-foreground mt-1">Max response length</p>
      </div>

      {/* Top P */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="text-sm font-medium">Top P</label>
          <span className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded">
            {config.topP.toFixed(2)}
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={config.topP}
          onChange={(e) => setTopP(parseFloat(e.target.value))}
          className="w-full"
        />
        <p className="text-xs text-muted-foreground mt-1">Nucleus sampling (1.0 = default)</p>
      </div>
    </div>
  )
}
