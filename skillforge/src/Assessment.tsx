import { useState, useEffect } from 'react'
import { supabase } from './supabase'

export default function Assessment({ teamId }: { teamId: string }) {
  const [members, setMembers] = useState<any[]>([])
  const [skills, setSkills] = useState<any[]>([])
  const [assessments, setAssessments] = useState<Record<string, Record<string, number>>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [teamId])

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [membersRes, skillsRes, assessmentsRes] = await Promise.all([
        supabase.from('team_members').select('*').eq('team_id', teamId),
        supabase.from('skills').select('*').eq('team_id', teamId),
        // Since assessments only link to member_id and skill_id, we fetch all for the team's members
        supabase.from('skill_assessments').select('*, team_members!inner(team_id)').eq('team_members.team_id', teamId)
      ])

      if (membersRes.error) throw membersRes.error
      if (skillsRes.error) throw skillsRes.error
      if (assessmentsRes.error) throw assessmentsRes.error

      setMembers(membersRes.data || [])
      setSkills(skillsRes.data || [])

      // Transform assessments into a nested lookup: map[memberId][skillId] = current_proficiency
      const lookup: Record<string, Record<string, number>> = {}
      ;(assessmentsRes.data || []).forEach(assessment => {
        if (!lookup[assessment.member_id]) lookup[assessment.member_id] = {}
        lookup[assessment.member_id][assessment.skill_id] = assessment.current_proficiency
      })
      setAssessments(lookup)

    } catch (err: any) {
      setError('Failed to load assessment data: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleAssessmentChange = async (memberId: string, skillId: string, value: number) => {
    try {
      // Requirement US-012: Assess member
      const { error } = await supabase
        .from('skill_assessments')
        .upsert({
          member_id: memberId,
          skill_id: skillId,
          current_proficiency: value
        }, { onConflict: 'member_id, skill_id' })

      if (error) throw error

      setAssessments(prev => ({
        ...prev,
        [memberId]: {
          ...(prev[memberId] || {}),
          [skillId]: value
        }
      }))
    } catch (err: any) {
      setError('Failed to save assessment: ' + err.message)
    }
  }

  const getHeatmapColor = (expected: number, current: number | undefined) => {
    if (current === undefined) return '#f3f4f6' // unassessed (gray)
    const gap = expected - current
    if (gap <= 0) return '#86efac' // green (exceeds or meets)
    if (gap === 1) return '#fde047' // yellow (minor gap)
    return '#fca5a5' // red (critical gap)
  }

  if (loading) return <div>Loading assessments...</div>

  if (members.length === 0 || skills.length === 0) {
    return <div>Please add team members and skills first.</div>
  }

  return (
    <div className="assessment-matrix">
      <h2>Skill Assessments & Heatmap</h2>
      {error && <div className="error">{error}</div>}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Member</th>
              {skills.map(skill => (
                <th key={skill.id} title={`Expected: ${skill.expected_proficiency}`}>
                  {skill.name} <br/>
                  <small>(Req: {skill.expected_proficiency})</small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {members.map(member => (
              <tr key={member.id}>
                <td><strong>{member.name}</strong><br/><small>{member.role}</small></td>
                {skills.map(skill => {
                  const current = assessments[member.id]?.[skill.id]
                  const bgColor = getHeatmapColor(skill.expected_proficiency, current)
                  return (
                    <td key={skill.id} style={{ backgroundColor: bgColor }} className="heatmap-cell">
                      <select 
                        value={current || ''} 
                        onChange={(e) => handleAssessmentChange(member.id, skill.id, Number(e.target.value))}
                        className="assessment-select"
                      >
                        <option value="" disabled>Rate...</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                        <option value="5">5</option>
                      </select>
                      {current !== undefined && (
                        <span className="gap-indicator">
                          Gap: {skill.expected_proficiency - current}
                        </span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
