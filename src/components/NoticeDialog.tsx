import { useEffect } from 'react'

interface NoticeDialogProps {
  open: boolean
  title: string
  message: React.ReactNode
  actionLabel: string
  onClose: () => void
}

/** Single-action notice, matching ConfirmDialog chrome. */
export function NoticeDialog({
  open,
  title,
  message,
  actionLabel,
  onClose,
}: NoticeDialogProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="notice-title"
      className="animate-fade fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="animate-enter w-full max-w-md rounded-xl bg-[var(--surface-elevated)] p-5 text-[var(--text)] shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="notice-title" className="text-base font-medium">
          {title}
        </h2>
        <div className="mt-2 space-y-2 text-sm leading-5 text-[var(--text-secondary)]">
          {typeof message === 'string' ? <p>{message}</p> : message}
        </div>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="h-9 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)]"
          >
            {actionLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
