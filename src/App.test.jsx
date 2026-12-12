// src/App.test.jsx
// Tests the whole app the way a user uses it: typing, clicking, checking the preview.
// userEvent types and clicks like a real person; screen finds things on the page.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import App from './App'
import { exportInvoicePdf } from './utils/exportPdf'

// Don't make a real PDF in tests - just check that the export function is called
vi.mock('./utils/exportPdf', () => ({ exportInvoicePdf: vi.fn(() => Promise.resolve()) }))

// The live preview on the right (the part that becomes the PDF)
const preview = () => within(document.getElementById('invoice-preview'))

// There are two Download buttons (header + phone bar). Click the first.
const clickDownload = (user) => user.click(screen.getAllByRole('button', { name: /download pdf/i })[0])

// Fill the minimum valid invoice: client name + one item
async function fillValidInvoice(user) {
  await user.type(screen.getByLabelText('Client name *'), 'Asha Traders')
  await user.type(screen.getByLabelText('Item 1 description'), 'Website design')
  await user.clear(screen.getByLabelText('Item 1 quantity'))
  await user.type(screen.getByLabelText('Item 1 quantity'), '2')
  await user.clear(screen.getByLabelText('Item 1 rate'))
  await user.type(screen.getByLabelText('Item 1 rate'), '1500')
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('Invoice creation', () => {
  test('shows all the required input fields', () => {
    render(<App />)
    expect(screen.getByLabelText('Invoice number *')).toBeInTheDocument()
    expect(screen.getByLabelText('Invoice date *')).toBeInTheDocument()
    expect(screen.getByLabelText('Client name *')).toBeInTheDocument()
    expect(screen.getAllByLabelText('Address')).toHaveLength(2) // from + to
    expect(screen.getByLabelText('Item 1 description')).toBeInTheDocument()
    expect(screen.getByLabelText('Item 1 quantity')).toBeInTheDocument()
    expect(screen.getByLabelText('Item 1 rate')).toBeInTheDocument()
  })

  test('client details appear in the preview while typing', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.type(screen.getByLabelText('Client name *'), 'Asha Traders')
    await user.type(screen.getAllByLabelText('Address')[1], 'MG Road, Mumbai')
    expect(preview().getByText('Asha Traders')).toBeInTheDocument()
    expect(preview().getByText('MG Road, Mumbai')).toBeInTheDocument()
  })

  test('calculates amount, subtotal, tax and total in real time', async () => {
    const user = userEvent.setup()
    render(<App />)
    await fillValidInvoice(user)

    // add a second item
    await user.click(screen.getByRole('button', { name: /add item/i }))
    await user.type(screen.getByLabelText('Item 2 description'), 'Logo design')
    await user.clear(screen.getByLabelText('Item 2 rate'))
    await user.type(screen.getByLabelText('Item 2 rate'), '800')

    expect(preview().getByText('₹3,000.00')).toBeInTheDocument() // 2 x 1500
    expect(preview().getByText('₹3,800.00')).toBeInTheDocument() // subtotal
    expect(preview().getByText('₹684.00')).toBeInTheDocument() // 18% tax
    expect(preview().getByText('₹4,484.00')).toBeInTheDocument() // total
  })

  test('changing the tax rate and discount updates the total', async () => {
    const user = userEvent.setup()
    render(<App />)
    await fillValidInvoice(user) // subtotal 3000
    await user.clear(screen.getByLabelText('Tax rate (%)'))
    await user.type(screen.getByLabelText('Tax rate (%)'), '5')
    await user.clear(screen.getByLabelText('Discount (INR)'))
    await user.type(screen.getByLabelText('Discount (INR)'), '1000')
    // (3000 - 1000) + 5% = 2100
    expect(preview().getByText('₹2,100.00')).toBeInTheDocument()
  })

  test('changing the currency changes the money format', async () => {
    const user = userEvent.setup()
    render(<App />)
    await fillValidInvoice(user)
    await user.selectOptions(screen.getByLabelText('Currency'), 'USD')
    expect(preview().getByText('$3,540.00')).toBeInTheDocument()
  })
})

describe('Editing and deletion', () => {
  test('an item can be edited', async () => {
    const user = userEvent.setup()
    render(<App />)
    await fillValidInvoice(user)
    const description = screen.getByLabelText('Item 1 description')
    await user.clear(description)
    await user.type(description, 'Mobile app')
    expect(preview().getByText('Mobile app')).toBeInTheDocument()
    expect(preview().queryByText('Website design')).not.toBeInTheDocument()
  })

  test('an item can be deleted and totals update', async () => {
    const user = userEvent.setup()
    render(<App />)
    await fillValidInvoice(user)
    await user.click(screen.getByRole('button', { name: /add item/i }))
    await user.type(screen.getByLabelText('Item 2 description'), 'Logo design')
    await user.clear(screen.getByLabelText('Item 2 rate'))
    await user.type(screen.getByLabelText('Item 2 rate'), '800')

    await user.click(screen.getByRole('button', { name: 'Remove item 2' }))
    expect(screen.queryByLabelText('Item 2 description')).not.toBeInTheDocument()
    expect(preview().queryByText('Logo design')).not.toBeInTheDocument()
    expect(preview().getByText('₹3,540.00')).toBeInTheDocument() // 3000 + 18%
  })

  test('invoice number and date can be edited', async () => {
    const user = userEvent.setup()
    render(<App />)
    const number = screen.getByLabelText('Invoice number *')
    await user.clear(number)
    await user.type(number, 'INV-2026-0001')
    await user.clear(screen.getByLabelText('Invoice date *'))
    await user.type(screen.getByLabelText('Invoice date *'), '2026-12-01')
    expect(preview().getByText('INV-2026-0001')).toBeInTheDocument()
    expect(preview().getByText('01 Dec 2026')).toBeInTheDocument()
  })

  test('"New invoice" clears the form after confirming', async () => {
    const user = userEvent.setup()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<App />)
    await fillValidInvoice(user)
    await user.click(screen.getByRole('button', { name: /new invoice/i }))
    expect(screen.getByLabelText('Client name *')).toHaveValue('')
    expect(preview().queryByText('Asha Traders')).not.toBeInTheDocument()
  })

  test('"New invoice" keeps the data if the user cancels', async () => {
    const user = userEvent.setup()
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    render(<App />)
    await fillValidInvoice(user)
    await user.click(screen.getByRole('button', { name: /new invoice/i }))
    expect(screen.getByLabelText('Client name *')).toHaveValue('Asha Traders')
  })
})

describe('Input protection', () => {
  test('negative quantity never creates a negative amount', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.type(screen.getByLabelText('Item 1 description'), 'Widget')
    await user.clear(screen.getByLabelText('Item 1 rate'))
    await user.type(screen.getByLabelText('Item 1 rate'), '100')
    const quantity = screen.getByLabelText('Item 1 quantity')
    await user.clear(quantity)
    await user.type(quantity, '-3')
    // no "-₹" anywhere on the invoice, and the total stays at 0
    expect(document.getElementById('invoice-preview').textContent).not.toContain('-₹')
    expect(preview().getAllByText('₹0.00').length).toBeGreaterThan(0)
  })

  test('tax rate above 100% is not accepted', async () => {
    const user = userEvent.setup()
    render(<App />)
    const tax = screen.getByLabelText('Tax rate (%)')
    await user.clear(tax)
    await user.type(tax, '150')
    expect(tax).toHaveValue(15) // the last "0" was refused
  })

  test('rate with more than 2 decimals is not accepted', async () => {
    const user = userEvent.setup()
    render(<App />)
    const rate = screen.getByLabelText('Item 1 rate')
    await user.clear(rate)
    await user.type(rate, '10.555')
    expect(rate).toHaveValue(10.55)
  })
})

describe('Validation before export', () => {
  test('shows errors under the fields and does not export', async () => {
    const user = userEvent.setup()
    render(<App />)
    await clickDownload(user)
    expect(screen.getByText('Please enter the client name.')).toBeInTheDocument()
    expect(screen.getByText('Add at least one item with a quantity and rate.')).toBeInTheDocument()
    expect(screen.getByLabelText('Client name *')).toHaveAttribute('aria-invalid', 'true')
    expect(exportInvoicePdf).not.toHaveBeenCalled()
  })

  test('the error disappears when the field is fixed', async () => {
    const user = userEvent.setup()
    render(<App />)
    await clickDownload(user)
    await user.type(screen.getByLabelText('Client name *'), 'A')
    expect(screen.queryByText('Please enter the client name.')).not.toBeInTheDocument()
  })

  test('blank invoice number is not allowed', async () => {
    const user = userEvent.setup()
    render(<App />)
    await fillValidInvoice(user)
    await user.clear(screen.getByLabelText('Invoice number *'))
    await clickDownload(user)
    expect(screen.getByText('Please enter an invoice number.')).toBeInTheDocument()
  })

  test('due date before the invoice date is not allowed', async () => {
    const user = userEvent.setup()
    render(<App />)
    await fillValidInvoice(user)
    await user.clear(screen.getByLabelText('Invoice date *'))
    await user.type(screen.getByLabelText('Invoice date *'), '2030-01-20')
    await clickDownload(user)
    expect(screen.getByText('Due date cannot be before the invoice date.')).toBeInTheDocument()
    expect(exportInvoicePdf).not.toHaveBeenCalled()
  })

  test('an item with an amount needs a description', async () => {
    const user = userEvent.setup()
    render(<App />)
    await fillValidInvoice(user)
    await user.clear(screen.getByLabelText('Item 1 description'))
    await clickDownload(user)
    expect(screen.getByText('Please add a description for every item.')).toBeInTheDocument()
  })
})

describe('PDF export and print', () => {
  test('a valid invoice is exported with its invoice number as the file name', async () => {
    const user = userEvent.setup()
    render(<App />)
    await fillValidInvoice(user)
    const number = screen.getByLabelText('Invoice number *')
    await user.clear(number)
    await user.type(number, 'INV-TEST-1')
    await clickDownload(user)
    expect(exportInvoicePdf).toHaveBeenCalledWith('INV-TEST-1')
  })

  test('Print opens the browser print window for a valid invoice', async () => {
    const user = userEvent.setup()
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {})
    render(<App />)
    await fillValidInvoice(user)
    await user.click(screen.getAllByRole('button', { name: /print/i })[0])
    expect(printSpy).toHaveBeenCalled()
  })

  test('Print is blocked when the invoice is not valid', async () => {
    const user = userEvent.setup()
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {})
    render(<App />)
    await user.click(screen.getAllByRole('button', { name: /print/i })[0])
    expect(printSpy).not.toHaveBeenCalled()
  })
})
