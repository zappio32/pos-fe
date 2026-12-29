import { Link, useLocation } from 'react-router-dom'

const fieldClass =
  'mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 bg-slate-100 px-3 text-sm text-slate-700 disabled:cursor-not-allowed'

const uniformNavigation = [
  { path: '/uniform', label: 'Overview' },
  { path: '/uniform/catalog', label: 'Catalogue' },
  { path: '/uniform/inventory', label: 'Stock' },
  { path: '/uniform/measurements', label: 'Measurements' },
  { path: '/uniform/policies', label: 'Policies' },
  { path: '/uniform/entitlements', label: 'Entitlements' },
  { path: '/uniform/issues', label: 'Issues' },
  { path: '/uniform/returns', label: 'Returns' },
  { path: '/uniform/requests', label: 'Requests' },
  { path: '/uniform/replacements', label: 'Replacements' },
  { path: '/uniform/due', label: 'Due' },
  { path: '/uniform/campaigns', label: 'Campaigns' },
  { path: '/uniform/reports', label: 'Analytics' },
  { path: '/uniform/settings', label: 'Settings' },
]

const listScreens: Record<
  string,
  {
    title: string
    columns: string[]
    emptyState?: string
    search?: string
    help?: string
    create?: { label: string; path: string }
  }
> = {
  catalog: {
    title: 'Uniform catalogue',
    columns: ['Name', 'Category', 'Who may wear it', 'Sizes', 'Stock'],
    search: 'Search',
    create: { label: 'New uniform', path: '/uniform/catalog/new' },
  },
  inventory: {
    title: 'Uniform stock',
    columns: ['Uniform', 'Sizes and stock', 'On hand', 'Status'],
    search: 'Search by uniform name, code or SKU',
  },
  measurements: {
    title: 'Uniform measurements',
    columns: ['Employee', 'Shirt', 'Pant', 'Jacket', 'Shoe', 'Helmet', 'Glove', 'Last update'],
    search: 'Search',
  },
  policies: {
    title: 'Uniform policies',
    columns: ['Policy name', 'Covers', 'Items', 'Status'],
    emptyState: 'No policies yet',
    create: { label: 'New policy', path: '/uniform/policies/new' },
  },
  entitlements: {
    title: 'Uniform entitlements',
    columns: ['Employee', 'From', 'Issued', 'Status'],
    emptyState: 'No entitlements match',
    search: 'Search',
  },
  issues: {
    title: 'Issued uniforms',
    columns: ['Code', 'Employee', 'Uniform', 'Issued', 'Held'],
    search: 'Search',
  },
  returns: {
    title: 'Uniform returns',
    columns: ['Code', 'Employee', 'Uniform', 'Units back', 'Good', 'Why', 'Date'],
    emptyState: 'No returns yet',
  },
  requests: {
    title: 'Uniform requests',
    columns: ['Code', 'Employee', 'Uniform', 'Reason', 'Status'],
    emptyState: 'No requests',
  },
  replacements: {
    title: 'Uniform replacements',
    columns: ['Code', 'Employee', 'Uniform', 'Status'],
    emptyState: 'No replacement requests',
  },
  due: {
    title: 'Replacement due',
    columns: ['Employee', 'Uniform', 'Due'],
  },
  campaigns: {
    title: 'Uniform campaigns',
    columns: ['Policy name', 'Covers', 'Starts', 'Status'],
    emptyState: 'No campaigns',
    help: 'Reference help: A one-off hand-out campaign gives covered employees an entitlement when launched.',
    create: { label: 'New campaign', path: '/uniform/campaigns/new' },
  },
}

function UiOnlyNotice() {
  return (
    <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="note">
      Screen structure only. No uniform data is loaded, and saving or changing records is unavailable until the workflow and permissions are verified.
    </p>
  )
}

function PreviewField({
  label,
  required = false,
  type = 'text',
  multiline = false,
}: {
  label: string
  required?: boolean
  type?: 'text' | 'date' | 'number' | 'file'
  multiline?: boolean
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}{required && <span aria-hidden="true"> *</span>}
      {multiline ? (
        <textarea
          aria-label={label}
          aria-required={required}
          className={`${fieldClass} min-h-24`}
          disabled
          required={required}
        />
      ) : (
        <input
          aria-label={label}
          aria-required={required}
          className={fieldClass}
          disabled
          required={required}
          type={type}
        />
      )}
    </label>
  )
}

function PreviewSelect({ label, required = false }: { label: string; required?: boolean }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}{required && <span aria-hidden="true"> *</span>}
      <select
        aria-label={label}
        aria-required={required}
        className={fieldClass}
        disabled
        required={required}
        defaultValue=""
      >
        <option value="" />
      </select>
    </label>
  )
}

function PreviewSection({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-slate-200 p-4">
      <h3 className="font-medium text-slate-900">{title}</h3>
      {children && <div className="mt-4 grid gap-4 md:grid-cols-2">{children}</div>}
    </section>
  )
}

function PreviewForm({
  title,
  backPath,
  children,
  saveObserved = false,
}: {
  title: string
  backPath: string
  children: React.ReactNode
  saveObserved?: boolean
}) {
  return (
    <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
        <Link className="text-sm font-medium text-indigo-700 hover:text-indigo-900" to={backPath}>
          Back
        </Link>
      </div>
      <UiOnlyNotice />
      <form className="mt-5 space-y-5" onSubmit={(event) => event.preventDefault()}>
        {children}
        {saveObserved && (
          <div className="flex justify-end">
            <button
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              disabled
              type="submit"
            >
              Save
            </button>
          </div>
        )}
      </form>
    </section>
  )
}

function UniformFormPreview({ kind }: { kind: 'catalog' | 'policy' | 'campaign' }) {
  if (kind === 'catalog') {
    return (
      <PreviewForm title="New uniform" backPath="/uniform/catalog">
        <PreviewSection title="Basic details">
          <PreviewField label="Name" required />
          <PreviewField label="Name in Arabic" />
          <PreviewSelect label="Category" />
          <PreviewSelect label="Kind" />
          <PreviewSelect label="Status" />
        </PreviewSection>
        <PreviewSection title="Picture">
          <PreviewField label="Choose a picture" type="file" />
        </PreviewSection>
        <PreviewSection title="Who may wear it" />
        <PreviewSection title="Sizes" />
        <PreviewSection title="Allocation policy">
          <PreviewField label="Sets per employee" required />
          <PreviewField label="Replacement cycle (months)" required />
          <PreviewSelect label="Replacement mode" />
        </PreviewSection>
        <PreviewSection title="Inventory defaults">
          <PreviewField label="Default reorder point per size" required />
          <PreviewField label="Notes" multiline />
        </PreviewSection>
      </PreviewForm>
    )
  }

  if (kind === 'policy') {
    return (
      <PreviewForm title="New uniform policy" backPath="/uniform/policies" saveObserved>
        <div className="grid gap-4 md:grid-cols-2">
          <PreviewField label="Policy name" required />
          <PreviewField label="Effective from" type="date" />
          <PreviewField label="Notes" multiline />
          <PreviewSelect label="Add a uniform" />
        </div>
        <PreviewSection title="Who it covers" />
        <PreviewSection title="Uniforms in this policy" />
      </PreviewForm>
    )
  }

  return (
    <PreviewForm title="New uniform campaign" backPath="/uniform/campaigns" saveObserved>
      <div className="grid gap-4 md:grid-cols-2">
        <PreviewField label="Policy name" required />
        <PreviewField label="Starts" required type="date" />
        <PreviewField label="Ends" required type="date" />
        <PreviewField label="Notes" required multiline />
      </div>
      <PreviewSection title="Who it covers" />
      <PreviewSection title="Uniforms in this policy" />
    </PreviewForm>
  )
}

function UniformTable({
  title,
  columns,
  emptyState,
}: {
  title: string
  columns: string[]
  emptyState?: string
}) {
  return (
    <div className="mt-5 overflow-x-auto rounded-lg border border-slate-200">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>{columns.map((column) => <th className="whitespace-nowrap px-4 py-3" key={column}>{column}</th>)}</tr>
        </thead>
        {emptyState && (
          <tbody>
            <tr>
              <td className="px-4 py-8 text-center text-sm text-slate-500" colSpan={columns.length}>
                {emptyState}
              </td>
            </tr>
          </tbody>
        )}
      </table>
      <span className="sr-only">{title}</span>
    </div>
  )
}

function ListScreen({
  screen,
  path,
}: {
  screen: (typeof listScreens)[string]
  path: string
}) {
  return (
    <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-slate-900">{screen.title}</h2>
        {screen.create && (
          <Link
            className="inline-flex min-h-10 items-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700"
            to={screen.create.path}
          >
            {screen.create.label}
          </Link>
        )}
      </div>
      <UiOnlyNotice />
      {screen.search && (
        <label className="mt-5 block max-w-md text-sm font-medium text-slate-700">
          {screen.search}
          <input aria-label={screen.search} className={fieldClass} disabled />
        </label>
      )}
      {screen.help && <p className="mt-4 text-sm text-slate-600">{screen.help}</p>}
      <UniformTable columns={screen.columns} emptyState={screen.emptyState} title={path} />
      {path === 'requests' && (
        <section className="mt-6 border-t border-slate-200 pt-5">
          <h3 className="text-lg font-semibold text-slate-900">New request</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <PreviewSelect label="Employee" required />
            <PreviewSelect label="Uniform" required />
            <PreviewField label="Size" required />
            <PreviewField label="Quantity" />
            <PreviewSelect label="Reason" />
            <PreviewField label="Notes" />
          </div>
        </section>
      )}
    </section>
  )
}

function UniformOverview() {
  return (
    <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">Where uniform stands</h2>
      <UiOnlyNotice />
      <section className="mt-6">
        <h3 className="text-lg font-semibold text-slate-900">Where to go</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {uniformNavigation.slice(1).map((item) => (
            <Link
              className="rounded-lg border border-slate-200 p-4 text-sm font-medium text-indigo-700 hover:border-indigo-300 hover:bg-indigo-50"
              key={item.path}
              to={item.path}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </section>
    </section>
  )
}

function UniformReports() {
  return (
    <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">Uniform analytics</h2>
      <UiOnlyNotice />
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {[
          'Issued and returned by month',
          'By uniform',
          'Most issued sizes',
          'Issued by department',
          'Returns by condition',
        ].map((heading) => (
          <section className="min-h-28 rounded-lg border border-slate-200 p-4" key={heading}>
            <h3 className="font-medium text-slate-900">{heading}</h3>
          </section>
        ))}
      </div>
      <p className="mt-4 text-sm text-slate-500">
        Visible report columns: Month, Units issued/returned, Uniform, Held by employees, Units in stock, Sizes running low and On hand.
      </p>
    </section>
  )
}

function UniformSettings() {
  return (
    <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-slate-900">Uniform settings</h2>
        <button
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-500"
          disabled
          type="button"
        >
          New category
        </button>
      </div>
      <UiOnlyNotice />
      <section className="mt-5">
        <h3 className="font-medium text-slate-900">Categories</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <PreviewField label="Name" />
          <PreviewField label="Name in Arabic" />
          <PreviewField label="Colour" />
        </div>
      </section>
    </section>
  )
}

export default function UniformManagementPage() {
  const { pathname } = useLocation()
  const relativePath = pathname.replace(/^\/uniform\/?/, '').replace(/\/$/, '')
  const segments = relativePath.split('/')
  const pageKey = segments[0] ?? ''
  const isNew = segments[1] === 'new'
  const formKind = isNew && pageKey === 'catalog'
    ? 'catalog'
    : isNew && pageKey === 'policies'
      ? 'policy'
      : isNew && pageKey === 'campaigns'
        ? 'campaign'
        : null
  const screen = listScreens[pageKey]

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <section className="mx-auto max-w-7xl">
        <header className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Human resources</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">Uniform</h1>
          <nav aria-label="Uniform navigation" className="mt-5 flex gap-2 overflow-x-auto border-b border-slate-200">
            {uniformNavigation.map((item) => (
              <Link
                aria-current={pathname === item.path ? 'page' : undefined}
                className={`whitespace-nowrap px-3 py-2 text-sm font-medium ${
                  pathname === item.path
                    ? 'border-b-2 border-indigo-600 text-indigo-700'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                key={item.path}
                to={item.path}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>

        {formKind ? (
          <UniformFormPreview kind={formKind} />
        ) : pageKey === 'reports' ? (
          <UniformReports />
        ) : pageKey === 'settings' ? (
          <UniformSettings />
        ) : screen ? (
          <ListScreen path={pageKey} screen={screen} />
        ) : (
          <UniformOverview />
        )}
      </section>
    </main>
  )
}
