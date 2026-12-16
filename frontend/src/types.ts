export const statuses = {
  planned: 'Plánovaný',
  active: 'Prebiehajúci',
  paused: 'Pozastavený',
  completed: 'Dokončený',
}

export const weather = {
  sunny: 'Slnečno',
  partlyCloudy: 'Polooblačno',
  cloudy: 'Oblačno',
  overcast: 'Zamračené',
  rain: 'Dážď',
  snow: 'Sneh',
  storm: 'Búrka',
  fog: 'Hmla',
}

export interface Employee {
  id: number
  firstName: string
  lastName: string
  position: string
  isActive: boolean
}

interface ProjectBase {
  id: number
  name: string
  location: string
  status: keyof typeof statuses
  imageUrl: string | null
}

export interface ProjectSummary extends ProjectBase {
  entryCount: number
  lastDate: string | null
}

export interface Project extends ProjectBase {
  startDate: string
  endDate: string | null
  description: string
  employeeIds: number[]
}

interface EntryBase {
  id: number
  date: string
  weather: keyof typeof weather
  temperature: number
  workStart: string
  workEnd: string
  description: string
}

export interface EntrySummary extends EntryBase {
  employeeCount: number
  imageCount: number
}

export interface Entry extends EntryBase {
  employeeIds: number[]
  images: string[]
}