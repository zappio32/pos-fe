import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { Building2, CircleAlert, LoaderCircle, LockKeyhole } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { getApiErrorMessage } from '../api/errors'
import { useAuth } from '../auth/AuthContext'

const loginSchema = z.object({
  tenant_code: z.string().trim().min(1, 'Enter your company code').max(40),
  user_identifier: z
    .string()
    .trim()
    .min(3, 'Enter your User ID')
    .max(40)
    .regex(/^[A-Za-z0-9._@-]+$/, 'Use letters, numbers, dot, dash, underscore, or one @')
    .refine((value) => value.split('@').length <= 2, 'User ID may contain at most one @'),
  password: z.string().min(1, 'Enter your password').max(128),
})

type LoginValues = z.infer<typeof loginSchema>

function LoginPage() {
  const { login, session, isLoading } = useAuth()
  const navigate = useNavigate()
  const mutation = useMutation({
    mutationFn: login,
    onSuccess: () => navigate('/dashboard', { replace: true }),
  })
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { tenant_code: '', user_identifier: '', password: '' },
  })

  if (isLoading) {
    return (
      <main className="grid min-h-screen place-items-center text-sm text-slate-600">
        Checking your session…
      </main>
    )
  }

  if (session) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <main className="grid min-h-screen bg-[#f4f6fb] px-4 py-10 text-slate-900 sm:place-items-center">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_70px_-38px_rgba(15,23,42,0.35)] sm:p-9">
        <div className="flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-2xl bg-slate-950 text-white">
            <Building2 aria-hidden="true" size={21} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-950">POS Operations</p>
            <p className="text-xs text-slate-500">Secure company sign in</p>
          </div>
        </div>

        <div className="mt-9">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
            Sign in to your workspace
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Use the company code and User ID provided by your administrator.
          </p>
        </div>

        {mutation.isError && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
          >
            <CircleAlert aria-hidden="true" className="mt-0.5 shrink-0" size={17} />
            <span>{getApiErrorMessage(mutation.error, 'Sign in could not be completed.')}</span>
          </div>
        )}

        <form
          className="mt-7 space-y-5"
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
        >
          <label className="block">
            <span className="text-sm font-medium text-slate-800">Company code</span>
            <input
              autoComplete="organization"
              className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              {...register('tenant_code')}
            />
            {errors.tenant_code && (
              <span className="mt-1 block text-xs text-rose-700">{errors.tenant_code.message}</span>
            )}
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-800">User ID</span>
            <input
              autoComplete="username"
              className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              {...register('user_identifier')}
            />
            {errors.user_identifier && (
              <span className="mt-1 block text-xs text-rose-700">
                {errors.user_identifier.message}
              </span>
            )}
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-800">Password</span>
            <span className="relative mt-2 block">
              <LockKeyhole
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                size={17}
              />
              <input
                autoComplete="current-password"
                className="min-h-11 w-full rounded-xl border border-slate-300 py-2 pl-10 pr-3.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                type="password"
                {...register('password')}
              />
            </span>
            {errors.password && (
              <span className="mt-1 block text-xs text-rose-700">{errors.password.message}</span>
            )}
          </label>

          <button
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={mutation.isPending}
            type="submit"
          >
            {mutation.isPending ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" size={17} />
            ) : null}
            {mutation.isPending ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs leading-5 text-slate-500">
          Need a one-time invitation or password reset code?{' '}
          <Link className="font-medium text-indigo-700 hover:text-indigo-900" to="/accept-invite">
            Continue with a code
          </Link>
        </p>
      </section>
    </main>
  )
}

export default LoginPage
