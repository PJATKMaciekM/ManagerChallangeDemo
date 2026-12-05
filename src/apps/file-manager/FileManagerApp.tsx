import { useEffect, useMemo, useRef, useState } from 'react'
import {
  FilePlus2,
  FileText,
  Folder,
  FolderOpen,
  Pencil,
} from 'lucide-react'
import { PopupBlockedBanner } from '../../components/PopupBlockedBanner'
import { useDemoStore } from '../../hooks/useDemoStore'
import { formatDateTime, openAppWindow } from '../../lib/windows'
import {
  createDocument,
  logActivity,
  renameDocument,
} from '../../services/documentService'
import type { FolderId } from '../../types'

export function FileManagerApp() {
  const { store, refresh } = useDemoStore()
  const [selectedFolder, setSelectedFolder] = useState<FolderId | 'all'>('all')
  const [popupBlocked, setPopupBlocked] = useState(false)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')

  const loggedOpenRef = useRef(false)
  useEffect(() => {
    document.title = 'File Manager — AI Manager Challenge'
    if (loggedOpenRef.current) return
    loggedOpenRef.current = true
    logActivity('open_app', 'Opened File Manager')
  }, [])

  const documents = useMemo(() => {
    const list =
      selectedFolder === 'all'
        ? store.documents
        : store.documents.filter((d) => d.folderId === selectedFolder)
    return [...list].sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )
  }, [store.documents, selectedFolder])

  const folderName = (id: FolderId) =>
    store.folders.find((f) => f.id === id)?.name ?? id

  const openDoc = (id: string, title: string) => {
    const win = openAppWindow(`/docs/${id}`, 'docs')
    if (!win) {
      setPopupBlocked(true)
      return
    }
    logActivity('open_document', `Opened “${title}”`)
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
      renameDocument(renamingId, next)
      refresh()
    }
    setRenamingId(null)
  }

  return (
    <div className="flex h-full min-h-screen bg-[var(--surface)] text-[var(--text)]">
      <aside className="flex w-60 shrink-0 flex-col border-r border-[var(--border)] bg-white">
        <div className="border-b border-[var(--border)] px-4 py-4">
          <div className="flex items-center gap-2">
            <FolderOpen className="h-5 w-5 text-[var(--accent)]" />
            <h1 className="text-base font-semibold">File Manager</h1>
          </div>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Demo workspace files
          </p>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3">
          <button
            type="button"
            onClick={() => setSelectedFolder('all')}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm ${
              selectedFolder === 'all'
                ? 'bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                : 'hover:bg-slate-50'
            }`}
          >
            <Folder className="h-4 w-4" />
            All documents
          </button>
          {store.folders.map((folder) => (
            <button
              key={folder.id}
              type="button"
              onClick={() => setSelectedFolder(folder.id)}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm ${
                selectedFolder === folder.id
                  ? 'bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                  : 'hover:bg-slate-50'
              }`}
            >
              <Folder className="h-4 w-4" />
              {folder.name}
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] bg-white px-5 py-3">
          <div>
            <h2 className="text-sm font-semibold">
              {selectedFolder === 'all'
                ? 'All documents'
                : folderName(selectedFolder)}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {documents.length} item{documents.length === 1 ? '' : 's'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-medium text-white hover:brightness-110"
          >
            <FilePlus2 className="h-4 w-4" />
            New document
          </button>
        </div>

        <div className="flex-1 overflow-auto p-4">
          <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="hidden px-4 py-3 font-medium sm:table-cell">
                    Folder
                  </th>
                  <th className="px-4 py-3 font-medium">Modified</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => (
                  <tr
                    key={doc.id}
                    className="border-t border-[var(--border)] hover:bg-slate-50/80"
                    onDoubleClick={() => openDoc(doc.id, doc.title)}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                        {renamingId === doc.id ? (
                          <input
                            autoFocus
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            onBlur={commitRename}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitRename()
                              if (e.key === 'Escape') setRenamingId(null)
                            }}
                            className="w-full rounded border border-[var(--border)] px-2 py-1 text-sm"
                          />
                        ) : (
                          <button
                            type="button"
                            className="text-left font-medium hover:text-[var(--accent)]"
                            onClick={() => openDoc(doc.id, doc.title)}
                          >
                            {doc.title}
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 text-[var(--text-muted)] sm:table-cell">
                      {folderName(doc.folderId)}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">
                      {formatDateTime(doc.updatedAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openDoc(doc.id, doc.title)}
                          className="rounded-md border border-[var(--border)] px-2 py-1 text-xs font-medium hover:bg-white"
                        >
                          Open
                        </button>
                        <button
                          type="button"
                          title="Rename"
                          onClick={() => startRename(doc.id, doc.title)}
                          className="inline-flex items-center rounded-md border border-[var(--border)] px-2 py-1 text-xs hover:bg-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {documents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-10 text-center text-sm text-[var(--text-muted)]"
                    >
                      No documents in this folder.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-[var(--text-muted)]">
            Tip: double-click a document to open it in a new window.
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
