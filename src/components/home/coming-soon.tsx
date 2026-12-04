import Image from "next/image";
import { comingSoon, waLink } from "@/lib/site-facts";

// "Coming soon" projects. Deliberately not linked to any buy/invest flow:
// the only action is a WhatsApp "notify me" message.
export default function ComingSoonProjects() {
  if (comingSoon.length === 0) return null;

  return (
    <section id="coming-soon" className="bg-white py-14 sm:py-20">
      <div className="container mx-auto px-4">
        <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
          Coming soon
        </p>
        <h2 className="font-display mt-1 text-3xl font-semibold text-gray-900 sm:text-4xl">
          Projects we are preparing
        </h2>
        <p className="mt-1 max-w-2xl text-gray-500">
          These are not open for investment yet. We publish the price per share,
          fees and expected income first, then open them. Ask to be told the day
          they open.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          {comingSoon.map((p) => (
            <article
              key={p.id}
              className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200"
            >
              <div className="relative h-52 w-full bg-gradient-to-br from-emerald-900 via-emerald-700 to-teal-500">
                {p.image ? (
                  <Image
                    src={p.image}
                    alt={p.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-end p-5">
                    <span className="font-display text-2xl font-semibold leading-tight text-white/95">
                      {p.name}
                    </span>
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
                  {p.badge}
                </span>
                <span className="absolute right-3 top-3 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-black">
                  Not open yet
                </span>
              </div>
              <div className="p-5">
                <h3 className="font-display text-lg font-semibold text-gray-900">
                  {p.name}
                </h3>
                <p className="text-sm text-gray-500">{p.place}</p>
                <ul className="mt-3 space-y-1.5 text-sm text-gray-700">
                  {p.facts.map((f) => (
                    <li key={f} className="flex gap-2">
                      <span aria-hidden className="text-emerald-600">•</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <a
                    href={waLink(
                      `Hi PropStake, please tell me when ${p.name} opens for investment.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-emerald-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
                  >
                    Notify me on WhatsApp
                  </a>
                  {p.source && (
                    <a
                      href={p.source.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-emerald-700 hover:underline"
                    >
                      {p.source.label} ↗
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
