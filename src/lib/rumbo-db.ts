import { getSupabase } from '@/lib/supabase';
import type { ChatMessage, ChatRole, DayEntry, DeepAnswer, Habit, HabitPolarity, Summary } from '@/lib/rumbo-data';

export async function fetchCheckIns(userId: string): Promise<DayEntry[]> {
  const { data, error } = await getSupabase()
    .from('rumbo_check_ins')
    .select('day, mood, energy, sleep, activities, note')
    .eq('user_id', userId)
    .order('day', { ascending: true });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    date: row.day,
    mood: row.mood,
    energy: row.energy,
    sleep: row.sleep,
    activities: row.activities ?? [],
    note: row.note ?? '',
  }));
}

export async function upsertCheckIn(userId: string, entry: DayEntry): Promise<void> {
  const { error } = await getSupabase()
    .from('rumbo_check_ins')
    .upsert(
      {
        user_id: userId,
        day: entry.date,
        mood: entry.mood,
        energy: entry.energy,
        sleep: entry.sleep,
        activities: entry.activities,
        note: entry.note,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,day' }
    );
  if (error) throw error;
}

export async function fetchWeeklySummaries(userId: string): Promise<Record<string, Summary>> {
  const { data, error } = await getSupabase()
    .from('rumbo_weekly_summaries')
    .select('week_start, positivos, negativos, direccion, preguntas')
    .eq('user_id', userId);
  if (error) throw error;
  const result: Record<string, Summary> = {};
  for (const row of data ?? []) {
    result[row.week_start] = {
      positivos: row.positivos,
      negativos: row.negativos,
      direccion: row.direccion,
      preguntas: row.preguntas,
    };
  }
  return result;
}

export async function insertWeeklySummary(userId: string, weekStart: string, summary: Summary): Promise<void> {
  const { error } = await getSupabase()
    .from('rumbo_weekly_summaries')
    .upsert(
      {
        user_id: userId,
        week_start: weekStart,
        positivos: summary.positivos,
        negativos: summary.negativos,
        direccion: summary.direccion,
        preguntas: summary.preguntas,
      },
      { onConflict: 'user_id,week_start' }
    );
  if (error) throw error;
}

export async function fetchChatMessages(userId: string): Promise<Record<string, ChatMessage[]>> {
  const { data, error } = await getSupabase()
    .from('rumbo_chat_messages')
    .select('week_start, role, content')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  const result: Record<string, ChatMessage[]> = {};
  for (const row of data ?? []) {
    const list = result[row.week_start] ?? (result[row.week_start] = []);
    list.push({ role: row.role as ChatRole, text: row.content });
  }
  return result;
}

export async function insertChatMessage(userId: string, weekStart: string, role: ChatRole, content: string): Promise<void> {
  const { error } = await getSupabase()
    .from('rumbo_chat_messages')
    .insert({ user_id: userId, week_start: weekStart, role, content });
  if (error) throw error;
}

export async function fetchCustomHabits(userId: string): Promise<Habit[]> {
  const { data, error } = await getSupabase()
    .from('rumbo_custom_habits')
    .select('id, label, emoji, polarity')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []).map((row) => ({ id: row.id, label: row.label, emoji: row.emoji, polarity: row.polarity as HabitPolarity }));
}

export async function insertCustomHabit(userId: string, habit: Omit<Habit, 'id'>): Promise<Habit> {
  const { data, error } = await getSupabase()
    .from('rumbo_custom_habits')
    .insert({ user_id: userId, label: habit.label, emoji: habit.emoji, polarity: habit.polarity })
    .select('id, label, emoji, polarity')
    .single();
  if (error) throw error;
  return { id: data.id, label: data.label, emoji: data.emoji, polarity: data.polarity as HabitPolarity };
}

export async function deleteCustomHabit(userId: string, habitId: string): Promise<void> {
  const { error } = await getSupabase().from('rumbo_custom_habits').delete().eq('user_id', userId).eq('id', habitId);
  if (error) throw error;
}

export async function fetchDeepAnswersForWeek(userId: string, weekStart: string, weekEnd: string): Promise<DeepAnswer[]> {
  const { data, error } = await getSupabase()
    .from('rumbo_deep_answers')
    .select('day, question, answer')
    .eq('user_id', userId)
    .gte('day', weekStart)
    .lte('day', weekEnd);
  if (error) throw error;
  return data ?? [];
}

export async function fetchTodayDeepAnswer(userId: string, day: string): Promise<DeepAnswer | null> {
  const { data, error } = await getSupabase()
    .from('rumbo_deep_answers')
    .select('day, question, answer')
    .eq('user_id', userId)
    .eq('day', day)
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}

export async function insertDeepAnswer(userId: string, day: string, question: string, answer: string): Promise<void> {
  const { error } = await getSupabase().from('rumbo_deep_answers').insert({ user_id: userId, day, question, answer });
  if (error) throw error;
}

export async function fetchUserContext(userId: string): Promise<{ id: string; fact: string }[]> {
  const { data, error } = await getSupabase()
    .from('rumbo_user_context')
    .select('id, fact')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function insertUserContextFact(userId: string, fact: string): Promise<{ id: string; fact: string }> {
  const { data, error } = await getSupabase()
    .from('rumbo_user_context')
    .insert({ user_id: userId, fact })
    .select('id, fact')
    .single();
  if (error) throw error;
  return data;
}

export async function deleteUserContextFact(userId: string, id: string): Promise<void> {
  const { error } = await getSupabase().from('rumbo_user_context').delete().eq('user_id', userId).eq('id', id);
  if (error) throw error;
}
