// src/features/adaptiveEngine.ts
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export interface QuizAttempt {
  subTopic: string;
  score: number; // 0.0 to 1.0 (e.g. 2/3 = 0.66)
  attemptNumber: number;
}

export interface SessionState {
  rollingAccuracy: number;
  currentDifficulty: DifficultyLevel;
  recentAttempts: QuizAttempt[];
}

export const DIFFICULTY_THRESHOLDS = {
  UP: 0.8, // >= 80% increases difficulty
  DOWN: 0.4, // <= 40% decreases difficulty
};

export class AdaptiveEngine {
  /**
   * Recalculates rolling accuracy based on the last N attempts.
   */
  static calculateRollingAccuracy(attempts: QuizAttempt[], windowSize: number = 5): number {
    if (attempts.length === 0) return 0;
    const recent = attempts.slice(-windowSize);
    const sum = recent.reduce((acc, curr) => acc + curr.score, 0);
    return sum / recent.length;
  }

  /**
   * Determines the next difficulty level based on rolling accuracy.
   */
  static determineNextDifficulty(
    currentDifficulty: DifficultyLevel,
    rollingAccuracy: number
  ): DifficultyLevel {
    if (rollingAccuracy >= DIFFICULTY_THRESHOLDS.UP) {
      if (currentDifficulty === 'beginner') return 'intermediate';
      if (currentDifficulty === 'intermediate') return 'advanced';
    } else if (rollingAccuracy <= DIFFICULTY_THRESHOLDS.DOWN) {
      if (currentDifficulty === 'advanced') return 'intermediate';
      if (currentDifficulty === 'intermediate') return 'beginner';
    }
    return currentDifficulty; // maintain
  }

  /**
   * Evaluates if a reteach is necessary and if the attempt limit has been reached.
   */
  static evaluateReteach(attempt: QuizAttempt, maxRetries: number = 3): { needsReteach: boolean; advanceAnyway: boolean } {
    const passed = attempt.score >= 0.66; // 2 out of 3
    if (passed) return { needsReteach: false, advanceAnyway: false };

    if (attempt.attemptNumber >= maxRetries) {
      return { needsReteach: false, advanceAnyway: true };
    }
    return { needsReteach: true, advanceAnyway: false };
  }
}
