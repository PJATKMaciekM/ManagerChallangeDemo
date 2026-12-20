import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ChevronLeft, Save } from 'lucide-react'
import { folders } from '../../data/seed'
import { withBase } from '../../lib/windows'
import {
  MAX_DOCUMENT_TITLE_LENGTH,
  createSpreadsheet,
  getSpreadsheet,
  logActivity,
  renameSpreadsheet,
  saveSpreadsheet,
  subscribeToStoreChanges,
} from '../../services/documentService'
import type { SaveStatus, SpreadsheetRecord } from '../../types'
import {
  SpreadsheetEditor,
  type SpreadsheetEditorHandle,
} from './SpreadsheetEditor'

export function SpreadsheetApp() {
  const { id } = useParams<{ id: string }>()
  const [sheet, setSheet] = useState<SpreadsheetRecord | null>(() =>
    id ? (getSpreadsheet(id) ?? null) : null,
  )
  const [title, setTitle] = useState(() => sheet?.title ?? '')
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [missing, setMissing] = useState(() => Boolean(id) && !sheet)
  const [reloadKey, setReloadKey] = useState(() =>
    sheet ? `${sheet.id}:${sheet.updatedAt}` : 'missing',
  )
  const editorRef = useRef<SpreadsheetEditorHandle | null>(null)
  const loggedOpenRef = useRef<string | null>(null)
  const saveStatusRef = useRef(saveStatus)
  useEffect(() => {
    saveStatusRef.current = saveStatus
  }, [saveStatus])

  useEffect(() => {
    if (!id) {
      setMissing(true)
      setSheet(null)
      return
    }
    const found = getSpreadsheet(id)
    if (!found) {
      setMissing(true)
      setSheet(null)
      return
    }
    setMissing(false)
    setSheet(found)
    setTitle(found.title)
    setReloadKey(`${found.id}:${found.updatedAt}`)
  }, [id])

  useEffect(() => {
    if (!sheet) return
    document.title = `${sheet.title} — Arkusze`
    if (loggedOpenRef.current === sheet.id) return
    loggedOpenRef.current = sheet.id
    logActivity('open_spreadsheet', `Otwarto arkusz „${sheet.title}”`)
  }, [sheet])

  useEffect(() => {
    return subscribeToStoreChanges(() => {
      if (!id) return
      const latest = getSpreadsheet(id)
      if (!latest) {
        setMissing(true)
        setSheet(null)
        return
      }
      setSheet((prev) => {
        if (
          prev &&
          prev.title === latest.title &&
          prev.updatedAt === latest.updatedAt
        ) {
          return prev
        }
        setTitle(latest.title)
        if (
          saveStatusRef.current !== 'unsaved' &&
          saveStatusRef.current !== 'saving'
        ) {
          setReloadKey(`${latest.id}:${latest.updatedAt}`)
        }
        return latest
      })
    })
  }, [id])

  const handleSave = useCallback(() => {
    if (!sheet) return
    const snapshot = editorRef.current?.save()
    if (!snapshot) {
      setSaveStatus('error')
      return
    }
    setSaveStatus('saving')
    try {
      const updated = saveSpreadsheet(sheet.id, {
        title: title.trim() || sheet.title,
        workbook: snapshot,
      })
      if (!updated) {
        setSaveStatus('error')
        return
      }
      setSheet(updated)
      setTitle(updated.title)
      document.title = `${updated.title} — Arkusze`
      setSaveStatus('saved')
      window.setTimeout(() => {
        setSaveStatus((s) => (s === 'saved' ? 'idle' : s))
      }, 2000)
    } catch {
      setSaveStatus('error')
    }
  }, [sheet, title])

  useEffect(() => {
    if (saveStatus !== 'unsaved' || !sheet) return
    const timer = window.setTimeout(() => {
      handleSave()
    }, 2000)
    return () => window.clearTimeout(timer)
  }, [saveStatus, sheet?.id, handleSave, title])

  const handleTitleBlur = () => {
    if (!sheet) return
    const next = title.trim()
    if (!next || next === sheet.title) {
      setTitle(sheet.title)
      return
    }
    const updated = renameSpreadsheet(sheet.id, next)
    if (updated) {
      setSheet(updated)
      setTitle(updated.title)
      document.title = `${updated.title} — Arkusze`
      setSaveStatus('saved')
    }
  }

  const handleNew = () => {
    const created = createSpreadsheet({
      folderId: sheet?.folderId ?? 'reports',
    })
    window.location.assign(withBase(`/sheets/${created.id}`))
  }

  const statusLabel = useMemo(() => {
    switch (saveStatus) {
      case 'saving':
        return 'Zapisywanie…'
      case 'saved':
        return 'Zapisano'
      case 'unsaved':
        return 'Niezapisane zmiany'
      case 'error':
        return 'Zapis nieudany'
      default:
        return 'Wszystkie zmiany zapisane'
    }
  }, [saveStatus])

  if (missing) {
    return (
      <div className="flex h-full min-h-screen items-center justify-center bg-[var(--bg)] p-6">
        <div className="animate-enter w-full max-w-sm rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 text-center">
          <h1 className="text-base font-medium">Nie znaleziono arkusza</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Mógł zostać usunięty przy resecie demo.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => window.location.assign(withBase('/sheets'))}
              className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 text-sm font-medium transition-colors duration-150 hover:bg-[var(--raised)]"
            >
              Wszystkie arkusze
            </button>
            <button
              type="button"
              onClick={handleNew}
              className="h-9 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)]"
            >
              Utwórz nowy
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!sheet) {
    return (
      <div className="flex h-full min-h-screen items-center justify-center bg-[var(--bg)] text-sm text-[var(--text-muted)]">
        Ładowanie arkusza…
      </div>
    )
  }

  const folderName = folders.find((f) => f.id === sheet.folderId)?.name

  return (
    <div className="flex h-full min-h-screen flex-col bg-[var(--bg)]">
      <header className="border-b border-[var(--border)] bg-[var(--surface-elevated)]">
        <div className="flex h-14 items-center gap-3 px-4">
          <button
            type="button"
            onClick={() => window.location.assign(withBase('/sheets'))}
            title="Wszystkie arkusze"
            aria-label="Wszystkie arkusze"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors duration-150 hover:bg-[var(--raised)] hover:text-[var(--text)]"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
          </button>
          {folderName ? (
            <span className="hidden shrink-0 text-sm text-[var(--text-muted)] sm:inline">
              {folderName} /
            </span>
          ) : null}
          <input
            value={title}
            maxLength={MAX_DOCUMENT_TITLE_LENGTH}
            onChange={(e) => {
              setTitle(e.target.value.slice(0, MAX_DOCUMENT_TITLE_LENGTH))
              setSaveStatus('unsaved')
            }}
            onBlur={handleTitleBlur}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.currentTarget.blur()
              }
            }}
            className="-mx-1 h-8 min-w-0 flex-1 rounded-md border-0 bg-transparent px-1 text-[15px] font-medium text-[var(--text)] outline-none transition-colors duration-150 hover:bg-[var(--raised)] focus:bg-[var(--raised)]"
            aria-label="Tytuł arkusza"
          />
          <span
            role="status"
            className={`shrink-0 text-xs ${
              saveStatus === 'unsaved'
                ? 'text-[var(--warning)]'
                : saveStatus === 'error'
                  ? 'text-[var(--danger)]'
                  : saveStatus === 'saved'
                    ? 'text-[var(--success)]'
                    : 'text-[var(--text-muted)]'
            }`}
          >
            {statusLabel}
          </span>
          <button
            type="button"
            onClick={handleNew}
            className="h-8 shrink-0 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 text-sm font-medium transition-colors duration-150 hover:bg-[var(--raised)]"
          >
            Nowy
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex h-8 shrink-0 items-center gap-2 rounded-lg bg-[var(--accent)] px-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)]"
          >
            <Save className="h-4 w-4" strokeWidth={1.5} />
            Zapisz
          </button>
        </div>
      </header>

      <main className="min-h-0 flex-1">
        <SpreadsheetEditor
          workbook={sheet.workbook}
          reloadKey={reloadKey}
          onReady={(handle) => {
            editorRef.current = handle
          }}
          onDirty={() => setSaveStatus('unsaved')}
        />
      </main>
    </div>
  )
}
