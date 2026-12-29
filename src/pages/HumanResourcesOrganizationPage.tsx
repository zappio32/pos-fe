import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'

type Section = 'employers' | 'departments' | 'designations' | 'grades'
type FormField = {
  name: 'name' | 'partOf' | 'head'
  label: string
  placeholder?: string
}

const sections: Array<{ id: Section; label: string }> = [
  { id: 'employers', label: 'Employers' },
  { id: 'departments', label: 'Departments' },
  { id: 'designations', label: 'Designations' },
  { id: 'grades', label: 'Grades' },
]

const tableColumns: Record<Section, string[]> = {
  employers: [],
  departments: ['Name', 'Part of', 'Head'],
  designations: ['Name'],
  grades: [],
}

const formFields: Record<Section, FormField[]> = {
  employers: [],
  departments: [
    { name: 'name', label: 'Name', placeholder: 'Department name' },
    { name: 'partOf', label: 'Part of', placeholder: 'Parent department' },
    { name: 'head', label: 'Head', placeholder: 'Department head' },
  ],
  designations: [{ name: 'name', label: 'Name', placeholder: 'Designation name' }],
  grades: [{ name: 'name', label: 'Name', placeholder: 'Grade name' }],
}

function OrganizationForm({
  section,
  isOpen,
  mode,
  onClose,
}: {
  section: Section
  isOpen: boolean
  mode: 'add' | 'edit'
  onClose: () => void
}) {
  const [values, setValues] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saveNotice, setSaveNotice] = useState('')

  if (!isOpen) return null

  const fields = formFields[section]
  const title = `${mode === 'add' ? 'New' : 'Edit'} ${sections.find((item) => item.id === section)?.label.slice(0, -1)}`

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    fields.forEach((field) => {
      if (field.name === 'name' && !values.name?.trim()) {
        nextErrors.name = 'Name is required.'
      }
    })
    setErrors(nextErrors)
    setSaveNotice(
      Object.keys(nextErrors).length === 0
        ? 'Backend integration is not available yet. No record was saved.'
        : '',
    )
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4" role="presentation">
      <section
        aria-labelledby="organization-form-title"
        aria-modal="true"
        className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl"
        role="dialog"
      >
        <header className="flex items-start justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">HR organization</p>
            <h2 className="mt-1 text-lg font-semibold text-slate-950" id="organization-form-title">{title}</h2>
          </div>
          <button
            aria-label="Close form"
            className="rounded-md px-2 py-1 text-slate-500 hover:bg-slate-100"
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </header>
        <form
          aria-label={title}
          className="p-5"
          onSubmit={handleSubmit}
        >
          {fields.length === 0 ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              Employer registration fields were not captured safely in the reference evidence.
            </p>
          ) : (
            <div className="grid gap-4">
              {fields.map((field) => (
                <label className="block text-sm font-medium text-slate-700" key={field.name}>
                  {field.label}
                  {field.name === 'name' && <span aria-hidden="true"> *</span>}
                  <input
                    aria-invalid={Boolean(errors[field.name])}
                    className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                    onChange={(event) => {
                      setValues((current) => ({ ...current, [field.name]: event.target.value }))
                      setErrors((current) => ({ ...current, [field.name]: '' }))
                      setSaveNotice('')
                    }}
                    placeholder={field.placeholder}
                    required={field.name === 'name'}
                    value={values[field.name] ?? ''}
                  />
                  {errors[field.name] && (
                    <span className="mt-1 block text-xs font-normal text-rose-700">{errors[field.name]}</span>
                  )}
                </label>
              ))}
            </div>
          )}
          {saveNotice && (
            <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="status">
              {saveNotice}
            </p>
          )}
          <div className="mt-5 flex justify-end gap-2">
            <button
              className="min-h-10 rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              onClick={onClose}
              type="button"
            >
              Cancel
            </button>
            <button
              className="min-h-10 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700"
              type="submit"
            >
              Save
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default function HumanResourcesOrganizationPage() {
  const { section: routeSection } = useParams()
  const section = sections.some((item) => item.id === routeSection)
    ? routeSection as Section
    : 'employers'
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add')

  const rows: never[] = []
  const label = sections.find((item) => item.id === section)?.label ?? 'Employers'
  const columns = tableColumns[section]
  const singular = label.endsWith('s') ? label.slice(0, -1) : label

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <section className="mx-auto max-w-7xl">
        <header className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
            Human resources / Organization
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">Organization</h1>
          <nav aria-label="Organization navigation" className="mt-5 flex gap-2 overflow-x-auto border-b border-slate-200">
            {sections.map((item) => (
              <Link
                aria-current={item.id === section ? 'page' : undefined}
                className={`whitespace-nowrap px-3 py-2 text-sm font-medium ${
                  item.id === section
                    ? 'border-b-2 border-indigo-600 text-indigo-700'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                key={item.id}
                to={item.id === 'employers' ? '/hrms/organisation' : `/hrms/organisation/${item.id}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>

        <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">{label}</h2>
              <p className="mt-1 text-sm text-slate-500">UI-only reference preview</p>
            </div>
            <button
              className="min-h-10 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700"
              onClick={() => {
                setFormMode('add')
                setFormOpen(true)
              }}
              type="button"
            >
              New {singular}
            </button>
          </div>

          <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="note">
            Demo UI only. No organization records are loaded or persisted. The reference evidence
            is partial; unverified fields and actions are clearly not claimed as business behavior.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <label className="text-sm font-medium text-slate-700">
              Search
              <input
                aria-label={`Search ${label}`}
                className="mt-1.5 min-h-10 w-72 max-w-full rounded-lg border border-slate-300 px-3 text-sm"
                onChange={(event) => {
                  setSearch(event.target.value)
                  setPage(1)
                }}
                placeholder={`Search ${label.toLowerCase()}`}
                type="search"
                value={search}
              />
            </label>
          </div>

          {columns.length > 0 ? (
            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    {columns.map((column) => <th className="px-3 py-3" key={column}>{column}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 && (
                    <tr>
                      <td className="px-3 py-10 text-center text-slate-500" colSpan={columns.length}>
                        No organization data is available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-5 rounded-lg border border-dashed border-slate-300 px-4 py-10 text-center text-sm text-slate-500">
              No organization data is available.
            </div>
          )}

          <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
            <span>Page {page}</span>
            <div className="flex gap-2">
              <button
                className="rounded-lg border border-slate-300 px-3 py-2 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={page === 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                type="button"
              >
                Previous
              </button>
              <button
                className="rounded-lg border border-slate-300 px-3 py-2 disabled:cursor-not-allowed disabled:opacity-50"
                disabled
                type="button"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </section>

      <OrganizationForm
        isOpen={formOpen}
        mode={formMode}
        onClose={() => setFormOpen(false)}
        section={section}
      />
    </main>
  )
}
