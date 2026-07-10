import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { AddHabitCard } from '@/components/rumbo/add-habit-card';
import { DeepQuestionCard } from '@/components/rumbo/deep-question-card';
import { EnergyIcon, MoodIcon, SleepIcon } from '@/components/rumbo/icons';
import { RumboScreen } from '@/components/rumbo/rumbo-screen';
import { ScaleMeter } from '@/components/rumbo/scale-meter';
import { formatSpanishDayLabel, todayISO } from '@/lib/dates';
import { ENERGY_SCALE, HABITS, MOOD_SCALE, SLEEP_SCALE } from '@/lib/rumbo-data';
import { useRumboStore } from '@/store/rumboStore';

const HABIT_COLORS = {
  positive: { bg: '#E3EEE1', text: '#4E6E54', selBg: '#6B8F71', selText: '#fff' },
  negative: { bg: '#F6E3DF', text: '#A15B4F', selBg: '#C97064', selText: '#fff' },
} as const;

function wordFor(scale: { v: number; word: string }[], v: number) {
  return scale.find((o) => o.v === v)?.word ?? '';
}

export default function RegistroScreen() {
  const checkIns = useRumboStore((s) => s.checkIns);
  const draft = useRumboStore((s) => s.draft);
  const editing = useRumboStore((s) => s.editing);
  const customHabits = useRumboStore((s) => s.customHabits);
  const pendingDeepQuestion = useRumboStore((s) => s.pendingDeepQuestion);
  const setDraftField = useRumboStore((s) => s.setDraftField);
  const toggleDraftActivity = useRumboStore((s) => s.toggleDraftActivity);
  const submitToday = useRumboStore((s) => s.submitToday);
  const editToday = useRumboStore((s) => s.editToday);
  const addCustomHabit = useRumboStore((s) => s.addCustomHabit);
  const submitDeepAnswer = useRumboStore((s) => s.submitDeepAnswer);
  const dismissDeepQuestion = useRumboStore((s) => s.dismissDeepQuestion);

  const [addingHabit, setAddingHabit] = useState(false);

  const allHabits = [...HABITS, ...customHabits];

  const today = todayISO();
  const todayEntry = checkIns.find((c) => c.date === today);
  const todaySubmitted = !!todayEntry;
  const showForm = !todaySubmitted || editing;
  const showSummary = todaySubmitted && !editing;

  const saveDisabled = !(draft.mood && draft.energy && draft.sleep);

  return (
    <RumboScreen>
      <Text className="mb-0.5 font-display-bold text-2xl text-rumbo-text">¿Qué tal hoy?</Text>
      <Text className="mb-[18px] font-body-semibold text-sm text-rumbo-textSecondary">{formatSpanishDayLabel(today)} · 30 segundos y listos</Text>

      {showForm && (
        <>
          <ScaleMeter icon={<MoodIcon />} label="Ánimo" scale={MOOD_SCALE} value={draft.mood} onSelect={(v) => setDraftField('mood', v)} />
          <ScaleMeter icon={<EnergyIcon />} label="Energía" scale={ENERGY_SCALE} value={draft.energy} onSelect={(v) => setDraftField('energy', v)} />
          <ScaleMeter icon={<SleepIcon />} label="Sueño" scale={SLEEP_SCALE} value={draft.sleep} onSelect={(v) => setDraftField('sleep', v)} />

          <Text className="mb-2.5 font-display-bold text-[15px] text-rumbo-text">¿Qué se ha colado hoy?</Text>
          <View className="mb-3 flex-row flex-wrap gap-2">
            {allHabits.map((h) => {
              const selected = draft.activities.includes(h.id);
              const c = HABIT_COLORS[h.polarity];
              return (
                <Pressable
                  key={h.id}
                  onPress={() => toggleDraftActivity(h.id)}
                  style={{ backgroundColor: selected ? c.selBg : c.bg, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 100 }}>
                  <Text style={{ color: selected ? c.selText : c.text }} className="font-body-semibold text-[13.5px]">
                    {h.emoji} {h.label}
                  </Text>
                </Pressable>
              );
            })}
            {!addingHabit && (
              <Pressable
                onPress={() => setAddingHabit(true)}
                className="rounded-full border-[1.5px] border-dashed border-rumbo-border px-3.5 py-[9px]">
                <Text className="font-body-semibold text-[13.5px] text-rumbo-textSecondary">+ Añadir hábito</Text>
              </Pressable>
            )}
          </View>

          {addingHabit && (
            <AddHabitCard
              onCancel={() => setAddingHabit(false)}
              onSave={(habit) => {
                addCustomHabit(habit);
                setAddingHabit(false);
              }}
            />
          )}

          <Text className="mb-2 font-display-bold text-[15px] text-rumbo-text">Nota libre (opcional)</Text>
          <TextInput
            value={draft.note}
            onChangeText={(v) => setDraftField('note', v)}
            placeholder="Algo que quieras contarle a Rumbo…"
            placeholderTextColor="#B7A688"
            multiline
            className="mb-5 min-h-[64px] rounded-[14px] border-[1.5px] border-rumbo-border bg-rumbo-surface p-3.5 font-body text-[14.5px] text-rumbo-text"
            textAlignVertical="top"
          />

          <Pressable
            onPress={submitToday}
            disabled={saveDisabled}
            style={{ backgroundColor: saveDisabled ? '#EEDFC8' : '#E8703A', borderRadius: 16, paddingVertical: 15 }}>
            <Text style={{ color: saveDisabled ? '#B7A688' : '#fff' }} className="text-center font-display-bold text-base">
              Guardar check-in
            </Text>
          </Pressable>
        </>
      )}

      {showSummary && todayEntry && (
        <View className="mt-1 rounded-[20px] bg-rumbo-surfaceWarm p-[18px]">
          <Text className="mb-2.5 font-display-bold text-base text-rumbo-text">✅ Ya tengo lo de hoy</Text>
          <View className="mb-3 flex-row flex-wrap gap-2">
            <View className="rounded-full bg-white px-3 py-1.5">
              <Text className="font-body-bold text-[12.5px] text-rumbo-text">Ánimo: {wordFor(MOOD_SCALE, todayEntry.mood)}</Text>
            </View>
            <View className="rounded-full bg-white px-3 py-1.5">
              <Text className="font-body-bold text-[12.5px] text-rumbo-text">Energía: {wordFor(ENERGY_SCALE, todayEntry.energy)}</Text>
            </View>
            <View className="rounded-full bg-white px-3 py-1.5">
              <Text className="font-body-bold text-[12.5px] text-rumbo-text">Sueño: {wordFor(SLEEP_SCALE, todayEntry.sleep)}</Text>
            </View>
          </View>
          <View className="mb-3.5 flex-row flex-wrap gap-1.5">
            {todayEntry.activities.map((id) => {
              const h = allHabits.find((x) => x.id === id);
              if (!h) return null;
              const c = HABIT_COLORS[h.polarity];
              return (
                <View key={id} style={{ backgroundColor: c.bg, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100 }}>
                  <Text style={{ color: c.text }} className="font-body-semibold text-[12.5px]">
                    {h.emoji} {h.label}
                  </Text>
                </View>
              );
            })}
          </View>
          <Pressable onPress={editToday} className="self-start rounded-[14px] border-[1.5px] border-rumbo-borderWarm bg-white px-4 py-2.5">
            <Text className="font-display-bold text-sm text-rumbo-orangeDark">Editar</Text>
          </Pressable>
        </View>
      )}

      {showSummary && pendingDeepQuestion && (
        <DeepQuestionCard question={pendingDeepQuestion} onSubmit={submitDeepAnswer} onDismiss={dismissDeepQuestion} />
      )}
    </RumboScreen>
  );
}
