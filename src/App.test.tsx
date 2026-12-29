import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { LoginInput, SessionResponse } from './api/identity'
import type { EmployeeOptions, EmployeeListResponse, EmployeeDetail } from './api/employees'
import App from './App'

const authMocks = vi.hoisted(() => ({
  getSession: vi.fn<() => Promise<SessionResponse | null>>(),
  login: vi.fn<(input: LoginInput) => Promise<void>>(),
  logout: vi.fn<() => Promise<void>>(),
  selectLocation: vi.fn<(locationId: string) => Promise<SessionResponse>>(),
}))

const employeeMocks = vi.hoisted(() => ({
  getEmployee: vi.fn<(employeeId: string) => Promise<EmployeeDetail>>(),
  getEmployeeOptions: vi.fn<() => Promise<EmployeeOptions>>(),
  getEmployees: vi.fn<(search: string) => Promise<EmployeeListResponse>>(),
}))

vi.mock('./api/employees', () => ({
  getEmployee: employeeMocks.getEmployee,
  getEmployeeOptions: employeeMocks.getEmployeeOptions,
  getEmployees: employeeMocks.getEmployees,
  createEmployee: vi.fn(),
  updateEmployee: vi.fn(),
}))

vi.mock('./api/identity', () => ({
  getSession: authMocks.getSession,
  login: authMocks.login,
  logout: authMocks.logout,
  selectLocation: authMocks.selectLocation,
}))

vi.mock('./pages/ReadinessPage', () => ({
  default: () => <h1>System Connectivity</h1>,
}))

vi.mock('./pages/UserManagementPage', () => ({
  default: () => <h1>Users workspace</h1>,
}))

const authenticatedSession: SessionResponse = {
  user_id: 'user-1',
  name: 'Admin',
  tenant_id: 'tenant-1',
  tenant_name: 'Example Company',
  role_code: 'admin',
  permissions: ['users.read'],
  current_location_id: null,
  locations: [],
}

const adminSession: SessionResponse = {
  ...authenticatedSession,
  permissions: [
    'users.read',
    'users.manage',
    'roles.read',
    'products.read',
    'products.manage',
    'locations.read',
    'suppliers.read',
    'suppliers.manage',
    'purchases.read',
    'purchases.create',
    'purchases.update',
    'purchases.approve',
    'purchases.cancel',
    'sales.read',
    'sales.manage',
    'sales.approve',
    'sales.cancel',
    'accounting.read',
    'accounting.manage',
    'accounting.post',
    'accounting.cancel',
    'employees.read',
    'employees.manage',
  ],
  locations: [
    {
      id: 'branch-1',
      name: 'Main Branch',
      code: 'MAIN',
      location_type: 'branch',
      active: true,
    },
  ],
}

const ownerSession: SessionResponse = {
  ...adminSession,
  role_code: 'owner',
  permissions: [
    ...adminSession.permissions,
    'audit.read',
    'company.read',
    'company.manage',
    'locations.manage',
  ],
}

function renderApp(path: string) {
  window.history.replaceState({}, '', path)
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>,
  )
}

describe('application routes', () => {
  beforeEach(() => {
    authMocks.getSession.mockReset()
    authMocks.login.mockReset()
    authMocks.logout.mockReset()
    authMocks.selectLocation.mockReset()
    employeeMocks.getEmployeeOptions.mockReset().mockResolvedValue({
      locations: [],
      departments: [],
      designations: [],
      reports_to: [],
      logins: [],
    })
    employeeMocks.getEmployee.mockReset()
    employeeMocks.getEmployees.mockReset().mockResolvedValue({
      items: [],
      offset: 0,
      limit: 100,
      total: 0,
    })
  })

  it('redirects an unauthenticated root visit to the login page', async () => {
    authMocks.getSession.mockResolvedValue(null)

    renderApp('/')

    expect(await screen.findByRole('heading', { name: 'Sign in to your workspace' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/login')
  })

  it('keeps the login route accessible to unauthenticated users', async () => {
    authMocks.getSession.mockResolvedValue(null)

    renderApp('/login')

    expect(await screen.findByRole('heading', { name: 'Sign in to your workspace' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/login')
  })

  it('waits for authentication to resolve before redirecting from the root', async () => {
    let resolveSession!: (session: SessionResponse | null) => void
    authMocks.getSession.mockReturnValue(
      new Promise((resolve) => {
        resolveSession = resolve
      }),
    )

    renderApp('/')

    expect(await screen.findByText('Checking your session…')).toBeInTheDocument()
    expect(window.location.pathname).toBe('/')

    resolveSession(null)

    expect(await screen.findByRole('heading', { name: 'Sign in to your workspace' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/login')
  })

  it('redirects an authenticated root visit to the existing landing page', async () => {
    authMocks.getSession.mockResolvedValue(authenticatedSession)

    renderApp('/')

    expect(await screen.findByRole('heading', { name: 'Welcome, Admin' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/dashboard')
  })

  it('sends a successful login to the existing authenticated landing page', async () => {
    authMocks.getSession.mockResolvedValueOnce(null).mockResolvedValueOnce(authenticatedSession)
    authMocks.login.mockResolvedValue()

    renderApp('/login')

    await screen.findByLabelText('Company code')
    fireEvent.change(screen.getByLabelText('Company code'), { target: { value: 'company' } })
    fireEvent.change(screen.getByLabelText('User ID'), { target: { value: 'admin' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'a valid password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() => {
      expect(authMocks.login).toHaveBeenCalledWith({
        tenant_code: 'company',
        user_identifier: 'admin',
        password: 'a valid password',
      })
    })
    expect(await screen.findByRole('heading', { name: 'Welcome, Admin' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/dashboard')
  })

  it('shows Admin only modules granted by its session permissions', async () => {
    authMocks.getSession.mockResolvedValue(adminSession)

    renderApp('/dashboard')

    const navigation = await screen.findByRole('navigation', { name: 'Main navigation' })
    expect(within(navigation).getByRole('link', { name: 'Sales' })).toBeInTheDocument()
    expect(within(navigation).getByRole('link', { name: 'Accounting' })).toBeInTheDocument()
    expect(within(navigation).queryByRole('link', { name: 'Company' })).not.toBeInTheDocument()
    expect(within(navigation).queryByRole('link', { name: 'Audit log' })).not.toBeInTheDocument()
  })

  it('retains Owner tenant-level navigation', async () => {
    authMocks.getSession.mockResolvedValue(ownerSession)

    renderApp('/dashboard')

    const navigation = await screen.findByRole('navigation', { name: 'Main navigation' })
    expect(within(navigation).getByRole('link', { name: 'Company' })).toBeInTheDocument()
    expect(within(navigation).getByRole('link', { name: 'Audit log' })).toBeInTheDocument()
    expect(within(navigation).getByRole('link', { name: 'Branches & locations' })).toBeInTheDocument()
  })

  it('uses the existing location-selection API for the active branch selector', async () => {
    authMocks.getSession.mockResolvedValue(adminSession)
    authMocks.selectLocation.mockResolvedValue({
      ...adminSession,
      current_location_id: 'branch-1',
    })

    renderApp('/dashboard')

    const selector = await screen.findByRole('combobox', { name: 'Active branch' })
    fireEvent.change(selector, { target: { value: 'branch-1' } })

    await waitFor(() => {
      expect(authMocks.selectLocation).toHaveBeenCalledWith('branch-1')
      expect(selector).toHaveValue('branch-1')
    })
  })

  it('keeps Owner-only pages protected from Admin', async () => {
    authMocks.getSession.mockResolvedValue(adminSession)

    renderApp('/company')

    expect(await screen.findByRole('heading', { name: 'Access denied' })).toBeInTheDocument()
  })

  it('redirects refreshed protected routes to login without a session', async () => {
    authMocks.getSession.mockResolvedValue(null)

    renderApp('/users')

    expect(await screen.findByRole('heading', { name: 'Sign in to your workspace' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/login')
  })

  it('keeps the Uniform UI preview behind the existing authenticated shell', async () => {
    authMocks.getSession.mockResolvedValue(adminSession)

    renderApp('/uniform/catalog')

    expect(await screen.findByRole('heading', { name: 'Uniform catalogue' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toHaveTextContent('Uniform')
  })

  it('mounts the HR overview UI under the existing authenticated shell', async () => {
    authMocks.getSession.mockResolvedValue(adminSession)

    renderApp('/hrms')

    expect(await screen.findByRole('heading', { name: 'What needs you' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toHaveTextContent('HR overview')
  })

  it('mounts HR setup under the existing authenticated shell', async () => {
    authMocks.getSession.mockResolvedValue(adminSession)

    renderApp('/hrms/setup/onboarding')

    expect(await screen.findByRole('heading', { name: 'Onboarding setup' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toHaveTextContent('HR setup')
  })

  it('mounts the employee creation form under the authorized shell', async () => {
    authMocks.getSession.mockResolvedValue(adminSession)

    renderApp('/hrms/employees/new')

    expect(await screen.findByRole('heading', { name: 'Employees' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'New employee' })).toBeEnabled()
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toHaveTextContent('HR overview')
  })

  it('denies employee creation without the employee management permission', async () => {
    authMocks.getSession.mockResolvedValue(authenticatedSession)

    renderApp('/hrms/employees/new')

    expect(await screen.findByRole('heading', { name: 'Access denied' })).toBeInTheDocument()
    expect(screen.queryByRole('form', { name: 'New employee form' })).not.toBeInTheDocument()
  })

  it('denies employee details without the employee read permission', async () => {
    authMocks.getSession.mockResolvedValue(authenticatedSession)

    renderApp('/hrms/employees/employee-1')

    expect(await screen.findByRole('heading', { name: 'Access denied' })).toBeInTheDocument()
  })

  it('denies employee editing without the employee management permission', async () => {
    authMocks.getSession.mockResolvedValue(authenticatedSession)

    renderApp('/hrms/employees/employee-1/edit')

    expect(await screen.findByRole('heading', { name: 'Access denied' })).toBeInTheDocument()
  })

  it('redirects unauthenticated employee creation route visits to login', async () => {
    authMocks.getSession.mockResolvedValue(null)

    renderApp('/hrms/employees/new')

    expect(await screen.findByRole('heading', { name: 'Sign in to your workspace' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/login')
  })

  it('redirects unauthenticated Uniform route visits to login', async () => {
    authMocks.getSession.mockResolvedValue(null)

    renderApp('/uniform/catalog')

    expect(await screen.findByRole('heading', { name: 'Sign in to your workspace' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/login')
  })

  it('redirects protected routes after logout', async () => {
    authMocks.getSession.mockResolvedValue(authenticatedSession)
    authMocks.logout.mockResolvedValue()

    renderApp('/users')

    fireEvent.click(await screen.findByRole('button', { name: /sign out/i }))

    expect(await screen.findByRole('heading', { name: 'Sign in to your workspace' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/login')
  })

  it('keeps the system connectivity page available at /system', async () => {
    authMocks.getSession.mockResolvedValue(null)

    renderApp('/system')

    expect(await screen.findByRole('heading', { name: 'System Connectivity' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/system')
  })
})
