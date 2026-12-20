import { formatRemaining } from '../lib/windows'

interface SimulationTimerProps {
  remainingMs: number
}

/** Compact remaining-time clock for the dark desktop chrome. */
export function SimulationTimer({ remainingMs }: SimulationTimerProps) {
  const expired = remainingMs <= 0
  const label = formatRemaining(remainingMs)

  return (
    <div
      className="text-right"
      role="timer"
      aria-label={`Pozostały czas symulacji: ${label}`}
    >
      <div className="text-xs text-[var(--desk-text-muted)]">Pozostało</div>
      <div
        className={`mt-1 font-mono text-lg leading-none tabular-nums ${
          expired
            ? 'text-[var(--desk-text-secondary)]'
            : 'text-[var(--desk-text)]'
        }`}
      >
        {label}
      </div>
    </div>
  )
}
