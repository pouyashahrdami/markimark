'use client'

import { useState } from 'react'
import { useModelConfigStore } from '@/stores/modelConfigStore'
import { PROVIDER_DEFAULT_MODELS, PROVIDER_LABELS, type AIProvider } from '@/types/model-config'

const PROVIDERS: AIProvider[] = ['openai', 'anthropic', 'ollama']

export function ConfigDrawer() {
  const [isOpen, setIsOpen] = useState(false)

  const config = useModelConfigStore((s) => s.config)
  const setProvider = useModelConfigStore((s) => s.setProvider)
  const setApiKey = useModelConfigStore((s) => s.setApiKey)
  const setBraveApiKey = useModelConfigStore((s) => s.setBraveApiKey)
  const setModel = useModelConfigStore((s) => s.setModel)
  const setBaseUrl = useModelConfigStore((s) => s.setBaseUrl)
  const setTemperature = useModelConfigStore((s) => s.setTemperature)
  const setMaxTokens = useModelConfigStore((s) => s.setMaxTokens)

  const hasApiKey = !!config.apiKey
  const hasBrave = !!config.braveApiKey

  return (
    <>
      {/* Gear button */}
      <button
        className="panel btn-hack"
        onClick={() => setIsOpen(true)}
        style={{
          position: 'fixed',
          top: 16,
          right: 16,
          zIndex: 100,
          padding: '10px 14px',
          fontSize: 12,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          border: '1px solid rgba(0,255,65,0.4)',
        }}
        title="Configuration"
      >
        <span style={{ fontSize: 14 }}>⚙</span>
        <span style={{ letterSpacing: '0.1em' }}>CONFIG</span>
        <span style={{
          width: 6, height: 6, borderRadius: '50%',
          background: hasApiKey ? '#00ff41' : '#ff3040',
          boxShadow: hasApiKey ? '0 0 6px #00ff41' : '0 0 6px #ff3040',
        }} />
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            zIndex: 200,
          }}
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Drawer panel */}
      <div
        className="panel animate-slide-in"
        style={{
          position: 'fixed',
          top: 0,
          right: isOpen ? 0 : '-440px',
          bottom: 0,
          width: 400,
          zIndex: 300,
          overflowY: 'auto',
          padding: 0,
          transition: 'right 0.25s ease',
          borderLeft: '1px solid rgba(0,255,65,0.4)',
          borderRadius: 0,
        }}
      >
        {/* Drawer header */}
        <div className="panel-header" style={{ padding: '14px 20px' }}>
          <span style={{ color: '#00ff41' }}>⚙</span>
          <span style={{ color: '#4a7a50', letterSpacing: '0.15em' }}>SYSTEM CONFIGURATION</span>
          <button
            onClick={() => setIsOpen(false)}
            style={{
              marginLeft: 'auto',
              background: 'none',
              border: '1px solid rgba(0,255,65,0.3)',
              color: '#4a7a50',
              cursor: 'pointer',
              fontFamily: 'var(--font-geist-mono, monospace)',
              fontSize: 12,
              padding: '2px 8px',
              borderRadius: 1,
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ padding: '20px 20px', display: 'flex', flexDirection: 'column', gap: 24 }}>

          {/* AI Model Section */}
          <section>
            <div style={{
              fontSize: 10,
              color: '#00ff41',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              marginBottom: 14,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}>
              <span>▶</span> AI MODEL
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Provider */}
              <div>
                <label className="label-hack">Provider</label>
                <select
                  className="select-hack"
                  value={config.provider}
                  onChange={(e) => {
                    const p = e.target.value as AIProvider
                    setProvider(p)
                    setModel(PROVIDER_DEFAULT_MODELS[p])
                  }}
                >
                  {PROVIDERS.map((p) => (
                    <option key={p} value={p}>{PROVIDER_LABELS[p]}</option>
                  ))}
                </select>
              </div>

              {/* API Key */}
              <div>
                <label className="label-hack">
                  API Key
                  {hasApiKey && <span style={{ color: '#00ff41', marginLeft: 8 }}>✓ SET</span>}
                </label>
                <input
                  className="input-hack"
                  type="password"
                  placeholder={config.provider === 'ollama' ? '(not required)' : 'sk-...'}
                  value={config.apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                />
              </div>

              {/* Model */}
              <div>
                <label className="label-hack">Model</label>
                <input
                  className="input-hack"
                  type="text"
                  placeholder={PROVIDER_DEFAULT_MODELS[config.provider]}
                  value={config.model}
                  onChange={(e) => setModel(e.target.value)}
                />
              </div>

              {/* Ollama base URL */}
              {config.provider === 'ollama' && (
                <div>
                  <label className="label-hack">Ollama Base URL</label>
                  <input
                    className="input-hack"
                    type="text"
                    placeholder="http://localhost:11434/v1"
                    value={config.baseUrl ?? ''}
                    onChange={(e) => setBaseUrl(e.target.value)}
                  />
                </div>
              )}

              {/* Temperature */}
              <div>
                <label className="label-hack">Temperature — {config.temperature.toFixed(1)}</label>
                <input
                  type="range"
                  min={0} max={2} step={0.1}
                  value={config.temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  style={{
                    width: '100%',
                    accentColor: '#00ff41',
                    cursor: 'pointer',
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 8, color: '#4a7a50', marginTop: 2 }}>
                  <span>PRECISE (0)</span>
                  <span>CREATIVE (2)</span>
                </div>
              </div>

              {/* Max tokens */}
              <div>
                <label className="label-hack">Max Tokens — {config.maxTokens}</label>
                <input
                  type="range"
                  min={256} max={4096} step={256}
                  value={config.maxTokens}
                  onChange={(e) => setMaxTokens(parseInt(e.target.value))}
                  style={{
                    width: '100%',
                    accentColor: '#00ff41',
                    cursor: 'pointer',
                  }}
                />
              </div>
            </div>
          </section>

          {/* Divider */}
          <div className="neon-divider" />

          {/* Search Section */}
          <section>
            <div style={{
              fontSize: 10,
              color: '#00d4ff',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              marginBottom: 14,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}>
              <span>▶</span> WEB SEARCH (BRAVE)
            </div>

            <div style={{
              padding: '10px 12px',
              background: 'rgba(0,212,255,0.05)',
              border: '1px solid rgba(0,212,255,0.2)',
              borderRadius: 2,
              marginBottom: 12,
              fontSize: 10,
              color: '#4a7a50',
              lineHeight: 1.6,
            }}>
              Optional. When set, each analysis dimension will run
              targeted Brave Search queries before AI analysis —
              grounding results in real web data.
            </div>

            <div>
              <label className="label-hack">
                Brave Search API Key
                {hasBrave && <span style={{ color: '#00d4ff', marginLeft: 8 }}>✓ SET</span>}
              </label>
              <input
                className="input-hack"
                type="password"
                placeholder="BSA..."
                value={config.braveApiKey ?? ''}
                onChange={(e) => setBraveApiKey(e.target.value)}
                autoComplete="off"
                spellCheck={false}
              />
              <div style={{ fontSize: 8, color: '#4a7a50', marginTop: 4, letterSpacing: '0.05em' }}>
                Get a free key at search.brave.com/app
              </div>
            </div>
          </section>

          {/* Divider */}
          <div className="neon-divider" />

          {/* Info */}
          <div style={{
            fontSize: 9,
            color: '#4a7a50',
            lineHeight: 1.6,
            letterSpacing: '0.04em',
          }}>
            Keys are never stored or sent to any server other than the
            selected AI provider / Brave. They live only in browser memory
            for this session.
          </div>
        </div>
      </div>
    </>
  )
}
