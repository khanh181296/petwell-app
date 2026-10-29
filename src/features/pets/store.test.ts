import { addDays, dayKey } from './calc'
import { STARTER_TASKS } from './species'
import { usePetStore } from './store'

const now = new Date(2026, 9, 29, 9)
const today = dayKey(now)

beforeEach(() =>
  usePetStore.setState({
    pets: [],
    tasks: [],
    log: [],
    care: [],
    careLog: [],
    weights: [],
    active: null,
  }),
)

const addDog = () =>
  usePetStore
    .getState()
    .addPet({ name: ' Mochi ', species: 'dog', sex: 'female', coat: 'ginger' }, now)

describe('pet store', () => {
  it('adds a pet with a starter routine and makes it active', () => {
    const dog = addDog()
    const state = usePetStore.getState()
    expect(dog.name).toBe('Mochi')
    expect(state.active).toBe(dog.id)
    expect(state.tasks.map((task) => task.kind)).toEqual(STARTER_TASKS.dog.map((task) => task.kind))
  })

  it('ticks a task up to its daily count and can take a tick back', () => {
    const dog = addDog()
    const feed = usePetStore
      .getState()
      .tasks.find((task) => task.pet === dog.id && task.kind === 'feed')!
    const store = usePetStore.getState()
    expect(store.tick(feed.id, now)).toBe(true)
    expect(store.tick(feed.id, now)).toBe(true)
    expect(store.tick(feed.id, now)).toBe(false)
    store.untick(feed.id, now)
    expect(usePetStore.getState().log).toHaveLength(1)
  })

  it('moves repeating care on, removes one-off care, and can undo either', () => {
    const dog = addDog()
    const store = usePetStore.getState()
    store.saveCare({ pet: dog.id, kind: 'flea', due: today, repeat: 30 })
    store.saveCare({ pet: dog.id, kind: 'vet', due: today, repeat: 0 })
    const [flea, vet] = usePetStore.getState().care
    store.completeCare(flea!.id, now)
    store.completeCare(vet!.id, now)
    expect(usePetStore.getState().care.map((care) => [care.kind, care.due])).toEqual([
      ['flea', addDays(today, 30)],
    ])
    for (const entry of [...usePetStore.getState().careLog])
      usePetStore.getState().undoCare(entry.id)
    expect(
      usePetStore
        .getState()
        .care.map((care) => [care.kind, care.due])
        .sort(),
    ).toEqual([
      ['flea', today],
      ['vet', today],
    ])
  })

  it('removes a pet with everything that belongs to it', () => {
    const dog = addDog()
    const store = usePetStore.getState()
    store.addWeight(dog.id, 8.456, now)
    store.saveCare({ pet: dog.id, kind: 'bath', due: today, repeat: 14 })
    expect(usePetStore.getState().weights[0]?.kg).toBe(8.46)
    store.removePet(dog.id)
    const state = usePetStore.getState()
    expect([state.pets, state.tasks, state.care, state.weights, state.active]).toEqual([
      [],
      [],
      [],
      [],
      null,
    ])
  })
})
