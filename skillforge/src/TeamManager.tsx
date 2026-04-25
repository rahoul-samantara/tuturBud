import { useState, useEffect } from 'react'
import { supabase } from './supabase'

interface Props {
  managerId: string
  onTeamCreated?: () => void
}

export default function TeamManager({ managerId, onTeamCreated }: Props) {
  const [team, setTeam] = useState<any>(null)
  const [members, setMembers] = useState<any[]>([])
  const [teamName, setTeamName] = useState('')
  const [newMemberName, setNewMemberName] = useState('')
  const [newMemberRole, setNewMemberRole] = useState('')
  const [newMemberLevel, setNewMemberLevel] = useState('')
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => { fetchTeam() }, [])

  const fetchTeam = async () => {
    setLoading(true)
    setError(null)
    try {
      const { data: teams, error: teamError } = await supabase
        .from('teams').select('*').eq('manager_id', managerId).limit(1)
      if (teamError) throw teamError
      if (teams && teams.length > 0) {
        setTeam(teams[0])
        await fetchMembers(teams[0].id)
      } else {
        setTeam(null)
      }
    } catch (err: any) {
      setError('Failed to load team: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchMembers = async (teamId: string) => {
    try {
      const { data, error } = await supabase
        .from('team_members').select('*').eq('team_id', teamId).order('created_at', { ascending: true })
      if (error) throw error
      setMembers(data || [])
    } catch (err: any) {
      setError('Failed to load members: ' + err.message)
    }
  }

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      const { data, error } = await supabase
        .from('teams')
        .insert([{ manager_id: managerId, name: teamName, description: 'My Team' }])
        .select()
      if (error) throw error
      if (data && data.length > 0) {
        setTeam(data[0])
        onTeamCreated?.() // ← notify App.tsx immediately
      }
    } catch (err: any) {
      setError('Failed to create team: ' + err.message)
    }
  }

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!team) return
    setAdding(true)
    setError(null)
    try {
      const { error } = await supabase.from('team_members').insert([{
        team_id: team.id,
        name: newMemberName,
        role: newMemberRole,
        level: newMemberLevel
      }])
      if (error) throw error
      setNewMemberName('')
      setNewMemberRole('')
      setNewMemberLevel('')
      await fetchMembers(team.id)
    } catch (err: any) {
      setError('Failed to add member: ' + err.message)
    } finally {
      setAdding(false)
    }
  }

  const handleDeleteMember = async (memberId: string) => {
    setError(null)
    try {
      const { error } = await supabase.from('team_members').delete().eq('id', memberId)
      if (error) throw error
      await fetchMembers(team.id)
    } catch (err: any) {
      setError('Failed to remove member: ' + err.message)
    }
  }

  const getInitials = (name: string) =>
    name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  if (loading) return (
    <div className="loading">
      <div className="spinner" />
      <span>Loading team…</span>
    </div>
  )

  return (
    <div className="team-manager">
      <div className="section-header">
        <h2>Team Management</h2>
      </div>

      {error && <div className="error">{error}</div>}

      {!team ? (
        <div className="create-team-card card">
          <div className="card-icon">🚀</div>
          <h3>Create Your Team</h3>
          <p>Set up your team to start defining skills, running assessments, and generating AI upskilling plans.</p>
          <form onSubmit={handleCreateTeam} className="create-team-form">
            <input
              id="team-name-input"
              type="text"
              placeholder="e.g. Platform Engineering"
              value={teamName}
              onChange={e => setTeamName(e.target.value)}
              required
            />
            <button type="submit" id="create-team-btn">Create Team</button>
          </form>
        </div>
      ) : (
        <div className="team-grid">
          {/* Left: Add Member */}
          <div>
            <form onSubmit={handleAddMember} className="add-member-form">
              <h4>Add Team Member</h4>
              <input
                id="member-name-input"
                type="text"
                placeholder="Full Name"
                value={newMemberName}
                onChange={e => setNewMemberName(e.target.value)}
                required
              />
              <div className="form-row">
                <input
                  id="member-role-input"
                  type="text"
                  placeholder="Role (e.g. Frontend Engineer)"
                  value={newMemberRole}
                  onChange={e => setNewMemberRole(e.target.value)}
                  required
                />
                <input
                  id="member-level-input"
                  type="text"
                  placeholder="Level (e.g. L4)"
                  value={newMemberLevel}
                  onChange={e => setNewMemberLevel(e.target.value)}
                  required
                  style={{ maxWidth: '100px' }}
                />
              </div>
              <button type="submit" id="add-member-btn" disabled={adding}>
                {adding ? 'Adding…' : '+ Add Member'}
              </button>
            </form>
          </div>

          {/* Right: Member List */}
          <div>
            <div className="section-header" style={{ marginBottom: '0.75rem' }}>
              <h2 style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>
                {team.name} · {members.length} member{members.length !== 1 ? 's' : ''}
              </h2>
            </div>
            {members.length === 0 ? (
              <div className="notice" style={{ padding: '1.5rem' }}>
                No members yet — add your first one.
              </div>
            ) : (
              <ul className="member-list">
                {members.map(member => (
                  <li key={member.id} className="member-card">
                    <div className="member-avatar">{getInitials(member.name)}</div>
                    <div className="member-info">
                      <div className="member-name">{member.name}</div>
                      <div className="member-meta">{member.role}</div>
                    </div>
                    <span className="level-badge">{member.level}</span>
                    <button
                      onClick={() => handleDeleteMember(member.id)}
                      className="danger-btn"
                      title="Remove member"
                    >✕</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
