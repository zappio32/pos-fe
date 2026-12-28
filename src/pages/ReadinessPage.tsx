import { useQuery } from '@tanstack/react-query'
import { Activity, CircleAlert, CircleCheck, LoaderCircle, RefreshCw } from 'lucide-react'
import { getLiveness } from '../api/health'

function ReadinessPage() {
  const { data, isError, isPending, refetch } = useQuery({
    queryKey: ['system', 'liveness'],
    queryFn: getLiveness,
    refetchInterval: 30_000,
  })

  const isOnline = !isPending && !isError && data?.status === 'ok'

  return (
    <main className="min-h-screen bg-[#f4f6fb] text-slate-900">
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-2xl bg-slate-950 text-white shadow-sm shadow-slate-950/15">
              <Activity aria-hidden="true" size={21} />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight text-slate-950">
                POS Operations
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Application foundation
              </p>
            </div>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 sm:flex">
            <span className="size-1.5 rounded-full bg-indigo-500" aria-hidden="true" />
            System status
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-16">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
            Environment status
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            System connectivity
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
            Confirm that the frontend can reach the application API before
            enabling business workflows.
          </p>
        </div>

        <section
          aria-label="API connectivity"
          aria-live="polite"
          className="mt-8 max-w-4xl overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_20px_60px_-40px_rgba(15,23,42,0.35)]"
        >
          <div className="flex flex-col gap-6 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="flex min-w-0 items-start gap-4">
              <div
                className={`grid size-12 shrink-0 place-items-center rounded-2xl ${
                  isOnline
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100'
                    : isError
                      ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-100'
                      : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200'
                }`}
              >
                {isPending ? (
                  <LoaderCircle aria-hidden="true" className="animate-spin" size={22} />
                ) : isOnline ? (
                  <CircleCheck aria-hidden="true" size={22} />
                ) : (
                  <CircleAlert aria-hidden="true" size={22} />
                )}
              </div>
              <div className="min-w-0 pt-0.5">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Service
                </p>
                <h2 className="mt-1 font-semibold text-slate-950">
                  Backend API
                </h2>
                <p
                  className={`mt-2 text-sm font-medium ${
                    isOnline
                      ? 'text-emerald-700'
                      : isError
                        ? 'text-rose-700'
                        : 'text-slate-600'
                  }`}
                  role="status"
                >
                  {isPending
                    ? 'Checking API connection…'
                    : isOnline
                      ? 'API online'
                      : 'API unavailable'}
                </p>
                {isError && (
                  <p className="mt-2 text-sm text-rose-700">
                    Check that the backend is running and the API URL is
                    configured.
                  </p>
                )}
              </div>
            </div>

            <button
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isPending}
              onClick={() => void refetch()}
              type="button"
            >
              <RefreshCw aria-hidden="true" size={16} />
              Check again
            </button>
          </div>
          <div className="h-1 bg-gradient-to-r from-indigo-600 via-indigo-400 to-sky-300" aria-hidden="true" />
        </section>
      </section>
    </main>
  )
}

export default ReadinessPage
