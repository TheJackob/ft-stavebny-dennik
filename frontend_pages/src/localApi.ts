import type { Employee, Entry, Project } from './types'

type DiaryRow = Entry & { projectId: number }

interface Data {
  employees: Employee[]
  projects: Project[]
  entries: DiaryRow[]
  nextId: number
}

const initial: Data = {
  employees: [
    {
      id: 1,
      firstName: 'Jana',
      lastName: 'Horváthová',
      position: 'Stavbyvedúca',
      isActive: true,
    },
    {
      id: 2,
      firstName: 'Martin',
      lastName: 'Novák',
      position: 'Murár',
      isActive: true,
    },
  ],
  projects: [
    {
      id: 1,
      name: 'Rodinný dom pod lesom',
      location: 'Zvolen',
      status: 'active',
      startDate: '2025-05-05',
      endDate: null,
      imageUrl: null,
      employeeIds: [1, 2],
      description: 'Novostavba jednopodlažného domu s terasou.',
    },
  ],
  entries: [
    {
      id: 1,
      projectId: 1,
      date: '2025-05-06',
      weather: 'sunny',
      temperature: 19,
      workStart: '07:00',
      workEnd: '15:30',
      employeeIds: [1, 2],
      images: [],
      description: 'Vytýčenie stavby a výkop základových pásov.',
    },
  ],
  nextId: 3,
}

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('ft-stavebny-dennik-demo', 1)

    request.onupgradeneeded = () => {
      request.result.createObjectStore('dennik').put(initial, 'data')
    }

    request.onsuccess = () => resolve(request.result)

    request.onerror = () => reject(
      new Error('Povoľte ukladanie údajov v prehliadači.')
    )
  })
}

async function access<T>(
  key: string,
  mode: IDBTransactionMode,
  handle: (value: T, store: IDBObjectStore) => unknown,
) {
  const db = await openDatabase()

  try {
    return await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction('dennik', mode)
      const store = tx.objectStore('dennik')
      const request = store.get(key)

      let result: unknown

      request.onsuccess = () => {
        try {
          result = handle(request.result, store)

          if (mode === 'readwrite') {
            store.put(request.result, key)
          }
        } catch (error) {
          reject(error)
          tx.abort()
        }
      }

      tx.oncomplete = () => resolve(result)

      tx.onabort = () => reject(
        new Error('Skontrolujte voľné miesto a povolenia prehliadača.')
      )
    })
  } finally {
    db.close()
  }
}

export async function localPhoto(name: string) {
  const file = await access<Blob>(
    name,
    'readonly',
    (value) => value
  )

  if (!(file instanceof Blob)) {
    throw new Error('Fotografia sa nenašla.')
  }

  return file
}

function find<T extends { id: number }>(rows: T[], id: number) {
  const row = rows.find((item) => item.id === id)

  if (!row) {
    throw new Error('Položka v tomto prehliadači neexistuje.')
  }

  return row
}

function save<T extends { id: number }>(
  rows: T[],
  row: T,
  data: Data,
) {
  if (row.id) {
    Object.assign(find(rows, row.id), row)
  } else {
    row.id = data.nextId++
    rows.unshift(row)
  }

  return { id: row.id }
}

export function localApi(
  path: string,
  method: string,
  body?: FormData | object,
) {
  return access<Data>(
    'data',
    method === 'GET' ? 'readonly' : 'readwrite',
    (data, store) => {
      const [, resource, projectId, section, entryId] = path.split('/')
      const { projects, entries, employees } = data

      if (resource === 'employees') {
        if (method === 'GET') return employees

        return save(employees, { ...(body as Employee) }, data)
      }

      if (resource !== 'projects') {
        throw new Error('Neznáma požiadavka.')
      }

      if (method === 'GET' && !projectId) {
        return projects.map((project) => {
          const dates = entries
            .filter((e) => e.projectId === project.id)
            .map((e) => e.date)

          return {
            ...project,
            entryCount: dates.length,
            lastDate: dates.sort().pop() ?? null,
          }
        })
      }

      const project = projectId
        ? find(projects, Number(projectId))
        : undefined

      const diary = entries.filter(
        (e) => e.projectId === project?.id
      )

      const entry = entryId
        ? find(diary, Number(entryId))
        : undefined

      if (method === 'GET') {
        if (!section) return project
        if (entry) return entry

        return diary
          .sort((a, b) => b.date.localeCompare(a.date))
          .map((e) => ({
            ...e,
            employeeCount: e.employeeIds.length,
            imageCount: e.images.length,
          }))
      }

      if (method === 'DELETE' && project) {
        const removed = entry ? [entry] : diary

        for (const row of removed) {
          for (const name of row.images) {
            store.delete(name)
          }
        }

        data.entries = entries.filter(
          (e) => !removed.includes(e)
        )

        if (!entry) {
          if (project.imageUrl) {
            store.delete(project.imageUrl)
          }

          data.projects = projects.filter(
            (p) => p !== project
          )
        }

        return
      }

      if (!(body instanceof FormData)) {
        throw new Error('Chýbajú údaje formulára.')
      }

      const values = JSON.parse(String(body.get('data')))

      const uploaded = body.getAll('images').map((file) => {
        const name = crypto.randomUUID()

        store.put(file, name)

        return name
      })

      if (section === 'entries' && project) {
        const { removeImages, ...row } = values as Entry & {
          removeImages: string[]
        }

        if (
          diary.some(
            (e) => e.id !== row.id && e.date === row.date
          )
        ) {
          throw new Error('Pre tento deň už existuje záznam.')
        }

        const images = entry?.images ?? []

        for (const name of images) {
          if (removeImages.includes(name)) {
            store.delete(name)
          }
        }

        row.images = images
          .filter((name) => !removeImages.includes(name))
          .concat(uploaded)

        return save(
          entries,
          { ...row, projectId: project.id },
          data
        )
      }

      const { removeCover, ...row } = values as Project & {
        removeCover: boolean
      }

      const previous = project?.imageUrl ?? null

      if (previous && (removeCover || uploaded.length)) {
        store.delete(previous)
      }

      row.imageUrl = uploaded[0] ?? (removeCover ? null : previous)

      return save(projects, row, data)
    },
  )
}