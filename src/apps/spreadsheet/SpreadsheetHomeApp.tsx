import { useEffect, useMemo, useRef } from 'react'
import { FilePlus2, FileSpreadsheet } from 'lucide-react'
import { useDemoStore } from '../../hooks/useDemoStore'
import { formatDateTime, withBase } from '../../lib/windows'
import { createSpreadsheet, logActivity } from '../../services/documentService'
import type { FolderId } from '../../types'

export function SpreadsheetHomeApp() {
  const { store } = useDemoStore()

  const loggedOpenRef = useRef(false)
  useEffect(() => {
    document.title = 'Arkusze — AI Manager Challenge'
    if (loggedOpenRef.current) return
    loggedOpenRef.current = true
    logActivity('open_app', 'Otwarto: Arkusze')
  }, [])

  const spreadsheets = useMemo(
    () =>
      [...store.spreadsheets].sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      ),
    [store.spreadsheets],
  )

  const folderName = (id: FolderId) =>
    store.folders.find((f) => f.id === id)?.name ?? id

  const openSheet = (id: string) => {
    window.location.assign(withBase(`/sheets/${id}`))
  }

  const handleNew = () => {
    const sheet = createSpreadsheet({ folderId: 'reports' })
    openSheet(sheet.id)
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="border-b border-[var(--border)] bg-[var(--surface-elevated)]">
        <div className="mx-auto flex h-14 max-w-3xl items-center px-6">
          <h1 className="text-[15px] font-medium">Arkusze</h1>
        </div>
      </header>

      <main className="animate-enter mx-auto max-w-3xl px-6 py-10">
        <section className="mb-10">
          <h2 className="mb-3 text-xs text-[var(--text-muted)]">Nowy</h2>
          <button
            type="button"
            onClick={handleNew}
            className="inline-flex h-24 w-40 flex-col items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--paper)] text-sm font-medium transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)]"
          >
            <FilePlus2
              className="h-6 w-6 text-[var(--accent)]"
              strokeWidth={1.5}
            />
            Pusty arkusz
          </button>
        </section>

        <section>
          <h2 className="mb-3 text-xs text-[var(--text-muted)]">Ostatnie</h2>
          <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)]">
            {spreadsheets.length === 0 ? (
              <p className="px-4 py-12 text-center text-sm text-[var(--text-muted)]">
                Brak arkuszy. Utwórz pusty arkusz, żeby zacząć.
              </p>
            ) : (
              <ul>
                {spreadsheets.map((sheet) => (
                  <li
                    key={sheet.id}
                    className="border-t border-[var(--border)] first:border-t-0"
                  >
                    <button
                      type="button"
                      onClick={() => openSheet(sheet.id)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-[var(--surface)]"
                    >
                      <FileSpreadsheet
                        className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                        strokeWidth={1.5}
                      />
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {sheet.title}
                      </span>
                      <span className="hidden shrink-0 text-sm text-[var(--text-secondary)] sm:inline">
                        {folderName(sheet.folderId)}
                      </span>
                      <span className="shrink-0 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                        {formatDateTime(sheet.updatedAt)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
