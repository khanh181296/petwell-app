import { BRAND } from '@/brand'
import { dayKey, doneCount, dueBy, nextBirthday, usePetStore } from '@/features/pets'
import { i18n } from '@/lib/i18n'
import type { Reminder } from '@/lib/reminders'

/** Names shown in a reminder before the rest are counted */
const SHOWN = 3

/** Days ahead that timed daily tasks are booked; the app books them again each time it opens */
const TASK_DAYS = 3

/** A notification at each reminder time of each daily task, skipping the ones already done today */
function taskReminders(now: Date): Reminder[] {
  const { pets, tasks, log } = usePetStore.getState()
  const reminders: Reminder[] = []
  for (const task of tasks) {
    const pet = pets.find((item) => item.id === task.pet)
    if (!pet || !task.remind?.length) continue
    const name = task.title || i18n.t(`tasks.${task.kind}`)
    for (let day = 0; day < TASK_DAYS; day++) {
      const date = new Date(now)
      date.setDate(now.getDate() + day)
      const key = dayKey(date)
      const done = day === 0 ? doneCount(log, task.id, key) : 0
      task.remind.forEach((time, index) => {
        const [hours = 8, minutes = 0] = time.split(':').map(Number)
        const at = new Date(date)
        at.setHours(hours, minutes, 0, 0)
        // Earlier times are ticked first, so a tick covers the earliest reminder still open
        if (at <= now || index < done) return
        reminders.push({
          id: `task-${task.id}-${key}-${index}`,
          date: at,
          title: i18n.t('reminders.taskTitle', { name: pet.name, task: name }),
          body: i18n.t('reminders.taskBody', { name: pet.name, task: name.toLowerCase() }),
          url: '/',
        })
      })
    }
  }
  return reminders
}

/**
 * A morning reminder for the next week on days when care is due, plus pets' birthdays.
 * Overdue care keeps coming back every morning until it is marked done.
 */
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
    const due = dueBy(care, key)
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
  return [...reminders, ...taskReminders(now)]
}
