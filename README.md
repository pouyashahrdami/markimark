# MarkiMark 🎯

**AI-powered startup idea validation framework. Bring your own AI key.**

MarkiMark is an open-source alternative to n8n for startup idea analysis. It uses a proven 10-step validation framework powered by AI to help founders test if their startup ideas actually have potential.

- **Bring your own AI** — OpenAI, Anthropic, or local Ollama
- **No data collection** — ideas and results never leave your computer
- **Open source** — MIT license, fully extensible
- **Works offline** — with Ollama, analyze ideas completely locally

![MarkiMark Screenshot](media/screenshot.png)

---

## Quick Start

### Prerequisites
- Node.js 18+ (comes with npm)
- An API key from OpenAI, Anthropic, or a running Ollama instance

### Installation

```bash
git clone https://github.com/pouyashahrdami/markimark.git
cd markimark
npm install
```

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Usage

1. **Configure AI Model**
   - Select provider (OpenAI, Anthropic, Ollama)
   - Paste your API key
   - (Optional) Tune temperature, max tokens, top_p

2. **Describe Your Idea**
   - Paste your startup idea in the textarea
   - Be specific: problem, customer, solution

3. **Run Analysis**
   - Click "🚀 Run Analysis"
   - Watch 10 analysis nodes stream results in real-time

4. **Review & Export**
   - Browse each dimension's analysis
   - Copy to clipboard or download as JSON

---

## The 10 Dimensions

MarkiMark analyzes your startup idea across:

1. **Is the Pain Real?** — Validate the problem
2. **Who Is Suffering?** — Define your ICP (Ideal Customer Profile)
3. **Talk Before You Build** — Design customer discovery
4. **Market Size** — Estimate TAM/SAM/SOM
5. **Competition** — Analyze competitors & defensibility
6. **Business Model** — Acquisition, pricing, unit economics
7. **MVP Test Design** — Plan your riskiest assumption test
8. **Founder-Market Fit** — Why you can win
9. **Kill Criteria** — When to stop
10. **Final Checklist** — Go/No-Go synthesis

---

## Configuration

### OpenAI
```
Provider: OpenAI
API Key: sk-... (from https://platform.openai.com/api-keys)
Model: gpt-4o (recommended) or gpt-4-turbo
```

### Anthropic
```
Provider: Anthropic
API Key: sk-ant-... (from https://console.anthropic.com)
Model: claude-sonnet-4-5 (recommended)
```

### Ollama (Local)
```
Provider: Ollama
Model: llama3.2 (or any Ollama model)
Base URL: http://localhost:11434/v1 (default)

# Start Ollama:
ollama serve
```

---

## Documentation

- **[Architecture](docs/ARCHITECTURE.md)** — System design, data flow, security
- **[API](docs/API.md)** — `POST /api/analyze` endpoint reference
- **[Contributing](docs/CONTRIBUTING.md)** — How to add new dimensions, providers, etc.

---

## Architecture

```
Browser UI (Next.js 16 + React 19)
  ↓
Zustand Store (model config, workflow state, results)
  ↓
Workflow Engine (AsyncGenerator)
  ↓
POST /api/analyze (streaming)
  ↓
Vercel AI SDK (model factory)
  ↓
OpenAI / Anthropic / Ollama API
```

**Key features:**
- No separate backend needed
- Stateless API (keys only in request)
- Streaming responses for real-time feedback
- Extensible: add new dimensions or providers easily

---

## Development

### Project Structure
```
markimark/
├── app/                   # Next.js App Router
├── components/            # React components
├── lib/ai/               # AI logic (prompts, providers, workflow)
├── stores/               # Zustand store
├── types/                # TypeScript type definitions
└── docs/                 # Documentation
```

### Build

```bash
npm run build
npm start
```

### Lint

```bash
npm run lint
```

---

## Deployment

### Vercel (Recommended)
```bash
npm i -g vercel
vercel
```

### Other Platforms
- Netlify
- AWS Lambda
- Docker
- Self-hosted

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#deployment) for details.

---

## Security

- **No storage**: API keys are never saved, only used during requests
- **No telemetry**: MarkiMark doesn't track or collect data
- **User-supplied keys**: Each user brings their own API credentials
- **HTTPS recommended**: For production deployments

---

## Contributing

We welcome contributions! See [CONTRIBUTING.md](docs/CONTRIBUTING.md) for:
- How to add a new analysis dimension
- How to support a new AI provider
- Code style and git workflow
- Testing guidelines

---

## License

MIT — See [LICENSE](LICENSE) for details.

---

## Feedback

- **Found a bug?** Open an [issue](https://github.com/pouyashahrdami/markimark/issues)
- **Have an idea?** Start a [discussion](https://github.com/pouyashahrdami/markimark/discussions)
- **Want to contribute?** See [CONTRIBUTING.md](docs/CONTRIBUTING.md)

---

## Inspired By

- [n8n](https://n8n.io) — The no-code workflow automation platform
- The "How to Know If Your Startup Idea Will Actually Make Money" framework by experienced founders

---

**Built with:**
- [Next.js 16](https://nextjs.org)
- [React 19](https://react.dev)
- [Tailwind CSS 4](https://tailwindcss.com)
- [Vercel AI SDK](https://sdk.vercel.ai)
- [Zustand](https://github.com/pmndrs/zustand)
- [Zod](https://zod.dev)
