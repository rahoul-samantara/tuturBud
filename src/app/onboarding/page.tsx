'use client'

import { useState, useEffect, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'

// Types for profile insert payload – no any
interface ProfilePayload {
  user_id: string // Supabase auth user ID
  name: string
  goal: string
  topic: string
  level: 'Beginner' | 'Intermediate' | 'Advanced'
  available_time: '1–2 hrs' | '3–5 hrs' | '5+ hrs'
  pace: 'Slow and steady' | 'Moderate' | 'Intensive'
}

export default function OnboardingPage() {
  const router = useRouter()
  const [loadingInit, setLoadingInit] = useState(true) // initial auth/profile check
  const [saving, setSaving] = useState(false) // submit in progress

  // Form fields
  const [name, setName] = useState('')
  const [goal, setGoal] = useState('')
  const [topic, setTopic] = useState('')
  const [level, setLevel] = useState('')
  const [availableTime, setAvailableTime] = useState('')
  const [pace, setPace] = useState('')

  // Validation error messages
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState('')

  // On mount – verify session and existing profile
  useEffect(() => {
    ;(async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        // No session – middleware will redirect, but guard anyway
        router.push('/login')
        return
      }
      // Check if profile already exists
      const { data } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', user.id)
        .single()
      if (data) {
        // Profile exists → go home
        router.push('/home')
      } else {
        setLoadingInit(false)
      }
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}
    if (!name.trim()) newErrors.name = 'This field is required'
    if (!goal.trim()) newErrors.goal = 'This field is required'
    if (!topic.trim()) newErrors.topic = 'This field is required'
    if (!level) newErrors.level = 'This field is required'
    if (!availableTime) newErrors.availableTime = 'This field is required'
    if (!pace) newErrors.pace = 'This field is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitError('')
    if (!validate()) return
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setSubmitError('Something went wrong. Please try again.')
      setSaving(false)
      return
    }

    const payload: ProfilePayload = {
      user_id: user.id,
      name: name.trim(),
      goal: goal.trim(),
      topic: topic.trim(),
      level: level as ProfilePayload['level'],
      available_time: availableTime as ProfilePayload['available_time'],
      pace: pace as ProfilePayload['pace'],
    }

    const { error } = await supabase.from('profiles').insert(payload)
    if (error) {
      setSubmitError('Something went wrong. Please try again.')
      setSaving(false)
      return
    }
    // Success – redirect to chat
    router.push('/chat')
  }

  if (loadingInit) {
    return (
      <div className="flex h-screen items-center justify-center">
        <svg className="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
        </svg>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden font-body-md animate-fade-in">
      {/* Decorative background blobs from Stitch design */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary-fixed rounded-full mix-blend-multiply filter blur-3xl opacity-20 -z-10 pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-secondary-fixed rounded-full mix-blend-multiply filter blur-3xl opacity-20 -z-10 pointer-events-none"></div>

      <div className="w-full max-w-md bg-white/80 backdrop-blur-xl border border-white rounded-2xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        {/* Progress indicator */}
        <p className="text-label-caps text-on-surface-variant mb-6 font-label-caps">Step 1 of 1 — Tell us about yourself</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Full Name */}
          <div>
            <label htmlFor="name" className="block font-label-caps text-label-caps text-on-surface-variant mb-2">Your name</label>
            <input
              id="name"
              type="text"
              placeholder="e.g. Rahoul Sharma"
              className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 text-body-md text-on-surface focus:outline-none focus-visible:focus-ring transition-all"
              value={name}
              onChange={e => setName(e.target.value)}
              aria-describedby={errors.name ? 'error-name' : undefined}
              disabled={saving}
            />
            {errors.name && (
              <p id="error-name" className="mt-1 text-sm text-error" role="alert">
                {errors.name}
              </p>
            )}
          </div>

          {/* Learning Goal */}
          <div>
            <label htmlFor="goal" className="block font-label-caps text-label-caps text-on-surface-variant mb-2">What do you want to achieve?</label>
            <input
              id="goal"
              type="text"
              placeholder="e.g. Get a promotion by learning data analysis"
              className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 text-body-md text-on-surface focus:outline-none focus-visible:focus-ring transition-all"
              value={goal}
              onChange={e => setGoal(e.target.value)}
              aria-describedby={errors.goal ? 'error-goal' : undefined}
              disabled={saving}
            />
            {errors.goal && (
              <p id="error-goal" className="mt-1 text-sm text-error" role="alert">
                {errors.goal}
              </p>
            )}
          </div>

          {/* Topic */}
          <div>
            <label htmlFor="topic" className="block font-label-caps text-label-caps text-on-surface-variant mb-2">What subject or skill?</label>
            <input
              id="topic"
              type="text"
              placeholder="e.g. Python, Machine Learning, Excel"
              className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 text-body-md text-on-surface focus:outline-none focus-visible:focus-ring transition-all"
              value={topic}
              onChange={e => setTopic(e.target.value)}
              aria-describedby={errors.topic ? 'error-topic' : undefined}
              disabled={saving}
            />
            {errors.topic && (
              <p id="error-topic" className="mt-1 text-sm text-error" role="alert">
                {errors.topic}
              </p>
            )}
          </div>

          {/* Current Level */}
          <div>
            <label htmlFor="level" className="block font-label-caps text-label-caps text-on-surface-variant mb-2">Your current level</label>
            <select
              id="level"
              className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 text-body-md text-on-surface focus:outline-none focus-visible:focus-ring transition-all"
              value={level}
              onChange={e => setLevel(e.target.value)}
              aria-describedby={errors.level ? 'error-level' : undefined}
              disabled={saving}
            >
              <option value="">Select level</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            {errors.level && (
              <p id="error-level" className="mt-1 text-sm text-error" role="alert">
                {errors.level}
              </p>
            )}
          </div>

          {/* Time Available Per Week */}
          <div>
            <label htmlFor="availableTime" className="block font-label-caps text-label-caps text-on-surface-variant mb-2">Hours available per week</label>
            <select
              id="availableTime"
              className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 text-body-md text-on-surface focus:outline-none focus-visible:focus-ring transition-all"
              value={availableTime}
              onChange={e => setAvailableTime(e.target.value)}
              aria-describedby={errors.availableTime ? 'error-availableTime' : undefined}
              disabled={saving}
            >
              <option value="">Select hours</option>
              <option value="1–2 hrs">1–2 hrs</option>
              <option value="3–5 hrs">3–5 hrs</option>
              <option value="5+ hrs">5+ hrs</option>
            </select>
            {errors.availableTime && (
              <p id="error-availableTime" className="mt-1 text-sm text-error" role="alert">
                {errors.availableTime}
              </p>
            )}
          </div>

          {/* Learning Pace */}
          <div>
            <label htmlFor="pace" className="block font-label-caps text-label-caps text-on-surface-variant mb-2">Preferred pace</label>
            <select
              id="pace"
              className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 text-body-md text-on-surface focus:outline-none focus-visible:focus-ring transition-all"
              value={pace}
              onChange={e => setPace(e.target.value)}
              aria-describedby={errors.pace ? 'error-pace' : undefined}
              disabled={saving}
            >
              <option value="">Select pace</option>
              <option value="Slow and steady">Slow and steady</option>
              <option value="Moderate">Moderate</option>
              <option value="Intensive">Intensive</option>
            </select>
            {errors.pace && (
              <p id="error-pace" className="mt-1 text-sm text-error" role="alert">
                {errors.pace}
              </p>
            )}
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-primary text-on-primary font-button text-button py-3 rounded-xl shadow-[0_4px_14px_rgba(0,104,95,0.3)] hover:shadow-[0_6px_20px_rgba(0,104,95,0.4)] transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center min-h-[48px] focus:outline-none focus-visible:focus-ring"
          >
            {saving ? (
              <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : null}
            Let&apos;s go
          </button>

          {/* Submit error banner */}
          {submitError && (
            <div className="mt-4 p-3 bg-error-container text-on-error-container rounded-lg border border-error-container/50 flex items-start gap-2">
              <span className="material-symbols-outlined text-[20px] mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>error</span>
              <p className="font-body-md text-sm">{submitError}</p>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
