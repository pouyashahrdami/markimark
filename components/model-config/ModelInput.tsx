/**
 * components/model-config/ModelInput.tsx
 *
 * Text input for model name/ID.
 * Examples: "gpt-4o", "claude-sonnet-4-5", "llama3.2"
 */

'use client'

import { useModelConfigStore } from '@/stores/modelConfigStore'

export function ModelInput() {
  const config = useModelConfigStore((state) => state.config)
  const setModel = useModelConfigStore((state) => state.setModel)

  return (
    <div>
      <label className="block text-sm font-medium mb-2">Model</label>
      <input
        type="text"
        value={config.model}
        onChange={(e) => setModel(e.target.value)}
        placeholder="e.g., gpt-4o"
        className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
      />
    </div>
  )
}
