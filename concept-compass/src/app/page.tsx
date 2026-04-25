// src/app/page.tsx
'use client';
import { useState, useEffect } from 'react';
import { AdaptiveEngine, DifficultyLevel, QuizAttempt, SessionState } from '../features/adaptiveEngine';
import { generateLesson, generateQuiz } from '../services/geminiService';
import { saveSession, updateSessionAccuracy } from '../services/supabaseService';
// Assuming Stitch UI components are available here
import { Card, Button, Input, ProgressRing, ChatBubble } from '@/components/stitch';

export default function ConceptCompassApp() {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [lesson, setLesson] = useState('');
  const [quiz, setQuiz] = useState<any>(null);
  
  const [session, setSession] = useState<SessionState>({
    rollingAccuracy: 0,
    currentDifficulty: 'beginner',
    recentAttempts: [],
  });

  const [dbSessionId, setDbSessionId] = useState<string | null>(null);

  const startLearning = async () => {
    if (!topic) return;
    setLoading(true);
    try {
      // 1. Generate Lesson via Gemini
      const generatedLesson = await generateLesson(topic, session.currentDifficulty);
      setLesson(generatedLesson);
      
      // 2. Save Session to Supabase
      const newSession = await saveSession({
        user_id: 'anon', // Replace with actual auth user
        topic,
        difficulty: session.currentDifficulty,
        rolling_accuracy: session.rollingAccuracy
      });
      setDbSessionId(newSession.id);
      
      // 3. Generate Quiz
      const generatedQuiz = await generateQuiz(topic, generatedLesson, session.currentDifficulty);
      setQuiz(generatedQuiz);
      
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuizSubmit = async (score: number, attemptNumber: number) => {
    const attempt: QuizAttempt = { subTopic: topic, score, attemptNumber };
    
    // Add to session attempts
    const newAttempts = [...session.recentAttempts, attempt];
    const newAccuracy = AdaptiveEngine.calculateRollingAccuracy(newAttempts);
    const newDifficulty = AdaptiveEngine.determineNextDifficulty(session.currentDifficulty, newAccuracy);
    
    setSession({
      ...session,
      recentAttempts: newAttempts,
      rollingAccuracy: newAccuracy,
      currentDifficulty: newDifficulty
    });

    if (dbSessionId) {
       await updateSessionAccuracy(dbSessionId, newAccuracy, newDifficulty);
    }

    const { needsReteach } = AdaptiveEngine.evaluateReteach(attempt);
    if (needsReteach) {
       // Trigger reteach logic
       setLoading(true);
       const reteachLesson = await generateLesson(topic, session.currentDifficulty, lesson);
       setLesson(reteachLesson);
       // Refresh quiz
       const generatedQuiz = await generateQuiz(topic, reteachLesson, session.currentDifficulty);
       setQuiz(generatedQuiz);
       setLoading(false);
    } else {
       alert("Concept Mastered! Moving to next topic...");
       // Logic to advance topic
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Stitch UI Sidebar Mock */}
      <aside className="w-64 bg-white border-r p-4 hidden md:block">
         <h1 className="text-xl font-bold text-[#0F172A]">Concept Compass</h1>
         <nav className="mt-8 space-y-2">
            <Button variant="ghost">Dashboard</Button>
            <Button variant="primary">AI Tutor</Button>
         </nav>
      </aside>
      
      <main className="flex-1 p-8 max-w-4xl mx-auto">
        {!lesson ? (
          <Card className="p-8 text-center">
            <h2 className="text-2xl font-bold mb-4 text-[#0F172A]">What do you want to learn?</h2>
            <div className="flex gap-4 max-w-md mx-auto">
              <Input 
                value={topic} 
                onChange={(e: any) => setTopic(e.target.value)} 
                placeholder="e.g. React Hooks" 
                className="flex-1"
              />
              <Button onClick={startLearning} disabled={loading}>
                {loading ? 'Thinking...' : 'Start'}
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-6">
            <header className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100">
               <h2 className="text-xl font-semibold text-[#0F172A]">Learning: {topic}</h2>
               <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-slate-500">Level: {session.currentDifficulty}</span>
                  <ProgressRing value={session.rollingAccuracy * 100} />
               </div>
            </header>

            <div className="bg-white/60 backdrop-blur-3xl p-6 rounded-2xl border border-white shadow-xl">
               <ChatBubble sender="ai">
                 <div dangerouslySetInnerHTML={{ __html: lesson }} />
               </ChatBubble>
            </div>

            {quiz && (
               <Card className="p-6">
                  <h3 className="font-bold mb-4">Quick Check</h3>
                  {/* Map quiz.questions here to render UI and calculate score */}
                  <Button onClick={() => handleQuizSubmit(0.66, 1)} variant="primary">Submit Quiz Mock</Button>
               </Card>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
