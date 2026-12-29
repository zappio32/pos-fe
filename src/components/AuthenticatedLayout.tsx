import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { LogOut, Menu, X } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { getApiErrorMessage } from '../api/errors'
import { useAuth } from '../auth/AuthContext'
import { getVisibleNavigation } from '../navigation'

function AuthenticatedLayout() {
  const { session, logout, selectLocation } = useAuth()
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false)
  const locationMutation = useMutation({ mutationFn: selectLocation })
  const logoutMutation = useMutation({ mutationFn: logout })
  const navigation = getVisibleNavigation(session?.permissions ?? [])

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {mobileNavigationOpen && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileNavigationOpen(false)}
          type="button"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${
          mobileNavigationOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <Link
            className="font-semibold tracking-tight text-slate-950"
            onClick={() => setMobileNavigationOpen(false)}
            to="/dashboard"
          >
            POS Operations
          </Link>
          <button
            aria-label="Close navigation"
            className="rounded-md p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            onClick={() => setMobileNavigationOpen(false)}
            type="button"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <nav aria-label="Main navigation" className="flex-1 space-y-6 overflow-y-auto p-4">
          {navigation.map((group) => (
            <section key={group.label}>
              <h2 className="px-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                {group.label}
              </h2>
              <div className="mt-2 space-y-1">
                {group.items.map((item) => (
                  <NavLink
                    end
                    key={item.to}
                    onClick={() => setMobileNavigationOpen(false)}
                    to={item.to}
                    className={({ isActive }) =>
                      `block rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-800'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </section>
          ))}
        </nav>

        <div className="border-t border-slate-200 px-5 py-4 text-xs text-slate-500">
          {session?.role_code.replaceAll('_', ' ')}
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                aria-label="Open navigation"
                aria-expanded={mobileNavigationOpen}
                className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                onClick={() => setMobileNavigationOpen(true)}
                type="button"
              >
                <Menu aria-hidden="true" size={20} />
              </button>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Current company
                </p>
                <p className="truncate text-sm font-semibold text-slate-900">
                  {session?.tenant_name ?? 'POS Operations'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {session && session.locations.length > 0 ? (
                <label className="flex items-center gap-2 text-sm">
                  <span className="hidden text-slate-500 sm:inline">Active branch</span>
                  <select
                    aria-label="Active branch"
                    className="min-h-10 max-w-48 rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                    disabled={locationMutation.isPending}
                    value={session.current_location_id ?? ''}
                    onChange={(event) => {
                      if (event.target.value) {
                        locationMutation.mutate(event.target.value)
                      }
                    }}
                  >
                    <option value="">Select branch</option>
                    {session.locations.map((location) => (
                      <option key={location.id} value={location.id}>
                        {location.name}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <span className="text-sm text-slate-500">No assigned branches</span>
              )}

              <div className="hidden text-right sm:block">
                <p className="text-sm font-medium text-slate-800">{session?.name}</p>
                <p className="text-xs capitalize text-slate-500">
                  {session?.role_code.replaceAll('_', ' ')}
                </p>
              </div>
              <button
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                disabled={logoutMutation.isPending}
                onClick={() => logoutMutation.mutate()}
                type="button"
              >
                <LogOut aria-hidden="true" size={16} />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </div>
          {locationMutation.isError && (
            <p className="px-6 pb-3 text-sm text-rose-700" role="alert">
              {getApiErrorMessage(locationMutation.error, 'The active branch could not be changed.')}
            </p>
          )}
          {logoutMutation.isError && (
            <p className="px-6 pb-3 text-sm text-rose-700" role="alert">
              {getApiErrorMessage(logoutMutation.error, 'Sign out could not be completed.')}
            </p>
          )}
        </header>

        <Outlet />
      </div>
    </div>
  )
}

export default AuthenticatedLayout
