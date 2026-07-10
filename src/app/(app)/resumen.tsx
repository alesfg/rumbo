import { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { ResumenEmptyState } from '@/components/rumbo/resumen-empty-state';
import { RumboTabBar } from '@/components/rumbo/tab-bar';
import { useRumboWeeks } from '@/hooks/use-rumbo-weeks';
import { useRumboStore } from '@/store/rumboStore';

const foxAvatarStyle = { width: 30, height: 30, borderRadius: 15, backgroundColor: '#FFEFDC', alignItems: 'center' as const, justifyContent: 'center' as const };
const bubbleShadow = { shadowColor: '#3A2A1F', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } };

export default function ResumenScreen() {
  const { weeks } = useRumboWeeks();
  const selectedSummaryWeekId = useRumboStore((s) => s.selectedSummaryWeekId);
  const selectSummaryWeek = useRumboStore((s) => s.selectSummaryWeek);
  const summaryLoading = useRumboStore((s) => s.summaryLoading);
  const summaryError = useRumboStore((s) => s.summaryError);
  const generateSummary = useRumboStore((s) => s.generateSummary);
  const chatInput = useRumboStore((s) => s.chatInput);
  const setChatInput = useRumboStore((s) => s.setChatInput);
  const chatLoadingWeekId = useRumboStore((s) => s.chatLoadingWeekId);
  const sendChatMessage = useRumboStore((s) => s.sendChatMessage);

  const [inputHeight, setInputHeight] = useState(46);
  const revealedWeekIds = useRef(new Set<string>()).current;

  if (weeks.length === 0) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-rumbo-bg">
        <Text className="mb-3.5 px-5 font-display-bold text-2xl text-rumbo-text">Resumen semanal</Text>
        <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 16 }}>
          <ResumenEmptyState />
        </ScrollView>
        <RumboTabBar />
      </SafeAreaView>
    );
  }

  const selectedWeek = weeks.find((w) => w.id === selectedSummaryWeekId) ?? weeks[weeks.length - 1];
  const hasSummary = !!selectedWeek.summary;
  const chatTyping = chatLoadingWeekId === selectedSummaryWeekId;
  const chatSendDisabled = !chatInput.trim() || chatTyping;

  const shouldRevealDirection = hasSummary && !revealedWeekIds.has(selectedWeek.id);
  if (hasSummary) revealedWeekIds.add(selectedWeek.id);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-rumbo-bg">
      <Text className="mb-3.5 px-5 font-display-bold text-2xl text-rumbo-text">Resumen semanal</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }} className="mb-4 grow-0">
        {weeks.map((w) => {
          const active = w.id === selectedSummaryWeekId;
          return (
            <Pressable
              key={w.id}
              onPress={() => selectSummaryWeek(w.id)}
              style={{ backgroundColor: active ? '#3A2A1F' : '#FFF3E2', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 100 }}>
              <Text style={{ color: active ? '#fff' : '#C08A4E' }} className="font-body-bold text-[12.5px]">
                {w.label.replace('Semana del ', '')}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView className="flex-1 px-5" keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 16 }}>
        {hasSummary && selectedWeek.summary && (
          <>
            <View className="mb-3 flex-row items-start gap-2">
              <View style={foxAvatarStyle}>
                <Text className="text-base">🦊</Text>
              </View>
              <View style={[{ backgroundColor: '#fff', borderRadius: 18, borderTopLeftRadius: 4, padding: 14, maxWidth: 280 }, bubbleShadow]}>
                <Text className="mb-1.5 font-display-bold text-[14.5px] text-rumbo-green-sel">Lo bueno 🌱</Text>
                {selectedWeek.summary.positivos.map((p, i) => (
                  <Text key={i} className="mb-1 text-[14.5px] leading-[1.4] text-rumbo-text">
                    • {p}
                  </Text>
                ))}
              </View>
            </View>

            <View className="mb-3 flex-row items-start gap-2">
              <View style={foxAvatarStyle}>
                <Text className="text-base">🦊</Text>
              </View>
              <View style={[{ backgroundColor: '#fff', borderRadius: 18, borderTopLeftRadius: 4, padding: 14, maxWidth: 280 }, bubbleShadow]}>
                <Text className="mb-1.5 font-display-bold text-[14.5px] text-[#B4695D]">Lo que se cuela 👀</Text>
                {selectedWeek.summary.negativos.map((n, i) => (
                  <Text key={i} className="mb-1 text-[14.5px] leading-[1.4] text-rumbo-text">
                    • {n}
                  </Text>
                ))}
              </View>
            </View>

            <Animated.View
              entering={shouldRevealDirection ? ZoomIn.duration(450) : undefined}
              className="mb-4 rounded-[18px] bg-rumbo-text p-4">
              <Text className="mb-1.5 font-display-bold text-[11.5px] uppercase tracking-wide text-rumbo-gold">Tu dirección</Text>
              <Text className="font-display-semibold text-base leading-[1.4] text-white">{selectedWeek.summary.direccion}</Text>
            </Animated.View>

            {selectedWeek.chat.map((m, i) => {
              const isUser = m.role === 'user';
              return (
                <View key={i} className={`mb-3 flex-row gap-2 ${isUser ? 'justify-end' : ''}`}>
                  {!isUser && (
                    <View style={foxAvatarStyle}>
                      <Text className="text-base">🦊</Text>
                    </View>
                  )}
                  <View
                    style={
                      isUser
                        ? { backgroundColor: '#E8703A', borderRadius: 18, borderTopRightRadius: 4, padding: 12, maxWidth: 240 }
                        : [{ backgroundColor: '#fff', borderRadius: 18, borderTopLeftRadius: 4, padding: 12, maxWidth: 260 }, bubbleShadow]
                    }>
                    <Text className={`text-[14.5px] leading-[1.4] ${isUser ? 'text-white' : 'text-rumbo-text'}`}>{m.text}</Text>
                  </View>
                </View>
              );
            })}

            {chatTyping && (
              <View className="mb-3 flex-row gap-2">
                <View style={foxAvatarStyle}>
                  <Text className="text-base">🦊</Text>
                </View>
                <View style={[{ backgroundColor: '#fff', borderRadius: 18, borderTopLeftRadius: 4, paddingHorizontal: 16, paddingVertical: 14 }, bubbleShadow]}>
                  <Text className="text-xl tracking-[2px] text-[#C9BBA8]">···</Text>
                </View>
              </View>
            )}

            <View className="mt-2 flex-row items-end gap-2">
              <TextInput
                value={chatInput}
                onChangeText={setChatInput}
                placeholder="Responde a Rumbo…"
                placeholderTextColor="#B7A688"
                multiline
                onContentSizeChange={(e) => setInputHeight(Math.min(Math.max(46, e.nativeEvent.contentSize.height + 16), 120))}
                style={{ height: inputHeight }}
                className="flex-1 rounded-[24px] border-[1.5px] border-rumbo-border bg-rumbo-surface px-4 py-3 font-body text-[14.5px] text-rumbo-text"
              />
              <Pressable
                onPress={() => sendChatMessage(selectedWeek.id)}
                disabled={chatSendDisabled}
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 23,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: chatSendDisabled ? '#EEDFC8' : '#E8703A',
                }}>
                <Text style={{ color: chatSendDisabled ? '#B7A688' : '#fff' }} className="text-base">
                  ➤
                </Text>
              </Pressable>
            </View>
          </>
        )}

        {!hasSummary && (
          <>
            <View className="mb-4 flex-row items-start gap-2">
              <View style={foxAvatarStyle}>
                <Text className="text-base">🦊</Text>
              </View>
              <View style={[{ backgroundColor: '#fff', borderRadius: 18, borderTopLeftRadius: 4, padding: 14, maxWidth: 280 }, bubbleShadow]}>
                <Text className="text-[14.5px] leading-[1.4] text-rumbo-text">
                  Esta semana ya se cerró y aún no le he echado un vistazo. ¿Te cuento cómo te ha ido?
                </Text>
              </View>
            </View>
            <Pressable
              onPress={() => generateSummary(selectedWeek.id)}
              disabled={summaryLoading}
              style={{ backgroundColor: summaryLoading ? '#EEDFC8' : '#3A2A1F', borderRadius: 16, paddingVertical: 15 }}>
              <Text style={{ color: summaryLoading ? '#B7A688' : '#fff' }} className="text-center font-display-bold text-[15.5px]">
                {summaryLoading ? 'Pensando…' : 'Generar resumen ✨'}
              </Text>
            </Pressable>
            {summaryError && <Text className="mt-2.5 font-body-semibold text-[13.5px] text-[#B4695D]">{summaryError}</Text>}
          </>
        )}
      </ScrollView>

      <RumboTabBar />
    </SafeAreaView>
  );
}
