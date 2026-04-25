/**
 * geminiService.ts
 * Requirement: US-020, US-021, US-022
 * Guardrails: GR-002 (prompt injection protection), GR-003 (data minimisation),
 *             GR-005 (client-side rate limiting), GR-007 (content safety instruction)
 *
 * NOTE (OQ-002): Using gemini-2.0-flash – free tier, fast, sufficient quality.
 * NOTE (OQ-003): Returns generic learning recommendations; no external URLs to
 *               avoid hallucinated links (spec OQ-003 default decision).
 */

export interface GapInput {
  skillName: string
  category: string
  expected: number
  current: number
  gap: number
}

export interface PlanItem {
  title: string
  type: 'course' | 'book' | 'project' | 'practice' | 'mentoring'
  estimated_duration: string
  description: string
  search_term: string
}

// GR-005: Simple in-memory rate limiter — max 5 calls per 60 s per session
const RATE_LIMIT = 5
const WINDOW_MS = 60_000
const callTimestamps: number[] = []

function enforceRateLimit(): void {
  const now = Date.now()
  // Drop timestamps outside the window
  while (callTimestamps.length > 0 && now - callTimestamps[0] > WINDOW_MS) {
    callTimestamps.shift()
  }
  if (callTimestamps.length >= RATE_LIMIT) {
    throw new Error(
      'Rate limit reached: max 5 AI generations per minute. Please wait and try again.'
    )
  }
  callTimestamps.push(now)
}

// GR-002: Sanitise free-text refinement to strip prompt-injection attempts
function sanitiseRefinement(text: string): string {
  return text
    .replace(/```/g, '') // strip code blocks that could confuse the model
    .replace(/ignore previous instructions?/gi, '')
    .replace(/system prompt/gi, '')
    .substring(0, 500) // hard cap at 500 chars
}

/**
 * Builds the prompt sent to Gemini.
 * GR-003: Only sends name, role, level, skill names, and numeric gaps — no email, no IDs.
 */
function buildPrompt(
  memberName: string,
  memberRole: string,
  memberLevel: string,
  gaps: GapInput[],
  refinement?: string
): string {
  const gapLines = gaps
    .map(g => `  - ${g.skillName} (${g.category}): current ${g.current}/5, target ${g.expected}/5, gap ${g.gap}`)
    .join('\n')

  const refinementClause = refinement
    ? `\n\nAdditional manager constraints: ${sanitiseRefinement(refinement)}`
    : ''

  return `You are an expert engineering leadership coach specialising in team upskilling.

Generate a practical, time-boxed learning plan for the following team member to close their skill gaps.

Team Member:
  Name: ${memberName}
  Role: ${memberRole}
  Level: ${memberLevel}

Skill Gaps to Address:
${gapLines}${refinementClause}

Requirements:
- Return ONLY valid JSON — no markdown, no explanation outside the JSON.
- The JSON must be an array of exactly 3 to 6 plan items.
- Each item must follow this exact schema:
  {
    "title": "Short action-oriented title",
    "type": "course" | "book" | "project" | "practice" | "mentoring",
    "estimated_duration": "e.g. 2 weeks, 8 hours",
    "description": "1-2 sentences on what to do and why it closes the gap",
    "search_term": "A generic search term to find this resource (no URLs)"
  }
- Be specific, realistic, and professional.
- Do NOT include any URLs — only search terms.
- Do NOT produce biased, discriminatory, or inappropriate content.`
}

/**
 * Calls Gemini 2.0 Flash and returns parsed plan items.
 * Returns both the prompt used (for GR-004 audit trail) and the parsed items.
 */
export async function generatePlan(
  memberName: string,
  memberRole: string,
  memberLevel: string,
  gaps: GapInput[],
  refinement?: string
): Promise<{ prompt: string; items: PlanItem[]; rawResponse: string }> {
  enforceRateLimit() // GR-005

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY
  if (!apiKey) {
    throw new Error(
      'VITE_GEMINI_API_KEY is not set in your .env file. Please add it and restart the dev server.'
    )
  }

  const prompt = buildPrompt(memberName, memberRole, memberLevel, gaps, refinement)

  const body = {
    system_instruction: {
      parts: [
        {
          text: 'You are an expert engineering leadership coach. Always respond with valid JSON only. Never include markdown fences or explanatory text outside the JSON array.'
        }
      ]
    },
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2048
    }
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }
  )

  if (!response.ok) {
    const errText = await response.text()
    throw new Error(`Gemini API error ${response.status}: ${errText}`)
  }

  const data = await response.json()
  const rawText: string =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ?? ''

  // Strip markdown code fences if the model wraps anyway
  const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/, '').trim()

  let items: PlanItem[]
  try {
    items = JSON.parse(cleaned)
    if (!Array.isArray(items)) throw new Error('Response is not an array')
  } catch {
    throw new Error(
      `Failed to parse AI response as JSON. Raw response: ${rawText.substring(0, 300)}`
    )
  }

  return { prompt, items, rawResponse: rawText }
}
