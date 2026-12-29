import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LoaderCircle, Pencil, Plus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import {
  createLocation,
  getManagedLocations,
  updateLocation,
  type Emirate,
  type LocationDetails,
  type LocationType,
  type LocationUpdateInput,
} from '../api/business'
import { getApiErrorMessage } from '../api/errors'
import { useAuth } from '../auth/AuthContext'

const locationTypes: LocationType[] = ['branch', 'store', 'office', 'warehouse']
const otherLocationTypes: LocationType[] = ['store', 'office', 'warehouse']
const emirates: Emirate[] = [
  'Abu Dhabi',
  'Dubai',
  'Sharjah',
  'Ajman',
  'Umm Al Quwain',
  'Ras Al Khaimah',
  'Fujairah',
]

const locationSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name').max(200),
  code: z.string().trim().max(40),
  name_ar: z.string().trim().max(200),
  contact_email: z.string().trim().email('Enter a valid email address').or(z.literal('')),
  contact_phone: z.string().trim().max(50),
  address: z.string().trim().max(2000),
  address_ar: z.string().trim().max(2000),
  emirate: z.enum(emirates).or(z.literal('')),
  location_type: z.enum(locationTypes),
})

type LocationFormValues = z.infer<typeof locationSchema>
type LocationTab = 'branches' | 'locations'

const fieldClass =
  'mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100'

function EditLocationForm({
  location,
  onSave,
  onCancel,
  isSaving,
}: {
  location: LocationDetails
  onSave: (locationId: string, values: LocationUpdateInput) => void
  onCancel: () => void
  isSaving: boolean
}) {
  const form = useForm<LocationFormValues>({
    resolver: zodResolver(locationSchema),
    defaultValues: {
      name: location.name,
      code: location.code ?? '',
      name_ar: location.name_ar ?? '',
      contact_email: location.contact_email ?? '',
      contact_phone: location.contact_phone ?? '',
      address: location.address ?? '',
      address_ar: location.address_ar ?? '',
      emirate: location.emirate ?? '',
      location_type: location.location_type as LocationType,
    },
  })

  useEffect(() => {
    form.reset({
      name: location.name,
      code: location.code ?? '',
      name_ar: location.name_ar ?? '',
      contact_email: location.contact_email ?? '',
      contact_phone: location.contact_phone ?? '',
      address: location.address ?? '',
      address_ar: location.address_ar ?? '',
      emirate: location.emirate ?? '',
      location_type: location.location_type as LocationType,
    })
  }, [form, location])

  return (
    <form
      className="grid gap-3 md:grid-cols-[1fr_0.7fr_0.8fr_auto_auto]"
      onSubmit={form.handleSubmit((values) =>
        onSave(location.id, {
          name: values.name,
          code: values.code || null,
          name_ar: values.name_ar || null,
          contact_email: values.contact_email || null,
          contact_phone: values.contact_phone || null,
          address: values.address || null,
          address_ar: values.address_ar || null,
          emirate: values.emirate || null,
          location_type: values.location_type,
        }),
      )}
    >
      <label className="block">
        <span className="text-xs font-medium text-slate-700">Name</span>
        <input className={fieldClass} {...form.register('name')} />
        {form.formState.errors.name && (
          <span className="mt-1 block text-xs text-rose-700">
            {form.formState.errors.name.message}
          </span>
        )}
      </label>
      <label className="block">
        <span className="text-xs font-medium text-slate-700">Code</span>
        <input className={fieldClass} {...form.register('code')} />
      </label>
      {location.location_type === 'branch' && (
        <>
          <label className="block">
            <span className="text-xs font-medium text-slate-700">Name (Arabic)</span>
            <input className={fieldClass} dir="auto" {...form.register('name_ar')} />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-700">Email</span>
            <input className={fieldClass} type="email" {...form.register('contact_email')} />
            {form.formState.errors.contact_email && (
              <span className="mt-1 block text-xs text-rose-700">
                {form.formState.errors.contact_email.message}
              </span>
            )}
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-700">Phone</span>
            <input className={fieldClass} {...form.register('contact_phone')} />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-700">Emirate</span>
            <select className={fieldClass} {...form.register('emirate')}>
              <option value="">Select an emirate</option>
              {emirates.map((emirate) => <option key={emirate}>{emirate}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-700">Address</span>
            <textarea className={`${fieldClass} min-h-20 py-2`} {...form.register('address')} />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-700">Address (Arabic)</span>
            <textarea
              className={`${fieldClass} min-h-20 py-2`}
              dir="auto"
              {...form.register('address_ar')}
            />
          </label>
        </>
      )}
      {location.location_type === 'branch' ? (
        <label className="block">
          <span className="text-xs font-medium text-slate-700">Type</span>
          <input className={fieldClass} value="Branch" readOnly />
        </label>
      ) : (
        <label className="block">
          <span className="text-xs font-medium text-slate-700">Type</span>
          <select className={fieldClass} {...form.register('location_type')}>
            {otherLocationTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </label>
      )}
      <button
        className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        disabled={isSaving}
        type="submit"
      >
        {isSaving && <LoaderCircle aria-hidden="true" className="animate-spin" size={15} />}
        Save
      </button>
      <button
        className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
        onClick={onCancel}
        type="button"
      >
        <X aria-hidden="true" size={15} />
        Cancel
      </button>
    </form>
  )
}

function LocationManagementPage() {
  const queryClient = useQueryClient()
  const { session } = useAuth()
  const canManageLocations = session?.permissions.includes('locations.manage') ?? false
  const canReadCompany = session?.permissions.includes('company.read') ?? false
  const canReadUsers = session?.permissions.includes('users.read') ?? false
  const [activeTab, setActiveTab] = useState<LocationTab>('branches')
  const [editingId, setEditingId] = useState<string | null>(null)
  const locationsQuery = useQuery({
    queryKey: ['business', 'locations', 'all'],
    queryFn: getManagedLocations,
  })
  const createForm = useForm<LocationFormValues>({
    resolver: zodResolver(locationSchema),
    defaultValues: {
      name: '',
      code: '',
      name_ar: '',
      contact_email: '',
      contact_phone: '',
      address: '',
      address_ar: '',
      emirate: '',
      location_type: 'branch',
    },
  })
  const createMutation = useMutation({
    mutationFn: createLocation,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['business', 'locations'] })
      createForm.reset({
        name: '',
        code: '',
        name_ar: '',
        contact_email: '',
        contact_phone: '',
        address: '',
        address_ar: '',
        emirate: '',
        location_type: activeTab === 'branches' ? 'branch' : 'store',
      })
    },
  })
  const updateMutation = useMutation({
    mutationFn: ({ locationId, values }: { locationId: string; values: LocationUpdateInput }) =>
      updateLocation(locationId, values),
    onSuccess: async () => {
      setEditingId(null)
      await queryClient.invalidateQueries({ queryKey: ['business', 'locations'] })
    },
  })

  useEffect(() => {
    createForm.setValue('location_type', activeTab === 'branches' ? 'branch' : 'store')
  }, [activeTab, createForm])

  if (locationsQuery.isPending) {
    return (
      <main className="grid min-h-screen place-items-center text-sm text-slate-600">
        Loading branches and locations…
      </main>
    )
  }

  if (locationsQuery.isError) {
    return (
      <main className="grid min-h-screen place-items-center p-6">
        <p role="alert" className="rounded-xl border border-rose-200 bg-white p-5 text-sm text-rose-800">
          {getApiErrorMessage(locationsQuery.error, 'Could not load branches and locations.')}
        </p>
      </main>
    )
  }

  const locations = locationsQuery.data ?? []
  const visibleLocations = locations.filter((location) =>
    activeTab === 'branches'
      ? location.location_type === 'branch'
      : location.location_type !== 'branch',
  )

  const saveLocation = (locationId: string, values: LocationUpdateInput) => {
    updateMutation.mutate({ locationId, values })
  }

  const toggleLocationStatus = (location: LocationDetails) => {
    updateMutation.mutate({
      locationId: location.id,
      values: { active: !location.active },
    })
  }

  return (
    <main className="min-h-screen bg-[#f4f6fb] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div>
            <p className="text-sm font-semibold text-slate-950">POS Operations</p>
            <p className="mt-1 text-xs text-slate-500">{session?.tenant_name} · Locations</p>
          </div>
          <nav aria-label="Company administration" className="flex items-center gap-4 text-sm">
            {canReadCompany && (
              <Link className="font-medium text-indigo-700 hover:text-indigo-900" to="/company">
                Company profile
              </Link>
            )}
            {canReadUsers && (
              <Link className="text-slate-600 hover:text-slate-900" to="/users">
                Users
              </Link>
            )}
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-5 py-8 sm:px-8">
        <section>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-700">
            Company administration
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            Branches & locations
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Branches are tenant-owned locations with the Branch type. Other locations remain available
            for stores, offices, and warehouses.
          </p>
        </section>

        <div className="flex gap-2" role="tablist" aria-label="Location category">
          <button
            aria-selected={activeTab === 'branches'}
            className={`min-h-10 rounded-lg px-4 text-sm font-semibold ${
              activeTab === 'branches'
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700'
            }`}
            onClick={() => setActiveTab('branches')}
            role="tab"
            type="button"
          >
            Branches
          </button>
          <button
            aria-selected={activeTab === 'locations'}
            className={`min-h-10 rounded-lg px-4 text-sm font-semibold ${
              activeTab === 'locations'
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700'
            }`}
            onClick={() => setActiveTab('locations')}
            role="tab"
            type="button"
          >
            Other locations
          </button>
        </div>

        {(createMutation.isError || updateMutation.isError) && (
          <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            {getApiErrorMessage(
              createMutation.error ?? updateMutation.error,
              'The location could not be saved.',
            )}
          </p>
        )}
        {createMutation.isSuccess && (
          <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
            {activeTab === 'branches' ? 'Branch' : 'Location'} created.
          </p>
        )}

        {canManageLocations && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start gap-3">
              <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-700">
                <Plus aria-hidden="true" size={18} />
              </div>
              <div>
                <h2 className="font-semibold text-slate-950">
                  Add {activeTab === 'branches' ? 'branch' : 'location'}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Codes are unique within this company. A code is optional.
                </p>
              </div>
            </div>
            <form
              className="mt-5 grid gap-4 md:grid-cols-[1fr_0.7fr_0.8fr_auto]"
              onSubmit={createForm.handleSubmit((values) =>
                createMutation.mutate({
                  ...values,
                  code: values.code || null,
                  name_ar: values.name_ar || null,
                  contact_email: values.contact_email || null,
                  contact_phone: values.contact_phone || null,
                  address: values.address || null,
                  address_ar: values.address_ar || null,
                  emirate: values.emirate || null,
                }),
              )}
            >
                <label className="block">
                  <span className="text-sm font-medium text-slate-800">Name</span>
                  <input className={fieldClass} {...createForm.register('name')} />
                  {createForm.formState.errors.name && (
                    <span className="mt-1 block text-xs text-rose-700">
                      {createForm.formState.errors.name.message}
                    </span>
                  )}
                </label>
                {activeTab === 'branches' && (
                  <>
                    <label className="block">
                      <span className="text-sm font-medium text-slate-800">Name (Arabic)</span>
                      <input className={fieldClass} dir="auto" {...createForm.register('name_ar')} />
                    </label>
                    <label className="block">
                      <span className="text-sm font-medium text-slate-800">Email</span>
                      <input
                        className={fieldClass}
                        type="email"
                        {...createForm.register('contact_email')}
                      />
                      {createForm.formState.errors.contact_email && (
                        <span className="mt-1 block text-xs text-rose-700">
                          {createForm.formState.errors.contact_email.message}
                        </span>
                      )}
                    </label>
                    <label className="block">
                      <span className="text-sm font-medium text-slate-800">Phone</span>
                      <input className={fieldClass} {...createForm.register('contact_phone')} />
                    </label>
                    <label className="block">
                      <span className="text-sm font-medium text-slate-800">Emirate</span>
                      <select className={fieldClass} {...createForm.register('emirate')}>
                        <option value="">Select an emirate</option>
                        {emirates.map((emirate) => <option key={emirate}>{emirate}</option>)}
                      </select>
                    </label>
                    <label className="block">
                      <span className="text-sm font-medium text-slate-800">Address</span>
                      <textarea
                        className={`${fieldClass} min-h-20 py-2`}
                        {...createForm.register('address')}
                      />
                    </label>
                    <label className="block">
                      <span className="text-sm font-medium text-slate-800">Address (Arabic)</span>
                      <textarea
                        className={`${fieldClass} min-h-20 py-2`}
                        dir="auto"
                        {...createForm.register('address_ar')}
                      />
                    </label>
                  </>
                )}
                <label className="block">
                  <span className="text-sm font-medium text-slate-800">Code</span>
                  <input className={fieldClass} {...createForm.register('code')} />
                  {createForm.formState.errors.code && (
                    <span className="mt-1 block text-xs text-rose-700">
                      {createForm.formState.errors.code.message}
                    </span>
                  )}
                </label>
                {activeTab === 'branches' ? (
                  <label className="block">
                    <span className="text-sm font-medium text-slate-800">Type</span>
                    <input className={fieldClass} value="Branch" readOnly />
                  </label>
                ) : (
                  <label className="block">
                    <span className="text-sm font-medium text-slate-800">Type</span>
                    <select className={fieldClass} {...createForm.register('location_type')}>
                      {otherLocationTypes.map((type) => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </label>
                )}
                <button
                  className="mt-6 inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={createMutation.isPending}
                  type="submit"
                >
                  {createMutation.isPending && <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />}
                  Add
                </button>
              </form>
          </section>
        )}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-3 px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-semibold text-slate-950">
                {activeTab === 'branches' ? 'Branches' : 'Other locations'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {visibleLocations.length} record{visibleLocations.length === 1 ? '' : 's'}
              </p>
            </div>
            {locationsQuery.isFetching && (
              <LoaderCircle aria-label="Refreshing locations" className="animate-spin text-slate-500" size={18} />
            )}
          </div>
          {visibleLocations.length === 0 ? (
            <div className="border-t border-slate-100 px-5 py-12 text-center">
              <p className="text-sm font-medium text-slate-800">
                No {activeTab === 'branches' ? 'branches' : 'locations'} found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Add a {activeTab === 'branches' ? 'branch' : 'location'} to get started.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">Emirate</th>
                    <th className="px-4 py-3">Status</th>
                    {canManageLocations && <th className="px-4 py-3">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {visibleLocations.map((location) => (
                    <tr className="border-t border-slate-100" key={location.id}>
                      {canManageLocations && editingId === location.id ? (
                        <td className="px-4 py-4" colSpan={7}>
                          <EditLocationForm
                            isSaving={updateMutation.isPending}
                            location={location}
                            onCancel={() => setEditingId(null)}
                            onSave={saveLocation}
                          />
                        </td>
                      ) : (
                        <>
                          <td className="px-4 py-4 text-sm font-medium text-slate-900">
                            {location.name}
                            {(location.name_ar || location.address) && (
                              <span className="mt-1 block text-xs font-normal text-slate-500">
                                {[location.name_ar, location.address].filter(Boolean).join(' · ')}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-600">{location.code ?? '—'}</td>
                          <td className="px-4 py-4 text-sm capitalize text-slate-600">
                            {location.location_type}
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-600">
                            {location.contact_email ?? '—'}
                            {location.contact_phone && (
                              <span className="mt-1 block text-xs">{location.contact_phone}</span>
                            )}
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-600">{location.emirate ?? '—'}</td>
                          <td className="px-4 py-4">
                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                location.active
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {location.active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          {canManageLocations && (
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-3 text-sm">
                                <button
                                  className="inline-flex items-center gap-1 font-medium text-indigo-700 hover:text-indigo-900"
                                  disabled={updateMutation.isPending}
                                  onClick={() => setEditingId(location.id)}
                                  type="button"
                                >
                                  <Pencil aria-hidden="true" size={14} />
                                  Edit
                                </button>
                                <button
                                  className="font-medium text-slate-700 hover:text-slate-950 disabled:opacity-60"
                                  disabled={updateMutation.isPending}
                                  onClick={() => toggleLocationStatus(location)}
                                  type="button"
                                >
                                  {location.active ? 'Deactivate' : 'Activate'}
                                </button>
                              </div>
                            </td>
                          )}
                        </>
                      )}
                    </tr>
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

export default LocationManagementPage
