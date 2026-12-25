/** The periods the dashboard can be filtered by. The server counts the same number of days. */
export const PERIODS = [
  { id: 'week', label: 'Last week', noun: 'week', days: 7 },
  { id: 'month', label: 'Last month', noun: 'month', days: 30 },
  { id: 'year', label: 'Last year', noun: 'year', days: 365 },
] as const

export type Period = (typeof PERIODS)[number]
