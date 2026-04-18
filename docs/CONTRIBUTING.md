# Contributing to MarkiMark

MarkiMark is open source and welcomes contributions from the community. This guide explains how to contribute.

---

## Getting Started

### 1. Fork and Clone
```bash
git clone https://github.com/YOUR_USERNAME/markimark.git
cd markimark
npm install
```

### 2. Create a Branch
```bash
git checkout -b feature/my-feature
```

### 3. Run Dev Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and test your changes.

---

## Common Contributions

### Adding a New Analysis Dimension

Want to add an 11th dimension? Here's how:

#### 1. Define the Dimension Type
In `types/analysis.ts`:

```typescript
export type DimensionId =
  | 'problem-validation'
  | '...'
  | 'my-new-dimension'  // ← ADD HERE

export const ANALYSIS_DIMENSIONS: AnalysisDimension[] = [
  ...existing dimensions,
  {
    id: 'my-new-dimension',
    title: '11. My New Dimension Title',
    description: 'What this dimension evaluates',
    icon: '🎯',
    order: 11,
    canRunParallelWith: [],  // Leave empty for sequential
  },
]
```

#### 2. Write the Prompt
In `lib/ai/prompts.ts`, add a new case to `buildPrompt()`:

```typescript
case 'my-new-dimension':
  return {
    system: `You are an expert startup advisor...`,
    user: `## Startup Idea
${idea}

## Prior Analysis
...

## Analysis: My New Dimension

[Your detailed analysis question here]

Provide a structured markdown output with:
- Key findings
- Confidence score (1–10)
...`,
  }
```

**Pro Tips for Prompts:**
- Be specific and structured
- Ask for a confidence score (1–10) at the end
- Reference prior results (they're passed as JSON)
- Use markdown formatting (##, -, **bold**)
- Be 200–400 words; longer prompts = slower responses

#### 3. Test It
1. Start dev server: `npm run dev`
2. Enter a startup idea and API key
3. Click "Run Analysis"
4. Verify your dimension runs in order and displays results

**That's it.** The workflow engine automatically picks up new dimensions from `ANALYSIS_DIMENSIONS`.

---

### Adding a New AI Provider

Want to support Claude.ai, Cohere, or another AI service?

#### 1. Install the SDK
```bash
npm install @ai-sdk/YOUR_PROVIDER
```

#### 2. Add Type Definition
In `types/model-config.ts`:

```typescript
export type AIProvider = 'openai' | 'anthropic' | 'ollama' | 'your_provider'

export const PROVIDER_DEFAULT_MODELS: Record<AIProvider, string> = {
  // ...
  your_provider: 'model-name-here',
}

export const PROVIDER_LABELS: Record<AIProvider, string> = {
  // ...
  your_provider: 'Your Provider Name',
}
```

#### 3. Add Provider Factory
In `lib/ai/providers.ts`:

```typescript
import { createYourProvider } from '@ai-sdk/your-provider'

export function createModel(config: ModelConfig): LanguageModel {
  switch (config.provider) {
    // ... existing cases ...
    case 'your_provider': {
      if (!config.apiKey) throw new Error('API key required')
      const provider = createYourProvider({ apiKey: config.apiKey })
      return provider(config.model)
    }
  }
}
```

#### 4. Update UI
In `components/model-config/ProviderSelector.tsx`:

```typescript
const providers: AIProvider[] = ['openai', 'anthropic', 'ollama', 'your_provider']
```

#### 5. Test
1. Set up an account with your provider
2. Get an API key
3. Run dev server
4. Select your provider from the dropdown
5. Paste API key and run analysis

---

### Improving the UI/UX

MarkiMark uses **Tailwind CSS 4** with a custom design system (see `globals.css`).

#### Adding a Component
1. Create in `components/my-feature/MyComponent.tsx`
2. Start with `'use client'` if it needs interactivity
3. Use Tailwind classes from the design system:
   - `bg-background`, `bg-primary`, `bg-secondary`
   - `text-foreground`, `text-muted-foreground`
   - `border-border`, `border-input`

#### Styling Example
```tsx
'use client'

export function MyButton() {
  return (
    <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors">
      Click me
    </button>
  )
}
```

---

### Fixing Bugs

Found a bug? Here's how to report and fix it:

#### 1. Check Existing Issues
```bash
# Browse https://github.com/anthropics/markimark/issues
```

#### 2. Create a Minimal Reproduction
- What version of Next.js are you running? (`next -v`)
- What provider (OpenAI, Anthropic, Ollama)?
- What exact steps trigger the bug?

#### 3. Submit a Fix
1. Fork the repo
2. Create a branch: `git checkout -b fix/bug-name`
3. Write a test if possible
4. Commit with a clear message: `fix: describe the fix`
5. Push and open a PR

---

## Code Style

### TypeScript
- Use strict mode (already configured)
- Explicit types for function params
- No `any` without a comment explaining why

### Components
- Name components in PascalCase (`MyComponent.tsx`)
- Use functional components
- Prefer Zustand for state over React Context
- Add JSDoc comments to exported functions

### Comments
- Explain **why**, not **what** (code shows what it does)
- File headers: describe purpose and context
- Inline comments: only for non-obvious logic

### Example File Header
```typescript
/**
 * components/my-component/MyComponent.tsx
 *
 * One-line description of what this component does.
 * Add context about when/why it's used.
 */

'use client'

import { ...imports... }

export function MyComponent() {
  // implementation
}
```

---

## Testing

### Run Tests (if you add them)
```bash
npm test
```

### Add Tests
1. Create a `.test.ts` or `.test.tsx` file next to the code
2. Use Jest or Vitest (not configured yet; first test setup welcomes a PR!)

### Manual Testing Checklist
- [ ] Prompt variations (short idea, long idea, edge cases)
- [ ] All 10 dimensions run in order
- [ ] Results accumulate correctly
- [ ] Export works (JSON, copy to clipboard)
- [ ] Error handling (invalid API key, timeout)
- [ ] Dark mode (if you touch CSS)
- [ ] Mobile responsive (if you touch layout)

---

## Git Workflow

### Before Committing
```bash
# Format code (optional, we don't enforce it yet)
npm run lint

# Make sure dev server starts
npm run dev
```

### Commit Messages
Use conventional commits:
- `feat: add new dimension`
- `fix: handle streaming errors`
- `docs: update CONTRIBUTING.md`
- `refactor: simplify prompt building`
- `test: add e2e test for workflow`

### Pushing and PR
```bash
git push origin feature/my-feature
```

Then open a PR on GitHub with:
- **Title**: One-line summary (`Add 11th dimension: Customer Interviews`)
- **Description**: Context, changes, testing done

---

## Asking Questions

### Discussion Ideas
- New dimension concepts
- UI/UX improvements
- Provider integrations
- Performance optimizations

### Where to Ask
1. **GitHub Issues** — Report bugs, request features
2. **GitHub Discussions** — Ask questions, brainstorm ideas
3. **Slack/Discord** — Once we set up community channels

---

## Code of Conduct

- Be respectful and constructive
- Welcome feedback
- No spam or self-promotion
- Focus on the project's goals

---

## Licensing

By contributing to MarkiMark, you agree that your contributions will be licensed under the same license as the project (check `LICENSE` file).

---

## Recognition

Contributors are recognized in:
- `CONTRIBUTORS.md` (maintained list)
- GitHub "Contributors" page
- Release notes (for major contributions)

Thank you for contributing! 🎉
