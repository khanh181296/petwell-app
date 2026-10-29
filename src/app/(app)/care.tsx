import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, View } from 'react-native'

import { toast } from '@/components/feedback'
import { Button, Chip, Screen, Text } from '@/components/ui'
import {
  byDue,
  type Care,
  CARE_EMOJI,
  CARE_SUGGESTIONS,
  careState,
  daysBetween,
  PetArt,
  usePetNames,
  usePetStore,
} from '@/features/pets'
import { analytics } from '@/lib/analytics'
import { playEffect } from '@/lib/sound'
import { useToday } from '@/lib/utils'

type Group = 'overdue' | 'week' | 'later'

const GROUP_TINT: Record<Group, string> = {
  overdue: 'bg-destructive/15',
  week: 'bg-sun/25',
  later: 'bg-sky/20',
}

/** Every pet's upcoming care in one list, with quick suggestions to add more */
export default function CareScreen() {
  const { t } = useTranslation()
  const names = usePetNames()
  const today = useToday()
  const pets = usePetStore((state) => state.pets)
  const care = usePetStore((state) => state.care)
  const groupOf = (item: Care): Group => {
    const state = careState(item, today)
    return state === 'overdue' ? 'overdue' : state === 'later' ? 'later' : 'week'
  }
  const groups = (['overdue', 'week', 'later'] as const)
    .map((group) => ({ group, items: byDue(care).filter((item) => groupOf(item) === group) }))
    .filter((entry) => entry.items.length)

  const complete = (item: Care) => {
    usePetStore.getState().completeCare(item.id)
    playEffect('badge')
    analytics.track({ name: 'care_done', kind: item.kind })
    toast.success(t('care.doneToast'))
  }

  return (
    <View className="flex-1 bg-background">
      <Screen scroll contentClassName="gap-5 pb-28">
        <Text variant="h1">{t('care.title')}</Text>

        {pets.map((pet) => {
          const suggestions = (CARE_SUGGESTIONS[pet.species] ?? []).filter(
            (suggestion) =>
              !care.some((item) => item.pet === pet.id && item.kind === suggestion.kind),
          )
          if (!suggestions.length) return null
          return (
            <View key={pet.id} className="gap-2 rounded-3xl bg-lime/20 p-4">
              <Text variant="label">💡 {t('care.suggest', { name: pet.name })}</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="grow-0"
                contentContainerClassName="gap-2"
              >
                {suggestions.map((suggestion) => (
                  <Chip
                    key={suggestion.kind}
                    emoji={CARE_EMOJI[suggestion.kind]}
                    label={t(`careKinds.${suggestion.kind}`)}
                    onPress={() =>
                      router.push({
                        pathname: '/reminder',
                        params: {
                          pet: pet.id,
                          kind: suggestion.kind,
                          repeat: String(suggestion.repeat),
                        },
                      })
                    }
                  />
                ))}
              </ScrollView>
              <Text variant="caption" tone="muted">
                {t('care.suggestHint')}
              </Text>
            </View>
          )
        })}

        {groups.length ? (
          groups.map(({ group, items }) => (
            <View key={group} className="gap-2">
              <Text variant="h3">{t(`care.groups.${group}`)}</Text>
              {items.map((item) => {
                const pet = pets.find((other) => other.id === item.pet)
                const left = daysBetween(today, item.due)
                return (
                  <View
                    key={item.id}
                    className={`flex-row items-center gap-3 rounded-3xl p-3 ${GROUP_TINT[group]}`}
                  >
                    <Pressable
                      accessibilityRole="button"
                      onPress={() =>
                        router.push({ pathname: '/reminder', params: { id: item.id } })
                      }
                      className="flex-1 flex-row items-center gap-3 active:opacity-70"
                    >
                      <View className="rounded-2xl bg-cream">
                        {pet ? (
                          <PetArt species={pet.species} coat={pet.coat} size={44} still />
                        ) : null}
                      </View>
                      <View className="flex-1">
                        <Text variant="label" numberOfLines={1}>
                          {CARE_EMOJI[item.kind]} {names.care(item)}
                        </Text>
                        <Text variant="caption" tone="muted" numberOfLines={1}>
                          {pet?.name} ·{' '}
                          {left < 0
                            ? t('care.late', { count: -left })
                            : left === 0
                              ? t('care.today')
                              : t('care.inDays', { count: left })}
                          {item.repeat ? ` · 🔁 ${t('care.every', { count: item.repeat })}` : ''}
                        </Text>
                      </View>
                    </Pressable>
                    <Button
                      label={t('care.done')}
                      size="sm"
                      variant="secondary"
                      onPress={() => complete(item)}
                    />
                  </View>
                )
              })}
            </View>
          ))
        ) : (
          <View className="items-center gap-2 rounded-3xl border-2 border-dashed border-border p-8">
            <Text className="text-5xl">📅</Text>
            <Text tone="muted" className="text-center">
              {pets.length ? t('care.empty') : t('care.emptyNoPets')}
            </Text>
          </View>
        )}
        <Text variant="caption" tone="muted" className="text-center">
          {t('legalNote')}
        </Text>
      </Screen>
      {pets.length > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('care.add')}
          onPress={() => router.push('/reminder')}
          testID="add-care"
          className="absolute bottom-6 right-5 h-14 flex-row items-center gap-2 rounded-full bg-primary px-5 shadow-lg active:scale-95"
        >
          <Text variant="h3" className="text-white">
            + {t('care.add')}
          </Text>
        </Pressable>
      )}
    </View>
  )
}
