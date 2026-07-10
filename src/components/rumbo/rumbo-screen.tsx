import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RumboTabBar } from '@/components/rumbo/tab-bar';

export function RumboScreen({ children, scrollPadded = true }: { children: ReactNode; scrollPadded?: boolean }) {
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-rumbo-bg">
      <ScrollView
        className="flex-1"
        contentContainerStyle={scrollPadded ? { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 28 } : undefined}
        keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      <View className="bg-rumbo-surface">
        <RumboTabBar />
      </View>
    </SafeAreaView>
  );
}
