# MarkiMark Project Overview

## What is MarkiMark?

**MarkiMark** is an open-source, n8n-inspired AI automation platform designed to help startup founders validate their ideas before building. It combines a proven 10-step startup validation framework with AI-powered analysis, allowing users to bring their own AI models and get instant feedback on their startup ideas.

---

## The Problem We're Solving

Most startup founders jump straight to building without validating whether their idea has real potential. They ask:
- "Is this pain real?"
- "Who actually has this problem?"
- "Can I make money from this?"
- "Why would anyone use my product?"

These are fundamental questions—but founders often answer them poorly or skip them entirely, leading to wasted time and money on ideas that don't have product-market fit.

**MarkiMark** provides a structured, AI-powered framework to rigorously evaluate startup ideas based on real business validation principles.

---

## How It Works

1. **User brings their AI** — OpenAI API key, Anthropic key, or local Ollama instance
2. **User enters startup idea** — Clear description of the problem, customer, and solution
3. **AI runs 10-step analysis** — Streams real-time feedback on each validation dimension
4. **Results dashboard** — Browse analysis, export as JSON, or copy to clipboard

---

## The 10 Analysis Dimensions

The framework is based on the proven startup validation methodology:

| # | Dimension | What It Validates |
|---|-----------|------------------|
| 1 | **Is the Pain Real?** | Is this a frequent, expensive, painful problem? |
| 2 | **Who Is Suffering?** | Define your ideal customer profile (ICP) |
| 3 | **Talk Before You Build** | Design customer discovery interview questions |
| 4 | **Market Size** | Estimate TAM, SAM, SOM |
| 5 | **Competition** | Who else is solving this? Why can you win? |
| 6 | **Business Model** | How will you acquire, price, and monetize? |
| 7 | **MVP Validation** | What's the smallest test to validate your riskiest assumption? |
| 8 | **Founder-Market Fit** | Why are you the right person to build this? |
| 9 | **Kill Criteria** | What conditions would make you stop? |
| 10 | **Final Checklist** | Go/No-Go synthesis based on all 9 prior dimensions |

---

## Why MarkiMark is Different

### vs. ChatGPT
- **Structured framework** — Not just "ask the AI"; follows a proven validation method
- **One idea, one report** — Focused analysis, not scattered conversations
- **Sequential context** — Later dimensions get earlier results as context
- **n8n-style UX** — Visual workflow canvas shows progress

### vs. Paid Startup Validation Tools
- **Open source** — No vendor lock-in, free forever
- **Bring your own AI** — Use OpenAI, Anthropic, Ollama—your choice
- **No data collection** — Ideas never leave your computer
- **Extensible** — Add new dimensions, new providers, customize prompts

### vs. Spreadsheets/Google Docs
- **AI-powered** — Get insights, not just lists
- **Structured output** — Markdown, JSON, exportable
- **Real-time streaming** — See results as they arrive
- **Professional-grade** — Looks and feels like production software

---

## Tech Stack

**Frontend:**
- Next.js 16 (App Router)
- React 19
- Tailwind CSS 4
- Zustand (state management)

**Backend:**
- Next.js Route Handlers (no separate backend needed)
- Vercel AI SDK (multi-provider AI support)

**Styling:**
- Custom CSS design system
- Responsive 3-panel layout
- Dark mode support

**AI Providers:**
- OpenAI (gpt-4o, gpt-4-turbo, etc.)
- Anthropic (claude-sonnet-4-5, claude-opus, etc.)
- Ollama (local/self-hosted)

---

## Key Features

### ✅ Implemented (MVP)
- Model configuration panel (provider, API key, temperature, etc.)
- n8n-style workflow canvas with 10 nodes
- Sequential analysis of all 10 dimensions
- Real-time streaming results
- Results dashboard with tabs
- Copy/download results
- Responsive design
- Full TypeScript typing

### 🎯 Post-MVP (Roadmap)
- Markdown rendering for results
- Drag-and-drop node reordering on canvas
- Custom prompt editing per dimension
- Save analysis sessions locally
- Share analysis reports (link with snapshot)
- Community-contributed dimension packs
- Custom analyzer plugins
- Analytics dashboard (usage, popular ideas, etc.)
- Mobile app (React Native)

---

## File Structure

```
markimark/
├── app/                      # Next.js App Router
│   ├── page.tsx             # Main 3-panel layout
│   ├── layout.tsx           # Root layout + header
│   ├── globals.css          # Design system
│   └── api/analyze/         # Streaming analysis endpoint
├── components/              # React components (organized by feature)
│   ├── providers/           # Context/state providers
│   ├── model-config/        # Config sidebar
│   ├── workflow/            # n8n canvas
│   ├── analysis/            # Idea input
│   ├── results/             # Results dashboard
│   └── ui/                  # App header
├── lib/ai/                  # AI layer (server-side)
│   ├── providers.ts         # Model factory (OpenAI/Anthropic/Ollama)
│   ├── prompts.ts           # 10 dimension prompts
│   ├── schema.ts            # Zod validation
│   └── workflow-engine.ts   # Client-side orchestration
├── stores/                  # Zustand state
│   └── modelConfigStore.ts  # Config + workflow + results
├── types/                   # TypeScript definitions
│   ├── model-config.ts      # AI provider types
│   ├── workflow.ts          # Workflow types
│   └── analysis.ts          # Analysis types (10 dimensions)
└── docs/                    # Documentation
    ├── ARCHITECTURE.md      # System design
    ├── CONTRIBUTING.md      # Contribution guide
    └── API.md               # API endpoint docs
```

---

## Security & Privacy

### API Keys
- **Never stored** — Keys only exist in memory during a request
- **User-supplied** — Each user brings their own credentials
- **Stateless** — No database, no sessions
- **Request-based** — Keys passed in POST body during analysis

### Data Privacy
- **No telemetry** — MarkiMark doesn't collect analytics
- **No tracking** — No Google Analytics, Mixpanel, etc.
- **Local execution** — With Ollama, analyze completely offline
- **Transparent** — Full source code, no hidden behavior

### Self-Hosted Deployments
- Deploy on your infrastructure (Vercel, Docker, AWS, etc.)
- No external dependencies beyond AI providers
- HTTPS recommended for production
- Optional rate limiting / authentication gateway

---

## Development Workflow

### Getting Started
```bash
git clone https://github.com/anthropics/markimark.git
cd markimark
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Adding a New Dimension
1. Add to `types/analysis.ts` (DimensionId, ANALYSIS_DIMENSIONS)
2. Add prompt to `lib/ai/prompts.ts`
3. That's it—workflow engine picks it up automatically

### Adding a New AI Provider
1. Install SDK (e.g., `npm install @ai-sdk/cohere`)
2. Add case in `lib/ai/providers.ts`
3. Update `types/model-config.ts` and UI

See [CONTRIBUTING.md](docs/CONTRIBUTING.md) for detailed guides.

---

## Why Open Source?

1. **No vendor lock-in** — Founders shouldn't have to trust a third party with validation
2. **Community-driven** — Entrepreneurs worldwide can improve the framework
3. **Transparent** — Code auditable, no hidden behavior
4. **Sustainable** — Not reliant on a startup staying in business
5. **Educational** — Shows how to build with Next.js + AI SDK + Zustand

---

## Success Metrics

In 6 months, we want:
- ⭐ 500+ GitHub stars
- 👥 100+ monthly active users
- 📝 10+ community-contributed dimensions
- 🤝 5+ provider integrations
- 📚 Full documentation and contribution guides

---

## Long-Term Vision

MarkiMark is the first step toward **open-source startup infrastructure** — tools that are:
- **Free** — No licensing fees
- **Trustworthy** — Full source code, no hidden tracking
- **Extensible** — APIs and plugins for customization
- **Community-owned** — Governed by contributors, not VCs

Future tools in this ecosystem:
- Pitch deck generator (AI-powered, based on validation results)
- Customer interview recorder & transcriber
- Fundraising email template generator
- Product roadmap planner
- Go-to-market strategy tool

---

## Core Values

**Simplicity** — One job, done well. Don't overload with features.

**Transparency** — Open source, no dark patterns, user owns their data.

**Pragmatism** — Real founders need real validation, not hype.

**Community** — Driven by entrepreneurs for entrepreneurs.

---

## Contact & Support

- **Issues** — [GitHub Issues](https://github.com/anthropics/markimark/issues)
- **Discussions** — [GitHub Discussions](https://github.com/anthropics/markimark/discussions)
- **Contributing** — See [CONTRIBUTING.md](docs/CONTRIBUTING.md)
- **Feedback** — Open an issue or start a discussion

---

## License

MIT — Free to use, modify, and distribute. See [LICENSE](LICENSE).

---

**Built by founders, for founders.** ✨
