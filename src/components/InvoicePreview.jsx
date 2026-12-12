// src/components/InvoicePreview.jsx
// The finished invoice. It is shown as a live preview and is also what
// goes into the PDF and the print-out.
//
// id="invoice-preview" is used by:
//   - src/utils/exportPdf.js  (to make the PDF)
//   - src/index.css           (@media print shows only this element)
//
// Tables are used for the layout because they look the same in the PDF.
import { formatDate, formatMoney, getInitials, getItemAmount, toNumber } from '../utils/helpers'

// Shows the details of one party (Bill from / Bill to)
function PartyBlock({ label, data, placeholder }) {
  return (
    <div className="min-w-0 [overflow-wrap:anywhere]">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
      <p className={`mt-1.5 text-sm font-semibold ${data.name ? 'text-slate-900' : 'text-slate-300'}`}>
        {data.name || placeholder}
      </p>
      {data.address && <p className="mt-0.5 whitespace-pre-line text-sm text-slate-600">{data.address}</p>}
      {data.email && <p className="text-sm text-slate-600">{data.email}</p>}
      {data.phone && <p className="text-sm text-slate-600">{data.phone}</p>}
    </div>
  )
}

function InvoicePreview({ invoice, totals }) {
  const currency = invoice.currency

  // Only show items that have a description or an amount
  const filledItems = invoice.items.filter(
    (item) => item.description.trim() !== '' || getItemAmount(item) > 0,
  )

  return (
    <article
      id="invoice-preview"
      className="mx-auto w-full max-w-[794px] overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-sm"
    >
      {/* Coloured strip at the top */}
      <div className="h-2 bg-brand-600" />

      <div className="p-6 sm:p-10">
        {/* ---------- Header: logo + title + dates ---------- */}
        {/* flex-wrap: on small phones the dates move under the title */}
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Logo placeholder: first letters of the business name */}
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-sm font-bold text-brand-600">
              {getInitials(invoice.from.name)}
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">Invoice</h1>
              <p className="whitespace-nowrap text-sm text-slate-500">{invoice.invoiceNumber.trim() || '—'}</p>
            </div>
          </div>

          <div className="whitespace-nowrap sm:text-right">
            <span className="inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
              Due {formatDate(invoice.dueDate)}
            </span>
            <p className="mt-2 text-sm text-slate-500">
              Issued <span className="font-medium text-slate-800">{formatDate(invoice.invoiceDate)}</span>
            </p>
          </div>
        </header>

        {/* ---------- From / To ---------- */}
        <section className="mt-8 grid grid-cols-2 gap-6 rounded-xl bg-slate-50 p-5">
          <PartyBlock label="Bill from" data={invoice.from} placeholder="Your business name" />
          <PartyBlock label="Bill to" data={invoice.client} placeholder="Client name" />
        </section>

        {/* ---------- Items ---------- */}
        <table className="mt-8 w-full text-sm">
          <thead>
            <tr className="border-b-2 border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500">
              <th className="py-2 pr-2 font-semibold">Description</th>
              <th className="px-2 py-2 text-right font-semibold">Qty</th>
              <th className="px-2 py-2 text-right font-semibold">Rate</th>
              <th className="py-2 pl-2 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {filledItems.length === 0 && (
              <tr>
                <td colSpan={4} className="py-8 text-center text-slate-400">
                  Your items will appear here.
                </td>
              </tr>
            )}
            {filledItems.map((item) => (
              <tr key={item.id} className="border-b border-slate-100">
                {/* overflow-wrap:anywhere -> very long words wrap instead of pushing the columns out */}
                <td className="py-3 pr-2 text-slate-900 [overflow-wrap:anywhere]">{item.description || '—'}</td>
                <td className="px-2 py-3 text-right text-slate-600">{toNumber(item.quantity)}</td>
                <td className="whitespace-nowrap px-2 py-3 text-right text-slate-600">{formatMoney(toNumber(item.rate), currency)}</td>
                <td className="whitespace-nowrap py-3 pl-2 text-right font-medium text-slate-900">
                  {formatMoney(getItemAmount(item), currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* ---------- Totals ---------- */}
        <div className="avoid-break mt-6 flex justify-end">
          <table className="w-full max-w-xs text-sm">
            <tbody>
              <tr>
                <td className="py-1.5 text-slate-500">Subtotal</td>
                <td className="py-1.5 text-right text-slate-800">{formatMoney(totals.subtotal, currency)}</td>
              </tr>
              {totals.discount > 0 && (
                <tr>
                  <td className="py-1.5 text-slate-500">Discount</td>
                  <td className="py-1.5 text-right text-slate-800">− {formatMoney(totals.discount, currency)}</td>
                </tr>
              )}
              <tr>
                <td className="py-1.5 text-slate-500">Tax ({toNumber(invoice.taxRate)}%)</td>
                <td className="py-1.5 text-right text-slate-800">{formatMoney(totals.tax, currency)}</td>
              </tr>
              <tr>
                <td className="border-t border-slate-200 pt-3 font-semibold text-slate-900">Total due</td>
                <td className="border-t border-slate-200 pt-3 text-right text-lg font-bold text-brand-600">
                  {formatMoney(totals.total, currency)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* ---------- Notes ---------- */}
        {invoice.notes && (
          <section className="avoid-break mt-10 border-t border-slate-200 pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Notes</p>
            <p className="mt-1.5 whitespace-pre-line text-sm text-slate-600 [overflow-wrap:anywhere]">{invoice.notes}</p>
          </section>
        )}
      </div>
    </article>
  )
}

export default InvoicePreview
