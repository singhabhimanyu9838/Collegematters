import { describe, expect, it } from "vitest";

import {
  applicationsToCsv,
  buildWhatsAppLink,
  defaultWhatsAppMessage,
  filterApplications,
  guestApplicationSchema,
  normalizeSource,
  type GuestApplication,
} from "@/lib/applications";
import { normalizePhone } from "@/lib/phone";

const base: GuestApplication = {
  id: "1",
  full_name: "Asha Rao",
  whatsapp_number: "+919876543210",
  country_code: "+91",
  profession: "Founder",
  whatsapp_consent: true,
  application_status: "New",
  source: "whatsapp",
  created_at: "2026-12-10T08:00:00.000Z",
};

describe("WhatsApp number", () => {
  it("stores an Indian number with +91 in international form", () => {
    expect(normalizePhone("IN", "98765 43210")).toEqual({
      e164: "+919876543210",
      countryCode: "+91",
    });
  });

  it("supports international country codes", () => {
    expect(normalizePhone("US", "(415) 555-2671")?.e164).toBe("+14155552671");
  });

  it("rejects a number that is not valid for the country", () => {
    expect(normalizePhone("IN", "12345")).toBeNull();
    expect(normalizePhone("IN", "1234567890")).toBeNull();
  });
});

describe("guest application form", () => {
  const valid = {
    email: "guest@example.org",
    fullName: "Asha Rao",
    countryIso: "IN",
    phone: "9876543210",
    profession: "",
    consent: true,
    source: "direct",
    trap: "",
  };

  it("accepts name, number and consent without a profession", () => {
    expect(guestApplicationSchema.safeParse(valid).success).toBe(true);
  });

  it("requires WhatsApp consent", () => {
    expect(guestApplicationSchema.safeParse({ ...valid, consent: false }).success).toBe(false);
  });

  it("requires a full name", () => {
    expect(guestApplicationSchema.safeParse({ ...valid, fullName: " " }).success).toBe(false);
  });
});

describe("outreach source", () => {
  it("keeps the source from the link", () => {
    expect(normalizeSource("Instagram")).toBe("instagram");
  });

  it("saves direct when the link has no source", () => {
    expect(normalizeSource(undefined)).toBe("direct");
    expect(normalizeSource("")).toBe("direct");
  });
});

describe("contact on WhatsApp", () => {
  it("prefills the guest's name in the message", () => {
    expect(defaultWhatsAppMessage("Asha")).toBe(
      "Hi Asha, thank you for showing interest in College Matters, a podcast by College Fixers. We would love to hear your journey and discuss how your experiences could help students. Let's connect!",
    );
  });

  it("builds a click-to-chat link with country code, number and encoded message", () => {
    expect(buildWhatsAppLink("+919876543210", "Hi Asha & team,\nLet's connect!")).toBe(
      "https://wa.me/919876543210?text=Hi%20Asha%20%26%20team%2C%0ALet's%20connect!",
    );
  });
});

describe("applications list", () => {
  const rows = [
    base,
    {
      ...base,
      id: "2",
      full_name: "Ben",
      source: null,
      application_status: "Contacted",
      created_at: "2026-12-12T08:00:00.000Z",
    },
  ];

  it("filters by status, source and date range", () => {
    expect(filterApplications(rows, { status: "Contacted" }).map((r) => r.id)).toEqual(["2"]);
    expect(filterApplications(rows, { source: "direct" }).map((r) => r.id)).toEqual(["2"]);
    expect(
      filterApplications(rows, { from: "2026-12-11", to: "2026-12-12" }).map((r) => r.id),
    ).toEqual(["2"]);
    expect(filterApplications(rows, { q: "asha" }).map((r) => r.id)).toEqual(["1"]);
  });

  it("exports source and status to CSV, quoting values", () => {
    const csv = applicationsToCsv([{ ...base, full_name: 'Asha "AR" Rao' }]);
    const [header, line] = csv.split("\r\n");
    expect(header).toContain('"Source","Status"');
    expect(line).toContain('"Asha ""AR"" Rao"');
    expect(line).toContain('"whatsapp","New"');
    expect(line).toContain('"+919876543210","+91"');
    expect(applicationsToCsv([{ ...base, full_name: "=SUM(A1)" }])).toContain(`"'=SUM(A1)"`);
  });
});
