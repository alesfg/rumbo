import { Redirect, Slot } from 'expo-router';
import { useEffect } from 'react';

import { useAuthStore } from '@/store/authStore';
import { useRumboStore } from '@/store/rumboStore';

export default function AppGroupLayout() {
  const session = useAuthStore((s) => s.session);
  const loadAll = useRumboStore((s) => s.loadAll);
  const loaded = useRumboStore((s) => s.loaded);

  useEffect(() => {
    if (session && !loaded) loadAll(session.user.id);
  }, [session, loaded, loadAll]);

  if (!session) return <Redirect href="/login" />;

  return <Slot />;
}
