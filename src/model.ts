export const types = ['Short film', 'Single', 'Music video', 'EP', 'Trailer']
export const statuses = ['Draft', 'In production', 'In review', 'Scheduled', 'Released']
export const platforms = ['YouTube', 'Spotify', 'Apple Music', 'Instagram', 'Vimeo']
export type Release = {
  id: number
  title: string
  type: string
  status: string
  when: string
  platforms: string[]
  done: string[]
  art: string
  notes: string
  link: string
}

export function tasks(type: string) {
  return type === 'Single' || type === 'EP'
    ? ['Final master', 'Cover artwork', 'Lyrics and credits', 'Distribution', 'Promotional assets']
    : ['Final render', 'Audio mix', 'Poster and thumbnail', 'Description and credits', 'Subtitles']
}

export const pad = (n: number) => String(n).padStart(2, '0')
export const dayKey = (d: Date) => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-')
export const offset = (d: Date, days: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + days, 12)
export const dateLabel = (when: string) =>
  new Date(when).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
export const timeLabel = (when: string) =>
  new Date(when).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
export const released = (r: Release) => r.status === 'Released'
export const percent = (r: Release) => Math.round((r.done.length / tasks(r.type).length) * 100)
export const idLabel = (r: Release) => 'CL–' + String(r.id).padStart(3, '0')

export function warnings(r: Release, all: Release[], now: number) {
  if (released(r)) return []
  const left = new Date(r.when).getTime() - now
  const issues: string[] = []
  if (left <= 0) issues.push('Release time has passed. Check publication or reschedule.')
  if (left <= 7 * 86400000 && percent(r) < 100) {
    const missing = tasks(r.type).filter((t) => !r.done.includes(t))
    issues.push(missing.length === 1 ? missing[0] + ' pending' : missing.length + ' tasks remaining')
  }
  for (const other of all) {
    if (other.id === r.id || released(other) || other.when !== r.when) continue
    const shared = other.platforms.filter((p) => r.platforms.includes(p))
    if (shared.length) issues.push('Same time as “' + other.title + '” on ' + shared.join(', ') + '.')
  }
  return issues
}

export function sortSchedule(a: Release, b: Release) {
  if (released(a) !== released(b)) return released(a) ? 1 : -1
  return a.when.localeCompare(b.when) * (released(a) ? -1 : 1)
}

export function seed(today: Date): Release[] {
  const rows: [string, number, number, number, number, number[], number][] = [
    ['The Last Transmission', 0, 2, 18, 3, [0, 4], 5],
    ['Velvet Static', 1, 4, 12, 2, [1, 2, 0], 4],
    ['Echo Protocol', 2, 6, 20, 1, [0, 3], 3],
    ['Midnight Bloom', 3, 9, 10, 3, [1, 2], 5],
    ['Signal Lost', 4, 11, 18, 2, [0, 3], 4],
    ['Soft Machinery', 1, 14, 15, 1, [1, 2, 0], 2],
    ['The Space Between Us', 0, 14, 20, 0, [4], 1],
    ['Afterglow', 1, 19, 10, 2, [1, 2], 4],
    ['Phantom Frequency', 2, 23, 21, 0, [0], 0],
    ['Tidal Memory', 1, -1, 16, 4, [1, 2], 5],
    ['Form Studies', 0, -3, 18, 4, [4], 5],
    ['Still Water', 2, -6, 15, 4, [0, 3], 5],
    ['Red Shift', 3, -8, 12, 4, [1, 2], 5],
    ['Northbound', 4, -12, 18, 4, [0], 5],
    ['Night Drive', 2, -16, 21, 4, [0, 3], 5],
    ['Paper Gardens', 1, -21, 12, 4, [1, 2], 5],
    ['Golden Hour', 0, -27, 17, 4, [0, 4], 5],
  ]
  return rows.map(([title, type, day, hour, status, channels, count], i) => ({
    id: 24 + i,
    title,
    type: types[type],
    status: statuses[status],
    when: dayKey(offset(today, day)) + 'T' + pad(hour) + ':00',
    platforms: channels.map((c) => platforms[c]),
    done: tasks(types[type]).slice(0, count),
    art: '/art/' + i + '.webp',
    link: '',
    notes: '',
  }))
}
