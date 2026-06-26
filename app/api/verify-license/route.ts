import { NextRequest } from 'next/server';

// Verifies a Gumroad license key for the configured product.
// Set GUMROAD_PRODUCT_ID (preferred) or GUMROAD_PRODUCT_PERMALINK in env.
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const productId = process.env.GUMROAD_PRODUCT_ID;
  const permalink = process.env.GUMROAD_PRODUCT_PERMALINK;

  if (!productId && !permalink) {
    return Response.json({ valid: false, error: 'Licensing not configured.' }, { status: 500 });
  }

  let licenseKey: string;
  try {
    ({ licenseKey } = await req.json());
  } catch {
    return Response.json({ valid: false, error: 'Invalid request.' }, { status: 400 });
  }

  if (!licenseKey || typeof licenseKey !== 'string' || licenseKey.trim().length < 6) {
    return Response.json({ valid: false, error: 'Enter a valid license key.' }, { status: 400 });
  }

  const form = new URLSearchParams();
  if (productId) form.set('product_id', productId);
  else form.set('product_permalink', permalink!);
  form.set('license_key', licenseKey.trim());
  // Don't bump the uses counter on every page load / re-check.
  form.set('increment_uses_count', 'false');

  try {
    const res = await fetch('https://api.gumroad.com/v2/licenses/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok || !data.success) {
      return Response.json({ valid: false, error: 'License key not found.' }, { status: 200 });
    }

    const p = data.purchase || {};
    // Reject refunded / charged-back / cancelled / disputed purchases.
    if (p.refunded || p.chargebacked || p.disputed || p.subscription_cancelled_at || p.subscription_failed_at) {
      return Response.json({ valid: false, error: 'This license is no longer active.' }, { status: 200 });
    }

    return Response.json({ valid: true, email: p.email ?? null, uses: data.uses ?? 0 });
  } catch {
    return Response.json({ valid: false, error: 'Could not verify right now. Try again.' }, { status: 502 });
  }
}
