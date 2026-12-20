import { useEffect, useRef } from 'react'
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core'
import SheetsCorePlPL from '@univerjs/preset-sheets-core/locales/pl-PL'
import {
  CommandType,
  LocaleType,
  createUniver,
  mergeLocales,
  type FUniver,
} from '@univerjs/presets'
import '@univerjs/preset-sheets-core/lib/index.css'
import type { SpreadsheetWorkbook } from '../../types'

export interface SpreadsheetEditorHandle {
  save: () => SpreadsheetWorkbook | null
}

interface SpreadsheetEditorProps {
  workbook: SpreadsheetWorkbook
  reloadKey: string
  onReady: (handle: SpreadsheetEditorHandle | null) => void
  onDirty: () => void
}

export function SpreadsheetEditor({
  workbook,
  reloadKey,
  onReady,
  onDirty,
}: SpreadsheetEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const onReadyRef = useRef(onReady)
  const onDirtyRef = useRef(onDirty)
  const workbookRef = useRef(workbook)

  useEffect(() => {
    onReadyRef.current = onReady
    onDirtyRef.current = onDirty
    workbookRef.current = workbook
  })

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const container = document.createElement('div')
    container.style.height = '100%'
    container.style.width = '100%'
    host.append(container)

    const { univer, univerAPI } = createUniver({
      locale: LocaleType.PL_PL,
      locales: {
        [LocaleType.PL_PL]: mergeLocales(SheetsCorePlPL),
      },
      presets: [
        UniverSheetsCorePreset({
          container,
        }),
      ],
    })

    univerAPI.createWorkbook(workbookRef.current)

    // Formula calculation and cell selection can emit mutations. Wait until the
    // saved sheet content stops changing, then treat later content changes as edits.
    let baseline = fingerprintWorkbook(snapshotWorkbook(univerAPI))
    let settled = false
    let lastFingerprint = baseline
    let stableTicks = 0
    const settleTimer = window.setInterval(() => {
      const current = fingerprintWorkbook(snapshotWorkbook(univerAPI))
      if (current === lastFingerprint) {
        stableTicks += 1
      } else {
        stableTicks = 0
        lastFingerprint = current
      }
      if (stableTicks >= 2) {
        baseline = current
        settled = true
        window.clearInterval(settleTimer)
      }
    }, 150)

    const disposable = univerAPI.addEvent(
      univerAPI.Event.CommandExecuted,
      (event) => {
        if (!settled || event.type !== CommandType.MUTATION) return
        const current = fingerprintWorkbook(snapshotWorkbook(univerAPI))
        if (current !== baseline) {
          onDirtyRef.current()
        }
      },
    )

    onReadyRef.current({
      save: () => {
        const snapshot = snapshotWorkbook(univerAPI)
        baseline = fingerprintWorkbook(snapshot)
        settled = true
        return snapshot
      },
    })

    return () => {
      window.clearInterval(settleTimer)
      disposable.dispose()
      onReadyRef.current(null)
      queueMicrotask(() => {
        univer.dispose()
        container.remove()
      })
    }
  }, [reloadKey])

  return <div ref={hostRef} className="spreadsheet-host h-full w-full" />
}

function snapshotWorkbook(univerAPI: FUniver): SpreadsheetWorkbook | null {
  const workbook = univerAPI.getActiveWorkbook()
  if (!workbook) return null
  return workbook.save() as unknown as SpreadsheetWorkbook
}

function fingerprintWorkbook(workbook: SpreadsheetWorkbook | null): string {
  if (!workbook) return ''
  const sheets = workbook.sheets
  if (!sheets || typeof sheets !== 'object') {
    return JSON.stringify(workbook)
  }
  const slim: Record<string, unknown> = {}
  for (const [id, sheet] of Object.entries(sheets as Record<string, unknown>)) {
    if (!sheet || typeof sheet !== 'object') continue
    const data = sheet as Record<string, unknown>
    slim[id] = {
      name: data.name,
      cellData: data.cellData,
      columnData: data.columnData,
      rowData: data.rowData,
      mergeData: data.mergeData,
    }
  }
  return JSON.stringify({
    sheetOrder: workbook.sheetOrder,
    styles: workbook.styles,
    sheets: slim,
  })
}
