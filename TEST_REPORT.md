# Test Report: Rushikesh Invoice Builder

| | |
| --- | --- |
| **App** | Rushikesh Invoice Builder (React + Tailwind CSS + html2pdf.js) |
| **Live URL** | https://rushikesh-invoice-builder.netlify.app |
| **Test date** | 12 Dec 2026 |
| **Test types** | Requirement check, manual browser testing, edge-case testing, automated tests (Vitest + React Testing Library) |
| **Result** | **46 / 46 automated tests pass.** 9 bugs found and fixed. |

---

## 1. Summary

| Area | Result |
| --- | --- |
| Requirement coverage (project brief) | 13 / 13 met |
| Bugs found | 9 (3 high, 4 medium, 2 low) |
| Bugs fixed | 9 / 9 |
| Automated tests | 46 passed, 0 failed |
| Screen sizes checked | Phone 375px, tablet 768px, laptop 1013px, desktop 1440px |
| Production build | Passes (`npm run build`) |
| Lint | Passes (`npm run lint`, 1 harmless style warning) |

---

## 2. Requirement check (from the project brief)

| # | Requirement | How it is met | Status |
| --- | --- | --- | --- |
| 1 | Input fields for client name and address | "Bill to" section with name, email, phone, address | ✅ Pass |
| 2 | Invoice number and date fields | Step 1: invoice number, invoice date, due date, currency | ✅ Pass |
| 3 | Add multiple items (description, quantity, unit rate, amount) | Step 3: "+ Add item"; amount is calculated as Qty × Rate | ✅ Pass |
| 4 | Auto-calculate subtotal, tax and grand total | Recalculated on every keystroke; tax rate and discount editable | ✅ Pass |
| 5 | Edit any item before generating the invoice | Every item field stays editable | ✅ Pass |
| 6 | Remove any item | Delete (bin) button on every row | ✅ Pass |
| 7 | Invoice date and number editable | Both always editable; preview updates live | ✅ Pass |
| 8 | Export as a downloadable PDF | "Download PDF" (html2pdf.js), file named after the invoice number | ✅ Pass |
| 9 | Printable layout | "Print" button + print CSS that prints only the invoice | ✅ Pass |
| 10 | PDF keeps layout and includes all details | A4, fixed width, rows never cut between pages | ✅ Pass |
| 11 | Responsive | Side-by-side on desktop; Edit / Preview tabs + bottom bar on phones | ✅ Pass |
| 12 | Tech stack: React, Tailwind, React Hooks, jsPDF/html2pdf | React 19, Tailwind v4, `useState` + custom hook, html2pdf.js | ✅ Pass |
| 13 | Data kept in local state | All data lives in the `useInvoice` hook (`useState`) | ✅ Pass |

---

## 3. Bugs found and fixed

| ID | Severity | Bug | Steps to reproduce | Fix | Status |
| --- | --- | --- | --- | --- | --- |
| BUG-01 | High | Negative quantity or rate gave negative amounts and a negative subtotal | Type `-3` in Qty | Number boxes ignore negative input, and amounts are never below 0 (`getItemAmount`) | ✅ Fixed |
| BUG-02 | High | A negative discount **increased** the total (₹300 + 18% became ₹944) | Type `-500` in Discount | Discount box ignores negative input; calculation clamps the discount between 0 and the subtotal | ✅ Fixed |
| BUG-03 | High | A long word with no spaces pushed the Rate and Amount columns out of the invoice; they were cut off on screen and in the PDF | Type a 90-character word as the description | Text wraps anywhere (`overflow-wrap:anywhere`); money columns never wrap | ✅ Fixed |
| BUG-04 | Medium | Tax rate above 100% was accepted (Tax 150%) | Type `150` in Tax rate | Tax box only accepts 0–100 | ✅ Fixed |
| BUG-05 | Medium | Due date could be before the invoice date | Set invoice date to 20 Jan 2027, keep due date 27 Dec 2026 | New validation message: "Due date cannot be before the invoice date." | ✅ Fixed |
| BUG-06 | Medium | An item with an amount but no description was exported as "—" | Fill Qty and Rate only, then Download | New validation message: "Please add a description for every item." | ✅ Fixed |
| BUG-07 | Medium | Rates with 3+ decimals (33.335) were shown rounded (₹33.34) while the row amount used the full value, so rows didn't match | Type `33.335` in Rate | Only 2 decimals allowed; every amount, the tax and the total are rounded to 2 decimals so they always add up | ✅ Fixed |
| BUG-08 | Low | A blank invoice number ("   ") showed nothing in the preview | Replace the number with spaces | Preview shows "—"; export is blocked with "Please enter an invoice number." | ✅ Fixed |
| BUG-09 | Low | An invoice number with `/` (e.g. `INV/2026/1`) made an invalid PDF file name | Use `/` in the invoice number and download | Characters not allowed in file names are replaced with `-` | ✅ Fixed |

**Accessibility improvement:** fields with an error now have `aria-invalid` and `aria-describedby`, so screen readers read the error message.

---

## 4. Manual test cases (browser)

| ID | Test case | Expected | Actual | Status |
| --- | --- | --- | --- | --- |
| TC-01 | Open the app | Form and live preview load, today's date filled in, 15-day due date | As expected | ✅ |
| TC-02 | Type client name and address | Appear in the preview immediately | As expected | ✅ |
| TC-03 | Add 2 items (2 × ₹1,500, 1 × ₹800) | Subtotal ₹3,800, tax 18% ₹684, total ₹4,484 | As expected | ✅ |
| TC-04 | Delete item 2 | Total becomes ₹3,540 | As expected | ✅ |
| TC-05 | Edit an item description | Preview updates | As expected | ✅ |
| TC-06 | Change currency to USD | All amounts show `$` | As expected | ✅ |
| TC-07 | Discount larger than the subtotal | Discount limited to the subtotal, total ₹0 | As expected | ✅ |
| TC-08 | Empty tax rate | Treated as 0% | As expected | ✅ |
| TC-09 | Click Download with an empty form | Red errors under Client name and Items; page scrolls to the first error | As expected | ✅ |
| TC-10 | Fix the field with an error | Error disappears while typing | As expected | ✅ |
| TC-11 | Negative qty / discount, tax 150, rate 33.335 | Input refused, box keeps its old value | As expected (after fixes) | ✅ |
| TC-12 | Due date before invoice date, then Download | Error under Due date | As expected (after fix) | ✅ |
| TC-13 | 30 items + very long word + long email | Nothing overflows; long text wraps | As expected (after fix) | ✅ |
| TC-14 | PDF with 30 items | 2 A4 pages, break falls between rows, totals correct (₹51,447.99) | As expected | ✅ |
| TC-15 | PDF background and width | White, full A4 width, matches the preview | As expected | ✅ |
| TC-16 | "New invoice" → Cancel / OK | Cancel keeps data; OK clears the form | As expected | ✅ |
| TC-17 | Phone 375px | One-row header, Edit/Preview tabs, bottom bar with total, no sideways scrolling | As expected | ✅ |
| TC-18 | Touch targets on phone | Buttons and delete icon ≥ 44px tall | As expected | ✅ |
| TC-19 | Tablet 768px | Single column, From/To side by side | As expected | ✅ |
| TC-20 | Desktop 1440px | Form (3/5) + sticky preview (2/5) | As expected | ✅ |
| TC-21 | Print on a phone with the "Edit" tab open | The invoice still prints (`print:block`) | As expected | ✅ |
| TC-22 | Live Netlify site | Loads over HTTPS, same as local | As expected | ✅ |

---

## 5. Automated tests

Run them with:

```bash
npm test
```

| File | What it tests | Tests |
| --- | --- | --- |
| `src/utils/helpers.test.js` | Number parsing, rounding, item amount, input checks, dates, money format, invoice number, initials | 16 |
| `src/hooks/useInvoice.test.js` | Add / edit / remove items, subtotal, tax, discount rules, rounding, reset | 9 |
| `src/App.test.jsx` | The full app as a user: typing, live preview, totals, currency, edit, delete, New invoice, input protection, validation, PDF export, print | 21 |
| **Total** | | **46 passed** |

Result of the last run:

```
Test Files  3 passed (3)
     Tests  46 passed (46)
```

The PDF library is mocked in the automated tests (jsdom cannot draw a canvas). Real PDF output was checked by hand in the browser (TC-14, TC-15).

---

## 6. UI check against the brief

The brief asks for a **responsive** invoice app with a **printable layout**. The UI meets this:

- **Clear steps:** 1 Invoice details → 2 From / To → 3 Items → 4 Tax, discount & notes
- **Live preview** that looks like a real invoice (logo initials, due badge, totals)
- **Phones:** Edit / Preview tabs, and a bottom bar that always shows the total and the Download button
- **Errors** shown next to the field that needs fixing
- **Print and PDF** show only the invoice, on white A4

---

## 7. Known limitations (not bugs)

- On page 2 of a long PDF, the table column titles are not repeated (html2pdf.js renders an image of the page).
- Data is kept in local state only, as the brief asks, so refreshing the page clears the invoice.
- On the free Netlify plan, Netlify may add its own "Powered by Netlify" badge to the live site. It is not part of this code.
