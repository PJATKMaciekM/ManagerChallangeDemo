import { useEffect, useState } from 'react'
import {
  Bot,
  FileSpreadsheet,
  FolderOpen,
  FileText,
  History,
  Mail,
  MessageSquare,
  RotateCcw,
} from 'lucide-react'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { PopupBlockedBanner } from '../../components/PopupBlockedBanner'
import { formatClock, openAppWindow } from '../../lib/windows'
import { logActivity, resetDemo } from '../../services/documentService'

interface DesktopIconProps {
  label: string
  subtitle?: string
  disabled?: boolean
  onClick?: () => void
  children: React.ReactNode
}

function DesktopIcon({
  label,
  subtitle,
  disabled,
  onClick,
  children,
}: DesktopIconProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="group flex w-[96px] flex-col items-center gap-2 rounded-xl p-2 text-center text-white transition hover:bg-white/10 disabled:cursor-default disabled:opacity-80"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 shadow-sm ring-1 ring-white/20 backdrop-blur-sm group-hover:bg-white/25">
        {children}
      </div>
      <span className="text-[13px] font-medium leading-tight drop-shadow-sm">
        {label}
      </span>
      {subtitle ? (
        <span className="-mt-1 text-[10px] uppercase tracking-wide text-white/70">
          {subtitle}
        </span>
      ) : null}
    </button>
  )
}

export function DesktopApp() {
  const [now, setNow] = useState(() => new Date())
  const [popupBlocked, setPopupBlocked] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetToast, setResetToast] = useState(false)

  useEffect(() => {
    document.title = 'AI Manager Challenge — Desktop'
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const clock = formatClock(now)

  const openWindow = (path: string, kind: 'files' | 'docs' | 'activity', label: string) => {
    const win = openAppWindow(path, kind)
    if (!win) {
      setPopupBlocked(true)
      return
    }
    logActivity('open_app', `Opened ${label}`)
  }

  const handleReset = () => {
    resetDemo()
    setConfirmReset(false)
    setResetToast(true)
    window.setTimeout(() => setResetToast(false), 2500)
  }

  return (
    <div className="relative flex h-full min-h-screen flex-col overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(1200px 600px at 10% 0%, rgba(120, 180, 220, 0.35), transparent 55%),
            radial-gradient(900px 500px at 90% 20%, rgba(60, 110, 160, 0.4), transparent 50%),
            linear-gradient(160deg, var(--desktop-bg-1), var(--desktop-bg-2) 45%, var(--desktop-bg-3))
          `,
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <header className="relative z-10 flex items-start justify-between px-8 pt-8">
        <div>
          <p className="font-[family-name:var(--font-serif)] text-3xl font-semibold tracking-tight text-white drop-shadow-sm md:text-4xl">
            AI Manager Challenge
          </p>
          <p className="mt-1 max-w-md text-sm text-white/80">
            Virtual workspace demo for a project manager
          </p>
        </div>
        <div className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium uppercase tracking-wider text-white ring-1 ring-white/25 backdrop-blur">
          Demo
        </div>
      </header>

      <main className="relative z-10 flex flex-1 px-6 py-8 md:px-10">
        <div className="grid grid-cols-2 content-start gap-4 sm:grid-cols-3 md:grid-cols-4 lg:gap-6">
          <DesktopIcon
            label="Documents"
            onClick={() =>
              openWindow('/docs/doc-project-status', 'docs', 'Documents')
            }
          >
            <FileText className="h-7 w-7 text-white" strokeWidth={1.75} />
          </DesktopIcon>

          <DesktopIcon
            label="File Manager"
            onClick={() => openWindow('/files', 'files', 'File Manager')}
          >
            <FolderOpen className="h-7 w-7 text-white" strokeWidth={1.75} />
          </DesktopIcon>

          <DesktopIcon
            label="Activity Log"
            onClick={() => openWindow('/activity', 'activity', 'Activity Log')}
          >
            <History className="h-7 w-7 text-white" strokeWidth={1.75} />
          </DesktopIcon>

          <DesktopIcon label="Mail" subtitle="Coming soon" disabled>
            <Mail className="h-7 w-7 text-white/90" strokeWidth={1.75} />
          </DesktopIcon>

          <DesktopIcon label="Chat" subtitle="Coming soon" disabled>
            <MessageSquare className="h-7 w-7 text-white/90" strokeWidth={1.75} />
          </DesktopIcon>

          <DesktopIcon label="Spreadsheet" subtitle="Coming soon" disabled>
            <FileSpreadsheet className="h-7 w-7 text-white/90" strokeWidth={1.75} />
          </DesktopIcon>

          <DesktopIcon label="AI Assistant" subtitle="Coming soon" disabled>
            <Bot className="h-7 w-7 text-white/90" strokeWidth={1.75} />
          </DesktopIcon>
        </div>
      </main>

      {resetToast ? (
        <div className="absolute bottom-20 left-1/2 z-20 -translate-x-1/2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-[var(--text)] shadow-lg">
          Demo data restored
        </div>
      ) : null}

      <footer className="relative z-10 mx-3 mb-3 flex h-12 items-center justify-between rounded-xl bg-[var(--taskbar)] px-4 text-white shadow-lg ring-1 ring-white/10 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-xs font-bold">
            AM
          </div>
          <div className="leading-tight">
            <div className="text-sm font-medium">Project Manager</div>
            <div className="text-[11px] text-white/65">Alex Rivera · Demo user</div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-white/90 hover:bg-white/10"
        >
          <RotateCcw className="h-4 w-4" />
          Reset Demo
        </button>

        <div className="min-w-[110px] text-right leading-tight">
          <div className="text-sm font-semibold tabular-nums">{clock.time}</div>
          <div className="text-[11px] text-white/70">{clock.date}</div>
        </div>
      </footer>

      <PopupBlockedBanner
        open={popupBlocked}
        onClose={() => setPopupBlocked(false)}
      />
      <ConfirmDialog
        open={confirmReset}
        title="Reset demo data?"
        message="This restores the original seed documents and removes any documents you created. This cannot be undone."
        confirmLabel="Reset Demo"
        onCancel={() => setConfirmReset(false)}
        onConfirm={handleReset}
      />
    </div>
  )
}
