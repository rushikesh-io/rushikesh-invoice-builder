// src/components/ui.jsx
// Small reusable pieces (Card, Field, Button, icons) styled with Tailwind.
// Every form section uses these so the whole app looks the same.

// ---------- Section box with a step number ----------
// <Card step={1} title="Invoice details"> ... </Card>
export function Card({ step, title, subtitle, action, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {step && (
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-600">
              {step}
            </span>
          )}
          <div>
            <h2 className="text-base font-semibold text-slate-900">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

// ---------- Input styles ----------
// Normal border, or a red border when the field has an error.
export function inputClass(hasError) {
  const base =
    'w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 '
  if (hasError) return base + 'border-red-500 focus:ring-red-100'
  return base + 'border-slate-300 focus:border-brand-500 focus:ring-brand-100'
}

// ---------- Label + input (or textarea) + error message ----------
// Use `multiline` for a textarea, `error` to show a red message under the field.
export function Field({ label, id, error, multiline, className = '', ...inputProps }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>

      {/* aria-invalid + aria-describedby let screen readers read the error */}
      {multiline ? (
        <textarea
          id={id}
          rows={3}
          className={inputClass(error) + ' resize-none'}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? id + '-error' : undefined}
          {...inputProps}
        />
      ) : (
        <input
          id={id}
          className={inputClass(error)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? id + '-error' : undefined}
          {...inputProps}
        />
      )}

      {error && (
        <p id={id + '-error'} className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

// ---------- Button ----------
// variant: "primary" (filled), "secondary" (outlined) or "ghost" (text only)
export function Button({ variant = 'primary', className = '', children, ...buttonProps }) {
  const styles = {
    primary: 'bg-brand-600 text-white shadow-sm hover:bg-brand-700',
    secondary: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
    ghost: 'text-slate-600 hover:bg-slate-100',
  }
  return (
    <button
      type="button"
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:opacity-60 sm:h-10 ${styles[variant]} ${className}`}
      {...buttonProps}
    >
      {children}
    </button>
  )
}

// ---------- Icons (simple SVGs, no icon library needed) ----------
function Icon({ path, className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  )
}

export const PlusIcon = (props) => <Icon path="M12 5v14M5 12h14" {...props} />
export const TrashIcon = (props) => <Icon path="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3" {...props} />
export const DownloadIcon = (props) => <Icon path="M12 4v11M7 10l5 5 5-5M5 20h14" {...props} />
export const PrintIcon = (props) => <Icon path="M7 9V3h10v6M7 17H5a2 2 0 01-2-2v-4a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2h-2M7 14h10v7H7z" {...props} />
export const RefreshIcon = (props) => <Icon path="M4 4v6h6M20 20v-6h-6M5 15a7 7 0 0012 3M19 9A7 7 0 007 6" {...props} />
