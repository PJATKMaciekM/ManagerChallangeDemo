import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { logout } from '../services/sessionService'

interface FlowShellProps {
  children: React.ReactNode
  showLogout?: boolean
}

/** Dark desktop frame shared by the login, instructions and simulation screens. */
export function FlowShell({ children, showLogout }: FlowShellProps) {
  const navigate = useNavigate()

  return (
    <div className="flex min-h-screen flex-col bg-[var(--desk)] text-[var(--desk-text)]">
      <header className="flex items-baseline justify-between gap-4 px-8 pt-8">
        <div>
          <p className="text-lg leading-none font-medium">AI Manager Challenge</p>
          <p className="mt-2 text-sm text-[var(--desk-text-secondary)]">
            Przestrzeń pracy managera · Solution
          </p>
        </div>
        <div className="flex items-center gap-4">
          {showLogout ? (
            <button
              type="button"
              onClick={() => {
                logout()
                navigate('/login', { replace: true })
              }}
              className="inline-flex h-8 items-center gap-2 rounded-lg px-3 text-[13px] text-[var(--desk-text-secondary)] transition-colors duration-150 hover:bg-[var(--desk-raised)] hover:text-[var(--desk-text)]"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.5} />
              Wyloguj
            </button>
          ) : null}
          <span className="font-mono text-xs text-[var(--desk-text-muted)]">Demo</span>
        </div>
      </header>
      {children}
    </div>
  )
}
