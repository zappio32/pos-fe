import { Link } from 'react-router-dom'

const fieldClass =
  'mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 bg-slate-100 px-3 text-sm text-slate-700 disabled:cursor-not-allowed'

function PreviewTextField({ label, required = false }: { label: string; required?: boolean }) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, '-')

  return (
    <label className="block text-sm font-medium text-slate-700" htmlFor={id}>
      {label}{required && <span aria-hidden="true"> *</span>}
      <input
        aria-required={required}
        className={fieldClass}
        disabled
        id={id}
        required={required}
        type="text"
      />
    </label>
  )
}

function PreviewSelectField({
  label,
  ariaLabel,
}: {
  label: string
  ariaLabel?: string
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, '-')

  return (
    <label className="block text-sm font-medium text-slate-700" htmlFor={id}>
      {label}
      <select
        aria-label={ariaLabel}
        className={fieldClass}
        disabled
        id={id}
        defaultValue=""
      >
        <option value="" />
      </select>
    </label>
  )
}

function PreviewCheckbox({ label }: { label: string }) {
  return (
    <label className="flex min-h-10 items-center gap-2 text-sm font-medium text-slate-700">
      <input aria-label={label} className="size-4" disabled type="checkbox" />
      {label}
    </label>
  )
}

function PreviewSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-slate-200 p-4">
      <h3 className="font-medium text-slate-900">{title}</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  )
}

export default function HumanResourcesEmployeeCreationPage() {
  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <section className="mx-auto max-w-5xl">
        <header className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Human resources</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">Employees</h1>
          <nav aria-label="Human resources navigation" className="mt-5 flex flex-wrap gap-2 border-b border-slate-200">
            <Link className="px-3 py-2 text-sm font-medium text-slate-500" to="/hrms">Overview</Link>
            <Link className="px-3 py-2 text-sm font-medium text-slate-500" to="/hrms/analytics">Analytics</Link>
            <Link aria-current="page" className="border-b-2 border-indigo-600 px-3 py-2 text-sm font-medium text-indigo-700" to="/hrms/employees/new">
              New employee
            </Link>
            <Link className="px-3 py-2 text-sm font-medium text-slate-500" to="/uniform">Uniform</Link>
            <Link className="px-3 py-2 text-sm font-medium text-slate-500" to="/hrms/setup/recruitment">HR setup</Link>
          </nav>
        </header>

        <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-slate-900">New employee</h2>
            <Link className="text-sm font-medium text-indigo-700 hover:text-indigo-900" to="/hrms">
              Back to HR overview
            </Link>
          </div>
          <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="note">
            UI structure only. No employee records or dropdown options are loaded. Fields and the
            creation action are disabled until employee persistence, permissions and validation
            rules are established.
          </p>

          <form aria-label="New employee form" className="mt-5 space-y-5" onSubmit={(event) => event.preventDefault()}>
            <PreviewSection title="Employee details">
              <PreviewTextField label="Full name" required />
              <PreviewSelectField label="Login" />
              <PreviewCheckbox label="Make a user of this application" />
              <PreviewSelectField label="Employer registration" />
              <PreviewSelectField label="Visa sponsor" />
              <PreviewSelectField label="Work location" />
              <PreviewSelectField label="Designation" />
              <PreviewSelectField label="Department" />
              <PreviewSelectField label="Reports to" ariaLabel="Find an employee" />
              <PreviewTextField label="Joining date" />
              <PreviewTextField label="Mobile" />
              <PreviewTextField label="Work email" />
              <PreviewSelectField label="Nationality" />
            </PreviewSection>

            <PreviewSection title="More details">
              <PreviewTextField label="Arabic name" />
              <PreviewTextField label="Known as" />
              <PreviewSelectField label="Gender" />
              <PreviewTextField label="Date of birth" />
              <PreviewSelectField label="Marital status" />
              <PreviewSelectField label="Work schedule" />
              <PreviewSelectField label="Grade" />
              <PreviewTextField label="Person id in WPS (labour card or employee card)" />
              <PreviewTextField label="Personal email" />
              <PreviewTextField label="Home address" />
              <PreviewTextField label="Emergency contact name" />
              <PreviewTextField label="Emergency contact phone" />
              <PreviewSelectField label="Their relationship" />
            </PreviewSection>

            <PreviewSection title="Payment and bank fields">
              <PreviewSelectField label="Paid by" />
              <PreviewSelectField label="Bank or exchange house" />
              <PreviewTextField label="IBAN" />
              <PreviewTextField label="Card or account number" />
              <PreviewTextField label="Commission on own sales (%)" />
              <PreviewTextField label="Bank or exchange house routing code (9 digits)" />
            </PreviewSection>

            <div className="flex justify-end">
              <button
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                disabled
                type="submit"
              >
                New employee
              </button>
            </div>
          </form>
        </section>
      </section>
    </main>
  )
}
