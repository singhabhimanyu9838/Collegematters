import { getFirestore } from "../../server/db.js";
import { notifyApplication } from "../../server/mail.js";

import { normalizeSource, type GuestApplicationInput } from "./applications.js";
import { normalizePhone } from "./phone.js";

export type SubmitResult =
  { ok: true; notice?: string } | { ok: false; field: "phone" | "form"; message: string };

const DAY_MS = 24 * 60 * 60 * 1000;

export async function storeGuestApplication(input: GuestApplicationInput): Promise<SubmitResult> {
  const phone = normalizePhone(input.countryIso, input.phone);
  if (!phone) {
    return {
      ok: false,
      field: "phone",
      message: "That doesn't look like a valid WhatsApp number for the selected country.",
    };
  }

  const id = crypto.randomUUID();
  const isBot = input.trap.length > 0;
  const source = normalizeSource(input.source);
  const profession = input.profession.length > 0 ? input.profession : null;
  const db = getFirestore();
  const list = db.collection("guest_applications");
  const saved = await db.runTransaction(async (transaction) => {
    const existing = await transaction.get(list.where("whatsapp_number", "==", phone.e164));
    const since = Date.now() - DAY_MS;
    const previous = existing.docs.find(
      (row) => row.get("bot_flagged") !== true && Date.parse(row.get("created_at")) >= since,
    );
    if (previous) {
      if (
        isBot ||
        previous.get("email") !== input.email ||
        previous.get("mail_retry_at") ||
        Date.parse(previous.get("created_at")) > Date.now() - 5 * 60 * 1000
      )
        return false;
      // Reserve a single retry atomically. Use the original application for the alert.
      transaction.update(previous.ref, {
        mail_retry_at: new Date().toISOString(),
        owner_mail: "Pending",
        guest_mail: "Pending",
      });
      return {
        sendConfirmation: true,
        id: previous.id,
        details: {
          ...input,
          fullName: previous.get("full_name"),
          profession: previous.get("profession") ?? "",
        },
        source: previous.get("source") ?? "direct",
        retry: true,
      };
    }
    const priorEmails = await transaction.get(list.where("email", "==", input.email));
    const recentEmail = priorEmails.docs.some(
      (row) => row.get("bot_flagged") !== true && Date.parse(row.get("created_at")) >= since,
    );
    transaction.create(list.doc(id), {
      created_at: new Date().toISOString(),
      id,
      email: input.email,
      full_name: input.fullName,
      whatsapp_number: phone.e164,
      country_code: phone.countryCode,
      country_iso: input.countryIso,
      owner_mail: isBot ? "Skipped" : "Pending",
      guest_mail: isBot || recentEmail ? "Skipped" : "Pending",
      profession,
      whatsapp_consent: true,
      source,
      // A filled hidden field marks a bot: kept out of the way, never emailed.
      bot_flagged: isBot,
      application_status: isBot ? "Archived" : "New",
    });
    return { sendConfirmation: !recentEmail, id, details: input, source, retry: false };
  });
  if (!saved || isBot) {
    console.info("Guest mail skipped", isBot ? "bot trap" : "duplicate phone");
    if (!isBot)
      return {
        ok: true,
        notice:
          "No new email was sent. Each application allows one resend after five minutes using the original WhatsApp number and email.",
      };
  } else {
    let ownerMail = "Failed";
    let guestMail = saved.sendConfirmation ? "Failed" : "Skipped";
    try {
      const accepted = await notifyApplication(
        saved.details,
        phone.e164,
        saved.source,
        saved.sendConfirmation,
      );
      if (accepted?.[0]) ownerMail = "Accepted by Gmail";
      if (accepted?.[1]) guestMail = "Accepted by Gmail";
      if (accepted)
        console.info("Guest application SMTP results", {
          id: saved.id,
          ownerAccepted: accepted[0],
          guestAccepted: accepted[1] ?? "skipped",
        });
      if (!saved.sendConfirmation)
        return {
          ok: true,
          notice:
            "Application saved. No additional confirmation was sent. Please check your inbox and spam folder.",
        };
      if (!accepted?.[1])
        return {
          ok: true,
          notice: "Your application is saved, but we could not send a confirmation email.",
        };
      if (saved.retry)
        return {
          ok: true,
          notice:
            "We resent your confirmation. Check your inbox and spam folder. Your original application is still on file.",
        };
    } catch {
      console.error("Could not prepare application emails", saved.id);
      return {
        ok: true,
        notice: "Your application is saved, but we could not send a confirmation email.",
      };
    } finally {
      await list
        .doc(saved.id)
        .update({ owner_mail: ownerMail, guest_mail: guestMail })
        .catch(() => console.error("Could not record email status", saved.id));
    }
  }
  return { ok: true };
}
