'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (authError) {
        throw new Error('Incorrect email or password. Please try again.')
      }

      if (data.user) {
        // Check if profile exists
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', data.user.id)
          .single()

        if (profileError && profileError.code !== 'PGRST116') {
            console.error('Error fetching profile:', profileError)
        }

        if (profile) {
          router.push('/home')
        } else {
          router.push('/onboarding')
        }
      }
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Incorrect email or password. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden font-body-md animate-fade-in">
      {/* Decorative background blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary-fixed rounded-full mix-blend-multiply filter blur-3xl opacity-20 -z-10 pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-secondary-fixed rounded-full mix-blend-multiply filter blur-3xl opacity-20 -z-10 pointer-events-none"></div>

      <div className="w-full max-w-md bg-white/80 backdrop-blur-xl border border-white rounded-2xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <span className="text-3xl font-black tracking-tight text-teal-600 font-h1">TutorBud.ai</span>
          </div>
          <h1 className="font-h2 text-h2 text-on-surface mb-2">Welcome back</h1>
          <p className="font-body-md text-on-surface-variant">Sign in to continue learning</p>
        </div>

        <form onSubmit={handleSignIn} className="space-y-5">
          <div>
            <label className="block font-label-caps text-label-caps text-on-surface-variant mb-2" htmlFor="email">
              Email address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 text-body-md text-on-surface focus:outline-none focus-visible:focus-ring transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block font-label-caps text-label-caps text-on-surface-variant mb-2" htmlFor="password">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                className="w-full bg-surface-container-low border border-outline-variant rounded-xl pl-4 pr-12 py-3 text-body-md text-on-surface focus:outline-none focus-visible:focus-ring transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-outline hover:text-on-surface transition-colors focus:outline-none focus-visible:focus-ring rounded"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 0" }}>
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary text-on-primary font-button text-button py-3 rounded-xl shadow-[0_4px_14px_rgba(0,104,95,0.3)] hover:shadow-[0_6px_20px_rgba(0,104,95,0.4)] transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center min-h-[48px] focus:outline-none focus-visible:focus-ring"
          >
            {isLoading ? (
              <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-3 bg-error-container text-on-error-container rounded-lg border border-error-container/50 flex items-start gap-2">
            <span className="material-symbols-outlined text-[20px] text-error mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>error</span>
            <p className="font-body-md text-sm">{error}</p>
          </div>
        )}

        <div className="mt-6 text-center">
          <p className="font-body-md text-sm text-outline">
            Demo: demo@tutorbud.ai / Demo@1234
          </p>
        </div>
      </div>
    </div>
  )
}
