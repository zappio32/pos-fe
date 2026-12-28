import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { KeyRound, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { acceptInvite, completePasswordReset } from '../api/identity'
import { getApiErrorMessage } from '../api/errors'

const codeSchema = z.object({
  token: z.string().trim().min(40, 'Enter the one-time code from your email').max(128),
  password: z.string().max(128),
  confirmPassword: z.string().max(128),
})

type CodeValues = z.infer<typeof codeSchema>

interface OneTimeCodePageProps {
  mode: 'invite' | 'reset'
}

function OneTimeCodePage({ mode }: OneTimeCodePageProps) {
  const [complete, setComplete] = useState(false)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CodeValues>({
    resolver: zodResolver(codeSchema),
    defaultValues: { token: '', password: '', confirmPassword: '' },
  })
  const mutation = useMutation({
    mutationFn: ({ token, password }: CodeValues) =>
      mode === 'invite'
        ? acceptInvite(token, password || undefined)
        : completePasswordReset(token, password),
    onSuccess: () => setComplete(true),
  })

  const submit = (values: CodeValues) => {
    if (mode === 'reset' || values.password.length > 0) {
      if (values.password.length < 12) {
        setError('password', {
          type: 'validate',
          message: 'Use at least 12 characters.',
        })
        return
      }
      if (values.password !== values.confirmPassword) {
        setError('confirmPassword', {
          type: 'validate',
          message: 'The passwords do not match.',
        })
        return
      }
    }
    mutation.mutate(values)
  }

  const isInvite = mode === 'invite'
  const title = isInvite ? 'Accept your invitation' : 'Set a new password'

  return (
    <main className="grid min-h-screen bg-[#f4f6fb] px-4 py-10 text-slate-900 sm:place-items-center">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_70px_-38px_rgba(15,23,42,0.35)] sm:p-9">
        <div className="grid size-11 place-items-center rounded-2xl bg-indigo-50 text-indigo-700">
          <KeyRound aria-hidden="true" size={20} />
        </div>
        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-slate-950">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Open the secure page from your email and enter the one-time code. The code is not placed
          in the page URL.
        </p>

        {complete ? (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            {isInvite ? 'Your invitation is accepted.' : 'Your password has been updated.'}{' '}
            <Link className="font-semibold underline" to="/login">
              Sign in
            </Link>
          </div>
        ) : (
          <>
            {mutation.isError && (
              <p
                role="alert"
                className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
              >
                {getApiErrorMessage(mutation.error, 'The code could not be accepted.')}
              </p>
            )}
            <form className="mt-6 space-y-4" onSubmit={handleSubmit(submit)}>
              <label className="block">
                <span className="text-sm font-medium text-slate-800">One-time code</span>
                <input
                  autoComplete="one-time-code"
                  className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  {...register('token')}
                />
                {errors.token && (
                  <span className="mt-1 block text-xs text-rose-700">{errors.token.message}</span>
                )}
              </label>

              <label className="block">
                <span className="text-sm font-medium text-slate-800">
                  {isInvite ? 'Create password (if requested)' : 'New password'}
                </span>
                <input
                  autoComplete="new-password"
                  className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  type="password"
                  {...register('password')}
                />
                {errors.password && (
                  <span className="mt-1 block text-xs text-rose-700">
                    {errors.password.message}
                  </span>
                )}
              </label>

              <label className="block">
                <span className="text-sm font-medium text-slate-800">Confirm password</span>
                <input
                  autoComplete="new-password"
                  className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  type="password"
                  {...register('confirmPassword')}
                />
                {errors.confirmPassword && (
                  <span className="mt-1 block text-xs text-rose-700">
                    {errors.confirmPassword.message}
                  </span>
                )}
              </label>

              <button
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={mutation.isPending}
                type="submit"
              >
                {mutation.isPending && (
                  <LoaderCircle aria-hidden="true" className="animate-spin" size={17} />
                )}
                {mutation.isPending ? 'Verifying…' : isInvite ? 'Accept invitation' : 'Update password'}
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  )
}

export default OneTimeCodePage
