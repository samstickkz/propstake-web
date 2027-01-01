// Newsletter form on the home page: sends a welcome email.

import { NextResponse } from 'next/server';
import { emailConfigured, sendEmail } from '@/lib/brevo';
import { isEmail } from '@/lib/email-safety';
import { allowRequest } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!allowRequest(req, 'subscribe')) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429 },
    );
  }

  let email: unknown;
  try {
    email = (await req.json())?.email;
  } catch {
    return NextResponse.json({ error: 'Bad JSON' }, { status: 400 });
  }
  if (!isEmail(email)) {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }

  if (!emailConfigured()) {
    console.warn('BREVO_API_KEY not set — subscribe endpoint disabled.');
    return NextResponse.json(
      { error: 'Email service not configured.' },
      { status: 503 },
    );
  }

  try {
    await sendEmail({
      to: email,
      subject: 'Welcome to the PropStake Community! ✨',
      html: `
        <div>
          <h1>Thanks for subscribing!</h1>
          <p>You're now on the list to receive exclusive insights.</p>
        </div>
      `,
    });
    return NextResponse.json({ message: 'Success!' });
  } catch (err) {
    console.error('subscribe email error:', err);
    return NextResponse.json({ error: 'Failed to send email.' }, { status: 500 });
  }
}
