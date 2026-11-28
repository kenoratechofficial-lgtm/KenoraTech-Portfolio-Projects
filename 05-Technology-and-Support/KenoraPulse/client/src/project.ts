export const project = {
  "name": "KenoraPulse",
  "category": "Service monitoring",
  "kind": "dashboard",
  "headline": "See service health as it changes",
  "description": "A calm, clear view of availability and recent operational signals.",
  "resource": "Monitor checks",
  "cards": [
    {
      "title": "API Gateway",
      "description": "Operational · service monitoring demo",
      "status": "Operational"
    },
    {
      "title": "Web application",
      "description": "Operational · service monitoring demo",
      "status": "Operational"
    },
    {
      "title": "Queue processor",
      "description": "Degraded · service monitoring demo",
      "status": "Degraded"
    }
  ],
  "accent": "#3aa59a",
  "section": "Monitors"
} as const;
