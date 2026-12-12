# Rushikesh Invoice Builder

A responsive invoice generator built with **React**, **Tailwind CSS** and **html2pdf.js**.
Enter client details, add line items, see subtotal / tax / total update in real time,
then download the invoice as a PDF or print it.

- **Live demo:** https://rushikesh-invoice-builder.netlify.app
- **Source code:** https://github.com/rushikesh-io/rushikesh-invoice-builder

## Features

- Client ("Bill to") and business ("Bill from") details: name, email, phone, address
- Editable invoice number, invoice date, due date and currency
- Add, edit and delete any number of line items (description, quantity, rate, amount)
- Real-time subtotal, discount, tax and grand total
- Live invoice preview next to the form (Edit / Preview tabs on phones)
- Phone bottom bar with the total, Print and Download PDF always in reach
- Download as an A4 PDF (html2pdf.js) or print with a clean print layout
- Validation before export, with the error shown under the field that needs fixing

## Tech stack

| Need | Used |
| --- | --- |
| UI library | React 19 (Vite) |
| Styling | Tailwind CSS v4 |
| State | React Hooks: `useState` + a custom `useInvoice` hook |
| PDF export | html2pdf.js (html2canvas + jsPDF) |
| Testing | Vitest + React Testing Library |
| Hosting | Netlify |

## Project structure

```
src/
├── main.jsx                  # Entry point: mounts <App /> into index.html
├── index.css                 # Tailwind import, hex colour theme, print styles
├── App.jsx                   # Page layout, buttons (New / Print / Download PDF)
├── hooks/
│   └── useInvoice.js         # All invoice state + add/update/remove + totals
├── utils/
│   ├── helpers.js            # Dates, money formatting, ids, invoice number
│   └── exportPdf.js          # html2pdf.js export logic
└── components/
    ├── ui.jsx                # Card, Field, Button, icons (shared Tailwind UI pieces)
    ├── InvoiceSettings.jsx   # Step 1: invoice number, dates, currency
    ├── PartyDetails.jsx      # Step 2: Bill from / Bill to side by side
    ├── LineItems.jsx         # Step 3: add / edit / delete items
    ├── TotalsSummary.jsx     # Step 4: tax rate, discount, notes
    └── InvoicePreview.jsx    # Printable invoice (used for PDF + print)
```

**Data flow:** `useInvoice()` holds the state → `App.jsx` passes values and update
functions to the form components → the same state feeds `InvoicePreview`, so the
preview and the PDF always match the form.

## Run locally

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the production build
npm test          # run the 46 automated tests (Vitest)
```

## Testing

See [TEST_REPORT.md](TEST_REPORT.md) for the requirement check, manual test cases, bugs found and fixed, and the automated test results.

## Deploy (Netlify)

`netlify.toml` already sets the build command (`npm run build`) and publish folder (`dist`).
Import the GitHub repo in Netlify, or drag the `dist/` folder into Netlify Drop.

## Note on the PDF colours

Tailwind v4's default colours use `oklch()`, which html2canvas cannot read.
`src/index.css` redefines the palette with hex values so the PDF matches the screen.
