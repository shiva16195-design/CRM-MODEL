// ============================================================
// Optional: real CRM sync via HubSpot's free tier.
//
// HubSpot's free CRM account includes API access (Settings ->
// Integrations -> Private Apps -> generate a token with the
// crm.objects.contacts.read/write scopes). That token costs
// nothing and works against your real, free HubSpot account.
//
// Entirely opt-in: if HUBSPOT_ACCESS_TOKEN is not set, callers
// should fall back to the existing simulated connect/sync so the
// demo keeps working with zero setup.
// ============================================================

const HUBSPOT_BASE = 'https://api.hubapi.com';

function isConfigured() {
  return Boolean(process.env.HUBSPOT_ACCESS_TOKEN);
}

function authHeaders() {
  return {
    Authorization: `Bearer ${process.env.HUBSPOT_ACCESS_TOKEN}`,
    'Content-Type': 'application/json',
  };
}

// Used for "connect"/"sync" — pulls a real count from the account so the
// UI shows a genuine number instead of a random simulated one.
async function fetchContactsCount() {
  const response = await fetch(`${HUBSPOT_BASE}/crm/v3/objects/contacts?limit=1`, { headers: authHeaders() });
  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`HubSpot request failed (${response.status}): ${text.slice(0, 300)}`);
  }
  const data = await response.json();
  return typeof data.total === 'number' ? data.total : (data.results || []).length;
}

// Optional bonus: actually push one of our demo customers into the
// connected free HubSpot account as a real contact.
async function createContactFromCustomer(customer) {
  const [firstname, ...rest] = customer.name.split(' ');
  const response = await fetch(`${HUBSPOT_BASE}/crm/v3/objects/contacts`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({
      properties: {
        email: customer.email,
        firstname,
        lastname: rest.join(' ') || '-',
        company: customer.company,
        phone: customer.phone,
      },
    }),
  });
  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`HubSpot contact create failed (${response.status}): ${text.slice(0, 300)}`);
  }
  return response.json();
}

module.exports = { isConfigured, fetchContactsCount, createContactFromCustomer };
