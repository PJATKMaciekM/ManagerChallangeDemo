import { useEffect, useRef } from 'react'
import { useActivityLog } from '../../hooks/useDemoStore'
import { formatDateTime, pluralPl } from '../../lib/windows'
import { logActivity } from '../../services/documentService'

const TYPE_LABELS: Record<string, string> = {
  open_app: 'Otwarcie aplikacji',
  open_document: 'Otwarcie dokumentu',
  create_document: 'Utworzenie dokumentu',
  save_document: 'Zapis dokumentu',
  rename_document: 'Zmiana nazwy',
  open_spreadsheet: 'Otwarcie arkusza',
  create_spreadsheet: 'Utworzenie arkusza',
  save_spreadsheet: 'Zapis arkusza',
  rename_spreadsheet: 'Zmiana nazwy arkusza',
  reset_demo: 'Resetowanie demo',
}

export function ActivityLogApp() {
  const { events } = useActivityLog()

  const loggedOpenRef = useRef(false)
  useEffect(() => {
    document.title = 'Dziennik aktywności — AI Manager Challenge'
    if (loggedOpenRef.current) return
    loggedOpenRef.current = true
    logActivity('open_app', 'Otwarto: Dziennik')
  }, [])

  return (
    <div className="min-h-screen bg-[var(--surface)] px-6 py-8 text-[var(--text)]">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <div>
            <h1 className="text-xl font-medium">Dziennik aktywności</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Otwarte aplikacje oraz utworzone, przemianowane lub zapisane dokumenty
              i arkusze we wszystkich oknach
            </p>
          </div>
          <span className="shrink-0 font-mono text-xs text-[var(--text-muted)] tabular-nums">
            {events.length}{' '}
            {pluralPl(events.length, 'zdarzenie', 'zdarzenia', 'zdarzeń')}
          </span>
        </div>

        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)]">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-[var(--text-muted)]">
              <tr className="h-10">
                <th className="w-44 px-4 font-normal">Czas</th>
                <th className="w-40 px-4 font-normal">Typ</th>
                <th className="px-4 font-normal">Szczegóły</th>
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
                    Brak aktywności. Otwórz aplikację lub edytuj dokument, a
                    zdarzenie pojawi się tutaj.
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
