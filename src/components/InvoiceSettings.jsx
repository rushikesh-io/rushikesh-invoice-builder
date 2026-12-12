// src/components/InvoiceSettings.jsx
// Step 1: invoice number, dates and currency (all editable).
// onChange = updateField() from src/hooks/useInvoice.js
import { CURRENCIES } from '../utils/helpers'
import { Card, Field, inputClass } from './ui'

function InvoiceSettings({ invoice, errors, onChange }) {
  return (
    <Card step={1} title="Invoice details" subtitle="Number and dates can be changed at any time.">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Field
          id="invoiceNumber"
          label="Invoice number *"
          maxLength={30}
          value={invoice.invoiceNumber}
          error={errors.invoiceNumber}
          onChange={(e) => onChange('invoiceNumber', e.target.value)}
        />

        <Field
          id="invoiceDate"
          type="date"
          label="Invoice date *"
          value={invoice.invoiceDate}
          error={errors.invoiceDate}
          onChange={(e) => onChange('invoiceDate', e.target.value)}
        />

        <Field
          id="dueDate"
          type="date"
          label="Due date"
          value={invoice.dueDate}
          min={invoice.invoiceDate}
          error={errors.dueDate}
          onChange={(e) => onChange('dueDate', e.target.value)}
        />

        <div>
          <label htmlFor="currency" className="mb-1.5 block text-sm font-medium text-slate-700">
            Currency
          </label>
          <select
            id="currency"
            className={inputClass(false)}
            value={invoice.currency}
            onChange={(e) => onChange('currency', e.target.value)}
          >
            {CURRENCIES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </div>
      </div>
    </Card>
  )
}

export default InvoiceSettings
