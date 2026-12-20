import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ActivityLogApp } from './apps/activity/ActivityLogApp'
import { DesktopApp } from './apps/desktop/DesktopApp'
import { DocumentsApp } from './apps/documents/DocumentsApp'
import { DocumentsHomeApp } from './apps/documents/DocumentsHomeApp'
import { FileManagerApp } from './apps/file-manager/FileManagerApp'
import { ensureSeeded } from './services/documentService'

const SpreadsheetApp = lazy(() =>
  import('./apps/spreadsheet/SpreadsheetApp').then((mod) => ({
    default: mod.SpreadsheetApp,
  })),
)
const SpreadsheetHomeApp = lazy(() =>
  import('./apps/spreadsheet/SpreadsheetHomeApp').then((mod) => ({
    default: mod.SpreadsheetHomeApp,
  })),
)

function Bootstrap({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    ensureSeeded()
  }, [])
  return children
}

export default function App() {
  return (
    <BrowserRouter basename="/ManagerChallangeDemo">
      <Bootstrap>
        <Routes>
          <Route path="/" element={<DesktopApp />} />
          <Route path="/files" element={<FileManagerApp />} />
          <Route path="/docs" element={<DocumentsHomeApp />} />
          <Route path="/docs/:id" element={<DocumentsApp />} />
          <Route
            path="/sheets"
            element={
              <Suspense
                fallback={
                  <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-sm text-[var(--text-muted)]">
                    Ładowanie arkuszy…
                  </div>
                }
              >
                <SpreadsheetHomeApp />
              </Suspense>
            }
          />
          <Route
            path="/sheets/:id"
            element={
              <Suspense
                fallback={
                  <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-sm text-[var(--text-muted)]">
                    Ładowanie arkusza…
                  </div>
                }
              >
                <SpreadsheetApp />
              </Suspense>
            }
          />
          <Route path="/activity" element={<ActivityLogApp />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Bootstrap>
    </BrowserRouter>
  )
}
