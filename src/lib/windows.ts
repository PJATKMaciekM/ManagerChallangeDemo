export type AppWindowKind = 'files' | 'docs' | 'activity'

const WINDOW_FEATURES: Record<AppWindowKind, string> = {
  files: 'popup=yes,width=960,height=700,left=80,top=60',
  docs: 'popup=yes,width=980,height=780,left=140,top=40',
  activity: 'popup=yes,width=720,height=560,left=200,top=100',
}

export function openAppWindow(
  path: string,
  kind: AppWindowKind,
): Window | null {
  const url = new URL(path, window.location.origin).toString()
  return window.open(url, `_amc_${kind}_${Date.now()}`, WINDOW_FEATURES[kind])
}

export function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

export function formatClock(date: Date): { time: string; date: string } {
  return {
    time: new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date),
    date: new Intl.DateTimeFormat('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(date),
  }
}

export function countWordsFromText(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}
