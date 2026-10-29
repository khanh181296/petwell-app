export type Species =
  'dog' | 'cat' | 'rabbit' | 'hamster' | 'guineaPig' | 'bird' | 'fish' | 'turtle'

export const SPECIES: readonly Species[] = [
  'dog',
  'cat',
  'rabbit',
  'hamster',
  'guineaPig',
  'bird',
  'fish',
  'turtle',
]

export const SPECIES_EMOJI: Record<Species, string> = {
  dog: '🐶',
  cat: '🐱',
  rabbit: '🐰',
  hamster: '🐹',
  guineaPig: '🐹',
  bird: '🐦',
  fish: '🐠',
  turtle: '🐢',
}

export type TaskKind =
  'feed' | 'water' | 'walk' | 'litter' | 'play' | 'brush' | 'meds' | 'clean' | 'custom'

export const TASK_KINDS: readonly TaskKind[] = [
  'feed',
  'water',
  'walk',
  'litter',
  'play',
  'brush',
  'meds',
  'clean',
  'custom',
]

export const TASK_EMOJI: Record<TaskKind, string> = {
  feed: '🍖',
  water: '💧',
  walk: '🦮',
  litter: '🧹',
  play: '🎾',
  brush: '✨',
  meds: '💊',
  clean: '🧽',
  custom: '⭐',
}

export type CareKind =
  | 'vaccine'
  | 'deworm'
  | 'flea'
  | 'vet'
  | 'grooming'
  | 'bath'
  | 'nails'
  | 'dental'
  | 'meds'
  | 'custom'

export const CARE_KINDS: readonly CareKind[] = [
  'vaccine',
  'deworm',
  'flea',
  'vet',
  'grooming',
  'bath',
  'nails',
  'dental',
  'meds',
  'custom',
]

export const CARE_EMOJI: Record<CareKind, string> = {
  vaccine: '💉',
  deworm: '🪱',
  flea: '🛡️',
  vet: '🩺',
  grooming: '✂️',
  bath: '🛁',
  nails: '🐾',
  dental: '🦷',
  meds: '💊',
  custom: '📌',
}

/** How often a reminder comes back, in days; 0 for once */
export const REPEAT_CHOICES = [0, 7, 14, 30, 60, 90, 180, 365] as const

/** A daily routine to start a new pet with; every item can be changed or removed */
export const STARTER_TASKS: Record<Species, readonly { kind: TaskKind; times: number }[]> = {
  dog: [
    { kind: 'feed', times: 2 },
    { kind: 'walk', times: 2 },
    { kind: 'water', times: 1 },
    { kind: 'play', times: 1 },
  ],
  cat: [
    { kind: 'feed', times: 2 },
    { kind: 'water', times: 1 },
    { kind: 'litter', times: 1 },
    { kind: 'play', times: 1 },
  ],
  rabbit: [
    { kind: 'feed', times: 2 },
    { kind: 'water', times: 1 },
    { kind: 'clean', times: 1 },
  ],
  hamster: [
    { kind: 'feed', times: 1 },
    { kind: 'water', times: 1 },
  ],
  guineaPig: [
    { kind: 'feed', times: 2 },
    { kind: 'water', times: 1 },
  ],
  bird: [
    { kind: 'feed', times: 1 },
    { kind: 'water', times: 1 },
    { kind: 'play', times: 1 },
  ],
  fish: [{ kind: 'feed', times: 2 }],
  turtle: [
    { kind: 'feed', times: 1 },
    { kind: 'clean', times: 1 },
  ],
}

/**
 * Common care to suggest when a pet is added, as starting points only: the right
 * schedule depends on the animal, the product and the vet's advice.
 */
export const CARE_SUGGESTIONS: Partial<
  Record<Species, readonly { kind: CareKind; repeat: number }[]>
> = {
  dog: [
    { kind: 'vaccine', repeat: 365 },
    { kind: 'deworm', repeat: 90 },
    { kind: 'flea', repeat: 30 },
    { kind: 'vet', repeat: 365 },
    { kind: 'bath', repeat: 14 },
    { kind: 'nails', repeat: 30 },
  ],
  cat: [
    { kind: 'vaccine', repeat: 365 },
    { kind: 'deworm', repeat: 90 },
    { kind: 'flea', repeat: 30 },
    { kind: 'vet', repeat: 365 },
    { kind: 'nails', repeat: 30 },
  ],
  rabbit: [
    { kind: 'vet', repeat: 365 },
    { kind: 'nails', repeat: 60 },
  ],
}

/** Coat colours for the drawn pet */
export const COATS = ['ginger', 'cream', 'brown', 'grey', 'black', 'white'] as const
export type Coat = (typeof COATS)[number]

export const COAT_COLOR: Record<Coat, { body: string; shade: string }> = {
  ginger: { body: '#F2A65A', shade: '#D9823A' },
  cream: { body: '#F6E3C2', shade: '#E2C99E' },
  brown: { body: '#A7744C', shade: '#865A37' },
  grey: { body: '#B8BEC8', shade: '#959CA8' },
  black: { body: '#4A4A55', shade: '#33333C' },
  white: { body: '#FFFFFF', shade: '#E4E2DE' },
}

/**
 * Foods that are dangerous for dogs and cats according to the ASPCA and the American
 * Veterinary Medical Association. Not a complete list.
 */
export type DangerFood =
  | 'chocolate'
  | 'grapes'
  | 'onion'
  | 'xylitol'
  | 'alcohol'
  | 'caffeine'
  | 'macadamia'
  | 'cookedBones'
  | 'lilies'
  | 'rawDough'
  | 'avocado'
  | 'iceberg'
  | 'salt'

export const DANGER_FOODS: Partial<Record<Species, readonly DangerFood[]>> = {
  dog: [
    'chocolate',
    'grapes',
    'onion',
    'xylitol',
    'alcohol',
    'caffeine',
    'macadamia',
    'cookedBones',
  ],
  cat: ['lilies', 'onion', 'chocolate', 'grapes', 'alcohol', 'caffeine', 'xylitol', 'rawDough'],
  rabbit: ['chocolate', 'onion', 'avocado', 'iceberg'],
  bird: ['avocado', 'chocolate', 'caffeine', 'alcohol', 'salt'],
}

/** Usual times for each repetition of a task, used as the starting reminder times */
const USUAL_TIMES: Partial<Record<TaskKind, readonly string[]>> = {
  feed: ['07:00', '18:00', '12:00', '21:00'],
  walk: ['06:30', '17:30', '12:00'],
  meds: ['08:00', '20:00', '14:00'],
  water: ['08:00', '17:00'],
  litter: ['20:00', '08:00'],
}

/** Suggested reminder times for a task done `times` times a day */
export function usualTimes(kind: TaskKind, times: number): string[] {
  const usual = USUAL_TIMES[kind] ?? []
  return Array.from(
    { length: times },
    (_, i) => usual[i] ?? `${String(Math.min(22, 8 + i * 4)).padStart(2, '0')}:00`,
  )
}

/** Moves an HH:mm time by some minutes, wrapping round midnight */
export function shiftTime(time: string, minutes: number) {
  const [hours = 0, mins = 0] = time.split(':').map(Number)
  const total = (((hours * 60 + mins + minutes) % 1440) + 1440) % 1440
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}
