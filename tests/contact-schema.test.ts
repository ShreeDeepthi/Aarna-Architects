import { describe, expect, it } from "vitest";
import { contactSchema, fieldErrors } from "@/lib/contact-schema";

const valid = {
  name: "Asha Rao",
  email: "asha@example.com",
  phone: "+91 99499 47181",
  projectType: "Residential",
  location: "Hyderabad",
  message: "We would like to talk about a villa in Kokapet.",
};

describe("contact schema (shared by client and server)", () => {
  it("accepts a valid enquiry and defaults the optional fields", () => {
    const r = contactSchema.safeParse(valid);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.timeline).toBe("");
      expect(r.data.website).toBe("");
    }
  });

  it("rejects each bad field with a readable message", () => {
    const r = contactSchema.safeParse({ ...valid, name: "A", email: "nope", phone: "abc", projectType: "x", location: "", message: "short" });
    expect(r.success).toBe(false);
    if (!r.success) {
      const e = fieldErrors(r.error);
      expect(Object.keys(e).sort()).toEqual(["email", "location", "message", "name", "phone", "projectType"]);
      expect(e.projectType).toBe("Please choose a project type.");
    }
  });

  it("reports missing fields as required, not as a raw zod message", () => {
    const r = contactSchema.safeParse({});
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrors(r.error).name).toBe("This field is required.");
  });

  it("strips control characters (header-injection guard) from single-line fields", () => {
    const r = contactSchema.safeParse({ ...valid, name: "Asha\r\nBcc: evil@example.com" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.name).not.toMatch(/[\r\n]/);
  });

  it("treats a filled honeypot as invalid for the schema (the route answers it silently before this)", () => {
    expect(contactSchema.safeParse({ ...valid, website: "http://spam" }).success).toBe(false);
  });

  it("caps the message length", () => {
    expect(contactSchema.safeParse({ ...valid, message: "x".repeat(2001) }).success).toBe(false);
  });
});
