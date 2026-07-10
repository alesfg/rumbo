/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      fontFamily: {
        display: ['Baloo2_500Medium'],
        'display-semibold': ['Baloo2_600SemiBold'],
        'display-bold': ['Baloo2_700Bold'],
        'display-extrabold': ['Baloo2_800ExtraBold'],
        body: ['Figtree_400Regular'],
        'body-medium': ['Figtree_500Medium'],
        'body-semibold': ['Figtree_600SemiBold'],
        'body-bold': ['Figtree_700Bold'],
      },
      colors: {
        rumbo: {
          bgOuter: '#EFE6D6',
          bg: '#FFF8EE',
          surface: '#FFFDF8',
          surfaceWarm: '#FFF3E2',
          surfaceMascot: '#FFEFDC',
          mascotGradientEnd: '#FFE3C4',
          orange: '#E8703A',
          orangeDark: '#C85A2A',
          text: '#3A2A1F',
          textSecondary: '#9C876F',
          textMuted: '#C08A4E',
          green: {
            bg: '#E3EEE1',
            text: '#4E6E54',
            sel: '#6B8F71',
          },
          terracotta: {
            bg: '#F6E3DF',
            text: '#A15B4F',
            sel: '#C97064',
          },
          gold: '#E8B75A',
          blue: '#7FA8B8',
          disabledBg: '#EEDFC8',
          disabledText: '#B7A688',
          border: '#EEDFC8',
          borderAlt: '#F0E4D0',
          borderWarm: '#F3D9BC',
        },
      },
    },
  },
  plugins: [],
};
