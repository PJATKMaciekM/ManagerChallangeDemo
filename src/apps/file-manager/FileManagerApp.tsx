import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ExternalLink,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  Folder,
  Layers,
  Pencil,
} from 'lucide-react'
import { PopupBlockedBanner } from '../../components/PopupBlockedBanner'
import { useDemoStore } from '../../hooks/useDemoStore'
import { formatDateTime, openAppWindow, pluralPl } from '../../lib/windows'
import {
  MAX_DOCUMENT_TITLE_LENGTH,
  createDocument,
  logActivity,
  renameDocument,
  renameSpreadsheet,
} from '../../services/documentService'
import type { FolderId } from '../../types'

type FileItem =
  | {
      kind: 'document'
      id: string
      title: string
      folderId: FolderId
      updatedAt: string
    }
  | {
      kind: 'spreadsheet'
      id: string
      title: string
      folderId: FolderId
      updatedAt: string
    }

function FolderButton({
  active,
  label,
  count,
  icon: Icon,
  onClick,
}: {
  active: boolean
  label: string
  count: number
  icon: typeof Folder
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'true' : undefined}
      className={`flex h-9 items-center gap-2.5 rounded-lg px-3 text-left text-sm transition-colors duration-150 ${
        active
          ? 'bg-[var(--raised)] font-medium text-[var(--text)] shadow-[inset_0_0_0_1px_var(--border)]'
          : 'text-[var(--text-secondary)] hover:bg-[var(--raised)] hover:text-[var(--text)]'
      }`}
    >
      <Icon
        className={`h-4 w-4 shrink-0 ${active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`}
        strokeWidth={1.5}
      />
      <span className="flex-1 truncate">{label}</span>
      <span className="font-mono text-xs font-normal text-[var(--text-muted)] tabular-nums">
        {count}
      </span>
    </button>
  )
}

export function FileManagerApp() {
  const { store, refresh } = useDemoStore()
  const [selectedFolder, setSelectedFolder] = useState<FolderId | 'all'>('all')
  const [popupBlocked, setPopupBlocked] = useState(false)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')

  const loggedOpenRef = useRef(false)
  useEffect(() => {
    document.title = 'Pliki — AI Manager Challenge'
    if (loggedOpenRef.current) return
    loggedOpenRef.current = true
    logActivity('open_app', 'Otwarto: Pliki')
  }, [])

  const files = useMemo(() => {
    const documents: FileItem[] = store.documents.map((doc) => ({
      kind: 'document',
      id: doc.id,
      title: doc.title,
      folderId: doc.folderId,
      updatedAt: doc.updatedAt,
    }))
    const spreadsheets: FileItem[] = store.spreadsheets.map((sheet) => ({
      kind: 'spreadsheet',
      id: sheet.id,
      title: sheet.title,
      folderId: sheet.folderId,
      updatedAt: sheet.updatedAt,
    }))
    const list = [...documents, ...spreadsheets].filter(
      (item) => selectedFolder === 'all' || item.folderId === selectedFolder,
    )
    return list.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )
  }, [store.documents, store.spreadsheets, selectedFolder])

  const folderName = (id: FolderId) =>
    store.folders.find((f) => f.id === id)?.name ?? id

  const folderCount = (id: FolderId) =>
    store.documents.filter((d) => d.folderId === id).length +
    store.spreadsheets.filter((s) => s.folderId === id).length

  const openDoc = (id: string, title: string) => {
    const win = openAppWindow(`/docs/${id}`, 'docs')
    if (!win) {
      setPopupBlocked(true)
      return
    }
    logActivity('open_document', `Otwarto „${title}”`)
  }

  const openSheet = (id: string, title: string) => {
    const win = openAppWindow(`/sheets/${id}`, 'sheets')
    if (!win) {
      setPopupBlocked(true)
      return
    }
    logActivity('open_spreadsheet', `Otwarto arkusz „${title}”`)
  }

  const openItem = (item: FileItem) => {
    if (item.kind === 'spreadsheet') {
      openSheet(item.id, item.title)
      return
    }
    openDoc(item.id, item.title)
  }

  const handleCreate = () => {
    const folderId =
      selectedFolder === 'all' ? 'project-management' : selectedFolder
    const doc = createDocument({ folderId })
    refresh()
    openDoc(doc.id, doc.title)
  }

  const startRename = (id: string, title: string) => {
    setRenamingId(id)
    setRenameValue(title)
  }

  const commitRename = () => {
    if (!renamingId) return
    const next = renameValue.trim()
    if (next) {
      const item = files.find((file) => file.id === renamingId)
      if (item?.kind === 'spreadsheet') {
        renameSpreadsheet(renamingId, next)
      } else {
        renameDocument(renamingId, next)
      }
      refresh()
    }
    setRenamingId(null)
  }

  const iconButton =
    'inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors duration-150 hover:bg-[var(--raised)] hover:text-[var(--text)]'

  return (
    <div className="flex h-full min-h-screen bg-[var(--surface)] text-[var(--text)]">
      <aside className="flex w-60 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface-elevated)]">
        <div className="flex h-14 items-center border-b border-[var(--border)] px-4">
          <h1 className="text-[15px] font-medium">Pliki</h1>
        </div>
        <nav className="flex flex-1 flex-col gap-0.5 p-2" aria-label="Foldery">
          <FolderButton
            active={selectedFolder === 'all'}
            label="Wszystkie pliki"
            count={store.documents.length + store.spreadsheets.length}
            icon={Layers}
            onClick={() => setSelectedFolder('all')}
          />
          <h2 className="mt-4 mb-1 px-3 text-xs text-[var(--text-muted)]">Foldery</h2>
          {store.folders.map((folder) => (
            <FolderButton
              key={folder.id}
              active={selectedFolder === folder.id}
              label={folder.name}
              count={folderCount(folder.id)}
              icon={Folder}
              onClick={() => setSelectedFolder(folder.id)}
            />
          ))}
        </nav>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface-elevated)] px-6">
          <div className="flex items-baseline gap-3">
            <h2 className="text-[15px] font-medium">
              {selectedFolder === 'all'
                ? 'Wszystkie pliki'
                : folderName(selectedFolder)}
            </h2>
            <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
              {files.length}{' '}
              {pluralPl(files.length, 'plik', 'pliki', 'plików')}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCreate}
            className="inline-flex h-8 items-center gap-2 rounded-lg bg-[var(--accent)] px-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)]"
          >
            <FilePlus2 className="h-4 w-4" strokeWidth={1.5} />
            Nowy dokument
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6">
          <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)]">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-[var(--text-muted)]">
                <tr className="h-10">
                  <th className="px-4 font-normal">Nazwa</th>
                  <th className="hidden px-4 font-normal sm:table-cell">Folder</th>
                  <th className="px-4 font-normal">Zmodyfikowano</th>
                  <th className="w-24 px-4 font-normal">
                    <span className="sr-only">Akcje</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {files.map((item) => (
                  <tr
                    key={`${item.kind}-${item.id}`}
                    className="group h-12 border-t border-[var(--border)] transition-colors duration-150 hover:bg-[var(--surface)]"
                    onDoubleClick={() => openItem(item)}
                  >
                    <td className="px-4">
                      <div className="flex min-w-0 items-center gap-2.5">
                        {item.kind === 'spreadsheet' ? (
                          <FileSpreadsheet
                            className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                            strokeWidth={1.5}
                          />
                        ) : (
                          <FileText
                            className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                            strokeWidth={1.5}
                          />
                        )}
                        {renamingId === item.id ? (
                          <input
                            autoFocus
                            value={renameValue}
                            maxLength={MAX_DOCUMENT_TITLE_LENGTH}
                            onChange={(e) =>
                              setRenameValue(
                                e.target.value.slice(0, MAX_DOCUMENT_TITLE_LENGTH),
                              )
                            }
                            onBlur={commitRename}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitRename()
                              if (e.key === 'Escape') setRenamingId(null)
                            }}
                            aria-label={
                              item.kind === 'spreadsheet'
                                ? 'Nazwa arkusza'
                                : 'Nazwa dokumentu'
                            }
                            className="h-8 w-full rounded-md border border-[var(--border-strong)] px-2 text-sm outline-none focus:border-[var(--accent)]"
                          />
                        ) : (
                          <button
                            type="button"
                            className="min-w-0 truncate text-left font-medium transition-colors duration-150 hover:text-[var(--accent)]"
                            title={item.title}
                            onClick={() => openItem(item)}
                          >
                            {item.title}
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="hidden px-4 text-[var(--text-secondary)] sm:table-cell">
                      {folderName(item.folderId)}
                    </td>
                    <td className="px-4 font-mono text-xs whitespace-nowrap text-[var(--text-secondary)] tabular-nums">
                      {formatDateTime(item.updatedAt)}
                    </td>
                    <td className="px-4">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          title="Otwórz w nowym oknie"
                          aria-label={`Otwórz ${item.title}`}
                          onClick={() => openItem(item)}
                          className={iconButton}
                        >
                          <ExternalLink className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          title="Zmień nazwę"
                          aria-label={`Zmień nazwę ${item.title}`}
                          onClick={() => startRename(item.id, item.title)}
                          className={iconButton}
                        >
                          <Pencil className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {files.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-12 text-center text-sm text-[var(--text-muted)]"
                    >
                      Brak plików w tym folderze
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-[var(--text-muted)]">
            Podwójne kliknięcie wiersza otwiera plik w nowym oknie
          </p>
        </div>
      </main>

      <PopupBlockedBanner
        open={popupBlocked}
        onClose={() => setPopupBlocked(false)}
      />
    </div>
  )
}
