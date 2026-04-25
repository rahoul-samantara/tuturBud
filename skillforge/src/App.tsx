import { useState, useEffect, useCallback } from 'react'
import { supabase } from './supabase'
import type { Session } from '@supabase/supabase-js'
import Auth from './Auth'
import TeamManager from './TeamManager'
import SkillMatrix from './SkillMatrix'
import Assessment from './Assessment'
import PlanGenerator from './PlanGenerator'
import './App.css'

function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [team, setTeam] = useState<any>(null)
  const [activeTab, setActiveTab] = useState<'team' | 'skills' | 'assessment' | 'plans'>('team')

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => subscription.unsubscribe()
  }, [])

  const fetchUserTeam = useCallback(async (userId: string) => {
    const { data } = await supabase.from('teams').select('*').eq('manager_id', userId).limit(1)
    setTeam(data && data.length > 0 ? data[0] : null)
  }, [])

  useEffect(() => {
    if (session) fetchUserTeam(session.user.id)
    else setTeam(null)
  }, [session, fetchUserTeam])

  const handleTeamCreated = useCallback(() => {
    if (session) fetchUserTeam(session.user.id)
  }, [session, fetchUserTeam])

  if (!session) {
    return (
      <div className="auth-wrapper">
        <Auth />
      </div>
    )
  }

  const hasTeam = !!team

  return (
    <div className="app-container">
      <header>
        <div className="header-brand">
          <h1>SkillForge</h1>
          <span className="badge">MVP</span>
        </div>
        <div className="header-controls">
          <span>{session.user.email}</span>
          <button onClick={() => supabase.auth.signOut()} className="outline-btn">Sign Out</button>
        </div>
      </header>

      <nav className="tabs">
        <button
          id="tab-team"
          className={activeTab === 'team' ? 'active' : ''}
          onClick={() => setActiveTab('team')}
        >👥 Team</button>
        <button
          id="tab-skills"
          className={activeTab === 'skills' ? 'active' : ''}
          onClick={() => setActiveTab('skills')}
          disabled={!hasTeam}
          title={!hasTeam ? 'Create a team first' : undefined}
        >📋 Skills</button>
        <button
          id="tab-assessment"
          className={activeTab === 'assessment' ? 'active' : ''}
          onClick={() => setActiveTab('assessment')}
          disabled={!hasTeam}
          title={!hasTeam ? 'Create a team first' : undefined}
        >🔥 Assessment</button>
        <button
          id="tab-plans"
          className={activeTab === 'plans' ? 'active' : ''}
          onClick={() => setActiveTab('plans')}
          disabled={!hasTeam}
          title={!hasTeam ? 'Create a team first' : undefined}
        >✨ AI Plans</button>
      </nav>

      <main>
        {activeTab === 'team' && (
          <TeamManager managerId={session.user.id} onTeamCreated={handleTeamCreated} />
        )}
        {activeTab === 'skills' && (
          hasTeam
            ? <SkillMatrix teamId={team.id} />
            : <div className="notice"><span className="notice-icon">📋</span>Please create a team first.</div>
        )}
        {activeTab === 'assessment' && (
          hasTeam
            ? <Assessment teamId={team.id} />
            : <div className="notice"><span className="notice-icon">🔥</span>Please create a team first.</div>
        )}
        {activeTab === 'plans' && (
          hasTeam
            ? <PlanGenerator teamId={team.id} />
            : <div className="notice"><span className="notice-icon">✨</span>Please create a team first.</div>
        )}
      </main>
    </div>
  )
}

export default App
