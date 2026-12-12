// src/hooks/useInvoice.js
// Custom hook that keeps ALL the invoice data in one place (local state).
// App.jsx calls useInvoice() once and passes the data and functions
// down to the form components and the preview.
import { useState } from 'react'
import {
  addDays,
  createId,
  generateInvoiceNumber,
  getItemAmount,
  round2,
  todayISO,
  toNumber,
} from '../utils/helpers'

// One empty line item
function createItem() {
  return { id: createId(), description: '', quantity: 1, rate: 0 }
}

// What a brand-new invoice looks like
function createNewInvoice() {
  const today = todayISO()
  return {
    invoiceNumber: generateInvoiceNumber(),
    invoiceDate: today,
    dueDate: addDays(today, 15),
    currency: 'INR',
    taxRate: 18, // in %
    discount: 0, // flat amount
    from: { name: '', email: '', phone: '', address: '' }, // your business
    client: { name: '', email: '', phone: '', address: '' }, // your client
    items: [createItem()],
    notes: 'Thank you for your business!',
  }
}

function useInvoice() {
  const [invoice, setInvoice] = useState(createNewInvoice())

  // Change a simple field, e.g. updateField('taxRate', 12)
  function updateField(field, value) {
    setInvoice({ ...invoice, [field]: value })
  }

  // Change a field of "from" or "client", e.g. updateParty('client', 'name', 'Asha')
  function updateParty(party, field, value) {
    setInvoice({ ...invoice, [party]: { ...invoice[party], [field]: value } })
  }

  // ----- Line items (used in src/components/LineItems.jsx) -----
  function addItem() {
    setInvoice({ ...invoice, items: [...invoice.items, createItem()] })
  }

  function updateItem(id, field, value) {
    const newItems = invoice.items.map((item) =>
      item.id === id ? { ...item, [field]: value } : item,
    )
    setInvoice({ ...invoice, items: newItems })
  }

  function removeItem(id) {
    const newItems = invoice.items.filter((item) => item.id !== id)
    setInvoice({ ...invoice, items: newItems })
  }

  // Start again with an empty invoice
  function resetInvoice() {
    setInvoice(createNewInvoice())
  }

  // ----- Totals -----
  // Calculated on every render, so they are always up to date
  // while the user types. Every step is rounded to 2 decimals so the
  // numbers on the invoice always add up exactly.
  let subtotal = 0
  invoice.items.forEach((item) => {
    subtotal += getItemAmount(item)
  })
  subtotal = round2(subtotal)

  let discount = toNumber(invoice.discount)
  if (discount < 0) discount = 0 // a discount can't add money
  if (discount > subtotal) discount = subtotal // or be more than the subtotal

  const tax = round2(((subtotal - discount) * toNumber(invoice.taxRate)) / 100)
  const total = round2(subtotal - discount + tax)
  const totals = { subtotal, discount, tax, total }

  return { invoice, totals, updateField, updateParty, addItem, updateItem, removeItem, resetInvoice }
}

export default useInvoice
