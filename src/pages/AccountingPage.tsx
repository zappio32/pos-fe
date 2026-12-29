import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LoaderCircle, Plus } from 'lucide-react'
import { useState } from 'react'
import {
  cancelCustomerReceipt,
  createCustomerReceipt,
  getCustomerReceipts,
  cancelJournalEntry,
  createAccountingAccount,
  createJournalEntry,
  getAccountingAccounts,
  getBalanceSheet,
  getJournalEntries,
  getProfitLoss,
  getTrialBalance,
  postCustomerReceipt,
  postJournalEntry,
  reverseJournalEntry,
  type AccountingAccount,
} from '../api/accounting'
import { getCustomers, getSalesInvoices } from '../api/business'
import { getApiErrorMessage } from '../api/errors'
import { useAuth } from '../auth/AuthContext'

type Tab = 'accounts' | 'journals' | 'receipts' | 'reports'
type JournalLineDraft = { account_id: string; debit: string; credit: string }

const fieldClass =
  'mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100'

function localToday(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export default function AccountingPage() {
  const queryClient = useQueryClient()
  const { session } = useAuth()
  const canManage = session?.permissions.includes('accounting.manage') ?? false
  const canPost = session?.permissions.includes('accounting.post') ?? false
  const canCancel = session?.permissions.includes('accounting.cancel') ?? false
  const [tab, setTab] = useState<Tab>('accounts')
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  const [accountForm, setAccountForm] = useState(false)
  const [accountCode, setAccountCode] = useState('')
  const [accountName, setAccountName] = useState('')
  const [accountType, setAccountType] = useState<AccountingAccount['account_type']>('asset')
  const [accountParentId, setAccountParentId] = useState('')

  const [journalForm, setJournalForm] = useState(false)
  const [entryDate, setEntryDate] = useState(() => localToday())
  const [entryDescription, setEntryDescription] = useState('')
  const [entryLines, setEntryLines] = useState<JournalLineDraft[]>([
    { account_id: '', debit: '0', credit: '0' },
    { account_id: '', debit: '0', credit: '0' },
  ])

  const [reportDate, setReportDate] = useState(() => localToday())
  const [receiptForm, setReceiptForm] = useState(false)
  const [receiptCustomerId, setReceiptCustomerId] = useState('')
  const [receiptAccountId, setReceiptAccountId] = useState('')
  const [receiptDate, setReceiptDate] = useState(() => localToday())
  const [receiptAmount, setReceiptAmount] = useState('')
  const [receiptReference, setReceiptReference] = useState('')
  const [receiptAllocations, setReceiptAllocations] = useState<Array<{ invoice_id: string; amount: string }>>([
    { invoice_id: '', amount: '' },
  ])

  const accountsQuery = useQuery({
    queryKey: ['accounting', 'accounts', search],
    queryFn: () => getAccountingAccounts(search),
  })
  const journalsQuery = useQuery({
    queryKey: ['accounting', 'journals'],
    queryFn: () => getJournalEntries(),
  })
  const trialQuery = useQuery({
    queryKey: ['accounting', 'trial', reportDate],
    queryFn: () => getTrialBalance(reportDate),
  })
  const profitLossQuery = useQuery({
    queryKey: ['accounting', 'profit-loss', reportDate],
    queryFn: () => getProfitLoss(`${reportDate.slice(0, 7)}-01`, reportDate),
  })
  const balanceSheetQuery = useQuery({
    queryKey: ['accounting', 'balance-sheet', reportDate],
    queryFn: () => getBalanceSheet(reportDate),
  })
  const customersQuery = useQuery({
    queryKey: ['accounting', 'customers'],
    queryFn: () => getCustomers(),
  })
  const receiptsQuery = useQuery({
    queryKey: ['accounting', 'customer-receipts'],
    queryFn: () => getCustomerReceipts(),
  })
  const postedInvoicesQuery = useQuery({
    queryKey: ['accounting', 'posted-invoices'],
    queryFn: () => getSalesInvoices('', 'posted'),
  })

  const accountMutation = useMutation({
    mutationFn: () =>
      createAccountingAccount({
        code: accountCode,
        name: accountName,
        account_type: accountType,
        parent_id: accountParentId || null,
      }),
    onSuccess: async () => {
      setAccountForm(false)
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['accounting', 'accounts'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not create account')),
  })

  const journalMutation = useMutation({
    mutationFn: () =>
      createJournalEntry({
        entry_date: entryDate,
        description: entryDescription || null,
        entry_type: 'manual',
        lines: entryLines,
      }),
    onSuccess: async () => {
      setJournalForm(false)
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['accounting', 'journals'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not create journal entry')),
  })

  const postMutation = useMutation({
    mutationFn: postJournalEntry,
    onSuccess: async () => {
      setError('')
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['accounting', 'journals'] }),
        queryClient.invalidateQueries({ queryKey: ['accounting', 'trial'] }),
        queryClient.invalidateQueries({ queryKey: ['accounting', 'profit-loss'] }),
        queryClient.invalidateQueries({ queryKey: ['accounting', 'balance-sheet'] }),
      ])
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not post journal entry')),
  })

  const cancelMutation = useMutation({
    mutationFn: cancelJournalEntry,
    onSuccess: async () => {
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['accounting', 'journals'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not cancel journal entry')),
  })

  const reverseMutation = useMutation({
    mutationFn: (entryId: string) => reverseJournalEntry(entryId, reportDate),
    onSuccess: async () => {
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['accounting', 'journals'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not reverse journal entry')),
  })

  const receiptMutation = useMutation({
    mutationFn: () =>
      createCustomerReceipt({
        customer_id: receiptCustomerId,
        paid_into_account_id: receiptAccountId,
        receipt_date: receiptDate,
        amount: receiptAmount,
        reference: receiptReference || null,
        allocations: receiptAllocations,
      }),
    onSuccess: async () => {
      setReceiptForm(false)
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['accounting', 'customer-receipts'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not create customer receipt')),
  })

  const receiptPostMutation = useMutation({
    mutationFn: postCustomerReceipt,
    onSuccess: async () => {
      setError('')
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['accounting', 'customer-receipts'] }),
        queryClient.invalidateQueries({ queryKey: ['accounting', 'trial'] }),
      ])
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not post customer receipt')),
  })

  const receiptCancelMutation = useMutation({
    mutationFn: cancelCustomerReceipt,
    onSuccess: async () => {
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['accounting', 'customer-receipts'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not cancel customer receipt')),
  })

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <section className="mx-auto max-w-6xl rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Accounting</p>
            <h1 className="text-2xl font-semibold text-slate-900">Ledger, journals and reports</h1>
          </div>
          {canManage && tab !== 'reports' && (
            <button
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white"
              type="button"
              onClick={() => {
                if (tab === 'accounts') setAccountForm(true)
                if (tab === 'journals') setJournalForm(true)
                if (tab === 'receipts') {
                  setReceiptCustomerId('')
                  setReceiptAccountId('')
                  setReceiptDate(localToday())
                  setReceiptAmount('')
                  setReceiptReference('')
                  setReceiptAllocations([{ invoice_id: '', amount: '' }])
                  setReceiptForm(true)
                }
              }}
            >
              <Plus size={16} />Add {tab === 'accounts' ? 'account' : tab === 'journals' ? 'journal entry' : 'customer receipt'}
            </button>
          )}
        </div>

        <div className="mt-5 flex gap-2 border-b border-slate-200">
          {(['accounts', 'journals', 'receipts', 'reports'] as Tab[]).map((item) => (
            <button
              key={item}
              className={`px-3 py-2 text-sm font-medium capitalize ${tab === item ? 'border-b-2 border-indigo-600 text-indigo-700' : 'text-slate-500'}`}
              type="button"
              onClick={() => setTab(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {error && <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

        {tab === 'accounts' && (
          <>
            <input className={`${fieldClass} mt-5 max-w-sm`} placeholder="Search accounts" value={search} onChange={(event) => setSearch(event.target.value)} />
            <div className="mt-4 overflow-x-auto">
              {accountsQuery.isPending ? <p className="p-8 text-center text-sm text-slate-500">Loading accounts…</p> : (
                <table className="min-w-full text-left text-sm">
                  <thead className="border-b border-slate-200 text-xs uppercase text-slate-500"><tr><th className="px-3 py-2">Code</th><th className="px-3 py-2">Name</th><th className="px-3 py-2">Type</th><th className="px-3 py-2">Status</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {(accountsQuery.data?.items ?? []).map((account) => (
                      <tr key={account.id}><td className="px-3 py-3 font-medium">{account.code}</td><td className="px-3 py-3">{account.name}</td><td className="px-3 py-3 capitalize">{account.account_type}</td><td className="px-3 py-3">{account.active ? 'Active' : 'Inactive'}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
              {(accountsQuery.data?.items.length ?? 0) === 0 && !accountsQuery.isPending && <p className="mt-4 text-sm text-slate-500">No accounts yet.</p>}
            </div>
          </>
        )}

        {tab === 'journals' && (
          <div className="mt-4 overflow-x-auto">
            {journalsQuery.isPending ? <p className="p-8 text-center text-sm text-slate-500">Loading journal entries…</p> : (
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500"><tr><th className="px-3 py-2">Number</th><th className="px-3 py-2">Date</th><th className="px-3 py-2">Description</th><th className="px-3 py-2">Type</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Actions</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {(journalsQuery.data?.items ?? []).map((entry) => (
                    <tr key={entry.id}>
                      <td className="px-3 py-3 font-medium">{entry.number}</td>
                      <td className="px-3 py-3">{entry.entry_date}</td>
                      <td className="px-3 py-3">{entry.description ?? '—'}</td>
                      <td className="px-3 py-3">{entry.entry_type}</td>
                      <td className="px-3 py-3">{entry.status}</td>
                      <td className="px-3 py-3">
                        <div className="flex gap-2">
                          {canPost && entry.status === 'draft' && <button disabled={postMutation.isPending} className="rounded border px-2 py-1" type="button" onClick={() => postMutation.mutate(entry.id)}>Post</button>}
                          {canCancel && entry.status === 'draft' && <button disabled={cancelMutation.isPending} className="rounded border border-rose-300 px-2 py-1 text-rose-700" type="button" onClick={() => cancelMutation.mutate(entry.id)}>Cancel</button>}
                          {canPost && entry.status === 'posted' && <button disabled={reverseMutation.isPending} className="rounded border px-2 py-1" type="button" onClick={() => reverseMutation.mutate(entry.id)}>Reverse</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {(journalsQuery.data?.items.length ?? 0) === 0 && !journalsQuery.isPending && <p className="mt-4 text-sm text-slate-500">No journal entries yet.</p>}
          </div>
        )}

        {tab === 'receipts' && (
          <div className="mt-4 overflow-x-auto">
            {receiptsQuery.isPending ? <p className="p-8 text-center text-sm text-slate-500">Loading receipts…</p> : (
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500"><tr><th className="px-3 py-2">Number</th><th className="px-3 py-2">Date</th><th className="px-3 py-2">Amount</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Actions</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {(receiptsQuery.data?.items ?? []).map((receipt) => (
                    <tr key={receipt.id}>
                      <td className="px-3 py-3 font-medium">{receipt.number}</td>
                      <td className="px-3 py-3">{receipt.receipt_date}</td>
                      <td className="px-3 py-3">{receipt.amount}</td>
                      <td className="px-3 py-3">{receipt.status}</td>
                      <td className="px-3 py-3">
                        <div className="flex gap-2">
                          {canPost && receipt.status === 'draft' && <button disabled={receiptPostMutation.isPending} className="rounded border px-2 py-1" type="button" onClick={() => receiptPostMutation.mutate(receipt.id)}>Post</button>}
                          {canCancel && receipt.status === 'draft' && <button disabled={receiptCancelMutation.isPending} className="rounded border border-rose-300 px-2 py-1 text-rose-700" type="button" onClick={() => receiptCancelMutation.mutate(receipt.id)}>Cancel</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {(receiptsQuery.data?.items.length ?? 0) === 0 && !receiptsQuery.isPending && <p className="mt-4 text-sm text-slate-500">No customer receipts yet.</p>}
          </div>
        )}

        {tab === 'reports' && (
          <div className="mt-5 space-y-6">
            <label className="block max-w-xs"><span className="text-xs font-medium">Report date</span><input className={fieldClass} type="date" value={reportDate} onChange={(event) => setReportDate(event.target.value)} /></label>
            <section>
              <h2 className="font-semibold">Trial balance</h2>
              {trialQuery.isPending ? <p className="mt-2 text-sm text-slate-500">Loading…</p> : (
                <div className="mt-2"><p className={`text-sm ${trialQuery.data?.balanced ? 'text-emerald-700' : 'text-rose-700'}`}>{trialQuery.data?.balanced ? 'In balance' : 'Out of balance'}</p><p className="mt-1 text-sm">Debit {trialQuery.data?.total_debit} · Credit {trialQuery.data?.total_credit}</p></div>
              )}
            </section>
            <section>
              <h2 className="font-semibold">Profit and loss</h2>
              {profitLossQuery.isPending ? <p className="mt-2 text-sm text-slate-500">Loading…</p> : <p className="mt-2 text-sm">Income {profitLossQuery.data?.total_income} · Expense {profitLossQuery.data?.total_expense} · Net {profitLossQuery.data?.net_profit}</p>}
            </section>
            <section>
              <h2 className="font-semibold">Balance sheet</h2>
              {balanceSheetQuery.isPending ? <p className="mt-2 text-sm text-slate-500">Loading…</p> : <p className="mt-2 text-sm">Assets {balanceSheetQuery.data?.total_assets} · Liabilities {balanceSheetQuery.data?.total_liabilities} · Equity {balanceSheetQuery.data?.total_equity}</p>}
            </section>
          </div>
        )}

        {receiptForm && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
            <form className="w-full max-w-3xl rounded-xl bg-white p-5" onSubmit={(event) => { event.preventDefault(); receiptMutation.mutate() }}>
              <h2 className="text-lg font-semibold">New customer receipt</h2>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <label className="block"><span className="text-xs font-medium">Customer</span><select className={fieldClass} required value={receiptCustomerId} onChange={(event) => { setReceiptCustomerId(event.target.value); setReceiptAllocations([{ invoice_id: '', amount: '' }]) }}><option value="">Select customer</option>{(customersQuery.data?.items ?? []).map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}</select></label>
                <label className="block"><span className="text-xs font-medium">Paid into</span><select className={fieldClass} required value={receiptAccountId} onChange={(event) => setReceiptAccountId(event.target.value)}><option value="">Select account</option>{(accountsQuery.data?.items ?? []).filter((account) => account.account_type === 'asset').map((account) => <option key={account.id} value={account.id}>{account.code} · {account.name}</option>)}</select></label>
                <label className="block"><span className="text-xs font-medium">Receipt date</span><input className={fieldClass} type="date" required value={receiptDate} onChange={(event) => setReceiptDate(event.target.value)} /></label>
                <label className="block"><span className="text-xs font-medium">Amount</span><input className={fieldClass} type="number" min="0.01" step="0.01" required value={receiptAmount} onChange={(event) => setReceiptAmount(event.target.value)} /></label>
                <label className="block md:col-span-2"><span className="text-xs font-medium">Reference</span><input className={fieldClass} value={receiptReference} onChange={(event) => setReceiptReference(event.target.value)} /></label>
              </div>
              <div className="mt-4 space-y-2">
                {receiptAllocations.map((allocation, index) => (
                  <div key={index} className="grid grid-cols-[1fr_120px_auto] gap-2">
                    <select className={fieldClass} required value={allocation.invoice_id} onChange={(event) => setReceiptAllocations((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, invoice_id: event.target.value } : item))}><option value="">Posted invoice</option>{(postedInvoicesQuery.data?.items ?? []).filter((invoice) => invoice.customer_id === receiptCustomerId).map((invoice) => <option key={invoice.id} value={invoice.id}>{invoice.number ?? 'Draft'} · {invoice.grand_total}</option>)}</select>
                    <input className={fieldClass} type="number" min="0.01" step="0.01" required value={allocation.amount} onChange={(event) => setReceiptAllocations((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, amount: event.target.value } : item))} />
                    <button type="button" className="rounded border px-2 text-rose-700" disabled={receiptAllocations.length === 1} onClick={() => setReceiptAllocations((current) => current.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>
                  </div>
                ))}
                <button type="button" className="rounded border px-3 py-2 text-sm" onClick={() => setReceiptAllocations((current) => [...current, { invoice_id: '', amount: '' }])}>Add invoice allocation</button>
              </div>
              <div className="mt-5 flex justify-end gap-2"><button type="button" className="rounded-lg border px-4 py-2 text-sm" onClick={() => setReceiptForm(false)}>Cancel</button><button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white" disabled={receiptMutation.isPending}>{receiptMutation.isPending && <LoaderCircle className="mr-2 inline animate-spin" size={14} />}Save draft</button></div>
            </form>
          </div>
        )}

        {accountForm && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
            <form className="w-full max-w-md rounded-xl bg-white p-5" onSubmit={(event) => { event.preventDefault(); accountMutation.mutate() }}>
              <h2 className="text-lg font-semibold">New account</h2>
              <label className="mt-4 block"><span className="text-xs font-medium">Code</span><input className={fieldClass} required value={accountCode} onChange={(event) => setAccountCode(event.target.value)} /></label>
              <label className="mt-3 block"><span className="text-xs font-medium">Name</span><input className={fieldClass} required value={accountName} onChange={(event) => setAccountName(event.target.value)} /></label>
              <label className="mt-3 block"><span className="text-xs font-medium">Type</span><select className={fieldClass} value={accountType} onChange={(event) => setAccountType(event.target.value as AccountingAccount['account_type'])}><option value="asset">Asset</option><option value="liability">Liability</option><option value="equity">Equity</option><option value="income">Income</option><option value="expense">Expense</option></select></label>
              <label className="mt-3 block"><span className="text-xs font-medium">Parent account</span><select className={fieldClass} value={accountParentId} onChange={(event) => setAccountParentId(event.target.value)}><option value="">No parent</option>{(accountsQuery.data?.items ?? []).filter((account) => account.account_type === accountType).map((account) => <option key={account.id} value={account.id}>{account.code} · {account.name}</option>)}</select></label>
              <div className="mt-5 flex justify-end gap-2"><button type="button" className="rounded-lg border px-4 py-2 text-sm" onClick={() => setAccountForm(false)}>Cancel</button><button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white" disabled={accountMutation.isPending}>Save</button></div>
            </form>
          </div>
        )}

        {journalForm && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
            <form className="w-full max-w-3xl rounded-xl bg-white p-5" onSubmit={(event) => { event.preventDefault(); journalMutation.mutate() }}>
              <h2 className="text-lg font-semibold">New journal entry</h2>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <label className="block"><span className="text-xs font-medium">Date</span><input className={fieldClass} type="date" required value={entryDate} onChange={(event) => setEntryDate(event.target.value)} /></label>
                <label className="block"><span className="text-xs font-medium">Description</span><input className={fieldClass} value={entryDescription} onChange={(event) => setEntryDescription(event.target.value)} /></label>
              </div>
              <div className="mt-4 space-y-2">
                {entryLines.map((line, index) => (
                  <div key={index} className="grid grid-cols-[1fr_100px_100px_auto] gap-2">
                    <select className={fieldClass} required value={line.account_id} onChange={(event) => setEntryLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, account_id: event.target.value } : item))}><option value="">Account</option>{(accountsQuery.data?.items ?? []).map((account) => <option key={account.id} value={account.id}>{account.code} · {account.name}</option>)}</select>
                    <input className={fieldClass} type="number" min="0" step="0.01" value={line.debit} onChange={(event) => setEntryLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, debit: event.target.value } : item))} />
                    <input className={fieldClass} type="number" min="0" step="0.01" value={line.credit} onChange={(event) => setEntryLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, credit: event.target.value } : item))} />
                    <button type="button" className="rounded border px-2 text-rose-700" disabled={entryLines.length <= 2} onClick={() => setEntryLines((current) => current.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>
                  </div>
                ))}
                <button type="button" className="rounded border px-3 py-2 text-sm" onClick={() => setEntryLines((current) => [...current, { account_id: '', debit: '0', credit: '0' }])}>Add line</button>
              </div>
              <div className="mt-5 flex justify-end gap-2"><button type="button" className="rounded-lg border px-4 py-2 text-sm" onClick={() => setJournalForm(false)}>Cancel</button><button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white" disabled={journalMutation.isPending}>{journalMutation.isPending && <LoaderCircle className="mr-2 inline animate-spin" size={14} />}Save draft</button></div>
            </form>
          </div>
        )}
      </section>
    </main>
  )
}
