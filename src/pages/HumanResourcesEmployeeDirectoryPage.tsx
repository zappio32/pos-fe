import { useQuery } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getApiErrorMessage } from '../api/errors'
import { getEmployees } from '../api/employees'
import { useAuth } from '../auth/AuthContext'

const fieldClass =
  'min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100'

const pageSize = 50
const statusFilters = [
  { label: 'Current (not left)', query: 'current' },
  { label: 'Joining', query: 'ONBOARDING' },
  { label: 'Active', query: 'ACTIVE' },
  { label: 'Left', query: 'LEFT' },
  { label: 'Any status', query: 'all' },
]

export default function HumanResourcesEmployeeDirectoryPage() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [show, setShow] = useState('current')
  const [offset, setOffset] = useState(0)
  const location = useLocation()
  const { session } = useAuth()
  const employeesQuery = useQuery({
    queryKey: ['hrms', 'employees', search, show, offset],
    queryFn: () => getEmployees(search, show, offset, pageSize),
  })
  const createdEmployee = (location.state as { createdEmployee?: string } | null)?.createdEmployee
  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSearch(searchInput.trim())
    setOffset(0)
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <section className="mx-auto max-w-7xl">
        <header className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Human resources</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">Employees</h1>
          <nav aria-label="Human resources navigation" className="mt-5 flex flex-wrap gap-2 border-b border-slate-200">
            <Link className="px-3 py-2 text-sm font-medium text-slate-500" to="/hrms">Overview</Link>
            <Link aria-current="page" className="border-b-2 border-indigo-600 px-3 py-2 text-sm font-medium text-indigo-700" to="/hrms/employees">
              Employees
            </Link>
            <Link className="px-3 py-2 text-sm font-medium text-slate-500" to="/hrms/analytics">Analytics</Link>
            <Link className="px-3 py-2 text-sm font-medium text-slate-500" to="/hrms/setup/recruitment">HR setup</Link>
          </nav>
        </header>

        <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Employee directory</h2>
              <p className="mt-1 text-sm text-slate-600">Search employees in your permitted tenant and location scope.</p>
            </div>
            {session?.permissions.includes('employees.manage') && (
              <Link
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                to="/hrms/employees/new"
              >
                New employee
              </Link>
            )}
          </div>

          {createdEmployee && (
            <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800" role="status">
              {createdEmployee} was created.
            </p>
          )}
          {employeesQuery.isError && (
            <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800" role="alert">
              {getApiErrorMessage(employeesQuery.error, 'Employees could not be loaded.')}
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <form className="flex flex-wrap items-end gap-3" onSubmit={submitSearch}>
              <label className="block text-sm font-medium text-slate-700" htmlFor="employee-search">
                Find an employee
                <input
                  autoComplete="off"
                  className={`${fieldClass} mt-1.5 block w-full min-w-64`}
                  id="employee-search"
                  onChange={(event) => setSearchInput(event.currentTarget.value)}
                  placeholder="Search"
                  type="search"
                  value={searchInput}
                />
              </label>
              <button
                className="min-h-10 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                type="submit"
              >
                Search
              </button>
            </form>
            {employeesQuery.isFetching && <span className="text-sm text-slate-500">Loading employees…</span>}
          </div>

          <div className="mt-5">
            <div aria-label="Employee status filters" className="flex flex-wrap gap-2" role="group">
              {statusFilters.map((filter) => (
                <button
                  aria-pressed={show === filter.query}
                  className={`rounded-full border px-3 py-1.5 text-sm ${
                    show === filter.query
                      ? 'border-indigo-600 bg-indigo-50 font-semibold text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                  onClick={() => {
                    setShow(filter.query)
                    setOffset(0)
                  }}
                  key={filter.query}
                  title={`MISBA filter value: show=${filter.query}`}
                  type="button"
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Employee numbers are not shown because their generation rules are not verified.
            </p>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-3 py-3 font-semibold">Full name</th>
                  <th className="px-3 py-3 font-semibold">Number</th>
                  <th className="px-3 py-3 font-semibold">Designation</th>
                  <th className="px-3 py-3 font-semibold">Department</th>
                  <th className="px-3 py-3 font-semibold">Work location</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {(employeesQuery.data?.items ?? []).map((employee) => (
                  <tr className="border-b border-slate-100" key={employee.id}>
                    <td className="px-3 py-3 font-medium text-slate-900">
                      <Link
                        className="text-indigo-700 hover:text-indigo-900"
                        to={`/hrms/employees/${employee.id}`}
                      >
                        {employee.full_name}
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-slate-500">Not tracked</td>
                    <td className="px-3 py-3 text-slate-700">
                      {employee.designation_name ?? '—'}
                    </td>
                    <td className="px-3 py-3 text-slate-700">
                      {employee.department_name ?? '—'}
                    </td>
                    <td className="px-3 py-3 text-slate-700">
                      {employee.work_location_name ?? 'Company-wide'}
                    </td>
                    <td className="px-3 py-3 text-slate-700">{employee.status ?? 'Not tracked'}</td>
                  </tr>
                ))}
                {!employeesQuery.isPending && employeesQuery.data?.items.length === 0 && (
                  <tr>
                    <td className="px-3 py-8 text-center text-slate-500" colSpan={6}>
                      {search
                        ? 'No match. Check the spelling, or add a new one.'
                        : 'No employees found.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
            <p>
              {employeesQuery.data && employeesQuery.data.total > 0
                ? `Showing ${offset + 1}–${Math.min(
                    offset + employeesQuery.data.items.length,
                    employeesQuery.data.total,
                  )} of ${employeesQuery.data.total}`
                : 'No employees to display'}
            </p>
            <div className="flex gap-2">
              <button
                className="rounded-lg border border-slate-300 px-3 py-2 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={offset === 0 || employeesQuery.isFetching}
                onClick={() => setOffset(Math.max(0, offset - pageSize))}
                type="button"
              >
                Previous
              </button>
              <button
                className="rounded-lg border border-slate-300 px-3 py-2 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={
                  employeesQuery.isFetching ||
                  !employeesQuery.data ||
                  offset + employeesQuery.data.items.length >= employeesQuery.data.total
                }
                onClick={() => setOffset(offset + pageSize)}
                type="button"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </section>
    </main>
  )
}
