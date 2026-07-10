import { Redirect } from 'expo-router';

import { useOnboardingStore } from '@/store/onboardingStore';

export default function Index() {
  const onboardingSeen = useOnboardingStore((s) => s.seen);

  if (!onboardingSeen) return <Redirect href="/onboarding" />;
  return <Redirect href="/inicio" />;
}
