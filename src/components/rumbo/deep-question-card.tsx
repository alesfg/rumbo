import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

type Props = {
  question: string;
  onSubmit: (answer: string) => void;
  onDismiss: () => void;
};

export function DeepQuestionCard({ question, onSubmit, onDismiss }: Props) {
  const [answer, setAnswer] = useState('');

  return (
    <View className="mt-4 rounded-[18px] bg-rumbo-text p-4">
      <Text className="mb-1.5 font-display-bold text-[11.5px] uppercase tracking-wide text-rumbo-gold">Antes de irte…</Text>
      <Text className="mb-3 font-display-semibold text-[15px] leading-[1.4] text-white">{question}</Text>
      <TextInput
        value={answer}
        onChangeText={setAnswer}
        placeholder="Lo que te apetezca contarme…"
        placeholderTextColor="#9C876F"
        multiline
        className="mb-3 min-h-[56px] rounded-[12px] bg-white/10 p-3 font-body text-[14px] text-white"
        style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
      />
      <View className="flex-row gap-2">
        <Pressable onPress={onDismiss} className="flex-1 rounded-[12px] py-2.5" style={{ backgroundColor: 'rgba(255,255,255,0.12)' }}>
          <Text className="text-center font-body-semibold text-[13px] text-white">Ahora no</Text>
        </Pressable>
        <Pressable
          onPress={() => answer.trim() && onSubmit(answer)}
          disabled={!answer.trim()}
          style={{ flex: 1, borderRadius: 12, paddingVertical: 10, backgroundColor: answer.trim() ? '#E8703A' : 'rgba(255,255,255,0.12)' }}>
          <Text className="text-center font-display-bold text-[13px] text-white">Enviar</Text>
        </Pressable>
      </View>
    </View>
  );
}
