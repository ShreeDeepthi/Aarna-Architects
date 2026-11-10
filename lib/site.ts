/** Static site data. Replaced by the Sanity `settings` document once the CMS project exists. */
export const site = {
  name: "Aarna Architects",
  tagline: "Divine through Design",
  // Spec 8.8. The address is flagged "confirm" in docs/CLIENT-TODO.md.
  address: ["#8-2-120/96/bZ, First Floor, Luxor Park,", "Road No. 2, Banjara Hills,", "Hyderabad 500034"],
  addressNeedsConfirm: true,
  phone: "+91 9949471810",
  phoneHref: "tel:+919949471810",
  email: "aarnarchitects002@gmail.com",
  socials: [] as { label: string; href: string }[], // CLIENT: social URLs not yet provided
};

export type NavItem = { label: string; href: string; children?: { label: string; href: string }[] };

export const nav: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "About",
    href: "/about",
    children: [
      { label: "Profile", href: "/about" },
      { label: "Team", href: "/about/team" },
    ],
  },
  {
    label: "Projects",
    href: "/projects",
    children: [
      { label: "Residential", href: "/projects/residential" },
      { label: "Commercial", href: "/projects/commercial" },
      { label: "Ongoing", href: "/projects/ongoing" },
      { label: "Details", href: "/details" },
    ],
  },
  {
    label: "Recognitions",
    href: "/recognitions",
    children: [
      { label: "Awards & Honours", href: "/recognitions/awards" },
      { label: "Media", href: "/recognitions/media" },
    ],
  },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Contact", href: "/contact" },
];
