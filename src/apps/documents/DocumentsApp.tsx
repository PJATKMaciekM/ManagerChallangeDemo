import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Extension } from '@tiptap/core'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import {
  Bold,
  ChevronLeft,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Redo2,
  Save,
  Strikethrough,
  Undo2,
} from 'lucide-react'
import { folders } from '../../data/seed'
import { countWordsFromText, pluralPl, withBase } from '../../lib/windows'
import {
  MAX_DOCUMENT_TITLE_LENGTH,
  createDocument,
  getDocument,
  logActivity,
  renameDocument,
  saveDocument,
  subscribeToStoreChanges,
} from '../../services/documentService'
import type { DocumentRecord, SaveStatus } from '../../types'

/** Keep Tab inside the editor; still indent/outdent when in a list. */
const KeepFocusOnTab = Extension.create({
  name: 'keepFocusOnTab',
  addKeyboardShortcuts() {
    return {
      Tab: () => {
        this.editor.commands.sinkListItem('listItem')
        return true
      },
      'Shift-Tab': () => {
        this.editor.commands.liftListItem('listItem')
        return true
      },
    }
  },
})

function ToolbarButton({
  active,
  title,
  onClick,
  children,
}: {
  active?: boolean
  title: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      aria-label={title}
      aria-pressed={active}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors duration-150 ${
        active
          ? 'bg-[var(--raised)] text-[var(--text)] shadow-[inset_0_0_0_1px_var(--border)]'
          : 'text-[var(--text-muted)] hover:bg-[var(--raised)] hover:text-[var(--text)]'
      }`}
    >
      {children}
    </button>
  )
}

function safeEditorText(editor: {
  isDestroyed: boolean
  getText: () => string
} | null): string {
  if (!editor || editor.isDestroyed) return ''
  try {
    return editor.getText()
  } catch {
    return ''
  }
}

export function DocumentsApp() {
  const { id } = useParams<{ id: string }>()
  const [doc, setDoc] = useState<DocumentRecord | null>(() =>
    id ? (getDocument(id) ?? null) : null,
  )
  const [title, setTitle] = useState(() => doc?.title ?? '')
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [missing, setMissing] = useState(() => Boolean(id) && !doc)
  const [wordCount, setWordCount] = useState(0)
  const loggedOpenRef = useRef<string | null>(null)

  useEffect(() => {
    if (!id) {
      setMissing(true)
      setDoc(null)
      return
    }
    const found = getDocument(id)
    if (!found) {
      setMissing(true)
      setDoc(null)
      return
    }
    setMissing(false)
    setDoc(found)
    setTitle(found.title)
  }, [id])

  useEffect(() => {
    if (!doc) return
    document.title = `${doc.title} — Dokumenty`
    if (loggedOpenRef.current === doc.id) return
    loggedOpenRef.current = doc.id
    logActivity('open_document', `Otwarto „${doc.title}”`)
  }, [doc])

  const editor = useEditor(
    {
      immediatelyRender: false,
      extensions: [StarterKit, KeepFocusOnTab],
      content: doc?.content,
      editable: Boolean(doc),
      editorProps: {
        attributes: {
          class:
            'ProseMirror min-h-[620px] px-16 py-12 text-[15px] leading-7 text-[var(--text)]',
        },
      },
      onUpdate: ({ editor: ed }) => {
        if (ed.isDestroyed) return
        setSaveStatus('unsaved')
        setWordCount(countWordsFromText(safeEditorText(ed)))
      },
    },
    [doc?.id],
  )

  useEffect(() => {
    if (!editor || editor.isDestroyed || !doc) return
    setWordCount(countWordsFromText(safeEditorText(editor)))
  }, [editor, doc?.id])

  useEffect(() => {
    return subscribeToStoreChanges(() => {
      if (!id) return
      const latest = getDocument(id)
      if (!latest) {
        setMissing(true)
        setDoc(null)
        return
      }
      setDoc((prev) => {
        if (
          prev &&
          prev.title === latest.title &&
          prev.updatedAt === latest.updatedAt
        ) {
          return prev
        }
        setTitle(latest.title)
        return latest
      })
    })
  }, [id])

  // Reload editor when another window / Reset Demo changes the stored document
  useEffect(() => {
    if (!editor || editor.isDestroyed || !doc) return
    if (saveStatus === 'unsaved' || saveStatus === 'saving') return
    try {
      const current = JSON.stringify(editor.getJSON())
      const incoming = JSON.stringify(doc.content)
      if (current !== incoming) {
        editor.commands.setContent(doc.content, { emitUpdate: false })
        setWordCount(countWordsFromText(safeEditorText(editor)))
        setSaveStatus('idle')
      }
    } catch {
      // ignore transient editor teardown
    }
  }, [doc?.updatedAt, editor, saveStatus])

  const handleSave = useCallback(() => {
    if (!doc || !editor || editor.isDestroyed) return
    setSaveStatus('saving')
    try {
      const updated = saveDocument(doc.id, {
        title: title.trim() || doc.title,
        content: editor.getJSON(),
      })
      if (!updated) {
        setSaveStatus('error')
        return
      }
      setDoc(updated)
      setTitle(updated.title)
      document.title = `${updated.title} — Dokumenty`
      setSaveStatus('saved')
      window.setTimeout(() => {
        setSaveStatus((s) => (s === 'saved' ? 'idle' : s))
      }, 2000)
    } catch {
      setSaveStatus('error')
    }
  }, [doc, editor, title])

  useEffect(() => {
    if (saveStatus !== 'unsaved' || !doc || !editor || editor.isDestroyed) return
    const timer = window.setTimeout(() => {
      handleSave()
    }, 2000)
    return () => window.clearTimeout(timer)
  }, [saveStatus, doc?.id, editor, handleSave, title])

  const handleTitleBlur = () => {
    if (!doc) return
    const next = title.trim()
    if (!next || next === doc.title) {
      setTitle(doc.title)
      return
    }
    const updated = renameDocument(doc.id, next)
    if (updated) {
      setDoc(updated)
      setTitle(updated.title)
      document.title = `${updated.title} — Dokumenty`
      setSaveStatus('saved')
    }
  }

  const handleNew = () => {
    const created = createDocument({
      folderId: doc?.folderId ?? 'project-management',
    })
    window.location.assign(withBase(`/docs/${created.id}`))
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
          <h1 className="text-base font-medium">Nie znaleziono dokumentu</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Mógł zostać usunięty przy resecie demo.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => window.location.assign(withBase('/docs'))}
              className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 text-sm font-medium transition-colors duration-150 hover:bg-[var(--raised)]"
            >
              Wszystkie dokumenty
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

  if (!doc) {
    return (
      <div className="flex h-full min-h-screen items-center justify-center bg-[var(--bg)] text-sm text-[var(--text-muted)]">
        Ładowanie dokumentu…
      </div>
    )
  }

  const folderName = folders.find((f) => f.id === doc.folderId)?.name

  return (
    <div className="flex h-full min-h-screen flex-col bg-[var(--bg)]">
      <header className="border-b border-[var(--border)] bg-[var(--surface-elevated)]">
        <div className="flex h-14 items-center gap-3 px-4">
          <button
            type="button"
            onClick={() => window.location.assign(withBase('/docs'))}
            title="Wszystkie dokumenty"
            aria-label="Wszystkie dokumenty"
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
            aria-label="Tytuł dokumentu"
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

        <div className="flex flex-wrap items-center gap-0.5 border-t border-[var(--border)] px-3 py-1.5">
          <ToolbarButton
            title="Pogrubienie"
            active={Boolean(editor?.isActive('bold'))}
            onClick={() => editor?.chain().focus().toggleBold().run()}
          >
            <Bold className="h-4 w-4" strokeWidth={1.5} />
          </ToolbarButton>
          <ToolbarButton
            title="Kursywa"
            active={Boolean(editor?.isActive('italic'))}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
          >
            <Italic className="h-4 w-4" strokeWidth={1.5} />
          </ToolbarButton>
          <ToolbarButton
            title="Przekreślenie"
            active={Boolean(editor?.isActive('strike'))}
            onClick={() => editor?.chain().focus().toggleStrike().run()}
          >
            <Strikethrough className="h-4 w-4" strokeWidth={1.5} />
          </ToolbarButton>
          <div className="mx-1 h-5 w-px bg-[var(--border)]" />
          <ToolbarButton
            title="Nagłówek 1"
            active={Boolean(editor?.isActive('heading', { level: 1 }))}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 1 }).run()
            }
          >
            <Heading1 className="h-4 w-4" strokeWidth={1.5} />
          </ToolbarButton>
          <ToolbarButton
            title="Nagłówek 2"
            active={Boolean(editor?.isActive('heading', { level: 2 }))}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 2 }).run()
            }
          >
            <Heading2 className="h-4 w-4" strokeWidth={1.5} />
          </ToolbarButton>
          <ToolbarButton
            title="Nagłówek 3"
            active={Boolean(editor?.isActive('heading', { level: 3 }))}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 3 }).run()
            }
          >
            <Heading3 className="h-4 w-4" strokeWidth={1.5} />
          </ToolbarButton>
          <div className="mx-1 h-5 w-px bg-[var(--border)]" />
          <ToolbarButton
            title="Lista punktowana"
            active={Boolean(editor?.isActive('bulletList'))}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
          >
            <List className="h-4 w-4" strokeWidth={1.5} />
          </ToolbarButton>
          <ToolbarButton
            title="Lista numerowana"
            active={Boolean(editor?.isActive('orderedList'))}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered className="h-4 w-4" strokeWidth={1.5} />
          </ToolbarButton>
          <div className="mx-1 h-5 w-px bg-[var(--border)]" />
          <ToolbarButton
            title="Cofnij"
            onClick={() => editor?.chain().focus().undo().run()}
          >
            <Undo2 className="h-4 w-4" strokeWidth={1.5} />
          </ToolbarButton>
          <ToolbarButton
            title="Ponów"
            onClick={() => editor?.chain().focus().redo().run()}
          >
            <Redo2 className="h-4 w-4" strokeWidth={1.5} />
          </ToolbarButton>
          <div className="ml-auto pr-2 font-mono text-xs text-[var(--text-muted)] tabular-nums">
            {wordCount} {pluralPl(wordCount, 'słowo', 'słowa', 'słów')}
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-auto px-4 py-8 md:px-8">
        <div className="mx-auto min-h-[700px] max-w-[816px] rounded bg-[var(--paper)] shadow-[0_1px_2px_rgba(0,0,0,0.05),0_8px_24px_rgba(0,0,0,0.06)]">
          {editor ? (
            <EditorContent editor={editor} />
          ) : (
            <div className="px-16 py-12 text-sm text-[var(--text-muted)]">
              Ładowanie edytora…
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
