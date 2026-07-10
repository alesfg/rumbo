import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const KEY = 'rumbo_onboarding_seen';

type OnboardingState = {
  seen: boolean | null; // null = not checked yet
  check: () => void;
  markSeen: () => Promise<void>;
};

export const useOnboardingStore = create<OnboardingState>((set) => ({
  seen: null,
  check: () => {
    AsyncStorage.getItem(KEY).then((value) => set({ seen: value === 'true' }));
  },
  markSeen: async () => {
    await AsyncStorage.setItem(KEY, 'true');
    set({ seen: true });
  },
}));
