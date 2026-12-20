import { Navigate } from 'react-router-dom'
import { nextStep, useSession } from '../hooks/useSession'

type Requirement = 'session' | 'instructions' | 'run'

const order: Requirement[] = ['session', 'instructions', 'run']

function missingRequirement(
  state: ReturnType<typeof useSession>,
  requires: Requirement,
): boolean {
  const step = nextStep(state)
  const reached: Record<typeof step, number> = {
    '/login': 0,
    '/instrukcja': 1,
    '/symulacje': 2,
    '/pulpit': 3,
  }
  return reached[step] <= order.indexOf(requires)
}

/** Redirects to the first unfinished step of the flow. */
export function FlowIndex() {
  return <Navigate to={nextStep(useSession())} replace />
}

export function GuestOnly({ children }: { children: React.ReactNode }) {
  const state = useSession()
  if (state.session) return <Navigate to={nextStep(state)} replace />
  return children
}

export function RequireFlow({
  requires,
  children,
}: {
  requires: Requirement
  children: React.ReactNode
}) {
  const state = useSession()
  if (missingRequirement(state, requires)) {
    return <Navigate to={nextStep(state)} replace />
  }
  return children
}

/**
 * App windows opened via `window.open` share localStorage with the desktop,
 * so they never ask for a login; without an active run they show a notice.
 */
export function AppWindowGuard({ children }: { children: React.ReactNode }) {
  const state = useSession()
  if (!missingRequirement(state, 'run')) return children

  const loggedOut = !state.session
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] p-6 text-[var(--text)]">
      <div className="animate-enter w-full max-w-sm rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6">
        <h1 className="text-base font-medium">
          {loggedOut ? 'Sesja zakończona' : 'Symulacja nie jest uruchomiona'}
        </h1>
        <p className="mt-2 text-sm leading-5 text-[var(--text-secondary)]">
          {loggedOut
            ? 'Zaloguj się ponownie w oknie głównym, a potem otwórz aplikację z pulpitu.'
            : 'Rozpocznij symulację w oknie głównym, a potem otwórz aplikację z pulpitu.'}
        </p>
        <button
          type="button"
          onClick={() => window.close()}
          className="mt-5 h-9 rounded-lg border border-[var(--border-strong)] px-4 text-sm font-medium transition-colors duration-150 hover:bg-[var(--raised)]"
        >
          Zamknij okno
        </button>
      </div>
    </div>
  )
}
