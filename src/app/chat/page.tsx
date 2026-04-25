'use client';

import { useState, useEffect, FormEvent } from 'react';
import { supabase } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import Toast from '@/components/Toast';
import Link from 'next/link';

interface ChatMessage {
  id?: string;
  role: 'user' | 'assistant';
  content: string; // matches DB schema
}

export default function ChatPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [generatingPlan, setGeneratingPlan] = useState(false);

  // Initialize session and fetch history
  useEffect(() => {
    const initChat = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          router.replace('/login');
          return;
        }
        
        const uid = session.user.id;
        setUserId(uid);

        // Find existing chat session
        const { data: sessions, error: sessionErr } = await supabase
          .from('chat_sessions')
          .select('id')
          .eq('user_id', uid)
          .order('created_at', { ascending: false })
          .limit(1);

        if (sessionErr) throw sessionErr;

        const activeSessionId = sessions?.[0]?.id;

        // If a session exists, load its messages
        if (activeSessionId) {
          setSessionId(activeSessionId);
          const { data: history, error: historyErr } = await supabase
            .from('chat_messages')
            .select('role, content')
            .eq('session_id', activeSessionId)
            .order('created_at', { ascending: true });

          if (historyErr) throw historyErr;
          
          if (history) {
            setMessages(history as ChatMessage[]);
          }
        }
      } catch (err) {
        console.error('Failed to initialize chat:', err);
        setError('Failed to load chat history.');
      } finally {
        setIsInitializing(false);
      }
    };
    initChat();
  }, [router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !userId) return;
    
    const userMessageContent = input.trim();
    setInput('');
    setLoading(true);
    setError(null);

    // Optimistic UI update
    setMessages(prev => [...prev, { role: 'user', content: userMessageContent }]);

    try {
      let activeSessionId = sessionId;

      // Create session if it doesn't exist
      if (!activeSessionId) {
        const { data: newSession, error: newSessionErr } = await supabase
          .from('chat_sessions')
          .insert([{ user_id: userId, title: 'Chat Session' }])
          .select('id')
          .single();
          
        if (newSessionErr) throw newSessionErr;
        activeSessionId = newSession.id;
        setSessionId(activeSessionId);
      }

      // 1. Save user message to DB
      const { error: insertUserErr } = await supabase
        .from('chat_messages')
        .insert([{ session_id: activeSessionId, role: 'user', content: userMessageContent }]);
        
      if (insertUserErr) throw insertUserErr;

      // 2. Fetch Gemini response
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userMessageContent }),
      });
      
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error ?? 'Failed to get response');
      }
      
      const data = await response.json();
      const assistantMessageContent = data.result ?? '';

      // 3. Save assistant message to DB
      const { error: insertAssistantErr } = await supabase
        .from('chat_messages')
        .insert([{ session_id: activeSessionId, role: 'assistant', content: assistantMessageContent }]);
        
      if (insertAssistantErr) throw insertAssistantErr;

      // Update UI with assistant message
      setMessages(prev => [...prev, { role: 'assistant', content: assistantMessageContent }]);

    } catch (err) {
      console.error(err);
      setError((err as Error).message);
    } finally {
      setLoading(false);
      // Auto-focus the input after send
      const inputEl = document.getElementById('chat-input');
      if (inputEl) inputEl.focus();
    }
  };

  const handleGeneratePlan = async () => {
    if (!userId) return;
    setGeneratingPlan(true);
    try {
      const res = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) throw new Error('Failed to generate plan');
      setToastMessage('Plan saved! Your dashboard is updated.');
      setShowToast(true);
    } catch (err) {
      console.error(err);
      setError('Could not generate plan. Please try again.');
    } finally {
      setGeneratingPlan(false);
    }
  };

  if (isInitializing) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="animate-pulse text-on-surface-variant">Loading chat...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background text-on-surface animate-fade-in">
      <Toast
        isVisible={showToast}
        message={toastMessage}
        onClose={() => setShowToast(false)}
      />
      {/* Header */}
      <header className="p-4 border-b border-outline flex justify-between items-center bg-white">
        <Link href="/home" className="text-xl font-bold text-primary font-h1 focus-visible:focus-ring rounded-md outline-none">
          TutorBud
        </Link>
        <button
          type="button"
          className="px-4 py-2 text-sm bg-surface-variant text-on-surface-variant hover:bg-outline-variant transition-colors rounded focus-visible:focus-ring outline-none"
          onClick={() => {
            supabase.auth.signOut();
            router.replace('/login');
          }}
        >
          Sign out
        </button>
      </header>

      {/* Message list */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 bg-surface">
        {messages.length === 0 && !loading && (
          <div className="text-center text-on-surface-variant mt-10">
            <p>No messages yet. Say hi to TutorBud!</p>
          </div>
        )}
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`max-w-[85%] md:max-w-2xl ${msg.role === 'user' ? 'ml-auto' : 'mr-auto'}`}
          >
            <div
              className={`p-4 rounded-2xl ${
                msg.role === 'user' 
                  ? 'bg-primary text-on-primary rounded-br-sm' 
                  : 'bg-white border border-outline-variant text-on-surface rounded-bl-sm shadow-sm'
              }`}
            >
              <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start max-w-[85%] md:max-w-2xl mr-auto">
            <div className="p-4 bg-white border border-outline-variant text-on-surface-variant rounded-2xl rounded-bl-sm shadow-sm animate-pulse">
              TutorBud is typing...
            </div>
          </div>
        )}
        {error && (
          <div className="p-4 mx-auto max-w-2xl bg-error/10 text-error rounded-lg text-center" role="alert">
            {error}
          </div>
        )}

        {/* Generate Plan Button */}
        {messages.length >= 5 && (
          <div className="flex justify-center pt-4">
            <button
              onClick={handleGeneratePlan}
              disabled={generatingPlan || loading}
              className="bg-primary text-on-primary px-8 py-3 rounded-full font-button shadow-lg hover:shadow-xl transition-all disabled:opacity-50 focus-visible:focus-ring outline-none flex items-center gap-2"
            >
              {generatingPlan ? (
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              {generatingPlan ? 'Generating Plan...' : 'Generate My Learning Plan'}
            </button>
          </div>
        )}
      </main>

      {/* Input bar */}
      <div className="p-4 border-t border-outline bg-white">
        <form
          onSubmit={handleSubmit}
          className="max-w-4xl mx-auto flex items-center gap-2"
        >
          <div className="relative flex-1">
            <input
              id="chat-input"
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask TutorBud a question..."
              className="w-full px-4 py-3 bg-surface border border-outline-variant rounded-full focus:outline-none focus-visible:focus-ring transition-all"
              disabled={loading}
              maxLength={2000}
            />
            {input.length > 1800 && (
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-on-surface-variant bg-white/80 px-1">
                {input.length} / 2000
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={loading || !input.trim()}
            title="Send message (Enter)"
            className="px-6 py-3 bg-primary text-on-primary font-medium rounded-full disabled:opacity-50 hover:bg-primary/90 transition-colors focus-visible:focus-ring outline-none"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
