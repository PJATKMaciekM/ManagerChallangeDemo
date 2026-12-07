import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ActivityLogApp } from './apps/activity/ActivityLogApp'
import { DesktopApp } from './apps/desktop/DesktopApp'
import { DocumentsApp } from './apps/documents/DocumentsApp'
import { DocumentsHomeApp } from './apps/documents/DocumentsHomeApp'
import { FileManagerApp } from './apps/file-manager/FileManagerApp'
import { ensureSeeded } from './services/documentService'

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
          <Route path="/activity" element={<ActivityLogApp />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Bootstrap>
    </BrowserRouter>
  )
}
