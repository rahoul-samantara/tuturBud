'use client'
 
import { useEffect } from 'react'
 
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Unhandled app error:', error)
  }, [error])
 
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-on-surface">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-outline-variant p-8 text-center space-y-6">
        <div className="w-16 h-16 bg-error/10 text-error rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-2xl font-h1 font-bold text-primary">Something went wrong</h2>
        <p className="text-on-surface-variant leading-relaxed">
          We encountered an unexpected error. Don&apos;t worry, your learning progress is safely stored.
        </p>
        <div className="pt-4 flex flex-col gap-3">
          <button
            onClick={() => reset()}
            className="w-full py-3 px-4 bg-primary text-on-primary rounded-full font-medium hover:bg-primary/90 transition-colors"
          >
            Try again
          </button>
          <button
            onClick={() => window.location.href = '/home'}
            className="w-full py-3 px-4 bg-surface text-primary rounded-full font-medium border border-outline hover:bg-surface-variant transition-colors"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}
