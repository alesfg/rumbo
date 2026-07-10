import {
  buildChatContext,
  buildContextExtractionPrompt,
  buildWeeklySummaryPrompt,
  type ChatMessage,
  type DeepAnswer,
  type Summary,
  type Week,
} from '@/lib/rumbo-data';
import { ensureSession, getSupabase } from '@/lib/supabase';

// Calls the `rumbo-ai-complete` Supabase Edge Function, which holds the
// Anthropic API key server-side and forwards { system, messages } to
// Claude's Messages API. Never call Claude directly from the client — the
// key must never ship inside the app bundle.
async function callAiComplete(system: string, messages: { role: 'user' | 'assistant'; content: string }[]) {
  await ensureSession();
  const { data, error } = await getSupabase().functions.invoke('rumbo-ai-complete', {
    body: { system, messages },
  });
  if (error) throw error;
  return data.text as string;
}

function stripJsonFence(text: string) {
  return text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/, '')
    .replace(/```\s*$/, '');
}

export async function generateWeeklySummary(week: Week, userContext?: string[]): Promise<Summary> {
  const { system, messages } = buildWeeklySummaryPrompt(week, userContext);
  const text = await callAiComplete(system, messages);
  return JSON.parse(stripJsonFence(text)) as Summary;
}

export async function sendChatReply(week: Week, summary: Summary | null, history: ChatMessage[], userContext?: string[]): Promise<string> {
  const system = buildChatContext(week, summary, userContext);
  const messages = history.map((m) => ({ role: m.role, content: m.text }));
  const reply = await callAiComplete(system, messages);
  return reply.trim();
}

export async function extractUserContext(week: Week, deepAnswers: DeepAnswer[]): Promise<string[]> {
  const { system, messages } = buildContextExtractionPrompt(week, deepAnswers);
  try {
    const text = await callAiComplete(system, messages);
    const parsed = JSON.parse(stripJsonFence(text)) as { hechos: string[] };
    return parsed.hechos ?? [];
  } catch {
    return [];
  }
}
