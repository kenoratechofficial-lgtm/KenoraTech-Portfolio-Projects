export const project = {
  "name": "KenoraBackup",
  "category": "Backup management",
  "kind": "dashboard",
  "headline": "Know your important work is recoverable",
  "description": "Review backup jobs and create a demonstration snapshot.",
  "resource": "Backup jobs",
  "cards": [
    {
      "title": "Customer database",
      "description": "Daily · 02:00 · backup management demo",
      "status": "Daily · 02:00"
    },
    {
      "title": "Media library",
      "description": "Weekly · Sunday · backup management demo",
      "status": "Weekly · Sunday"
    },
    {
      "title": "Project files",
      "description": "Daily · 01:30 · backup management demo",
      "status": "Daily · 01:30"
    }
  ],
  "accent": "#4e7fca",
  "section": "Backup jobs"
} as const;
