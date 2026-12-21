import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FlowShell } from '../../components/FlowShell'
import { DEMO_ACCOUNT, login } from '../../services/sessionService'
import logoFull from '../../assets/logo-solution-full.png'

const inputClass =
  'mt-2 h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 text-sm text-[var(--text)] outline-none transition-colors duration-150 placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus-visible:outline-none'

export function LoginApp() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)

  useEffect(() => {
    document.title = 'AI Manager Challenge — Logowanie'
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!login(username, password)) {
      setError(true)
      return
    }
    navigate('/instrukcja', { replace: true })
  }

  const fillDemo = () => {
    setUsername(DEMO_ACCOUNT.username)
    setPassword(DEMO_ACCOUNT.password)
    setError(false)
  }

  return (
    <FlowShell>
      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="animate-enter w-full max-w-sm">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-xl bg-[var(--paper)] p-6 text-[var(--text)] shadow-[0_1px_2px_rgba(0,0,0,0.3),0_16px_40px_rgba(0,0,0,0.35)]"
          >
            <img
              src={logoFull}
              alt="Solution - Solutions of Human Resources"
              className="mb-5 h-12 w-auto"
            />
            <h1 className="font-[family-name:var(--font-display)] text-2xl leading-tight font-medium">
              Zaloguj się
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Wejdź do środowiska symulacji
            </p>

            <label className="mt-6 block text-sm font-medium" htmlFor="login-username">
              Login
            </label>
            <input
              id="login-username"
              name="username"
              autoComplete="username"
              autoFocus
              value={username}
              onChange={(e) => {
                setUsername(e.target.value)
                setError(false)
              }}
              className={inputClass}
            />

            <label className="mt-4 block text-sm font-medium" htmlFor="login-password">
              Hasło
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setError(false)
              }}
              className={inputClass}
            />

            <p
              aria-live="polite"
              className="mt-3 min-h-5 text-sm text-[var(--danger)]"
            >
              {error ? 'Nieprawidłowy login lub hasło' : null}
            </p>

            <button
              type="submit"
              className="mt-2 h-10 w-full rounded-lg bg-[var(--accent)] text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)] active:scale-[0.99]"
            >
              Zaloguj się
            </button>
          </form>

          <div className="mt-4 rounded-xl border border-[var(--desk-border)] bg-[var(--desk-card)] p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[13px] font-medium">Konto demonstracyjne</p>
                <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[13px]">
                  <dt className="text-[var(--desk-text-muted)]">Login</dt>
                  <dd className="font-mono">{DEMO_ACCOUNT.username}</dd>
                  <dt className="text-[var(--desk-text-muted)]">Hasło</dt>
                  <dd className="font-mono">{DEMO_ACCOUNT.password}</dd>
                </dl>
              </div>
              <button
                type="button"
                onClick={fillDemo}
                className="h-8 shrink-0 rounded-lg border border-[var(--desk-border)] px-3 text-[13px] text-[var(--desk-text-secondary)] transition-colors duration-150 hover:bg-[var(--desk-raised)] hover:text-[var(--desk-text)]"
              >
                Uzupełnij dane
              </button>
            </div>
          </div>
        </div>
      </main>
    </FlowShell>
  )
}
