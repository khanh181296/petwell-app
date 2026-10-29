import { useEffect } from 'react'
import { View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg'

import { EmojiPop } from '@/components/motion'

import { type Coat, COAT_COLOR, type Species } from '../species'

const INK = '#2B2A33'
const CHEEK = '#FFB3A7'
const NOSE = '#4A2E22'

type Colors = { body: string; shade: string }

function Face({
  x,
  y,
  s = 1,
  sleepy = false,
}: {
  x: number
  y: number
  s?: number
  sleepy?: boolean
}) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      {sleepy ? (
        <>
          <Path
            d="M-11 -2 Q-8 1 -5 -2"
            stroke={INK}
            strokeWidth={2.2}
            fill="none"
            strokeLinecap="round"
          />
          <Path
            d="M5 -2 Q8 1 11 -2"
            stroke={INK}
            strokeWidth={2.2}
            fill="none"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <Circle cx={-8} cy={-2} r={3.4} fill={INK} />
          <Circle cx={8} cy={-2} r={3.4} fill={INK} />
          <Circle cx={-6.9} cy={-3.3} r={1.2} fill="#fff" />
          <Circle cx={9.1} cy={-3.3} r={1.2} fill="#fff" />
        </>
      )}
      <Circle cx={-14} cy={5} r={3.4} fill={CHEEK} opacity={0.85} />
      <Circle cx={14} cy={5} r={3.4} fill={CHEEK} opacity={0.85} />
    </G>
  )
}

function Dog({ body, shade }: Colors) {
  return (
    <G>
      <Ellipse cx={60} cy={86} rx={28} ry={20} fill={body} />
      <Rect x={40} y={96} width={9} height={16} rx={4.5} fill={shade} />
      <Rect x={71} y={96} width={9} height={16} rx={4.5} fill={shade} />
      <Circle cx={60} cy={52} r={25} fill={body} />
      <Ellipse cx={36} cy={50} rx={9} ry={17} fill={shade} transform="rotate(18 36 50)" />
      <Ellipse cx={84} cy={50} rx={9} ry={17} fill={shade} transform="rotate(-18 84 50)" />
      <Ellipse cx={60} cy={63} rx={12} ry={9} fill="#FFF6EA" />
      <Ellipse cx={60} cy={58} rx={4.5} ry={3.2} fill={NOSE} />
      <Path
        d="M55 66 Q60 70 65 66"
        stroke={INK}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
      <Face x={60} y={48} />
    </G>
  )
}

function Cat({ body, shade }: Colors) {
  return (
    <G>
      <Ellipse cx={60} cy={88} rx={26} ry={20} fill={body} />
      <Rect x={44} y={98} width={8} height={14} rx={4} fill={shade} />
      <Rect x={68} y={98} width={8} height={14} rx={4} fill={shade} />
      <Path d="M38 40 L42 16 L56 32 Z" fill={body} />
      <Path d="M82 40 L78 16 L64 32 Z" fill={body} />
      <Path d="M42 34 L44 22 L51 30 Z" fill={CHEEK} />
      <Path d="M78 34 L76 22 L69 30 Z" fill={CHEEK} />
      <Circle cx={60} cy={52} r={24} fill={body} />
      <Path d="M57 59 L63 59 L60 62 Z" fill={NOSE} />
      <Path
        d="M56 64 Q60 67 64 64"
        stroke={INK}
        strokeWidth={1.8}
        fill="none"
        strokeLinecap="round"
      />
      <Path
        d="M44 60 H30 M44 64 L31 68 M76 60 H90 M76 64 L89 68"
        stroke={INK}
        strokeWidth={1.2}
        strokeLinecap="round"
        opacity={0.6}
      />
      <Face x={60} y={49} />
    </G>
  )
}

function Rabbit({ body, shade }: Colors) {
  return (
    <G>
      <Ellipse cx={48} cy={24} rx={8} ry={22} fill={body} />
      <Ellipse cx={72} cy={24} rx={8} ry={22} fill={body} />
      <Ellipse cx={48} cy={26} rx={4} ry={15} fill={CHEEK} />
      <Ellipse cx={72} cy={26} rx={4} ry={15} fill={CHEEK} />
      <Ellipse cx={60} cy={88} rx={27} ry={22} fill={body} />
      <Circle cx={86} cy={96} r={7} fill="#FFFFFF" />
      <Ellipse cx={46} cy={108} rx={9} ry={5} fill={shade} />
      <Ellipse cx={74} cy={108} rx={9} ry={5} fill={shade} />
      <Circle cx={60} cy={56} r={23} fill={body} />
      <Path d="M57 62 L63 62 L60 65 Z" fill={NOSE} />
      <Rect
        x={57}
        y={66}
        width={6}
        height={5}
        rx={1.5}
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth={0.8}
      />
      <Face x={60} y={53} />
    </G>
  )
}

function Hamster({ body, shade, long = false }: Colors & { long?: boolean }) {
  return (
    <G>
      <Ellipse cx={60} cy={72} rx={long ? 42 : 36} ry={34} fill={body} />
      <Ellipse cx={60} cy={84} rx={long ? 30 : 24} ry={18} fill="#FFF6EA" />
      <Circle cx={34} cy={42} r={9} fill={shade} />
      <Circle cx={86} cy={42} r={9} fill={shade} />
      <Circle cx={34} cy={42} r={4.5} fill={CHEEK} />
      <Circle cx={86} cy={42} r={4.5} fill={CHEEK} />
      <Ellipse cx={46} cy={104} rx={7} ry={4} fill={shade} />
      <Ellipse cx={74} cy={104} rx={7} ry={4} fill={shade} />
      <Circle cx={60} cy={70} r={3} fill={NOSE} />
      <Path
        d="M56 74 Q60 77 64 74"
        stroke={INK}
        strokeWidth={1.8}
        fill="none"
        strokeLinecap="round"
      />
      <Face x={60} y={62} s={1.05} />
    </G>
  )
}

function Bird({ body, shade }: Colors) {
  return (
    <G>
      <Path
        d="M58 20 Q62 8 66 18 Q70 10 70 22"
        stroke={shade}
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
      />
      <Ellipse cx={60} cy={66} rx={32} ry={38} fill={body} />
      <Ellipse cx={86} cy={74} rx={10} ry={20} fill={shade} transform="rotate(-20 86 74)" />
      <Ellipse cx={34} cy={74} rx={10} ry={20} fill={shade} transform="rotate(20 34 74)" />
      <Ellipse cx={60} cy={82} rx={18} ry={18} fill="#FFF6EA" />
      <Path d="M54 58 L66 58 L60 67 Z" fill="#F5A623" />
      <Path d="M52 104 V112 M68 104 V112" stroke="#F5A623" strokeWidth={3} strokeLinecap="round" />
      <Face x={60} y={50} />
    </G>
  )
}

function Fish({ body, shade }: Colors) {
  return (
    <G>
      <Path d="M90 60 L114 40 L112 80 Z" fill={shade} />
      <Ellipse cx={58} cy={60} rx={38} ry={28} fill={body} />
      <Path d="M52 34 Q62 18 74 36 Z" fill={shade} />
      <Path d="M54 86 Q62 98 70 84 Z" fill={shade} />
      <Path
        d="M70 48 Q76 60 70 72 M80 50 Q86 60 80 70"
        stroke={shade}
        strokeWidth={2}
        fill="none"
      />
      <Path
        d="M30 66 Q36 71 42 66"
        stroke={INK}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
      <Circle cx={30} cy={56} r={3.6} fill={INK} />
      <Circle cx={31.2} cy={54.8} r={1.2} fill="#fff" />
      <Circle cx={44} cy={58} r={3.6} fill={INK} />
      <Circle cx={45.2} cy={56.8} r={1.2} fill="#fff" />
      <Circle cx={24} cy={64} r={3} fill={CHEEK} />
      <Circle cx={51} cy={66} r={3} fill={CHEEK} />
      <Circle cx={96} cy={26} r={3} fill="#BFE6FA" />
      <Circle cx={104} cy={16} r={2} fill="#BFE6FA" />
    </G>
  )
}

function Turtle({ shade }: Colors) {
  return (
    <G>
      <Ellipse cx={34} cy={96} rx={9} ry={6} fill="#8CC56A" />
      <Ellipse cx={86} cy={96} rx={9} ry={6} fill="#8CC56A" />
      <Path d="M24 90 Q60 22 96 90 Z" fill="#5E9F5E" />
      <Path
        d="M44 80 L52 62 L68 62 L76 80 Z M52 62 L60 48 L68 62"
        stroke="#3E7A45"
        strokeWidth={2.4}
        fill="none"
      />
      <Rect x={20} y={86} width={80} height={8} rx={4} fill={shade} />
      <Circle cx={100} cy={72} r={16} fill="#8CC56A" />
      <Face x={100} y={70} s={0.7} />
      <Path
        d="M96 78 Q100 81 104 78"
        stroke={INK}
        strokeWidth={1.6}
        fill="none"
        strokeLinecap="round"
      />
    </G>
  )
}

/** A wagging tail for dogs and cats, drawn on its own layer so it can swing */
function Tail({ species, body }: { species: Species; body: string }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 120 120">
      {species === 'dog' ? (
        <Path
          d="M86 84 Q104 74 100 56"
          stroke={body}
          strokeWidth={8}
          fill="none"
          strokeLinecap="round"
        />
      ) : (
        <Path
          d="M84 92 Q108 92 104 70 Q101 58 108 52"
          stroke={body}
          strokeWidth={7}
          fill="none"
          strokeLinecap="round"
        />
      )}
    </Svg>
  )
}

/**
 * A drawn pet of the chosen species and coat. It breathes gently, dogs and cats wag their
 * tails, and each `cheerKey` change makes it hop with a heart.
 */
export function PetArt({
  species,
  coat,
  size = 120,
  sleepy = false,
  cheerKey = 0,
  still = false,
}: {
  species: Species
  coat: Coat
  size?: number
  sleepy?: boolean
  cheerKey?: number
  /** No breathing or wagging: for small pictures in lists, to spare the battery */
  still?: boolean
}) {
  const colors = COAT_COLOR[coat]
  const breathe = useSharedValue(0)
  const wag = useSharedValue(0)
  const hop = useSharedValue(0)
  useEffect(() => {
    if (still) return
    breathe.value = withRepeat(
      withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    )
    wag.value = withRepeat(
      withTiming(1, { duration: sleepy ? 1400 : 260, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    )
  }, [breathe, wag, sleepy, still])
  useEffect(() => {
    if (!cheerKey) return
    hop.value = withSequence(
      withTiming(1, { duration: 160, easing: Easing.out(Easing.quad) }),
      withSpring(0, { damping: 4, stiffness: 220 }),
      withDelay(60, withTiming(0.6, { duration: 140 })),
      withSpring(0, { damping: 5, stiffness: 220 }),
    )
  }, [cheerKey, hop])
  const bodyStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -size * 0.12 * hop.value },
      { scaleY: 1 + 0.025 * breathe.value },
      { scaleX: 1 - 0.01 * breathe.value },
    ],
  }))
  const tailStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(wag.value - 0.5) * 28}deg` }],
  }))
  const wags = species === 'dog' || species === 'cat'

  return (
    <View style={{ width: size, height: size }}>
      <Animated.View style={[{ position: 'absolute', width: size, height: size }, bodyStyle]}>
        {wags && (
          <Animated.View
            style={[
              { position: 'absolute', width: size, height: size, transformOrigin: '72% 75%' },
              tailStyle,
            ]}
          >
            <Tail species={species} body={colors.shade} />
          </Animated.View>
        )}
        <Svg width={size} height={size} viewBox="0 0 120 120">
          <Ellipse cx={60} cy={114} rx={30} ry={4} fill="#00000014" />
          {species === 'dog' && <Dog {...colors} />}
          {species === 'cat' && <Cat {...colors} />}
          {species === 'rabbit' && <Rabbit {...colors} />}
          {species === 'hamster' && <Hamster {...colors} />}
          {species === 'guineaPig' && <Hamster {...colors} long />}
          {species === 'bird' && <Bird {...colors} />}
          {species === 'fish' && <Fish {...colors} />}
          {species === 'turtle' && <Turtle {...colors} />}
          {sleepy && species !== 'fish' && (
            <Path
              d="M96 20 H106 L96 30 H106"
              stroke="#7DBEF0"
              strokeWidth={2.4}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </Svg>
      </Animated.View>
      {cheerKey > 0 && (
        <View
          pointerEvents="none"
          style={{ position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center' }}
        >
          <EmojiPop emoji="💖" popKey={String(cheerKey)} size={size * 0.3} />
        </View>
      )}
    </View>
  )
}
