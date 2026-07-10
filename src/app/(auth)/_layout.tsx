import { Redirect, Slot } from 'expo-router';

import { useAuthStore } from '@/store/authStore';

export default function AuthGroupLayout() {
  const session = useAuthStore((s) => s.session);

  if (session) return <Redirect href="/inicio" />;

  return <Slot />;
}
