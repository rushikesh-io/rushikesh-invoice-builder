// src/components/LineItems.jsx
// Step 3: add, edit and delete line items.
// Amount = quantity x rate (calculated, not typed).
// onAdd / onUpdate / onRemove come from src/hooks/useInvoice.js
import { formatMoney, getItemAmount, isValidNumberInput } from '../utils/helpers'
import { Card, inputClass, PlusIcon, TrashIcon } from './ui'

function LineItems({ items, currency, error, onAdd, onUpdate, onRemove }) {
  // Only save quantity / rate if it is a valid positive number (max 2 decimals).
  // Anything else (like "-3") is ignored, so the box keeps its old value.
  function handleNumberChange(id, field, value) {
    if (isValidNumberInput(value)) onUpdate(id, field, value)
  }

  return (
    <Card step={3} title="Items" subtitle="What are you charging for? Amount = Qty × Rate.">
      {/* Column titles (only on bigger screens) */}
      <div className="hidden grid-cols-12 gap-3 border-b border-slate-200 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:grid">
        <span className="col-span-5">Description</span>
        <span className="col-span-2 text-right">Qty</span>
        <span className="col-span-2 text-right">Rate</span>
        <span className="col-span-2 text-right">Amount</span>
      </div>

      {/* id="items" lets App.jsx scroll here when there is an error */}
      <ul id="items" className="divide-y divide-slate-100">
        {items.map((item, index) => {
          const amount = getItemAmount(item)

          return (
            <li key={item.id} className="grid grid-cols-12 items-end gap-2 py-4 sm:gap-3 sm:items-center sm:py-3">
              {/* Description */}
              <div className="col-span-12 sm:col-span-5">
                <label className="mb-1.5 block text-sm font-medium text-slate-700 sm:hidden">
                  Item {index + 1}
                </label>
                <input
                  aria-label={`Item ${index + 1} description`}
                  maxLength={200}
                  className={inputClass(false)}
                  placeholder="e.g. Website design"
                  value={item.description}
                  onChange={(e) => onUpdate(item.id, 'description', e.target.value)}
                />
              </div>

              {/* Quantity */}
              <div className="col-span-3 sm:col-span-2">
                <label className="mb-1.5 block text-xs text-slate-500 sm:hidden">Qty</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  aria-label={`Item ${index + 1} quantity`}
                  className={inputClass(false) + ' text-right'}
                  value={item.quantity}
                  onChange={(e) => handleNumberChange(item.id, 'quantity', e.target.value)}
                />
              </div>

              {/* Rate */}
              <div className="col-span-4 sm:col-span-2">
                <label className="mb-1.5 block text-xs text-slate-500 sm:hidden">Rate</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  aria-label={`Item ${index + 1} rate`}
                  className={inputClass(false) + ' text-right'}
                  value={item.rate}
                  onChange={(e) => handleNumberChange(item.id, 'rate', e.target.value)}
                />
              </div>

              {/* Amount (read only) */}
              <div className="col-span-3 sm:col-span-2">
                <span className="mb-1.5 block text-right text-xs text-slate-500 sm:hidden">Amount</span>
                <p className="py-2.5 text-right text-sm font-semibold text-slate-900">
                  {formatMoney(amount, currency)}
                </p>
              </div>

              {/* Delete button (44x44 so it is easy to tap) */}
              <div className="col-span-2 flex justify-end sm:col-span-1">
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  aria-label={`Remove item ${index + 1}`}
                  title="Remove item"
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-red-500"
                >
                  <TrashIcon className="h-5 w-5" />
                </button>
              </div>
            </li>
          )
        })}
      </ul>

      {/* Empty state */}
      {items.length === 0 && (
        <p className="py-6 text-center text-sm text-slate-500">No items yet. Add your first item below.</p>
      )}

      {/* Error from App.jsx validation */}
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      {/* Add item */}
      <button
        type="button"
        onClick={onAdd}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 text-sm font-medium text-slate-600 hover:border-brand-500 hover:bg-brand-50 hover:text-brand-600 focus-visible:outline-2 focus-visible:outline-brand-500"
      >
        <PlusIcon /> Add item
      </button>
    </Card>
  )
}

export default LineItems
