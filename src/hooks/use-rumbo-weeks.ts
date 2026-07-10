import { buildWeeks } from '@/lib/rumbo-weeks';
import { useRumboStore } from '@/store/rumboStore';

export function useRumboWeeks() {
  const checkIns = useRumboStore((s) => s.checkIns);
  const summaries = useRumboStore((s) => s.summaries);
  const chatByWeek = useRumboStore((s) => s.chatByWeek);
  return buildWeeks(checkIns, summaries, chatByWeek);
}
