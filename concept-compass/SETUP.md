# Concept Compass - Setup & Architecture

## Architecture Summary
- **Framework:** Next.js App Router.
- **Data/Auth:** Supabase.
- **AI Engine:** Gemini 2.0 Flash via `@google/genai`.
- **UI:** Integrates Stitch-generated designs (Octavia).
- **Core Loop:** Adaptive Engine → Gemini Lesson → Quiz → Evaluate → Reteach or Advance.

## Setup Instructions
1. Install dependencies: `npm install`
2. Environment vars (`.env.local`):
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   GEMINI_API_KEY=your-gemini-api-key
   ```
3. Run dev server: `npm run dev`
4. Tests: `npm run test`

## Optimization Recommendations
- **Caching:** Concept explanations are cached in memory. Consider Redis for persistence.
- **Reteach Limits:** Hardcoded to 3 to prevent token drain.
- **Prompt Size:** Prompts are strict about JSON output to minimize generation time.
- **Edge cases:** Added fallbacks if Gemini parsing fails.

## Hackathon Demo Differentiators
- **Live Adaptation:** Shows difficulty moving from beginner to advanced.
- **Caching Speed:** Cached concepts load instantly without AI delay.
- **Stitch UI Glassmorphism:** Octavia UI makes it look premium.
- **Resilient Reteach:** It doesn't just repeat; it passes previous context to explain *differently*.
