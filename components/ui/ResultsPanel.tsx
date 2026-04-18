'use client'

import { useModelConfigStore } from '@/stores/modelConfigStore'
import { ANALYSIS_DIMENSIONS } from '@/types/analysis'

export function ResultsPanel() {
  const selectedDimensionId = useModelConfigStore((s) => s.selectedDimensionId)
  const setSelectedDimension = useModelConfigStore((s) => s.setSelectedDimension)
  const analysisSession = useModelConfigStore((s) => s.analysisSession)
  const searchData = useModelConfigStore((s) => s.searchData)

  const isOpen = !!selectedDimensionId

  const dimension = selectedDimensionId
    ? ANALYSIS_DIMENSIONS.find((d) => d.id === selectedDimensionId)
    : null

  const result = selectedDimensionId && analysisSession
    ? analysisSession.results[selectedDimensionId]
    : null

  const dimSearch = selectedDimensionId ? searchData[selectedDimensionId] : null

  return (
    <div
      className="panel"
      style={{
        position: 'fixed',
        top: 0,
        right: isOpen ? 0 : '-540px',
        bottom: 0,
        width: 520,
        zIndex: 150,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        transition: 'right 0.28s ease',
        borderLeft: '1px solid rgba(0,255,65,0.4)',
        borderRadius: 0,
      }}
    >
      {/* Header */}
      <div className="panel-header" style={{ padding: '14px 18px', flexShrink: 0 }}>
        <span style={{ color: '#00ff41', fontSize: 12 }}>{dimension?.icon ?? '◈'}</span>
        <span style={{ color: '#4a7a50', letterSpacing: '0.12em', flex: 1 }}>
          {dimension?.title?.toUpperCase() ?? 'DIMENSION ANALYSIS'}
        </span>
        <button
          onClick={() => setSelectedDimension(null)}
          style={{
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

      {/* Scrollable body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* Status indicator */}
        {result && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 6, height: 6, borderRadius: '50%',
              background: result.isStreaming ? '#9d4edd' : result.error ? '#ff3040' : result.content ? '#00ff41' : '#4a7a50',
              boxShadow: result.isStreaming ? '0 0 8px #9d4edd' : result.content ? '0 0 8px #00ff41' : 'none',
              animation: result.isStreaming ? 'blink 0.8s step-end infinite' : 'none',
            }} />
            <span style={{ fontSize: 10, color: '#4a7a50', letterSpacing: '0.1em' }}>
              {result.isStreaming ? 'STREAMING...' : result.error ? 'ERROR' : result.content ? 'COMPLETE' : 'PENDING'}
            </span>
          </div>
        )}

        {/* Web Search Intel */}
        {dimSearch && dimSearch.queries.length > 0 && (
          <section>
            <div style={{
              fontSize: 9,
              color: '#00d4ff',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              marginBottom: 10,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}>
              <span>◈</span> SEARCH INTEL
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {dimSearch.queries.map((query, qi) => {
                const qResults = dimSearch.results?.[qi]?.hits ?? []
                return (
                  <div
                    key={qi}
                    style={{
                      background: 'rgba(0,12,16,0.9)',
                      border: '1px solid rgba(0,212,255,0.2)',
                      borderRadius: 2,
                      padding: '10px 12px',
                    }}
                  >
                    {/* Query */}
                    <div style={{
                      fontSize: 10,
                      color: '#00d4ff',
                      marginBottom: 6,
                      fontStyle: 'italic',
                    }}>
                      &ldquo;{query}&rdquo;
                    </div>

                    {/* Results */}
                    {qResults.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {qResults.map((hit, ri) => {
                          let domain = hit.url
                          try { domain = new URL(hit.url).hostname } catch {}
                          return (
                            <div key={ri} style={{ paddingLeft: 10, borderLeft: '1px solid rgba(0,255,65,0.2)' }}>
                              <a
                                href={hit.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  fontSize: 10,
                                  color: '#d4f7d4',
                                  textDecoration: 'none',
                                  display: 'block',
                                  marginBottom: 2,
                                }}
                              >
                                {hit.title}
                              </a>
                              <div style={{ fontSize: 8, color: '#00a829', marginBottom: 2 }}>{domain}</div>
                              {hit.snippet && (
                                <div style={{ fontSize: 9, color: '#4a7a50', lineHeight: 1.4 }}>
                                  {hit.snippet.slice(0, 150)}
                                  {hit.snippet.length > 150 ? '...' : ''}
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <div style={{ fontSize: 9, color: '#4a7a50', fontStyle: 'italic' }}>
                        No results / Brave API key not set
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* AI Analysis Output */}
        {result && (result.content || result.isStreaming || result.error) && (
          <section>
            <div style={{
              fontSize: 9,
              color: '#9d4edd',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              marginBottom: 10,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}>
              <span style={{ animation: result.isStreaming ? 'blink 0.8s step-end infinite' : 'none' }}>▶</span>
              AI ANALYSIS
            </div>

            {result.error ? (
              <div style={{
                padding: '12px 14px',
                background: 'rgba(255,48,64,0.06)',
                border: '1px solid rgba(255,48,64,0.3)',
                borderRadius: 2,
                fontSize: 11,
                color: '#ff3040',
              }}>
                ERROR: {result.error}
              </div>
            ) : (
              <div
                className="markdown-content"
                style={{
                  fontSize: 11,
                  background: 'rgba(0,4,0,0.6)',
                  border: '1px solid rgba(0,255,65,0.12)',
                  borderRadius: 2,
                  padding: '12px 14px',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                }}
              >
                {result.content || ' '}
                {result.isStreaming && (
                  <span className="animate-blink" style={{ color: '#00ff41' }}>▌</span>
                )}
              </div>
            )}
          </section>
        )}

        {/* Empty state */}
        {(!result || (!result.content && !result.isStreaming && !result.error)) && !dimSearch && (
          <div style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: 12,
            color: '#4a7a50',
            fontSize: 11,
            letterSpacing: '0.08em',
          }}>
            <div style={{ fontSize: 24, opacity: 0.4 }}>◈</div>
            <div>AWAITING ANALYSIS</div>
            <div style={{ fontSize: 9, textAlign: 'center', lineHeight: 1.6, maxWidth: 240 }}>
              Run the workflow to see AI analysis and web search intel for this dimension.
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
