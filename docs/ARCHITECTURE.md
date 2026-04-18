# MarkiMark Architecture

## Overview

MarkiMark is an open-source, n8n-inspired AI automation platform for startup idea validation. It combines:

- **Frontend**: Next.js 16 (App Router) + React 19 + Tailwind CSS 4
- **State Management**: Zustand (no Redux/Context boilerplate)
- **AI Integration**: Vercel AI SDK (supports OpenAI, Anthropic, Ollama)
- **No Backend**: Everything runs server-side via Next.js Route Handlers

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         User Browser                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────┐  ┌──────────────────┐  ┌─────────────┐   │
│  │  Model Config    │  │  Workflow        │  │  Results    │   │
│  │  Panel           │  │  Canvas          │  │  Dashboard  │   │
│  │                  │  │                  │  │             │   │
│  │ - Provider       │  │ 10 nodes (n8n    │  │ - Tabs for  │   │
│  │ - API Key        │  │  style)          │  │   each dim  │   │
│  │ - Model name     │  │ - SVG edges      │  │ - Auto-     │   │
│  │ - Temperature    │  │ - Status badges  │  │   scroll    │   │
│  │ - Sliders        │  │                  │  │             │   │
│  └────────┬─────────┘  └────────┬─────────┘  └──────┬──────┘   │
│           │                     │                   │          │
│           └─────────────────────┼───────────────────┘          │
│                                 │                              │
│  Zustand Store                  │                              │
│  ├─ config (ModelConfig)         │                              │
│  ├─ workflowState (nodes/edges)  │                              │
│  └─ analysisSession (results)    │                              │
│                                 │                              │
│           ┌─────────────────────▼───────────────────┐          │
│           │  Workflow Engine (AsyncGenerator)      │          │
│           │  - Iterates 10 dimensions sequentially │          │
│           │  - Dispatches POST to /api/analyze     │          │
│           │  - Reads ReadableStream                │          │
│           │  - Yields events to update UI          │          │
│           └──────────────────┬──────────────────────┘          │
│                              │                                │
│           ┌─────────────────▼──────────────────┐              │
│           │  Analysis Input                    │              │
│           │  ├─ Textarea for startup idea      │              │
│           │  └─ Controls: Run / Stop / Reset   │              │
│           └─────────────────┬──────────────────┘              │
└─────────────────────────────┼──────────────────────────────────┘
                              │ HTTP POST
                              │ { idea, dimensionId, config, priorResults }
                              │
┌─────────────────────────────▼──────────────────────────────────┐
│                      Next.js Server                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│                 POST /api/analyze                              │
│                                                                │
│  1. Validate request (Zod schema)                              │
│  2. Create model instance (providers.ts)                       │
│     - OpenAI SDK                                               │
│     - Anthropic SDK                                            │
│     - Ollama (OpenAI-compatible)                               │
│  3. Build prompt (prompts.ts)                                  │
│     - System: expert advisor instructions                      │
│     - User: dimension-specific question + prior results       │
│  4. Call streamText() with model + config                      │
│  5. Return DataStreamResponse (ReadableStream)                 │
│                                                                │
│  ⚠️  API key passed in request body, never stored            │
│      Stateless: key only lives during request lifetime        │
│                                                                │
└─────────────────────────────────────────────────────────────────┘
                              │ HTTP streaming response
                              │ text chunks
                              │
┌─────────────────────────────▼──────────────────────────────────┐
│                   External AI Services                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐ │
│  │  OpenAI (cloud)  │  │  Anthropic       │  │  Ollama      │ │
│  │  api.openai.com  │  │  (cloud)         │  │  (local or   │ │
│  │                  │  │  api.anthropic.. │  │   remote)    │ │
│  │  gpt-4o, etc.    │  │  claude-sonnet.. │  │  llama3.2..  │ │
│  └──────────────────┘  └──────────────────┘  └──────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow: Running an Analysis

### 1. User Inputs
- **Idea**: Startup idea description (textarea)
- **Config**: Provider, API key, model, temperature, etc. (sidebar)
- **Action**: Clicks "Run Analysis"

### 2. Workflow Initialization
```javascript
startSession(idea)  // Zustand: init results, set isRunning=true
setWorkflowRunning(true)
```

### 3. Sequential Dimension Analysis
For each of the 10 dimensions:

```
START (dimension 1: Problem Validation)
  ↓
setNodeStatus(dimensionId, 'running')
  ↓
POST /api/analyze {
  idea: "...",
  dimensionId: "problem-validation",
  config: { provider, apiKey, model, temperature, ... },
  priorResults: {}  // empty for first dimension
}
  ↓
Server: streamText(model, system_prompt, user_prompt, config)
  ↓
Client: Reads ReadableStream, yields chunks
  ↓
updateDimensionResult(dimensionId, chunk)  // Zustand updates
  ↓
ResultCard re-renders with new content
  ↓
COMPLETE (dimension 1)
  ↓
priorResults now includes dimension 1's full result
  ↓
START (dimension 2: Customer Definition)
  ... (repeat with priorResults from all prior dimensions)
```

### 4. Result Accumulation
Each dimension receives prior results as JSON context:

```json
{
  "problem-validation": {
    "content": "Full analysis text...",
    "isStreaming": false,
    "error": null
  },
  "customer-definition": {
    "content": "...",
    "isStreaming": true,
    "error": null
  }
}
```

This allows later dimensions (e.g., Final Checklist) to synthesize all prior analysis.

### 5. Completion
After all dimensions complete:

```javascript
completeSession()  // set isRunning=false
```

User can now:
- Export results as JSON or copy to clipboard
- Start a new analysis
- Modify idea and re-run

---

## File Organization

### `/types`
Centralized TypeScript types:
- `model-config.ts` — AI provider + settings
- `workflow.ts` — nodes, edges, workflow state
- `analysis.ts` — dimensions, results, sessions

### `/stores`
- `modelConfigStore.ts` — Zustand store (config + workflow + results)

### `/lib/ai`
Core AI logic (server-side only):
- `providers.ts` — Factory to create Vercel AI SDK model instances
- `prompts.ts` — 10 dimension prompt templates
- `schema.ts` — Zod validation for API request
- `workflow-engine.ts` — AsyncGenerator for client-side orchestration

### `/components`
React components organized by feature:
- `providers/` — Zustand context wrapper
- `model-config/` — Config sidebar (provider, API key, sliders)
- `workflow/` — n8n-style canvas (nodes, edges, status)
- `analysis/` — Idea input & controls
- `results/` — Dashboard, cards, streaming text, export
- `ui/` — App header

### `/app`
Next.js App Router:
- `page.tsx` — Main 3-panel layout
- `layout.tsx` — Root layout + metadata
- `globals.css` — Tailwind + design system
- `api/analyze/route.ts` — Streaming endpoint

---

## Security Model

### API Keys
- **User-supplied**: Each user brings their own API key at runtime
- **Never stored**: Keys only exist in memory during a request
- **Passed in request body**: Not a header (intentional for transparency)
- **Stateless**: No database, no session storage

### Self-Hosted Deployments
If deploying MarkiMark on your own infrastructure:
1. API keys travel in POST body → use HTTPS/TLS
2. Consider deploying behind a firewall or authentication gateway
3. Never expose `/api/analyze` to untrusted networks

### No Data Collection
- MarkiMark does not collect analytics
- No tracking, no telemetry
- Ideas and results are never sent anywhere except to the user's chosen AI provider

---

## Extensibility

### Adding a New Analysis Dimension

1. Add to `types/analysis.ts`:
   ```typescript
   type DimensionId = '...' | 'my-new-dimension'

   export const ANALYSIS_DIMENSIONS = [
     ...
     {
       id: 'my-new-dimension',
       title: '11. My New Dimension',
       order: 11,
       ...
     }
   ]
   ```

2. Add prompt to `lib/ai/prompts.ts`:
   ```typescript
   case 'my-new-dimension':
     return { system: '...', user: '...' }
   ```

3. Workflow engine automatically picks it up — no other code needed.

### Adding a New AI Provider

1. Install SDK (e.g., `npm install @ai-sdk/cohere`)
2. Update `lib/ai/providers.ts`:
   ```typescript
   case 'cohere':
     const cohere = createCohere({ apiKey: config.apiKey })
     return cohere(config.model)
   ```
3. Add to `types/model-config.ts` type definitions
4. Add UI in `components/model-config/ProviderSelector.tsx`

---

## Performance Considerations

### Streaming
- AI responses stream to the client in real time (no waiting for full completion)
- Zustand updates are atomic (one per chunk)
- React re-renders are batched by React 19

### Bundle Size
- No external canvas library (custom SVG)
- Zustand is tiny (~2KB)
- Vercel AI SDK is ~5KB

### Optimization Ideas (Post-MVP)
- Memoize components with `React.memo`
- Code-split dimension analyzers
- Cache prompts in localStorage
- Add a Python backend for on-premise LLM inference

---

## Testing

### Unit Tests
- Prompt building: ensure variables interpolate correctly
- Zod validation: test invalid request bodies
- Store logic: test state transitions

### E2E Tests (Playwright / Cypress)
1. Load page
2. Enter API key + startup idea
3. Click Run
4. Verify workflow nodes transition through statuses
5. Verify results appear in order
6. Test export (JSON, copy to clipboard)

### Manual Testing
1. Test with OpenAI, Anthropic, Ollama
2. Test with partial results (e.g., stop analysis midway)
3. Test error cases (invalid API key, network timeout)

---

## Deployment

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Other Platforms
- Netlify (limited: no Node.js streaming)
- AWS Lambda (with proper timeout config)
- Docker (self-hosted)

### Environment Variables
None needed at deploy time (user supplies API key at runtime).

Optional for production:
- `NEXT_PUBLIC_BASE_URL` — for absolute URLs in exports
- Rate limiting config (if behind a gateway)
