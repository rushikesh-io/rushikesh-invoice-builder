// src/utils/exportPdf.js
// Downloads the invoice as a PDF using html2pdf.js
// (html2pdf.js uses html2canvas to take a picture of the HTML,
//  and jsPDF to put that picture on A4 pages).
//
// Called from App.jsx when the user clicks "Download PDF".
import html2pdf from 'html2pdf.js'

export async function exportInvoicePdf(invoiceNumber) {
  // The invoice is rendered by src/components/InvoicePreview.jsx
  const invoice = document.getElementById('invoice-preview')

  // Make a copy with a fixed A4 width and hide it off the screen.
  // This way the PDF looks the same on a phone and on a laptop.
  const box = document.createElement('div')
  box.style.position = 'fixed'
  box.style.left = '-10000px'
  box.style.top = '0'
  box.style.width = '794px' // A4 width in pixels
  box.style.background = '#ffffff'

  const copy = invoice.cloneNode(true)
  copy.removeAttribute('id')
  copy.style.maxWidth = 'none'
  copy.style.boxShadow = 'none' // shadows look grey in the PDF
  copy.style.border = 'none'
  copy.style.borderRadius = '0'

  box.appendChild(copy)
  document.body.appendChild(box)

  const options = {
    margin: 8, // mm on every side
    // remove characters that are not allowed in file names, e.g. "INV/2026/1" -> "INV-2026-1"
    filename: (invoiceNumber.replace(/[\\/:*?"<>|]/g, '-') || 'invoice') + '.pdf',
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, backgroundColor: '#ffffff', windowWidth: 1024 },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak: { avoid: ['tr', '.avoid-break'] }, // don't cut rows in half
  }

  try {
    await html2pdf().set(options).from(copy).save()
  } finally {
    box.remove() // always remove the hidden copy
  }
}
