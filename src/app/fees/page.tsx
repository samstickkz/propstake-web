import type { Metadata } from "next";
import Link from "next/link";
import PageLayout from "@/components/layouts/page-layout";
import { company, fees, waLink } from "@/lib/site-facts";

export const metadata: Metadata = {
  title: "Fees, terms and company details",
  description:
    "What it costs to invest on PropStake, how you get paid, how you exit, and who we are registered as.",
  alternates: { canonical: "/fees" },
};

const PENDING = "Being confirmed";

function Value({ v }: { v: string | null }) {
  return v ? (
    <span className="font-semibold text-gray-900">{v}</span>
  ) : (
    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
      {PENDING}
    </span>
  );
}

export default function FeesPage() {
  const companyRows: { label: string; value: string | null }[] = [
    { label: "Registered company", value: company.legalName },
    { label: "Registration number", value: company.registrationNumber },
    { label: "Registered address", value: company.registeredAddress },
    { label: "Regulator", value: company.regulator },
    { label: "Licence number", value: company.licence },
  ];
  const anyPending =
    fees.some((f) => !f.value) || companyRows.some((r) => !r.value);

  return (
    <PageLayout>
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-semibold text-gray-900 sm:text-4xl">
          Fees and terms
        </h1>
        <p className="mt-3 leading-relaxed text-gray-700">
          Everything you pay, and everything you get back, in one table. A
          listing can add its own costs, such as a building service charge; those
          are shown on that listing.
        </p>

        <div className="mt-8 overflow-hidden rounded-2xl ring-1 ring-gray-200">
          <table className="w-full text-left text-sm">
            <tbody className="divide-y divide-gray-200">
              {fees.map((f) => (
                <tr key={f.label} className="align-top">
                  <th scope="row" className="w-1/2 bg-gray-50 px-4 py-3 font-medium text-gray-700">
                    {f.label}
                    {f.note && (
                      <span className="mt-0.5 block text-xs font-normal text-gray-500">
                        {f.note}
                      </span>
                    )}
                  </th>
                  <td className="px-4 py-3">
                    <Value v={f.value} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 id="company" className="font-display mt-14 text-2xl font-semibold text-gray-900">
          Who we are
        </h2>
        <div className="mt-4 overflow-hidden rounded-2xl ring-1 ring-gray-200">
          <table className="w-full text-left text-sm">
            <tbody className="divide-y divide-gray-200">
              {companyRows.map((r) => (
                <tr key={r.label}>
                  <th scope="row" className="w-1/2 bg-gray-50 px-4 py-3 font-medium text-gray-700">
                    {r.label}
                  </th>
                  <td className="px-4 py-3">
                    <Value v={r.value} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {anyPending && (
          <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
            Where a row says “{PENDING}”, we have not published that detail yet.
            Do not invest until you have it in writing:{" "}
            <a
              href={waLink("Hi PropStake, please send me your full fees and company registration details.")}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline"
            >
              ask us on WhatsApp
            </a>{" "}
            and we will send it.
          </p>
        )}

        <h2 className="font-display mt-14 text-2xl font-semibold text-gray-900">
          Risks you should know
        </h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-gray-700">
          <li>Property values can fall as well as rise. You can get back less than you put in.</li>
          <li>Rental income is not fixed. Empty months and repairs reduce it.</li>
          <li>Selling a share can take time. You may not be able to exit when you want to.</li>
          <li>Off-plan projects can be delivered late.</li>
          <li>Projected figures on a listing are projections, not promises.</li>
        </ul>

        <p className="mt-10 text-gray-700">
          More questions? Read the <Link href="/faq" className="font-semibold text-emerald-700 hover:underline">FAQ</Link>{" "}
          or message us on WhatsApp at {company.whatsappDisplay}.
        </p>
      </main>
    </PageLayout>
  );
}
