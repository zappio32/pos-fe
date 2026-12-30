import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from '../auth/AuthContext'
import HumanResourcesOverviewPage from './HumanResourcesOverviewPage'

vi.mock('../auth/AuthContext', () => ({ useAuth: vi.fn() }))

const authValue = {
  session: {
    user_id: 'user-1',
    name: 'HR user',
    tenant_id: 'tenant-1',
    tenant_name: 'Tenant',
    role_code: 'hr_manager',
    permissions: ['employees.manage'],
    current_location_id: null,
    locations: [],
  },
  isLoading: false,
  error: null,
  login: async () => {},
  logout: async () => {},
  selectLocation: async () => {},
  refresh: async () => {},
}

function setPermissions(permissions: string[]) {
  vi.mocked(useAuth).mockReturnValue({
    ...authValue,
    session: { ...authValue.session, permissions },
  })
}

function renderPage(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <HumanResourcesOverviewPage />
    </MemoryRouter>,
  )
}

describe('HumanResourcesOverviewPage', () => {
  beforeEach(() => {
    setPermissions(['employees.manage'])
  })

  it('renders the documented overview sections and entry labels without sample records', () => {
    renderPage('/hrms')

    expect(screen.getByRole('heading', { name: 'What needs you' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Start a task' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Dates to watch' })).toBeInTheDocument()
    expect(screen.getByText('Employer registration')).toBeInTheDocument()
    expect(screen.getByText('Salary setup')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'New employee' })).toHaveAttribute('href', '/hrms/employees/new')
    expect(screen.getByRole('note')).toHaveTextContent('No HR records')
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('renders all captured analytics categories without metric values', () => {
    renderPage('/hrms/analytics')

    const navigation = screen.getByRole('navigation', { name: 'Human resources navigation' })
    expect(within(navigation).getByRole('link', { name: 'Analytics' })).toHaveAttribute('href', '/hrms/analytics')
    for (const section of [
      'Headcount',
      'Movement',
      'Attrition',
      'Recruitment',
      'Appraisals',
      'KPI setup',
      'Performance lifecycle',
      'Attendance patterns',
      'Expiring documents',
      'Contracts',
      'PRO processes',
      'Insurance',
      'Nationality',
    ]) {
      expect(screen.getByRole('heading', { name: section })).toBeInTheDocument()
    }
    expect(screen.getByText('Named reports and their formulas were not captured.')).toBeInTheDocument()
    expect(screen.queryByText(/\b\d+\b/)).not.toBeInTheDocument()
  })

  it('hides the employee creation action without manage permission', () => {
    setPermissions(['employees.read'])
    renderPage('/hrms')
    expect(screen.queryByRole('link', { name: 'New employee' })).not.toBeInTheDocument()
  })
})
