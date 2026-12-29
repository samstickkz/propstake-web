// Sends an email to a lister when their listing is approved or rejected
// (#19). Server-only — uses RESEND_API_KEY which never reaches the client.
// Gracefully no-ops if the key isn't configured so the admin flow doesn't
// break in environments without email set up.
//
// Only a signed-in admin can call this. The caller sends just the listing id:
// the recipient, decision and wording all come from the database.

import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { createClient } from '@supabase/supabase-js';
import { cleanSubject, escapeHtml, isEmail, isUuid } from '@/lib/email-safety';

export const dynamic = 'force-dynamic';

const FROM = 'PropStake <noreply@propstake.org>';
const SITE = 'https://www.propstake.org';

export async function POST(req: Request) {
  const token = req.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) {
    return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  }

  // Acts as the caller, so the database's own access rules still apply.
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
      'https://doqlxpzksknbbbseazzg.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
      'sb_publishable_ydHtYk15cAqPETW7dUSznw_t_F-eZPW',
    {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
    }
  );

  const { data: auth, error: authErr } = await supabase.auth.getUser(token);
  if (authErr || !auth?.user) {
    return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  }
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', auth.user.id)
    .maybeSingle();
  if (profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Not allowed' }, { status: 403 });
  }

  let listingId: unknown;
  try {
    listingId = (await req.json())?.listingId;
  } catch {
    return NextResponse.json({ error: 'Bad JSON' }, { status: 400 });
  }
  if (!isUuid(listingId)) {
    return NextResponse.json({ error: 'Bad listing id' }, { status: 400 });
  }

  const { data: listing } = await supabase
    .from('properties')
    .select('name, status, rejection_reason, owner_id')
    .eq('id', listingId)
    .maybeSingle();
  if (!listing) {
    return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
  }
  if (listing.status !== 'approved' && listing.status !== 'rejected') {
    return NextResponse.json({ error: 'No decision yet' }, { status: 409 });
  }

  const { data: owner } = listing.owner_id
    ? await supabase
        .from('profiles')
        .select('email, fname')
        .eq('id', listing.owner_id)
        .maybeSingle()
    : { data: null };
  if (!isEmail(owner?.email)) {
    // Admin-curated listing (no owner) — nobody to email.
    return NextResponse.json({ ok: true, skipped: true });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    // Don't break the admin flow if email isn't configured yet.
    console.warn('RESEND_API_KEY not set — notify-decision is a no-op.');
    return NextResponse.json({ ok: true, skipped: true });
  }

  const resend = new Resend(apiKey);
  const rawName = listing.name ?? 'your listing';
  const name = escapeHtml(rawName);
  const hello = owner.fname ? `Hi ${escapeHtml(owner.fname)},` : 'Hi,';
  const url = `${SITE}/properties/${listingId}`;

  try {
    if (listing.status === 'approved') {
      const { error } = await resend.emails.send({
        from: FROM,
        to: [owner.email],
        subject: cleanSubject(`Your listing "${rawName}" is live`),
        html: `
          <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;padding:24px;">
            <p>${hello}</p>
            <p>Good news — your listing <strong>${name}</strong> has been approved and is now live on PropStake.</p>
            <p style="margin:24px 0;">
              <a href="${url}" style="background:#059669;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600;">View it live →</a>
            </p>
            <p style="color:#666;font-size:13px;">You can manage all your listings from the PropStake app under <em>My Listings</em>.</p>
          </div>`,
      });
      if (error) throw error;
    } else {
      const reason = listing.rejection_reason?.trim();
      const { error } = await resend.emails.send({
        from: FROM,
        to: [owner.email],
        subject: cleanSubject(`Your listing "${rawName}" needs an update`),
        html: `
          <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;padding:24px;">
            <p>${hello}</p>
            <p>Your listing <strong>${name}</strong> wasn't approved this time.</p>
            ${reason ? `<p><strong>Reviewer's note:</strong> ${escapeHtml(reason)}</p>` : ''}
            <p>Edit and resubmit from the PropStake app under <em>My Listings</em>. Once edited, it goes back into the review queue automatically.</p>
            <p style="color:#666;font-size:13px;">If you think this was a mistake, reply to this email.</p>
          </div>`,
      });
      if (error) throw error;
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('notify-decision Resend error:', err);
    return NextResponse.json({ error: 'Email send failed' }, { status: 500 });
  }
}
