import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'

export type Reminder = { id: string; date: Date; title: string; body: string; url: string }

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
})

/** The app's own chime, bundled by the expo-notifications plugin (see app.config.ts) */
const SOUND = 'notify.wav'

/**
 * Android plays a channel's sound, not the notification's, and a channel's sound cannot be
 * changed once created; so reminders get their own channel, named after the sound.
 */
const CHANNEL = 'reminders-notify'

async function ensureChannel() {
  if (Platform.OS !== 'android') return
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Reminders',
    importance: Notifications.AndroidImportance.HIGH,
    sound: SOUND,
    vibrationPattern: [0, 180, 120, 180],
  })
}

/** Ask for permission (once) and schedule the given reminders. */
export async function enableReminders(reminders: Reminder[]) {
  let { status } = await Notifications.getPermissionsAsync()
  if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status
  if (status !== 'granted') return false
  await scheduleReminders(reminders)
  return true
}

/** Replaces every scheduled reminder with `reminders`, one notification each. */
export async function scheduleReminders(reminders: Reminder[]) {
  await disableReminders()
  await ensureChannel()
  for (const reminder of reminders) {
    await Notifications.scheduleNotificationAsync({
      identifier: reminder.id,
      content: {
        title: reminder.title,
        body: reminder.body,
        data: { url: reminder.url },
        sound: SOUND,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminder.date,
        channelId: CHANNEL,
      },
    })
  }
}

export async function disableReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => undefined)
}

/** Opens the screen a tapped reminder points to, including when it launched the app. */
export function onReminderOpened(open: (url: string) => void) {
  const handle = (response: Notifications.NotificationResponse | null) => {
    const url = response?.notification.request.content.data?.url
    if (typeof url === 'string') open(url)
  }
  void Notifications.getLastNotificationResponseAsync().then(handle)
  const subscription = Notifications.addNotificationResponseReceivedListener(handle)
  return () => subscription.remove()
}

/** Daily reminders at fixed times ("HH:MM") for the next `days` days */
export function dailyReminders(
  times: readonly string[],
  content: { title: string; body: string; url: string },
  now = new Date(),
  days = 7,
): Reminder[] {
  const reminders: Reminder[] = []
  for (let day = 0; day < days; day++) {
    for (const time of times) {
      const [hours = 0, minutes = 0] = time.split(':').map(Number)
      const date = new Date(now)
      date.setDate(now.getDate() + day)
      date.setHours(hours, minutes, 0, 0)
      if (date > now) reminders.push({ id: `${date.toISOString()}`, date, ...content })
    }
  }
  return reminders
}
