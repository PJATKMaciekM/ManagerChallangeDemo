import type { JSONContent } from '@tiptap/react'

export type FolderId =
  | 'project-management'
  | 'team-management'
  | 'reports'

export interface Folder {
  id: FolderId
  name: string
}

export interface DocumentRecord {
  id: string
  title: string
  folderId: FolderId
  content: JSONContent
  createdAt: string
  updatedAt: string
}

export interface DemoStore {
  version: number
  folders: Folder[]
  documents: DocumentRecord[]
}

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'unsaved' | 'error'

export type ActivityEventType =
  | 'open_app'
  | 'open_document'
  | 'create_document'
  | 'save_document'
  | 'rename_document'
  | 'reset_demo'

export interface ActivityEvent {
  id: string
  type: ActivityEventType
  label: string
  at: string
}
