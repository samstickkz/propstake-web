import Link from "next/link";
import { RiBankFill } from "react-icons/ri";
import { appLinks, company } from "@/lib/site-facts";

// Trust section. Every line here must be something we can show on request.
// Company/licence lines come from site-facts and only appear once filled in.
const points = [
  {
    title: "Every listing is reviewed first",
    body: "Owner and agent listings are checked before they go public, and projects stay marked “Not open yet” until their price, fees and income terms are published.",
  },
  {
    title: "Documents for every holding",
    body: "Investors receive ownership or fund-unit documentation for what they hold. Ask us about any listing and we will tell you exactly what is issued for it, before you pay.",
  },
  {
    title: "Fees and terms in one table",
    body: "Entry, management and exit fees, payout timing and how you sell are listed on one page, so there are no surprises later.",
    href: "/fees",
    cta: "See fees and terms",
  },
];

export default function WealthSecuritySection() {
  const registered = [company.legalName, company.registrationNumber]
    .filter(Boolean)
    .join(" · ");
  const licensed = [company.regulator, company.licence].filter(Boolean).join(" · ");

  return (
    <section className="bg-black text-white md:py-24 py-12">
      <div className="container md:px-0 px-4 mx-auto">
        <div className="text-center mb-12">
          <h3 className="md:text-lg text-base font-medium mb-4">
            Safeguarding your money
          </h3>
          <h2 className="text-[1.125rem] md:text-[2.25rem] font-bold mb-6 max-w-3xl mx-auto">
            Check us before you trust us.
          </h2>
        </div>

        <div className="border-[0.5px] border-gray-500/80 rounded-3xl p-6 md:p-14">
          <div className="grid gap-6 md:grid-cols-3">
            {points.map((p) => (
              <div
                key={p.title}
                className="border-[0.5px] border-gray-500/80 rounded-2xl p-5 md:p-6 flex flex-col"
              >
                <RiBankFill className="h-8 w-8 text-white mb-4" aria-hidden />
                <h4 className="md:text-xl text-base font-bold mb-3">{p.title}</h4>
                <p className="text-gray-300 text-sm md:text-base leading-7 flex-1">
                  {p.body}
                </p>
                {p.href && (
                  <Link
                    href={p.href}
                    className="mt-4 text-sm font-semibold text-emerald-400 hover:underline"
                  >
                    {p.cta} →
                  </Link>
                )}
              </div>
            ))}
          </div>

          {(registered || licensed) && (
            <div className="mt-8 text-center text-sm text-gray-400 space-y-1">
              {registered && <p>Registered as {registered}</p>}
              {licensed && <p>Licensed by {licensed}</p>}
            </div>
          )}

          <div className="mt-8 flex justify-center">
            <Link
              href={appLinks.android}
              target="_blank"
              className="inline-flex items-center justify-center px-5 py-3 rounded-md text-base font-medium text-white font-satoshibold bg-[#1E7791] hover:bg-[#1A6A82]"
            >
              Download the App
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
