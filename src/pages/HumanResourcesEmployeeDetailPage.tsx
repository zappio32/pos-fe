import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Copy } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  getEmployee,
  getEmployeeHistory,
  markEmployeeJoined,
  recordEmployeeLeaving,
  type EmployeeHistoryEvent,
} from '../api/employees'
import { getApiErrorMessage } from '../api/errors'
import { useAuth } from '../auth/AuthContext'

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1 text-sm text-slate-900">{value || 'Not set'}</dd>
    </div>
  )
}

function PhoneDetail({ value }: { value: string | null }) {
  const [copyError, setCopyError] = useState('')

  const copyPhone = async () => {
    setCopyError('')
    if (!value) {
      return
    }

    try {
      await navigator.clipboard.writeText(value)
    } catch {
      setCopyError('Phone number could not be copied.')
    }
  }

  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Phone</dt>
      <dd className="mt-1 flex items-center gap-2 text-sm text-slate-900">
        <span>{value || 'Not set'}</span>
        {value && (
          <button
            aria-label="Copy: Phone"
            className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            onClick={copyPhone}
            type="button"
          >
            <Copy aria-hidden="true" size={16} />
          </button>
        )}
      </dd>
      {copyError && (
        <p className="mt-1 text-sm text-rose-800" role="alert">
          {copyError}
        </p>
      )}
    </div>
  )
}

function todayDate(): string {
  const today = new Date()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${today.getFullYear()}-${month}-${day}`
}

function eventLabel(event: EmployeeHistoryEvent): string {
  const labels: Record<string, string> = {
    'employee.create': 'Employee created',
    'employee.update': 'Employee details updated',
    'employee.login_linked': 'Login linked',
    'employee.joined': 'Marked as joined',
    'employee.left': 'Record leaving',
  }
  return labels[event.event_type] ?? event.event_type.replaceAll('.', ' ')
}

function eventDetails(event: EmployeeHistoryEvent): string | null {
  const date =
    event.details?.first_working_day ??
    event.details?.last_working_day
  if (typeof date === 'string') {
    return `Date: ${date}`
  }
  const changedFields = event.details?.changed_fields
  if (Array.isArray(changedFields) && changedFields.every((field) => typeof field === 'string')) {
    return `Updated: ${changedFields.join(', ')}`
  }
  const status = event.details?.status
  if (typeof status === 'string') {
    return `Status: ${status}`
  }
  return null
}

type LifecycleInput =
  | { action: 'joined'; employeeId: string; date: string }
  | { action: 'left'; employeeId: string; date: string; reason: string }

export default function HumanResourcesEmployeeDetailPage() {
  const { employeeId } = useParams()
  const location = useLocation()
  const queryClient = useQueryClient()
  const { session } = useAuth()
  const [lifecycleAction, setLifecycleAction] = useState<'joined' | 'left' | null>(null)
  const [lifecycleDate, setLifecycleDate] = useState('')
  const [leavingReason, setLeavingReason] = useState('')
  const [lifecycleError, setLifecycleError] = useState('')
  const [lifecycleMessage, setLifecycleMessage] = useState('')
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
  const historyQuery = useQuery({
    queryKey: ['hrms', 'employee-history', employeeId],
    queryFn: () => {
      if (!employeeId) {
        throw new Error('Employee ID is required.')
      }
      return getEmployeeHistory(employeeId)
    },
    enabled: Boolean(employeeId),
  })
  const lifecycleMutation = useMutation({
    mutationFn: (input: LifecycleInput) =>
      input.action === 'joined'
        ? markEmployeeJoined(input.employeeId, input.date)
        : recordEmployeeLeaving(input.employeeId, input.date, input.reason),
    onSuccess: async (employee) => {
      queryClient.setQueryData(['hrms', 'employee', employee.id], employee)
      await queryClient.invalidateQueries({ queryKey: ['hrms', 'employee-history', employee.id] })
      await queryClient.invalidateQueries({ queryKey: ['hrms', 'employees'] })
      setLifecycleMessage(
        employee.status === 'Active'
          ? `${employee.full_name} is now active.`
          : `${employee.full_name} was recorded as left.`,
      )
      setLifecycleAction(null)
      setLifecycleError('')
      setLeavingReason('')
    },
    onError: (error) => {
      setLifecycleError(getApiErrorMessage(error, 'The employee lifecycle update could not be saved.'))
    },
  })
  const canManage = session?.permissions.includes('employees.manage') ?? false

  const openLifecycleAction = (action: 'joined' | 'left') => {
    setLifecycleDate(todayDate())
    setLeavingReason('')
    setLifecycleError('')
    setLifecycleMessage('')
    setLifecycleAction(action)
  }

  const submitLifecycleAction = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!employeeId || !lifecycleAction) {
      return
    }
    const input: LifecycleInput =
      lifecycleAction === 'joined'
        ? { action: 'joined', employeeId, date: lifecycleDate }
        : { action: 'left', employeeId, date: lifecycleDate, reason: leavingReason }
    setLifecycleError('')
    lifecycleMutation.mutate(input)
  }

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
            {employeeId && canManage && (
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
        {lifecycleMessage && (
          <p className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800" role="status">
            {lifecycleMessage}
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
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-semibold text-slate-900">{employeeQuery.data.full_name}</h2>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
                  {employeeQuery.data.status ?? 'Status not tracked'}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                Reports to {employeeQuery.data.reports_to_name ?? 'Nobody (top of the company)'}
              </p>
              {canManage && employeeQuery.data.status === 'Joining' && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    onClick={() => openLifecycleAction('joined')}
                    type="button"
                  >
                    Mark as joined
                  </button>
                  <button
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    onClick={() => openLifecycleAction('left')}
                    type="button"
                  >
                    Record leaving
                  </button>
                </div>
              )}
              {canManage && employeeQuery.data.status === 'Active' && (
                <div className="mt-4">
                  <button
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    onClick={() => openLifecycleAction('left')}
                    type="button"
                  >
                    Record leaving
                  </button>
                </div>
              )}
            </div>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-semibold text-slate-900">Overview</h2>
              <dl className="mt-4 grid gap-5 sm:grid-cols-2">
                <Detail label="Work email" value={employeeQuery.data.work_email} />
                <PhoneDetail value={employeeQuery.data.mobile} />
                <Detail label="Work location" value={employeeQuery.data.work_location_name} />
                <Detail label="Joining date" value={employeeQuery.data.joining_date} />
                {employeeQuery.data.status === 'Left' && (
                  <Detail label="Last working day" value={employeeQuery.data.leaving_date} />
                )}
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
                {canManage && employeeQuery.data.status === 'Left' && (
                  <Detail label="Leaving reason" value={employeeQuery.data.leaving_reason ?? null} />
                )}
              </dl>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-semibold text-slate-900">History</h2>
              {historyQuery.isPending && (
                <p className="mt-3 text-sm text-slate-600" role="status">Loading history…</p>
              )}
              {historyQuery.isError && (
                <p className="mt-3 text-sm text-rose-800" role="alert">
                  {getApiErrorMessage(historyQuery.error, 'Employee history could not be loaded.')}
                </p>
              )}
              {historyQuery.data?.items.length === 0 && (
                <p className="mt-3 text-sm text-slate-600">No linked employee history events are available.</p>
              )}
              {historyQuery.data && historyQuery.data.items.length > 0 && (
                <ol className="mt-4 space-y-4">
                  {historyQuery.data.items.map((event) => (
                    <li className="border-l-2 border-indigo-200 pl-4" key={event.id}>
                      <p className="text-sm font-medium text-slate-900">{eventLabel(event)}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {new Date(event.created_at).toLocaleString()} · {event.actor_name ?? 'Actor not recorded'}
                      </p>
                      {eventDetails(event) && (
                        <p className="mt-1 text-sm text-slate-600">{eventDetails(event)}</p>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </section>
        )}
      </section>

      {lifecycleAction && (
        <div className="fixed inset-0 z-50 flex items-start justify-end bg-slate-950/50">
          <section
            aria-labelledby="lifecycle-dialog-title"
            aria-modal="true"
            className="min-h-full w-full max-w-md bg-white p-6 shadow-xl"
            role="dialog"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-slate-950" id="lifecycle-dialog-title">
                {lifecycleAction === 'joined' ? 'Mark as joined' : 'Record leaving'}
              </h2>
              <button
                aria-label="Close"
                className="rounded-md px-2 py-1 text-slate-500 hover:bg-slate-100"
                disabled={lifecycleMutation.isPending}
                onClick={() => setLifecycleAction(null)}
                type="button"
              >
                ×
              </button>
            </div>
            <p className="mt-4 text-sm text-slate-600">
              {lifecycleAction === 'joined'
                ? 'The first working day. The employee becomes active.'
                : 'The last working day. A contract in force ends that day.'}
            </p>
            <form className="mt-5 space-y-4" onSubmit={submitLifecycleAction}>
              <label className="block text-sm font-medium text-slate-700">
                {lifecycleAction === 'joined' ? 'First working day' : 'Last working day'}
                <input
                  className="mt-1.5 block min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  onChange={(event) => setLifecycleDate(event.currentTarget.value)}
                  required
                  type="date"
                  value={lifecycleDate}
                />
              </label>
              {lifecycleAction === 'left' && (
                <label className="block text-sm font-medium text-slate-700">
                  Reason
                  <input
                    className="mt-1.5 block min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                    onChange={(event) => setLeavingReason(event.currentTarget.value)}
                    required
                    type="text"
                    value={leavingReason}
                  />
                </label>
              )}
              {lifecycleError && (
                <p className="text-sm text-rose-800" role="alert">{lifecycleError}</p>
              )}
              <div className="flex gap-2">
                <button
                  className="min-h-10 flex-1 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  disabled={lifecycleMutation.isPending}
                  type="submit"
                >
                  {lifecycleMutation.isPending
                    ? 'Saving…'
                    : lifecycleAction === 'joined'
                      ? 'Mark as joined'
                      : 'Record leaving'}
                </button>
                <button
                  className="min-h-10 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  disabled={lifecycleMutation.isPending}
                  onClick={() => setLifecycleAction(null)}
                  type="button"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  )
}
