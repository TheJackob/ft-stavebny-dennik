export function today() {
  const date = new Date()
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-')
}

export function pad(n: number) {
  return String(n).padStart(2, '0')
}

export function displayDate(value: string) {
  const [year, month, day] = value.split('-')
  return Number(day) + '. ' + Number(month) + '. ' + year
}

export function monthTitle(value: string) {
  const year = Number(value.slice(0, 4))
  const month = Number(value.slice(5, 7))
  const title = new Date(year, month - 1, 1).toLocaleDateString('sk-SK', {
    month: 'long',
    year: 'numeric',
  })
  return title.charAt(0).toUpperCase() + title.slice(1)
}

export function required(value: unknown) {
  return (value != null && String(value).trim() !== '') || 'Vyplňte toto pole.'
}

export function validDate(value: string) {
  return (/^\d{4}-\d{2}-\d{2}$/.test(value) && value >= '1000-01-01') || 'Zadajte platný dátum.'
}

export function errorText(error: unknown) {
  return error instanceof Error ? error.message : 'Operácia sa nepodarila.'
}
