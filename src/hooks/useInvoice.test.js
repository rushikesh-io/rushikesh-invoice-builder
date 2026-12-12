// src/hooks/useInvoice.test.js
// Tests for the invoice state and the total calculations.
// renderHook() runs the hook outside of a component; act() applies state changes.
import { act, renderHook } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import useInvoice from './useInvoice'

// Helper: set quantity and rate of the first item
function setFirstItem(result, quantity, rate) {
  const id = result.current.invoice.items[0].id
  act(() => result.current.updateItem(id, 'quantity', quantity))
  act(() => result.current.updateItem(id, 'rate', rate))
}

describe('useInvoice', () => {
  test('starts with one empty item, 18% tax and today as the invoice date', () => {
    const { result } = renderHook(() => useInvoice())
    expect(result.current.invoice.items).toHaveLength(1)
    expect(result.current.invoice.taxRate).toBe(18)
    expect(result.current.invoice.invoiceDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(result.current.totals.total).toBe(0)
  })

  test('adds, edits and removes items', () => {
    const { result } = renderHook(() => useInvoice())
    act(() => result.current.addItem())
    expect(result.current.invoice.items).toHaveLength(2)

    const secondId = result.current.invoice.items[1].id
    act(() => result.current.updateItem(secondId, 'description', 'Logo design'))
    expect(result.current.invoice.items[1].description).toBe('Logo design')

    act(() => result.current.removeItem(secondId))
    expect(result.current.invoice.items).toHaveLength(1)
  })

  test('calculates subtotal, tax and total', () => {
    const { result } = renderHook(() => useInvoice())
    setFirstItem(result, '2', '1500')
    act(() => result.current.addItem())
    const secondId = result.current.invoice.items[1].id
    act(() => result.current.updateItem(secondId, 'rate', '800'))

    expect(result.current.totals).toEqual({ subtotal: 3800, discount: 0, tax: 684, total: 4484 })
  })

  test('applies the discount before tax', () => {
    const { result } = renderHook(() => useInvoice())
    setFirstItem(result, '1', '1000')
    act(() => result.current.updateField('discount', '100'))
    // (1000 - 100) x 18% = 162
    expect(result.current.totals).toEqual({ subtotal: 1000, discount: 100, tax: 162, total: 1062 })
  })

  test('discount can never be more than the subtotal or negative', () => {
    const { result } = renderHook(() => useInvoice())
    setFirstItem(result, '1', '300')

    act(() => result.current.updateField('discount', '5000'))
    expect(result.current.totals.discount).toBe(300)
    expect(result.current.totals.total).toBe(0)

    act(() => result.current.updateField('discount', '-500'))
    expect(result.current.totals.discount).toBe(0)
    expect(result.current.totals.total).toBe(354)
  })

  test('empty tax rate counts as 0%', () => {
    const { result } = renderHook(() => useInvoice())
    setFirstItem(result, '1', '300')
    act(() => result.current.updateField('taxRate', ''))
    expect(result.current.totals.total).toBe(300)
  })

  test('totals are rounded so they always add up', () => {
    const { result } = renderHook(() => useInvoice())
    setFirstItem(result, '3', '0.1')
    const { subtotal, tax, total } = result.current.totals
    expect(subtotal).toBe(0.3)
    expect(tax).toBe(0.05)
    expect(total).toBe(0.35)
    expect(total).toBe(subtotal + tax)
  })

  test('updates client details', () => {
    const { result } = renderHook(() => useInvoice())
    act(() => result.current.updateParty('client', 'name', 'Asha Traders'))
    expect(result.current.invoice.client.name).toBe('Asha Traders')
    expect(result.current.invoice.from.name).toBe('') // other party unchanged
  })

  test('resetInvoice clears everything', () => {
    const { result } = renderHook(() => useInvoice())
    setFirstItem(result, '2', '1500')
    act(() => result.current.updateParty('client', 'name', 'Asha Traders'))
    act(() => result.current.resetInvoice())
    expect(result.current.invoice.client.name).toBe('')
    expect(result.current.totals.total).toBe(0)
  })
})
