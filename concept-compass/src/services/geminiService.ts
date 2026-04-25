// src/services/geminiService.ts
import { GoogleGenAI } from '@google/genai';

// Initialize SDK. Assumes process.env.GEMINI_API_KEY is set.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

// Simple in-memory cache for repeated concepts
const conceptCache = new Map<string, string>();

export async function generateLesson(subTopic: string, difficulty: string, previousExplanation?: string): Promise<string> {
  const cacheKey = `${subTopic}-${difficulty}-${previousExplanation ? 'reteach' : 'initial'}`;
  if (conceptCache.has(cacheKey)) {
    return conceptCache.get(cacheKey)!;
  }

  const reteachContext = previousExplanation 
    ? `The student didn't understand your previous explanation. Use a DIFFERENT approach (analogies/examples). Previous: ${previousExplanation}` 
    : '';

  const prompt = `You are an adaptive tutor teaching "${subTopic}" at ${difficulty} level.
  ${reteachContext}
  Write a clear explanation in 300 words using Markdown. Include one concrete example.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
    });
    
    const result = response.text || '';
    conceptCache.set(cacheKey, result);
    return result;
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw new Error("Failed to generate lesson. Please try again.");
  }
}

export async function generateQuiz(subTopic: string, lesson: string, difficulty: string) {
  const prompt = `Based on this lesson about "${subTopic}":
  ---
  ${lesson}
  ---
  Generate 3 multiple-choice questions at ${difficulty} level.
  Return valid JSON matching this schema:
  {"questions": [{"question": "...", "options": ["A", "B", "C", "D"], "correctIndex": 0, "explanation": "..."}]}
  Return ONLY JSON, no markdown formatting blocks.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
      config: {
         responseMimeType: "application/json"
      }
    });
    
    return JSON.parse(response.text || '{"questions": []}');
  } catch (error) {
    console.error("Gemini Quiz Error:", error);
    throw new Error("Failed to generate quiz.");
  }
}
