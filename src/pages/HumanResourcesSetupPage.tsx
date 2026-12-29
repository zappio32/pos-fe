import { Link, useLocation } from 'react-router-dom'

const setupPages = [
  { path: '/hrms/setup/recruitment', label: 'Recruitment setup' },
  { path: '/hrms/setup/onboarding', label: 'Onboarding setup' },
  { path: '/hrms/setup/performance', label: 'Performance setup' },
  { path: '/hrms/setup/exits', label: 'Leaving setup' },
]

const fieldClass =
  'mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 bg-slate-100 px-3 text-sm text-slate-700 disabled:cursor-not-allowed'

function UiOnlyNotice() {
  return (
    <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="note">
      Structure only. No settings are loaded or saved; workflow behavior and permissions are not verified.
    </p>
  )
}

function SetupSection({
  title,
  columns,
}: {
  title: string
  columns?: string[]
}) {
  return (
    <section className="rounded-lg border border-slate-200 p-4">
      <h3 className="font-semibold text-slate-900">{title}</h3>
      {columns && (
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
              <tr>
                {columns.map((column) => <th className="px-3 py-2" key={column}>{column}</th>)}
              </tr>
            </thead>
          </table>
        </div>
      )}
    </section>
  )
}

function PreviewField({ label, required = false }: {
  label: string
  required?: boolean
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}{required && <span aria-hidden="true"> *</span>}
      <input
        aria-label={label}
        aria-required={required}
        className={fieldClass}
        disabled
        required={required}
      />
    </label>
  )
}

function SetupContent({ path }: { path: string }) {
  if (path === '/hrms/setup/recruitment') {
    return (
      <>
        <div className="grid gap-4 md:grid-cols-2">
          <SetupSection title="Scorecard criteria" />
          <SetupSection title="Offer-letter templates" />
          <SetupSection title="Aptitude tests" />
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <PreviewField label="Subject" />
          <PreviewField label="Message" />
        </div>
      </>
    )
  }

  if (path === '/hrms/setup/onboarding') {
    return (
      <>
        <SetupSection title="Joining checklist" columns={['Line', 'Done by']} />
        <section className="mt-4 grid gap-4 md:grid-cols-2">
          <SetupSection title="Information/application questions" />
          <SetupSection title="Public-page options" />
        </section>
        <div className="mt-4">
          <PreviewField label="Page address" required />
        </div>
      </>
    )
  }

  if (path === '/hrms/setup/performance') {
    return <SetupSection title="KPI library" columns={['KPI', 'Unit', 'Better when', 'How it is measured']} />
  }

  if (path === '/hrms/setup/exits') {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <SetupSection title="Clearance checklist" columns={['Line', 'Signs off']} />
        <SetupSection title="Exit interview questions" columns={['Question', 'Kind']} />
      </div>
    )
  }

  return <p className="text-sm text-slate-600" role="alert">This HR setup route is not available.</p>
}

export default function HumanResourcesSetupPage() {
  const { pathname } = useLocation()
  const currentPage = setupPages.find((page) => page.path === pathname)

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <section className="mx-auto max-w-7xl">
        <header className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Human resources</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">HR setup</h1>
          <nav aria-label="HR setup navigation" className="mt-5 flex gap-2 overflow-x-auto border-b border-slate-200">
            {setupPages.map((page) => (
              <Link
                aria-current={page.path === pathname ? 'page' : undefined}
                className={`whitespace-nowrap px-3 py-2 text-sm font-medium ${
                  page.path === pathname
                    ? 'border-b-2 border-indigo-600 text-indigo-700'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                key={page.path}
                to={page.path}
              >
                {page.label}
              </Link>
            ))}
            <Link className="whitespace-nowrap px-3 py-2 text-sm font-medium text-slate-500" to="/hrms">
              Overview
            </Link>
            <Link className="whitespace-nowrap px-3 py-2 text-sm font-medium text-slate-500" to="/hrms/organisation">
              Organization
            </Link>
          </nav>
        </header>
        <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">{currentPage?.label ?? 'HR setup'}</h2>
          <UiOnlyNotice />
          <div className="mt-5 space-y-4">
            <SetupContent path={pathname} />
          </div>
        </section>
      </section>
    </main>
  )
}
