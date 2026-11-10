import { z } from "zod";

// zod's JIT compiler probes `new Function`, which our CSP (no 'unsafe-eval') blocks and logs. Not needed here.
z.config({ jitless: true });

/** Shared by the client form and the route handler: validation runs on both sides (spec 10). */
export const PROJECT_TYPES = ["Residential", "Commercial", "Interior design only", "Other"] as const;

const REQ = { error: "This field is required." };
const clean = (s: string) => s.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();

export const contactSchema = z.object({
  name: z.string(REQ).transform(clean).pipe(z.string().min(2, "Please enter your name.").max(100, "That name is too long.")),
  email: z.string(REQ).transform(clean).pipe(z.email("Please enter a valid email address.").max(200)),
  phone: z
    .string(REQ)
    .transform(clean)
    .pipe(z.string().regex(/^[+()\-\s\d]{7,20}$/, "Please enter a valid phone number (digits, spaces, + and - only).")),
  projectType: z.enum(PROJECT_TYPES, { error: "Please choose a project type." }),
  location: z.string(REQ).transform(clean).pipe(z.string().min(2, "Please tell us where the project is.").max(150)),
  timeline: z.string().transform(clean).pipe(z.string().max(100)).optional().default(""),
  message: z
    .string(REQ)
    .transform((s) => s.replace(/\r\n/g, "\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]+/g, "").trim())
    .pipe(z.string().min(10, "Please tell us a little about the project (at least 10 characters).").max(2000, "Please keep the message under 2000 characters.")),
  /** Honeypot: real people never see or fill this. */
  website: z.string().max(0).optional().default(""),
  turnstileToken: z.string().max(4096).optional().default(""),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactData = z.output<typeof contactSchema>;

/** Field -> first error message, for rendering. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const k = String(issue.path[0] ?? "form");
    if (!out[k]) out[k] = issue.message;
  }
  return out;
}
