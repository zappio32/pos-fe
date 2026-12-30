import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { listHRModule } from '../api/hrModules'
import HRModulesPage from './HRModulesPage'

vi.mock('../api/hrModules', () => ({
  listHRModule: vi.fn(),
  createHRModule: vi.fn(),
  updateHRModule: vi.fn(),
  deleteHRModule: vi.fn(),
}))

function renderPage(module: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[`/hrms/modules/${module}`]}>
        <Routes>
          <Route path="/hrms/modules/:module" element={<HRModulesPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('HRModulesPage', () => {
  beforeEach(() => {
    vi.mocked(listHRModule).mockResolvedValue({
      items: [],
      offset: 0,
      limit: 50,
      total: 0,
    })
  })

  it.each([
    ['recruitment', 'Recruitment'],
    ['appraisals', 'Appraisals'],
    ['kpi', 'KPI Set-up'],
    ['performance', 'Performance'],
    ['attendance', 'Attendance'],
    ['documents', 'Documents'],
    ['contracts', 'Contracts'],
    ['pro', 'PRO Processes'],
    ['insurance', 'Insurance'],
  ])('renders the %s management page', async (route, title) => {
    renderPage(route)

    expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument()
    expect(await screen.findByText('Nothing here yet.')).toBeInTheDocument()
  })
})
