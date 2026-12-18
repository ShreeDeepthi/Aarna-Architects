import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * Content model, spec section 9. Media field per CLAUDE.md decision 6:
 * { kind: 'video' | 'image', muxPlaybackId?, mp4?, webm?, portraitMp4?, poster, alt, summary }
 * Until real footage exists, `kind: 'image'` renders as a Ken Burns still (spec 6.4).
 */

export const media = defineType({
  name: "media",
  title: "Media (video or image)",
  type: "object",
  fields: [
    defineField({
      name: "kind",
      type: "string",
      options: { list: ["image", "video"], layout: "radio" },
      initialValue: "image",
      validation: (r) => r.required(),
    }),
    defineField({ name: "poster", type: "image", options: { hotspot: true }, validation: (r) => r.required() }),
    defineField({
      name: "alt",
      title: "Alt text",
      type: "string",
      description: "Describes the image or film for screen readers.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "summary",
      title: "Text summary",
      type: "text",
      rows: 2,
      description: "A short text description. Video is never the only way to get the information.",
    }),
    defineField({
      name: "muxPlaybackId",
      type: "string",
      hidden: ({ parent }) => parent?.kind !== "video",
      description: "Mux playback ID for long films (HLS).",
    }),
    defineField({ name: "mp4", type: "url", hidden: ({ parent }) => parent?.kind !== "video" }),
    defineField({ name: "webm", type: "url", hidden: ({ parent }) => parent?.kind !== "video" }),
    defineField({
      name: "portraitMp4",
      title: "Portrait MP4 (phones)",
      type: "url",
      hidden: ({ parent }) => parent?.kind !== "video",
    }),
  ],
});

export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "title" }, validation: (r) => r.required() }),
    defineField({
      name: "category",
      type: "string",
      options: { list: ["residential", "commercial", "green", "ongoing"] },
      validation: (r) => r.required(),
    }),
    defineField({ name: "status", type: "string" }),
    defineField({ name: "location", type: "string" }),
    defineField({ name: "year", type: "string" }),
    defineField({ name: "area", type: "string" }),
    defineField({
      name: "facts",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "fact",
          fields: [defineField({ name: "label", type: "string" }), defineField({ name: "value", type: "string" })],
        }),
      ],
    }),
    defineField({ name: "brief", type: "text" }),
    defineField({ name: "designIntent", type: "text" }),
    defineField({
      name: "sections",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "section",
          fields: [defineField({ name: "heading", type: "string" }), defineField({ name: "body", type: "text" })],
        }),
      ],
    }),
    defineField({ name: "hero", type: "media" }),
    defineField({
      name: "gallery",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "galleryImage",
          fields: [
            defineField({ name: "image", type: "image", options: { hotspot: true } }),
            defineField({ name: "alt", type: "string", validation: (r) => r.required() }),
            defineField({ name: "caption", type: "string" }),
            defineField({
              name: "layout",
              type: "string",
              options: { list: ["full-bleed", "portrait-pair", "wide-and-tall"] },
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "credits",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "credit",
          fields: [defineField({ name: "role", type: "string" }), defineField({ name: "name", type: "string" })],
        }),
      ],
    }),
    defineField({
      name: "seo",
      type: "object",
      fields: [defineField({ name: "title", type: "string" }), defineField({ name: "description", type: "text", rows: 3 })],
    }),
    defineField({ name: "order", type: "number", description: "Used for drag-ordering via the orderable list." }),
  ],
  preview: { select: { title: "title", subtitle: "category", media: "hero.poster" } },
});

export const testimonial = defineType({
  name: "testimonial",
  title: "Testimonial",
  type: "document",
  fields: [
    defineField({ name: "author", type: "string", validation: (r) => r.required() }),
    defineField({ name: "authorTitle", type: "string" }),
    defineField({
      name: "project",
      type: "reference",
      to: [{ type: "project" }],
      description: "Leave empty if there is no matching project page (the testimonial is then shown unlinked).",
    }),
    defineField({ name: "projectLabel", type: "string", description: "Project name as shown, when no reference exists." }),
    defineField({
      name: "quote",
      type: "array",
      of: [defineArrayMember({ type: "text", name: "paragraph" })],
      description: "One entry per paragraph. Verbatim from the client; do not correct typos without approval.",
    }),
    defineField({ name: "signOff", type: "string" }),
    defineField({ name: "order", type: "number" }),
    defineField({ name: "featured", type: "boolean", initialValue: false }),
    defineField({ name: "hidden", type: "boolean", initialValue: false, description: "Hide until the real text arrives." }),
  ],
  preview: { select: { title: "author", subtitle: "projectLabel" } },
});

export const award = defineType({
  name: "award",
  title: "Award",
  type: "document",
  fields: [
    defineField({ name: "year", type: "number", validation: (r) => r.required() }),
    defineField({ name: "body", title: "Awarding body", type: "string" }),
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "category", type: "string" }),
    defineField({ name: "person", type: "string", options: { list: ["Manasa Devabhaktuni", "Aarna Architects"] } }),
    defineField({ name: "image", type: "image" }),
  ],
  preview: { select: { title: "title", subtitle: "year" } },
});

export const publication = defineType({
  name: "publication",
  title: "Publication",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "outlet", type: "string" }),
    defineField({ name: "date", type: "string", description: "As the client wrote it, e.g. 'December 2023'." }),
    defineField({ name: "issue", type: "string", description: "e.g. 'Vol. 11, Issue 112'. Confirm with client." }),
    defineField({ name: "type", type: "string", options: { list: ["print", "online"], layout: "radio" } }),
    defineField({ name: "url", type: "url", validation: (r) => r.uri({ scheme: ["https", "http"] }) }),
  ],
});

export const teamMember = defineType({
  name: "teamMember",
  title: "Team member",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "role", type: "string" }),
    defineField({ name: "bio", type: "text" }),
    defineField({ name: "photo", type: "image", options: { hotspot: true } }),
    defineField({ name: "order", type: "number" }),
  ],
  preview: { select: { title: "name", subtitle: "role", media: "photo" } },
});

export const settings = defineType({
  name: "settings",
  title: "Settings",
  type: "document",
  fields: [
    defineField({ name: "address", type: "text", description: "Flagged 'confirm' until the client approves." }),
    defineField({ name: "phone", type: "string" }),
    defineField({ name: "email", type: "string" }),
    defineField({
      name: "socials",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "social",
          fields: [defineField({ name: "label", type: "string" }), defineField({ name: "url", type: "url" })],
        }),
      ],
    }),
    defineField({
      name: "heroSlides",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "heroSlide",
          fields: [defineField({ name: "media", type: "media" }), defineField({ name: "caption", type: "string" })],
        }),
      ],
    }),
    defineField({
      name: "defaultSeo",
      type: "object",
      fields: [defineField({ name: "title", type: "string" }), defineField({ name: "description", type: "text", rows: 3 })],
    }),
    defineField({
      name: "redirects",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "redirect",
          fields: [defineField({ name: "from", type: "string" }), defineField({ name: "to", type: "string" })],
        }),
      ],
    }),
  ],
});

export const schemaTypes = [media, project, testimonial, award, publication, teamMember, settings];
