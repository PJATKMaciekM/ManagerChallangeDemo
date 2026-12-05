interface PopupBlockedBannerProps {
  open: boolean
  onClose: () => void
}

export function PopupBlockedBanner({ open, onClose }: PopupBlockedBannerProps) {
  if (!open) return null

  return (
    <div
      role="alertdialog"
      aria-labelledby="popup-blocked-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
        <h2
          id="popup-blocked-title"
          className="text-lg font-semibold text-[var(--text)]"
        >
          Pop-up blocked
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
          Your browser blocked the new window. Allow pop-ups for this site, then
          click the app icon again. Some browsers may open a new tab instead of
          a window — that is fine for this demo.
        </p>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:brightness-110"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  )
}
