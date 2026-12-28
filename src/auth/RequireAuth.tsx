import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthContext'

interface RequireAuthProps {
  permission?: string
  children: React.ReactNode
}

function RequireAuth({ permission, children }: RequireAuthProps) {
  const { session, isLoading, error } = useAuth()

  if (isLoading) {
    return (
      <main className="grid min-h-screen place-items-center text-sm text-slate-600">
        Checking your session…
      </main>
    )
  }

  if (error) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 p-6">
        <p role="alert" className="max-w-lg rounded-xl border border-rose-200 bg-white p-5 text-sm text-rose-800">
          The session could not be verified. Check the API connection and try again.
        </p>
      </main>
    )
  }

  if (!session) {
    return <Navigate to="/login" replace />
  }

  if (permission && !session.permissions.includes(permission)) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 p-6">
        <section className="max-w-lg rounded-xl border border-slate-200 bg-white p-6 text-center">
          <h1 className="text-lg font-semibold text-slate-950">Access denied</h1>
          <p className="mt-2 text-sm text-slate-600">
            Your role does not have permission to open this page.
          </p>
        </section>
      </main>
    )
  }

  return children
}

export default RequireAuth
