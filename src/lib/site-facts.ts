// One place for the facts the public site states about PropStake itself:
// company registration, licences, fees and the app links.
//
// RULE: a value stays `null` until it is confirmed in writing. A null value
// renders as "Being confirmed" (or the row is hidden), never as a guess.
// Fill these in, deploy, and every page that uses them updates together.

export type Fact = string | null;

export const company: {
  legalName: Fact;
  registrationNumber: Fact; // e.g. CAC RC number
  registeredAddress: Fact;
  regulator: Fact; // e.g. "Securities and Exchange Commission, Nigeria"
  licence: Fact; // licence / registration number with that regulator
  whatsapp: string;
  whatsappDisplay: string;
} = {
  legalName: null,
  registrationNumber: null,
  registeredAddress: null,
  regulator: null,
  licence: null,
  whatsapp: "2349116762327",
  whatsappDisplay: "+234 911 676 2327",
};

export const appLinks: { android: string; ios: Fact } = {
  android: "https://play.google.com/store/apps/details?id=com.prostake.app",
  // Set to the real App Store URL once the iOS app is live. While null the
  // App Store badge is hidden instead of pointing at apps.apple.com.
  ios: null,
};

export type FeeRow = { label: string; value: Fact; note?: string };

// The fee and terms table on /fees. Order is the order shown.
export const fees: FeeRow[] = [
  {
    label: "Minimum investment",
    value: "₦50,000",
    note: "Per property, for fractional (Invest) listings.",
  },
  { label: "Entry / platform fee", value: null, note: "Charged once, when you buy." },
  { label: "Management fee", value: null, note: "Charged on rental income or holding value." },
  { label: "Exit / resale fee", value: null, note: "Charged when you sell your share." },
  { label: "Rental income paid", value: null, note: "How often income reaches your wallet." },
  { label: "Typical hold period", value: null },
  { label: "How you exit", value: null, note: "Resale to other investors, or sale of the property." },
  { label: "Card / transfer charges", value: null },
];

export const waLink = (text: string) =>
  `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(text)}`;

// Projects shown as "Coming soon". They are NOT investable from the site:
// the card only offers a "notify me" WhatsApp message. Move a project to a
// real `properties` row (status approved) once its numbers are confirmed.
export type ComingSoon = {
  id: string;
  name: string;
  place: string;
  badge: string;
  image: string | null;
  facts: string[];
  source?: { label: string; href: string };
};

export const comingSoon: ComingSoon[] = [
  {
    id: "npj-uyo",
    name: "NPJ Luxury Serviced Apartments",
    place: "3 Ubong Jumbo Ave, Uyo, Akwa Ibom, Nigeria",
    badge: "Our completed project",
    image: null,
    facts: [
      "Serviced apartments and shortlets, operating today",
      "4.9★ guest rating from 120 Google reviews",
      "Kitchenettes, free Wi-Fi, parking and breakfast",
    ],
    source: {
      label: "See it on Google",
      href: "https://www.google.com/maps/search/?api=1&query=NPJ+Luxury+Serviced+Apartments+%26+Shortlets+Uyo",
    },
  },
  {
    id: "queens-residence-batumi",
    name: "Queen's Residence by Tempo",
    place: "53 Adlia Street, Batumi, Georgia",
    badge: "In preparation",
    image: "/coming-soon/queens-residence.jpg",
    facts: [
      "Studios from USD 50,000, fully furnished (32.77 m²)",
      "581 apartments in two 16-floor blocks, 750 m from the sea",
      "Developer: Tempo Holding. Target completion 2027",
    ],
    source: { label: "Developer site", href: "https://tempoholding.ge/" },
  },
];
