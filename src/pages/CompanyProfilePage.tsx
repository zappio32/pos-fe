import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LoaderCircle } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import {
  getCompanyProfile,
  updateCompanyProfile,
  type BusinessType,
  type CompanyProfileUpdate,
  type Emirate,
  type Jurisdiction,
} from '../api/business'
import { getApiErrorMessage } from '../api/errors'
import { useAuth } from '../auth/AuthContext'

const emirates: Emirate[] = [
  'Abu Dhabi',
  'Dubai',
  'Sharjah',
  'Ajman',
  'Umm Al Quwain',
  'Ras Al Khaimah',
  'Fujairah',
]
const jurisdictions: Jurisdiction[] = ['Mainland', 'Free zone', 'Designated zone']
const businessTypes: BusinessType[] = [
  'Retail',
  'General retail',
  'Grocery and supermarket',
  'Fashion and apparel',
  'Electronics and mobiles',
  'Department store',
  'Furniture',
  'Modular furniture',
  'Modular kitchens',
  'Tiles and flooring',
  'Sanitary ware and bathrooms',
  'Building materials',
]

const companySchema = z.object({
  name: z.string().trim().min(1, 'Enter the company legal name').max(200),
  name_ar: z.string().trim().max(200),
  contact_email: z.string().trim().email('Enter a valid email address').or(z.literal('')),
  contact_phone: z.string().trim().max(50),
  registered_address: z.string().trim().max(2000),
  vat_trn: z.string().regex(/^\d{15}$/, 'Enter the 15-digit VAT TRN').or(z.literal('')),
  vat_registered: z.boolean(),
  emirate: z.enum(emirates).or(z.literal('')),
  jurisdiction: z.enum(jurisdictions).or(z.literal('')),
  business_type: z.enum(businessTypes).or(z.literal('')),
})

type CompanyFormValues = z.infer<typeof companySchema>

const fieldClass =
  'mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100'

function nullable<T extends string>(value: T | ''): T | null {
  return value === '' ? null : value
}

function CompanyProfilePage() {
  const queryClient = useQueryClient()
  const { refresh } = useAuth()
  const profileQuery = useQuery({
    queryKey: ['company', 'profile'],
    queryFn: getCompanyProfile,
  })
  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: '',
      name_ar: '',
      contact_email: '',
      contact_phone: '',
      registered_address: '',
      vat_trn: '',
      vat_registered: false,
      emirate: '',
      jurisdiction: '',
      business_type: '',
    },
  })
  const saveMutation = useMutation({
    mutationFn: updateCompanyProfile,
    onSuccess: async (profile) => {
      queryClient.setQueryData(['company', 'profile'], profile)
      await refresh()
    },
  })

  useEffect(() => {
    const profile = profileQuery.data
    if (!profile) return
    form.reset({
      name: profile.name,
      name_ar: profile.name_ar ?? '',
      contact_email: profile.contact_email ?? '',
      contact_phone: profile.contact_phone ?? '',
      registered_address: profile.registered_address ?? '',
      vat_trn: profile.vat_trn ?? '',
      vat_registered: profile.vat_registered,
      emirate: profile.emirate ?? '',
      jurisdiction: profile.jurisdiction ?? '',
      business_type: profile.business_type ?? '',
    })
  }, [form, profileQuery.data])

  if (profileQuery.isPending) {
    return (
      <main className="grid min-h-screen place-items-center text-sm text-slate-600">
        Loading company profile…
      </main>
    )
  }

  if (profileQuery.isError || !profileQuery.data) {
    return (
      <main className="grid min-h-screen place-items-center p-6">
        <p role="alert" className="rounded-xl border border-rose-200 bg-white p-5 text-sm text-rose-800">
          {getApiErrorMessage(profileQuery.error, 'Could not load the company profile.')}
        </p>
      </main>
    )
  }

  const submit = (values: CompanyFormValues) => {
    const payload: CompanyProfileUpdate = {
      name: values.name,
      name_ar: nullable(values.name_ar),
      contact_email: nullable(values.contact_email),
      contact_phone: nullable(values.contact_phone),
      registered_address: nullable(values.registered_address),
      vat_trn: nullable(values.vat_trn),
      vat_registered: values.vat_registered,
      emirate: nullable(values.emirate),
      jurisdiction: nullable(values.jurisdiction),
      business_type: nullable(values.business_type),
    }
    saveMutation.mutate(payload)
  }

  return (
    <main className="min-h-screen bg-[#f4f6fb] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div>
            <p className="text-sm font-semibold text-slate-950">POS Operations</p>
            <p className="mt-1 text-xs text-slate-500">{profileQuery.data.name} · Company</p>
          </div>
          <nav aria-label="Company administration" className="flex items-center gap-4 text-sm">
            <Link className="font-medium text-indigo-700 hover:text-indigo-900" to="/locations">
              Branches & locations
            </Link>
            <Link className="text-slate-600 hover:text-slate-900" to="/users">
              Users
            </Link>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-6 px-5 py-8 sm:px-8">
        <section>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-700">
            Company administration
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            Company profile
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Update company details used by this tenant. The company code remains read-only.
          </p>
        </section>

        {saveMutation.isError && (
          <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            {getApiErrorMessage(saveMutation.error, 'The company profile could not be saved.')}
          </p>
        )}
        {saveMutation.isSuccess && (
          <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
            Company profile saved.
          </p>
        )}

        <form
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
          onSubmit={form.handleSubmit(submit)}
        >
          <div className="grid gap-5 md:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-slate-800">Company legal name</span>
              <input className={fieldClass} autoComplete="organization" {...form.register('name')} />
              {form.formState.errors.name && (
                <span className="mt-1 block text-xs text-rose-700">
                  {form.formState.errors.name.message}
                </span>
              )}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-800">Company code</span>
              <input className={fieldClass} value={profileQuery.data.code ?? ''} readOnly />
              <span className="mt-1 block text-xs text-slate-500">
                Used for tenant sign-in and cannot be changed here.
              </span>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-800">Company name (Arabic)</span>
              <input className={fieldClass} dir="auto" {...form.register('name_ar')} />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-800">Contact email</span>
              <input
                className={fieldClass}
                autoComplete="email"
                type="email"
                {...form.register('contact_email')}
              />
              {form.formState.errors.contact_email && (
                <span className="mt-1 block text-xs text-rose-700">
                  {form.formState.errors.contact_email.message}
                </span>
              )}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-800">Contact phone</span>
              <input className={fieldClass} autoComplete="tel" {...form.register('contact_phone')} />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-800">Registered address</span>
              <textarea
                className={`${fieldClass} min-h-24 py-2`}
                autoComplete="street-address"
                {...form.register('registered_address')}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-800">VAT TRN</span>
              <input className={fieldClass} inputMode="numeric" {...form.register('vat_trn')} />
              {form.formState.errors.vat_trn && (
                <span className="mt-1 block text-xs text-rose-700">
                  {form.formState.errors.vat_trn.message}
                </span>
              )}
            </label>
            <label className="flex min-h-10 items-center gap-3 self-end pb-2 text-sm font-medium text-slate-800">
              <input
                className="size-4 accent-indigo-600"
                type="checkbox"
                {...form.register('vat_registered')}
              />
              VAT registered
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-800">Emirate</span>
              <select className={fieldClass} {...form.register('emirate')}>
                <option value="">Select an emirate</option>
                {emirates.map((emirate) => <option key={emirate}>{emirate}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-800">Jurisdiction</span>
              <select className={fieldClass} {...form.register('jurisdiction')}>
                <option value="">Select a jurisdiction</option>
                {jurisdictions.map((jurisdiction) => (
                  <option key={jurisdiction}>{jurisdiction}</option>
                ))}
              </select>
            </label>
            <label className="block md:col-span-2">
              <span className="text-sm font-medium text-slate-800">Type of business</span>
              <select className={fieldClass} {...form.register('business_type')}>
                <option value="">Select a business type</option>
                {businessTypes.map((businessType) => (
                  <option key={businessType}>{businessType}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-7 flex justify-end border-t border-slate-100 pt-5">
            <button
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              type="submit"
              disabled={saveMutation.isPending}
            >
              {saveMutation.isPending && <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />}
              {saveMutation.isPending ? 'Saving…' : 'Save company profile'}
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}

export default CompanyProfilePage
