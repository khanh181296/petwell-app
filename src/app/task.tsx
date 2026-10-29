import { router, useLocalSearchParams } from 'expo-router'
import { Minus, Plus } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { dialog, toast } from '@/components/feedback'
import { SubScreen } from '@/components/layout/sub-screen'
import { Button, Chip, Icon, Input, Text } from '@/components/ui'
import { TASK_EMOJI, TASK_KINDS, type TaskKind, usePetStore } from '@/features/pets'

/** Most times a task can repeat in a day */
const MAX_TIMES = 6

/** Adds a daily task to a pet (`?pet=`) or edits one (`?id=`) */
export default function TaskScreen() {
  const { t } = useTranslation()
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams<{ id?: string; pet?: string }>()
  const existing = usePetStore((state) => state.tasks.find((task) => task.id === params.id))
  const petId = existing?.pet ?? params.pet
  const pet = usePetStore((state) => state.pets.find((item) => item.id === petId))
  const [kind, setKind] = useState<TaskKind>(existing?.kind ?? 'feed')
  const [title, setTitle] = useState(existing?.title ?? '')
  const [times, setTimes] = useState(existing?.times ?? 1)

  if (!pet) {
    return (
      <SubScreen title={t('task.titleNew')}>
        <Button label={t('common.back')} onPress={() => router.back()} />
      </SubScreen>
    )
  }

  const save = () => {
    if (kind === 'custom' && !title.trim()) {
      toast.error(t('task.titleRequired'))
      return
    }
    usePetStore.getState().saveTask({ id: existing?.id, pet: pet.id, kind, title, times })
    toast.success(t('task.saved'))
    router.back()
  }

  const remove = async () => {
    if (!existing) return
    const confirmed = await dialog.confirm({
      title: t('task.removeConfirm'),
      confirmLabel: t('common.delete'),
      destructive: true,
    })
    if (!confirmed) return
    usePetStore.getState().removeTask(existing.id)
    router.back()
  }

  return (
    <SubScreen
      title={existing ? t('task.titleEdit') : t('task.titleNew')}
      subtitle={pet.name}
      footer={
        <View className="gap-2 px-5 pt-2" style={{ paddingBottom: insets.bottom + 12 }}>
          <Button label={t('task.save')} onPress={save} testID="save-task" />
          {existing && (
            <Button label={t('common.delete')} variant="ghost" onPress={() => void remove()} />
          )}
        </View>
      }
    >
      <View className="gap-2">
        <Text variant="label">{t('task.kind')}</Text>
        <View className="flex-row flex-wrap gap-2">
          {TASK_KINDS.map((value) => (
            <Chip
              key={value}
              emoji={TASK_EMOJI[value]}
              label={t(`tasks.${value}`)}
              selected={kind === value}
              onPress={() => setKind(value)}
            />
          ))}
        </View>
      </View>
      <Input
        label={kind === 'custom' ? t('task.titleLabel') : t('task.titleOptional')}
        placeholder={t('task.titlePlaceholder')}
        value={title}
        onChangeText={setTitle}
        maxLength={30}
      />
      <View className="gap-2">
        <Text variant="label">{t('task.times')}</Text>
        <View className="flex-row items-center gap-4 self-start rounded-full bg-muted p-1.5">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('task.less')}
            onPress={() => setTimes(Math.max(1, times - 1))}
            className="size-10 items-center justify-center rounded-full bg-card active:scale-90"
          >
            <Icon as={Minus} size={18} color="foreground" />
          </Pressable>
          <Text variant="h2" className="min-w-8 text-center">
            {times}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('task.more')}
            onPress={() => setTimes(Math.min(MAX_TIMES, times + 1))}
            className="size-10 items-center justify-center rounded-full bg-card active:scale-90"
          >
            <Icon as={Plus} size={18} color="foreground" />
          </Pressable>
        </View>
      </View>
    </SubScreen>
  )
}
