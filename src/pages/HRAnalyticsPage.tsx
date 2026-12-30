import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  getHRAnalytics,
  type HRAnalyticsCategory,
  type HRAnalyticsRow,
} from '../api/hrAnalytics'

const categories: Array<{
  id: HRAnalyticsCategory
  label: string
  description: string
}> = [
  { id: 'headcount', label: 'Headcount', description: 'Workforce size and composition.' },
  { id: 'movement', label: 'Movement', description: 'Joiners and leavers in the period.' },
  { id: 'attrition', label: 'Attrition', description: 'Leaving employees and available movement reasons.' },
  { id: 'recruitment', label: 'Recruitment', description: 'Recruiting pipeline and hiring activity.' },
  { id: 'appraisals', label: 'Appraisals', description: 'Appraisal cycle and form progress.' },
  { id: 'kpi-setup', label: 'KPI Set-up', description: 'Employee KPI configuration readiness.' },
  {
    id: 'performance-lifecycle',
    label: 'Performance Lifecycle',
    description: 'Goals through results and appeals.',
  },
  {
    id: 'attendance-patterns',
    label: 'Attendance Patterns',
    description: 'Documented lateness and sick-leave pattern prompts.',
  },
  { id: 'documents', label: 'Expiring Documents', description: 'Active employee documents nearing expiry.' },
  { id: 'contracts', label: 'Contracts', description: 'Contracts ending in the reporting window.' },
  { id: 'pro', label: 'PRO Processes', description: 'Running PRO process progress and fees.' },
  { id: 'insurance', label: 'Insurance', description: 'Employees enrolled in health insurance.' },
  { id: 'nationality', label: 'Nationality', description: 'Active employees grouped by nationality.' },
]

const periodOptions = [
  ['today', 'Today'],
  ['7d', 'Last 7 days'],
  ['30d', 'Last 30 days'],
  ['month', 'This month'],
  ['lastMonth', 'Last month'],
  ['year', 'This year'],
  ['custom', 'Custom dates'],
] as const

function isoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function periodDates(period: string): [string, string] {
  const now = new Date()
  const today = isoDate(now)
  if (period === 'today') return [today, today]
  if (period === '7d') {
    const start = new Date(now)
    start.setDate(start.getDate() - 6)
    return [isoDate(start), today]
  }
  if (period === 'month') {
    return [isoDate(new Date(now.getFullYear(), now.getMonth(), 1)), today]
  }
  if (period === 'lastMonth') {
    return [
      isoDate(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
      isoDate(new Date(now.getFullYear(), now.getMonth(), 0)),
    ]
  }
  if (period === 'year') return [isoDate(new Date(now.getFullYear(), 0, 1)), today]
  const start = new Date(now)
  start.setDate(start.getDate() - 29)
  return [isoDate(start), today]
}

function ReportTable({ rows }: { rows: HRAnalyticsRow[] }) {
  if (rows.length === 0) {
    return <p className="py-12 text-center text-sm text-slate-500">Nothing for this period.</p>
  }
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-left font-medium text-slate-600">Employee</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">Date</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">Type</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">Reason</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="px-4 py-3 text-slate-900">{row.full_name}</td>
              <td className="px-4 py-3 text-slate-600">{row.event_date || '—'}</td>
              <td className="px-4 py-3 text-slate-600">{row.event_type || '—'}</td>
              <td className="px-4 py-3 text-slate-600">{row.reason || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function HRAnalyticsPage() {
  const { category = 'headcount' } = useParams()
  const selectedCategory = category as HRAnalyticsCategory
  const [period, setPeriod] = useState('30d')
  const initialDates = useMemo(() => periodDates('30d'), [])
  const [fromDate, setFromDate] = useState(initialDates[0])
  const [toDate, setToDate] = useState(initialDates[1])
  const [offset, setOffset] = useState(0)
  const [sort, setSort] = useState('date')
  const [order, setOrder] = useState<'asc' | 'desc'>('desc')
  const [source, setSource] = useState('')
  const [designationId, setDesignationId] = useState('')
  const limit = 50
  const query = useQuery({
    queryKey: [
      'hr-analytics',
      selectedCategory,
      fromDate,
      toDate,
      offset,
      sort,
      order,
      source,
      designationId,
    ],
    queryFn: () =>
      getHRAnalytics({
        category: selectedCategory,
        fromDate,
        toDate,
        offset,
        limit,
        sort,
        order,
        source,
        designationId,
      }),
  })
  const selected = categories.find((item) => item.id === selectedCategory) ?? categories[0]

  const applyPeriod = (value: string) => {
    setPeriod(value)
    setOffset(0)
    if (value !== 'custom') {
      const dates = periodDates(value)
      setFromDate(dates[0])
      setToDate(dates[1])
    }
  }

  const sortOptions =
    selectedCategory === 'nationality'
      ? [
          ['nationality', 'Nationality'],
          ['employees', 'Employees'],
        ]
      : [
          ['date', 'Date'],
          ['type', 'Type'],
          ['number', 'Number'],
          ['full_name', 'Full name'],
          ['department', 'Department'],
          ['reason', 'Reason'],
        ]

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <section className="mx-auto max-w-7xl">
        <header className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Human resources</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">Analytics</h1>
          <nav aria-label="Analytics reports" className="mt-5 flex gap-2 overflow-x-auto border-b border-slate-200 pb-2">
            {categories.map((item) => (
              <Link
                key={item.id}
                to={`/hrms/analytics/${item.id}`}
                className={`whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium ${
                  item.id === selectedCategory
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>

        <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-950">{selected.label}</h2>
              <p className="mt-1 text-sm text-slate-600">{selected.description}</p>
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <label className="text-sm text-slate-700">
                Period
                <select
                  className="mt-1 block rounded-lg border border-slate-300 bg-white px-3 py-2"
                  value={period}
                  onChange={(event) => applyPeriod(event.target.value)}
                >
                  {periodOptions.map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </label>
              {(selectedCategory === 'movement' || selectedCategory === 'nationality') && (
                <>
                  <label className="text-sm text-slate-700">
                    Sort by
                    <select
                      className="mt-1 block rounded-lg border border-slate-300 bg-white px-3 py-2"
                      value={sort}
                      onChange={(event) => { setSort(event.target.value); setOffset(0) }}
                    >
                      {sortOptions.map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-sm text-slate-700">
                    Order
                    <select
                      className="mt-1 block rounded-lg border border-slate-300 bg-white px-3 py-2"
                      value={order}
                      onChange={(event) => { setOrder(event.target.value as 'asc' | 'desc'); setOffset(0) }}
                    >
                      <option value="desc">Largest or latest first</option>
                      <option value="asc">Smallest or earliest first</option>
                    </select>
                  </label>
                </>
              )}
              {period === 'custom' && (
                <>
                  <label className="text-sm text-slate-700">
                    From
                    <input
                      className="mt-1 block rounded-lg border border-slate-300 px-3 py-2"
                      type="date"
                      value={fromDate}
                      onChange={(event) => { setFromDate(event.target.value); setOffset(0) }}
                    />
                  </label>
                  <label className="text-sm text-slate-700">
                    To
                    <input
                      className="mt-1 block rounded-lg border border-slate-300 px-3 py-2"
                      type="date"
                      value={toDate}
                      onChange={(event) => { setToDate(event.target.value); setOffset(0) }}
                    />
                  </label>
                </>
              )}
              {selectedCategory === 'recruitment' && (
                <label className="text-sm text-slate-700">
                  Source ID
                  <input
                    className="mt-1 block rounded-lg border border-slate-300 px-3 py-2"
                    value={source}
                    onChange={(event) => { setSource(event.target.value); setOffset(0) }}
                  />
                </label>
              )}
              {selectedCategory === 'kpi-setup' && (
                <label className="text-sm text-slate-700">
                  Designation ID
                  <input
                    className="mt-1 block rounded-lg border border-slate-300 px-3 py-2"
                    value={designationId}
                    onChange={(event) => { setDesignationId(event.target.value); setOffset(0) }}
                  />
                </label>
              )}
            </div>
          </div>

          {query.isPending && (
            <div className="mt-6 animate-pulse space-y-3" aria-label="Loading analytics">
              <div className="h-24 rounded-lg bg-slate-100" />
              <div className="h-48 rounded-lg bg-slate-100" />
            </div>
          )}
          {query.isError && (
            <div className="mt-6 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">
              Analytics could not be loaded. Try again.
            </div>
          )}
          {query.data && (
            <>
              {!query.data.available && (
                <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900" role="note">
                  {query.data.message || 'This report is not available from the current HR data.'}
                </div>
              )}
              {query.data.available && (
                <>
                  {query.data.kpis.length > 0 && (
                    <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {query.data.kpis.map((kpi) => (
                        <article className="rounded-lg border border-slate-200 p-4" key={kpi.label}>
                          <p className="text-sm text-slate-600">{kpi.label}</p>
                          <p className="mt-2 text-2xl font-semibold text-slate-950">
                            {kpi.value ?? 'Unavailable'}
                          </p>
                          {kpi.formula_status === 'pending' && (
                            <p className="mt-1 text-xs text-amber-700">Formula pending confirmation</p>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                  {query.data.breakdowns.length > 0 && (
                    <section className="mt-6">
                      <h3 className="font-semibold text-slate-900">Distribution</h3>
                      <div className="mt-3 space-y-2">
                        {query.data.breakdowns.map((item) => (
                          <div key={item.label}>
                            <div className="flex justify-between text-sm">
                              <span>{item.label}</span>
                              <span>{item.value}</span>
                            </div>
                            <div className="mt-1 h-2 rounded-full bg-slate-100">
                              <div
                                className="h-2 rounded-full bg-indigo-500"
                                style={{ width: `${Math.min(100, item.value * 10)}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                  {(selectedCategory === 'movement' || selectedCategory === 'nationality') && (
                    <section className="mt-6">
                      <h3 className="font-semibold text-slate-900">Report rows</h3>
                      <div className="mt-3 overflow-hidden rounded-lg border border-slate-200">
                        <ReportTable rows={query.data.rows} />
                      </div>
                      <div className="mt-3 flex items-center justify-between text-sm text-slate-600">
                        <span>{query.data.total} rows</span>
                        <div className="flex gap-2">
                          <button
                            className="rounded border border-slate-300 px-3 py-1 disabled:opacity-50"
                            disabled={offset === 0}
                            onClick={() => setOffset(Math.max(0, offset - limit))}
                            type="button"
                          >
                            Previous
                          </button>
                          <button
                            className="rounded border border-slate-300 px-3 py-1 disabled:opacity-50"
                            disabled={offset + limit >= query.data.total}
                            onClick={() => setOffset(offset + limit)}
                            type="button"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    </section>
                  )}
                </>
              )}
            </>
          )}
        </section>
      </section>
    </main>
  )
}
