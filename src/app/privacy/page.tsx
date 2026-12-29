import type { Metadata } from "next";
import PageLayout from "@/components/layouts/page-layout";
import { SUPPORT_WHATSAPP, SUPPORT_WHATSAPP_URL } from "@/lib/support";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "What PropStake collects on the app and website, why, who handles it, and how to delete your account.",
  alternates: { canonical: "/privacy" },
};

// Google Play links here, and to #delete-account. Keep both addresses working.
// Every line must match what the app and site really do: when that changes,
// change this page and the copy in the app (privacy_policy.vm.dart).
const UPDATED = "29 December 2026";

const sections: { id?: string; title: string; intro?: string; points: string[] }[] = [
  {
    title: "What we collect",
    points: [
      "Account details: your name and email address, and any photo, organisation or date of birth you add.",
      "Google sign-in, if you use it: the name, email address and photo on your Google account.",
      "Investments and payments: what you invest in, the amount, payment references, and any payment screenshot you attach.",
      "USDT payments: the sending address, the amount, the time and the transaction ID.",
      "Properties you save or list, including the photos you upload.",
      "Website enquiries: the name, email address, phone number and message you send about a listing.",
      "Your email address, if you join our email list.",
      "Messages you send us in the website chat or on WhatsApp.",
      "How you use this website, such as the pages you visit and the device you use, through Google Analytics.",
      "Basic technical records, such as your IP address, that our hosting providers keep to run and protect the service.",
    ],
  },
  {
    title: "How we use it",
    points: [
      "To run your account and keep you signed in.",
      "To match your payments to your investments.",
      "To review and show property listings.",
      "To pass your enquiry to the person who listed the property.",
      "To email you sign-up and password reset codes.",
      "To answer you when you contact us.",
      "To see which parts of the website people use.",
      "To prevent fraud and meet our legal duties.",
    ],
  },
  {
    title: "Who handles it",
    intro: "We do not sell your personal information. These companies handle it so the service can work:",
    points: [
      "Supabase stores our database, files and logins.",
      "Vercel hosts this website.",
      "Brevo sends our account emails, and Resend sends emails from this website.",
      "Google handles sign-in in the app, if you choose it, and measures visits to this website.",
      "Replio runs the chat on this website, and WhatsApp carries messages you send us there.",
      "Banks and payment companies process bank transfers.",
      "We may share information when the law requires it.",
    ],
  },
  {
    title: "USDT payments are public",
    points: [
      "USDT moves on public blockchains. Anyone can see the addresses, the amount and the time, and nobody can delete that record, including us.",
    ],
  },
  {
    title: "Cookies and saved settings",
    points: [
      "Google Analytics uses cookies on this website to count visits.",
      "Your browser saves your sign-in, your language and your chat, so they are there when you come back.",
      "You can block or clear these in your browser settings. If you do, you may need to sign in again.",
    ],
  },
  {
    title: "What stays on your phone",
    points: ["Your fingerprint or face data stays on your phone. We never receive it."],
  },
  {
    title: "How long we keep it",
    points: [
      "We keep your account information while your account is open.",
      "After you delete it, we may keep investment and payment records for as long as the law requires.",
    ],
  },
  {
    title: "Your choices",
    points: [
      "See or change your details in the app, under Profile, then My account.",
      "Ask us for a copy of your information, or to correct or delete it.",
    ],
  },
  {
    id: "delete-account",
    title: "Delete your account",
    intro: "You can ask in either of these ways:",
    points: [
      "In the app: open Profile, then Security & Privacy Policy, and ask to delete your account.",
      "Without the app: message us on WhatsApp and give the email address on your account. We will check that it is yours first.",
      "We delete your account and personal details within 30 days. We may keep investment and payment records where the law requires it.",
    ],
  },
  {
    title: "Children",
    points: ["PropStake is for people aged 18 and over. We do not knowingly collect information from children."],
  },
  {
    title: "Changes",
    points: ["If we change this policy, we will update this page and the date at the top."],
  },
];

export default function PrivacyPage() {
  return (
    <PageLayout>
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-semibold text-gray-900 sm:text-4xl">
          Privacy policy
        </h1>
        <p className="mt-3 text-sm text-gray-500">Last updated: {UPDATED}</p>
        <p className="mt-6 leading-relaxed text-gray-700">
          This policy covers the PropStake mobile app and propstake.org.
          PropStake is a product of NPJ.
        </p>

        {sections.map((s) => (
          <section key={s.title} id={s.id} className="scroll-mt-24">
            <h2 className="font-display mt-10 text-xl font-semibold text-gray-900">
              {s.title}
            </h2>
            {s.intro && <p className="mt-4 text-gray-700">{s.intro}</p>}
            <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-gray-700">
              {s.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </section>
        ))}

        <h2 className="font-display mt-10 text-xl font-semibold text-gray-900">
          Contact us
        </h2>
        <p className="mt-4 text-gray-700">
          Message us on{" "}
          <a
            href={SUPPORT_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-emerald-700 hover:underline"
          >
            WhatsApp
          </a>{" "}
          at {SUPPORT_WHATSAPP}.
        </p>
      </main>
    </PageLayout>
  );
}
