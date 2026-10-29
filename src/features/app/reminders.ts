import { BRAND } from '@/brand'
import { dayKey, dueBy, nextBirthday, usePetStore } from '@/features/pets'
import { i18n } from '@/lib/i18n'
import type { Reminder } from '@/lib/reminders'

/** Names shown in a reminder before the rest are counted */
const SHOWN = 3

/** A morning reminder for the next week on days when care is due, plus pets' birthdays */
export const appReminders = (now = new Date()): Reminder[] => {
  const { pets, care } = usePetStore.getState()
  const [hours = 8, minutes = 0] = (BRAND.reminderTimes[0] ?? '08:00').split(':').map(Number)
  const petName = (id: string) => pets.find((pet) => pet.id === id)?.name ?? ''
  const reminders: Reminder[] = []
  for (let day = 0; day < 7; day++) {
    const date = new Date(now)
    date.setDate(now.getDate() + day)
    date.setHours(hours, minutes, 0, 0)
    if (date <= now) continue
    const key = dayKey(date)
    // Only what falls due that day; overdue care was already announced on its own day
    const due = dueBy(care, key).filter((item) => item.due === key)
    const birthdays = pets.filter((pet) => pet.birth && nextBirthday(pet.birth, date).day === key)
    if (!due.length && !birthdays.length) continue
    const lines = due
      .slice(0, SHOWN)
      .map((item) => `${petName(item.pet)}: ${item.title || i18n.t(`careKinds.${item.kind}`)}`)
    if (due.length > SHOWN) lines.push(i18n.t('reminders.more', { count: due.length - SHOWN }))
    for (const pet of birthdays) lines.unshift(i18n.t('reminders.birthday', { name: pet.name }))
    reminders.push({
      id: date.toISOString(),
      date,
      title: i18n.t('reminders.title'),
      body: lines.join(' · '),
      url: '/care',
    })
  }
  return reminders
}
