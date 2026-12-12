// src/components/TotalsSummary.jsx
// Step 4: tax rate, discount and notes.
// The totals themselves are shown once, in the live preview
// (src/components/InvoicePreview.jsx) and in the phone bottom bar (App.jsx).
import { isValidNumberInput } from '../utils/helpers'
import { Card, Field } from './ui'

function TotalsSummary({ invoice, onChange }) {
  // Tax must be 0-100 %, discount must be a positive number.
  // Invalid typing (like "-500" or "150" for tax) is ignored.
  function handleTaxChange(e) {
    if (isValidNumberInput(e.target.value, 100)) onChange('taxRate', e.target.value)
  }
  function handleDiscountChange(e) {
    if (isValidNumberInput(e.target.value)) onChange('discount', e.target.value)
  }

  return (
    <Card step={4} title="Tax, discount & notes">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field
          id="taxRate"
          type="number"
          min="0"
          max="100"
          step="0.01"
          inputMode="decimal"
          label="Tax rate (%)"
          value={invoice.taxRate}
          onChange={handleTaxChange}
        />
        <Field
          id="discount"
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          label={`Discount (${invoice.currency})`}
          value={invoice.discount}
          onChange={handleDiscountChange}
        />
        <Field
          id="notes"
          label="Notes or payment terms"
          multiline
          placeholder="e.g. Please pay within 15 days. UPI: name@bank"
          value={invoice.notes}
          onChange={(e) => onChange('notes', e.target.value)}
          className="sm:col-span-2"
        />
      </div>
    </Card>
  )
}

export default TotalsSummary
