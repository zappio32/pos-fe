import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  createHRModule,
  deleteHRModule,
  listHRModule,
  updateHRModule,
  type HRModuleRecord,
} from '../api/hrModules'

type Field = {
  name: string
  label: string
  type?: 'text' | 'date' | 'number' | 'boolean'
  required?: boolean
}

type ModuleConfig = {
  label: string
  resource: string
  fields: Field[]
}

const modules: ModuleConfig[] = [
  {
    label: 'Recruitment',
    resource: 'recruitment/requisitions',
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'department_id', label: 'Department ID' },
      { name: 'designation_id', label: 'Designation ID' },
      { name: 'location_id', label: 'Location ID' },
      { name: 'people_needed', label: 'People needed', type: 'number' },
      { name: 'needed_by', label: 'Needed by', type: 'date' },
    ],
  },
  {
    label: 'Appraisals',
    resource: 'appraisals/cycles',
    fields: [
      { name: 'name', label: 'Cycle name', required: true },
      { name: 'starts_on', label: 'Starts on', type: 'date', required: true },
      { name: 'ends_on', label: 'Ends on', type: 'date', required: true },
    ],
  },
  {
    label: 'KPI Set-up',
    resource: 'kpi/library',
    fields: [
      { name: 'name', label: 'KPI', required: true },
      { name: 'unit', label: 'Unit' },
      { name: 'better_when', label: 'Better when' },
      { name: 'measurement_description', label: 'How it is measured' },
      { name: 'designation_id', label: 'Designation ID' },
    ],
  },
  {
    label: 'Performance',
    resource: 'performance/objectives',
    fields: [
      { name: 'employee_id', label: 'Employee ID', required: true },
      { name: 'objective', label: 'Objective', required: true },
      { name: 'starts_on', label: 'Starts on', type: 'date', required: true },
      { name: 'ends_on', label: 'Ends on', type: 'date', required: true },
      { name: 'status', label: 'Status' },
    ],
  },
  {
    label: 'Attendance',
    resource: 'attendance',
    fields: [
      { name: 'employee_id', label: 'Employee ID', required: true },
      { name: 'attendance_date', label: 'Attendance date', type: 'date', required: true },
      { name: 'status', label: 'Status', required: true },
      { name: 'check_in', label: 'Check-in' },
      { name: 'check_out', label: 'Check-out' },
      { name: 'late', label: 'Late', type: 'boolean' },
    ],
  },
  {
    label: 'Documents',
    resource: 'documents',
    fields: [
      { name: 'employee_id', label: 'Employee ID', required: true },
      { name: 'document_type', label: 'Document type', required: true },
      { name: 'reference_number', label: 'Reference number' },
      { name: 'issue_date', label: 'Issue date', type: 'date' },
      { name: 'expiry_date', label: 'Expiry date', type: 'date' },
      { name: 'status', label: 'Status' },
    ],
  },
  {
    label: 'Contracts',
    resource: 'contracts',
    fields: [
      { name: 'employee_id', label: 'Employee ID', required: true },
      { name: 'contract_type', label: 'Contract type', required: true },
      { name: 'start_date', label: 'Start date', type: 'date', required: true },
      { name: 'end_date', label: 'End date', type: 'date' },
      { name: 'status', label: 'Status' },
      { name: 'renewal_information', label: 'Renewal information' },
    ],
  },
  {
    label: 'PRO Processes',
    resource: 'pro/processes',
    fields: [
      { name: 'employee_id', label: 'Employee ID', required: true },
      { name: 'template_id', label: 'Checklist template ID', required: true },
      { name: 'responsible_user_id', label: 'Responsible user ID' },
      { name: 'started_at', label: 'Started on', type: 'date', required: true },
      { name: 'completed_at', label: 'Completed on', type: 'date' },
      { name: 'fees', label: 'Fees', type: 'number' },
      { name: 'status', label: 'Status' },
    ],
  },
  {
    label: 'Insurance',
    resource: 'insurance/enrollments',
    fields: [
      { name: 'employee_id', label: 'Employee ID', required: true },
      { name: 'policy_id', label: 'Policy ID', required: true },
      { name: 'policy_reference', label: 'Policy reference' },
      { name: 'coverage_start', label: 'Coverage start', type: 'date', required: true },
      { name: 'coverage_end', label: 'Coverage end', type: 'date' },
      { name: 'status', label: 'Status' },
    ],
  },
]

function displayValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  return String(value)
}

export default function HRModulesPage() {
  const { module = 'recruitment' } = useParams()
  const config = modules.find((item) => item.resource.startsWith(`${module}/`) || item.resource === module) ?? modules[0]
  const [editing, setEditing] = useState<HRModuleRecord | null>(null)
  const [form, setForm] = useState<Record<string, string>>({})
  const [offset, setOffset] = useState(0)
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: ['hr-module', config.resource, offset],
    queryFn: () => listHRModule(config.resource, offset),
  })
  const mutation = useMutation({
    mutationFn: (values: Record<string, unknown>) =>
      editing
        ? updateHRModule(config.resource, editing.id, values)
        : createHRModule(config.resource, values),
    onSuccess: () => {
      setEditing(null)
      setForm({})
      queryClient.invalidateQueries({ queryKey: ['hr-module', config.resource] })
    },
  })
  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteHRModule(config.resource, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['hr-module', config.resource] }),
  })

  const columns = useMemo(() => config.fields.slice(0, 5), [config])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const values: Record<string, unknown> = {}
    for (const field of config.fields) {
      const value = form[field.name]
      if (!value) continue
      values[field.name] = field.type === 'number' ? Number(value) : field.type === 'boolean' ? value === 'true' : value
    }
    mutation.mutate(values)
  }

  const edit = (record: HRModuleRecord) => {
    setEditing(record)
    setForm(Object.fromEntries(config.fields.map((field) => [field.name, displayValue(record[field.name])])))
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <section className="mx-auto max-w-7xl">
        <header className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Human resources</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">{config.label}</h1>
          <nav className="mt-4 flex gap-2 overflow-x-auto" aria-label="HR module navigation">
            {modules.map((item) => (
              <Link
                key={item.resource}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm ${item.resource === config.resource ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'}`}
                to={`/hrms/modules/${item.resource.split('/')[0]}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>

        <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">{editing ? 'Edit record' : 'Add record'}</h2>
          <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={submit}>
            {config.fields.map((field) => (
              <label className="text-sm text-slate-700" key={field.name}>
                {field.label}
                {field.type === 'boolean' ? (
                  <select
                    className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2"
                    value={form[field.name] ?? ''}
                    onChange={(event) => setForm({ ...form, [field.name]: event.target.value })}
                  >
                    <option value="">Not set</option>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                ) : (
                  <input
                    className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2"
                    type={field.type ?? 'text'}
                    required={field.required}
                    value={form[field.name] ?? ''}
                    onChange={(event) => setForm({ ...form, [field.name]: event.target.value })}
                  />
                )}
              </label>
            ))}
            <div className="md:col-span-2 flex gap-2">
              <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white" type="submit">
                {editing ? 'Save changes' : 'Create'}
              </button>
              {editing && (
                <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm" onClick={() => { setEditing(null); setForm({}) }} type="button">
                  Cancel
                </button>
              )}
            </div>
          </form>
          {mutation.isError && <p className="mt-3 text-sm text-rose-700" role="alert">The record could not be saved.</p>}
        </section>

        <section className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {query.isPending && <p className="p-6 text-sm text-slate-600">Loading records…</p>}
          {query.isError && <p className="p-6 text-sm text-rose-700" role="alert">Records could not be loaded.</p>}
          {query.data && (
            <>
              {query.data.items.length === 0 ? (
                <p className="p-8 text-center text-sm text-slate-500">Nothing here yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-sm">
                    <thead className="bg-slate-50">
                      <tr>
                        {columns.map((field) => <th className="px-4 py-3 text-left font-medium text-slate-600" key={field.name}>{field.label}</th>)}
                        <th className="px-4 py-3 text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {query.data.items.map((record) => (
                        <tr key={record.id}>
                          {columns.map((field) => <td className="px-4 py-3" key={field.name}>{displayValue(record[field.name])}</td>)}
                          <td className="px-4 py-3">
                            <button className="mr-3 text-indigo-700" onClick={() => edit(record)} type="button">Edit</button>
                            <button className="text-rose-700" onClick={() => deleteMutation.mutate(record.id)} type="button">Delete</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 p-3 text-sm text-slate-600">
                <span>{query.data.total} rows</span>
                <div className="flex gap-2">
                  <button disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - 50))} type="button">Previous</button>
                  <button disabled={offset + 50 >= query.data.total} onClick={() => setOffset(offset + 50)} type="button">Next</button>
                </div>
              </div>
            </>
          )}
        </section>
      </section>
    </main>
  )
}
