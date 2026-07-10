import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { PulseView } from '@/components/rumbo/pulse-view';
import { RumboScreen } from '@/components/rumbo/rumbo-screen';
import { useRumboWeeks } from '@/hooks/use-rumbo-weeks';
import { formatSpanishDayLabel, todayISO } from '@/lib/dates';
import { allDaysOf, bubbleMessageFor, MASCOT_LABELS, MASCOT_STATE_COLORS, mascotStateFor, streakFor } from '@/lib/rumbo-derived';

const RISK_HOUR = 18;

export default function InicioScreen() {
  const { weeks, currentWeek } = useRumboWeeks();

  const days = allDaysOf(weeks, currentWeek);
  const totalLoggedDays = days.length;
  const mascotState = mascotStateFor(days);

  const today = todayISO();
  const todaySubmitted = currentWeek.days.some((d) => d.date === today);
  const exerciseStreak = streakFor(days, 'ejercicio');
  const screenStreak = streakFor(days, 'pantallas_tarde');

  const atRisk = !todaySubmitted && totalLoggedDays > 0 && new Date().getHours() >= RISK_HOUR;

  const lastWeekWithSummary = [...weeks].reverse().find((w) => w.summary);
  const lastDirectionPhrase =
    lastWeekWithSummary?.summary?.direccion ??
    'Aún no tengo una dirección para ti — cierra tu primera semana y genera un resumen para verla aquí.';

  const bubbleMessage = atRisk
    ? `No pierdas la racha — llevas ${totalLoggedDays} días seguidos y solo te faltan 30 segundos hoy.`
    : bubbleMessageFor(todaySubmitted, exerciseStreak);

  return (
    <RumboScreen>
      <View className="mb-[18px] flex-row items-baseline justify-between">
        <View>
          <Text className="font-display-bold text-[26px] text-rumbo-text">Hola 👋</Text>
          <Text className="font-body-semibold text-sm text-rumbo-textSecondary">{formatSpanishDayLabel(today)}</Text>
        </View>
        <View className="h-[38px] w-[38px] items-center justify-center rounded-xl bg-rumbo-surfaceMascot">
          <Text className="text-lg">🔥{totalLoggedDays}</Text>
        </View>
      </View>

      <LinearGradient
        colors={['#FFEFDC', '#FFE3C4']}
        style={{ borderRadius: 28, paddingHorizontal: 20, paddingTop: 22, paddingBottom: 20, overflow: 'hidden' }}>
        <View className="items-center">
          <Animated.View entering={ZoomIn.springify().damping(12)}>
            <Image source={require('@/assets/images/icon-transparent.png')} style={{ width: 128, height: 128 }} contentFit="contain" />
          </Animated.View>
        </View>
        <View className="mt-0.5 items-center">
          <View className="rounded-full bg-white px-3 py-[3px]">
            <Text style={{ color: MASCOT_STATE_COLORS[mascotState] }} className="font-display-bold text-xs">
              Rumbo · {MASCOT_LABELS[mascotState]}
            </Text>
          </View>
        </View>
        <View
          className="mt-3.5 rounded-[18px] p-4"
          style={{
            backgroundColor: atRisk ? '#F6E3DF' : '#fff',
            shadowColor: '#3A2A1F',
            shadowOpacity: 0.06,
            shadowRadius: 10,
            shadowOffset: { width: 0, height: 2 },
          }}>
          <Text
            style={{ color: atRisk ? '#A15B4F' : undefined }}
            className="font-body-medium text-[15px] leading-[1.45] text-rumbo-text">
            {bubbleMessage}
          </Text>
        </View>
        {!todaySubmitted && (
          <PulseView active={atRisk} style={{ marginTop: 12 }}>
            <Pressable onPress={() => router.push('/registro')} className="rounded-2xl bg-rumbo-orange py-3.5">
              <Text className="text-center font-display-bold text-base text-white">Check-in de hoy →</Text>
            </Pressable>
          </PulseView>
        )}
      </LinearGradient>

      <View className="mt-4 flex-row gap-2.5">
        <PulseView active={exerciseStreak >= 3} style={{ flex: 1 }}>
          <View className="rounded-[18px] bg-rumbo-green-bg p-3.5">
            <Text className="text-[22px]">🏃</Text>
            <Text className="mt-1 font-display-bold text-xl text-rumbo-text">{exerciseStreak} días</Text>
            <Text className="font-body-semibold text-xs text-[#5F7A64]">seguidos con ejercicio</Text>
          </View>
        </PulseView>
        <PulseView active={screenStreak >= 3} style={{ flex: 1 }}>
          <View className="rounded-[18px] bg-rumbo-terracotta-bg p-3.5">
            <Text className="text-[22px]">📱</Text>
            <Text className="mt-1 font-display-bold text-xl text-rumbo-text">{screenStreak} noches</Text>
            <Text className="font-body-semibold text-xs text-rumbo-terracotta-text">de pantalla hasta tarde</Text>
          </View>
        </PulseView>
      </View>

      <View className="mt-4 rounded-[18px] border-[1.5px] border-rumbo-borderWarm bg-rumbo-surfaceWarm p-4">
        <Text className="mb-1.5 font-display-bold text-xs uppercase tracking-wide text-rumbo-textMuted">Tu rumbo ahora mismo</Text>
        <Text className="font-body-medium text-[14.5px] leading-[1.4] text-rumbo-text">{lastDirectionPhrase}</Text>
        <Pressable onPress={() => router.push('/resumen')} className="mt-2.5">
          <Text className="font-display-bold text-[13.5px] text-rumbo-orangeDark">Ver resumen completo →</Text>
        </Pressable>
      </View>
    </RumboScreen>
  );
}
