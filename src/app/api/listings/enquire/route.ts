// #21 — save an enquiry about a listing. Visitors may add one without signing in.
// The lister's email is sent by the database, not here: visitors can't read the
// lister's address (fix/enquiry-emails in the app repository).

import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isEmail, isUuid } from "@/lib/email-safety";
import { allowRequest } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

type Body = {
  propertyId: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
};

export async function POST(req: Request) {
  if (!allowRequest(req, "enquire")) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
  }
  if (
    !body?.propertyId ||
    !body?.name?.trim() ||
    !body?.email?.trim() ||
    !body?.message?.trim()
  ) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }
  if (!isUuid(body.propertyId) || !isEmail(body.email.trim())) {
    return NextResponse.json({ error: "Check your details" }, { status: 400 });
  }
  if (
    body.message.length > 4000 ||
    body.name.length > 200 ||
    (body.phone?.length ?? 0) > 50
  ) {
    return NextResponse.json({ error: "Too long" }, { status: 413 });
  }

  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    "https://doqlxpzksknbbbseazzg.supabase.co";
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    "sb_publishable_ydHtYk15cAqPETW7dUSznw_t_F-eZPW";
  const supabase = createClient(url, key, { auth: { persistSession: false } });

  // Insert the enquiry row (RLS allows anon insert).
  const { error: insErr } = await supabase.from("listing_enquiries").insert({
    property_id: body.propertyId,
    name: body.name.trim(),
    email: body.email.trim(),
    phone: body.phone?.trim() || null,
    message: body.message.trim(),
  });
  if (insErr) {
    return NextResponse.json(
      { error: "Could not save enquiry" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
