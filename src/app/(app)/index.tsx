import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, View } from 'react-native'

import { toast } from '@/components/feedback'
import { Button, Screen, Text } from '@/components/ui'
import {
  addDays,
  CARE_EMOJI,
  careState,
  daysBetween,
  doneCount,
  dueBy,
  nextBirthday,
  PetArt,
  Playground,
  streak,
  TASK_EMOJI,
  todayProgress,
  usePetNames,
  usePetStore,
} from '@/features/pets'
import { analytics } from '@/lib/analytics'
import { playEffect } from '@/lib/sound'
import { useToday } from '@/lib/utils'

/** Task tile colours, cycled so the day never looks one colour */
const TILES = ['bg-sun/35', 'bg-sky/30', 'bg-pink/30', 'bg-lime/35'] as const

/** Care shown on Today when it is due within this many days */
const UPCOMING_DAYS = 7

export default function TodayScreen() {
  const { t } = useTranslation()
  const names = usePetNames()
  const today = useToday()
  const pets = usePetStore((state) => state.pets)
  const active = usePetStore((state) => state.active)
  const allTasks = usePetStore((state) => state.tasks)
  const log = usePetStore((state) => state.log)
  const allCare = usePetStore((state) => state.care)
  const [cheer, setCheer] = useState(0)

  const pet = pets.find((item) => item.id === active) ?? pets[0]

  if (!pet) {
    return (
      <Screen scroll contentClassName="flex-grow justify-center gap-5">
        <Playground>
          <View className="flex-row items-end justify-center pb-6 pt-10">
            <PetArt species="dog" coat="ginger" size={130} />
            <PetArt species="cat" coat="grey" size={110} />
          </View>
        </Playground>
        <Text variant="h1" className="text-center">
          {t('today.welcomeTitle')}
        </Text>
        <Text tone="muted" className="text-center">
          {t('today.welcomeHint')}
        </Text>
        <Button label={t('pets.add')} onPress={() => router.push('/pet-edit')} testID="first-pet" />
      </Screen>
    )
  }

  const tasks = allTasks.filter((task) => task.pet === pet.id)
  const progress = todayProgress(tasks, log, today)
  const days = streak(tasks, log)
  const upcoming = dueBy(
    allCare.filter((care) => care.pet === pet.id),
    addDays(today, UPCOMING_DAYS),
  )
  const birthday = pet.birth ? nextBirthday(pet.birth) : null
  const birthdaySoon = birthday && daysBetween(today, birthday.day) <= UPCOMING_DAYS

  const tick = (taskId: string, kind: string) => {
    const store = usePetStore.getState()
    if (!store.tick(taskId)) {
      toast.info(t('today.alreadyDone'))
      return
    }
    const after = todayProgress(
      store.tasks.filter((task) => task.pet === pet.id),
      usePetStore.getState().log,
      today,
    )
    setCheer((value) => value + 1)
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    playEffect(after.complete ? 'win' : 'add')
    analytics.track({ name: 'task_done', kind, complete: after.complete })
    if (after.complete) toast.success(t('today.allDone', { name: pet.name }))
  }

  const untick = (taskId: string) => {
    usePetStore.getState().untick(taskId)
    void Haptics.selectionAsync()
    toast.info(t('today.undone'))
  }

  const completeCare = (id: string, kind: string) => {
    usePetStore.getState().completeCare(id)
    setCheer((value) => value + 1)
    playEffect('badge')
    analytics.track({ name: 'care_done', kind })
    toast.success(t('care.doneToast'))
  }

  return (
    <Screen scroll contentClassName="gap-5 pb-8">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="grow-0"
        contentContainerClassName="gap-2"
      >
        {pets.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityState={{ selected: item.id === pet.id }}
            onPress={() => usePetStore.getState().setActive(item.id)}
            className={
              item.id === pet.id
                ? 'flex-row items-center gap-1 rounded-full bg-navy py-1 pl-1 pr-4'
                : 'flex-row items-center gap-1 rounded-full bg-muted py-1 pl-1 pr-4'
            }
          >
            <View className="rounded-full bg-cream">
              <PetArt species={item.species} coat={item.coat} size={36} still />
            </View>
            <Text
              variant="label"
              className={item.id === pet.id ? 'text-background' : 'text-foreground'}
            >
              {item.name}
            </Text>
          </Pressable>
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('pets.add')}
          onPress={() => router.push('/pet-edit')}
          className="size-11 items-center justify-center rounded-full border-2 border-dashed border-primary/50"
        >
          <Text variant="h3" tone="primary">
            +
          </Text>
        </Pressable>
      </ScrollView>

      <Playground>
        <View className="flex-row items-end gap-2 px-4 pb-5 pt-4">
          <PetArt
            species={pet.species}
            coat={pet.coat}
            size={150}
            cheerKey={cheer}
            sleepy={!tasks.length}
          />
          <View className="flex-1 gap-1 pb-6">
            <Text variant="h2">{pet.name}</Text>
            <Text variant="label">
              {progress.complete
                ? t('today.happy')
                : t('today.progress', { done: progress.done, total: progress.total })}
            </Text>
            <View className="self-start rounded-full bg-white/80 px-3 py-1">
              <Text variant="label" className="text-primary">
                🔥 {t('today.streak', { count: days })}
              </Text>
            </View>
          </View>
        </View>
      </Playground>

      {birthdaySoon && birthday && (
        <View className="flex-row items-center gap-3 rounded-3xl bg-pink/25 p-4">
          <Text className="text-3xl">🎂</Text>
          <Text className="flex-1">
            {daysBetween(today, birthday.day) === 0
              ? t('today.birthdayToday', { name: pet.name, count: birthday.turns })
              : t('today.birthdaySoon', {
                  name: pet.name,
                  count: daysBetween(today, birthday.day),
                })}
          </Text>
        </View>
      )}

      <View className="flex-row items-center justify-between">
        <Text variant="h3">{t('today.tasks')}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/pet', params: { id: pet.id } })}
        >
          <Text variant="label" tone="primary">
            {t('today.editTasks')}
          </Text>
        </Pressable>
      </View>
      {tasks.length ? (
        <View className="flex-row flex-wrap justify-between gap-y-3">
          {tasks.map((task, index) => {
            const count = doneCount(log, task.id, today)
            const full = count >= task.times
            return (
              <Pressable
                key={task.id}
                accessibilityRole="button"
                accessibilityLabel={`${names.task(task)} ${count}/${task.times}`}
                accessibilityHint={t('today.tickHint')}
                onPress={() => tick(task.id, task.kind)}
                onLongPress={() => untick(task.id)}
                testID={`task-${task.id}`}
                className={`w-[48.5%] gap-2 rounded-3xl p-4 active:scale-95 ${full ? 'bg-success/20' : TILES[index % TILES.length]}`}
              >
                <View className="flex-row items-center justify-between">
                  <Text className="text-3xl">{full ? '✅' : TASK_EMOJI[task.kind]}</Text>
                  <Text variant="label" className={full ? 'text-success' : 'text-foreground/70'}>
                    {count}/{task.times}
                  </Text>
                </View>
                <Text variant="label" numberOfLines={1}>
                  {names.task(task)}
                </Text>
                <View className="flex-row gap-1">
                  {Array.from({ length: task.times }, (_, i) => (
                    <View
                      key={i}
                      className={
                        i < count
                          ? 'h-2 flex-1 rounded-full bg-primary'
                          : 'h-2 flex-1 rounded-full bg-white/70'
                      }
                    />
                  ))}
                </View>
              </Pressable>
            )
          })}
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/task', params: { pet: pet.id } })}
          className="items-center gap-1 rounded-3xl border-2 border-dashed border-border p-6"
        >
          <Text className="text-3xl">📝</Text>
          <Text tone="muted" className="text-center">
            {t('today.noTasks')}
          </Text>
        </Pressable>
      )}
      <Text variant="caption" tone="muted" className="text-center">
        {t('today.tickHint')}
      </Text>

      <View className="flex-row items-center justify-between">
        <Text variant="h3">{t('today.upcoming')}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/reminder', params: { pet: pet.id } })}
        >
          <Text variant="label" tone="primary">
            + {t('care.add')}
          </Text>
        </Pressable>
      </View>
      {upcoming.length ? (
        upcoming.map((care) => {
          const state = careState(care, today)
          const left = daysBetween(today, care.due)
          return (
            <View
              key={care.id}
              className="flex-row items-center gap-3 rounded-3xl border border-border bg-card p-3"
            >
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/reminder', params: { id: care.id } })}
                className="flex-1 flex-row items-center gap-3 active:opacity-70"
              >
                <View
                  className={
                    state === 'overdue'
                      ? 'size-11 items-center justify-center rounded-2xl bg-destructive/15'
                      : 'size-11 items-center justify-center rounded-2xl bg-sky/25'
                  }
                >
                  <Text className="text-xl">{CARE_EMOJI[care.kind]}</Text>
                </View>
                <View className="flex-1">
                  <Text variant="label">{names.care(care)}</Text>
                  <Text
                    variant="caption"
                    className={state === 'overdue' ? 'text-destructive' : 'text-muted-foreground'}
                  >
                    {left < 0
                      ? t('care.late', { count: -left })
                      : left === 0
                        ? t('care.today')
                        : t('care.inDays', { count: left })}
                  </Text>
                </View>
              </Pressable>
              <Button
                label={t('care.done')}
                size="sm"
                variant="secondary"
                onPress={() => completeCare(care.id, care.kind)}
              />
            </View>
          )
        })
      ) : (
        <Text variant="caption" tone="muted">
          {t('today.noUpcoming')}
        </Text>
      )}
      <Text variant="caption" tone="muted" className="text-center">
        {t('legalNote')}
      </Text>
    </Screen>
  )
}
