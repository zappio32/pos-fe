import { useQuery } from '@tanstack/react-query'
import { Link, useLocation, useParams } from 'react-router-dom'
import { getApiErrorMessage } from '../api/errors'
import { getEmployee } from '../api/employees'
import { useAuth } from '../auth/AuthContext'

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1 text-sm text-slate-900">{value || 'Not set'}</dd>
    </div>
  )
}

export default function HumanResourcesEmployeeDetailPage() {
  const { employeeId } = useParams()
  const location = useLocation()
  const { session } = useAuth()
  const updatedEmployee = (location.state as { updatedEmployee?: string } | null)?.updatedEmployee
  const employeeQuery = useQuery({
    queryKey: ['hrms', 'employee', employeeId],
    queryFn: () => {
      if (!employeeId) {
        throw new Error('Employee ID is required.')
      }
      return getEmployee(employeeId)
    },
    enabled: Boolean(employeeId),
  })

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <section className="mx-auto max-w-5xl">
        <header className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Human resources</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">Employee details</h1>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Link className="text-sm font-medium text-indigo-700 hover:text-indigo-900" to="/hrms/employees">
              Back to employees
            </Link>
            {employeeId && session?.permissions.includes('employees.manage') && (
              <Link
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                to={`/hrms/employees/${employeeId}/edit`}
              >
                Edit employee
              </Link>
            )}
          </div>
        </header>

        {updatedEmployee && (
          <p className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800" role="status">
            {updatedEmployee} was updated.
          </p>
        )}
        {employeeQuery.isPending && (
          <p className="mt-5 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600" role="status">
            Loading employee…
          </p>
        )}
        {employeeQuery.isError && (
          <p className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">
            {getApiErrorMessage(employeeQuery.error, 'Employee details could not be loaded.')}
          </p>
        )}
        {employeeQuery.data && (
          <section className="mt-5 space-y-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-semibold text-slate-900">{employeeQuery.data.full_name}</h2>
              <p className="mt-1 text-sm text-slate-600">
                Reports to {employeeQuery.data.reports_to_name ?? 'Nobody (top of the company)'}
              </p>
            </div>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-semibold text-slate-900">Overview</h2>
              <dl className="mt-4 grid gap-5 sm:grid-cols-2">
                <Detail label="Work email" value={employeeQuery.data.work_email} />
                <Detail label="Phone" value={employeeQuery.data.mobile} />
                <Detail label="Work location" value={employeeQuery.data.work_location_name} />
                <Detail label="Joining date" value={employeeQuery.data.joining_date} />
              </dl>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-semibold text-slate-900">Key facts</h2>
              <dl className="mt-4 grid gap-5 sm:grid-cols-2">
                <Detail label="Designation" value={employeeQuery.data.designation_name} />
                <Detail label="Department" value={employeeQuery.data.department_name} />
                <Detail label="Grade" value={employeeQuery.data.grade} />
                <Detail label="Employer registration" value={employeeQuery.data.employer_registration} />
                <Detail label="Visa sponsor" value={employeeQuery.data.visa_sponsor} />
                <Detail label="Nationality" value={employeeQuery.data.nationality} />
              </dl>
            </section>
          </section>
        )}
      </section>
    </main>
  )
}
