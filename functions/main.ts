import { initializeApp } from "firebase-admin/app";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { guestApplicationSchema } from "../src/lib/applications";
import { storeGuestApplication } from "../src/lib/applications.server";
import { loadEpisodes } from "../src/lib/site-content.server";
import { isPlaylistId } from "../src/lib/site-content";
initializeApp();
export const submitGuestApplication = onCall({ secrets: ["SMTP_APP_PASSWORD"] }, (request) => {
  const parsed = guestApplicationSchema.safeParse(request.data);
  if (!parsed.success) throw new HttpsError("invalid-argument", "Invalid application");
  return storeGuestApplication(parsed.data);
});
export const getEpisodes = onCall((request) => {
  const id = request.data?.playlistId;
  return typeof id === "string" && isPlaylistId(id) ? loadEpisodes(id) : [];
});
