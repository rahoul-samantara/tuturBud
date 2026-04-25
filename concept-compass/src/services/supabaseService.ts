// src/services/supabaseService.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface LearningSession {
  id: string;
  user_id: string;
  topic: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  rolling_accuracy: number;
  created_at: string;
  updated_at: string;
}

// Database helper functions
export async function saveSession(session: Omit<LearningSession, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase
    .from('sessions')
    .insert([session])
    .select();
  if (error) throw new Error(error.message);
  return data[0];
}

export async function updateSessionAccuracy(sessionId: string, newAccuracy: number, newDifficulty: string) {
  const { data, error } = await supabase
    .from('sessions')
    .update({ rolling_accuracy: newAccuracy, difficulty: newDifficulty, updated_at: new Date().toISOString() })
    .eq('id', sessionId);
  if (error) throw new Error(error.message);
  return data;
}
