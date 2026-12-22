import testimonialData from "@/content/testimonials.json";
import type { Award, Detail, MediaData, Publication, TeamMember, Testimonial } from "./types";
import { newProjectMedia } from "./new-project-media";
import { projects } from "./projects";
import { awardPhotos } from "./award-photos";

/** A real project photograph by its web path (`/projects/<slug>/NN.jpg`), taken from the project photo sets. */
export const photo = (src: string): MediaData => {
  for (const m of Object.values(newProjectMedia)) {
    if (m.hero.poster?.src === src) return m.hero;
    const g = m.gallery.find((x) => x.media.poster?.src === src);
    if (g) return g.media;
  }
  throw new Error(`No project photograph at ${src}`);
};
const heroOf = (slug: string): MediaData | undefined => newProjectMedia[slug]?.hero;

// ---- Testimonials: verbatim from content/testimonials.json ----
// Which testimonials have a project page. Elegance has none in the project lists.
const slugFor: Record<string, string | undefined> = {
  kurage: "kurage",
  elemmentz: "elemmentz",
  aikyam: "aikyam",
  "the-peak": "apartment-at-the-peak",
  "tile-box": "tile-box",
  cosmos: "apartment-at-madhapur",
  tirumala: "guest-house-at-tirumala",
  vihanga: "apartment-at-my-home-vihanga",
  tellapur: "villa-at-tellapur",
};

export const testimonials: Testimonial[] = (testimonialData.testimonials as Array<Record<string, unknown>>)
  .map((t) => ({
    id: t.id as string,
    order: t.order as number,
    project: t.project as string,
    projectSlug: slugFor[t.id as string],
    thumb: slugFor[t.id as string] ? heroOf(slugFor[t.id as string]!) : undefined,
    author: t.author as string,
    authorTitle: t.authorTitle as string | undefined,
    paragraphs: t.paragraphs as string[],
    signOff: t.signOff as string | undefined,
    hidden: Boolean(t.hidden),
  }))
  .sort((a, b) => a.order - b.order);

/** Visible testimonials; the featured one is client-chosen, defaulting to the first by order. */
export const visibleTestimonials = () => {
  const list = testimonials.filter((t) => !t.hidden);
  return list.map((t, i) => ({ ...t, featured: i === 0 }));
};

// ---- Awards & honours (old site; the full list comes with the content spec) ----
export const awards: Award[] = [
  {
    year: 2022,
    person: "Manasa Devabhaktuni",
    body: "Begin up research intelligence private Limited presents: Architecture & Interior Design Excellence Awards 2022 Global Edition",
    detail: "40 under 40 best and trendsetter Architect and Designer India.",
    image: awardPhotos["excellence-2022"],
  },
  {
    year: 2022,
    person: "Manasa Devabhaktuni",
    body: "ELDROK: India Architecture Awards 2022",
    detail: "Best in class office turn key interiors.",
    image: awardPhotos["eldrok-2022"],
  },
  {
    year: 2022,
    person: "Manasa Devabhaktuni",
    body: "THE NEPTUNE GLITZ: Design honour 2022 for creative exellence",
    detail: "Finalist Entry in Interiors Retail Category.",
  },
  {
    year: 2022,
    person: "Aarna Architects",
    body: "Begin up research intelligence private Limited presents: Architecture & Interior Design Excellence Awards 2022 Global Edition",
    detail: "Most futuristic and innovative Architecture and Interior firm in Telangana.",
  },
  {
    year: 2022,
    person: "Manasa Devabhaktuni",
    body: "Global Young Leaders Conference",
    detail: "Represented India. Travelled to the US with a small team and attended sessions at the UN headquarters, the International Monetary Fund and a few other global institutions.",
  },
  {
    year: 2022,
    person: "Manasa Devabhaktuni",
    body: "Interact Club, District 3150 (Rotary Club)",
    detail: "President.",
  },
  {
    year: 2022,
    person: "Manasa Devabhaktuni",
    body: "Interact Club, District 3150 (Rotary Club)",
    detail: "District Interact Club representative.",
  },
  {
    year: 2023,
    person: "Manasa Devabhaktuni",
    body: "IGEN",
    detail: "Top 50 Under 40 Architects and Interiors, India.",
    image: awardPhotos["igen-2023"],
  },
  {
    year: 2023,
    person: "Manasa Devabhaktuni",
    body: "FOAID geevees 2023",
    detail: "Finalist, Small work spaces: “Atelier”.",
    image: awardPhotos["foaid-2023"],
  },
  {
    year: 2023,
    person: "Manasa Devabhaktuni",
    body: "CREDAI – MCHI SPACIUX Design Awards 2023",
    detail: "Gold Award, Shopping Spaces.",
    image: awardPhotos["spaciux-2023"],
  },
  {
    year: 2023,
    person: "Manasa Devabhaktuni",
    body: "THE NEPTUNE GLITZ: Design honour 2023",
    detail: "Finalist.",
  },
  // 2024 and 2025: from the client's recognitions list (Dec 2026). CLIENT TO CONFIRM who each award is credited to.
  {
    year: 2024,
    person: "Manasa Devabhaktuni",
    body: "IIID-HRC Design Awards 2024",
    detail: "Commercial Spaces.",
  },
  {
    year: 2024,
    person: "Manasa Devabhaktuni",
    body: "IIID-HRC Design Awards 2024",
    detail: "Residential Bungalow / Villa.",
  },
  {
    year: 2024,
    person: "Manasa Devabhaktuni",
    body: "IIID-HRC Design Awards 2024",
    detail: "Public Spaces.",
  },
  {
    year: 2024,
    person: "Manasa Devabhaktuni",
    body: "Commercial Design Awards 2024",
    detail: "Best Sustainable Work Place Design.",
    image: awardPhotos["commercial-design-2024"],
  },
  {
    year: 2024,
    person: "Manasa Devabhaktuni",
    body: "IDAC Infinity Awards 2024",
    detail: "Finalist, Commercial Interiors.",
  },
  {
    year: 2024,
    person: "Manasa Devabhaktuni",
    body: "SPACIUX Silver Awards 2024",
    detail: "Large Work Spaces.",
  },
  {
    year: 2025,
    person: "Manasa Devabhaktuni",
    body: "Good Homes: TIMES DESIGN IKONS 2025",
    detail: "Innovation in Use of Materials.",
  },
  {
    year: 2025,
    person: "Manasa Devabhaktuni",
    body: "The Architectural Digest (AD)",
    detail: "AD List / AD Pro Recognized Architect, 2025.",
  },
  // 2026: only the award name and year are known (from the photograph's file name). CLIENT TO CONFIRM the category.
  {
    year: 2026,
    person: "Manasa Devabhaktuni",
    body: "IIID Design Excellence Awards 2026",
    detail: "",
    image: awardPhotos["iiid-2026"],
  },
];

/** Names for the home-page marquee (spec 8.1.6). */
export const awardNames = [
  "40 Under 40",
  "Top 50 Under 40",
  "India Architecture Awards",
  "Excellence Awards 2022 Global Edition",
  "FOAID Finalist",
  "CREDAI-MCHI SPACIUX",
  "IIID-HRC Design Awards",
  "Times Design Ikons",
  "AD Pro Recognized Architect",
];

// ---- Publications ----
export const publications: Publication[] = [
  { title: "ELEMMENTZ", outlet: "Arch-Int Publications Pvt. Ltd", date: "October 2022", type: "print" },
  { title: "WOW! HYDERABAD", outlet: "WOW! Hyderabad", date: "January 2016", type: "print" },
  { title: "YOU AND I Magazine", outlet: "You and I", date: "August 2021", type: "print" },
  { title: "The Neptune Glitz", outlet: "The Neptune Glitz", date: "November 2022", issue: "Volume 10, Issue 109", type: "print" },
  {
    title: "The Neptune Glitz",
    outlet: "The Neptune Glitz",
    date: "December 2023",
    issue: "Volume 11, Issue 112",
    type: "print",
  },
  // Online features. Links supplied by the client. Headlines for The Architects Diary were read from the articles;
  // the two Architect and Interiors India headlines are taken from their link addresses (that site blocks automated reads).
  {
    title: "The Simplicity of this Modern Workspace Magnifies Strength and Creativity",
    project: "The Atelier",
    outlet: "The Architects Diary",
    date: "",
    type: "online",
    url: "https://thearchitectsdiary.com/the-simplicity-of-this-modern-workspace-magnifies-strength-and-creativity-aarna-architects/",
  },
  {
    title: "Touch the Epitome of Minimalism at this Hyderabad Office",
    project: "The Atelier",
    outlet: "Architect and Interiors India",
    date: "",
    type: "online",
    url: "https://www.architectandinteriorsindia.com/uncategorized/touch-the-epitome-of-minimalism-at-this-hyderabad-office",
  },
  {
    title: "Immersive Experience Center with Dynamic Design Language and Evolving Aesthetics",
    project: "Elemmentz",
    outlet: "The Architects Diary",
    date: "",
    type: "online",
    url: "https://thearchitectsdiary.com/immersive-experience-center-with-dynamic-design-language-and-evolving-aesthetics-aarna-architects/",
  },
  {
    // CLIENT TO CONFIRM: assumed to be Aikyam (a home; the old site listed Aikyam with no outlet).
    title: "Waltz to the Graceful Tune of this Hyderabad Haven",
    project: "Aikyam",
    outlet: "Architect and Interiors India",
    date: "",
    type: "online",
    url: "https://www.architectandinteriorsindia.com/projects/waltz-to-the-graceful-tune-of-this-hyderabad-haven",
  },
];

// ---- Team (bios verbatim from the old site) ----
/** Portraits supplied by the client, cropped to 4:5: [width, height, blur preview]. */
const portraits: Record<string, [number, number, string]> = {
  manasa: [590, 738, "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAAKAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD5Z8K6pFH4ji0JoxLrep6haNYXDg4jtlFx9pBkzlclY8AA7sDkYoqpp8MafHTw6VjVSHgAIA4/dH/E0VUqkoPTqdlOlGpH3umn6n//2Q=="],
  ravi: [438, 547, "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAAKAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDG8LfAXxgfiv4R0yc65Be6Tt1RLG5PlW0FuxPltIwXAZ9kgK8HoDg0V96T8ahdOOH8nG4dcCSXH8z+dFclakqcrXudTjGPwqx//9k="],
  achyuth: [170, 213, "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAAKAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwCO2+HmveD4fC8Hiy91q38XyiO4ksvMD2P2YbhKLgplTISyAfMCrbcZyclfTPjSV5fhlriu7Ov2GNsMcjO6Hn60UAf/2Q=="],
  disha: [173, 216, "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAAKAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwCb4+eEPFOheIdI8URabcWWh6/O9zPf2dypuVH2NJRBLEFBQOElO4MWIUgkcCivQfDLG/8Ah7phuSbgp46to1835tqidECjPbaSuPQkdKKAP//Z"],
  priyan: [168, 210, "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAAKAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDD8f8AiLQdD/aD1TxQ/iWS5tIJF/4mEbtNbxKwCG2BTICjnJxjPXnmivI/iHK66UwDsA99cxMAfvIHYBT7Y4xRVulGVrijqf/Z"],
  sabarinathan: [176, 220, "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAAKAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD2L4k/sf6XovhVvGs7zasJIrWS806EzNKIiUBnU+YN8ilixACkqMA8EEr6kuby4i1X4dQpPIkMwnMkauQr4t2IyO+D60UAf//Z"],
  kodandaram: [159, 199, "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAAKAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDkfFvx08XXPxUsPAOm6Tptlppu4kRDaCW6u3dwBM0pyRkN8oXaAOD3orjfimi2/wAe7m4iURTrYQyLKgwwYAYYHrkYHPtRSKsf/9k="],
  ramesh: [157, 196, "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAAKAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDzrwr488Qt8VtX0XxD4hv7nS7U7hp80ubW3jKBoWRAvy8Ovz55yc9eCvoKXT7VP2nWultoVupNPnhecRgO0YKgIW6lcdulFUok8x//2Q=="],
  pramod: [165, 206, "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAAKAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6e/au0+7vPiR8NRBcapBZpdMk9/DMzxQsMOA6qw+8EYH/AGd1FdJ4iJnvdV8w+ZlnJ3c5Owc0UAf/2Q=="],
  anuradha: [171, 214, "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAAKAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDC8OftA6zF8cNe8P6R4Z8N3niO3uJ9Lmj1eeWC3lSK4KxfZxE+TIASW3ZyBweaK8k8GwRr+1yrCNQx8Qy5YKMn96aKAP/Z"],
};
const portrait = (id: string, name: string): MediaData => {
  const [width, height, blurDataURL] = portraits[id]!;
  return { kind: "image", alt: `${name}, portrait`, poster: { src: `/team/${id}.jpg`, width, height, blurDataURL } };
};
export const team: TeamMember[] = [
  {
    name: "Ar. Manasa Devabhaktuni",
    photo: portrait("manasa", "Ar. Manasa Devabhaktuni"),
    role: "Principal Architect",
    featured: true,
    bio: "Headed by founder and principal Architect Manasa Devabhaktuni with over a decade of experience in Architecture and Interior design. The studio is steadily but surely moving in the right direction. Paying and ensuring stringent attention to details has conferred upon us multiple national recognitions for our works from reputed design houses from across India. Her unique ability to visualize any space both during the day and under artificial illumination at the initial commencement of the project unto the last detail is something the rest of the team looks up to with high regard. Her passion for design and the final outcome is intense and out of the box allowing us to have unique output every time. To summarize, her works are a combination of simplicity, conceptual elegance, functionality, and beauty.",
  },
  {
    name: "Ar. Ravi S.K",
    photo: portrait("ravi", "Ar. Ravi S.K"),
    role: "Senior Architect",
    featured: true,
    bio: "With over a decade of experience in spatial planning and handling a wide variety of projects. Holds master’s in planning from SPA Mysore, and multiple other qualifications from reputed universities of India. Served the Govt. of Karnataka and was a public servant appointed as Assistant director-town planning, in one of India’s largest corporations.\nHe is the in-house purchase manager cum contractor handling all the projects we take up on a turnkey basis. He brings to the table, the hand sketches, the multi-disciplinary approach, sustainability, and balances the benefits and necessities of modern living with the intrinsic values of our heritage.",
  },
  { name: "Achyuth", role: "Senior Designer", photo: portrait("achyuth", "Achyuth") },
  { name: "Disha", role: "Junior Architect", photo: portrait("disha", "Disha") },
  { name: "Priyan Raj", role: "Junior Architect", photo: portrait("priyan", "Priyan Raj") },
  { name: "Sabarinathan Velu", role: "Junior Architect", photo: portrait("sabarinathan", "Sabarinathan Velu") },
  { name: "Anuradha", role: "Junior Architect", photo: portrait("anuradha", "Anuradha") },
  { name: "Kodandaram", role: "Site Coordinator", photo: portrait("kodandaram", "Kodandaram") },
  { name: "Ramesh", role: "Site Coordinator", photo: portrait("ramesh", "Ramesh") },
  { name: "Pramod", role: "Site Engineer", photo: portrait("pramod", "Pramod") },
];

// ---- Details gallery: placeholder subjects from spec 1 and 6.3 (no project attribution yet) ----
const d = (caption: string, aspect: Detail["aspect"], src: string): Detail => ({ caption, aspect, media: photo(src) });
export const details: Detail[] = [
  d("Mandala partition", "square", "/projects/atri-consultancy/09.jpg"),
  d("Rattan drawer front", "tall", "/projects/atri-consultancy/15.jpg"),
  d("Botanical wallpaper", "tall", "/projects/guest-house-at-tirumala/05.jpg"),
  d("Terracotta brick wall", "wide", "/projects/atri-consultancy/12.jpg"),
  d("Teak slat screen", "square", "/projects/aikyam/04.jpg"),
  d("E=MC² shelf", "tall", "/projects/dream-ville/04.jpg"),
  d("Stepped window bench", "wide", "/projects/atri-consultancy/06.jpg"),
  d("Courtyard shadow pattern", "square", "/projects/atri-consultancy/02.jpg"),
  d("Cane and rattan", "tall", "/projects/apartment-at-my-home-vihanga/01.jpg"),
  // Added 2026-12-19 (D-099). Captions drafted from the pictures: CLIENT TO APPROVE.
  d("Carved teak door and kolam wall", "tall", "/projects/sthree-shakthi-hastakala/07.jpg"),
  d("Carved bracket and timber pillar", "tall", "/projects/sthree-shakthi-hastakala/08.jpg"),
  d("Green stone wall and cane lamp", "tall", "/projects/sai-green-mobility-office/08.jpg"),
  d("Kolam panels and turned-wood lamps", "tall", "/projects/home-in-a-mango-orchard/12.jpg"),
  d("Painted plates in afternoon light", "tall", "/projects/home-in-a-mango-orchard/18.jpg"),
  d("Turned-wood desk legs", "tall", "/projects/home-in-a-mango-orchard/03.jpg"),
];

export const heroSlides: { caption: string; media: MediaData }[] = [
  // CLIENT TO APPROVE: proposed captions (spec 8.1), drawn from Aarna's own ethos.
  { caption: "Divine through Design.", media: heroOf("home-in-a-mango-orchard")! },
  {
    caption: "Good design gives divinity to space and dignity to those who live in it.",
    media: heroOf("villa-residence-at-oorjita-istana")!,
  },
  { caption: "Usefulness. Beauty. Delight.", media: heroOf("aikyam")! },
  { caption: "We design the spaces that choose us.", media: heroOf("atri-consultancy")! }, // slide 04: Atri lounge picture (client choice, 2026-12-20); was Tile Box
  { caption: "Rooted in craft, open to the street.", media: photo("/projects/sthree-shakthi-hastakala/06.jpg") }, // CLIENT TO APPROVE: caption proposed for the storefront picture; slide 05: Sthree Shakthi Hastakala storefront (client choice, 2026-12-22); was Sai Green Mobility corridor
];

export const projectCount = projects.length;
