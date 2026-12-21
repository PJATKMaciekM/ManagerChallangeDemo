import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { FlowShell } from '../../components/FlowShell'
import { simulations } from '../../data/simulations'
import { useSession } from '../../hooks/useSession'
import { pluralPl } from '../../lib/windows'
import { startSimulation } from '../../services/sessionService'
import type { SimulationDefinition } from '../../types'

function minutesLabel(n: number): string {
  return `${n} ${pluralPl(n, 'minuta', 'minuty', 'minut')}`
}

function SimulationCard({
  simulation,
  inProgress,
  onSelect,
}: {
  simulation: SimulationDefinition
  inProgress: boolean
  onSelect: () => void
}) {
  if (!simulation.available) {
    return (
      <div
        aria-disabled="true"
        className="flex flex-col rounded-xl border border-[var(--desk-border)] bg-[var(--desk-card)] p-5 text-[var(--desk-text-muted)]"
      >
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-xs">{simulation.subtitle}</span>
          <span className="font-mono text-xs">Wkrótce</span>
        </div>
        <h2 className="mt-3 text-base font-medium">{simulation.title}</h2>
        <p className="mt-2 text-sm leading-5">{simulation.description}</p>
        <p className="mt-auto pt-4 text-xs">
          {simulation.skills.join(' · ')} · ok. {minutesLabel(simulation.estimatedMinutes)}
        </p>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      className="group flex flex-col rounded-xl bg-[var(--paper)] p-5 text-left text-[var(--text)] shadow-[0_1px_2px_rgba(0,0,0,0.3),0_16px_40px_rgba(0,0,0,0.35)] transition-transform duration-150 ease-[var(--ease)] active:scale-[0.99]"
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-xs text-[var(--text-muted)]">{simulation.subtitle}</span>
        <span className="font-mono text-xs text-[var(--accent)]">
          {inProgress ? 'W toku' : 'Dostępna'}
        </span>
      </div>
      <h2 className="mt-3 font-[family-name:var(--font-display)] text-xl leading-tight font-medium">
        {simulation.title}
      </h2>
      <p className="mt-2 text-sm leading-5 text-[var(--text-secondary)]">
        {simulation.description}
      </p>
      <p className="mt-4 text-xs text-[var(--text-muted)]">
        {simulation.skills.join(' · ')} · ok. {minutesLabel(simulation.estimatedMinutes)}
      </p>
      <span className="mt-4 flex items-center gap-1 text-sm font-medium text-[var(--accent)]">
        {inProgress ? 'Wróć do pulpitu' : 'Rozpocznij'}
        <ArrowRight
          className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
          strokeWidth={1.5}
        />
      </span>
    </button>
  )
}

export function SimulationSelectApp() {
  const navigate = useNavigate()
  const { run } = useSession()
  const [selected, setSelected] = useState<SimulationDefinition | null>(null)

  useEffect(() => {
    document.title = 'AI Manager Challenge — Wybór symulacji'
  }, [])

  const handleSelect = (simulation: SimulationDefinition) => {
    if (run?.simulationId === simulation.id) {
      navigate('/pulpit')
      return
    }
    setSelected(simulation)
  }

  const handleStart = () => {
    if (!selected) return
    startSimulation(selected.id)
    navigate('/pulpit')
  }

  return (
    <FlowShell showLogout>
      <main className="animate-enter flex-1 px-6 py-10 md:px-8">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-2xl leading-tight font-medium">Wybierz symulację</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--desk-text-secondary)]">
            Każda symulacja sprawdza inne kompetencje menedżerskie. W wersji
            demonstracyjnej dostępna jest jedna, pozostałe pojawią się wkrótce.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {simulations.map((simulation) => (
              <SimulationCard
                key={simulation.id}
                simulation={simulation}
                inProgress={run?.simulationId === simulation.id}
                onSelect={() => handleSelect(simulation)}
              />
            ))}
          </div>
        </div>
      </main>

      <ConfirmDialog
        open={selected !== null}
        tone="primary"
        title={`Rozpocząć symulację ${selected?.title ?? ''}?`}
        message={
          <>
            <p>{selected?.description}</p>
            <p className="text-[var(--text)]">
              Uruchomienie środowiska rozpoczyna czas dostępu. Na pulpicie
              pojawi się zegar z pozostałym czasem
              {selected ? ` (${minutesLabel(selected.timeLimitMinutes)})` : ''}.
              Odświeżenie strony nie restartuje licznika.
            </p>
          </>
        }
        confirmLabel="Rozpocznij symulację"
        onCancel={() => setSelected(null)}
        onConfirm={handleStart}
      />
    </FlowShell>
  )
}
