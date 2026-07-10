import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path, Polyline } from 'react-native-svg';

import { RumboScreen } from '@/components/rumbo/rumbo-screen';
import { useRumboWeeks } from '@/hooks/use-rumbo-weeks';
import { chartPointsFor, habitStreaksFor, trailNodesFor } from '@/lib/rumbo-derived';
import { HABITS } from '@/lib/rumbo-data';
import { useAuthStore } from '@/store/authStore';
import { useRumboStore } from '@/store/rumboStore';

export default function MiRumboScreen() {
  const { weeks, currentWeek } = useRumboWeeks();
  const customHabits = useRumboStore((s) => s.customHabits);
  const userContext = useRumboStore((s) => s.userContext);
  const removeUserContextFact = useRumboStore((s) => s.removeUserContextFact);
  const selectSummaryWeek = useRumboStore((s) => s.selectSummaryWeek);
  const setTab = useRumboStore((s) => s.setTab);
  const signOut = useAuthStore((s) => s.signOut);

  const hasAnyData = weeks.length > 0 || currentWeek.days.length > 0;

  const trailNodes = trailNodesFor(weeks, currentWeek);
  const { moodPoints, energyPoints } = chartPointsFor(weeks, currentWeek);
  const habitStreaks = habitStreaksFor(weeks, currentWeek, [...HABITS, ...customHabits]);

  const goToWeek = (weekId: string) => {
    selectSummaryWeek(weekId);
    setTab('resumen');
    router.push('/resumen');
  };

  return (
    <RumboScreen>
      <Text className="mb-3.5 font-display-bold text-2xl text-rumbo-text">Mi rumbo</Text>

      {!hasAnyData && (
        <View className="mb-5 rounded-[22px] bg-rumbo-surfaceWarm px-4 py-5">
          <Text className="font-body-medium text-[14.5px] leading-[1.4] text-rumbo-textSecondary">
            Aún no tienes datos — haz tu primer check-in en Registro y empieza a ver tu trayectoria aquí.
          </Text>
        </View>
      )}

      {hasAnyData && (
        <>
          <View className="mb-5 rounded-[22px] bg-rumbo-surfaceWarm px-4 py-5">
            <Text className="mb-3.5 font-display-bold text-sm text-rumbo-textMuted">Trayectoria semanal</Text>
            <Svg width="100%" height={150} viewBox="0 0 320 150">
              <Path d="M20,120 Q90,40 160,80 T300,30" stroke="#F3D9BC" strokeWidth={6} fill="none" strokeLinecap="round" />
              {trailNodes.map((n) => (
                <Circle key={n.weekId} cx={n.x} cy={n.y} r={n.r} fill={n.color} onPress={n.clickable ? () => goToWeek(n.weekId) : undefined} />
              ))}
            </Svg>
            <View className="mt-1.5 flex-row justify-between">
              {trailNodes.map((n) => (
                <Pressable key={n.weekId} disabled={!n.clickable} onPress={() => goToWeek(n.weekId)} className="flex-1">
                  <Text className="text-center font-body-semibold text-[11px] text-rumbo-textSecondary">{n.shortLabel}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View className="mb-5 rounded-[22px] border-[1.5px] border-rumbo-borderAlt bg-rumbo-surface px-4 py-5">
            <Text className="mb-1 font-display-bold text-sm text-rumbo-text">Tendencia mensual</Text>
            <View className="mb-2.5 flex-row gap-3.5">
              <Text className="font-body-bold text-xs text-rumbo-orange">● Ánimo</Text>
              <Text className="font-body-bold text-xs text-rumbo-blue">● Energía</Text>
            </View>
            <Svg width="100%" height={120} viewBox="0 0 320 120">
              <Polyline points={moodPoints} fill="none" stroke="#E8703A" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
              <Polyline points={energyPoints} fill="none" stroke="#7FA8B8" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2,6" />
            </Svg>
          </View>

          <Text className="mb-2.5 font-display-bold text-sm text-rumbo-text">Rachas activas</Text>
          {habitStreaks.map((h) => (
            <View
              key={h.id}
              className="mb-2 flex-row items-center gap-3 rounded-2xl bg-white px-3.5 py-3"
              style={{ shadowColor: '#3A2A1F', shadowOpacity: 0.05, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } }}>
              <Text className="text-xl">{h.emoji}</Text>
              <Text className="flex-1 font-body-semibold text-sm text-rumbo-text">{h.label}</Text>
              <Text style={{ color: h.color }} className="font-display-bold text-sm">
                🔥 {h.streak}
              </Text>
            </View>
          ))}
        </>
      )}

      {userContext.length > 0 && (
        <>
          <Text className="mb-2.5 mt-2 font-display-bold text-sm text-rumbo-text">Lo que Rumbo sabe de ti</Text>
          {userContext.map((f) => (
            <View
              key={f.id}
              className="mb-2 flex-row items-center gap-3 rounded-2xl bg-white px-3.5 py-3"
              style={{ shadowColor: '#3A2A1F', shadowOpacity: 0.05, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } }}>
              <Text className="flex-1 font-body-medium text-[13.5px] leading-[1.35] text-rumbo-text">{f.fact}</Text>
              <Pressable onPress={() => removeUserContextFact(f.id)} hitSlop={8}>
                <Text className="font-display-bold text-rumbo-textSecondary">✕</Text>
              </Pressable>
            </View>
          ))}
          <Text className="mb-2 font-body text-[12px] text-rumbo-textSecondary">
            Rumbo va anotando cosas de tus resúmenes semanales para acordarse de ti. Puedes borrar cualquiera cuando quieras.
          </Text>
        </>
      )}

      <Pressable
        onPress={() => signOut()}
        className="mt-6 self-start rounded-[14px] border-[1.5px] border-rumbo-borderWarm bg-white px-4 py-2.5">
        <Text className="font-display-bold text-sm text-rumbo-orangeDark">Cerrar sesión</Text>
      </Pressable>
    </RumboScreen>
  );
}
