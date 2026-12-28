import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, LoaderCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getAuditEvents } from '../api/identity'

function AuditLogPage() {
  const query = useQuery({
    queryKey: ['identity', 'audit-events'],
    queryFn: getAuditEvents,
  })

  return (
    <main className="min-h-screen bg-[#f4f6fb] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div>
            <p className="text-sm font-semibold text-slate-950">POS Operations</p>
            <p className="mt-1 text-xs text-slate-500">Security audit</p>
          </div>
          <Link
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            to="/users"
          >
            <ArrowLeft aria-hidden="true" size={16} />
            Users
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Audit events</h1>
        <p className="mt-2 text-sm text-slate-600">
          Security and identity activity for your tenant. Events are read-only and retained for 365 days.
        </p>

        {query.isPending && (
          <div className="mt-8 flex items-center gap-2 text-sm text-slate-600">
            <LoaderCircle aria-hidden="true" className="animate-spin" size={17} />
            Loading audit events…
          </div>
        )}
        {query.isError && (
          <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-white p-4 text-sm text-rose-800">
            Audit events could not be loaded. Refresh and try again.
          </p>
        )}
        {query.data?.items.length === 0 && (
          <p className="mt-6 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            No audit events are available.
          </p>
        )}
        {query.data && query.data.items.length > 0 && (
          <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Result</th>
                  <th className="px-4 py-3">Actor / target</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Source IP</th>
                </tr>
              </thead>
              <tbody>
                {query.data.items.map((event) => (
                  <tr className="border-t border-slate-100 text-sm" key={event.id}>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {new Date(event.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">{event.action}</td>
                    <td className="px-4 py-3 text-slate-700">{event.result}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <span className="block">Actor: {event.actor_user_id ?? 'System/unknown'}</span>
                      <span className="mt-1 block">Target: {event.target_user_id ?? '—'}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{event.location_id ?? '—'}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{event.source_ip ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}

export default AuditLogPage
