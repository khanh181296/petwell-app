import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'

import { Screen, Text } from '@/components/ui'
import { Passport, PetArt, usePetStore, weightsOf } from '@/features/pets'

/** Every pet as a passport card, and a card to add another */
export default function PetsScreen() {
  const { t } = useTranslation()
  const pets = usePetStore((state) => state.pets)
  const weights = usePetStore((state) => state.weights)

  return (
    <Screen scroll contentClassName="gap-4 pb-8">
      <Text variant="h1">{t('pets.title')}</Text>
      {pets.map((pet, index) => (
        <Pressable
          key={pet.id}
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/pet', params: { id: pet.id } })}
          testID={`pet-${pet.id}`}
          className="active:scale-[0.98]"
        >
          <Passport pet={pet} index={index} weight={weightsOf(weights, pet.id).at(-1)?.kg} still />
        </Pressable>
      ))}
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/pet-edit')}
        testID="add-pet"
        className="flex-row items-center gap-3 rounded-3xl border-2 border-dashed border-primary/50 bg-secondary/60 p-4 active:opacity-80"
      >
        <View className="flex-row">
          <PetArt species="dog" coat="ginger" size={60} still />
          <PetArt species="cat" coat="grey" size={60} still />
        </View>
        <View className="flex-1">
          <Text variant="h3">➕ {t('pets.add')}</Text>
          <Text variant="caption" tone="muted">
            {t('pets.addHint')}
          </Text>
        </View>
      </Pressable>
    </Screen>
  )
}
