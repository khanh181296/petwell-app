import { Redirect, Tabs } from 'expo-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

import { BRAND } from '@/brand'
import { PawTabBar } from '@/components/navigation/paw-tab-bar'
import { appReminders, useAppStore } from '@/features/app'
import { usePetStore } from '@/features/pets'
import { scheduleReminders } from '@/lib/reminders'

/** Keeps the care reminders in step with the pets' schedules */
function useReminderSync() {
  useEffect(
    () =>
      usePetStore.subscribe((state, previous) => {
        if (
          (state.care === previous.care &&
            state.pets === previous.pets &&
            state.tasks === previous.tasks &&
            state.log === previous.log) ||
          !useAppStore.getState().remindersEnabled
        )
          return
        void scheduleReminders(appReminders())
      }),
    [],
  )
}

export default function AppLayout() {
  const { t } = useTranslation()
  const onboarded = useAppStore((state) => state.onboarded)
  useReminderSync()

  if (!onboarded) return <Redirect href="/welcome" />

  return (
    <Tabs
      tabBar={(props) => <PawTabBar {...props} emoji={BRAND.tabEmoji} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: t('tabs.home'), tabBarButtonTestID: 'tab-home' }}
      />
      <Tabs.Screen name="care" options={{ title: t('tabs.care') }} />
      <Tabs.Screen name="pets" options={{ title: t('tabs.pets') }} />
      <Tabs.Screen name="settings" options={{ title: t('tabs.settings') }} />
    </Tabs>
  )
}
