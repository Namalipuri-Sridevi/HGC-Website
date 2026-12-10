export type EnquiryInput = {
  name: string;
  company_name?: string;
  email?: string;
  phone?: string;
  city?: string;
  product_name?: string;
  product_ci_number?: string;
  enquiry_type?: 'general' | 'product' | 'sample' | 'quotation';
  quantity_requirement?: string;
  application?: string;
  message?: string;
  source_page?: string;
  marketing_opt_in?: boolean;
};

export async function submitEnquiry(input: EnquiryInput): Promise<{ id: string; created_at: string }> {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

  if (!url || !anonKey) {
    throw new Error('Enquiry submission is not configured. Please contact HGC directly by phone or WhatsApp.');
  }

  const optedIn = input.marketing_opt_in === true;
  const response = await fetch(`${url.replace(/\/$/, '')}/rest/v1/enquiries?select=id,created_at`, {
    method: 'POST',
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify({
      ...input,
      marketing_opt_in: optedIn,
      marketing_opt_in_at: optedIn ? new Date().toISOString() : null,
      marketing_opt_in_source: optedIn ? 'HGC website enquiry form' : null,
      source_page: input.source_page || window.location.pathname,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    console.error('[HGC enquiries] Supabase insert failed:', response.status, detail);
    throw new Error('We could not save your enquiry. Please try again or contact HGC directly.');
  }

  const rows = await response.json();
  if (!Array.isArray(rows) || !rows[0]?.id) {
    throw new Error('The enquiry was not confirmed as saved. Please try again.');
  }
  return rows[0];
}
