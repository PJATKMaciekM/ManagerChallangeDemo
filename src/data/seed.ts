import type {
  DemoStore,
  DocumentRecord,
  Folder,
  SpreadsheetRecord,
  SpreadsheetWorkbook,
} from '../types'

export const STORE_VERSION = 3
export const STORAGE_KEY = 'ai-manager-challenge:demo-store'
export const ACTIVITY_KEY = 'ai-manager-challenge:activity-log'

export const folders: Folder[] = [
  { id: 'project-management', name: 'Zarządzanie projektem' },
  { id: 'team-management', name: 'Zarządzanie zespołem' },
  { id: 'reports', name: 'Raporty' },
]

const now = '2026-03-10T09:30:00.000Z'
const earlier = '2026-03-08T14:15:00.000Z'
const mid = '2026-03-09T11:00:00.000Z'

export const seedDocuments: DocumentRecord[] = [
  {
    id: 'doc-project-status',
    title: 'Raport statusu projektu',
    folderId: 'reports',
    createdAt: earlier,
    updatedAt: now,
    content: {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Raport statusu projektu' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Przygotował: Alex Rivera, kierownik projektu · Northwind Analytics · Sprint 14',
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Bieżący status' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Portal Customer Insights pozostaje ',
            },
            { type: 'text', marks: [{ type: 'bold' }], text: 'na dobrej drodze' },
            {
              type: 'text',
              text: ' do wydania 18 kwietnia. Ogólne ukończenie szacowane na 72%. Prace projektowe i API backendu wyprzedzają harmonogram; w tym tygodniu wymagają uwagi dopracowanie frontendu oraz automatyzacja QA.',
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Harmonogram' }],
        },
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      text: 'Zamrożenie kontraktu API zakończone 6 marca.',
                    },
                  ],
                },
              ],
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      text: 'Przegląd UI dashboardu zaplanowany na 12 marca.',
                    },
                  ],
                },
              ],
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      text: 'Okno UAT: 31 marca – 8 kwietnia.',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Postęp' }],
        },
        {
          type: 'orderedList',
          content: [
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      text: 'Uwierzytelnianie i dostęp oparty na rolach: gotowe.',
                    },
                  ],
                },
              ],
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      text: 'Widgety Insights: 5 z 7 gotowych.',
                    },
                  ],
                },
              ],
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      text: 'Eksport do CSV: w toku.',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Zidentyfikowane ryzyka' }],
        },
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      marks: [{ type: 'bold' }],
                      text: 'Opóźnienie dostawcy: ',
                    },
                    {
                      type: 'text',
                      text: 'odnowienie licencji biblioteki wykresów może się przesunąć o 3 dni.',
                    },
                  ],
                },
              ],
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      marks: [{ type: 'bold' }],
                      text: 'Pojemność: ',
                    },
                    {
                      type: 'text',
                      text: 'jeden inżynier frontendu na urlopie w przyszłym tygodniu.',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    id: 'doc-meeting-notes',
    title: 'Notatki ze spotkania',
    folderId: 'project-management',
    createdAt: mid,
    updatedAt: mid,
    content: {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Cotygodniowy sync zespołu — notatki' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Data: 9 marca 2026 · Uczestnicy: Alex Rivera, Priya Shah, Jordan Lee, Sam Okonkwo',
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Kluczowe decyzje' }],
        },
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      text: 'Przyjąć wdrożenie blue/green na wydanie kwietniowe.',
                    },
                  ],
                },
              ],
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      text: 'Zamrozić nowe prośby o funkcje do czasu po UAT.',
                    },
                  ],
                },
              ],
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      text: 'Przenieść standup na 09:15, by dopasować się do godzin Berlina i Warszawy.',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Zadania' }],
        },
        {
          type: 'orderedList',
          content: [
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      marks: [{ type: 'bold' }],
                      text: 'Priya',
                    },
                    {
                      type: 'text',
                      text: ' — sfinalizować katalog błędów API do 11 marca.',
                    },
                  ],
                },
              ],
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      marks: [{ type: 'bold' }],
                      text: 'Jordan',
                    },
                    {
                      type: 'text',
                      text: ' — przygotować slajdy do przeglądu dashboardu.',
                    },
                  ],
                },
              ],
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      marks: [{ type: 'bold' }],
                      text: 'Sam',
                    },
                    {
                      type: 'text',
                      text: ' — przygotować plan testów obciążeniowych przed 14 marca.',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Terminy' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Następny punkt kontrolny: 16 marca. Przegląd gotowości wydania: 10 kwietnia.',
            },
          ],
        },
      ],
    },
  },
  {
    id: 'doc-team-responsibilities',
    title: 'Obowiązki zespołu',
    folderId: 'team-management',
    createdAt: earlier,
    updatedAt: earlier,
    content: {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Obowiązki zespołu' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Northwind Analytics — zespół dostarczający Customer Insights Portal.',
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Alex Rivera — kierownik projektu' }],
        },
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      text: 'Odpowiada za harmonogram dostawy, aktualizacje dla interesariuszy i rejestr ryzyk.',
                    },
                  ],
                },
              ],
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      text: 'Prowadzi cotygodniowy sync i przeglądy gotowości wydania.',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Priya Shah — lead backendu' }],
        },
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      text: 'Projekt API, potoki danych i niezawodność usług.',
                    },
                  ],
                },
              ],
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      text: 'Współpracuje z infrastrukturą przy wdrożeniu blue/green.',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Jordan Lee — inżynier frontend' }],
        },
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      text: 'Widgety dashboardu, dostępność i dopracowanie UI.',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Sam Okonkwo — inżynier QA' }],
        },
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      text: 'Plany testów, suite automatyzacji i wsparcie UAT.',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    id: 'doc-risk-assessment',
    title: 'Ocena ryzyka projektu',
    folderId: 'project-management',
    createdAt: mid,
    updatedAt: now,
    content: {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Ocena ryzyka projektu' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Bieżąca lista ryzyk dla Customer Insights Portal. Przegląd cotygodniowy z interesariuszami.',
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Ryzyka i mitygacje' }],
        },
        {
          type: 'orderedList',
          content: [
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      marks: [{ type: 'bold' }],
                      text: 'Opóźnienie licencji zewnętrznej biblioteki wykresów',
                    },
                    {
                      type: 'text',
                      text: ' — Prawdopodobieństwo: średnie · Wpływ: średni. Mitygacja: mieć gotowy zapasowy komponent open-source; eskalować zakupy do 12 marca.',
                    },
                  ],
                },
              ],
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      marks: [{ type: 'bold' }],
                      text: 'Luka w pojemności frontendu podczas urlopu',
                    },
                    {
                      type: 'text',
                      text: ' — Prawdopodobieństwo: wysokie · Wpływ: średni. Mitygacja: zaangażować Priyę w proste zadania UI; odłożyć nienajważniejsze dopracowanie na po UAT.',
                    },
                  ],
                },
              ],
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      marks: [{ type: 'bold' }],
                      text: 'Niepełne pokrycie testami obciążeniowymi',
                    },
                    {
                      type: 'text',
                      text: ' — Prawdopodobieństwo: średnie · Wpływ: wysoki. Mitygacja: Sam przygotuje plan do 14 marca; zarezerwować staging na 20 marca.',
                    },
                  ],
                },
              ],
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    {
                      type: 'text',
                      marks: [{ type: 'bold' }],
                      text: 'Rozrost zakresu przez dema sprzedażowe',
                    },
                    {
                      type: 'text',
                      text: ' — Prawdopodobieństwo: wysokie · Wpływ: średni. Mitygacja: zamrożenie funkcji do czasu po UAT; prośby kierować przez komitet zmian.',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              marks: [{ type: 'italic' }],
              text: 'Ostatni przegląd: 10 marca 2026, Alex Rivera.',
            },
          ],
        },
      ],
    },
  },
]

// Musi pozostać zsynchronizowane z tekstem `doc-project-status` powyżej.
export const statusReportSummary = {
  documentId: 'doc-project-status',
  project: 'Customer Insights Portal',
  sprint: 'Sprint 14',
  completion: 72,
  release: '18 kwi',
  widgets: '5 z 7',
  openRisks: 2,
}

function cell(value: string | number, formula?: string) {
  if (formula) return { f: formula, v: value }
  return typeof value === 'number' ? { v: value, t: 2 } : { v: value, t: 1 }
}

export function createEmptyWorkbook(name: string): SpreadsheetWorkbook {
  const sheetId = 'sheet-1'
  return {
    id: `wb-${crypto.randomUUID()}`,
    name,
    appVersion: '1.6.3',
    locale: 'plPL',
    styles: {},
    sheetOrder: [sheetId],
    sheets: {
      [sheetId]: {
        id: sheetId,
        name: 'Arkusz1',
        rowCount: 80,
        columnCount: 16,
        cellData: {},
        columnData: {
          0: { w: 180 },
          1: { w: 110 },
          2: { w: 110 },
          3: { w: 120 },
        },
      },
    },
  }
}

const budgetSheetId = 'sheet-budget'

export const seedSpreadsheets: SpreadsheetRecord[] = [
  {
    id: 'sheet-sprint-budget',
    title: 'Budżet sprintu',
    folderId: 'reports',
    createdAt: earlier,
    updatedAt: now,
    workbook: {
      id: 'wb-sprint-budget',
      name: 'Budżet sprintu',
      appVersion: '1.6.3',
      locale: 'plPL',
      styles: {},
      sheetOrder: [budgetSheetId],
      sheets: {
        [budgetSheetId]: {
          id: budgetSheetId,
          name: 'Budżet',
          rowCount: 80,
          columnCount: 16,
          columnData: {
            0: { w: 220 },
            1: { w: 110 },
            2: { w: 110 },
            3: { w: 120 },
          },
          cellData: {
            0: {
              0: cell('Zadanie'),
              1: cell('Godziny'),
              2: cell('Stawka'),
              3: cell('Koszt'),
            },
            1: {
              0: cell('Przegląd API'),
              1: cell(12),
              2: cell(180),
              3: cell(2160, '=B2*C2'),
            },
            2: {
              0: cell('Widgety dashboardu'),
              1: cell(18),
              2: cell(160),
              3: cell(2880, '=B3*C3'),
            },
            3: {
              0: cell('Automatyzacja QA'),
              1: cell(10),
              2: cell(150),
              3: cell(1500, '=B4*C4'),
            },
            4: {
              0: cell('Przygotowanie UAT'),
              1: cell(8),
              2: cell(140),
              3: cell(1120, '=B5*C5'),
            },
            6: {
              0: cell('Suma godzin'),
              1: cell(48, '=SUM(B2:B5)'),
              3: cell(7660, '=SUM(D2:D5)'),
            },
            7: {
              0: cell('Średnia godzin'),
              1: cell(12, '=AVERAGE(B2:B5)'),
            },
            8: {
              0: cell('Minimum'),
              1: cell(8, '=MIN(B2:B5)'),
            },
            9: {
              0: cell('Maksimum'),
              1: cell(18, '=MAX(B2:B5)'),
            },
            10: {
              0: cell('Liczba pozycji'),
              1: cell(4, '=COUNT(B2:B5)'),
            },
          },
        },
      },
    },
  },
]

export function createSeedStore(): DemoStore {
  return {
    version: STORE_VERSION,
    folders: structuredClone(folders),
    documents: structuredClone(seedDocuments),
    spreadsheets: structuredClone(seedSpreadsheets),
  }
}
