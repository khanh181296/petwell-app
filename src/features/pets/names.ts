import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import type { Care, Task } from './calc'

/** Display names for tasks and care, falling back to the kind's translated name */
export function usePetNames() {
  const { t } = useTranslation()
  return useMemo(
    () => ({
      task: (task: Pick<Task, 'kind' | 'title'>) => task.title || t(`tasks.${task.kind}`),
      care: (care: Pick<Care, 'kind' | 'title'>) => care.title || t(`careKinds.${care.kind}`),
    }),
    [t],
  )
}
