import { formatWeekLabel, mondayOf, todayISO } from '@/lib/dates';
import { avg } from '@/lib/rumbo-derived';
import type { ChatMessage, DayEntry, Summary, Week } from '@/lib/rumbo-data';

export function buildWeeks(
  checkIns: DayEntry[],
  summaries: Record<string, Summary>,
  chatByWeek: Record<string, ChatMessage[]>
): { weeks: Week[]; currentWeek: Week } {
  const byWeekStart = new Map<string, DayEntry[]>();
  for (const entry of checkIns) {
    const weekStart = mondayOf(entry.date);
    const list = byWeekStart.get(weekStart) ?? [];
    list.push(entry);
    byWeekStart.set(weekStart, list);
  }
  for (const list of byWeekStart.values()) {
    list.sort((a, b) => a.date.localeCompare(b.date));
  }

  const currentWeekStart = mondayOf(todayISO());
  const closedStarts = [...byWeekStart.keys()].filter((ws) => ws < currentWeekStart).sort();

  const weeks: Week[] = [];
  for (let i = 0; i < closedStarts.length; i++) {
    const weekStart = closedStarts[i];
    const days = byWeekStart.get(weekStart) ?? [];
    const summary = summaries[weekStart] ?? null;
    let trend: Week['trend'] = 'pending';
    if (summary) {
      const prevStart = closedStarts[i - 1];
      const prevDays = prevStart ? byWeekStart.get(prevStart) ?? [] : [];
      if (prevDays.length) {
        const cur = avg(days.map((d) => d.mood));
        const prev = avg(prevDays.map((d) => d.mood));
        trend = cur - prev > 0.25 ? 'up' : prev - cur > 0.25 ? 'down' : 'flat';
      } else {
        trend = 'flat';
      }
    }
    weeks.push({
      id: weekStart,
      label: formatWeekLabel(weekStart),
      status: 'closed',
      trend,
      days,
      summary,
      chat: chatByWeek[weekStart] ?? [],
    });
  }

  const currentWeek: Week = {
    id: currentWeekStart,
    label: formatWeekLabel(currentWeekStart),
    status: 'open',
    trend: 'pending',
    days: byWeekStart.get(currentWeekStart) ?? [],
    summary: summaries[currentWeekStart] ?? null,
    chat: chatByWeek[currentWeekStart] ?? [],
  };

  return { weeks, currentWeek };
}
