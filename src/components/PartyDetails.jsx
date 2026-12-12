// src/components/PartyDetails.jsx
// Step 2: "Bill from" (your business) and "Bill to" (client) side by side.
// onChange = updateParty() from src/hooks/useInvoice.js
import { Card, Field } from './ui'

// The inputs for ONE party. Used twice below.
// party is "from" or "client" - it matches the key in the invoice state.
function PartyFields({ party, heading, data, errors, onChange }) {
  const isClient = party === 'client'

  return (
    <div>
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">{heading}</h3>
      <div className="space-y-4">
        <Field
          id={party + 'Name'}
          label={isClient ? 'Client name *' : 'Business name'}
          placeholder={isClient ? 'e.g. Asha Traders' : 'e.g. Rushikesh Studio'}
          value={data.name}
          error={isClient ? errors.clientName : null}
          onChange={(e) => onChange(party, 'name', e.target.value)}
        />
        <Field
          id={party + 'Email'}
          type="email"
          autoComplete="email"
          label="Email"
          placeholder="name@example.com"
          value={data.email}
          onChange={(e) => onChange(party, 'email', e.target.value)}
        />
        <Field
          id={party + 'Phone'}
          type="tel"
          autoComplete="tel"
          label="Phone"
          placeholder="+91 98765 43210"
          value={data.phone}
          onChange={(e) => onChange(party, 'phone', e.target.value)}
        />
        <Field
          id={party + 'Address'}
          label="Address"
          multiline
          placeholder="Street, City, State, PIN"
          value={data.address}
          onChange={(e) => onChange(party, 'address', e.target.value)}
        />
      </div>
    </div>
  )
}

function PartyDetails({ invoice, errors, onChange }) {
  return (
    <Card step={2} title="Who is this invoice for?" subtitle="Your details and your client's details.">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <PartyFields party="from" heading="Bill from" data={invoice.from} errors={errors} onChange={onChange} />
        <PartyFields party="client" heading="Bill to" data={invoice.client} errors={errors} onChange={onChange} />
      </div>
    </Card>
  )
}

export default PartyDetails
