import * as Haptics from 'expo-haptics'
import { useEffect } from 'react'
import { Pressable, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Ellipse } from 'react-native-svg'

import { Text } from '@/components/ui'
import { playEffect } from '@/lib/sound'
import { useThemeColors } from '@/lib/theme'

import type { TabBarProps } from './fun-tab-bar'

/** Each tab stamps its own colour of paw print */
const PAWS = ['#FFCC4D', '#7DBEF0', '#F48FB1', '#A4D65E'] as const

const NAVY = '#1F2A44'

/** A paw print: one pad and four toes */
function Paw({ color, size }: { color: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Ellipse cx={20} cy={26} rx={10} ry={8.5} fill={color} />
      <Ellipse cx={8} cy={16} rx={4} ry={5} fill={color} transform="rotate(-20 8 16)" />
      <Ellipse cx={15.5} cy={9} rx={4} ry={5.2} fill={color} />
      <Ellipse cx={24.5} cy={9} rx={4} ry={5.2} fill={color} />
      <Ellipse cx={32} cy={16} rx={4} ry={5} fill={color} transform="rotate(20 32 16)" />
    </Svg>
  )
}

/**
 * Petwell's tab bar: a navy bar where choosing a tab stamps a coloured paw print behind
 * its icon, like a pet walking across the screen.
 */
export function PawTabBar({
  state,
  descriptors,
  navigation,
  emoji,
}: TabBarProps & { emoji: Record<string, string> }) {
  const insets = useSafeAreaInsets()
  const { colors } = useThemeColors()
  return (
    <View
      style={{ paddingBottom: Math.max(insets.bottom, 10), backgroundColor: colors.background }}
      className="px-3 pt-1.5"
    >
      <View
        className="flex-row rounded-[26px] px-1 py-1.5"
        style={{
          backgroundColor: NAVY,
          shadowColor: NAVY,
          shadowOpacity: 0.3,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
          elevation: 10,
        }}
      >
        {state.routes.map((route, index) => {
          const focused = state.index === index
          const options = descriptors[route.key]!.options
          const label = typeof options.title === 'string' ? options.title : route.name
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            })
            if (!focused && !event.defaultPrevented) {
              void Haptics.selectionAsync()
              playEffect('tap')
              navigation.navigate(route.name, route.params)
            }
          }
          return (
            <PawTab
              key={route.key}
              paw={PAWS[index % PAWS.length]!}
              emoji={emoji[route.name] ?? '•'}
              label={label}
              focused={focused}
              onPress={onPress}
              testID={options.tabBarButtonTestID}
            />
          )
        })}
      </View>
    </View>
  )
}

function PawTab({
  paw,
  emoji,
  label,
  focused,
  onPress,
  testID,
}: {
  paw: string
  emoji: string
  label: string
  focused: boolean
  onPress: () => void
  testID?: string
}) {
  const stamp = useSharedValue(focused ? 1 : 0)
  const hop = useSharedValue(0)
  useEffect(() => {
    // A stamp lands fast from a little above, then settles
    stamp.value = focused
      ? withSequence(
          withTiming(0, { duration: 0 }),
          withTiming(1, { duration: 220, easing: Easing.out(Easing.back(2)) }),
        )
      : withTiming(0, { duration: 160 })
    if (focused)
      hop.value = withSequence(
        withTiming(-6, { duration: 120 }),
        withSpring(0, { damping: 5, stiffness: 240 }),
      )
  }, [focused, stamp, hop])
  const pawStyle = useAnimatedStyle(() => ({
    opacity: stamp.value,
    transform: [{ scale: 1.5 - 0.5 * stamp.value }, { rotate: `${-12 + 12 * stamp.value}deg` }],
  }))
  const icon = useAnimatedStyle(() => ({ transform: [{ translateY: hop.value }] }))

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={label}
      testID={testID}
      onPress={onPress}
      className="flex-1 items-center gap-0.5"
    >
      <View className="h-11 w-12 items-center justify-center">
        <Animated.View pointerEvents="none" style={[{ position: 'absolute' }, pawStyle]}>
          <Paw color={paw} size={46} />
        </Animated.View>
        <Animated.Text style={[{ fontSize: 21, marginTop: 6, opacity: focused ? 1 : 0.75 }, icon]}>
          {emoji}
        </Animated.Text>
      </View>
      <Text
        variant="caption"
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={{ color: focused ? paw : '#C9CFE0' }}
        className={focused ? 'font-nunito-black text-[11px]' : 'text-[11px]'}
      >
        {label}
      </Text>
    </Pressable>
  )
}
