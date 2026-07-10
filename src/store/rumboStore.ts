import { create } from 'zustand';

import { extractUserContext, generateWeeklySummary, sendChatReply } from '@/lib/claude';
import { todayISO } from '@/lib/dates';
import { DEEP_QUESTIONS, type ChatMessage, type DayEntry, type Habit, type Summary } from '@/lib/rumbo-data';
import {
  deleteCustomHabit,
  deleteUserContextFact,
  fetchChatMessages,
  fetchCheckIns,
  fetchCustomHabits,
  fetchDeepAnswersForWeek,
  fetchTodayDeepAnswer,
  fetchUserContext,
  fetchWeeklySummaries,
  insertChatMessage,
  insertCustomHabit,
  insertDeepAnswer,
  insertUserContextFact,
  insertWeeklySummary,
  upsertCheckIn,
} from '@/lib/rumbo-db';
import { buildWeeks } from '@/lib/rumbo-weeks';

export type Draft = {
  mood: number;
  energy: number;
  sleep: number;
  activities: string[];
  note: string;
};

export type RumboTab = 'inicio' | 'registro' | 'resumen' | 'rumbo';

type UserContextFact = { id: string; fact: string };

type RumboState = {
  userId: string | null;
  loaded: boolean;
  checkIns: DayEntry[];
  summaries: Record<string, Summary>;
  chatByWeek: Record<string, ChatMessage[]>;
  customHabits: Habit[];
  userContext: UserContextFact[];

  draft: Draft;
  editing: boolean;
  activeTab: RumboTab;
  selectedSummaryWeekId: string | null;
  summaryLoading: boolean;
  summaryError: string | null;
  chatInput: string;
  chatLoadingWeekId: string | null;
  pendingDeepQuestion: string | null;

  loadAll: (userId: string) => Promise<void>;
  setTab: (tab: RumboTab) => void;
  goToResumenLatest: () => void;
  setDraftField: <K extends keyof Draft>(field: K, value: Draft[K]) => void;
  toggleDraftActivity: (id: string) => void;
  submitToday: () => Promise<void>;
  editToday: () => void;
  selectSummaryWeek: (id: string) => void;
  generateSummary: (weekId: string) => Promise<void>;
  setChatInput: (v: string) => void;
  sendChatMessage: (weekId: string) => Promise<void>;
  addCustomHabit: (habit: Omit<Habit, 'id'>) => Promise<void>;
  removeCustomHabit: (habitId: string) => Promise<void>;
  submitDeepAnswer: (answer: string) => Promise<void>;
  dismissDeepQuestion: () => void;
  removeUserContextFact: (id: string) => Promise<void>;
};

export const useRumboStore = create<RumboState>((set, get) => ({
  userId: null,
  loaded: false,
  checkIns: [],
  summaries: {},
  chatByWeek: {},
  customHabits: [],
  userContext: [],

  draft: { mood: 0, energy: 0, sleep: 0, activities: [], note: '' },
  editing: false,
  activeTab: 'inicio',
  selectedSummaryWeekId: null,
  summaryLoading: false,
  summaryError: null,
  chatInput: '',
  chatLoadingWeekId: null,
  pendingDeepQuestion: null,

  loadAll: async (userId) => {
    const [checkIns, summaries, chatByWeek, customHabits, userContext, todayDeepAnswer] = await Promise.all([
      fetchCheckIns(userId),
      fetchWeeklySummaries(userId),
      fetchChatMessages(userId),
      fetchCustomHabits(userId),
      fetchUserContext(userId),
      fetchTodayDeepAnswer(userId, todayISO()),
    ]);
    const { weeks } = buildWeeks(checkIns, summaries, chatByWeek);
    const lastClosedWithoutSummary = [...weeks].reverse().find((w) => !w.summary);
    const defaultSelected = lastClosedWithoutSummary?.id ?? weeks[weeks.length - 1]?.id ?? null;

    // Deep-question cadence: every 4th check-in, rotating category. Only relevant if
    // today's check-in was already submitted (e.g. app closed before answering) and
    // isn't answered yet — a fresh check-in still to come is handled in submitToday().
    const todayIndex = checkIns.findIndex((c) => c.date === todayISO());
    const dueForDeepQuestion = todayIndex >= 0 && (todayIndex + 1) % 4 === 0 && !todayDeepAnswer;
    const pendingDeepQuestion = dueForDeepQuestion
      ? DEEP_QUESTIONS[Math.floor(todayIndex / 4) % DEEP_QUESTIONS.length].question
      : null;

    set({
      userId,
      checkIns,
      summaries,
      chatByWeek,
      customHabits,
      userContext,
      loaded: true,
      selectedSummaryWeekId: defaultSelected,
      pendingDeepQuestion,
    });
  },

  setTab: (tab) => set({ activeTab: tab }),
  goToResumenLatest: () =>
    set((s) => {
      const { weeks } = buildWeeks(s.checkIns, s.summaries, s.chatByWeek);
      const lastClosedWithoutSummary = [...weeks].reverse().find((w) => !w.summary);
      return {
        activeTab: 'resumen',
        selectedSummaryWeekId: lastClosedWithoutSummary?.id ?? weeks[weeks.length - 1]?.id ?? s.selectedSummaryWeekId,
      };
    }),

  setDraftField: (field, value) => set((s) => ({ draft: { ...s.draft, [field]: value } })),

  toggleDraftActivity: (id) =>
    set((s) => {
      const has = s.draft.activities.includes(id);
      return {
        draft: {
          ...s.draft,
          activities: has ? s.draft.activities.filter((a) => a !== id) : [...s.draft.activities, id],
        },
      };
    }),

  submitToday: async () => {
    const { userId, draft, checkIns } = get();
    if (!userId) return;
    const entry: DayEntry = {
      date: todayISO(),
      mood: draft.mood || 3,
      energy: draft.energy || 3,
      sleep: draft.sleep || 3,
      activities: draft.activities,
      note: draft.note,
    };
    await upsertCheckIn(userId, entry);
    const without = checkIns.filter((c) => c.date !== entry.date);
    const nextCheckIns = [...without, entry].sort((a, b) => a.date.localeCompare(b.date));

    const isNewEntry = !checkIns.some((c) => c.date === entry.date);
    const nextCount = without.length + 1;
    const dueForDeepQuestion = isNewEntry && nextCount % 4 === 0;
    const pendingDeepQuestion = dueForDeepQuestion
      ? DEEP_QUESTIONS[Math.floor(without.length / 4) % DEEP_QUESTIONS.length].question
      : get().pendingDeepQuestion;

    set({ checkIns: nextCheckIns, editing: false, pendingDeepQuestion });
  },

  editToday: () =>
    set((s) => {
      const today = todayISO();
      const entry = s.checkIns.find((c) => c.date === today);
      return {
        draft: entry
          ? { mood: entry.mood, energy: entry.energy, sleep: entry.sleep, activities: [...entry.activities], note: entry.note }
          : { mood: 3, energy: 3, sleep: 3, activities: [], note: '' },
        editing: true,
      };
    }),

  selectSummaryWeek: (id) => set({ selectedSummaryWeekId: id, summaryError: null }),

  generateSummary: async (weekId) => {
    const { userId, checkIns, summaries, chatByWeek, userContext } = get();
    if (!userId) return;
    set({ summaryLoading: true, summaryError: null });
    const { weeks, currentWeek } = buildWeeks(checkIns, summaries, chatByWeek);
    const week = [...weeks, currentWeek].find((w) => w.id === weekId);
    if (!week) {
      set({ summaryLoading: false });
      return;
    }
    try {
      const contextFacts = userContext.map((c) => c.fact);
      const summary = await generateWeeklySummary(week, contextFacts);
      await insertWeeklySummary(userId, weekId, summary);
      const seedChat: ChatMessage[] = summary.preguntas?.[0] ? [{ role: 'assistant', text: summary.preguntas[0] }] : [];
      if (seedChat[0]) await insertChatMessage(userId, weekId, 'assistant', seedChat[0].text);
      set((s) => ({
        summaries: { ...s.summaries, [weekId]: summary },
        chatByWeek: { ...s.chatByWeek, [weekId]: seedChat },
        summaryLoading: false,
      }));

      // Best-effort context extraction — never blocks or fails the summary itself.
      const weekEnd = week.days.length ? week.days[week.days.length - 1].date : weekId;
      const deepAnswers = await fetchDeepAnswersForWeek(userId, weekId, weekEnd);
      const facts = await extractUserContext(week, deepAnswers);
      for (const fact of facts) {
        const saved = await insertUserContextFact(userId, fact);
        set((s) => ({ userContext: [...s.userContext, saved] }));
      }
    } catch {
      set({
        summaryLoading: false,
        summaryError: 'No he podido pensar el resumen ahora mismo. ¿Lo intentamos otra vez?',
      });
    }
  },

  setChatInput: (v) => set({ chatInput: v }),

  sendChatMessage: async (weekId) => {
    const { userId, chatInput, checkIns, summaries, chatByWeek, userContext } = get();
    const text = chatInput.trim();
    if (!text || !userId) return;
    set((s) => ({
      chatInput: '',
      chatByWeek: { ...s.chatByWeek, [weekId]: [...(s.chatByWeek[weekId] ?? []), { role: 'user', text }] },
      chatLoadingWeekId: weekId,
    }));
    await insertChatMessage(userId, weekId, 'user', text);

    const { weeks, currentWeek } = buildWeeks(checkIns, summaries, chatByWeek);
    const week = [...weeks, currentWeek].find((w) => w.id === weekId);
    const history = [...(chatByWeek[weekId] ?? []), { role: 'user' as const, text }];
    const contextFacts = userContext.map((c) => c.fact);
    try {
      const reply = await sendChatReply(week!, week?.summary ?? null, history, contextFacts);
      await insertChatMessage(userId, weekId, 'assistant', reply.trim());
      set((s) => ({
        chatByWeek: { ...s.chatByWeek, [weekId]: [...(s.chatByWeek[weekId] ?? []), { role: 'assistant', text: reply.trim() }] },
        chatLoadingWeekId: null,
      }));
    } catch {
      const fallback = 'Se me ha ido el hilo un momento — ¿me lo repites?';
      await insertChatMessage(userId, weekId, 'assistant', fallback);
      set((s) => ({
        chatByWeek: { ...s.chatByWeek, [weekId]: [...(s.chatByWeek[weekId] ?? []), { role: 'assistant', text: fallback }] },
        chatLoadingWeekId: null,
      }));
    }
  },

  addCustomHabit: async (habit) => {
    const { userId } = get();
    if (!userId) return;
    const saved = await insertCustomHabit(userId, habit);
    set((s) => ({ customHabits: [...s.customHabits, saved] }));
  },

  removeCustomHabit: async (habitId) => {
    const { userId } = get();
    if (!userId) return;
    await deleteCustomHabit(userId, habitId);
    set((s) => ({ customHabits: s.customHabits.filter((h) => h.id !== habitId) }));
  },

  submitDeepAnswer: async (answer) => {
    const { userId, pendingDeepQuestion } = get();
    if (!userId || !pendingDeepQuestion || !answer.trim()) return;
    const today = todayISO();
    await insertDeepAnswer(userId, today, pendingDeepQuestion, answer.trim());
    set({ pendingDeepQuestion: null });
  },

  dismissDeepQuestion: () => set({ pendingDeepQuestion: null }),

  removeUserContextFact: async (id) => {
    const { userId } = get();
    if (!userId) return;
    await deleteUserContextFact(userId, id);
    set((s) => ({ userContext: s.userContext.filter((f) => f.id !== id) }));
  },
}));
