import { draftedBriefs } from "./drafted-briefs";
import { newProjectMedia } from "./new-project-media";
import { oldProjectContent } from "./old-projects";
import type { Category, GalleryItem, MediaData, Project } from "./types";

/**
 * Project list from the old site (docs/old-site-copy.md). Titles keep the client's wording; only the
 * small-word capitalisation ("At" -> "at") is normalised. Briefs, years, areas and imagery are not
 * available yet: they come from docs/content-spec.* (see docs/CLIENT-TODO.md), so those projects are
 * `placeholder: true`. Woxsen facts and credits are from spec 8.4.
 */

const still = (alt: string, tone: number): MediaData => ({ kind: "image", alt, tone });

const gallery = (title: string, tone: number): GalleryItem[] => [
  { media: still(`${title}: wide view (placeholder)`, tone), layout: "full" },
  { media: still(`${title}: detail (placeholder)`, tone + 1), layout: "pair" },
  { media: still(`${title}: detail (placeholder)`, tone + 2), layout: "pair" },
  { media: still(`${title}: wide view (placeholder)`, tone + 3), layout: "wide-tall" },
  { media: still(`${title}: tall view (placeholder)`, tone + 4), layout: "wide-tall" },
];

const p = (
  slug: string,
  title: string,
  category: Category,
  location: string,
  tone: number,
  extra: Partial<Project> = {},
): Project => ({
  slug,
  title,
  category,
  location,
  status: category === "ongoing" ? "Ongoing" : undefined,
  hero: still(`${title}, ${location}`, tone),
  gallery: gallery(title, tone),
  placeholder: !oldProjectContent[slug]?.brief && !newProjectMedia[slug],
  ...oldProjectContent[slug],
  ...newProjectMedia[slug],
  // CLIENT TO APPROVE: a drafted description, only where the client has written none.
  ...(!oldProjectContent[slug]?.brief && draftedBriefs[slug] ? { brief: draftedBriefs[slug] } : {}),
  ...extra,
});

const baseProjects: Project[] = [
  // Residential
  p("aikyam", "AIKYAM", "residential", "My Home Ankura, Hyderabad", 0),
  p("villa-at-myspace-courtyard", "Villa at Myspace Courtyard", "residential", "Hyderabad", 1),
  p("apartment-at-the-peak", "Apartment at The Peak", "residential", "Hyderabad", 2),
  p("apartment-at-my-home-vihanga", "Apartment at My Home Vihanga", "residential", "Hyderabad", 3),
  p("apartment-at-madhapur", "Apartment at Madhapur", "residential", "Hyderabad", 5),
  p("villa-at-sainikpuri", "Villa at Sainikpuri", "residential", "Secunderabad", 6),
  p("villa-at-jubilee-hills", "Villa at Jubilee Hills", "residential", "Hyderabad", 7),
  p("dream-ville", "Dream Ville", "residential", "Apartment at Hyderabad", 2),
  // Found on the old site (Internet Archive) but not in the client's project list. CLIENT TO CONFIRM.
  p("jenugudu", "Jenugudu: Independent Multi-user Residence", "green", "Mysore", 3),
  p("kushi", "Kushi: Independent Single Family Residence", "green", "Bangalore", 4),
  // New projects supplied 2026-11-15 (photos from the client's Drive folders). Category, year, area and status are not
  // known yet: CLIENT TO CONFIRM. The descriptions are drafted ONLY from what the photographs show: CLIENT TO APPROVE.
  p("home-in-a-mango-orchard", "Home in a Mango Orchard", "residential", "Shankarpalli, Hyderabad", 5, {
    placeholder: false,
    brief:
      "A home set among mango trees. A roof planted with creepers, a perforated block screen and a courtyard with a pool and lawn tie the house to its garden, while timber-framed windows with louvred shutters frame views of the orchard from inside.\n\nThe house is low and spread out, so that rooms open to the veranda and the garden at ground level. Brick, tile, stone and timber are left to show their own texture, and the planted roof softens the building into its setting, giving shade over the walkways around the pool.",
    designIntent:
      "Inside, pale walls, warm timber and woven cane keep the rooms calm and bright. Hand-painted art, brass figures, carved timber furniture and a hanging swing add character, bathrooms pair dark and patterned stone with plants, and a small tiled-roof cabin in the garden echoes the house.",
  }),
  // Photos supplied 2026-11-30 for projects not in the old list. Category and location are assumed: CLIENT TO CONFIRM.
  p("apartment-at-cosmos-hitech-city", "Apartment at Cosmos, Hitech City", "residential", "Hyderabad", 6),
  p("farmhouse-at-gopanpalli", "Farmhouse at Gopanpalli", "residential", "Hyderabad", 7),
  p("apartment-at-powai", "Apartment at Powai", "residential", "Mumbai", 0),
  p("villa-at-tellapur", "Villa at Tellapur", "residential", "Hyderabad", 1),
  // Commercial
  p("kurage", "Kurage: Advertising and Media House", "commercial", "Bengaluru", 3),
  p("the-atelier", "THE ATELIER: Architecture Design Studio", "commercial", "Hyderabad", 4),
  p("elemmentz", "ELEMMENTZ", "commercial", "Hyderabad", 5),
  p("tile-box", "TILE BOX", "commercial", "Hyderabad", 6),
  // Title taken from the old site's page address only; category (institution) is a guess. CLIENT TO CONFIRM.
  p("rose-school", "Rose School: Rotary Own School Education Program", "green", "Hyderabad", 0),
  p("sthree-shakthi-hastakala", "Sthree Shakthi Hastakala", "commercial", "Hyderabad", 6, {
    placeholder: false,
    brief:
      "A handicraft and textile space (Hastakala) in Hyderabad, designed around carved teak columns, old timber doors and a timber-clad ceiling. Red display shelves and counters with white kolam-style inlay patterns hold pots, bags and sarees against white walls, and a clay-tiled front opens onto a courtyard floor painted with kolam designs.\n\nInside, products are given room to be seen. Pots are arranged on stepped red shelves, textiles hang and fold across counters, and the carved timber pieces frame openings from one area to the next. The painted floor of the courtyard and the tiled front carry the same crafted character outdoors.",
  }),
  p("sai-green-mobility-office", "Office of Sai Green Mobility", "commercial", "Hyderabad", 7, {
    placeholder: false,
    brief:
      "An office in Hyderabad where timber, cane and planting soften a working interior. A sunlit lounge with tall windows, grey sofas and cane-backed chairs opens off corridors lined with a green mosaic wall; the cabins and the meeting room use warm timber and a row of V-shaped pendant lamps, while planted light-courts, painted folk-art plates and a small pooja niche with brass idols bring the garden and the home inside.\n\nThe planning moves between open and enclosed spaces. Glass and timber let light travel from the cabins to the corridors, planting appears at the turns, and the lounge offers a relaxed place to wait or meet away from the desks.",
  }),
  // Ongoing (the old site's "Upcoming")
  p("guest-house-at-tirumala", "VIP Guest House: Sri Gayatri Nilayam", "residential", "Tirumala", 0, { status: "Completed" }),
  p("villa-14-north-star-allura", "Villa 14 at North Star Allura", "ongoing", "Kokapet, Hyderabad", 2),
  p("villa-29-north-star-allura", "Villa 29 at North Star Allura", "ongoing", "Kokapet, Hyderabad", 3),
  p("atri-consultancy", "Atri Consultancy: Corporate Office", "commercial", "Hyderabad", 4, { status: "Completed" }),
  p("dsr-the-first", "DSR: The First", "residential", "Hyderabad", 5, { status: "Completed" }),
  p("villa-residence-at-oorjita-istana", "Villa Residence at Oorjita Istana", "residential", "Hyderabad", 6, { status: "Completed" }),
  // CLIENT TO CONFIRM: the old site spells it "Jabel Ali". Spelling kept until approved.
  p("villa-at-jabel-ali", "Villa at Jabel Ali", "residential", "Dubai", 7, { status: "Completed" }),
  p("e-thames-business-school", "E-THAMES Business School", "ongoing", "Hyderabad", 0),
  p("woxsen-curated-dining", "Woxsen Fine Dining & Curated Dining Experience", "ongoing", "Hyderabad", 1, {
    // Facts and credits: build spec 8.4. Implementation/Woxsen sections arrive with the content spec.
    facts: [
      { label: "Plot", value: "40,000 sft" },
      { label: "Built-up", value: "15,000 sft" },
      { label: "Green", value: "12,000 sft" },
      { label: "Expansion", value: "13,000 sft" },
      { label: "Duration", value: "6 months" },
    ],
    credits: [
      { role: "Principal Architect", name: "Manasa Dev" },
      { role: "Design credits", name: "Achyuth" },
      { role: "Project manager", name: "Shankar" },
      { role: "Quantity surveyors", name: "Siva Prakash and Manidhar" },
    ],
  }),
  p("hillridge-springs-apartment", "Apartment at Hillridge Springs", "residential", "Hyderabad", 2, { status: "Completed" }),  // Supplied 2026-12-18. No photographs or descriptions yet (placeholders): CLIENT TO SEND.
  p("apartment-at-sunshine-developers", "Apartment at Sunshine Developers", "ongoing", "Financial District, Nanakramguda, Hyderabad", 1, {
    facts: [
      { label: "Use", value: "Residential" },
      { label: "Status", value: "Ongoing" },
    ],
  }),
  p("elemmentz-showroom", "Elemmentz Showroom", "ongoing", "Road No. 36, Jubilee Hills, Hyderabad", 2, {
    facts: [
      { label: "Use", value: "Commercial" },
      { label: "Status", value: "Ongoing" },
    ],
  }),
  p("villa-34-indu-fortune-fields-orchids", "Villa 34 at Indu Fortune Fields Orchids Villas", "ongoing", "Kukatpally, Hyderabad", 3, {
    facts: [
      { label: "Use", value: "Residential" },
      { label: "Status", value: "Ongoing" },
    ],
  }),
  p("apartment-at-aditya-hill-top", "Apartment at Aditya Hill Top", "ongoing", "Senore Colony, Shaikpet, Hyderabad", 4, {
    facts: [
      { label: "Use", value: "Residential" },
      { label: "Status", value: "Ongoing" },
    ],
  }),
  p("myscape-mea", "Myscape MEA", "ongoing", "Financial District, Nanakramguda, Hyderabad", 5, {
    facts: [
      { label: "Use", value: "Residential" },
      { label: "Status", value: "Ongoing" },
    ],
  }),
  p("courtyard-farmhouse-at-chevalla", "Courtyard Farmhouse at Chevalla", "ongoing", "Chevalla, Telangana", 6, {
    facts: [
      { label: "Use", value: "Residential" },
      { label: "Status", value: "Ongoing" },
    ],
  }),
  p("apartment-at-bollineni-bion", "Apartment at Bollineni Bion", "residential", "Kondapur, Hyderabad", 7, { status: "Completed", year: "2026" }),
  p("orum-salon", "Orum Salon", "commercial", "Kokapet, Hyderabad", 0),
  // Added 2026-12-19 from the client's year-of-completion list. No photographs yet: CLIENT TO SUPPLY pictures (or renders
  // until the photoshoot). Location of JVN Residence and D1202 not given.
  p("tavasya-office", "Tavasya Office", "commercial", "Bhubaneswar", 1),
  p("jvn-residence", "JVN Residence", "residential", "", 2),
  p("d1202-aparna-one", "D1202: Aparna One", "ongoing", "", 3, {
    facts: [
      { label: "Use", value: "Residential" },
      { label: "Status", value: "Ongoing" },
    ],
  }),
];

/**
 * Year of completion (client list, 2026-12-19). 2027 = still under way: shown in the Ongoing tab, with no photographs
 * until the shoot. Projects not in the list have no year and sit last. Villa 14 / Villa 29 / Woxsen were "ongoing" on
 * the old site, but the client now gives completion years, so they are completed. CLIENT TO CONFIRM D1202's year (none given; placed in 2027).
 */
const yearInfo: Record<string, { year: string; category?: Category; status?: string }> = {
  "aikyam": { year: "2024" },
  "apartment-at-cosmos-hitech-city": { year: "2021" },
  "hillridge-springs-apartment": { year: "2024" },
  "apartment-at-madhapur": { year: "2022" },
  "apartment-at-my-home-vihanga": { year: "2021" },
  "apartment-at-powai": { year: "2024" },
  "apartment-at-the-peak": { year: "2020" },
  "atri-consultancy": { year: "2024" },
  "dream-ville": { year: "2023" },
  "dsr-the-first": { year: "2023" },
  "elemmentz": { year: "2022" },
  "farmhouse-at-gopanpalli": { year: "2011" },
  "home-in-a-mango-orchard": { year: "2026" },
  "kurage": { year: "2020" },
  "sai-green-mobility-office": { year: "2025" },
  "sthree-shakthi-hastakala": { year: "2025" },
  "the-atelier": { year: "2022" },
  "tile-box": { year: "2023" },
  "villa-14-north-star-allura": { year: "2023", category: "residential", status: "Completed" },
  "villa-29-north-star-allura": { year: "2023", category: "residential", status: "Completed" },
  "villa-at-jabel-ali": { year: "2024" },
  "villa-at-jubilee-hills": { year: "2018" },
  "villa-at-myspace-courtyard": { year: "2021" },
  "villa-at-sainikpuri": { year: "2017" },
  "villa-at-tellapur": { year: "2014" },
  "villa-residence-at-oorjita-istana": { year: "2024" },
  "woxsen-curated-dining": { year: "2024", category: "commercial", status: "Completed" },
  "tavasya-office": { year: "2025", status: "Completed" },
  "guest-house-at-tirumala": { year: "2025" },
  "jvn-residence": { year: "2024", status: "Completed" },
  "courtyard-farmhouse-at-chevalla": { year: "2027" },
  "myscape-mea": { year: "2027" },
  "apartment-at-aditya-hill-top": { year: "2027" },
  "d1202-aparna-one": { year: "2027" },
  "orum-salon": { year: "2027", category: "ongoing", status: "Ongoing" },
  "apartment-at-sunshine-developers": { year: "2027" },
  "elemmentz-showroom": { year: "2027" },
  "villa-34-indu-fortune-fields-orchids": { year: "2027" },
  "e-thames-business-school": { year: "2022", category: "commercial", status: "Completed" },
};

export const projects: Project[] = baseProjects.map((x) => {
  const y = yearInfo[x.slug];
  return y ? { ...x, year: y.year, ...(y.category ? { category: y.category } : {}), ...(y.status ? { status: y.status } : {}) } : x;
});

export const projectBySlug = (slug: string) => projects.find((x) => x.slug === slug);

/** The six "Selected works" on Home. CLIENT TO APPROVE the selection. */
export const selectedSlugs = [
  "aikyam",
  "atri-consultancy",
  "dream-ville",
  "woxsen-curated-dining",
  "tile-box",
  "the-atelier",
];

export const categoryMeta: Record<Category, { title: string; quote?: string; quoteBy?: string; intro: string[] }> = {
  // Category intros: the client's text with typos corrected and the French fragment left out.
  // CLIENT TO APPROVE.
  residential: {
    title: "Residential",
    quote: "We should attempt to bring nature, residences and human beings together in a higher unity.",
    quoteBy: "Ludwig Mies van der Rohe",
    intro: [
      "We can all agree, broadly, that all spaces inhabited by us can be classified as workspaces or leisure spaces. Post-Covid, we have observed that this line of differentiation has become thinner, and most residences now need to be dynamic enough to cater to leisure, work and the health-care aspect.",
      "At Aarna, designing a home is about bringing the dreams of our patrons to tangible reality: customised, equitable and unique, with holistic spatial and sensorial experiences for all users. To summarise, we believe that designing residences is about creating experiential spaces which have conceptual elegance and are sustainable, exclusive and functionally aesthetic.",
    ],
  },
  commercial: {
    title: "Commercial",
    quote:
      "Understanding and differentiating between the ends and the means to the ends, while ensuring space optimisation, economic viability and a sale-oriented focus in design intervention, defines our design approach.",
    intro: [
      "As the name suggests, a commercial space is one that works and lasts only when it is most productive and efficient.",
      "At Aarna, our design interventions for commercial and retail spaces focus on the products and services, ensuring an immersive, educative, interactive, sensorial and holistic experience of what our patron is promoting. Our objective is that the customer's curiosity stays on the product or service while experiencing the ambience, while our patron or their staff make the sale. Adequate care is taken to ensure that the spaces breed positivity, maintaining and enhancing the energy and comfort of the team. Optimal spatial planning, efficient lighting design and an ambient indoor micro-climate, coupled with functionally aesthetic spaces, sum up our definition of a productive and appealing commercial project.",
    ],
  },
  // No intro yet: the client has not supplied one for Green. CLIENT TO SUPPLY.
  green: {
    title: "Green",
    intro: [],
  },
  ongoing: {
    title: "Ongoing",
    quote: "The dream is seen first and later translated into reality.",
    intro: [],
  },
};

export const categoryLabel = (c: Category) => categoryMeta[c].title;

/**
 * Display order chosen by the client (2026-12-19) for the All, Residential and Commercial tabs, as project slugs.
 * Projects not named here follow the listed ones. CLIENT TO CONFIRM whether unlisted projects should be hidden.
 */
export const displayOrder: { all: string[]; residential: string[]; commercial: string[] } = {
  all: [
    "home-in-a-mango-orchard",
    "aikyam",
    "villa-residence-at-oorjita-istana",
    "atri-consultancy",
    "sthree-shakthi-hastakala",
    "apartment-at-powai",
    "sai-green-mobility-office",
    "elemmentz",
    "tile-box",
    "the-atelier",
    "dream-ville",
    "villa-29-north-star-allura",
    "villa-14-north-star-allura",
    "apartment-at-cosmos-hitech-city",
    "villa-at-myspace-courtyard",
    "apartment-at-my-home-vihanga",
    "villa-at-jubilee-hills",
    "villa-at-sainikpuri",
    "villa-at-tellapur",
    "apartment-at-the-peak",
    "farmhouse-at-gopanpalli",
    "kurage",
    "tavasya-office",
  ],
  residential: [
    "home-in-a-mango-orchard",
    "aikyam",
    "villa-residence-at-oorjita-istana",
    "apartment-at-powai",
    "villa-29-north-star-allura",
    "dream-ville",
    "villa-14-north-star-allura",
    "apartment-at-cosmos-hitech-city",
    "villa-at-myspace-courtyard",
    "apartment-at-my-home-vihanga",
    "villa-at-jubilee-hills",
    "villa-at-sainikpuri",
    "villa-at-tellapur",
    "apartment-at-the-peak",
    "farmhouse-at-gopanpalli",
  ],
  commercial: [
    "sthree-shakthi-hastakala",
    "atri-consultancy",
    "sai-green-mobility-office",
    "elemmentz",
    "tile-box",
    "the-atelier",
    "kurage",
    "tavasya-office",
  ],
};
