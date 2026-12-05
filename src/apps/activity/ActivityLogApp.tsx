import { useEffect, useRef } from 'react'
import { History } from 'lucide-react'
import { useActivityLog } from '../../hooks/useDemoStore'
import { formatDateTime } from '../../lib/windows'
import { logActivity } from '../../services/documentService'

const TYPE_LABELS: Record<string, string> = {
  open_app: 'Open app',
  open_document: 'Open document',
  create_document: 'Create document',
  save_document: 'Save document',
  rename_document: 'Rename document',
  reset_demo: 'Reset demo',
}

export function ActivityLogApp() {
  const { events } = useActivityLog()

  const loggedOpenRef = useRef(false)
  useEffect(() => {
    document.title = 'Activity Log — AI Manager Challenge'
    if (loggedOpenRef.current) return
    loggedOpenRef.current = true
    logActivity('open_app', 'Opened Activity Log')
  }, [])

  return (
    <div className="min-h-screen bg-[var(--surface)] p-6 text-[var(--text)]">
      <div className="mx-auto max-w-3xl">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-white">
            <History className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold">Activity Log</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Basic demo events stored in localStorage
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">Time</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Details</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr
                  key={event.id}
                  className="border-t border-[var(--border)]"
                >
                  <td className="whitespace-nowrap px-4 py-3 text-[var(--text-muted)]">
                    {formatDateTime(event.at)}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {TYPE_LABELS[event.type] ?? event.type}
                  </td>
                  <td className="px-4 py-3">{event.label}</td>
                </tr>
              ))}
              {events.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="px-4 py-10 text-center text-[var(--text-muted)]"
                  >
                    No activity yet. Open apps and edit documents to see events
                    here.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
