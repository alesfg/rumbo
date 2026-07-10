import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { MOUTH_CONTROL_Y, type MascotState } from '@/lib/rumbo-derived';

type Props = {
  state: MascotState;
  size?: number;
};

export function FoxMascot({ state, size = 128 }: Props) {
  const mouthPath = `M65,122 Q100,${MOUTH_CONTROL_Y[state]} 135,122`;
  const worried = state === 'preocupado';
  const showBlush = state === 'genial' || state === 'bien';

  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Ellipse cx={100} cy={150} rx={70} ry={40} fill="#E8703A" />
      <Path d="M40,90 L20,20 L85,70 Z" fill="#E8703A" />
      <Path d="M160,90 L180,20 L115,70 Z" fill="#E8703A" />
      <Path d="M46,88 L32,42 L80,72 Z" fill="#FFF3E2" />
      <Path d="M154,88 L168,42 L120,72 Z" fill="#FFF3E2" />
      <Ellipse cx={100} cy={110} rx={62} ry={58} fill="#E8703A" />
      <Path d="M100,150 L68,110 Q100,95 132,110 Z" fill="#FFF3E2" />
      <Circle cx={78} cy={102} r={9} fill="#3A2A1F" />
      <Circle cx={122} cy={102} r={9} fill="#3A2A1F" />
      <Circle cx={81} cy={99} r={2.4} fill="#fff" />
      <Circle cx={125} cy={99} r={2.4} fill="#fff" />
      {worried && (
        <>
          <Path d="M64,80 L84,88" stroke="#3A2A1F" strokeWidth={4} strokeLinecap="round" />
          <Path d="M136,80 L116,88" stroke="#3A2A1F" strokeWidth={4} strokeLinecap="round" />
          <Path d="M156,58 Q162,72 154,78 Q146,72 152,58 Z" fill="#7FA8B8" />
        </>
      )}
      <Path d="M94,112 L106,112 L100,122 Z" fill="#3A2A1F" />
      <Path d={mouthPath} stroke="#3A2A1F" strokeWidth={6} fill="none" strokeLinecap="round" />
      {showBlush && (
        <>
          <Ellipse cx={70} cy={118} rx={9} ry={6} fill="#F0A98A" opacity={0.7} />
          <Ellipse cx={130} cy={118} rx={9} ry={6} fill="#F0A98A" opacity={0.7} />
        </>
      )}
    </Svg>
  );
}
