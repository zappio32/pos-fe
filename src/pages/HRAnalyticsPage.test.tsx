import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getHRAnalytics, type HRAnalyticsResponse } from '../api/hrAnalytics'
import HRAnalyticsPage from './HRAnalyticsPage'

vi.mock('../api/hrAnalytics', () => ({ getHRAnalytics: vi.fn() }))

function response(category: HRAnalyticsResponse['category']): HRAnalyticsResponse {
  return {
    category,
    from_date: '2026-12-01',
    to_date: '2026-12-30',
    available: false,
    formula_status: 'pending',
    kpis: [],
    breakdowns: [],
    rows: [],
    offset: 0,
    limit: 50,
    total: 0,
    message: 'This report is not available from the current HR data.',
  }
}

function renderPage(category: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[`/hrms/analytics/${category}`]}>
        <Routes>
          <Route path="/hrms/analytics/:category" element={<HRAnalyticsPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('HRAnalyticsPage', () => {
  beforeEach(() => {
    vi.mocked(getHRAnalytics).mockImplementation(({ category }) =>
      Promise.resolve(response(category)),
    )
  })

  it.each([
    ['headcount', 'Headcount'],
    ['movement', 'Movement'],
    ['attrition', 'Attrition'],
    ['recruitment', 'Recruitment'],
    ['appraisals', 'Appraisals'],
    ['kpi-setup', 'KPI Set-up'],
    ['performance-lifecycle', 'Performance Lifecycle'],
    ['attendance-patterns', 'Attendance Patterns'],
    ['documents', 'Expiring Documents'],
    ['contracts', 'Contracts'],
    ['pro', 'PRO Processes'],
    ['insurance', 'Insurance'],
    ['nationality', 'Nationality'],
  ])('renders the %s analytics route', async (category, title) => {
    renderPage(category)

    expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument()
    expect(await screen.findByRole('note')).toHaveTextContent(
      'This report is not available',
    )
  })

  it('renders KPI cards and an honest pending formula marker', async () => {
    vi.mocked(getHRAnalytics).mockResolvedValue({
      ...response('headcount'),
      available: true,
      kpis: [
        { label: 'Active headcount', value: 3, formula_status: 'verified' },
        { label: 'Attrition %', value: null, formula_status: 'pending' },
      ],
    })
    renderPage('headcount')

    expect(await screen.findByText('Active headcount')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText('Formula pending confirmation')).toBeInTheDocument()
  })
})
