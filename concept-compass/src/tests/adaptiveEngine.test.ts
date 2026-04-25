import { expect, test, describe } from 'vitest';
import { AdaptiveEngine, QuizAttempt } from '../features/adaptiveEngine';

describe('AdaptiveEngine', () => {
  test('calculates rolling accuracy correctly', () => {
    const attempts: QuizAttempt[] = [
      { subTopic: 'A', score: 1.0, attemptNumber: 1 },
      { subTopic: 'B', score: 0.5, attemptNumber: 1 },
    ];
    const acc = AdaptiveEngine.calculateRollingAccuracy(attempts, 5);
    expect(acc).toBe(0.75);
  });

  test('increases difficulty on high accuracy', () => {
    const nextDiff = AdaptiveEngine.determineNextDifficulty('beginner', 0.85);
    expect(nextDiff).toBe('intermediate');
  });

  test('decreases difficulty on low accuracy', () => {
    const nextDiff = AdaptiveEngine.determineNextDifficulty('advanced', 0.3);
    expect(nextDiff).toBe('intermediate');
  });

  test('triggers reteach if score is below threshold', () => {
    const attempt: QuizAttempt = { subTopic: 'A', score: 0.5, attemptNumber: 1 };
    const { needsReteach, advanceAnyway } = AdaptiveEngine.evaluateReteach(attempt);
    expect(needsReteach).toBe(true);
    expect(advanceAnyway).toBe(false);
  });

  test('advances anyway if max retries exceeded', () => {
    const attempt: QuizAttempt = { subTopic: 'A', score: 0.5, attemptNumber: 3 };
    const { needsReteach, advanceAnyway } = AdaptiveEngine.evaluateReteach(attempt);
    expect(needsReteach).toBe(false);
    expect(advanceAnyway).toBe(true);
  });
});
