import { useEffect, useRef } from 'react'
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
    <div className="min-h-screen bg-[var(--surface)] px-6 py-8 text-[var(--text)]">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <div>
            <h1 className="text-xl font-medium">Activity Log</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Apps opened and documents created, renamed or saved, across every window
            </p>
          </div>
          <span className="shrink-0 font-mono text-xs text-[var(--text-muted)] tabular-nums">
            {events.length} {events.length === 1 ? 'event' : 'events'}
          </span>
        </div>

        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)]">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-[var(--text-muted)]">
              <tr className="h-10">
                <th className="w-44 px-4 font-normal">Time</th>
                <th className="w-40 px-4 font-normal">Type</th>
                <th className="px-4 font-normal">Details</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id} className="h-11 border-t border-[var(--border)]">
                  <td className="px-4 font-mono text-xs whitespace-nowrap text-[var(--text-muted)] tabular-nums">
                    {formatDateTime(event.at)}
                  </td>
                  <td className="px-4 text-[var(--text-secondary)]">
                    {TYPE_LABELS[event.type] ?? event.type}
                  </td>
                  <td className="px-4">{event.label}</td>
                </tr>
              ))}
              {events.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="px-4 py-12 text-center text-[var(--text-muted)]"
                  >
                    No activity yet. Open an app or edit a document and it shows up here.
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
