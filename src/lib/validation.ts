import type { PlanJson } from '@/types/plan'

export function isPlanJson(obj: unknown): obj is PlanJson {
  if (typeof obj !== 'object' || obj === null) return false
  const o = obj as Record<string, unknown>
  return (
    typeof o.user_goal === 'string' &&
    Array.isArray(o.recommended_path) &&
    Array.isArray(o.weekly_plan) &&
    Array.isArray(o.next_3_actions) &&
    typeof o.estimated_time === 'string' &&
    typeof o.confidence_note === 'string'
  )
}
