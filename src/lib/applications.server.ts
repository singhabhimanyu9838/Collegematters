import { notifyOwner } from "@lovable.dev/email-js";

import { normalizeSource, type GuestApplicationInput } from "./applications";
import { normalizePhone } from "./phone";

export type SubmitResult = { ok: true } | { ok: false; field: "phone" | "form"; message: string };

const DAY_MS = 24 * 60 * 60 * 1000;
const NOTIFY_WAIT_MS = 5000;

export async function storeGuestApplication(input: GuestApplicationInput): Promise<SubmitResult> {
  const phone = normalizePhone(input.countryIso, input.phone);
  if (!phone) {
    return {
      ok: false,
      field: "phone",
      message: "That doesn't look like a valid WhatsApp number for the selected country.",
    };
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  // The same number sent again within a day is the same application: confirm it, store nothing new.
  const since = new Date(Date.now() - DAY_MS).toISOString();
  const existing = await supabaseAdmin
    .from("guest_applications")
    .select("id")
    .eq("whatsapp_number", phone.e164)
    .gte("created_at", since)
    .limit(1);
  if (existing.error) {
    console.error("Guest application lookup failed", existing.error.message);
    return { ok: false, field: "form", message: "Something went wrong. Please try again." };
  }
  if (existing.data.length > 0) return { ok: true };

  const id = crypto.randomUUID();
  const isBot = input.trap.length > 0;
  const source = normalizeSource(input.source);
  const profession = input.profession.length > 0 ? input.profession : null;
  const { error } = await supabaseAdmin.from("guest_applications").insert({
    id,
    full_name: input.fullName,
    whatsapp_number: phone.e164,
    country_code: phone.countryCode,
    profession,
    whatsapp_consent: true,
    source,
    // A filled hidden field marks a bot: kept out of the way, never emailed.
    application_status: isBot ? "Archived" : "New",
  });
  if (error) {
    console.error("Guest application insert failed", error.message);
    return { ok: false, field: "form", message: "Something went wrong. Please try again." };
  }
  if (isBot) return { ok: true };

  // The application is already saved, so a slow or failed email never holds up the visitor.
  const email = notifyOwner(
    {
      subject: "New College Matters guest application",
      text: `Name: ${input.fullName}\nWhatsApp: ${phone.e164}\nWhat they do: ${profession ?? "-"}\nSource: ${source}\n\nOpen the admin dashboard to follow up.`,
    },
    { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `guest-application-${id}` },
  ).then(
    () => "sent",
    (error: unknown) => {
      console.error("Owner notification failed", error instanceof Error ? error.message : error);
      return "failed";
    },
  );
  const outcome = await Promise.race([
    email,
    new Promise<string>((resolve) => {
      setTimeout(() => resolve("slow"), NOTIFY_WAIT_MS);
    }),
  ]);
  if (outcome === "slow") console.error("Owner notification still pending after the wait");
  return { ok: true };
}

/** Starts an account only for an approved admin email; the email link confirms ownership. */
export async function startAdminAccount(email: string, password: string, origin: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const approved = await supabaseAdmin
    .from("admin_emails")
    .select("email")
    .eq("email", email.toLowerCase())
    .maybeSingle();
  if (approved.error || !approved.data) return;

  const { createClient } = await import("@supabase/supabase-js");
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return;
  const client = createClient(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
  const { error } = await client.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origin}/admin/login` },
  });
  if (error) console.error("Admin account setup failed", error.message);
}
