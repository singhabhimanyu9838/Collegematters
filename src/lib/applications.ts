import { z } from "zod";

export const APPLICATION_STATUSES = [
  "New",
  "Contacted",
  "Interested",
  "Confirmed",
  "Not Interested",
  "Archived",
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export interface GuestApplication {
  id: string;
  full_name: string;
  email?: string | null;
  country_iso?: string | null;
  bot_flagged?: boolean | null;
  owner_mail?: string | null;
  guest_mail?: string | null;
  mail_retry_at?: string | null;
  whatsapp_number: string;
  country_code: string | null;
  profession: string | null;
  whatsapp_consent: boolean;
  application_status: string;
  source: string | null;
  created_at: string;
}

export const guestApplicationSchema = z.object({
  email: z.string().trim().max(254).email("Enter a valid email address.").toLowerCase(),
  fullName: z
    .string()
    .trim()
    .min(2, { message: "Please enter your full name." })
    .max(120, { message: "Name must be under 120 characters." }),
  countryIso: z.string().regex(/^[A-Z]{2}$/, { message: "Please choose a country code." }),
  phone: z
    .string()
    .trim()
    .min(4, { message: "Please enter your WhatsApp number." })
    .max(24, { message: "That number is too long." })
    .regex(/^[0-9+()\-\s.]+$/, { message: "Use digits only." }),
  profession: z.string().trim().max(200, { message: "Keep this under 200 characters." }),
  consent: z.literal(true, { message: "Please agree to be contacted on WhatsApp." }),
  source: z.string().max(200),
  // Hidden field a person leaves empty.
  trap: z.string().max(200),
});
export type GuestApplicationInput = z.infer<typeof guestApplicationSchema>;

/** Outreach source from the link: lowercase letters, digits, - and _; "direct" when absent. */
export function normalizeSource(raw: unknown): string {
  if (typeof raw !== "string") return "direct";
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 40);
  return cleaned.length > 0 ? cleaned : "direct";
}

export function defaultWhatsAppMessage(name: string): string {
  return `Hi ${name}, thank you for showing interest in College Matters, a podcast by College Fixers. We would love to hear your journey and discuss how your experiences could help students. Let's connect!`;
}

/** Official click-to-chat link: digits only (country code + number) and a URL-encoded message. */
export function buildWhatsAppLink(whatsappNumber: string, message: string): string {
  const digits = whatsappNumber.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

function csvCell(value: string): string {
  // A leading = + - @ would run as a formula in spreadsheet apps; a plain phone number is safe.
  const risky = /^[=+\-@\t\r]/.test(value) && !/^\+\d+$/.test(value);
  const safe = risky ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function applicationsToCsv(rows: GuestApplication[]): string {
  const header = [
    "Full Name",
    "Email",
    "WhatsApp Number",
    "Country Code",
    "Profession",
    "Source",
    "Status",
    "WhatsApp Consent",
    "Submitted At",
    "Country ISO",
    "Admin email status",
    "Guest email status",
    "Email retry at",
    "Bot flag",
  ];
  const lines = rows.map((row) =>
    [
      row.full_name,
      row.email ?? "",
      row.whatsapp_number,
      row.country_code ?? "",
      row.profession ?? "",
      row.source ?? "direct",
      row.application_status,
      row.whatsapp_consent ? "Yes" : "No",
      row.created_at,
      row.country_iso ?? "",
      row.owner_mail ?? "",
      row.guest_mail ?? "",
      row.mail_retry_at ?? "",
      row.bot_flagged == null ? "" : row.bot_flagged ? "Yes" : "No",
    ]
      .map(csvCell)
      .join(","),
  );
  return [header.map(csvCell).join(","), ...lines].join("\r\n");
}

export interface ApplicationFilters {
  q?: string;
  status?: string;
  source?: string;
  from?: string;
  to?: string;
}

/** Search (name, email, number, profession) plus status, source and submission-date range filters. */
export function filterApplications(
  rows: GuestApplication[],
  filters: ApplicationFilters,
): GuestApplication[] {
  const q = filters.q?.trim().toLowerCase() ?? "";
  return rows.filter((row) => {
    if (filters.status && row.application_status !== filters.status) return false;
    if (filters.source && (row.source ?? "direct") !== filters.source) return false;
    const day = row.created_at.slice(0, 10);
    if (filters.from && day < filters.from) return false;
    if (filters.to && day > filters.to) return false;
    if (q.length === 0) return true;
    return [row.full_name, row.email ?? "", row.whatsapp_number, row.profession ?? ""].some(
      (field) => field.toLowerCase().includes(q),
    );
  });
}
