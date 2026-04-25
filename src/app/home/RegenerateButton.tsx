'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Toast from '@/components/Toast'

interface RegenerateButtonProps {
  userId: string
}

export default function RegenerateButton({ userId }: RegenerateButtonProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showToast, setShowToast] = useState(false)
  const router = useRouter()

  const handleRegenerate = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: 'Failed to regenerate plan' }))
        throw new Error((body as { error?: string }).error ?? 'Failed to regenerate plan')
      }
      // Refresh server data
      router.refresh()
      setShowToast(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to regenerate plan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Toast
        isVisible={showToast}
        message="Plan refreshed!"
        onClose={() => setShowToast(false)}
      />
      <button
        onClick={handleRegenerate}
        disabled={loading}
        className="px-4 py-2 text-sm font-button rounded-xl border border-primary text-primary hover:bg-primary/10 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:focus-ring transition-all flex items-center gap-2"
      >
        {loading && (
          <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        )}
        {loading ? 'Regenerating…' : 'Regenerate'}
      </button>
      {error && <p className="text-xs text-error">{error}</p>}
    </div>
  )
}
