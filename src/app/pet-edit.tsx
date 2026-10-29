import * as Haptics from 'expo-haptics'
import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { dialog, toast } from '@/components/feedback'
import { SubScreen } from '@/components/layout/sub-screen'
import { Button, Chip, DatePicker, Input, Switch, Text } from '@/components/ui'
import {
  type Coat,
  COAT_COLOR,
  COATS,
  dayKey,
  fromKey,
  PetArt,
  type Sex,
  SPECIES,
  type Species,
  usePetStore,
} from '@/features/pets'
import { maybeShowInterstitial } from '@/lib/ads'
import { analytics } from '@/lib/analytics'
import { playEffect } from '@/lib/sound'

const SEXES: readonly Sex[] = ['female', 'male', 'unknown']

/** Oldest pet the date picker allows, in years */
const MAX_AGE_YEARS = 40

/** Adds a pet (`/pet-edit`) or edits one (`?id=`) */
export default function PetEditScreen() {
  const { t } = useTranslation()
  const insets = useSafeAreaInsets()
  const { id } = useLocalSearchParams<{ id?: string }>()
  const existing = usePetStore((state) => state.pets.find((pet) => pet.id === id))
  const today = new Date()
  const [name, setName] = useState(existing?.name ?? '')
  const [species, setSpecies] = useState<Species>(existing?.species ?? 'dog')
  const [coat, setCoat] = useState<Coat>(existing?.coat ?? 'ginger')
  const [sex, setSex] = useState<Sex>(existing?.sex ?? 'unknown')
  const [breed, setBreed] = useState(existing?.breed ?? '')
  const [knowBirth, setKnowBirth] = useState(Boolean(existing?.birth))
  const [birth, setBirth] = useState(() =>
    existing?.birth
      ? fromKey(existing.birth)
      : new Date(today.getFullYear() - 1, today.getMonth(), today.getDate()),
  )

  const save = () => {
    const trimmed = name.trim()
    if (!trimmed) {
      toast.error(t('petEdit.nameRequired'))
      return
    }
    const oldest = new Date(today.getFullYear() - MAX_AGE_YEARS, today.getMonth(), today.getDate())
    if (knowBirth && (birth > today || birth < oldest)) {
      toast.error(t('petEdit.birthInvalid'))
      return
    }
    const values = {
      name: trimmed,
      species,
      coat,
      sex,
      breed: breed.trim() || undefined,
      birth: knowBirth ? dayKey(birth) : undefined,
    }
    const store = usePetStore.getState()
    if (existing) {
      store.updatePet(existing.id, values)
      toast.success(t('petEdit.saved'))
      router.back()
      return
    }
    store.addPet(values)
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    playEffect('win')
    analytics.track({ name: 'pet_added', species })
    toast.success(t('petEdit.added', { name: trimmed }))
    router.dismissTo('/')
    maybeShowInterstitial()
  }

  const remove = async () => {
    if (!existing) return
    const confirmed = await dialog.confirm({
      title: t('petEdit.removeConfirm', { name: existing.name }),
      message: t('petEdit.removeHint'),
      confirmLabel: t('common.delete'),
      destructive: true,
    })
    if (!confirmed) return
    usePetStore.getState().removePet(existing.id)
    router.dismissTo('/pets')
  }

  return (
    <SubScreen
      title={existing ? t('petEdit.titleEdit') : t('petEdit.titleNew')}
      footer={
        <View className="gap-2 px-5 pt-2" style={{ paddingBottom: insets.bottom + 12 }}>
          <Button
            label={existing ? t('petEdit.saveEdit') : t('petEdit.save')}
            onPress={save}
            testID="save-pet"
          />
          {existing && (
            <Button label={t('petEdit.remove')} variant="ghost" onPress={() => void remove()} />
          )}
        </View>
      }
    >
      <View className="items-center rounded-3xl bg-sun/25 py-3">
        <PetArt species={species} coat={coat} size={150} />
      </View>

      <Input
        label={t('petEdit.name')}
        placeholder={t('petEdit.namePlaceholder')}
        value={name}
        onChangeText={setName}
        maxLength={20}
        testID="pet-name"
      />

      <Section title={t('petEdit.species')}>
        {SPECIES.map((value) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityLabel={t(`species.${value}`)}
            accessibilityState={{ selected: species === value }}
            onPress={() => {
              void Haptics.selectionAsync()
              playEffect('tap')
              setSpecies(value)
            }}
            className={
              species === value
                ? 'w-[23%] items-center rounded-2xl border-2 border-primary bg-secondary py-1'
                : 'w-[23%] items-center rounded-2xl border-2 border-transparent bg-muted py-1'
            }
          >
            <PetArt species={value} coat={coat} size={56} still />
            <Text variant="caption" numberOfLines={1}>
              {t(`species.${value}`)}
            </Text>
          </Pressable>
        ))}
      </Section>

      <Section title={t('petEdit.coat')}>
        {COATS.map((value) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityLabel={t(`coats.${value}`)}
            accessibilityState={{ selected: coat === value }}
            onPress={() => setCoat(value)}
            className={
              coat === value
                ? 'size-12 items-center justify-center rounded-full border-4 border-primary'
                : 'size-12 items-center justify-center rounded-full border-4 border-transparent'
            }
          >
            <View
              className="size-9 rounded-full border border-border"
              style={{ backgroundColor: COAT_COLOR[value].body }}
            />
          </Pressable>
        ))}
      </Section>

      <Section title={t('petEdit.sex')}>
        {SEXES.map((value) => (
          <Chip
            key={value}
            label={t(`sexes.${value}`)}
            selected={sex === value}
            onPress={() => setSex(value)}
          />
        ))}
      </Section>

      <Input
        label={t('petEdit.breed')}
        placeholder={t('petEdit.breedPlaceholder')}
        value={breed}
        onChangeText={setBreed}
        maxLength={30}
      />

      <View className="flex-row items-center gap-3 rounded-2xl bg-muted px-4 py-3">
        <Text className="flex-1">🎂 {t('petEdit.knowBirth')}</Text>
        <Switch
          value={knowBirth}
          onValueChange={setKnowBirth}
          accessibilityLabel={t('petEdit.knowBirth')}
        />
      </View>
      {knowBirth && (
        <DatePicker
          label={t('petEdit.birth')}
          value={birth}
          onChange={setBirth}
          maximumDate={today}
        />
      )}
    </SubScreen>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-2">
      <Text variant="label">{title}</Text>
      <View className="flex-row flex-wrap gap-2">{children}</View>
    </View>
  )
}
