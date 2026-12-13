import { useEffect } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { SitePage } from "@/components/site/SitePage";
import { normalizeSource } from "@/lib/applications";
import { SITE_DESCRIPTION, pageMeta } from "@/lib/seo";
import { siteContentQuery } from "@/lib/site-content.functions";

// The link shared with potential guests, e.g. /guest?source=whatsapp. Same page as the
// home page, opened at the application form, with the source saved on submission.
export const Route = createFileRoute("/guest")({
  validateSearch: (search: Record<string, unknown>): { source?: string } => {
    const raw = search["source"];
    return typeof raw === "string" && raw.length > 0 ? { source: raw } : {};
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(siteContentQuery),
  head: () => ({
    meta: pageMeta(
      "Become a Guest | College Matters, a Podcast by College Fixers",
      SITE_DESCRIPTION,
    ),
  }),
  component: GuestPage,
});

function GuestPage() {
  const { data } = useSuspenseQuery(siteContentQuery);
  const { source } = Route.useSearch();

  useEffect(() => {
    if (window.location.hash) return;
    document.getElementById("apply")?.scrollIntoView({ behavior: "auto" });
  }, []);

  return <SitePage content={data} source={normalizeSource(source)} />;
}
