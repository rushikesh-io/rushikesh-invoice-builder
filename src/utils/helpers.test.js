// src/utils/helpers.test.js
// Unit tests for the small helper functions in helpers.js
import { describe, expect, test } from 'vitest'
import {
  addDays,
  formatDate,
  formatMoney,
  generateInvoiceNumber,
  getInitials,
  getItemAmount,
  isValidNumberInput,
  round2,
  toNumber,
} from './helpers'

describe('toNumber', () => {
  test('turns text into a number', () => {
    expect(toNumber('12.5')).toBe(12.5)
  })
  test('empty or invalid text becomes 0', () => {
    expect(toNumber('')).toBe(0)
    expect(toNumber('abc')).toBe(0)
  })
})

describe('round2', () => {
  test('rounds to 2 decimals', () => {
    expect(round2(18.0009)).toBe(18)
    expect(round2(0.054)).toBe(0.05)
    expect(round2(0.1 + 0.2)).toBe(0.3) // no floating point noise
  })
})

describe('getItemAmount', () => {
  test('is quantity x rate', () => {
    expect(getItemAmount({ quantity: '2', rate: '1500' })).toBe(3000)
  })
  test('is rounded to 2 decimals', () => {
    expect(getItemAmount({ quantity: '3', rate: '33.33' })).toBe(99.99)
  })
  test('is never negative', () => {
    expect(getItemAmount({ quantity: '-3', rate: '100' })).toBe(0)
  })
  test('is 0 when a box is empty', () => {
    expect(getItemAmount({ quantity: '', rate: '100' })).toBe(0)
  })
})

describe('isValidNumberInput', () => {
  test('accepts empty, whole numbers and up to 2 decimals', () => {
    expect(isValidNumberInput('')).toBe(true)
    expect(isValidNumberInput('10')).toBe(true)
    expect(isValidNumberInput('10.5')).toBe(true)
    expect(isValidNumberInput('10.55')).toBe(true)
  })
  test('rejects negative numbers, 3 decimals and scientific notation', () => {
    expect(isValidNumberInput('-3')).toBe(false)
    expect(isValidNumberInput('10.555')).toBe(false)
    expect(isValidNumberInput('1e5')).toBe(false)
  })
  test('rejects values above the max', () => {
    expect(isValidNumberInput('100', 100)).toBe(true)
    expect(isValidNumberInput('150', 100)).toBe(false)
  })
})

describe('dates', () => {
  test('addDays works across months and years', () => {
    expect(addDays('2026-12-25', 15)).toBe('2027-01-09')
  })
  test('formatDate shows a readable date', () => {
    expect(formatDate('2026-12-12')).toBe('12 Dec 2026')
    expect(formatDate('')).toBe('—')
  })
})

describe('formatMoney', () => {
  test('formats rupees in the Indian style', () => {
    expect(formatMoney(125000, 'INR')).toBe('₹1,25,000.00')
  })
  test('works for other currencies', () => {
    expect(formatMoney(10, 'USD')).toBe('$10.00')
  })
})

describe('other helpers', () => {
  test('generateInvoiceNumber looks like INV-YEAR-1234', () => {
    expect(generateInvoiceNumber()).toMatch(/^INV-\d{4}-\d{4}$/)
  })
  test('getInitials takes the first letters of two words', () => {
    expect(getInitials('Rushikesh Studio')).toBe('RS')
    expect(getInitials('  rushikesh   studio  design ')).toBe('RS')
    expect(getInitials('')).toBe('LOGO')
  })
})
