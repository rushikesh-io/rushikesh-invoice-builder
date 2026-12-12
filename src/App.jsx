// src/App.jsx
// The main page. It connects everything:
//
//   useInvoice()  (src/hooks/useInvoice.js)  -> invoice data + totals
//        |
//        |-- Form (left):  InvoiceSettings, PartyDetails, LineItems, TotalsSummary
//        `-- Preview (right): InvoicePreview  -> also used for PDF + print
//
// Big screens: form and preview side by side.
// Phones: "Edit" / "Preview" tabs + a bottom bar with the total and buttons.
import { useState } from 'react'
import useInvoice from './hooks/useInvoice'
import { exportInvoicePdf } from './utils/exportPdf'
import { formatMoney, getItemAmount } from './utils/helpers'
import InvoiceSettings from './components/InvoiceSettings'
import PartyDetails from './components/PartyDetails'
import LineItems from './components/LineItems'
import TotalsSummary from './components/TotalsSummary'
import InvoicePreview from './components/InvoicePreview'
import { Button, DownloadIcon, PrintIcon, RefreshIcon } from './components/ui'

function App() {
  const { invoice, totals, updateField, updateParty, addItem, updateItem, removeItem, resetInvoice } =
    useInvoice()

  const [tab, setTab] = useState('edit') // phone tabs: "edit" or "preview"
  const [errors, setErrors] = useState({}) // e.g. { clientName: 'Please enter...' }
  const [isSaving, setIsSaving] = useState(false) // true while the PDF is being made

  // Check the required fields. Returns true if everything is OK.
  function validate() {
    const newErrors = {}
    if (invoice.invoiceNumber.trim() === '') newErrors.invoiceNumber = 'Please enter an invoice number.'
    if (invoice.invoiceDate === '') newErrors.invoiceDate = 'Please choose a date.'
    if (invoice.dueDate !== '' && invoice.dueDate < invoice.invoiceDate) {
      newErrors.dueDate = 'Due date cannot be before the invoice date.'
    }
    if (invoice.client.name.trim() === '') newErrors.clientName = 'Please enter the client name.'

    // Items: need at least one with an amount, and every charged item needs a description
    const itemWithoutName = invoice.items.find(
      (item) => getItemAmount(item) > 0 && item.description.trim() === '',
    )
    if (totals.subtotal <= 0) newErrors.items = 'Add at least one item with a quantity and rate.'
    else if (itemWithoutName) newErrors.items = 'Please add a description for every item.'
    setErrors(newErrors)

    // If something is wrong: show the form and jump to the first problem
    const firstError = Object.keys(newErrors)[0]
    if (firstError) {
      setTab('edit')
      // the element ids are set in the form components
      setTimeout(() => {
        const element = document.getElementById(firstError)
        element.scrollIntoView({ behavior: 'smooth', block: 'center' })
        if (element.focus) element.focus({ preventScroll: true })
      }, 50)
      return false
    }
    return true
  }

  // When a field with an error is changed, remove that error
  function handlePartyChange(party, field, value) {
    updateParty(party, field, value)
    if (party === 'client' && field === 'name') setErrors({ ...errors, clientName: null })
  }

  function handleFieldChange(field, value) {
    updateField(field, value)
    const newErrors = { ...errors, [field]: null }
    // the due date error depends on both dates
    if (field === 'invoiceDate') newErrors.dueDate = null
    setErrors(newErrors)
  }

  function handleUpdateItem(id, field, value) {
    updateItem(id, field, value)
    setErrors({ ...errors, items: null })
  }

  // "Download PDF" button
  async function handleDownload() {
    if (!validate()) return
    setIsSaving(true)
    try {
      await exportInvoicePdf(invoice.invoiceNumber.trim())
    } catch (error) {
      console.error(error)
      alert('Sorry, the PDF could not be created. Please try again.')
    }
    setIsSaving(false)
  }

  // "Print" button - opens the browser print window (print styles are in src/index.css)
  function handlePrint() {
    if (!validate()) return
    window.print()
  }

  // "New invoice" button
  function handleNew() {
    if (window.confirm('Start a new invoice? Everything you typed will be cleared.')) {
      resetInvoice()
      setErrors({})
      setTab('edit')
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 pb-24 lg:pb-0">
      {/* ---------- Header ---------- */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white print:hidden">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
              RI
            </div>
            <div>
              <p className="whitespace-nowrap font-semibold leading-tight text-slate-900">Rushikesh Invoice Builder</p>
              <p className="hidden text-xs text-slate-500 sm:block">The preview updates as you type</p>
            </div>
          </div>

          {/* Buttons on big screens (phones use the bottom bar) */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={handleNew} aria-label="New invoice" className="px-3">
              <RefreshIcon /> <span className="hidden sm:inline">New invoice</span>
            </Button>
            <div className="hidden gap-2 lg:flex">
              <Button variant="secondary" onClick={handlePrint}>
                <PrintIcon /> Print
              </Button>
              <Button onClick={handleDownload} disabled={isSaving}>
                <DownloadIcon /> {isSaving ? 'Creating PDF…' : 'Download PDF'}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        {/* ---------- Phone tabs ---------- */}
        <div className="mb-5 grid grid-cols-2 rounded-xl bg-slate-200 p-1 lg:hidden print:hidden">
          <button
            type="button"
            onClick={() => setTab('edit')}
            className={`h-10 rounded-lg text-sm font-medium ${tab === 'edit' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => setTab('preview')}
            className={`h-10 rounded-lg text-sm font-medium ${tab === 'preview' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
          >
            Preview
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
          {/* ---------- Form (3/5 width on big screens) ---------- */}
          <div className={`space-y-6 lg:col-span-3 lg:block print:hidden ${tab === 'edit' ? 'block' : 'hidden'}`}>
            <InvoiceSettings invoice={invoice} errors={errors} onChange={handleFieldChange} />
            <PartyDetails invoice={invoice} errors={errors} onChange={handlePartyChange} />
            <LineItems
              items={invoice.items}
              currency={invoice.currency}
              error={errors.items}
              onAdd={addItem}
              onUpdate={handleUpdateItem}
              onRemove={removeItem}
            />
            <TotalsSummary invoice={invoice} onChange={handleFieldChange} />
          </div>

          {/* ---------- Live preview (2/5 width, stays in view while scrolling) ---------- */}
          {/* print:block -> always printed, even if the phone "Edit" tab is open */}
          <div className={`lg:col-span-2 lg:block print:block ${tab === 'preview' ? 'block' : 'hidden'}`}>
            <div className="lg:sticky lg:top-24">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 print:hidden">
                Live preview
              </p>
              <InvoicePreview invoice={invoice} totals={totals} />
            </div>
          </div>
        </div>
      </main>

      {/* ---------- Phone bottom bar: total + Print + Download ---------- */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white px-4 py-3 lg:hidden print:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500">Total due</p>
            <p className="text-lg font-bold text-slate-900">{formatMoney(totals.total, invoice.currency)}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={handlePrint} aria-label="Print invoice" className="px-3">
              <PrintIcon className="h-5 w-5" />
            </Button>
            <Button onClick={handleDownload} disabled={isSaving}>
              <DownloadIcon /> {isSaving ? 'Creating…' : 'Download PDF'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
