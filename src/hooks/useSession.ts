import { useEffect, useState } from 'react'
import {
  getActiveRun,
  getSession,
  subscribeToSessionChanges,
} from '../services/sessionService'
import type { Session, SimulationRun } from '../types'

interface SessionState {
  session: Session | null
  run: SimulationRun | null
}

function read(): SessionState {
  return { session: getSession(), run: getActiveRun() }
}

export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>(read)

  useEffect(() => {
    const refresh = () => setState(read())
    refresh()
    return subscribeToSessionChanges(refresh)
  }, [])

  return state
}

export type FlowStep = '/login' | '/instrukcja' | '/symulacje' | '/pulpit'

export function nextStep({ session, run }: SessionState): FlowStep {
  if (!session) return '/login'
  if (!session.instructionsAcknowledgedAt) return '/instrukcja'
  if (!run) return '/symulacje'
  return '/pulpit'
}
