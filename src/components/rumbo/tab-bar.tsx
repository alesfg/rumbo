import { router, usePathname } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { InicioIcon, MiRumboIcon, RegistroIcon, ResumenIcon } from '@/components/rumbo/icons';

const TABS = [
  { href: '/inicio', label: 'Inicio', Icon: InicioIcon },
  { href: '/registro', label: 'Registro', Icon: RegistroIcon },
  { href: '/resumen', label: 'Resumen', Icon: ResumenIcon },
  { href: '/rumbo', label: 'Mi rumbo', Icon: MiRumboIcon },
] as const;

export function RumboTabBar() {
  const pathname = usePathname();

  return (
    <View className="flex-row border-t border-rumbo-borderAlt bg-rumbo-surface px-2 pb-1.5 pt-2">
      {TABS.map(({ href, label, Icon }) => {
        const active = pathname === href;
        const color = active ? '#E8703A' : '#B7A688';
        return (
          <Pressable
            key={href}
            onPress={() => router.push(href)}
            className="flex-1 items-center justify-center gap-0.5 py-1.5">
            <Icon color={color} />
            <Text style={{ color }} className="font-body-bold text-[10.5px]">
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
