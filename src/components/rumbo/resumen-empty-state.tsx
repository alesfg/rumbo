import { Text, View } from 'react-native';

const STATS = [
  { emoji: '🏃', stat: '73%', text: 'de la gente que registra su ejercicio a diario acaba haciéndolo 3+ veces por semana en un mes.' },
  { emoji: '📱', stat: '1 de cada 2', text: 'personas que hacen seguimiento de sus hábitos identifica las pantallas hasta tarde como su principal fuga.' },
  { emoji: '🌙', stat: '68%', text: 'nota mejor calidad de sueño solo con anotar cómo durmió cada noche, sin cambiar nada más.' },
];

export function ResumenEmptyState() {
  return (
    <View>
      <View className="mb-5 flex-row items-start gap-2">
        <View className="h-[30px] w-[30px] items-center justify-center rounded-full bg-rumbo-surfaceMascot">
          <Text className="text-base">🦊</Text>
        </View>
        <View
          className="max-w-[280px] rounded-[18px] rounded-tl-[4px] bg-white p-3.5"
          style={{ shadowColor: '#3A2A1F', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } }}>
          <Text className="text-[14.5px] leading-[1.4] text-rumbo-text">
            Todavía no tengo una semana tuya que analizar — pero esto es lo que suelo ver en cuanto la gente empieza a registrar:
          </Text>
        </View>
      </View>

      {STATS.map((s, i) => (
        <View key={i} className="mb-3 flex-row items-center gap-3 rounded-2xl bg-rumbo-surfaceWarm p-4">
          <Text className="text-2xl">{s.emoji}</Text>
          <View className="flex-1">
            <Text className="font-display-bold text-base text-rumbo-orangeDark">{s.stat}</Text>
            <Text className="mt-0.5 font-body-medium text-[13px] leading-[1.35] text-rumbo-text">{s.text}</Text>
          </View>
        </View>
      ))}

      <Text className="mt-2 font-body-semibold text-[13px] text-rumbo-textSecondary">
        Haz tu check-in de hoy en Registro — en cuanto cierres tu primera semana, aquí aparece tu propio resumen.
      </Text>
    </View>
  );
}
