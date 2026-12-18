import { cert, getApps, initializeApp } from "firebase-admin/app";
import { z } from "zod";
import { guestApplicationSchema } from "../src/lib/applications.js";
import { storeGuestApplication } from "../src/lib/applications.server.js";
import { loadEpisodes } from "../src/lib/site-content.server.js";
import { isPlaylistId } from "../src/lib/site-content.js";

const credentials = z.object({
  project_id: z.literal("college-matters"),
  client_email: z.string().email(),
  private_key: z.string().min(1),
});

function initializeDatabase() {
  if (getApps().length) return;
  const key = credentials.parse(JSON.parse(process.env["FIREBASE_SERVICE_ACCOUNT_JSON"] ?? "null"));
  initializeApp({
    projectId: key.project_id,
    credential: cert({
      projectId: key.project_id,
      clientEmail: key.client_email,
      privateKey: key.private_key.replaceAll("\\n", "\n"),
    }),
  });
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === "GET") {
      const id = new URL(request.url).searchParams.get("playlistId");
      if (!id || !isPlaylistId(id)) return Response.json([], { status: 400 });
      const episodes = await loadEpisodes(id);
      return Response.json(episodes, {
        headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
      });
    }
    if (request.method !== "POST")
      return new Response(null, { status: 405, headers: { Allow: "GET, POST" } });
    if (request.headers.get("content-type")?.split(";")[0]?.trim() !== "application/json")
      return new Response(null, { status: 415 });
    const body = await request.text();
    if (body.length > 8192) return new Response(null, { status: 413 });
    let data: unknown;
    try {
      data = JSON.parse(body);
    } catch {
      return Response.json({ error: "Invalid JSON" }, { status: 400 });
    }
    const parsed = guestApplicationSchema.safeParse(data);
    if (!parsed.success) return Response.json({ error: "Invalid application" }, { status: 400 });
    try {
      initializeDatabase();
      return Response.json(await storeGuestApplication(parsed.data), {
        headers: { "Cache-Control": "no-store" },
      });
    } catch {
      console.error("Check Firebase Admin configuration and Firestore access.");
      return Response.json({ error: "Application service unavailable" }, { status: 503 });
    }
  },
};
