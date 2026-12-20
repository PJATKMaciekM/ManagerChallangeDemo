import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  Bot,
  FileSpreadsheet,
  FolderOpen,
  FileText,
  History,
  LogOut,
  Mail,
  MessageSquare,
  RotateCcw,
} from 'lucide-react'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { NoticeDialog } from '../../components/NoticeDialog'
import { PopupBlockedBanner } from '../../components/PopupBlockedBanner'
import { SimulationTimer } from '../../components/SimulationTimer'
import { statusReportSummary } from '../../data/seed'
import { useNavigate } from 'react-router-dom'
import { useDemoStore } from '../../hooks/useDemoStore'
import { useRemainingTime } from '../../hooks/useRemainingTime'
import { useSession } from '../../hooks/useSession'
import { formatClock, formatDateTime, openAppWindow } from '../../lib/windows'
import { logActivity, resetDemo } from '../../services/documentService'
import { acknowledgeExpiryNotice, logout } from '../../services/sessionService'

interface DesktopIconProps {
  label: string
  disabled?: boolean
  onClick?: () => void
  children: React.ReactNode
}

function DesktopIcon({ label, disabled, onClick, children }: DesktopIconProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="group flex w-24 flex-col items-center gap-2 rounded-xl px-2 py-3 text-center transition-colors duration-150 ease-[var(--ease)] hover:bg-[var(--desk-card)] active:scale-[0.98] disabled:cursor-default disabled:hover:bg-transparent disabled:active:scale-100"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--desk-border)] bg-[var(--desk-raised)] text-[var(--desk-text)] transition-colors duration-150 group-hover:border-[rgba(237,237,237,0.14)] group-disabled:bg-[var(--desk-card)] group-disabled:text-[var(--desk-text-muted)]">
        {children}
      </div>
      <span className="text-[13px] leading-4 text-[var(--desk-text)] group-disabled:text-[var(--desk-text-muted)]">
        {label}
      </span>
    </button>
  )
}

function StatusReportCard({ onOpen }: { onOpen: () => void }) {
  const { store } = useDemoStore()
  const doc = store.documents.find(
    (d) => d.id === statusReportSummary.documentId,
  )
  if (!doc) return null

  const s = statusReportSummary

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group block w-full rounded-xl bg-[var(--paper)] p-6 text-left text-[var(--text)] shadow-[0_1px_2px_rgba(0,0,0,0.3),0_16px_40px_rgba(0,0,0,0.35)] transition-transform duration-150 ease-[var(--ease)] active:scale-[0.99]"
    >
      <div className="flex items-center justify-between font-mono text-xs text-[var(--text-muted)]">
        <span>Raporty</span>
        <span className="tabular-nums">{formatDateTime(doc.updatedAt)}</span>
      </div>

      <h2 className="mt-4 font-[family-name:var(--font-serif)] text-2xl leading-tight font-medium">
        {doc.title}
      </h2>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        {s.project} · {s.sprint}
      </p>

      <div className="mt-6 flex items-baseline gap-2">
        <span className="text-[32px] leading-none font-medium tabular-nums">
          {s.completion}%
        </span>
        <span className="text-sm text-[var(--text-secondary)]">ukończone</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--raised)]">
        <div
          className="h-full rounded-full bg-[var(--accent)]"
          style={{ width: `${s.completion}%` }}
        />
      </div>

      <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-[var(--border)] pt-4 text-sm">
        <div>
          <dt className="text-xs text-[var(--text-muted)]">Wydanie</dt>
          <dd className="mt-1 font-medium tabular-nums">{s.release}</dd>
        </div>
        <div>
          <dt className="text-xs text-[var(--text-muted)]">Widgety</dt>
          <dd className="mt-1 font-medium tabular-nums">{s.widgets}</dd>
        </div>
        <div>
          <dt className="text-xs text-[var(--text-muted)]">Otwarte ryzyka</dt>
          <dd className="mt-1 font-medium tabular-nums">{s.openRisks}</dd>
        </div>
      </dl>

      <div className="mt-6 flex items-center gap-1 text-sm font-medium text-[var(--accent)]">
        Otwórz raport
        <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.5} />
      </div>
    </button>
  )
}

const iconProps = { className: 'h-6 w-6', strokeWidth: 1.5 }

export function DesktopApp() {
  const [now, setNow] = useState(() => new Date())
  const [popupBlocked, setPopupBlocked] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const { session, run } = useSession()
  const remainingMs = useRemainingTime(run)
  const navigate = useNavigate()
  const [resetToast, setResetToast] = useState(false)

  useEffect(() => {
    document.title = 'AI Manager Challenge — Pulpit'
    const tick = () => setNow(new Date())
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
  }, [])

  const clock = formatClock(now)
  const showExpiryNotice =
    remainingMs === 0 && Boolean(run) && !run?.expiryNoticeShownAt

  const dismissExpiryNotice = () => {
    acknowledgeExpiryNotice()
  }

  const openWindow = (
    path: string,
    kind: 'files' | 'docs' | 'sheets' | 'activity',
    label: string,
  ) => {
    const win = openAppWindow(path, kind)
    if (!win) {
      setPopupBlocked(true)
      return
    }
    logActivity('open_app', `Otwarto: ${label}`)
  }

  const handleReset = () => {
    resetDemo()
    setConfirmReset(false)
    setResetToast(true)
    window.setTimeout(() => setResetToast(false), 2500)
  }

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="relative flex h-full min-h-screen flex-col bg-[var(--desk)] text-[var(--desk-text)]">
      <header className="flex items-start justify-between gap-4 px-6 pt-8 md:px-8">
        <div className="min-w-0">
          <p className="text-lg leading-none font-medium">AI Manager Challenge</p>
          <p className="mt-2 text-sm text-[var(--desk-text-secondary)]">
            Przestrzeń pracy managera · Solution
          </p>
        </div>
        <div className="flex shrink-0 items-start gap-4">
          {remainingMs !== null ? (
            <SimulationTimer remainingMs={remainingMs} />
          ) : null}
          <span className="pt-0.5 font-mono text-xs text-[var(--desk-text-muted)]">
            Demo
          </span>
        </div>
      </header>

      <main className="animate-enter grid flex-1 content-start gap-12 px-6 py-10 md:grid-cols-[1fr_minmax(320px,380px)] md:px-8 lg:gap-16">
        <div className="space-y-8">
          <section>
            <h2 className="mb-2 px-2 text-xs text-[var(--desk-text-muted)]">Aplikacje</h2>
            <div className="flex flex-wrap gap-2">
              <DesktopIcon
                label="Dokumenty"
                onClick={() => openWindow('/docs', 'docs', 'Dokumenty')}
              >
                <FileText {...iconProps} />
              </DesktopIcon>
              <DesktopIcon
                label="Pliki"
                onClick={() => openWindow('/files', 'files', 'Pliki')}
              >
                <FolderOpen {...iconProps} />
              </DesktopIcon>
              <DesktopIcon
                label="Arkusze"
                onClick={() => openWindow('/sheets', 'sheets', 'Arkusze')}
              >
                <FileSpreadsheet {...iconProps} />
              </DesktopIcon>
              <DesktopIcon
                label="Dziennik"
                onClick={() => openWindow('/activity', 'activity', 'Dziennik Aktywności')}
              >
                <History {...iconProps} />
              </DesktopIcon>
            </div>
          </section>

          <section>
            <h2 className="mb-2 px-2 text-xs text-[var(--desk-text-muted)]">Wkrótce</h2>
            <div className="flex flex-wrap gap-2">
              <DesktopIcon label="Poczta" disabled>
                <Mail {...iconProps} />
              </DesktopIcon>
              <DesktopIcon label="Czat" disabled>
                <MessageSquare {...iconProps} />
              </DesktopIcon>
              <DesktopIcon label="Asystent AI" disabled>
                <Bot {...iconProps} />
              </DesktopIcon>
            </div>
          </section>
        </div>

        <aside className="max-w-[420px]">
          <h2 className="mb-3 text-xs text-[var(--desk-text-muted)]">Ostatni raport</h2>
          <StatusReportCard
            onOpen={() =>
              openWindow(
                `/docs/${statusReportSummary.documentId}`,
                'docs',
                'Dokumenty',
              )
            }
          />
        </aside>
      </main>

      {resetToast ? (
        <div
          role="status"
          className="animate-enter absolute bottom-16 left-1/2 z-20 -translate-x-1/2 rounded-lg border border-[var(--desk-border)] bg-[var(--desk-raised)] px-4 py-2 text-sm text-[var(--desk-text)]"
        >
          Przywrócono demo do stanu początkowego
        </div>
      ) : null}

      <footer className="flex h-12 items-center justify-between gap-4 border-t border-[var(--desk-border)] bg-[var(--desk-deep)] px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--desk-raised)] text-xs font-medium text-[var(--desk-text-secondary)]">
            {session?.initials}
          </div>
          <div className="leading-4">
            <div className="text-[13px]">{session?.displayName}</div>
            <div className="text-xs text-[var(--desk-text-muted)]">
              {session?.role} · użytkownik demo
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex h-8 items-center gap-2 rounded-lg px-3 text-[13px] text-[var(--desk-text-secondary)] transition-colors duration-150 hover:bg-[var(--desk-raised)] hover:text-[var(--desk-text)]"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
            Resetuj demo
          </button>
          <button
            type="button"
            onClick={() => setConfirmLogout(true)}
            className="inline-flex h-8 items-center gap-2 rounded-lg px-3 text-[13px] text-[var(--desk-text-secondary)] transition-colors duration-150 hover:bg-[var(--desk-raised)] hover:text-[var(--desk-text)]"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.5} />
            Wyloguj
          </button>
          <div className="text-right font-mono leading-4 tabular-nums">
            <div className="text-[13px]">{clock.time}</div>
            <div className="text-xs text-[var(--desk-text-muted)]">{clock.date}</div>
          </div>
        </div>
      </footer>

      <PopupBlockedBanner
        open={popupBlocked}
        onClose={() => setPopupBlocked(false)}
      />
      <ConfirmDialog
        open={confirmReset}
        title="Zresetować dane demo?"
        message="Przywróci to oryginalne dokumenty i arkusze startowe oraz usunie wszystkie utworzone przez Ciebie. Tej operacji nie można cofnąć."
        confirmLabel="Resetuj demo"
        onCancel={() => setConfirmReset(false)}
        onConfirm={handleReset}
      />
      <ConfirmDialog
        open={confirmLogout}
        tone="primary"
        title="Wylogować się?"
        message="Symulacja zostanie zakończona, a otwarte okna aplikacji stracą dostęp. Dokumenty i arkusze pozostaną zapisane w tej przeglądarce."
        confirmLabel="Wyloguj"
        onCancel={() => setConfirmLogout(false)}
        onConfirm={handleLogout}
      />
      <NoticeDialog
        open={showExpiryNotice}
        title="Symulacja zakończona"
        message="Czas na tę symulację minął. Możesz zamknąć ten komunikat i dalej korzystać z pulpitu."
        actionLabel="Zamknij"
        onClose={dismissExpiryNotice}
      />
    </div>
  )
}
