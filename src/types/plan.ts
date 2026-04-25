// Typed schema for plan_json stored in learning_plans.plan_json
// Matches Gemini 1.5 Flash structured output contract

export interface WeekPlan {
  week: number | string
  focus: string
  tasks: string[]
}

export interface PlanJson {
  user_goal: string
  recommended_path: string[]
  weekly_plan: WeekPlan[]
  next_3_actions: string[]
  estimated_time: string
  confidence_note: string
}

// DB row types
export interface ProfileRow {
  id: string
  user_id: string | null
  name: string | null
  topic: string | null
  level: string | null
  pace: string | null
  available_time: string | null
  created_at: string | null
}

export interface LearningPlanRow {
  id: string
  user_id: string
  plan_json: PlanJson | null
  summary: string | null
  status: string | null
  created_at: string | null
  updated_at: string | null
}
