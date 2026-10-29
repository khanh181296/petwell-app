import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { dialog, toast } from '@/components/feedback'
import { SubScreen } from '@/components/layout/sub-screen'
import { Button, Chip, DatePicker, Input, Text } from '@/components/ui'
import {
  addDays,
  CARE_EMOJI,
  CARE_KINDS,
  type CareKind,
  dayKey,
  fromKey,
  REPEAT_CHOICES,
  usePetStore,
} from '@/features/pets'

/** Adds care (`?pet=&kind=&repeat=` to prefill) or edits it (`?id=`) */
export default function ReminderScreen() {
  const { t } = useTranslation()
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams<{
    id?: string
    pet?: string
    kind?: string
    repeat?: string
  }>()
  const pets = usePetStore((state) => state.pets)
  const existing = usePetStore((state) => state.care.find((care) => care.id === params.id))
  const today = new Date()
  const [pet, setPet] = useState(existing?.pet ?? params.pet ?? pets[0]?.id ?? '')
  const [kind, setKind] = useState<CareKind>(
    existing?.kind ??
      (CARE_KINDS.includes(params.kind as CareKind) ? (params.kind as CareKind) : 'vaccine'),
  )
  const [title, setTitle] = useState(existing?.title ?? '')
  const [due, setDue] = useState(() =>
    existing ? fromKey(existing.due) : fromKey(addDays(dayKey(today), 1)),
  )
  const [repeat, setRepeat] = useState<number>(existing?.repeat ?? (Number(params.repeat) || 0))
  const [notes, setNotes] = useState(existing?.notes ?? '')

  if (!pets.length) {
    return (
      <SubScreen title={t('care.add')}>
        <Text tone="muted">{t('care.emptyNoPets')}</Text>
        <Button label={t('pets.add')} onPress={() => router.replace('/pet-edit')} />
      </SubScreen>
    )
  }

  const save = () => {
    if (kind === 'custom' && !title.trim()) {
      toast.error(t('reminder.titleRequired'))
      return
    }
    usePetStore.getState().saveCare({
      id: existing?.id,
      pet,
      kind,
      title,
      due: dayKey(due),
      repeat,
      notes,
    })
    toast.success(t('reminder.saved'))
    router.back()
  }

  const remove = async () => {
    if (!existing) return
    const confirmed = await dialog.confirm({
      title: t('reminder.removeConfirm'),
      confirmLabel: t('common.delete'),
      destructive: true,
    })
    if (!confirmed) return
    usePetStore.getState().removeCare(existing.id)
    router.back()
  }

  return (
    <SubScreen
      title={existing ? t('reminder.titleEdit') : t('reminder.titleNew')}
      footer={
        <View className="gap-2 px-5 pt-2" style={{ paddingBottom: insets.bottom + 12 }}>
          <Button label={t('reminder.save')} onPress={save} testID="save-reminder" />
          {existing && (
            <Button label={t('common.delete')} variant="ghost" onPress={() => void remove()} />
          )}
        </View>
      }
    >
      {pets.length > 1 && (
        <Section title={t('reminder.pet')}>
          {pets.map((item) => (
            <Chip
              key={item.id}
              label={item.name}
              selected={pet === item.id}
              onPress={() => setPet(item.id)}
            />
          ))}
        </Section>
      )}
      <Section title={t('reminder.kind')}>
        {CARE_KINDS.map((value) => (
          <Chip
            key={value}
            emoji={CARE_EMOJI[value]}
            label={t(`careKinds.${value}`)}
            selected={kind === value}
            onPress={() => setKind(value)}
          />
        ))}
      </Section>
      <Input
        label={kind === 'custom' ? t('reminder.titleLabel') : t('reminder.titleOptional')}
        placeholder={t('reminder.titlePlaceholder')}
        value={title}
        onChangeText={setTitle}
        maxLength={40}
      />
      <DatePicker label={t('reminder.due')} value={due} onChange={setDue} />
      <Section title={t('reminder.repeat')}>
        {REPEAT_CHOICES.map((value) => (
          <Chip
            key={value}
            label={value ? t('care.every', { count: value }) : t('reminder.once')}
            selected={repeat === value}
            onPress={() => setRepeat(value)}
          />
        ))}
      </Section>
      <Input
        label={t('reminder.notes')}
        placeholder={t('reminder.notesPlaceholder')}
        value={notes}
        onChangeText={setNotes}
        maxLength={160}
        multiline
      />
      <Text variant="caption" tone="muted">
        {t('reminder.vetHint')}
      </Text>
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
