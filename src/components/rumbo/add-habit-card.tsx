import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { EMOJI_CHOICES, type HabitPolarity } from '@/lib/rumbo-data';

type Props = {
  onSave: (habit: { label: string; emoji: string; polarity: HabitPolarity }) => void;
  onCancel: () => void;
};

export function AddHabitCard({ onSave, onCancel }: Props) {
  const [label, setLabel] = useState('');
  const [emoji, setEmoji] = useState(EMOJI_CHOICES[0]);
  const [polarity, setPolarity] = useState<HabitPolarity>('positive');

  const canSave = label.trim().length > 0;

  return (
    <View className="mb-[18px] rounded-[16px] border-[1.5px] border-rumbo-border bg-rumbo-surface p-3.5">
      <Text className="mb-2 font-display-bold text-sm text-rumbo-text">Nuevo hábito</Text>
      <TextInput
        value={label}
        onChangeText={setLabel}
        placeholder="Nombre del hábito"
        placeholderTextColor="#B7A688"
        className="mb-3 rounded-[12px] border-[1.5px] border-rumbo-border bg-white px-3 py-2.5 font-body text-[14px] text-rumbo-text"
      />

      <View className="mb-3 flex-row flex-wrap gap-1.5">
        {EMOJI_CHOICES.map((e) => (
          <Pressable
            key={e}
            onPress={() => setEmoji(e)}
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: e === emoji ? '#EEDFC8' : '#FFFDF8',
              borderWidth: e === emoji ? 1.5 : 0,
              borderColor: '#C85A2A',
            }}>
            <Text className="text-base">{e}</Text>
          </Pressable>
        ))}
      </View>

      <View className="mb-3 flex-row gap-2">
        <Pressable
          onPress={() => setPolarity('positive')}
          style={{ flex: 1, borderRadius: 10, paddingVertical: 8, backgroundColor: polarity === 'positive' ? '#6B8F71' : '#E3EEE1' }}>
          <Text style={{ color: polarity === 'positive' ? '#fff' : '#4E6E54' }} className="text-center font-body-semibold text-[13px]">
            Positivo
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setPolarity('negative')}
          style={{ flex: 1, borderRadius: 10, paddingVertical: 8, backgroundColor: polarity === 'negative' ? '#C97064' : '#F6E3DF' }}>
          <Text style={{ color: polarity === 'negative' ? '#fff' : '#A15B4F' }} className="text-center font-body-semibold text-[13px]">
            Negativo
          </Text>
        </Pressable>
      </View>

      <View className="flex-row gap-2">
        <Pressable onPress={onCancel} className="flex-1 rounded-[12px] border-[1.5px] border-rumbo-border bg-white py-2.5">
          <Text className="text-center font-body-semibold text-[13px] text-rumbo-textSecondary">Cancelar</Text>
        </Pressable>
        <Pressable
          onPress={() => canSave && onSave({ label: label.trim(), emoji, polarity })}
          disabled={!canSave}
          style={{ flex: 1, borderRadius: 12, paddingVertical: 10, backgroundColor: canSave ? '#E8703A' : '#EEDFC8' }}>
          <Text style={{ color: canSave ? '#fff' : '#B7A688' }} className="text-center font-display-bold text-[13px]">
            Guardar
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
