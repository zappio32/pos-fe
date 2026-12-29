import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useForm, type FieldPath } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import { getApiErrorMessage } from '../api/errors'
import { useAuth } from '../auth/AuthContext'
import {
  createEmployee,
  getEmployee,
  getEmployeeOptions,
  updateEmployee,
  type EmployeeDetail,
  type EmployeeInput,
  type EmployeeOptions,
} from '../api/employees'

const fieldClass =
  'mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-100'

const employeeFormSchema = z.object({
  full_name: z.string().trim().min(1, 'Enter a full name').max(200),
  login_user_id: z.string(),
  employer_registration: z.string().trim(),
  visa_sponsor: z.string().trim(),
  work_location_id: z.string(),
  designation_id: z.string(),
  department_id: z.string(),
  reports_to_id: z.string(),
  joining_date: z.string(),
  mobile: z.string().trim(),
  work_email: z.string().trim().email('Enter a valid work email').or(z.literal('')),
  nationality: z.string().trim(),
  arabic_name: z.string().trim(),
  known_as: z.string().trim(),
  gender: z.string().trim(),
  date_of_birth: z.string(),
  marital_status: z.string().trim(),
  work_schedule: z.string().trim(),
  grade: z.string().trim(),
  person_id_in_wps: z.string().trim(),
  personal_email: z.string().trim().email('Enter a valid personal email').or(z.literal('')),
  home_address: z.string().trim(),
  emergency_contact_name: z.string().trim(),
  emergency_contact_phone: z.string().trim(),
  emergency_relationship: z.string().trim(),
  paid_by: z.string().trim(),
  bank_or_exchange_house: z.string().trim(),
  iban: z.string().trim(),
  card_or_account_number: z.string().trim(),
  commission_on_own_sales: z
    .string()
    .trim()
    .refine((value) => value === '' || Number.isFinite(Number(value)), 'Enter a number'),
  bank_routing_code: z
    .string()
    .trim()
    .regex(/^$|^\d{9}$/, 'Enter a 9-digit routing code'),
})

type EmployeeFormValues = z.infer<typeof employeeFormSchema>

const defaultValues: EmployeeFormValues = {
  full_name: '',
  login_user_id: '',
  employer_registration: '',
  visa_sponsor: '',
  work_location_id: '',
  designation_id: '',
  department_id: '',
  reports_to_id: '',
  joining_date: '',
  mobile: '',
  work_email: '',
  nationality: '',
  arabic_name: '',
  known_as: '',
  gender: '',
  date_of_birth: '',
  marital_status: '',
  work_schedule: '',
  grade: '',
  person_id_in_wps: '',
  personal_email: '',
  home_address: '',
  emergency_contact_name: '',
  emergency_contact_phone: '',
  emergency_relationship: '',
  paid_by: '',
  bank_or_exchange_house: '',
  iban: '',
  card_or_account_number: '',
  commission_on_own_sales: '',
  bank_routing_code: '',
}

function TextField({
  form,
  name,
  label,
  type = 'text',
  required = false,
  helperText,
}: {
  form: ReturnType<typeof useForm<EmployeeFormValues>>
  name: FieldPath<EmployeeFormValues>
  label: string
  type?: 'text' | 'email' | 'tel' | 'date' | 'number'
  required?: boolean
  helperText?: string
}) {
  const error = form.formState.errors[name]?.message
  const id = `employee-${name}`

  return (
    <label className="block text-sm font-medium text-slate-700" htmlFor={id}>
      {label}{required && <span aria-hidden="true"> *</span>}
      <input
        aria-invalid={Boolean(error)}
        aria-required={required}
        className={fieldClass}
        id={id}
        maxLength={name === 'bank_routing_code' ? 9 : undefined}
        step={type === 'number' ? 'any' : undefined}
        type={type}
        {...form.register(name)}
      />
      {helperText && <span className="mt-1 block text-xs font-normal text-slate-500">{helperText}</span>}
      {error && <span className="mt-1 block text-xs font-normal text-rose-700">{error}</span>}
    </label>
  )
}

function SelectField({
  form,
  name,
  label,
  options,
  placeholder,
  isLoading = false,
}: {
  form: ReturnType<typeof useForm<EmployeeFormValues>>
  name: 'login_user_id' | 'work_location_id' | 'designation_id' | 'department_id' | 'reports_to_id'
  label: string
  options: Array<{ id: string; name: string; detail?: string | null }>
  placeholder: string
  isLoading?: boolean
}) {
  const id = `employee-${name}`

  return (
    <label className="block text-sm font-medium text-slate-700" htmlFor={id}>
      {label}
      <select className={fieldClass} disabled={isLoading} id={id} {...form.register(name)}>
        <option value="">{isLoading ? 'Loading…' : placeholder}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}{option.detail ? ` (${option.detail})` : ''}
          </option>
        ))}
      </select>
    </label>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-slate-200 p-4">
      <h3 className="font-medium text-slate-900">{title}</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  )
}

function toEmployeeInput(
  values: EmployeeFormValues,
  canEditSalary: boolean,
): EmployeeInput {
  const nullable = (value: string) => value.trim() || null
  const optionalDate = (value: string) => value || null

  return {
    full_name: values.full_name.trim(),
    login_user_id: nullable(values.login_user_id),
    employer_registration: nullable(values.employer_registration),
    visa_sponsor: nullable(values.visa_sponsor),
    work_location_id: nullable(values.work_location_id),
    designation_id: nullable(values.designation_id),
    department_id: nullable(values.department_id),
    reports_to_id: nullable(values.reports_to_id),
    joining_date: optionalDate(values.joining_date),
    mobile: nullable(values.mobile),
    work_email: nullable(values.work_email),
    nationality: nullable(values.nationality),
    arabic_name: nullable(values.arabic_name),
    known_as: nullable(values.known_as),
    gender: nullable(values.gender),
    date_of_birth: optionalDate(values.date_of_birth),
    marital_status: nullable(values.marital_status),
    work_schedule: nullable(values.work_schedule),
    grade: nullable(values.grade),
    person_id_in_wps: nullable(values.person_id_in_wps),
    personal_email: nullable(values.personal_email),
    home_address: nullable(values.home_address),
    emergency_contact_name: nullable(values.emergency_contact_name),
    emergency_contact_phone: nullable(values.emergency_contact_phone),
    emergency_relationship: nullable(values.emergency_relationship),
    ...(canEditSalary
      ? {
          paid_by: nullable(values.paid_by),
          bank_or_exchange_house: nullable(values.bank_or_exchange_house),
          iban: nullable(values.iban),
          card_or_account_number: nullable(values.card_or_account_number),
          commission_on_own_sales: nullable(values.commission_on_own_sales)
            ? Number(values.commission_on_own_sales)
            : null,
          bank_routing_code: nullable(values.bank_routing_code),
        }
      : {}),
  }
}

function toEmployeeFormValues(employee: EmployeeDetail): EmployeeFormValues {
  return {
    full_name: employee.full_name,
    login_user_id: employee.login_user_id ?? '',
    employer_registration: employee.employer_registration ?? '',
    visa_sponsor: employee.visa_sponsor ?? '',
    work_location_id: employee.work_location_id ?? '',
    designation_id: employee.designation_id ?? '',
    department_id: employee.department_id ?? '',
    reports_to_id: employee.reports_to_id ?? '',
    joining_date: employee.joining_date ?? '',
    mobile: employee.mobile ?? '',
    work_email: employee.work_email ?? '',
    nationality: employee.nationality ?? '',
    arabic_name: employee.arabic_name ?? '',
    known_as: employee.known_as ?? '',
    gender: employee.gender ?? '',
    date_of_birth: employee.date_of_birth ?? '',
    marital_status: employee.marital_status ?? '',
    work_schedule: employee.work_schedule ?? '',
    grade: employee.grade ?? '',
    person_id_in_wps: employee.person_id_in_wps ?? '',
    personal_email: employee.personal_email ?? '',
    home_address: employee.home_address ?? '',
    emergency_contact_name: employee.emergency_contact_name ?? '',
    emergency_contact_phone: employee.emergency_contact_phone ?? '',
    emergency_relationship: employee.emergency_relationship ?? '',
    paid_by: employee.paid_by ?? '',
    bank_or_exchange_house: employee.bank_or_exchange_house ?? '',
    iban: employee.iban ?? '',
    card_or_account_number: employee.card_or_account_number ?? '',
    commission_on_own_sales:
      employee.commission_on_own_sales === null ||
      employee.commission_on_own_sales === undefined
        ? ''
        : String(employee.commission_on_own_sales),
    bank_routing_code: employee.bank_routing_code ?? '',
  }
}

export default function HumanResourcesEmployeeCreationPage() {
  const navigate = useNavigate()
  const { employeeId } = useParams()
  const isEditing = Boolean(employeeId)
  const { session } = useAuth()
  const canEditSalary = session?.permissions.includes('employees.pay') ?? false
  const queryClient = useQueryClient()
  const employeeQuery = useQuery({
    queryKey: ['hrms', 'employee', employeeId],
    queryFn: () => {
      if (!employeeId) {
        throw new Error('Employee ID is required.')
      }
      return getEmployee(employeeId)
    },
    enabled: isEditing,
  })
  const optionsQuery = useQuery({
    queryKey: ['hrms', 'employee-options'],
    queryFn: getEmployeeOptions,
  })
  const form = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeFormSchema),
    defaultValues,
  })
  const {
    formState: { isDirty },
    reset,
  } = form
  useEffect(() => {
    if (employeeQuery.data && !isDirty) {
      reset(toEmployeeFormValues(employeeQuery.data))
    }
  }, [employeeQuery.data, isDirty, reset])
  const saveMutation = useMutation({
    mutationFn: (input: EmployeeInput) =>
      employeeId ? updateEmployee(employeeId, input) : createEmployee(input),
    onSuccess: async (employee) => {
      await queryClient.invalidateQueries({ queryKey: ['hrms', 'employees'] })
      if (employeeId) {
        await queryClient.invalidateQueries({ queryKey: ['hrms', 'employee', employeeId] })
        navigate(`/hrms/employees/${employeeId}`, {
          state: { updatedEmployee: employee.full_name },
        })
      } else {
        navigate('/hrms/employees', {
          state: { createdEmployee: employee.full_name },
        })
      }
    },
  })
  const options: EmployeeOptions = optionsQuery.data ?? {
    locations: [],
    departments: [],
    designations: [],
    reports_to: [],
    logins: [],
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <section className="mx-auto max-w-5xl">
        <header className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Human resources</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">Employees</h1>
          <nav aria-label="Human resources navigation" className="mt-5 flex flex-wrap gap-2 border-b border-slate-200">
            <Link className="px-3 py-2 text-sm font-medium text-slate-500" to="/hrms">Overview</Link>
            <Link aria-current="page" className="border-b-2 border-indigo-600 px-3 py-2 text-sm font-medium text-indigo-700" to="/hrms/employees">
              Employees
            </Link>
            <Link className="px-3 py-2 text-sm font-medium text-slate-500" to="/hrms/analytics">Analytics</Link>
            <Link className="px-3 py-2 text-sm font-medium text-slate-500" to="/hrms/setup/recruitment">HR setup</Link>
          </nav>
        </header>

        <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-slate-900">
              {isEditing ? 'Edit employee' : 'New employee'}
            </h2>
            <Link
              className="text-sm font-medium text-indigo-700 hover:text-indigo-900"
              to={employeeId ? `/hrms/employees/${employeeId}` : '/hrms/employees'}
            >
              {isEditing ? 'Back to employee' : 'Back to employees'}
            </Link>
          </div>

          {isEditing && employeeQuery.isPending && (
            <p className="mt-4 text-sm text-slate-600" role="status">Loading employee…</p>
          )}
          {isEditing && employeeQuery.isError && (
            <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800" role="alert">
              {getApiErrorMessage(employeeQuery.error, 'Employee details could not be loaded.')}
            </p>
          )}
          {optionsQuery.isError && (
            <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800" role="alert">
              {getApiErrorMessage(optionsQuery.error, 'Employee dropdown data could not be loaded.')}
            </p>
          )}
          {saveMutation.isError && (
            <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800" role="alert">
              {getApiErrorMessage(saveMutation.error, 'The employee could not be saved.')}
            </p>
          )}

          {(!isEditing || employeeQuery.data) && (
            <form
              aria-label={isEditing ? 'Edit employee form' : 'New employee form'}
              aria-busy={saveMutation.isPending}
              className="mt-5 space-y-5"
              noValidate
              onSubmit={form.handleSubmit((values) =>
                saveMutation.mutate(toEmployeeInput(values, canEditSalary)),
              )}
            >
            <Section title={isEditing ? 'Employee details' : 'New employee'}>
              <TextField form={form} label="Full name" name="full_name" required />
              <SelectField
                form={form}
                label="Login"
                name="login_user_id"
                options={options.logins.map((login) => ({
                  id: login.id,
                  name: login.name,
                  detail: login.user_identifier,
                }))}
                placeholder="No login"
                isLoading={optionsQuery.isPending}
              />
              <label className="flex min-h-10 items-center gap-2 text-sm font-medium text-slate-700">
                <input aria-label="Make a user of this application" className="size-4" disabled type="checkbox" />
                Make a user of this application
                <span className="text-xs font-normal text-slate-500">
                  Create or invite logins from User management.
                </span>
              </label>
              <TextField
                form={form}
                label="Employer registration"
                name="employer_registration"
                helperText="Employer registration records are not yet available as a New POS master."
              />
              <TextField
                form={form}
                label="Visa sponsor"
                name="visa_sponsor"
                helperText="Enter the registration name; no sponsor options are configured."
              />
              <SelectField
                form={form}
                label="Work location"
                name="work_location_id"
                options={options.locations}
                placeholder="Company-wide"
                isLoading={optionsQuery.isPending}
              />
              <SelectField
                form={form}
                label="Designation"
                name="designation_id"
                options={options.designations}
                placeholder="Not set"
                isLoading={optionsQuery.isPending}
              />
              <SelectField
                form={form}
                label="Department"
                name="department_id"
                options={options.departments}
                placeholder="Not set"
                isLoading={optionsQuery.isPending}
              />
              <SelectField
                form={form}
                label="Reports to"
                name="reports_to_id"
                options={options.reports_to}
                placeholder="Find an employee"
                isLoading={optionsQuery.isPending}
              />
              <TextField form={form} label="Joining date" name="joining_date" type="date" />
              <TextField form={form} label="Mobile" name="mobile" type="tel" />
              <TextField form={form} label="Work email" name="work_email" type="email" />
              <TextField
                form={form}
                label="Nationality"
                name="nationality"
                helperText="Nationality choices are not available from a verified data source."
              />
            </Section>

            <details className="rounded-lg border border-slate-200 p-4">
              <summary className="cursor-pointer font-medium text-slate-900">More details</summary>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <TextField form={form} label="Arabic name" name="arabic_name" />
                <TextField form={form} label="Known as" name="known_as" />
                <TextField form={form} label="Gender" name="gender" />
                <TextField form={form} label="Date of birth" name="date_of_birth" type="date" />
                <TextField form={form} label="Marital status" name="marital_status" />
                <TextField form={form} label="Work schedule" name="work_schedule" />
                <TextField form={form} label="Grade" name="grade" />
                <TextField form={form} label="Person id in WPS (labour card or employee card)" name="person_id_in_wps" />
                <TextField form={form} label="Personal email" name="personal_email" type="email" />
                <TextField form={form} label="Home address" name="home_address" />
                <TextField form={form} label="Emergency contact name" name="emergency_contact_name" />
                <TextField form={form} label="Emergency contact phone" name="emergency_contact_phone" type="tel" />
                <TextField form={form} label="Their relationship" name="emergency_relationship" />
              </div>
            </details>

            {canEditSalary && (
              <details className="rounded-lg border border-slate-200 p-4">
                <summary className="cursor-pointer font-medium text-slate-900">Salary payment</summary>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <TextField form={form} label="Paid by" name="paid_by" />
                  <TextField form={form} label="Bank or exchange house" name="bank_or_exchange_house" />
                  <TextField form={form} label="IBAN" name="iban" />
                  <TextField form={form} label="Card or account number" name="card_or_account_number" />
                  <TextField form={form} label="Commission on own sales (%)" name="commission_on_own_sales" type="number" />
                  <TextField
                    form={form}
                    label="Bank or exchange house routing code (9 digits)"
                    name="bank_routing_code"
                    helperText="Enter exactly 9 digits."
                  />
                </div>
              </details>
            )}

            <div className="flex justify-end gap-3">
              <button
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                disabled={saveMutation.isPending}
                onClick={() =>
                  navigate(
                    employeeId ? `/hrms/employees/${employeeId}` : '/hrms/employees',
                  )
                }
                type="button"
              >
                Cancel
              </button>
              <button
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={saveMutation.isPending}
                type="submit"
              >
                {saveMutation.isPending ? 'Saving…' : isEditing ? 'Save' : 'New employee'}
              </button>
            </div>
            </form>
          )}
        </section>
      </section>
    </main>
  )
}
