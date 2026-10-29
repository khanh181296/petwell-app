import { router, useLocalSearchParams } from 'expo-router'
import { X } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'

import { dialog, toast } from '@/components/feedback'
import { SubScreen } from '@/components/layout/sub-screen'
import { Button, Icon, Input, Text } from '@/components/ui'
import {
  CARE_EMOJI,
  DANGER_FOODS,
  Passport,
  TASK_EMOJI,
  usePetNames,
  usePetStore,
  weightsOf,
} from '@/features/pets'
import { playEffect } from '@/lib/sound'

/** Weights shown in the chart */
const CHART_POINTS = 10

/** A pet's profile: passport, daily routine, weight, care history and foods to avoid */
export default function PetScreen() {
  const { t, i18n } = useTranslation()
  const names = usePetNames()
  const { id } = useLocalSearchParams<{ id?: string }>()
  const pets = usePetStore((state) => state.pets)
  const pet = pets.find((item) => item.id === id)
  const tasks = usePetStore((state) => state.tasks)
  const allWeights = usePetStore((state) => state.weights)
  const careLog = usePetStore((state) => state.careLog)
  const [kg, setKg] = useState('')
  const [cheer, setCheer] = useState(0)

  if (!pet) {
    return (
      <SubScreen title={t('pet.missing')}>
        <Button label={t('common.back')} onPress={() => router.back()} />
      </SubScreen>
    )
  }

  const own = tasks.filter((task) => task.pet === pet.id)
  const weights = weightsOf(allWeights, pet.id)
  const recent = weights.slice(-CHART_POINTS)
  const max = Math.max(...recent.map((weight) => weight.kg), 0.1)
  const min = Math.min(...recent.map((weight) => weight.kg), max)
  const history = careLog
    .filter((entry) => entry.pet === pet.id)
    .reverse()
    .slice(0, 15)
  const danger = DANGER_FOODS[pet.species] ?? []
  const date = new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'short' })

  const addWeight = () => {
    const value = Number(kg.replace(',', '.'))
    if (!(value > 0 && value < 200)) {
      toast.error(t('pet.weightInvalid'))
      return
    }
    usePetStore.getState().addWeight(pet.id, value)
    setKg('')
    setCheer((count) => count + 1)
    playEffect('add')
    toast.success(t('pet.weightSaved'))
  }

  const undo = async (logId: string) => {
    const confirmed = await dialog.confirm({
      title: t('pet.undoConfirm'),
      message: t('pet.undoHint'),
      confirmLabel: t('pet.undo'),
    })
    if (confirmed) usePetStore.getState().undoCare(logId)
  }

  return (
    <SubScreen title={pet.name}>
      <Passport pet={pet} index={pets.indexOf(pet)} weight={weights.at(-1)?.kg} cheerKey={cheer} />
      <Button
        label={`✏️ ${t('pet.edit')}`}
        variant="secondary"
        onPress={() => router.push({ pathname: '/pet-edit', params: { id: pet.id } })}
        testID="edit-pet"
      />

      <View className="gap-2">
        <View className="flex-row items-center justify-between">
          <Text variant="h3">{t('pet.routine')}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/task', params: { pet: pet.id } })}
          >
            <Text variant="label" tone="primary">
              + {t('pet.addTask')}
            </Text>
          </Pressable>
        </View>
        {own.length ? (
          own.map((task) => (
            <Pressable
              key={task.id}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/task', params: { id: task.id } })}
              className="flex-row items-center gap-3 rounded-2xl bg-muted p-3 active:opacity-70"
            >
              <Text className="text-xl">{TASK_EMOJI[task.kind]}</Text>
              <Text className="flex-1">{names.task(task)}</Text>
              <Text variant="label" tone="muted">
                {t('pet.timesADay', { count: task.times })}
              </Text>
            </Pressable>
          ))
        ) : (
          <Text variant="caption" tone="muted">
            {t('today.noTasks')}
          </Text>
        )}
      </View>

      <View className="gap-3 rounded-3xl bg-sky/20 p-4">
        <Text variant="h3">⚖️ {t('pet.weight')}</Text>
        {recent.length > 1 && (
          <View className="h-24 flex-row items-end gap-1.5">
            {recent.map((weight) => (
              <View key={weight.id} className="flex-1 items-center justify-end gap-1">
                <View
                  className="w-full rounded-t-lg bg-sky"
                  style={{ height: 16 + ((weight.kg - min) / Math.max(0.1, max - min)) * 60 }}
                />
                <Text variant="caption" tone="muted" className="text-[9px]">
                  {weight.kg}
                </Text>
              </View>
            ))}
          </View>
        )}
        <View className="flex-row items-end gap-2">
          <Input
            label={t('pet.weightLabel')}
            placeholder="4.5"
            value={kg}
            onChangeText={setKg}
            keyboardType="decimal-pad"
            className="flex-1"
            testID="weight-input"
          />
          <Button label={t('pet.addWeight')} onPress={addWeight} />
        </View>
        {weights
          .slice(-5)
          .reverse()
          .map((weight) => (
            <View key={weight.id} className="flex-row items-center gap-3">
              <Text className="flex-1">
                {weight.kg} kg · {date.format(weight.at)}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('common.delete')}
                onPress={() => usePetStore.getState().removeWeight(weight.id)}
                hitSlop={6}
                className="size-8 items-center justify-center rounded-full bg-card active:scale-90"
              >
                <Icon as={X} size={16} color="muted-foreground" />
              </Pressable>
            </View>
          ))}
      </View>

      {history.length > 0 && (
        <View className="gap-2">
          <Text variant="h3">{t('pet.history')}</Text>
          {history.map((entry) => (
            <View
              key={entry.id}
              className="flex-row items-center gap-3 rounded-2xl border border-border bg-card p-3"
            >
              <Text className="text-lg">{CARE_EMOJI[entry.kind]}</Text>
              <Text className="flex-1">
                {names.care(entry)} · {date.format(entry.at)}
              </Text>
              <Pressable accessibilityRole="button" onPress={() => void undo(entry.id)} hitSlop={6}>
                <Text variant="caption" tone="primary">
                  {t('pet.undo')}
                </Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}

      {danger.length > 0 && (
        <View className="gap-2 rounded-3xl bg-destructive/10 p-4">
          <Text variant="h3">🚫 {t('pet.dangerTitle')}</Text>
          <View className="flex-row flex-wrap gap-2">
            {danger.map((food) => (
              <View key={food} className="rounded-full bg-card px-3 py-1">
                <Text variant="label">{t(`danger.${food}`)}</Text>
              </View>
            ))}
          </View>
          <Text variant="caption" tone="muted">
            {t('pet.dangerHint')}
          </Text>
        </View>
      )}
      <Text variant="caption" tone="muted" className="text-center">
        {t('legalNote')}
      </Text>
    </SubScreen>
  )
}
