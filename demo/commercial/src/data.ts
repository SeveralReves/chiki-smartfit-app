import { shallowRef } from 'vue'

export type Flow = 'primeros-lentes' | 'renovacion'
export type Status = 'Pendiente' | 'En revisión' | 'Completada'
export type Size = 'XS' | 'S' | 'M' | 'L'
export type Dimensions = [number, number, number]

export interface Frame {
  id: string
  brand: string
  model: string
  size: Size
  dimensions: Dimensions
  color: string
  tone: string
  shape: 'round' | 'square' | 'sport'
  photo?: string
}

export const catalog: Frame[] = [
  {
    id: 'bunny',
    brand: 'Nano Vista',
    model: 'Bunny',
    size: 'XS',
    dimensions: [40, 15, 105],
    color: 'Mora',
    tone: '#8b62b0',
    shape: 'round',
  },
  {
    id: 'kitten',
    brand: 'Nano Vista',
    model: 'Kitten',
    size: 'XS',
    dimensions: [42, 15, 110],
    color: 'Fresa',
    tone: '#d66576',
    shape: 'square',
  },
  {
    id: 'yd1608',
    brand: 'Chiki',
    model: 'YD1608',
    size: 'S',
    dimensions: [46, 16, 120],
    color: 'Uva',
    tone: '#8053a3',
    shape: 'round',
  },
  {
    id: 'birdie',
    brand: 'Nano Vista',
    model: 'Birdie',
    size: 'S',
    dimensions: [45, 16, 115],
    color: 'Menta',
    tone: '#158773',
    shape: 'square',
  },
  {
    id: 'arcade',
    brand: 'Nano Vista',
    model: 'Arcade',
    size: 'M',
    dimensions: [48, 17, 125],
    color: 'Laguna',
    tone: '#2881a5',
    shape: 'sport',
  },
  {
    id: 'lsk22',
    brand: 'Chiki',
    model: 'LSK22',
    size: 'M',
    dimensions: [49, 17, 128],
    color: 'Rosa',
    tone: '#d66576',
    shape: 'round',
  },
  {
    id: 'lsk31',
    brand: 'Chiki',
    model: 'LSK31',
    size: 'L',
    dimensions: [52, 18, 135],
    color: 'Cereza',
    tone: '#ad526f',
    shape: 'square',
  },
  {
    id: 'lsk24',
    brand: 'Chiki',
    model: 'LSK24',
    size: 'L',
    dimensions: [53, 18, 138],
    color: 'Azul noche',
    tone: '#425d88',
    shape: 'sport',
  },
]

export interface Result {
  size: Size
  range: [number, number]
  face: number
  action: string
}

export interface Request {
  id: string
  created: string
  flow: Flow
  alias: string
  age: number
  city: string
  current?: Dimensions
  result: Result
  favorites: string[]
  status: Status
  correction: Size | ''
  notes: string
  feedback: { text: string; date: string }[]
}

export const flowLabel: Record<Flow, string> = {
  'primeros-lentes': 'Primeros lentes',
  renovacion: 'Renovación',
}
export const sizes: Size[] = ['XS', 'S', 'M', 'L']
export const statuses: Status[] = ['Pendiente', 'En revisión', 'Completada']
export const aliases = ['Luna', 'Mateo', 'Sofía', 'Nico', 'Emma', 'Leo']
export const cities = [
  'Caracas',
  'Valencia',
  'Maracaibo',
  'Barquisimeto',
  'Mérida',
  'Otra ciudad',
]
export const heroPhoto = '/media/chiki-hero.webp'
export const capturePhoto = '/media/captura.webp'

export function simulate(age: number, current?: Dimensions): Result {
  const target = Math.min(52, 39 + age)
  const center =
    current && Math.abs(target - current[0]) <= 1 ? current[0] : target
  const action = current
    ? center === current[0]
      ? 'Mantener talla'
      : center > current[0]
        ? 'Aumentar talla'
        : 'Reducir talla'
    : 'Explorar este rango'
  return {
    size: center < 44 ? 'XS' : center < 48 ? 'S' : center < 51 ? 'M' : 'L',
    range: [center - 1, center + 1],
    face: 94 + age * 3,
    action,
  }
}

export function matchingFrames(result: Result) {
  const matches = catalog.filter(
    ({ dimensions }) =>
      dimensions[0] >= result.range[0] && dimensions[0] <= result.range[1],
  )
  return matches.length
    ? matches
    : catalog.filter(({ size }) => size === result.size)
}

const storageKey = 'chiki-smartfit-requests-v1'
export const sampleId = 'CF-DEMO04'

function initial(): Request[] {
  return [
    {
      id: sampleId,
      created: '2026-11-27T14:30:00Z',
      flow: 'renovacion',
      alias: 'Luna',
      age: 8,
      city: 'Valencia',
      current: [44, 16, 115],
      result: simulate(8, [44, 16, 115]),
      favorites: ['yd1608', 'arcade'],
      status: 'Pendiente',
      correction: '',
      notes: '',
      feedback: [],
    },
    {
      id: 'CF-DEMO03',
      created: '2026-11-26T11:00:00Z',
      flow: 'primeros-lentes',
      alias: 'Mateo',
      age: 5,
      city: 'Caracas',
      result: simulate(5),
      favorites: ['birdie'],
      status: 'En revisión',
      correction: '',
      notes: 'Comparar el apoyo del puente entre dos muestras.',
      feedback: [],
    },
    {
      id: 'CF-DEMO02',
      created: '2026-11-25T16:00:00Z',
      flow: 'renovacion',
      alias: 'Sofía',
      age: 10,
      city: 'Maracaibo',
      current: [49, 17, 128],
      result: simulate(10, [49, 17, 128]),
      favorites: ['lsk22'],
      status: 'Completada',
      correction: 'M',
      notes: 'Talla M confirmada en el escenario de demostración.',
      feedback: [
        {
          date: '2026-11-26T09:00:00Z',
          text: 'Se mantuvo el calibre de la montura actual.',
        },
      ],
    },
    {
      id: 'CF-DEMO01',
      created: '2026-11-24T09:30:00Z',
      flow: 'primeros-lentes',
      alias: 'Nico',
      age: 4,
      city: 'Mérida',
      result: simulate(4),
      favorites: ['kitten'],
      status: 'Completada',
      correction: 'XS',
      notes: 'Verificar centrado y apoyo en una prueba presencial.',
      feedback: [],
    },
  ]
}

function read(): Request[] {
  try {
    const stored = localStorage.getItem(storageKey)
    const parsed = stored ? JSON.parse(stored) : null
    return Array.isArray(parsed) ? parsed : initial()
  } catch {
    return initial()
  }
}

export const requests = shallowRef<Request[]>(read())

window.addEventListener('storage', (event) => {
  if (event.key === storageKey || event.key === null) requests.value = read()
})

function persist(items: Request[]) {
  localStorage.setItem(storageKey, JSON.stringify(items))
  requests.value = items
}

export function saveRequest(request: Request) {
  const items = read()
  const exists = items.some((item) => item.id === request.id)
  persist(
    exists
      ? items.map((item) => (item.id === request.id ? request : item))
      : [request, ...items],
  )
}

export function resetRequests() {
  persist(initial())
}

export function newId() {
  return 'CF-' + crypto.randomUUID().slice(0, 8).toUpperCase()
}

export function dateLabel(date: string) {
  return new Intl.DateTimeFormat('es-VE', {
    dateStyle: 'medium',
    timeZone: 'America/Caracas',
  }).format(new Date(date))
}
