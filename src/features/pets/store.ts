import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { zustandStorage } from '@/lib/storage'

import {
  addDays,
  type Care,
  type CareLog,
  dayKey,
  type Done,
  doneCount,
  type Pet,
  type Task,
  type Weight,
} from './calc'
import { STARTER_TASKS } from './species'

/** Entries kept in each log; older ones are dropped */
const MAX_LOG = 5000

type PetState = {
  pets: Pet[]
  tasks: Task[]
  log: Done[]
  care: Care[]
  careLog: CareLog[]
  weights: Weight[]
  /** The pet shown on the Today screen */
  active: string | null
  addPet: (pet: Omit<Pet, 'id' | 'added'>, now?: Date) => Pet
  updatePet: (id: string, patch: Partial<Omit<Pet, 'id' | 'added'>>) => void
  removePet: (id: string) => void
  setActive: (id: string) => void
  saveTask: (task: Omit<Task, 'id'> & { id?: string }) => void
  removeTask: (id: string) => void
  /** Ticks a task once for today, up to its daily count; returns false when it was already full */
  tick: (task: string, now?: Date) => boolean
  /** Takes back today's last tick of a task */
  untick: (task: string, now?: Date) => void
  saveCare: (care: Omit<Care, 'id'> & { id?: string }) => void
  removeCare: (id: string) => void
  /** Marks care as done today and moves a repeating one on to its next date */
  completeCare: (id: string, now?: Date) => void
  /** Undoes a completed care entry, putting the reminder back as it was */
  undoCare: (log: string) => void
  addWeight: (pet: string, kg: number, now?: Date) => void
  removeWeight: (id: string) => void
}

const newId = (now = Date.now()) => `${now}-${Math.random().toString(36).slice(2, 8)}`

export const usePetStore = create<PetState>()(
  persist(
    (set, get) => ({
      pets: [],
      tasks: [],
      log: [],
      care: [],
      careLog: [],
      weights: [],
      active: null,
      addPet: (pet, now = new Date()) => {
        const created: Pet = {
          ...pet,
          name: pet.name.trim(),
          id: newId(now.getTime()),
          added: now.getTime(),
        }
        const starters = STARTER_TASKS[pet.species].map((task) => ({
          ...task,
          id: newId(),
          pet: created.id,
        }))
        set({
          pets: [...get().pets, created],
          tasks: [...get().tasks, ...starters],
          active: created.id,
        })
        return created
      },
      updatePet: (id, patch) =>
        set({
          pets: get().pets.map((pet) =>
            pet.id === id
              ? {
                  ...pet,
                  ...patch,
                  ...(patch.name !== undefined ? { name: patch.name.trim() } : {}),
                }
              : pet,
          ),
        }),
      removePet: (id) => {
        const pets = get().pets.filter((pet) => pet.id !== id)
        set({
          pets,
          tasks: get().tasks.filter((task) => task.pet !== id),
          log: get().log.filter((entry) => entry.pet !== id),
          care: get().care.filter((care) => care.pet !== id),
          careLog: get().careLog.filter((entry) => entry.pet !== id),
          weights: get().weights.filter((weight) => weight.pet !== id),
          active: get().active === id ? (pets[0]?.id ?? null) : get().active,
        })
      },
      setActive: (active) => set({ active }),
      saveTask: ({ id, ...task }) => {
        const times = Math.min(6, Math.max(1, task.times))
        const title = task.title?.trim() || undefined
        // One reminder time per repetition, sorted through the day; none means no reminders
        const remind = task.remind?.length ? [...task.remind].slice(0, times).sort() : undefined
        set({
          tasks: id
            ? get().tasks.map((other) =>
                other.id === id ? { ...other, ...task, title, times, remind } : other,
              )
            : [...get().tasks, { ...task, title, times, remind, id: newId() }],
        })
      },
      removeTask: (id) =>
        set({
          tasks: get().tasks.filter((task) => task.id !== id),
          log: get().log.filter((entry) => entry.task !== id),
        }),
      tick: (taskId, now = new Date()) => {
        const task = get().tasks.find((item) => item.id === taskId)
        if (!task || doneCount(get().log, taskId, dayKey(now)) >= task.times) return false
        set({
          log: [
            ...get().log,
            { id: newId(now.getTime()), task: taskId, pet: task.pet, at: now.getTime() },
          ].slice(-MAX_LOG),
        })
        return true
      },
      untick: (taskId, now = new Date()) => {
        const today = dayKey(now)
        const last = get()
          .log.filter((entry) => entry.task === taskId && dayKey(entry.at) === today)
          .at(-1)
        if (last) set({ log: get().log.filter((entry) => entry.id !== last.id) })
      },
      saveCare: ({ id, ...care }) => {
        const title = care.title?.trim() || undefined
        const notes = care.notes?.trim() || undefined
        set({
          care: id
            ? get().care.map((other) =>
                other.id === id ? { ...other, ...care, title, notes } : other,
              )
            : [...get().care, { ...care, title, notes, id: newId() }],
        })
      },
      removeCare: (id) => set({ care: get().care.filter((care) => care.id !== id) }),
      completeCare: (id, now = new Date()) => {
        const care = get().care.find((item) => item.id === id)
        if (!care) return
        const entry: CareLog = {
          id: newId(now.getTime()),
          care: id,
          pet: care.pet,
          kind: care.kind,
          title: care.title,
          at: now.getTime(),
          before: care,
        }
        set({
          careLog: [...get().careLog, entry].slice(-MAX_LOG),
          care: care.repeat
            ? get().care.map((item) =>
                item.id === id ? { ...item, due: addDays(dayKey(now), care.repeat) } : item,
              )
            : get().care.filter((item) => item.id !== id),
        })
      },
      undoCare: (logId) => {
        const entry = get().careLog.find((item) => item.id === logId)
        if (!entry) return
        const exists = get().care.some((item) => item.id === entry.care)
        const petExists = get().pets.some((pet) => pet.id === entry.pet)
        set({
          careLog: get().careLog.filter((item) => item.id !== logId),
          care: !petExists
            ? get().care
            : exists
              ? get().care.map((item) => (item.id === entry.care ? entry.before : item))
              : [...get().care, entry.before],
        })
      },
      addWeight: (pet, kg, now = new Date()) => {
        if (!(kg > 0)) return
        set({
          weights: [
            ...get().weights,
            { id: newId(now.getTime()), pet, kg: Math.round(kg * 100) / 100, at: now.getTime() },
          ],
        })
      },
      removeWeight: (id) => set({ weights: get().weights.filter((weight) => weight.id !== id) }),
    }),
    { name: 'pets', storage: createJSONStorage(() => zustandStorage) },
  ),
)
