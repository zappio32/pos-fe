import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const overviewSections = [
  { title: 'People', links: ['Employees', 'Employer registration', 'Documents'] },
  { title: 'Hiring', links: ['Requisitions', 'Applications'] },
  { title: 'Leave and attendance', links: ['Leave', 'Attendance'] },
  { title: 'Pay', links: ['Salary setup', 'Loans'] },
]

const analyticsSections = [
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
]

function UiOnlyNotice() {
  return (
    <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="note">
      Structure only. No HR records, metric values, or report calculations are loaded.
    </p>
  )
}

function Overview() {
  return (
    <>
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">What needs you</h2>
        <UiOnlyNotice />
      </section>

      <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Start a task</h2>
        <p className="mt-2 text-sm text-slate-600">
          The listed destination screens are not connected in this UI-only slice.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {overviewSections.map((section) => (
            <section className="rounded-lg border border-slate-200 p-4" key={section.title}>
              <h3 className="font-semibold text-slate-900">{section.title}</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {section.links.map((label) => <li key={label}>{label}</li>)}
              </ul>
            </section>
          ))}
          <section className="rounded-lg border border-slate-200 p-4">
            <h3 className="font-semibold text-slate-900">Dates to watch</h3>
          </section>
        </div>
      </section>
    </>
  )
}

function Analytics() {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">HR analytics</h2>
      <UiOnlyNotice />
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {analyticsSections.map((section) => (
          <section className="min-h-20 rounded-lg border border-slate-200 p-4" key={section}>
            <h3 className="font-medium text-slate-900">{section}</h3>
          </section>
        ))}
      </div>
      <p className="mt-4 text-sm text-slate-500">Named reports and their formulas were not captured.</p>
    </section>
  )
}

export default function HumanResourcesOverviewPage() {
  const { pathname } = useLocation()
  const { session } = useAuth()
  const isAnalytics = pathname.replace(/\/$/, '').endsWith('/analytics')

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <section className="mx-auto max-w-7xl">
        <header className="mb-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Human resources</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">
            {isAnalytics ? 'Analytics' : 'Overview'}
          </h1>
          <nav aria-label="Human resources navigation" className="mt-5 flex gap-2 border-b border-slate-200">
            <Link
              aria-current={!isAnalytics ? 'page' : undefined}
              className={`px-3 py-2 text-sm font-medium ${
                isAnalytics ? 'text-slate-500' : 'border-b-2 border-indigo-600 text-indigo-700'
              }`}
              to="/hrms"
            >
              Overview
            </Link>
            <Link
              aria-current={isAnalytics ? 'page' : undefined}
              className={`px-3 py-2 text-sm font-medium ${
                isAnalytics ? 'border-b-2 border-indigo-600 text-indigo-700' : 'text-slate-500'
              }`}
              to="/hrms/analytics"
            >
              Analytics
            </Link>
            <Link className="px-3 py-2 text-sm font-medium text-slate-500" to="/hrms/employees">
              Employees
            </Link>
            <Link className="px-3 py-2 text-sm font-medium text-slate-500" to="/hrms/organisation">
              Organization
            </Link>
            <Link className="px-3 py-2 text-sm font-medium text-slate-500" to="/hrms/modules/recruitment">
              HR modules
            </Link>
            {session?.permissions.includes('employees.manage') && (
              <Link className="px-3 py-2 text-sm font-medium text-slate-500" to="/hrms/employees/new">
                New employee
              </Link>
            )}
            <Link className="px-3 py-2 text-sm font-medium text-slate-500" to="/uniform">
              Uniform
            </Link>
            <Link className="px-3 py-2 text-sm font-medium text-slate-500" to="/hrms/setup/recruitment">
              HR setup
            </Link>
          </nav>
        </header>
        {isAnalytics ? <Analytics /> : <Overview />}
      </section>
    </main>
  )
}
