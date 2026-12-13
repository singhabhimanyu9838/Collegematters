import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { SitePage } from "@/components/site/SitePage";
import { normalizeSource } from "@/lib/applications";
import { SITE_DESCRIPTION, SITE_TITLE, pageMeta } from "@/lib/seo";
import { siteContentQuery } from "@/lib/site-content.functions";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { source?: string } => {
    const raw = search["source"];
    return typeof raw === "string" && raw.length > 0 ? { source: raw } : {};
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(siteContentQuery),
  head: () => ({ meta: pageMeta(SITE_TITLE, SITE_DESCRIPTION) }),
  component: Index,
});

function Index() {
  const { data } = useSuspenseQuery(siteContentQuery);
  const { source } = Route.useSearch();
  return <SitePage content={data} source={normalizeSource(source)} />;
}
