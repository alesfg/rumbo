import { Image } from 'expo-image';
import { View } from 'react-native';

export function AuthLogo() {
  return (
    <View className="mb-6 items-center">
      <View
        className="overflow-hidden rounded-[24px] border-[1.5px] border-rumbo-borderWarm bg-white p-1.5"
        style={{ shadowColor: '#3A2A1F', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 3 } }}>
        <Image source={require('@/assets/images/icon.png')} style={{ width: 72, height: 72, borderRadius: 18 }} contentFit="cover" />
      </View>
    </View>
  );
}
