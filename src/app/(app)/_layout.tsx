import { Redirect, Slot } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, Image, View } from 'react-native';

import { ensureDailyReminderScheduled } from '@/lib/notifications';
import { useAuthStore } from '@/store/authStore';
import { useRumboStore } from '@/store/rumboStore';

export default function AppGroupLayout() {
  const session = useAuthStore((s) => s.session);
  const loadAll = useRumboStore((s) => s.loadAll);
  const loaded = useRumboStore((s) => s.loaded);
  const loadedUserId = useRumboStore((s) => s.userId);

  const needsLoad = !!session && (!loaded || loadedUserId !== session.user.id);

  useEffect(() => {
    if (session && needsLoad) loadAll(session.user.id);
  }, [session, needsLoad, loadAll]);

  useEffect(() => {
    if (session && !needsLoad) ensureDailyReminderScheduled();
  }, [session, needsLoad]);

  if (!session) return <Redirect href="/login" />;

  if (needsLoad) {
    return (
      <View className="flex-1 items-center justify-center bg-rumbo-bg">
        <Image source={require('@/assets/images/icon.png')} style={{ width: 72, height: 72, borderRadius: 16, marginBottom: 16 }} />
        <ActivityIndicator color="#E8703A" />
      </View>
    );
  }

  return <Slot />;
}
