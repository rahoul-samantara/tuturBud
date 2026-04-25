import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { PlanJson, LearningPlanRow, ProfileRow } from '@/types/plan'
import SignOutButton from './SignOutButton'
import RegenerateButton from './RegenerateButton'

// ── Helpers ────────────────────────────────────────────────────────────────

function getInitials(name: string | null | undefined): string {
  if (!name?.trim()) return '?'
  return name
    .trim()
    .split(/\s+/)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .slice(0, 2)
    .join('')
}

function formatRelativeTime(dateStr: string | null | undefined): string {
  if (!dateStr) return '—'
  const diff = Date.now() - new Date(dateStr).getTime()
  const minutes = Math.floor(diff / 60_000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`
  const days = Math.floor(hours / 24)
  return `${days} day${days === 1 ? '' : 's'} ago`
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function safe(val: string | null | undefined): string {
  return val?.trim() || '—'
}

// ── Empty-state plan card ─────────────────────────────────────────────────

function EmptyPlanCard() {
  return (
    <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-outline-variant p-8 flex flex-col items-center justify-center gap-4 text-center min-h-[340px]">
      {/* Graduation cap SVG */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-12 h-12 text-primary opacity-60"
        aria-hidden="true"
      >
        <path d="M22 10L12 5 2 10l10 5 10-5z" />
        <path d="M6 12.5V17c0 1.657 2.686 3 6 3s6-1.343 6-3v-4.5" />
        <line x1="22" y1="10" x2="22" y2="16" />
      </svg>
      <h2 className="text-h3 font-h3 text-on-surface">No plan yet</h2>
      <p className="text-body-md text-on-surface-variant max-w-xs">
        Chat with TutorBud for a few minutes and generate your personalised learning plan.
      </p>
      <Link
        href="/chat"
        className="mt-2 px-6 py-2.5 bg-primary text-on-primary font-button rounded-xl shadow-[0_4px_14px_rgba(0,104,95,0.3)] hover:shadow-[0_6px_20px_rgba(0,104,95,0.4)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all"
      >
        Start Chatting →
      </Link>
    </div>
  )
}

// ── Plan card ──────────────────────────────────────────────────────────────

function PlanCard({ plan, userId }: { plan: LearningPlanRow; userId: string }) {
  const json: PlanJson | null = plan.plan_json

  const userGoal = safe(json?.user_goal)
  const recommendedPath: string[] = Array.isArray(json?.recommended_path)
    ? json!.recommended_path.filter(Boolean)
    : []
  const weeklyPlan = Array.isArray(json?.weekly_plan) ? json!.weekly_plan : []
  const week1 = weeklyPlan[0] ?? null
  const next3: string[] = Array.isArray(json?.next_3_actions)
    ? json!.next_3_actions.filter(Boolean).slice(0, 3)
    : []
  const estimatedTime = safe(json?.estimated_time)
  const confidenceNote = safe(json?.confidence_note)

  return (
    <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-outline-variant p-6 space-y-5">
      {/* Header row */}
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-h3 font-h3 text-on-surface">Your Learning Plan</h2>
        <RegenerateButton userId={userId} />
      </div>

      {/* 1 — Goal */}
      <section aria-labelledby="section-goal">
        <p id="section-goal" className="text-label-caps font-label-caps text-on-surface-variant mb-1 uppercase">
          Goal
        </p>
        <p className="italic text-body-lg text-on-surface font-body-lg leading-relaxed">{userGoal}</p>
      </section>

      {/* 2 — Your Path */}
      {recommendedPath.length > 0 && (
        <section aria-labelledby="section-path">
          <p id="section-path" className="text-label-caps font-label-caps text-on-surface-variant mb-2 uppercase">
            Your Path
          </p>
          <ol className="space-y-1.5 list-none">
            {recommendedPath.map((step, i) => (
              <li key={i} className="flex items-start gap-2 text-body-md text-on-surface">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary text-on-primary text-xs flex items-center justify-center font-bold mt-0.5">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* 3 — This Week */}
      {week1 && (
        <section aria-labelledby="section-week">
          <p id="section-week" className="text-label-caps font-label-caps text-on-surface-variant mb-2 uppercase">
            This Week
            {week1.week != null && (
              <span className="ml-2 normal-case font-normal text-outline">Week {week1.week}</span>
            )}
          </p>
          {week1.focus && (
            <p className="text-body-md font-medium text-on-surface mb-2">{week1.focus}</p>
          )}
          {Array.isArray(week1.tasks) && week1.tasks.filter(Boolean).length > 0 && (
            <ul className="space-y-1.5">
              {week1.tasks.filter(Boolean).map((task, i) => (
                <li key={i} className="flex items-start gap-2 text-body-md text-on-surface-variant">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                  {task}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* 4 — Next 3 Actions */}
      {next3.length > 0 && (
        <section aria-labelledby="section-actions">
          <p id="section-actions" className="text-label-caps font-label-caps text-on-surface-variant mb-2 uppercase">
            Next 3 Actions
          </p>
          <div className="flex flex-wrap gap-2">
            {next3.map((action, i) => (
              <span
                key={i}
                className="px-3 py-1.5 bg-primary-fixed text-on-primary-fixed rounded-full text-sm font-medium"
              >
                {action}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* 5 — Footer row */}
      <div className="flex items-center justify-between pt-2 border-t border-outline-variant text-sm">
        <span className="text-on-surface font-medium">{estimatedTime}</span>
        <span className="text-on-surface-variant">{confidenceNote}</span>
      </div>

      {/* 6 — Last updated */}
      <p className="text-xs text-outline">Updated {formatRelativeTime(plan.updated_at)}</p>
    </div>
  )
}

// ── Page (Server Component) ───────────────────────────────────────────────

export default async function HomePage() {
  const supabase = createClient()

  // Get authenticated user (server-verified, not from cookie)
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect('/login')
  }

  // TS doesn't narrow past redirect() — assert non-null
  const authedUser = user!

  // Parallel fetch: profile + learning plan
  const [profileResult, planResult] = await Promise.all([
    supabase
      .from('profiles')
      .select('*')
      .eq('user_id', authedUser.id)
      .limit(1)
      .maybeSingle(),
    supabase
      .from('learning_plans')
      .select('*')
      .eq('user_id', authedUser.id)
      .eq('status', 'active')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ])

  // Profile missing → onboarding
  if (!profileResult.data) {
    redirect('/onboarding')
  }

  const profile = profileResult.data as ProfileRow
  const plan = planResult.data as LearningPlanRow | null

  const fetchFailed = !!(profileResult.error || planResult.error)

  const initials = getInitials(profile.name)
  const memberSince = formatDate(profile.created_at)

  return (
    <div className="min-h-screen bg-background animate-fade-in">
      {/* Top nav */}
      <nav className="border-b border-outline-variant bg-white/80 backdrop-blur-xl px-6 md:px-10 py-4 flex items-center justify-between gap-4">
        <span className="text-xl font-black tracking-tight text-primary font-h1">TutorBud.ai</span>
        <span className="hidden sm:block text-sm text-on-surface-variant truncate max-w-xs">
          {safe(authedUser.email)}
        </span>
        <SignOutButton />
      </nav>

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-8 grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6">
        {/* LEFT — Profile card */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-outline-variant p-6 flex flex-col gap-4">
          {/* Avatar */}
          <div className="flex flex-col items-center gap-3">
            <div
              className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-on-primary text-xl font-bold select-none"
              aria-hidden="true"
            >
              {initials}
            </div>
            <h1 className="text-h3 font-h3 text-on-surface text-center">{safe(profile.name)}</h1>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-2 justify-center">
            {profile.topic && (
              <span className="px-3 py-1 rounded-full bg-primary text-on-primary text-xs font-medium">
                {profile.topic}
              </span>
            )}
            {profile.level && (
              <span className="px-3 py-1 rounded-full bg-surface-container text-on-surface-variant text-xs font-medium">
                {profile.level}
              </span>
            )}
          </div>

          {/* Stats */}
          <div className="mt-2 space-y-2 border-t border-outline-variant pt-4 text-sm">
            <div className="flex justify-between text-body-md">
              <span className="text-on-surface-variant">Available time</span>
              <span className="font-medium text-on-surface">{safe(profile.available_time)}</span>
            </div>
            <div className="flex justify-between text-body-md">
              <span className="text-on-surface-variant">Pace</span>
              <span className="font-medium text-on-surface">{safe(profile.pace)}</span>
            </div>
            <div className="flex justify-between text-body-md">
              <span className="text-on-surface-variant">Member since</span>
              <span className="font-medium text-on-surface">{memberSince}</span>
            </div>
          </div>

          {/* CTA */}
          <Link
            href="/chat"
            className="mt-auto w-full text-center py-2.5 bg-primary text-on-primary font-button rounded-xl shadow-[0_4px_14px_rgba(0,104,95,0.25)] hover:shadow-[0_6px_20px_rgba(0,104,95,0.35)] focus:outline-none focus-visible:focus-ring transition-all"
          >
            Continue Learning →
          </Link>
        </div>

        {/* RIGHT — Plan card or error/empty */}
        <div>
          {fetchFailed ? (
            <div className="bg-error-container text-on-error-container rounded-2xl p-6">
              Could not load your profile. Please refresh.
            </div>
          ) : plan ? (
            <PlanCard plan={plan} userId={authedUser.id} />
          ) : (
            <EmptyPlanCard />
          )}
        </div>
      </main>
    </div>
  )
}
