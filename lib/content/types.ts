/** CMS media field (CLAUDE.md decision 6). Images without a `poster` render as Ken Burns stills. */
export type MediaData = {
  kind: "image" | "video";
  alt: string;
  summary?: string;
  /** Real photograph/poster. Absent until the client supplies imagery. */
  poster?: { src: string; width: number; height: number; blurDataURL?: string };
  muxPlaybackId?: string;
  mp4?: string;
  webm?: string;
  portraitMp4?: string;
  /** Which placeholder study (0-7) to draw while there is no photograph. */
  tone?: number;
};

export type Category = "residential" | "commercial" | "green" | "ongoing";

export type GalleryItem = { media: MediaData; caption?: string; layout: "full" | "pair" | "wide-tall" };

export type Project = {
  slug: string;
  title: string;
  category: Category;
  location: string;
  status?: string;
  year?: string;
  area?: string;
  facts?: { label: string; value: string }[];
  brief?: string;
  designIntent?: string;
  sections?: { heading: string; body: string }[];
  credits?: { role: string; name: string }[];
  hero: MediaData;
  gallery: GalleryItem[];
  /** True while the brief, design intent and imagery have not been supplied by the client. */
  placeholder: boolean;
};

export type Testimonial = {
  id: string;
  order: number;
  project: string;
  projectSlug?: string;
  author: string;
  authorTitle?: string;
  paragraphs: string[];
  signOff?: string;
  hidden: boolean;
  featured?: boolean;
  /** Small round picture beside the quote: the hero photograph of the testimonial's project, when it has a page. */
  thumb?: MediaData;
};

export type Award = {
  year: number;
  person: string;
  body: string;
  detail: string;
  /** Photograph of the award being received, when the client has supplied one. */
  image?: MediaData;
};

export type Publication = {
  /** The article headline (online) or the publication name (print). */
  title: string;
  /** Which Aarna project the feature is about. */
  project?: string;
  outlet: string;
  date: string;
  issue?: string;
  type: "print" | "online";
  url?: string;
  confirm?: string;
};

export type TeamMember = { name: string; role: string; bio?: string; featured?: boolean; photo?: MediaData };

export type Detail = { caption: string; media: MediaData; aspect: "tall" | "square" | "wide" };
