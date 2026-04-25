import { useState, useEffect } from 'react'
import { supabase } from './supabase'

export default function SkillMatrix({ teamId }: { teamId: string }) {
  const [skills, setSkills] = useState<any[]>([])
  const [newSkillName, setNewSkillName] = useState('')
  const [newSkillCategory, setNewSkillCategory] = useState('')
  const [newSkillExpected, setNewSkillExpected] = useState<number>(3)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchSkills()
  }, [teamId])

  const fetchSkills = async () => {
    setLoading(true)
    setError(null)
    try {
      // Requirement US-011: Fetch skill matrix
      const { data, error } = await supabase
        .from('skills')
        .select('*')
        .eq('team_id', teamId)
        .order('created_at', { ascending: true })

      if (error) throw error
      setSkills(data || [])
    } catch (err: any) {
      setError('Failed to load skills: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      // Requirement US-011: Define skill matrix
      const { error } = await supabase
        .from('skills')
        .insert([{
          team_id: teamId,
          name: newSkillName,
          category: newSkillCategory,
          expected_proficiency: newSkillExpected
        }])

      if (error) throw error
      setNewSkillName('')
      setNewSkillCategory('')
      setNewSkillExpected(3)
      await fetchSkills()
    } catch (err: any) {
      setError('Failed to add skill: ' + err.message)
    }
  }

  const handleDeleteSkill = async (skillId: string) => {
    setError(null)
    try {
      const { error } = await supabase
        .from('skills')
        .delete()
        .eq('id', skillId)

      if (error) throw error
      await fetchSkills()
    } catch (err: any) {
      setError('Failed to delete skill: ' + err.message)
    }
  }

  if (loading) return <div>Loading skill matrix...</div>

  return (
    <div className="skill-matrix">
      <h2>Skill Matrix Definition</h2>
      {error && <div className="error">{error}</div>}

      <form onSubmit={handleAddSkill} className="add-skill-form">
        <h4>Add Skill Requirement</h4>
        <input type="text" placeholder="Skill Name (e.g. React)" value={newSkillName} onChange={(e) => setNewSkillName(e.target.value)} required />
        <input type="text" placeholder="Category (e.g. Frontend)" value={newSkillCategory} onChange={(e) => setNewSkillCategory(e.target.value)} required />
        <label>
          Expected Proficiency (1-5):
          <select value={newSkillExpected} onChange={(e) => setNewSkillExpected(Number(e.target.value))}>
            <option value="1">1 - Beginner</option>
            <option value="2">2 - Novice</option>
            <option value="3">3 - Intermediate</option>
            <option value="4">4 - Advanced</option>
            <option value="5">5 - Expert</option>
          </select>
        </label>
        <button type="submit">Add Skill</button>
      </form>

      <h4>Team Skills Matrix</h4>
      {skills.length === 0 ? (
        <p>No skills defined yet.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Skill</th>
              <th>Category</th>
              <th>Expected Proficiency</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {skills.map((skill) => (
              <tr key={skill.id}>
                <td>{skill.name}</td>
                <td>{skill.category}</td>
                <td>{skill.expected_proficiency}</td>
                <td>
                  <button onClick={() => handleDeleteSkill(skill.id)} className="danger-btn">Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
