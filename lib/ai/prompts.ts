/**
 * lib/ai/prompts.ts
 *
 * Prompt templates for the 10 analysis dimensions.
 * Each dimension receives the original idea + JSON of prior results as context.
 * Prompts ask for structured markdown output with confidence scores.
 *
 * The framework is based on: "How to Know If Your Startup Idea Will Actually Make Money"
 */

import type { DimensionId, DimensionResult, SearchQueryResult } from '@/types/analysis'

export interface PromptPair {
  system: string
  user: string
}

/**
 * Build a prompt pair (system + user) for a given analysis dimension.
 *
 * @param dimensionId - Which dimension to analyze
 * @param idea - The startup idea text from the user
 * @param priorResults - Results from earlier dimensions (for context)
 * @returns Object with system and user prompt strings
 */
/**
 * Format search results into a markdown section for injection into prompts.
 */
function formatSearchResults(searchResults: SearchQueryResult[]): string {
  if (!searchResults || searchResults.length === 0) return ''

  const lines: string[] = ['', '## Web Research Found', '']
  for (const qr of searchResults) {
    lines.push(`**[Query: "${qr.query}"]**`)
    for (const hit of qr.hits) {
      const domain = (() => { try { return new URL(hit.url).hostname } catch { return hit.url } })()
      lines.push(`- **${hit.title}** | ${domain}`)
      if (hit.snippet) lines.push(`  ${hit.snippet}`)
    }
    lines.push('')
  }
  lines.push('---', '')
  return lines.join('\n')
}

export function buildPrompt(
  dimensionId: DimensionId,
  idea: string,
  priorResults: Record<string, any>,
  searchResults?: SearchQueryResult[]
): PromptPair {
  const webResearch = searchResults && searchResults.length > 0
    ? formatSearchResults(searchResults)
    : ''
  const systemPrompt = `You are an expert startup advisor and business strategist. Your role is to rigorously analyze startup ideas using a proven framework. Be honest, direct, and data-driven. Avoid false positivity. Output structured markdown with clear sections, bullet points, and a confidence score (1–10) at the end.`

  switch (dimensionId) {
    case 'problem-validation':
      return {
        system: systemPrompt,
        user: `## Startup Idea
${idea}
${webResearch}
---

## Analysis: Is the Pain Real?

Analyze whether this idea addresses a REAL problem. Look for evidence that:
- The pain is frequent (happens daily or weekly, not once a year)
- The pain is expensive (in time, money, or stress)
- People are already trying to solve it (spreadsheets, manual work, agencies)
- People are already spending money on workarounds

Answer these questions:
1. What is the specific pain point or problem?
2. How often do people experience this pain?
3. What are people doing TODAY to solve it (even badly)?
4. What is the economic cost of this pain? (time, money, opportunity cost)
5. Is there strong evidence people actually care about fixing this?

Provide a structured markdown output with:
- Problem statement
- Frequency and severity assessment
- Current workaround analysis
- Economic impact
- Confidence score (1–10) that the pain is real and significant

Be ruthlessly honest. If you see weak signals, say so.`,
      }

    case 'customer-definition':
      return {
        system: systemPrompt,
        user: `## Startup Idea
${idea}
${webResearch}
---

## Prior Analysis
Problem validation: ${priorResults['problem-validation']?.content || 'Not yet analyzed'}

---

## Analysis: Who Is Suffering?

Define your Ideal Customer Profile (ICP) with laser focus. "Everyone" is not a customer.

Answer these questions:
1. What is their job title / role?
2. What company size? (startup, SMB, enterprise, individual)
3. What industry or vertical?
4. How much money do they have to spend on solutions?
5. What's their pain point frequency? (daily, weekly, monthly)
6. Are they the BUYER or the USER (or both)?
7. What emotional state are they in when they feel the pain?

Provide a structured markdown output with:
- ICP definition (specific job title, company size, industry)
- Buyer vs. user analysis
- Willingness to pay assessment
- Go-to-market implications
- Confidence score (1–10) that you understand your customer

Be specific. "B2B SaaS" is not specific. "VP of Sales at 50–500 person SaaS companies" is.`,
      }

    case 'customer-discovery':
      return {
        system: systemPrompt,
        user: `## Startup Idea
${idea}
${webResearch}
---

## Prior Analysis
Customer definition: ${priorResults['customer-definition']?.content || 'Not yet analyzed'}

---

## Analysis: Talk Before You Build

Design a customer discovery plan BEFORE building anything.

Answer these questions:
1. How will you find 20 real customers to interview?
2. What are the 5 best discovery interview questions?
3. What is the #1 riskiest assumption about your customer?
4. What would customers say that would make you STOP?
5. How long should each interview take? (should be 20–30 min, not 2 hours)

Provide a structured markdown output with:
- Discovery plan (where to find customers)
- Interview questions (5–7 open-ended questions)
- Riskiest assumption to test
- Success criteria (signals that validate your idea)
- Failure criteria (signals that invalidate your idea)
- Confidence score (1–10) in your customer discovery plan

Focus on TALK, not survey. Interviews beat forms.`,
      }

    case 'market-size':
      return {
        system: systemPrompt,
        user: `## Startup Idea
${idea}
${webResearch}
---

## Prior Analysis
ICP: ${priorResults['customer-definition']?.content || 'Not yet analyzed'}

---

## Analysis: Market Size (TAM / SAM / SOM)

Estimate the addressable market using a rigorous framework.

TAM (Total Addressable Market) = Everyone globally who could use this.
SAM (Serviceable Addressable Market) = The segment you can realistically reach (geographic, channel, vertical).
SOM (Serviceable Obtainable Market) = What you can realistically capture in years 1–3 with your team.

Answer these questions:
1. TAM: What is the global market size? (bottom-up: # of users × price, or top-down: industry reports)
2. SAM: If you focus on your ICP + one geographic region, what's the market?
3. SOM: Year 1–3 realistic capture (# of customers × pricing)?
4. Is the market growing or shrinking?
5. Are there strong incumbents? (good or bad?)
6. Is there a new technology or regulation creating an opening?

Provide a structured markdown output with:
- TAM estimate (with methodology: e.g., "bottom-up: 500K users × $5K/year")
- SAM estimate
- SOM estimate for year 3
- Market growth trajectory
- Incumbent landscape
- Confidence score (1–10) in your market size estimate

Be conservative. Use Beachhead Market Math: SOM should be achievable with 20–50 people.`,
      }

    case 'competition':
      return {
        system: systemPrompt,
        user: `## Startup Idea
${idea}
${webResearch}
---

## Analysis: Competition Analysis

Map direct and indirect competitors. Find your defensibility edge.

Answer these questions:
1. Who are 3–5 DIRECT competitors solving the same problem?
2. Who are INDIRECT competitors? (different product, same outcome)
3. What are customers comparing your solution to TODAY?
4. Why would customers switch from the status quo or competitor to you?
5. What is your unfair advantage? (network, data, distribution, tech, domain expertise, cost structure)

Do NOT claim "better UI" or "lower price" as moats—everyone can copy those.

Provide a structured markdown output with:
- Competitive landscape (direct + indirect)
- Customer switching behavior
- Your defensibility (the real edge, not marketing speak)
- What you WIN on vs. what incumbents WIN on
- The one dimension where you are clearly different
- Confidence score (1–10) that you can win against incumbents

Be honest. If a well-funded team saw your idea today, could they kill you in 12 months? If yes, what's your protection?`,
      }

    case 'business-model':
      return {
        system: systemPrompt,
        user: `## Startup Idea
${idea}
${webResearch}
---

## Prior Analysis
ICP: ${priorResults['customer-definition']?.content || 'Not yet analyzed'}
Market size: ${priorResults['market-size']?.content || 'Not yet analyzed'}

---

## Analysis: Business Model

Design your acquisition, pricing, and unit economics.

Answer these questions:
1. ACQUISITION: How will your first 100 customers find you? Be specific (cold outreach list, SEO, community, partnerships, paid ads).
2. PRICING: What is your pricing model? (per-seat, per-usage, value-based, freemium?) What price per customer/month?
3. CAC (Customer Acquisition Cost): How much will you spend to acquire one customer?
4. LTV (Lifetime Value): How much will one customer pay over their lifetime? (assume 12–24 month average lifespan)
5. LTV:CAC Ratio: Should be 3:1 minimum. Calculate it.
6. Payback Period: How many months to recover the acquisition cost?
7. RETENTION: What stops customers from leaving after month 2? (data lock-in, workflow, habit, network effects?)

Provide a structured markdown output with:
- Acquisition channel + mechanism
- Pricing model and price point
- CAC estimate
- LTV estimate
- LTV:CAC ratio and payback period
- Retention mechanics
- Confidence score (1–10) in unit economics

If LTV:CAC < 3:1, your business model is broken. Fix the pricing or CAC.`,
      }

    case 'mvp-validation':
      return {
        system: systemPrompt,
        user: `## Startup Idea
${idea}
${webResearch}
---

## Prior Analysis
Riskiest assumption: ${priorResults['customer-discovery']?.content || 'Not yet analyzed'}

---

## Analysis: MVP Validation Test

Design the minimum experiment to test your riskiest assumption.

Answer these questions:
1. What is your #1 riskiest assumption? (Not tech risk. Market risk.)
2. What is the SMALLEST way to test it? (don't build software yet)
3. Can you test with: landing page + waitlist? Pre-sales / deposits? Manual concierge? Fake door test? 5-person pilot?
4. How will you know if the test succeeds? (concrete success criteria, e.g., "10% conversion rate" not "people are interested")
5. Timeline: How long should this test take? (target: 2–4 weeks)

Provide a structured markdown output with:
- The riskiest assumption
- MVP test design (what you'll actually do)
- Success criteria (measurable signals)
- Timeline and timeline rationale
- Cost and effort estimate
- Confidence score (1–10) that this test will reveal the truth

Real validation: people will pay (deposit), not just "sounds cool."`,
      }

    case 'founder-market-fit':
      return {
        system: systemPrompt,
        user: `## Startup Idea
${idea}
${webResearch}
---

## Analysis: Founder-Market Fit

Why are YOU the right person to build this?

Answer these questions:
1. Do you have deep domain knowledge in this space? (10+ years? Unfair advantage?)
2. Do you have an unfair advantage? (network, platform, distribution, credibility, unique insight?)
3. Do you have relevant experience solving similar problems?
4. Can you sell? (Every founder is a salesperson in year one.)
5. Will you still care about this problem in 3 years when it's hard?

Provide a structured markdown output with:
- Domain expertise and depth
- Unfair advantages (network, platform, distribution, insight)
- Relevant past experience
- Ability to sell and engage customers
- Long-term commitment signal
- Confidence score (1–10) in founder-market fit

Honest truth: a mediocre idea with a great founder beats a great idea with a weak founder every time.`,
      }

    case 'kill-criteria':
      return {
        system: systemPrompt,
        user: `## Startup Idea
${idea}
${webResearch}
---

## Analysis: Kill Criteria

Define 3 conditions that would make you STOP and walk away.

Answer these questions:
1. What would happen in customer discovery interviews that would kill this idea?
2. What would the competition do that would kill this idea?
3. What would the market say (pricing, TAM, growth) that would kill this idea?
4. What would a failed MVP test look like?
5. What do YOU personally need to be true to stay committed?

Provide a structured markdown output with:
- 3 specific, measurable kill criteria
- Why each criterion matters
- Detection mechanism (how you'll know if it's true)
- Point of no return (at what point do you call it?)
- Confidence score (1–10) that you've thought this through

Kill a bad idea early. It's a skill. It saves years.`,
      }

    case 'final-checklist':
      return {
        system: systemPrompt,
        user: `## Startup Idea
${idea}
${webResearch}
---

## All Prior Analysis
1. Problem validation: ${priorResults['problem-validation']?.content?.slice(0, 200) || 'Not analyzed'}...
2. Customer definition: ${priorResults['customer-definition']?.content?.slice(0, 200) || 'Not analyzed'}...
3. Customer discovery: ${priorResults['customer-discovery']?.content?.slice(0, 200) || 'Not analyzed'}...
4. Market size: ${priorResults['market-size']?.content?.slice(0, 200) || 'Not analyzed'}...
5. Competition: ${priorResults['competition']?.content?.slice(0, 200) || 'Not analyzed'}...
6. Business model: ${priorResults['business-model']?.content?.slice(0, 200) || 'Not analyzed'}...
7. MVP validation: ${priorResults['mvp-validation']?.content?.slice(0, 200) || 'Not analyzed'}...
8. Founder-market fit: ${priorResults['founder-market-fit']?.content?.slice(0, 200) || 'Not analyzed'}...
9. Kill criteria: ${priorResults['kill-criteria']?.content?.slice(0, 200) || 'Not analyzed'}...

---

## Analysis: Final Checklist & Synthesis

You have now completed 9 rigorous analyses. Time for a final go/no-go verdict.

Answer these questions:
1. Can the founder name 10 real people who have this problem? (YES/NO/MAYBE)
2. Would at least 3 of them pay (not just "use for free")? (YES/NO/MAYBE)
3. Is the market growing, not shrinking? (YES/NO/UNCLEAR)
4. Do we know exactly how to reach the first 100 customers? (YES/NO)
5. Is there a clear reason to win vs. incumbents? (YES/NO/UNCLEAR)
6. Can an MVP be built/faked in 6 weeks? (YES/NO)
7. Is the founder personally committed for 6+ months of near-zero traction? (YES/NO)
8. Do the unit economics work at scale? (YES/NO/MAYBE)

Provide a structured markdown output with:
- Go / No-Go verdict (clear call)
- Score on the 8-point checklist (YES/NO/MAYBE for each)
- Top 3 reasons to GO (if go verdict)
- Top 3 blocking risks to STOP (if no-go verdict)
- Probability of success (1–10) if founder executes well
- 5 concrete next steps (in priority order)
- Confidence score (1–10) in this analysis

Be direct. This is a synthesis of 9 analyses. Trust the data.`,
      }

    default:
      throw new Error(`Unknown dimension: ${dimensionId}`)
  }
}
