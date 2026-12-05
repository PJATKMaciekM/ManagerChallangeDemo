import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import {
  Bold,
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
import { countWordsFromText } from '../../lib/windows'
import {
  createDocument,
  getDocument,
  logActivity,
  renameDocument,
  saveDocument,
  subscribeToStoreChanges,
} from '../../services/documentService'
import type { DocumentRecord, SaveStatus } from '../../types'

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
      className={`inline-flex h-8 w-8 items-center justify-center rounded-md ${
        active
          ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
          : 'text-[var(--text-muted)] hover:bg-slate-100 hover:text-[var(--text)]'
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
    document.title = `${doc.title} — Documents`
    if (loggedOpenRef.current === doc.id) return
    loggedOpenRef.current = doc.id
    logActivity('open_document', `Opened “${doc.title}”`)
  }, [doc])

  const editor = useEditor(
    {
      immediatelyRender: false,
      extensions: [StarterKit],
      content: doc?.content,
      editable: Boolean(doc),
      editorProps: {
        attributes: {
          class:
            'ProseMirror min-h-[620px] px-12 py-10 text-[15px] leading-7 text-[var(--text)]',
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
      document.title = `${updated.title} — Documents`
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
      document.title = `${updated.title} — Documents`
      setSaveStatus('saved')
    }
  }

  const handleNew = () => {
    const created = createDocument({
      folderId: doc?.folderId ?? 'project-management',
    })
    window.location.assign(`/docs/${created.id}`)
  }

  const statusLabel = useMemo(() => {
    switch (saveStatus) {
      case 'saving':
        return 'Saving…'
      case 'saved':
        return 'Saved'
      case 'unsaved':
        return 'Unsaved changes'
      case 'error':
        return 'Save failed'
      default:
        return 'All changes saved'
    }
  }, [saveStatus])

  if (missing) {
    return (
      <div className="flex h-full min-h-screen items-center justify-center bg-[var(--surface)] p-6">
        <div className="max-w-md rounded-xl border border-[var(--border)] bg-white p-6 text-center shadow-sm">
          <h1 className="text-lg font-semibold">Document not found</h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            This document may have been removed by Reset Demo.
          </p>
          <button
            type="button"
            onClick={handleNew}
            className="mt-4 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white"
          >
            Create new document
          </button>
        </div>
      </div>
    )
  }

  if (!doc) {
    return (
      <div className="flex h-full min-h-screen items-center justify-center bg-[var(--surface)] text-sm text-[var(--text-muted)]">
        Loading document…
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-screen flex-col bg-[#e9edf2]">
      <header className="border-b border-[var(--border)] bg-white">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-white">
            <Save className="h-4 w-4" />
          </div>
          <input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              setSaveStatus('unsaved')
            }}
            onBlur={handleTitleBlur}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.currentTarget.blur()
              }
            }}
            className="min-w-[200px] flex-1 border-0 bg-transparent text-lg font-semibold text-[var(--text)] outline-none"
            aria-label="Document title"
          />
          <span
            className={`text-xs font-medium ${
              saveStatus === 'unsaved'
                ? 'text-amber-700'
                : saveStatus === 'error'
                  ? 'text-[var(--danger)]'
                  : 'text-[var(--success)]'
            }`}
          >
            {statusLabel}
          </span>
          <button
            type="button"
            onClick={handleNew}
            className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
          >
            New
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-sm font-medium text-white hover:brightness-110"
          >
            <Save className="h-4 w-4" />
            Save
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1 border-t border-[var(--border)] px-3 py-2">
          <ToolbarButton
            title="Bold"
            active={Boolean(editor?.isActive('bold'))}
            onClick={() => editor?.chain().focus().toggleBold().run()}
          >
            <Bold className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            title="Italic"
            active={Boolean(editor?.isActive('italic'))}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
          >
            <Italic className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            title="Strikethrough"
            active={Boolean(editor?.isActive('strike'))}
            onClick={() => editor?.chain().focus().toggleStrike().run()}
          >
            <Strikethrough className="h-4 w-4" />
          </ToolbarButton>
          <div className="mx-1 h-5 w-px bg-[var(--border)]" />
          <ToolbarButton
            title="Heading 1"
            active={Boolean(editor?.isActive('heading', { level: 1 }))}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 1 }).run()
            }
          >
            <Heading1 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            title="Heading 2"
            active={Boolean(editor?.isActive('heading', { level: 2 }))}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 2 }).run()
            }
          >
            <Heading2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            title="Heading 3"
            active={Boolean(editor?.isActive('heading', { level: 3 }))}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 3 }).run()
            }
          >
            <Heading3 className="h-4 w-4" />
          </ToolbarButton>
          <div className="mx-1 h-5 w-px bg-[var(--border)]" />
          <ToolbarButton
            title="Bullet list"
            active={Boolean(editor?.isActive('bulletList'))}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
          >
            <List className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            title="Numbered list"
            active={Boolean(editor?.isActive('orderedList'))}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered className="h-4 w-4" />
          </ToolbarButton>
          <div className="mx-1 h-5 w-px bg-[var(--border)]" />
          <ToolbarButton
            title="Undo"
            onClick={() => editor?.chain().focus().undo().run()}
          >
            <Undo2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            title="Redo"
            onClick={() => editor?.chain().focus().redo().run()}
          >
            <Redo2 className="h-4 w-4" />
          </ToolbarButton>
          <div className="ml-auto pr-2 text-xs text-[var(--text-muted)]">
            {wordCount} {wordCount === 1 ? 'word' : 'words'}
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-auto px-4 py-6 md:px-8">
        <div className="mx-auto min-h-[700px] max-w-[816px] rounded-sm bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08),0_8px_24px_rgba(30,50,80,0.08)]">
          {editor ? (
            <EditorContent editor={editor} />
          ) : (
            <div className="px-12 py-10 text-sm text-[var(--text-muted)]">
              Loading editor…
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
