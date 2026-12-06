import type { DemoStore, DocumentRecord, Folder } from '../types'

export const STORE_VERSION = 1
export const STORAGE_KEY = 'ai-manager-challenge:demo-store'
export const ACTIVITY_KEY = 'ai-manager-challenge:activity-log'

export const folders: Folder[] = [
  { id: 'project-management', name: 'Project Management' },
  { id: 'team-management', name: 'Team Management' },
  { id: 'reports', name: 'Reports' },
]

const now = '2026-03-10T09:30:00.000Z'
const earlier = '2026-03-08T14:15:00.000Z'
const mid = '2026-03-09T11:00:00.000Z'

export const seedDocuments: DocumentRecord[] = [
  {
    id: 'doc-project-status',
    title: 'Project Status Report',
    folderId: 'reports',
    createdAt: earlier,
    updatedAt: now,
    content: {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Project Status Report' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Prepared by: Alex Rivera, Project Manager · Northwind Analytics · Sprint 14',
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Current status' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'The Customer Insights Portal remains ',
            },
            { type: 'text', marks: [{ type: 'bold' }], text: 'on track' },
            {
              type: 'text',
              text: ' for the April 18 release. Overall completion is estimated at 72%. Design and backend API work are ahead of schedule; frontend polish and QA automation need attention this week.',
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Schedule highlights' }],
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
                      text: 'API contract freeze completed on March 6.',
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
                      text: 'Dashboard UI review scheduled for March 12.',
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
                      text: 'UAT window: March 31 – April 8.',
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
          content: [{ type: 'text', text: 'Progress' }],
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
                      text: 'Authentication and role-based access: done.',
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
                      text: 'Insights widgets: 5 of 7 complete.',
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
                      text: 'Export to CSV: in progress.',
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
          content: [{ type: 'text', text: 'Identified risks' }],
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
                      text: 'Vendor delay: ',
                    },
                    {
                      type: 'text',
                      text: 'charting library license renewal may slip by 3 days.',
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
                      text: 'Capacity: ',
                    },
                    {
                      type: 'text',
                      text: 'one frontend engineer on PTO next week.',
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
    title: 'Meeting Notes',
    folderId: 'project-management',
    createdAt: mid,
    updatedAt: mid,
    content: {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Weekly Team Sync — Meeting Notes' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Date: March 9, 2026 · Attendees: Alex Rivera, Priya Shah, Jordan Lee, Sam Okonkwo',
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Key decisions' }],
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
                      text: 'Adopt blue/green deployment for the April release.',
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
                      text: 'Freeze new feature requests until after UAT.',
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
                      text: 'Move standup to 09:15 to align with Berlin and Warsaw hours.',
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
          content: [{ type: 'text', text: 'Action items' }],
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
                      text: ' — finalize API error catalog by March 11.',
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
                      text: ' — prepare dashboard walkthrough slides.',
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
                      text: ' — draft load-test plan before March 14.',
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
          content: [{ type: 'text', text: 'Deadlines' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Next checkpoint: March 16. Release readiness review: April 10.',
            },
          ],
        },
      ],
    },
  },
  {
    id: 'doc-team-responsibilities',
    title: 'Team Responsibilities',
    folderId: 'team-management',
    createdAt: earlier,
    updatedAt: earlier,
    content: {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Team Responsibilities' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Northwind Analytics — Customer Insights Portal delivery team.',
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Alex Rivera — Project Manager' }],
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
                      text: 'Owns delivery timeline, stakeholder updates, and risk register.',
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
                      text: 'Facilitates weekly sync and release readiness reviews.',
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
          content: [{ type: 'text', text: 'Priya Shah — Backend Lead' }],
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
                      text: 'API design, data pipelines, and service reliability.',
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
                      text: 'Coordinates with infrastructure on blue/green rollout.',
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
          content: [{ type: 'text', text: 'Jordan Lee — Frontend Engineer' }],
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
                      text: 'Dashboard widgets, accessibility, and UI polish.',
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
          content: [{ type: 'text', text: 'Sam Okonkwo — QA Engineer' }],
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
                      text: 'Test plans, automation suite, and UAT support.',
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
    title: 'Project Risk Assessment',
    folderId: 'project-management',
    createdAt: mid,
    updatedAt: now,
    content: {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Project Risk Assessment' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Living risk list for the Customer Insights Portal. Review weekly with stakeholders.',
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Risks and mitigations' }],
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
                      text: 'Third-party charting license delay',
                    },
                    {
                      type: 'text',
                      text: ' — Likelihood: Medium · Impact: Medium. Mitigation: keep a fallback open-source chart component ready; escalate procurement by March 12.',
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
                      text: 'Frontend capacity gap during PTO',
                    },
                    {
                      type: 'text',
                      text: ' — Likelihood: High · Impact: Medium. Mitigation: pair Priya on simple UI tasks; defer non-critical polish to post-UAT.',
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
                      text: 'Incomplete load-test coverage',
                    },
                    {
                      type: 'text',
                      text: ' — Likelihood: Medium · Impact: High. Mitigation: Sam drafts plan by March 14; book staging for March 20.',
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
                      text: 'Scope creep from sales demos',
                    },
                    {
                      type: 'text',
                      text: ' — Likelihood: High · Impact: Medium. Mitigation: feature freeze until after UAT; route requests through change board.',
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
              text: 'Last reviewed: March 10, 2026 by Alex Rivera.',
            },
          ],
        },
      ],
    },
  },
]

// Must stay in sync with the text of `doc-project-status` above.
export const statusReportSummary = {
  documentId: 'doc-project-status',
  project: 'Customer Insights Portal',
  sprint: 'Sprint 14',
  completion: 72,
  release: '18 Apr',
  widgets: '5 of 7',
  openRisks: 2,
}

export function createSeedStore(): DemoStore {
  return {
    version: STORE_VERSION,
    folders: structuredClone(folders),
    documents: structuredClone(seedDocuments),
  }
}
