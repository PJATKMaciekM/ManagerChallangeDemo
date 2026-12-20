import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ActivityLogApp } from './apps/activity/ActivityLogApp'
import { LoginApp } from './apps/auth/LoginApp'
import { DesktopApp } from './apps/desktop/DesktopApp'
import { DocumentsApp } from './apps/documents/DocumentsApp'
import { DocumentsHomeApp } from './apps/documents/DocumentsHomeApp'
import { FileManagerApp } from './apps/file-manager/FileManagerApp'
import { InstructionsApp } from './apps/onboarding/InstructionsApp'
import { SimulationSelectApp } from './apps/simulations/SimulationSelectApp'
import {
  AppWindowGuard,
  FlowIndex,
  GuestOnly,
  RequireFlow,
} from './components/RouteGuards'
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

const ROUTER_BASENAME = import.meta.env.BASE_URL.replace(/\/$/, '')

function Bootstrap({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    ensureSeeded()
  }, [])
  return children
}

function SheetsFallback({ label }: { label: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-sm text-[var(--text-muted)]">
      {label}
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter basename={ROUTER_BASENAME}>
      <Bootstrap>
        <Routes>
          <Route path="/" element={<FlowIndex />} />
          <Route
            path="/login"
            element={
              <GuestOnly>
                <LoginApp />
              </GuestOnly>
            }
          />
          <Route
            path="/instrukcja"
            element={
              <RequireFlow requires="session">
                <InstructionsApp />
              </RequireFlow>
            }
          />
          <Route
            path="/symulacje"
            element={
              <RequireFlow requires="instructions">
                <SimulationSelectApp />
              </RequireFlow>
            }
          />
          <Route
            path="/pulpit"
            element={
              <RequireFlow requires="run">
                <DesktopApp />
              </RequireFlow>
            }
          />
          <Route
            path="/files"
            element={
              <AppWindowGuard>
                <FileManagerApp />
              </AppWindowGuard>
            }
          />
          <Route
            path="/docs"
            element={
              <AppWindowGuard>
                <DocumentsHomeApp />
              </AppWindowGuard>
            }
          />
          <Route
            path="/docs/:id"
            element={
              <AppWindowGuard>
                <DocumentsApp />
              </AppWindowGuard>
            }
          />
          <Route
            path="/sheets"
            element={
              <AppWindowGuard>
                <Suspense fallback={<SheetsFallback label="Ładowanie arkuszy…" />}>
                  <SpreadsheetHomeApp />
                </Suspense>
              </AppWindowGuard>
            }
          />
          <Route
            path="/sheets/:id"
            element={
              <AppWindowGuard>
                <Suspense fallback={<SheetsFallback label="Ładowanie arkusza…" />}>
                  <SpreadsheetApp />
                </Suspense>
              </AppWindowGuard>
            }
          />
          <Route
            path="/activity"
            element={
              <AppWindowGuard>
                <ActivityLogApp />
              </AppWindowGuard>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Bootstrap>
    </BrowserRouter>
  )
}
