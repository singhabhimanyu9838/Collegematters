import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";

import { ContentEditor } from "@/components/admin/ContentEditor";
import { getSiteContent, siteContentQuery } from "@/lib/site-content.functions";

export const Route = createFileRoute("/_authenticated/admin/content")({
  component: ContentPage,
});

function ContentPage() {
  const queryClient = useQueryClient();
  const fetchContent = useServerFn(getSiteContent);
  const { data, dataUpdatedAt, isError } = useQuery({
    queryKey: siteContentQuery.queryKey,
    queryFn: () => fetchContent(),
  });

  if (isError) {
    return (
      <p role="alert" className="py-16 text-center text-destructive">
        Couldn&rsquo;t load the website content. Refresh the page to try again.
      </p>
    );
  }
  if (!data) return <p className="py-16 text-center text-muted-foreground">Loading content</p>;

  // A fresh copy after publishing restarts the editor from what is now live.
  return (
    <ContentEditor
      key={dataUpdatedAt}
      initial={data}
      onPublished={() => queryClient.invalidateQueries({ queryKey: siteContentQuery.queryKey })}
    />
  );
}
