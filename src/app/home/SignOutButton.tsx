'use client'

import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'

export default function SignOutButton() {
  const router = useRouter()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.replace('/login')
  }

  return (
    <button
      onClick={handleSignOut}
      className="px-4 py-2 text-sm font-button rounded-xl border border-outline text-on-surface hover:bg-surface-container focus:outline-none focus-visible:focus-ring transition-all"
    >
      Sign Out
    </button>
  )
}
