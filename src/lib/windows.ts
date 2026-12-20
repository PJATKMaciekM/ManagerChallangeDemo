export type AppWindowKind = 'files' | 'docs' | 'sheets' | 'activity'

const WINDOW_FEATURES: Record<AppWindowKind, string> = {
  files: 'popup=yes,width=960,height=700,left=80,top=60',
  docs: 'popup=yes,width=980,height=780,left=140,top=40',
  sheets: 'popup=yes,width=1180,height=780,left=100,top=40',
  activity: 'popup=yes,width=720,height=560,left=200,top=100',
}

/** Join an app path with Vite `base` (required for GitHub Pages project sites). */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL
  const normalized = path.startsWith('/') ? path.slice(1) : path
  return `${base}${normalized}`
}

export function openAppWindow(
  path: string,
  kind: AppWindowKind,
): Window | null {
  const url = new URL(withBase(path), window.location.origin).toString()
  return window.open(url, `_amc_${kind}_${Date.now()}`, WINDOW_FEATURES[kind])
}

export function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('pl-PL', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

/** Countdown as MM:SS. Minutes may exceed 59 for longer limits. */
export function formatRemaining(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function formatClock(date: Date): { time: string; date: string } {
  return {
    time: new Intl.DateTimeFormat('pl-PL', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date),
    date: new Intl.DateTimeFormat('pl-PL', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(date),
  }
}

/** Polish plural: 1 / 2–4 / 5+ */
export function pluralPl(
  n: number,
  one: string,
  few: string,
  many: string,
): string {
  const abs = Math.abs(n)
  const mod10 = abs % 10
  const mod100 = abs % 100
  if (abs === 1) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

export function countWordsFromText(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}
