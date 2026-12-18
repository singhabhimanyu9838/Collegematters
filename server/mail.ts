import { createTransport } from "./smtp.js";
import type { GuestApplicationInput } from "../src/lib/applications.js";

const sender = "singhabhimanyu9838@gmail.com";
const owner = "singhabhi983886@gmail.com";
export async function notifyApplication(
  input: GuestApplicationInput,
  phone: string,
  source: string,
  sendConfirmation: boolean,
) {
  const pass = process.env["SMTP_APP_PASSWORD"]?.replaceAll(/\s/g, "");
  if (!pass) {
    console.warn("SMTP_APP_PASSWORD is missing. Guest emails are disabled.");
    return;
  }
  const transport = createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: sender, pass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 12000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  const from = { name: "College Matters", address: sender };
  const messages = [
    transport.sendMail({
      from,
      to: owner,
      replyTo: input.email,
      subject: "New College Matters guest application",
      text: [
        "Name: " + input.fullName,
        "Email: " + input.email,
        "WhatsApp: " + phone,
        "What they do: " + (input.profession || "-"),
        "Source: " + source,
        "",
        "Open the admin dashboard to follow up.",
      ].join("\n"),
    }),
  ];
  if (sendConfirmation) {
    messages.push(
      transport.sendMail({
        from,
        to: input.email,
        subject: "We received your College Matters guest application",
        text: "Thank you for applying to be a guest on College Matters. Our team will review your application and follow up on WhatsApp.\n\nIf you did not apply, you can ignore this email.\n\nThe College Matters team",
      }),
    );
  }
  const results = await Promise.allSettled(messages);
  results.forEach((result, index) => {
    if (result.status === "rejected")
      console.error(index === 0 ? "Owner notification failed" : "Guest confirmation failed");
  });
  return results.map(
    (result) => result.status === "fulfilled" && result.value?.accepted?.length > 0,
  );
}
