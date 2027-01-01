// Sends one email through Brevo. Server-side use only: BREVO_API_KEY must never
// get a NEXT_PUBLIC_ prefix.

const SENDER = { name: "PropStake", email: "noreply@propstake.org" };

export function emailConfigured(): boolean {
  return Boolean(process.env.BREVO_API_KEY);
}

/** Throws if Brevo does not accept the email. */
export async function sendEmail(email: {
  to: string;
  subject: string;
  html: string;
}): Promise<void> {
  const key = process.env.BREVO_API_KEY;
  if (!key) throw new Error("BREVO_API_KEY not set");

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": key,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: SENDER,
      to: [{ email: email.to }],
      subject: email.subject,
      htmlContent: email.html,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    // Only the short error code: Brevo's message can repeat the address.
    const { code } = (await res.json().catch(() => ({}))) as { code?: string };
    throw new Error(`Brevo ${res.status} ${code ?? ""}`.trim());
  }
}
