import { useState } from 'react'
import { supabase } from './supabase'

export default function Auth() {
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setInfo(null)
    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { full_name: fullName } }
        })
        if (error) throw error
        setInfo('Check your email for the confirmation link!')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' })
      if (error) throw error
    } catch (err: any) {
      setError(err.message || 'Google sign-in failed')
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-header">
        <div className="auth-logo">⚡ SkillForge</div>
        <div className="auth-tagline">AI-powered team upskilling platform</div>
      </div>

      <div className="auth-body">
        <h2>{isSignUp ? 'Create an account' : 'Welcome back'}</h2>

        {error && <div className="error">{error}</div>}
        {info && (
          <div style={{
            background: 'rgba(16,185,129,0.08)',
            border: '1px solid rgba(16,185,129,0.25)',
            color: '#6ee7b7',
            padding: '0.75rem 1rem',
            borderRadius: '8px',
            fontSize: '0.88rem',
            marginBottom: '1rem'
          }}>{info}</div>
        )}

        <form onSubmit={handleAuth}>
          {isSignUp && (
            <input
              id="auth-fullname"
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              required
            />
          )}
          <input
            id="auth-email"
            type="email"
            placeholder="Email address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          <input
            id="auth-password"
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          <button id="auth-submit-btn" type="submit" disabled={loading} style={{ marginTop: '0.25rem' }}>
            {loading ? 'Loading…' : isSignUp ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="auth-divider">or</div>

        <button
          id="auth-google-btn"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="outline-btn"
          style={{ width: '100%' }}
        >
          <span>🔵</span> Continue with Google
        </button>

        <div className="auth-footer">
          <button
            id="auth-toggle-btn"
            onClick={() => { setIsSignUp(!isSignUp); setError(null); setInfo(null) }}
            className="text-button"
          >
            {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </button>
        </div>
      </div>
    </div>
  )
}
