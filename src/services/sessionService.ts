import { getSimulation } from '../data/simulations'
import type { Session, SimulationId, SimulationRun } from '../types'
import { logActivity } from './documentService'

export const SESSION_KEY = 'ai-manager-challenge:session'
export const SIMULATION_RUN_KEY = 'ai-manager-challenge:simulation-run'
const SESSION_CHANGE_EVENT = 'amc:session-change'

/**
 * Demo-only account. Credentials ship in the public bundle on purpose;
 * this is not authentication and must not be reused outside the demo.
 */
export const DEMO_ACCOUNT = {
  username: 'demo',
  password: 'demo2026',
  displayName: 'Alex Rivera',
  initials: 'AR',
  role: 'Kierownik projektu',
} as const

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function writeJson(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value))
  window.dispatchEvent(new Event(SESSION_CHANGE_EVENT))
}

function remove(key: string): void {
  localStorage.removeItem(key)
  window.dispatchEvent(new Event(SESSION_CHANGE_EVENT))
}

export function getSession(): Session | null {
  const session = readJson<Session>(SESSION_KEY)
  return session?.username ? session : null
}

export function login(username: string, password: string): Session | null {
  if (
    username.trim().toLowerCase() !== DEMO_ACCOUNT.username ||
    password !== DEMO_ACCOUNT.password
  ) {
    return null
  }
  const session: Session = {
    username: DEMO_ACCOUNT.username,
    displayName: DEMO_ACCOUNT.displayName,
    initials: DEMO_ACCOUNT.initials,
    role: DEMO_ACCOUNT.role,
    loggedInAt: new Date().toISOString(),
    instructionsAcknowledgedAt: null,
  }
  writeJson(SESSION_KEY, session)
  logActivity('login', `Zalogowano jako ${session.displayName}`)
  return session
}

/** Ends the session and the simulation run; documents and sheets stay. */
export function logout(): void {
  const session = getSession()
  localStorage.removeItem(SIMULATION_RUN_KEY)
  remove(SESSION_KEY)
  if (session) logActivity('logout', `Wylogowano: ${session.displayName}`)
}

export function acknowledgeInstructions(): void {
  const session = getSession()
  if (!session) return
  writeJson(SESSION_KEY, {
    ...session,
    instructionsAcknowledgedAt: new Date().toISOString(),
  } satisfies Session)
}

export function getActiveRun(): SimulationRun | null {
  if (!getSession()) return null
  const run = readJson<SimulationRun>(SIMULATION_RUN_KEY)
  return run?.status === 'active' && run.startedAt ? run : null
}

/** Starts the access time. An already active run keeps its original `startedAt`. */
export function startSimulation(id: SimulationId): SimulationRun {
  const existing = getActiveRun()
  if (existing?.simulationId === id) return existing
  const run: SimulationRun = {
    simulationId: id,
    startedAt: new Date().toISOString(),
    status: 'active',
  }
  writeJson(SIMULATION_RUN_KEY, run)
  const title = getSimulation(id)?.title ?? id
  logActivity('start_simulation', `Rozpoczęto symulację „${title}”`)
  return run
}

export function getElapsedMs(run: SimulationRun, now = Date.now()): number {
  return Math.max(0, now - new Date(run.startedAt).getTime())
}

export function getRemainingMs(run: SimulationRun, now = Date.now()): number | null {
  const limit = getSimulation(run.simulationId)?.timeLimitMinutes
  if (!limit) return null
  return Math.max(0, limit * 60_000 - getElapsedMs(run, now))
}

/** True when the run's time limit has elapsed. */
export function isRunExpired(run: SimulationRun, now = Date.now()): boolean {
  return getRemainingMs(run, now) === 0
}

/**
 * Records that the expiry notice was dismissed for the current run.
 * Refreshing later will not show the same notice again.
 */
export function acknowledgeExpiryNotice(): void {
  const run = getActiveRun()
  if (!run || !isRunExpired(run) || run.expiryNoticeShownAt) return
  writeJson(SIMULATION_RUN_KEY, {
    ...run,
    expiryNoticeShownAt: new Date().toISOString(),
  } satisfies SimulationRun)
}

/** Same-window changes fire a custom event; other windows get `storage`. */
export function subscribeToSessionChanges(onChange: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (
      event.key === SESSION_KEY ||
      event.key === SIMULATION_RUN_KEY ||
      event.key === null
    ) {
      onChange()
    }
  }
  window.addEventListener('storage', handleStorage)
  window.addEventListener(SESSION_CHANGE_EVENT, onChange)
  return () => {
    window.removeEventListener('storage', handleStorage)
    window.removeEventListener(SESSION_CHANGE_EVENT, onChange)
  }
}
