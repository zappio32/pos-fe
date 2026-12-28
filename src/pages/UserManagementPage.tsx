import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CircleAlert, LoaderCircle, LogOut, MapPin, Search, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import {
  createUser,
  getLocations,
  getRoles,
  getUsers,
  resendInvite,
  sendPasswordReset,
  updateUser,
  type LocationSummary,
  type RoleSummary,
  type UserSummary,
  type UserUpdateInput,
} from '../api/identity'
import { getApiErrorMessage } from '../api/errors'
import { useAuth } from '../auth/AuthContext'

const createUserSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name').max(200),
  user_identifier: z
    .string()
    .trim()
    .min(3, 'Enter a User ID')
    .max(40)
    .regex(/^[A-Za-z0-9._@-]+$/, 'Use letters, numbers, dot, dash, underscore, or one @')
    .refine((value) => value.split('@').length <= 2, 'User ID may contain at most one @'),
  email: z.string().trim().email('Enter a valid email address'),
  role_code: z.string().min(1, 'Select a role'),
  location_ids: z.array(z.string()),
})

type CreateUserValues = z.infer<typeof createUserSchema>

const editAccessSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name').max(200),
  email: z.string().trim().email('Enter a valid email address').or(z.literal('')),
  user_identifier: createUserSchema.shape.user_identifier,
  role_code: z.string().min(1, 'Select a role'),
  membership_status: z.enum(['active', 'disabled']),
  location_ids: z.array(z.string()),
})

type EditAccessValues = z.infer<typeof editAccessSchema>

const inputClass =
  'mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100'

function CreateUserForm({
  roles,
  locations,
  isOwner,
}: {
  roles: RoleSummary[]
  locations: LocationSummary[]
  isOwner: boolean
}) {
  const queryClient = useQueryClient()
  const form = useForm<CreateUserValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      name: '',
      user_identifier: '',
      email: '',
      role_code: '',
      location_ids: [],
    },
  })
  const mutation = useMutation({
    mutationFn: createUser,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['identity', 'users'] })
      form.reset()
    },
  })

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-700">
          <UserPlus aria-hidden="true" size={18} />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-950">Invite a user</h2>
          <p className="mt-1 text-sm leading-5 text-slate-600">
            The user receives a one-time invitation code by email. Passwords are never set or
            displayed by an administrator.
          </p>
        </div>
      </div>

      {mutation.isError && (
        <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
          {getApiErrorMessage(mutation.error, 'The invitation could not be sent.')}
        </p>
      )}
      {mutation.isSuccess && (
        <p role="status" className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          Invitation sent. The user must accept it before signing in.
        </p>
      )}

      <form
        className="mt-5 grid gap-4 md:grid-cols-2"
        onSubmit={form.handleSubmit((values) =>
          mutation.mutate({
            ...values,
            user_identifier: values.user_identifier.trim().toLowerCase(),
          }),
        )}
      >
        <label className="block">
          <span className="text-sm font-medium text-slate-800">Name</span>
          <input className={inputClass} autoComplete="name" {...form.register('name')} />
          {form.formState.errors.name && (
            <span className="mt-1 block text-xs text-rose-700">
              {form.formState.errors.name.message}
            </span>
          )}
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-800">User ID</span>
          <input className={inputClass} autoComplete="off" {...form.register('user_identifier')} />
          {form.formState.errors.user_identifier && (
            <span className="mt-1 block text-xs text-rose-700">
              {form.formState.errors.user_identifier.message}
            </span>
          )}
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-800">Email</span>
          <input className={inputClass} autoComplete="email" type="email" {...form.register('email')} />
          {form.formState.errors.email && (
            <span className="mt-1 block text-xs text-rose-700">
              {form.formState.errors.email.message}
            </span>
          )}
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-800">Role</span>
          <select className={inputClass} {...form.register('role_code')}>
            <option value="">Select a role</option>
            {roles
              .filter((role) => isOwner || role.code !== 'owner')
              .map((role) => (
                <option key={role.code} value={role.code}>
                  {role.name}
                </option>
              ))}
          </select>
          {form.formState.errors.role_code && (
            <span className="mt-1 block text-xs text-rose-700">
              {form.formState.errors.role_code.message}
            </span>
          )}
        </label>
        <fieldset className="md:col-span-2">
          <legend className="text-sm font-medium text-slate-800">Work locations</legend>
          {locations.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">
              No active locations are available for assignment.
            </p>
          ) : (
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {locations.map((location) => (
                <label
                  key={location.id}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <input
                    type="checkbox"
                    value={location.id}
                    {...form.register('location_ids')}
                  />
                  <span>{location.name}</span>
                  <span className="ml-auto text-xs text-slate-500">{location.location_type}</span>
                </label>
              ))}
            </div>
          )}
        </fieldset>
        <div className="md:col-span-2">
          <button
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={mutation.isPending}
            type="submit"
          >
            {mutation.isPending && <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />}
            {mutation.isPending ? 'Sending invitation…' : 'Send invitation'}
          </button>
        </div>
      </form>
    </section>
  )
}

function EditAccessForm({
  user,
  roles,
  locations,
  isOwner,
}: {
  user: UserSummary
  roles: RoleSummary[]
  locations: LocationSummary[]
  isOwner: boolean
}) {
  const queryClient = useQueryClient()
  const form = useForm<EditAccessValues>({
    resolver: zodResolver(editAccessSchema),
    defaultValues: {
      name: user.name,
      email: user.email ?? '',
      user_identifier: user.user_identifier ?? '',
      role_code: user.role_code ?? '',
      membership_status: user.membership_status === 'disabled' ? 'disabled' : 'active',
      location_ids: user.locations.map((location) => location.id),
    },
  })
  const mutation = useMutation({
    mutationFn: (input: UserUpdateInput) => updateUser(user.id, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['identity', 'users'] })
    },
  })

  const save = form.handleSubmit((values) => {
    const changed: UserUpdateInput = {}
    if (form.formState.dirtyFields.name) {
      changed.name = values.name.trim()
    }
    if (form.formState.dirtyFields.email && values.email.trim()) {
      changed.email = values.email.trim().toLowerCase()
    }
    if (form.formState.dirtyFields.user_identifier) {
      changed.user_identifier = values.user_identifier.trim().toLowerCase()
    }
    if (form.formState.dirtyFields.role_code) {
      changed.role_code = values.role_code
    }
    if (form.formState.dirtyFields.membership_status) {
      changed.membership_status = values.membership_status
    }
    if (form.formState.dirtyFields.location_ids) {
      changed.location_ids = values.location_ids
    }
    if (Object.keys(changed).length > 0) {
      mutation.mutate(changed)
    }
  })

  return (
    <details className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <summary className="cursor-pointer text-sm font-medium text-indigo-800">Edit user</summary>
      {mutation.isError && (
        <p role="alert" className="mt-3 text-sm text-rose-700">
          {getApiErrorMessage(mutation.error, 'Access could not be updated.')}
        </p>
      )}
      {mutation.isSuccess && (
        <p role="status" className="mt-3 text-sm text-emerald-700">Access updated.</p>
      )}
      <form className="mt-3 grid gap-3 sm:grid-cols-2" onSubmit={save}>
        <label className="block">
          <span className="text-xs font-medium text-slate-700">Name</span>
          <input className={inputClass} autoComplete="name" {...form.register('name')} />
          {form.formState.errors.name && (
            <span className="mt-1 block text-xs text-rose-700">
              {form.formState.errors.name.message}
            </span>
          )}
        </label>
        <label className="block">
          <span className="text-xs font-medium text-slate-700">Email</span>
          <input className={inputClass} autoComplete="email" type="email" {...form.register('email')} />
          {form.formState.errors.email && (
            <span className="mt-1 block text-xs text-rose-700">
              {form.formState.errors.email.message}
            </span>
          )}
        </label>
        <label className="block">
          <span className="text-xs font-medium text-slate-700">User ID</span>
          <input
            aria-describedby={form.formState.errors.user_identifier ? 'edit-user-id-error' : undefined}
            aria-invalid={Boolean(form.formState.errors.user_identifier)}
            className={inputClass}
            {...form.register('user_identifier')}
          />
          {form.formState.errors.user_identifier && (
            <span id="edit-user-id-error" role="alert" className="mt-1 block text-xs text-rose-700">
              {form.formState.errors.user_identifier.message}
            </span>
          )}
        </label>
        <label className="block">
          <span className="text-xs font-medium text-slate-700">Role</span>
          <select className={inputClass} {...form.register('role_code')}>
            {roles
              .filter((role) => isOwner || role.code !== 'owner')
              .map((role) => (
                <option key={role.code} value={role.code}>{role.name}</option>
              ))}
          </select>
        </label>
        {user.membership_status !== 'invited' && (
          <label className="block">
            <span className="text-xs font-medium text-slate-700">Membership status</span>
            <select className={inputClass} {...form.register('membership_status')}>
              <option value="active">Active</option>
              <option value="disabled">Disabled</option>
            </select>
          </label>
        )}
        <fieldset className="sm:col-span-2">
          <legend className="text-xs font-medium text-slate-700">Assigned locations</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {locations.map((location) => (
              <label key={location.id} className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" value={location.id} {...form.register('location_ids')} />
                <span>{location.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="sm:col-span-2">
          <button
            className="min-h-9 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
            disabled={mutation.isPending || !form.formState.isDirty}
            type="submit"
          >
            {mutation.isPending ? 'Saving…' : 'Save access'}
          </button>
        </div>
      </form>
    </details>
  )
}

function UserRow({
  user,
  roles,
  locations,
  isOwner,
  isSelf,
  canManage,
}: {
  user: UserSummary
  roles: RoleSummary[]
  locations: LocationSummary[]
  isOwner: boolean
  isSelf: boolean
  canManage: boolean
}) {
  const queryClient = useQueryClient()
  const inviteMutation = useMutation({
    mutationFn: () => resendInvite(user.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['identity', 'users'] }),
  })
  const resetMutation = useMutation({
    mutationFn: () => sendPasswordReset(user.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['identity', 'users'] }),
  })

  return (
    <tr className="border-t border-slate-100 align-top">
      <td className="px-4 py-4">
        <p className="font-medium text-slate-950">{user.name}</p>
        <p className="mt-1 text-xs text-slate-500">{user.email ?? 'No email'}</p>
      </td>
      <td className="px-4 py-4 text-sm text-slate-700">{user.user_identifier ?? '—'}</td>
      <td className="px-4 py-4 text-sm text-slate-700">{user.role_name ?? 'Unassigned'}</td>
      <td className="px-4 py-4">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
          {user.membership_status}
        </span>
        <p className="mt-2 max-w-56 text-xs text-slate-500">
          {user.locations.map((location) => location.name).join(', ') || 'No locations assigned'}
        </p>
      </td>
      <td className="min-w-52 px-4 py-4">
        {canManage && !isSelf && (isOwner || user.role_code !== 'owner') && (
          <EditAccessForm
            key={JSON.stringify([
              user.name,
              user.email,
              user.user_identifier,
              user.role_code,
              user.membership_status,
              user.locations.map((location) => location.id),
            ])}
            user={user}
            roles={roles}
            locations={locations}
            isOwner={isOwner}
          />
        )}
        {canManage && user.membership_status === 'invited' && (isOwner || user.role_code !== 'owner') && (
          <button
            className="mt-2 min-h-9 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            disabled={inviteMutation.isPending}
            onClick={() => inviteMutation.mutate()}
            type="button"
          >
            Resend invite
          </button>
        )}
        {canManage && user.membership_status === 'active' && !isSelf && (
          <button
            className="mt-2 min-h-9 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            disabled={resetMutation.isPending}
            onClick={() => resetMutation.mutate()}
            type="button"
          >
            Reset password
          </button>
        )}
        {(inviteMutation.isError || resetMutation.isError) && (
          <p role="alert" className="mt-2 text-xs text-rose-700">
            {getApiErrorMessage(
              inviteMutation.error ?? resetMutation.error,
              'The requested action failed.',
            )}
          </p>
        )}
      </td>
    </tr>
  )
}

function UserManagementPage() {
  const { session, logout, selectLocation } = useAuth()
  const [search, setSearch] = useState('')
  const usersQuery = useQuery({
    queryKey: ['identity', 'users', search],
    queryFn: () => getUsers(search),
  })
  const canManage = session?.permissions.includes('users.manage') ?? false
  const rolesQuery = useQuery({
    queryKey: ['identity', 'roles'],
    queryFn: getRoles,
    enabled: canManage,
  })
  const locationsQuery = useQuery({
    queryKey: ['identity', 'locations'],
    queryFn: () => getLocations(),
    enabled: canManage,
  })
  const isOwner = session?.role_code === 'owner'
  const hasAudit = session?.permissions.includes('audit.read') ?? false
  const canReadCompany = session?.permissions.includes('company.read') ?? false
  const canReadLocations = session?.permissions.includes('locations.read') ?? false

  const logoutMutation = useMutation({
    mutationFn: logout,
  })
  const locationMutation = useMutation({
    mutationFn: selectLocation,
  })

  if (usersQuery.isPending || (canManage && (rolesQuery.isPending || locationsQuery.isPending))) {
    return (
      <main className="grid min-h-screen place-items-center text-sm text-slate-600">
        Loading users…
      </main>
    )
  }

  if (usersQuery.isError || (canManage && (rolesQuery.isError || locationsQuery.isError))) {
    return (
      <main className="grid min-h-screen place-items-center p-6">
        <p role="alert" className="rounded-xl border border-rose-200 bg-white p-5 text-sm text-rose-800">
          Could not load the user workspace. Refresh and try again.
        </p>
      </main>
    )
  }

  const roles = rolesQuery.data ?? []
  const locations = locationsQuery.data ?? []

  return (
    <main className="min-h-screen bg-[#f4f6fb] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div>
            <p className="text-sm font-semibold text-slate-950">POS Operations</p>
            <p className="mt-1 text-xs text-slate-500">{session?.tenant_name} · User administration</p>
          </div>
          <div className="flex items-center gap-3">
            {session && session.locations.length > 0 && (
              <label className="flex items-center gap-2 text-sm">
                <MapPin aria-hidden="true" size={16} className="text-slate-500" />
                <span className="sr-only">Active work location</span>
                <select
                  aria-label="Active work location"
                  className="min-h-10 rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                  value={session.current_location_id ?? ''}
                  onChange={(event) => {
                    if (event.target.value) {
                      locationMutation.mutate(event.target.value)
                    }
                  }}
                >
                  <option value="">No active location</option>
                  {session.locations.map((location) => (
                    <option key={location.id} value={location.id}>{location.name}</option>
                  ))}
                </select>
              </label>
            )}
            {hasAudit && (
              <Link className="text-sm font-medium text-indigo-700 hover:text-indigo-900" to="/audit">
                Audit log
              </Link>
            )}
            {canReadCompany && (
              <Link className="text-sm font-medium text-indigo-700 hover:text-indigo-900" to="/company">
                Company
              </Link>
            )}
            {canReadLocations && (
              <Link className="text-sm font-medium text-indigo-700 hover:text-indigo-900" to="/locations">
                Branches & locations
              </Link>
            )}
            <button
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              disabled={logoutMutation.isPending}
              onClick={() => logoutMutation.mutate()}
              type="button"
            >
              <LogOut aria-hidden="true" size={16} />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-5 py-8 sm:px-8">
        {locationMutation.isError && (
          <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            {getApiErrorMessage(locationMutation.error, 'Work location could not be changed.')}
          </p>
        )}
        {logoutMutation.isError && (
          <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            Sign out failed. Please retry.
          </p>
        )}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-700">
              Access management
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Users</h1>
            <p className="mt-2 text-sm text-slate-600">
              Manage tenant membership, role assignment, and direct work-location access.
            </p>
          </div>
          <label className="relative block w-full sm:max-w-xs">
            <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
            <span className="sr-only">Search users</span>
            <input
              className="min-h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              placeholder="Search users"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>

        {canManage && (
          roles.length > 0 ? (
            <CreateUserForm roles={roles} locations={locations} isOwner={isOwner} />
          ) : (
            <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              The built-in role catalog is unavailable. User invitations are disabled.
            </p>
          )
        )}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-3 px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-semibold text-slate-950">Tenant users</h2>
              <p className="mt-1 text-xs text-slate-500">
                {usersQuery.data?.total ?? 0} membership{usersQuery.data?.total === 1 ? '' : 's'}
              </p>
            </div>
            {usersQuery.isFetching && (
              <LoaderCircle aria-label="Refreshing users" className="animate-spin text-slate-500" size={18} />
            )}
          </div>
          {usersQuery.data?.items.length === 0 ? (
            <div className="border-t border-slate-100 px-5 py-12 text-center">
              <CircleAlert aria-hidden="true" className="mx-auto text-slate-400" size={22} />
              <p className="mt-3 text-sm font-medium text-slate-800">No users found</p>
              <p className="mt-1 text-sm text-slate-500">Try another search or invite a user.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Name / email</th>
                    <th className="px-4 py-3">User ID</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Membership / locations</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {usersQuery.data?.items.map((user) => (
                    <UserRow
                      key={user.id}
                      user={user}
                      roles={roles}
                      locations={locations}
                      isOwner={isOwner}
                      isSelf={user.id === session?.user_id}
                      canManage={canManage}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default UserManagementPage
