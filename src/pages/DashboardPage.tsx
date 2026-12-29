import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { getVisibleNavigation } from '../navigation'

function DashboardPage() {
  const { session } = useAuth()
  const modules = getVisibleNavigation(session?.permissions ?? [])
    .flatMap((group) => group.items)
    .filter((item) => item.to !== '/dashboard')

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold text-indigo-700">{session?.tenant_name}</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
          Welcome, {session?.name}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Choose an available module to continue. Access is based on your assigned permissions.
        </p>
        <p className="mt-4 text-xs capitalize text-slate-500">
          Role: {session?.role_code.replaceAll('_', ' ')}
          {session?.current_location_id
            ? ` · Active branch: ${
                session.locations.find((location) => location.id === session.current_location_id)
                  ?.name ?? 'Selected'
              }`
            : ' · No active branch selected'}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-slate-900">Available modules</h2>
        {modules.length > 0 ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {modules.map((module) => (
              <Link
                className="rounded-xl border border-slate-200 bg-white p-5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50"
                key={module.to}
                to={module.to}
              >
                {module.label}
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-3 rounded-xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-600">
            No application modules are currently assigned to this role.
          </p>
        )}
      </section>
    </main>
  )
}

export default DashboardPage
