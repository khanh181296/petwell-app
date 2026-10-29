import { LinearGradient } from 'expo-linear-gradient'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import Svg, { Ellipse, G } from 'react-native-svg'

import { Text } from '@/components/ui'

import { ageMonths, humanYears, type Pet } from '../calc'
import { PetArt } from './pet-art'

/** Card colours, one per pet in turn */
const STRIPS: readonly [string, string][] = [
  ['#FFB067', '#FF8A3D'],
  ['#9FD3F7', '#5FA9E6'],
  ['#F9B5CC', '#EE7FA6'],
  ['#C3E58F', '#8CC556'],
]

/** Faint paw prints scattered across the strip */
function PawPattern() {
  const paw = (x: number, y: number, r: number) => (
    <G key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${r}) scale(0.6)`} opacity={0.22}>
      <Ellipse cx={0} cy={6} rx={8} ry={7} fill="#FFFFFF" />
      <Ellipse cx={-9} cy={-3} rx={3.2} ry={4} fill="#FFFFFF" />
      <Ellipse cx={-3.5} cy={-9} rx={3.2} ry={4.2} fill="#FFFFFF" />
      <Ellipse cx={3.5} cy={-9} rx={3.2} ry={4.2} fill="#FFFFFF" />
      <Ellipse cx={9} cy={-3} rx={3.2} ry={4} fill="#FFFFFF" />
    </G>
  )
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
      {[
        [30, 24, -20],
        [120, 60, 15],
        [210, 20, -10],
        [290, 70, 25],
        [360, 28, -15],
      ].map(([x, y, r]) => paw(x!, y!, r!))}
    </Svg>
  )
}

/** Age as "2 years 3 months", or months for the very young */
export function useAgeLabel() {
  const { t } = useTranslation()
  return (months: number) => {
    const years = Math.floor(months / 12)
    const rest = months % 12
    if (!years) return t('age.months', { count: rest })
    if (!rest) return t('age.years', { count: years })
    return `${t('age.years', { count: years })} ${t('age.months', { count: rest })}`
  }
}

/** A pet's ID card: drawn portrait, name, species and the key facts */
export function Passport({
  pet,
  index,
  weight,
  cheerKey = 0,
  still = false,
}: {
  pet: Pet
  index: number
  weight?: number
  cheerKey?: number
  /** Keeps the portrait still, for cards in a list */
  still?: boolean
}) {
  const { t } = useTranslation()
  const ageLabel = useAgeLabel()
  const months = pet.birth ? ageMonths(pet.birth) : null
  const human = months !== null ? humanYears(pet.species, months) : null
  const colors = STRIPS[index % STRIPS.length]!
  return (
    <View
      className="overflow-hidden rounded-3xl bg-card"
      style={{
        elevation: 3,
        shadowColor: '#1F2A44',
        shadowOpacity: 0.1,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
      }}
    >
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ height: 92 }}
      >
        <PawPattern />
        <View className="flex-row items-center justify-between px-4 pt-3">
          <Text
            variant="caption"
            className="font-nunito-black uppercase tracking-widest text-white"
          >
            {t('passport.title')}
          </Text>
          <Text variant="caption" className="text-white/90">
            {t(`species.${pet.species}`)}
          </Text>
        </View>
      </LinearGradient>
      <View className="flex-row gap-3 px-4 pb-4">
        <View className="-mt-14 rounded-3xl border-4 border-card bg-cream">
          <PetArt
            species={pet.species}
            coat={pet.coat}
            size={104}
            cheerKey={cheerKey}
            still={still}
          />
        </View>
        <View className="flex-1 gap-0.5 pt-2">
          <Text variant="h2" numberOfLines={1}>
            {pet.name}
          </Text>
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {[pet.breed, t(`sexes.${pet.sex}`)].filter(Boolean).join(' · ')}
          </Text>
        </View>
      </View>
      <View className="flex-row border-t border-dashed border-border">
        <Fact label={t('passport.age')} value={months !== null ? ageLabel(months) : '—'} />
        <Fact
          label={t('passport.humanAge')}
          value={human !== null ? t('passport.humanYears', { count: human }) : '—'}
        />
        <Fact label={t('passport.weight')} value={weight ? `${weight} kg` : '—'} />
      </View>
    </View>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 items-center gap-0.5 py-3">
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      <Text variant="label" numberOfLines={1}>
        {value}
      </Text>
    </View>
  )
}
