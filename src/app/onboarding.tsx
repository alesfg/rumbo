import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useOnboardingStore } from '@/store/onboardingStore';

const SLIDES = [
  {
    title: 'Bienvenido a Rumbo 🦊',
    body: 'Tu compañero zorro para hacer seguimiento de tus hábitos, sin agobios ni discursos motivacionales.',
    showLogo: true,
  },
  {
    title: '30 segundos al día',
    body: 'Cada día nos cuentas cómo estás: ánimo, energía, sueño y qué hábitos se colaron. Así de simple.',
    emoji: '✍️',
  },
  {
    title: 'Un resumen que te entiende',
    body: 'Cada semana, Rumbo analiza tus datos y te cuenta —como un amigo, no como un informe— hacia dónde vas.',
    emoji: '🧭',
  },
];

export default function OnboardingScreen() {
  const markSeen = useOnboardingStore((s) => s.markSeen);
  const [step, setStep] = useState(0);
  const isLast = step === SLIDES.length - 1;
  const slide = SLIDES[step];

  const finish = async () => {
    await markSeen();
    router.replace('/login');
  };

  return (
    <SafeAreaView className="flex-1 bg-rumbo-bg">
      <View className="flex-row justify-end px-5 pt-2">
        <Pressable onPress={finish} hitSlop={12}>
          <Text className="font-body-semibold text-sm text-rumbo-textSecondary">Saltar</Text>
        </Pressable>
      </View>

      <View className="flex-1 items-center justify-center px-8">
        {slide.showLogo ? (
          <Image source={require('@/assets/images/icon-transparent.png')} style={{ width: 140, height: 140 }} contentFit="contain" />
        ) : (
          <Text className="text-[72px]">{slide.emoji}</Text>
        )}
        <Text className="mb-3 mt-6 text-center font-display-bold text-[24px] text-rumbo-text">{slide.title}</Text>
        <Text className="text-center font-body-medium text-[15px] leading-[1.5] text-rumbo-textSecondary">{slide.body}</Text>
      </View>

      <View className="flex-row justify-center gap-1.5 pb-4">
        {SLIDES.map((_, i) => (
          <View
            key={i}
            className="h-2 rounded-full"
            style={{ width: i === step ? 20 : 8, backgroundColor: i === step ? '#E8703A' : '#EEDFC8' }}
          />
        ))}
      </View>

      <View className="px-6 pb-6">
        <Pressable
          onPress={() => (isLast ? finish() : setStep((s) => s + 1))}
          className="rounded-2xl bg-rumbo-orange py-3.5">
          <Text className="text-center font-display-bold text-base text-white">{isLast ? 'Empezar' : 'Siguiente →'}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
