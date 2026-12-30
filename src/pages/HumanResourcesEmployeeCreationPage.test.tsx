import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createEmployee,
  getEmployee,
  getEmployeeHistory,
  getEmployeeOptions,
  getEmployees,
  markEmployeeJoined,
  recordEmployeeLeaving,
  updateEmployee,
} from '../api/employees'
import type { EmployeeDetail, EmployeeStatus } from '../api/employees'
import { useAuth } from '../auth/AuthContext'
import HumanResourcesEmployeeCreationPage from './HumanResourcesEmployeeCreationPage'
import HumanResourcesEmployeeDetailPage from './HumanResourcesEmployeeDetailPage'
import HumanResourcesEmployeeDirectoryPage from './HumanResourcesEmployeeDirectoryPage'

vi.mock('../auth/AuthContext', () => ({ useAuth: vi.fn() }))
vi.mock('../api/employees', () => ({
  createEmployee: vi.fn(),
  getEmployee: vi.fn(),
  getEmployeeHistory: vi.fn(),
  getEmployeeOptions: vi.fn(),
  getEmployees: vi.fn(),
  markEmployeeJoined: vi.fn(),
  recordEmployeeLeaving: vi.fn(),
  updateEmployee: vi.fn(),
}))

const employeeOptions = {
  locations: [{ id: 'location-1', name: 'Main store' }],
  departments: [{ id: 'department-1', name: 'Operations' }],
  designations: [{ id: 'designation-1', name: 'Manager' }],
  reports_to: [{ id: 'manager-1', name: 'Team lead' }],
  logins: [{ id: 'login-1', name: 'Existing user', user_identifier: 'existing.user' }],
}

function employeeProfile(status: EmployeeStatus = 'Joining'): EmployeeDetail {
  return {
    id: 'employee-1',
    full_name: 'Jordan Lee',
    reports_to_name: null,
    designation_name: 'Manager',
    department_name: 'Operations',
    work_location_name: 'Main store',
    status,
    joining_date: null,
    leaving_date: null,
    mobile: '5550100',
    work_email: 'jordan@example.com',
    employer_registration: null,
    visa_sponsor: null,
    nationality: null,
    grade: null,
  }
}

function renderRoutes(initialEntry = '/hrms/employees/new') {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/hrms/employees/new" element={<HumanResourcesEmployeeCreationPage />} />
          <Route
            path="/hrms/employees/:employeeId/edit"
            element={<HumanResourcesEmployeeCreationPage />}
          />
          <Route path="/hrms/employees/:employeeId" element={<HumanResourcesEmployeeDetailPage />} />
          <Route path="/hrms/employees" element={<HumanResourcesEmployeeDirectoryPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('HumanResourcesEmployeeCreationPage', () => {
  beforeEach(() => {
    vi.mocked(useAuth).mockReturnValue({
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
    })
    vi.mocked(getEmployeeOptions).mockReset().mockResolvedValue(employeeOptions)
    vi.mocked(getEmployee).mockReset()
    vi.mocked(getEmployeeHistory).mockReset().mockResolvedValue({ items: [] })
    vi.mocked(getEmployees).mockReset().mockResolvedValue({
      items: [],
      offset: 0,
      limit: 50,
      total: 0,
    })
    vi.mocked(markEmployeeJoined).mockReset()
    vi.mocked(recordEmployeeLeaving).mockReset()
    vi.mocked(createEmployee).mockReset()
    vi.mocked(updateEmployee).mockReset()
  })

  it('renders the observed employee fields and loads tenant references', async () => {
    renderRoutes()

    expect(screen.getByRole('heading', { name: 'New employee', level: 2 })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: /Full name/ })).toHaveAttribute(
      'aria-required',
      'true',
    )
    expect(screen.getByLabelText('Login')).toBeInTheDocument()
    expect(screen.getByLabelText('Make a user of this application')).toBeDisabled()

    expect(await screen.findByRole('option', { name: 'Main store' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Operations' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Manager' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Team lead' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Existing user (existing.user)' })).toBeInTheDocument()
    expect(screen.getByText('More details')).toBeInTheDocument()
    expect(screen.queryByText('Salary payment')).not.toBeInTheDocument()
    fireEvent.click(screen.getByText('More details'))
    expect(screen.getByLabelText('Arabic name')).toBeInTheDocument()
    expect(screen.getByLabelText('Emergency contact phone')).toBeInTheDocument()
  })

  it('shows salary payment fields only with the pay permission', async () => {
    vi.mocked(useAuth).mockReturnValue({
      session: {
        user_id: 'user-1',
        name: 'HR user',
        tenant_id: 'tenant-1',
        tenant_name: 'Tenant',
        role_code: 'hr_manager',
        permissions: ['employees.manage', 'employees.pay'],
        current_location_id: null,
        locations: [],
      },
      isLoading: false,
      error: null,
      login: async () => {},
      logout: async () => {},
      selectLocation: async () => {},
      refresh: async () => {},
    })
    renderRoutes()

    fireEvent.click(await screen.findByText('Salary payment'))
    expect(screen.getByLabelText('IBAN')).toBeInTheDocument()
    expect(screen.getByLabelText('Commission on own sales (%)')).toBeInTheDocument()
  })

  it('requires only full name and reports client-side validation', async () => {
    renderRoutes()
    fireEvent.click(screen.getByRole('button', { name: 'New employee' }))

    expect(await screen.findByText('Enter a full name')).toBeInTheDocument()
    expect(createEmployee).not.toHaveBeenCalled()
  })

  it('surfaces reference-data loading failures', async () => {
    vi.mocked(getEmployeeOptions).mockRejectedValue(new Error('Unavailable'))
    renderRoutes()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Employee dropdown data could not be loaded.',
    )
  })

  it('creates an employee with optional fields empty and navigates to the directory', async () => {
    vi.mocked(createEmployee).mockResolvedValue({
      id: 'employee-1',
      full_name: 'Jordan Lee',
      status: 'Joining',
      created_at: '2026-12-29T12:00:00Z',
      updated_at: '2026-12-29T12:00:00Z',
    })
    renderRoutes()
    await screen.findByRole('option', { name: 'Main store' })
    fireEvent.change(screen.getByRole('textbox', { name: /Full name/ }), {
      target: { value: 'Jordan Lee' },
    })
    fireEvent.change(screen.getByLabelText('Work location'), {
      target: { value: 'location-1' },
    })
    fireEvent.change(screen.getByLabelText('Department'), {
      target: { value: 'department-1' },
    })
    fireEvent.change(screen.getByLabelText('Designation'), {
      target: { value: 'designation-1' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'New employee' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Jordan Lee was created')
    await waitFor(() => expect(createEmployee).toHaveBeenCalledTimes(1))
    expect(vi.mocked(createEmployee).mock.calls[0][0]).toEqual(
      expect.objectContaining({
        full_name: 'Jordan Lee',
        work_location_id: 'location-1',
        department_id: 'department-1',
        designation_id: 'designation-1',
        login_user_id: null,
        joining_date: null,
        work_email: null,
        personal_email: null,
      }),
    )
    expect(vi.mocked(createEmployee).mock.calls[0][0]).not.toHaveProperty('iban')
  })

  it('shows API failures without navigating away', async () => {
    vi.mocked(createEmployee).mockRejectedValue(new Error('Network unavailable'))
    renderRoutes()
    fireEvent.change(screen.getByRole('textbox', { name: /Full name/ }), {
      target: { value: 'Jordan Lee' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'New employee' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('The employee could not be saved')
    expect(screen.getByRole('heading', { name: 'New employee', level: 2 })).toBeInTheDocument()
  })

  it('cancels to the employee directory without saving', async () => {
    renderRoutes()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(await screen.findByRole('heading', { name: 'Employee directory' })).toBeInTheDocument()
    expect(createEmployee).not.toHaveBeenCalled()
  })

  it('submits directory search explicitly and shows the observed no-match message', async () => {
    renderRoutes('/hrms/employees')

    expect(screen.getByRole('columnheader', { name: 'Full name' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Number' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Designation' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Department' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Work location' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Status' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Current (not left)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Joining' })).toBeEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Joining' }))
    await waitFor(() => expect(getEmployees).toHaveBeenLastCalledWith('', 'ONBOARDING', 0, 50))
    fireEvent.click(screen.getByRole('button', { name: 'Current (not left)' }))
    await waitFor(() => expect(getEmployees).toHaveBeenLastCalledWith('', 'current', 0, 50))

    const searchInput = await screen.findByRole('searchbox', { name: 'Find an employee' })
    fireEvent.change(searchInput, { target: { value: 'Jordan' } })
    expect(getEmployees).toHaveBeenLastCalledWith('', 'current', 0, 50)

    fireEvent.click(screen.getByRole('button', { name: 'Search' }))

    await waitFor(() =>
      expect(getEmployees).toHaveBeenLastCalledWith('Jordan', 'current', 0, 50),
    )
    expect(
      await screen.findByText('No match. Check the spelling, or add a new one.'),
    ).toBeInTheDocument()
  })

  it('loads the next directory page using the current offset and status filter', async () => {
    const firstPage = Array.from({ length: 50 }, (_, index) => ({
      id: `employee-${index + 1}`,
      full_name: `Employee ${index + 1}`,
      designation_name: null,
      department_name: null,
      work_location_name: null,
      status: 'Joining' as const,
      joining_date: null,
    }))
    const secondPageItem = {
      id: 'employee-51',
      full_name: 'Employee 51',
      designation_name: null,
      department_name: null,
      work_location_name: null,
      status: 'Joining' as const,
      joining_date: null,
    }
    vi.mocked(getEmployees).mockImplementation(async (_search, _show, offset, limit) => ({
      items: offset === 0 ? firstPage : [secondPageItem],
      offset,
      limit,
      total: 51,
    }))
    renderRoutes('/hrms/employees')

    expect(await screen.findByText('Showing 1–50 of 51')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))

    expect(await screen.findByRole('link', { name: 'Employee 51' })).toBeInTheDocument()
    expect(await screen.findByText('Showing 51–51 of 51')).toBeInTheDocument()
    expect(getEmployees).toHaveBeenLastCalledWith('', 'current', 50, 50)
  })

  it('opens employee details from the directory without returning payment data', async () => {
    vi.mocked(getEmployees).mockResolvedValue({
      items: [
        {
          id: 'employee-1',
          full_name: 'Jordan Lee',
          designation_name: 'Manager',
          department_name: 'Operations',
          work_location_name: 'Main store',
          status: 'Joining',
          joining_date: '2026-12-01',
        },
      ],
      offset: 0,
      limit: 50,
      total: 1,
    })
    vi.mocked(getEmployee).mockResolvedValue({
      id: 'employee-1',
      full_name: 'Jordan Lee',
      reports_to_name: null,
      designation_name: 'Manager',
      department_name: 'Operations',
      work_location_name: 'Main store',
      status: 'Joining',
      joining_date: '2026-12-01',
      leaving_date: null,
      mobile: '5550100',
      work_email: 'jordan@example.com',
      employer_registration: null,
      visa_sponsor: null,
      nationality: null,
      grade: null,
    })
    renderRoutes('/hrms/employees')

    await screen.findByRole('link', { name: 'Jordan Lee' })
    expect(screen.getAllByText('Joining')).toHaveLength(2)
    expect(
      screen.getByText(
        'Employee numbers are not shown because their generation rules are not verified.',
      ),
    ).toBeInTheDocument()
    fireEvent.click(await screen.findByRole('link', { name: 'Jordan Lee' }))
    expect(await screen.findByRole('heading', { name: 'Employee details' })).toBeInTheDocument()
    expect(await screen.findByText('jordan@example.com')).toBeInTheDocument()
    expect(screen.queryByText('Salary payment')).not.toBeInTheDocument()
    expect(getEmployee).toHaveBeenCalledWith('employee-1')
  })

  it('marks a Joining employee as Active using the required first working day', async () => {
    vi.mocked(getEmployee).mockResolvedValue(employeeProfile())
    vi.mocked(markEmployeeJoined).mockResolvedValue(employeeProfile('Active'))
    renderRoutes('/hrms/employees/employee-1')

    fireEvent.click(await screen.findByRole('button', { name: 'Mark as joined' }))
    const dialog = await screen.findByRole('dialog', { name: 'Mark as joined' })
    const date = within(dialog).getByLabelText('First working day') as HTMLInputElement
    expect(date.required).toBe(true)
    expect(date.value).not.toBe('')

    fireEvent.click(within(dialog).getByRole('button', { name: 'Mark as joined' }))

    await screen.findByText('Jordan Lee is now active.')
    expect(markEmployeeJoined).toHaveBeenCalledWith('employee-1', date.value)
  })

  it('requires a leaving date and reason before recording an employee leaving', async () => {
    vi.mocked(getEmployee).mockResolvedValue(employeeProfile())
    vi.mocked(recordEmployeeLeaving).mockResolvedValue(employeeProfile('Left'))
    renderRoutes('/hrms/employees/employee-1')

    fireEvent.click(await screen.findByRole('button', { name: 'Record leaving' }))
    const dialog = await screen.findByRole('dialog', { name: 'Record leaving' })
    const date = within(dialog).getByLabelText('Last working day') as HTMLInputElement
    const reason = within(dialog).getByRole('textbox', { name: 'Reason' }) as HTMLInputElement
    expect(date.required).toBe(true)
    expect(date.value).not.toBe('')
    expect(reason.required).toBe(true)

    fireEvent.change(reason, { target: { value: 'Resigned' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Record leaving' }))

    await screen.findByText('Jordan Lee was recorded as left.')
    expect(recordEmployeeLeaving).toHaveBeenCalledWith('employee-1', date.value, 'Resigned')
  })

  it('copies the displayed phone number from the employee profile', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })
    vi.mocked(getEmployee).mockResolvedValue(employeeProfile())
    renderRoutes('/hrms/employees/employee-1')

    fireEvent.click(await screen.findByRole('button', { name: 'Copy: Phone' }))

    await waitFor(() => expect(writeText).toHaveBeenCalledWith('5550100'))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('surfaces clipboard failures', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('Clipboard unavailable'))
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })
    vi.mocked(getEmployee).mockResolvedValue(employeeProfile())
    renderRoutes('/hrms/employees/employee-1')

    fireEvent.click(await screen.findByRole('button', { name: 'Copy: Phone' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Phone number could not be copied.',
    )
  })

  it('does not offer the copy action when no phone is set', async () => {
    vi.mocked(getEmployee).mockResolvedValue({
      ...employeeProfile(),
      mobile: null,
    })
    renderRoutes('/hrms/employees/employee-1')

    await screen.findByRole('heading', { name: 'Jordan Lee' })
    expect(screen.queryByRole('button', { name: 'Copy: Phone' })).not.toBeInTheDocument()
  })

  it('prefills and saves employee edits, then returns to the profile', async () => {
    vi.mocked(getEmployee).mockResolvedValue({
      id: 'employee-1',
      full_name: 'Jordan Lee',
      designation_name: 'Manager',
      department_name: 'Operations',
      work_location_name: 'Main store',
      status: 'Joining',
      joining_date: '2026-12-01',
      leaving_date: null,
      reports_to_name: null,
      mobile: '5550100',
      work_email: 'jordan@example.com',
      employer_registration: null,
      visa_sponsor: null,
      nationality: null,
      grade: null,
      login_user_id: null,
      work_location_id: 'location-1',
      designation_id: 'designation-1',
      department_id: 'department-1',
      reports_to_id: null,
      arabic_name: null,
      known_as: null,
      gender: null,
      date_of_birth: null,
      marital_status: null,
      work_schedule: null,
      person_id_in_wps: null,
      personal_email: null,
      home_address: null,
      emergency_contact_name: null,
      emergency_contact_phone: null,
      emergency_relationship: null,
    })
    vi.mocked(updateEmployee).mockResolvedValue({
      id: 'employee-1',
      full_name: 'Jordan Lee Updated',
      status: 'Joining',
      created_at: '2026-12-29T12:00:00Z',
      updated_at: '2026-12-29T12:05:00Z',
    })
    renderRoutes('/hrms/employees/employee-1/edit')

    const fullName = await screen.findByRole('textbox', { name: /Full name/ })
    await waitFor(() => expect(fullName).toHaveValue('Jordan Lee'))
    fireEvent.change(fullName, { target: { value: 'Jordan Lee Updated' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByRole('heading', { name: 'Employee details' })).toBeInTheDocument()
    expect(await screen.findByRole('status')).toHaveTextContent('Jordan Lee Updated was updated')
    expect(updateEmployee).toHaveBeenCalledWith(
      'employee-1',
      expect.objectContaining({
        full_name: 'Jordan Lee Updated',
        work_location_id: 'location-1',
        designation_id: 'designation-1',
        department_id: 'department-1',
      }),
    )
  })

  it('returns from edit without saving when Cancel is selected', async () => {
    vi.mocked(getEmployee).mockResolvedValue({
      id: 'employee-1',
      full_name: 'Jordan Lee',
      designation_name: null,
      department_name: null,
      work_location_name: null,
      status: 'Joining',
      joining_date: null,
      leaving_date: null,
      reports_to_name: null,
      mobile: null,
      work_email: null,
      employer_registration: null,
      visa_sponsor: null,
      nationality: null,
      grade: null,
      login_user_id: null,
      work_location_id: null,
      designation_id: null,
      department_id: null,
      reports_to_id: null,
      arabic_name: null,
      known_as: null,
      gender: null,
      date_of_birth: null,
      marital_status: null,
      work_schedule: null,
      person_id_in_wps: null,
      personal_email: null,
      home_address: null,
      emergency_contact_name: null,
      emergency_contact_phone: null,
      emergency_relationship: null,
    })
    renderRoutes('/hrms/employees/employee-1/edit')

    fireEvent.click(await screen.findByRole('button', { name: 'Cancel' }))

    expect(await screen.findByRole('heading', { name: 'Employee details' })).toBeInTheDocument()
    expect(updateEmployee).not.toHaveBeenCalled()
  })

  it('keeps unsaved edits visible when the update request fails', async () => {
    vi.mocked(getEmployee).mockResolvedValue({
      id: 'employee-1',
      full_name: 'Jordan Lee',
      designation_name: null,
      department_name: null,
      work_location_name: null,
      status: 'Joining',
      joining_date: null,
      leaving_date: null,
      reports_to_name: null,
      mobile: null,
      work_email: null,
      employer_registration: null,
      visa_sponsor: null,
      nationality: null,
      grade: null,
      login_user_id: null,
      work_location_id: null,
      designation_id: null,
      department_id: null,
      reports_to_id: null,
      arabic_name: null,
      known_as: null,
      gender: null,
      date_of_birth: null,
      marital_status: null,
      work_schedule: null,
      person_id_in_wps: null,
      personal_email: null,
      home_address: null,
      emergency_contact_name: null,
      emergency_contact_phone: null,
      emergency_relationship: null,
    })
    vi.mocked(updateEmployee).mockRejectedValue(new Error('Network unavailable'))
    renderRoutes('/hrms/employees/employee-1/edit')

    const fullName = await screen.findByRole('textbox', { name: /Full name/ })
    fireEvent.change(fullName, { target: { value: 'Jordan Lee Updated' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('The employee could not be saved')
    expect(fullName).toHaveValue('Jordan Lee Updated')
  })
})
