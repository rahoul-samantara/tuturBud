# TutorBud: Your AI-Powered Learning Companion

TutorBud is a smart, Gemini-powered educational assistant that helps you master any topic through personalized learning plans and interactive chat.

## Features

- **Personalized Onboarding**: Tailors your experience based on your goals, level, and schedule.
- **Gemini-Powered Chat**: Real-time academic assistance using Google's latest AI models.
- **Dynamic Learning Plans**: Structured roadmaps generated specifically for your needs.
- **Modern Dashboard**: Track your progress and manage your learning journey in one place.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **AI**: Google Gemini 1.5 Flash
- **Backend/Auth**: Supabase
- **Styling**: Tailwind CSS
- **Deployment**: Google Cloud Run / Docker

## Getting Started

### Prerequisites

- Node.js 18+
- Supabase Project
- Google AI (Gemini) API Key

### Installation

1. Clone the repo
2. Install dependencies: `npm install`
3. Set up environment variables in `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   GEMINI_API_KEY=...
   ```
4. Run the dev server: `npm run dev`

## Deployment

Build the Docker image:
```bash
docker build -t tutorbud .
```

Deploy to Cloud Run:
```bash
gcloud run deploy tutorbud --source . --region asia-south1 --allow-unauthenticated --port 8080
```
