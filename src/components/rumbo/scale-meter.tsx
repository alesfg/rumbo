import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import type { ScaleOption } from '@/lib/rumbo-data';

const BAR_HEIGHTS = [14, 21, 28, 34, 40];

type Props = {
  icon: ReactNode;
  label: string;
  scale: ScaleOption[];
  value: number;
  onSelect: (v: number) => void;
};

export function ScaleMeter({ icon, label, scale, value, onSelect }: Props) {
  const word = scale.find((o) => o.v === value)?.word ?? '—';

  return (
    <View className="mb-5">
      <View className="mb-2.5 flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          {icon}
          <Text className="font-display-bold text-[15px] text-rumbo-text">{label}</Text>
        </View>
        <Text className="font-body-bold text-[13px] text-rumbo-orange">{word}</Text>
      </View>
      <View className="h-10 flex-row items-end gap-1.5">
        {scale.map((opt, i) => {
          const filled = value >= opt.v;
          const isSelected = value === opt.v;
          return (
            <Pressable
              key={opt.v}
              onPress={() => onSelect(opt.v)}
              style={{
                flex: 1,
                height: BAR_HEIGHTS[i],
                borderRadius: 8,
                backgroundColor: filled ? '#E8703A' : '#EEDFC8',
                opacity: !filled && value ? 0.6 : 1,
                borderWidth: isSelected ? 2 : 0,
                borderColor: '#C85A2A',
              }}
            />
          );
        })}
      </View>
    </View>
  );
}
