import { useEffect, useState } from 'react'
import { getRemainingMs } from '../services/sessionService'
import type { SimulationRun } from '../types'

/** Remaining access time, recounted from `startedAt` once per second. */
export function useRemainingTime(run: SimulationRun | null): number | null {
  const startedAt = run?.startedAt ?? null
  const simulationId = run?.simulationId ?? null
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!startedAt) return

    const tick = () => setNow(Date.now())
    tick()
    const id = window.setInterval(tick, 1000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', tick)

    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', tick)
    }
  }, [simulationId, startedAt])

  return run ? getRemainingMs(run, now) : null
}
