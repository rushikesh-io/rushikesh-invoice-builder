// src/utils/helpers.js
// Small helper functions used by the hook and the components.

// Unique id for each line item (React needs a "key" for lists)
export function createId() {
  return Date.now().toString() + Math.random().toString().slice(2, 6)
}

// Turns a Date into "YYYY-MM-DD" (the format <input type="date"> uses)
function toISO(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

// Today's date, e.g. "2026-12-12"
export function todayISO() {
  return toISO(new Date())
}

// Adds days to a date, e.g. addDays("2026-12-12", 15) -> "2026-12-27"
export function addDays(isoDate, days) {
  const date = new Date(isoDate + 'T00:00:00')
  date.setDate(date.getDate() + days)
  return toISO(date)
}

// Default invoice number, e.g. "INV-2026-4821"
export function generateInvoiceNumber() {
  const randomNumber = Math.floor(1000 + Math.random() * 9000)
  return `INV-${new Date().getFullYear()}-${randomNumber}`
}

// Input values are strings - this turns them into numbers ("" -> 0)
export function toNumber(value) {
  const number = parseFloat(value)
  return isNaN(number) ? 0 : number
}

// Rounds money to 2 decimals, e.g. 18.0009 -> 18 and 0.054 -> 0.05
export function round2(value) {
  return Math.round(value * 100) / 100
}

// Amount of one line item = quantity x rate (never negative, rounded).
// Used by useInvoice.js, LineItems.jsx and InvoicePreview.jsx so all screens agree.
export function getItemAmount(item) {
  const amount = toNumber(item.quantity) * toNumber(item.rate)
  return amount > 0 ? round2(amount) : 0
}

// Checks what the user typed in a number box (quantity, rate, tax, discount).
// Allowed: empty, or a positive number with at most 2 decimals, not above `max`.
// Not allowed: negative numbers, "1e5", "1.234", or a value above max.
//   isValidNumberInput('12.5')      -> true
//   isValidNumberInput('-3')        -> false
//   isValidNumberInput('150', 100)  -> false
export function isValidNumberInput(value, max) {
  if (value === '') return true
  if (!/^\d*\.?\d{0,2}$/.test(value)) return false
  if (max !== undefined && Number(value) > max) return false
  return true
}

// 1250 -> "₹1,250.00" (or $, €, ... depending on the currency)
export function formatMoney(value, currency) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: currency }).format(value)
}

// "2026-12-12" -> "12 Dec 2026"
export function formatDate(isoDate) {
  if (!isoDate) return '—'
  const date = new Date(isoDate + 'T00:00:00')
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

// First letters of a name, e.g. "Rushikesh Studio" -> "RS" (logo placeholder)
export function getInitials(name) {
  const words = name.trim().split(' ').filter((word) => word !== '')
  if (words.length === 0) return 'LOGO'
  return words.slice(0, 2).map((word) => word[0].toUpperCase()).join('')
}

// Options for the currency dropdown
export const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AED']
