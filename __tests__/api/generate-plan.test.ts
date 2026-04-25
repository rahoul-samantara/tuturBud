import { isPlanJson } from '@/lib/validation'

describe('isPlanJson validation', () => {
  it('should return true for a valid plan object', () => {
    const validPlan = {
      user_goal: 'Learn React',
      recommended_path: ['Step 1', 'Step 2', 'Step 3'],
      weekly_plan: [
        { week: 1, focus: 'Hooks', tasks: ['useState', 'useEffect'] }
      ],
      next_3_actions: ['Read docs', 'Build app', 'Deploy'],
      estimated_time: '2 weeks',
      confidence_note: 'You got this!'
    }
    expect(isPlanJson(validPlan)).toBe(true)
  })

  it('should return false if a required field is missing', () => {
    const invalidPlan = {
      user_goal: 'Learn React',
      // recommended_path is missing
      weekly_plan: [],
      next_3_actions: [],
      estimated_time: '2 weeks',
      confidence_note: 'You got this!'
    }
    expect(isPlanJson(invalidPlan)).toBe(false)
  })

  it('should return false for completely invalid data types', () => {
    expect(isPlanJson(null)).toBe(false)
    expect(isPlanJson(undefined)).toBe(false)
    expect(isPlanJson("not an object")).toBe(false)
    expect(isPlanJson(123)).toBe(false)
  })

  it('should return false if arrays are actually objects or strings', () => {
    const invalidPlan = {
      user_goal: 'Learn React',
      recommended_path: "Step 1, Step 2", // string instead of array
      weekly_plan: [],
      next_3_actions: [],
      estimated_time: '2 weeks',
      confidence_note: 'You got this!'
    }
    expect(isPlanJson(invalidPlan)).toBe(false)
  })
})
