import { createFileRoute } from "@tanstack/react-router";

// Serves the logo an administrator uploaded. Only files in the logo folder of the
// site-assets storage are reachable, and they are public by design.
export const Route = createFileRoute("/api/public/site-assets/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        if (!/^logo\/[A-Za-z0-9_-]+\.(png|jpg|jpeg|webp)$/.test(path)) {
          return new Response("Not found", { status: 404 });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage.from("site-assets").download(path);
        if (error) return new Response("Not found", { status: 404 });
        return new Response(data, {
          headers: {
            "content-type": data.type || "application/octet-stream",
            "cache-control": "public, max-age=31536000, immutable",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});
