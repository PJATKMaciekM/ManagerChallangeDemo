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

/** Univer workbook snapshot persisted as JSON. */
export type SpreadsheetWorkbook = Record<string, unknown>

export interface SpreadsheetRecord {
  id: string
  title: string
  folderId: FolderId
  workbook: SpreadsheetWorkbook
  createdAt: string
  updatedAt: string
}

export interface DemoStore {
  version: number
  folders: Folder[]
  documents: DocumentRecord[]
  spreadsheets: SpreadsheetRecord[]
}

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'unsaved' | 'error'

export type ActivityEventType =
  | 'open_app'
  | 'open_document'
  | 'create_document'
  | 'save_document'
  | 'rename_document'
  | 'open_spreadsheet'
  | 'create_spreadsheet'
  | 'save_spreadsheet'
  | 'rename_spreadsheet'
  | 'reset_demo'
  | 'login'
  | 'logout'
  | 'start_simulation'

export interface ActivityEvent {
  id: string
  type: ActivityEventType
  label: string
  at: string
}

export interface Session {
  username: string
  displayName: string
  initials: string
  role: string
  loggedInAt: string
  instructionsAcknowledgedAt: string | null
}

export type SimulationId =
  | 'demo'
  | 'delayed-supplier'
  | 'difficult-conversation'
  | 'budget-cut'
  | 'team-conflict'
  | 'overloaded-team'

export interface SimulationDefinition {
  id: SimulationId
  title: string
  subtitle: string
  description: string
  skills: string[]
  estimatedMinutes: number
  /** Access timer limit in minutes, counted from `SimulationRun.startedAt`. */
  timeLimitMinutes: number
  available: boolean
}

export interface SimulationRun {
  simulationId: SimulationId
  startedAt: string
  status: 'active'
  /** Set when the expiry notice has been dismissed for this run. */
  expiryNoticeShownAt?: string
}
