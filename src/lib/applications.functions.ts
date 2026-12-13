import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";

import { guestApplicationSchema } from "./applications";
import { startAdminAccount, storeGuestApplication } from "./applications.server";

export const submitGuestApplication = createServerFn({ method: "POST" })
  .inputValidator((data) => guestApplicationSchema.parse(data))
  .handler(async ({ data }) => storeGuestApplication(data));

const adminAccountSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(72),
});

export const requestAdminAccount = createServerFn({ method: "POST" })
  .inputValidator((data) => adminAccountSchema.parse(data))
  .handler(async ({ data }) => {
    const origin = new URL(getRequest().url).origin;
    await startAdminAccount(data.email, data.password, origin);
    // Same answer whether or not the email is approved, so the list can't be probed.
    return { ok: true };
  });
