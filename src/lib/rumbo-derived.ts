import type { DayEntry, Habit, Week, WeekTrend } from '@/lib/rumbo-data';

export type MascotState = 'genial' | 'bien' | 'regular' | 'preocupado';

export const MASCOT_LABELS: Record<MascotState, string> = {
  genial: 'genial',
  bien: 'bien',
  regular: 'regular',
  preocupado: 'preocupado',
};

export const MASCOT_STATE_COLORS: Record<MascotState, string> = {
  genial: '#6B8F71',
  bien: '#8FAF7C',
  regular: '#E8B75A',
  preocupado: '#C97064',
};

export function avg(values: number[]) {
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
}

export function allDaysOf(weeks: Week[], currentWeek: Week): DayEntry[] {
  return [...weeks.flatMap((w) => w.days), ...currentWeek.days];
}

export function mascotStateFor(days: DayEntry[]): MascotState {
  const last7 = days.slice(-7);
  const avgMood7 = avg(last7.map((d) => d.mood)) || 3;
  if (avgMood7 >= 4.2) return 'genial';
  if (avgMood7 >= 3.3) return 'bien';
  if (avgMood7 >= 2.5) return 'regular';
  return 'preocupado';
}

export function streakFor(days: DayEntry[], habitId: string) {
  let count = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].activities.includes(habitId)) count++;
    else break;
  }
  return count;
}

export function bubbleMessageFor(todaySubmitted: boolean, exerciseStreak: number) {
  if (!todaySubmitted) return 'Aún no sé cómo ha ido tu día de hoy. ¿Me lo cuentas? Treinta segundos y ya.';
  if (exerciseStreak >= 2) return `Llevas ${exerciseStreak} días seguidos moviéndote. Se nota, y no solo en el ánimo.`;
  return 'Ya tengo lo de hoy apuntado. Seguimos sumando días.';
}

export const TREND_COLOR: Record<WeekTrend, string> = {
  up: '#6B8F71',
  flat: '#E8B75A',
  down: '#C97064',
  pending: '#C9BBA8',
};

export type TrailNode = {
  x: number;
  y: number;
  r: number;
  color: string;
  shortLabel: string;
  weekId: string;
  clickable: boolean;
};

const NODE_POSITIONS = [
  { x: 20, y: 120 },
  { x: 90, y: 45 },
  { x: 195, y: 78 },
  { x: 300, y: 30 },
];

export function trailNodesFor(weeks: Week[], currentWeek: Week): TrailNode[] {
  const allW = [...weeks, currentWeek];
  return allW.map((w, i) => ({
    x: NODE_POSITIONS[i]?.x ?? 300,
    y: NODE_POSITIONS[i]?.y ?? 30,
    r: i === allW.length - 1 ? 9 : 7,
    color: TREND_COLOR[w.trend] ?? '#C9BBA8',
    shortLabel: w.label.replace('Semana del ', '').replace(/ al .*/, ''),
    weekId: w.id,
    clickable: w.status !== 'open',
  }));
}

export function habitStreaksFor(weeks: Week[], currentWeek: Week, habits: Habit[]) {
  const days = allDaysOf(weeks, currentWeek);
  return habits.map((h) => ({ ...h, streak: streakFor(days, h.id) }))
    .filter((h) => h.streak > 0)
    .sort((a, b) => b.streak - a.streak)
    .slice(0, 5)
    .map((h) => ({ ...h, color: h.polarity === 'positive' ? '#6B8F71' : '#C97064' }));
}

export function chartPointsFor(weeks: Week[], currentWeek: Week) {
  const weeksForChart = [...weeks, currentWeek].filter((w) => w.days.length > 0);
  const chartW = 320;
  const chartPad = 10;
  const stepX = (chartW - chartPad * 2) / Math.max(weeksForChart.length - 1, 1);
  const toY = (v: number) => 108 - ((v - 1) / 4) * 90;
  const moodPoints = weeksForChart.map((w, i) => `${chartPad + i * stepX},${toY(avg(w.days.map((d) => d.mood)))}`).join(' ');
  const energyPoints = weeksForChart.map((w, i) => `${chartPad + i * stepX},${toY(avg(w.days.map((d) => d.energy)))}`).join(' ');
  return { moodPoints, energyPoints };
}
