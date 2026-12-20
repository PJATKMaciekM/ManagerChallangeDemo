import {
  ACTIVITY_KEY,
  STORAGE_KEY,
  STORE_VERSION,
  createEmptyWorkbook,
  createSeedStore,
  seedSpreadsheets,
} from '../data/seed'
import type {
  ActivityEvent,
  ActivityEventType,
  DemoStore,
  DocumentRecord,
  Folder,
  FolderId,
  SpreadsheetRecord,
  SpreadsheetWorkbook,
} from '../types'
import type { JSONContent } from '@tiptap/react'

/** Max length for document titles (UI + storage). */
export const MAX_DOCUMENT_TITLE_LENGTH = 128

export function clampDocumentTitle(title: string): string {
  return title.trim().slice(0, MAX_DOCUMENT_TITLE_LENGTH)
}

function readRaw(): DemoStore | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as DemoStore
  } catch {
    return null
  }
}

function normalizeStore(store: DemoStore): DemoStore {
  return {
    ...store,
    spreadsheets: Array.isArray(store.spreadsheets) ? store.spreadsheets : [],
  }
}

function writeStore(store: DemoStore): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
}

/** Seed once — never overwrite existing user data of the current version. */
export function ensureSeeded(): DemoStore {
  const existing = readRaw()
  if (existing?.documents?.length && existing.version === STORE_VERSION) {
    const normalized = normalizeStore(existing)
    if (normalized.spreadsheets !== existing.spreadsheets) {
      writeStore(normalized)
    }
    return normalized
  }
  if (existing?.documents?.length) {
    const migrated = normalizeStore({
      ...existing,
      version: STORE_VERSION,
      spreadsheets:
        existing.spreadsheets?.length
          ? existing.spreadsheets
          : structuredClone(seedSpreadsheets),
    })
    writeStore(migrated)
    return migrated
  }
  const seeded = createSeedStore()
  writeStore(seeded)
  return seeded
}

export function getStore(): DemoStore {
  return ensureSeeded()
}

export function getFolders(): Folder[] {
  return getStore().folders
}

export function getDocuments(): DocumentRecord[] {
  return getStore().documents
}

export function getDocument(id: string): DocumentRecord | undefined {
  return getStore().documents.find((doc) => doc.id === id)
}

export function getDocumentsByFolder(folderId: FolderId): DocumentRecord[] {
  return getStore().documents.filter((doc) => doc.folderId === folderId)
}

export function getSpreadsheets(): SpreadsheetRecord[] {
  return getStore().spreadsheets
}

export function getSpreadsheet(id: string): SpreadsheetRecord | undefined {
  return getStore().spreadsheets.find((sheet) => sheet.id === id)
}

export function saveSpreadsheet(
  id: string,
  patch: Partial<Pick<SpreadsheetRecord, 'title' | 'workbook' | 'folderId'>>,
): SpreadsheetRecord | null {
  const store = getStore()
  const index = store.spreadsheets.findIndex((sheet) => sheet.id === id)
  if (index === -1) return null

  const nextPatch =
    patch.title === undefined
      ? patch
      : {
          ...patch,
          title: clampDocumentTitle(patch.title) || store.spreadsheets[index].title,
        }

  const updated: SpreadsheetRecord = {
    ...store.spreadsheets[index],
    ...nextPatch,
    updatedAt: new Date().toISOString(),
  }
  store.spreadsheets[index] = updated
  writeStore(store)
  logActivity('save_spreadsheet', `Zapisano arkusz „${updated.title}”`)
  return updated
}

export function createSpreadsheet(options?: {
  title?: string
  folderId?: FolderId
  workbook?: SpreadsheetWorkbook
}): SpreadsheetRecord {
  const store = getStore()
  const title = clampDocumentTitle(options?.title ?? '') || 'Bez tytułu'
  const folderId = options?.folderId ?? 'project-management'
  const now = new Date().toISOString()
  const sheet: SpreadsheetRecord = {
    id: `sheet-${crypto.randomUUID()}`,
    title,
    folderId,
    createdAt: now,
    updatedAt: now,
    workbook: options?.workbook ?? createEmptyWorkbook(title),
  }
  store.spreadsheets = [sheet, ...store.spreadsheets]
  writeStore(store)
  logActivity('create_spreadsheet', `Utworzono arkusz „${sheet.title}”`)
  return sheet
}

export function renameSpreadsheet(
  id: string,
  title: string,
): SpreadsheetRecord | null {
  const nextTitle = clampDocumentTitle(title)
  if (!nextTitle) return null
  const store = getStore()
  const index = store.spreadsheets.findIndex((sheet) => sheet.id === id)
  if (index === -1) return null

  const updated: SpreadsheetRecord = {
    ...store.spreadsheets[index],
    title: nextTitle,
    updatedAt: new Date().toISOString(),
  }
  store.spreadsheets[index] = updated
  writeStore(store)
  logActivity('rename_spreadsheet', `Zmieniono nazwę arkusza na „${nextTitle}”`)
  return updated
}

export function saveDocument(
  id: string,
  patch: Partial<Pick<DocumentRecord, 'title' | 'content' | 'folderId'>>,
): DocumentRecord | null {
  const store = getStore()
  const index = store.documents.findIndex((doc) => doc.id === id)
  if (index === -1) return null

  const nextPatch =
    patch.title === undefined
      ? patch
      : { ...patch, title: clampDocumentTitle(patch.title) || store.documents[index].title }

  const updated: DocumentRecord = {
    ...store.documents[index],
    ...nextPatch,
    updatedAt: new Date().toISOString(),
  }
  store.documents[index] = updated
  writeStore(store)
  logActivity('save_document', `Zapisano „${updated.title}”`)
  return updated
}

export function createDocument(options?: {
  title?: string
  folderId?: FolderId
  content?: JSONContent
}): DocumentRecord {
  const store = getStore()
  const title = clampDocumentTitle(options?.title ?? '') || 'Bez tytułu'
  const folderId = options?.folderId ?? 'project-management'
  const now = new Date().toISOString()
  const doc: DocumentRecord = {
    id: `doc-${crypto.randomUUID()}`,
    title,
    folderId,
    createdAt: now,
    updatedAt: now,
    content:
      options?.content ??
      ({
        type: 'doc',
        content: [
          {
            type: 'heading',
            attrs: { level: 1 },
            content: [{ type: 'text', text: title }],
          },
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: 'Zacznij pisać dokument tutaj…',
              },
            ],
          },
        ],
      } satisfies JSONContent),
  }
  store.documents = [doc, ...store.documents]
  writeStore(store)
  logActivity('create_document', `Utworzono „${doc.title}”`)
  return doc
}

export function renameDocument(
  id: string,
  title: string,
): DocumentRecord | null {
  const nextTitle = clampDocumentTitle(title)
  if (!nextTitle) return null
  const store = getStore()
  const index = store.documents.findIndex((doc) => doc.id === id)
  if (index === -1) return null

  const updated: DocumentRecord = {
    ...store.documents[index],
    title: nextTitle,
    updatedAt: new Date().toISOString(),
  }
  store.documents[index] = updated
  writeStore(store)
  logActivity('rename_document', `Zmieniono nazwę na „${nextTitle}”`)
  return updated
}

/** Wipe store and re-seed demo data. */
export function resetDemo(): DemoStore {
  const seeded = createSeedStore()
  writeStore(seeded)
  localStorage.removeItem(ACTIVITY_KEY)
  logActivity('reset_demo', 'Przywrócono dane demonstracyjne')
  return seeded
}

export function logActivity(type: ActivityEventType, label: string): void {
  try {
    const raw = localStorage.getItem(ACTIVITY_KEY)
    const events: ActivityEvent[] = raw ? (JSON.parse(raw) as ActivityEvent[]) : []
    const next: ActivityEvent = {
      id: crypto.randomUUID(),
      type,
      label,
      at: new Date().toISOString(),
    }
    const trimmed = [next, ...events].slice(0, 100)
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(trimmed))
  } catch {
    // ignore activity log failures
  }
}

export function getActivityLog(): ActivityEvent[] {
  try {
    const raw = localStorage.getItem(ACTIVITY_KEY)
    if (!raw) return []
    return JSON.parse(raw) as ActivityEvent[]
  } catch {
    return []
  }
}

export function subscribeToStoreChanges(onChange: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === ACTIVITY_KEY || event.key === null) {
      onChange()
    }
  }
  const handleFocus = () => onChange()
  const handleVisibility = () => {
    if (document.visibilityState === 'visible') onChange()
  }

  window.addEventListener('storage', handleStorage)
  window.addEventListener('focus', handleFocus)
  document.addEventListener('visibilitychange', handleVisibility)

  return () => {
    window.removeEventListener('storage', handleStorage)
    window.removeEventListener('focus', handleFocus)
    document.removeEventListener('visibilitychange', handleVisibility)
  }
}
