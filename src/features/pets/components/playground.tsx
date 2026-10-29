import { LinearGradient } from 'expo-linear-gradient'
import type { PropsWithChildren } from 'react'
import Svg, { Circle, Path } from 'react-native-svg'

import { useThemeColors } from '@/lib/theme'

/** A little backyard: sky, a cloud, the sun and a strip of grass for the pet to stand on */
export function Playground({ children }: PropsWithChildren) {
  const { scheme } = useThemeColors()
  const dark = scheme === 'dark'
  return (
    <LinearGradient
      colors={dark ? ['#22305A', '#2B3B5E'] : ['#BFE3FF', '#FFF1D6']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={{ borderRadius: 32, overflow: 'hidden' }}
    >
      <Svg
        width="100%"
        height="100%"
        style={{ position: 'absolute' }}
        preserveAspectRatio="none"
        viewBox="0 0 360 200"
      >
        <Circle cx={318} cy={34} r={18} fill={dark ? '#FFF3C4' : '#FFD66B'} />
        <Path
          d="M200 40 Q206 24 224 28 Q232 14 250 22 Q266 20 266 36 Q270 48 254 48 H210 Q196 48 200 40 Z"
          fill="#FFFFFF"
          opacity={dark ? 0.15 : 0.8}
        />
        <Path
          d="M0 172 Q60 156 120 168 Q200 182 260 164 Q320 150 360 166 V200 H0 Z"
          fill={dark ? '#3E6B3F' : '#A4D65E'}
        />
        <Path
          d="M0 184 Q90 172 180 182 Q270 192 360 178 V200 H0 Z"
          fill={dark ? '#2F5530' : '#8CC556'}
        />
      </Svg>
      {children}
    </LinearGradient>
  )
}
