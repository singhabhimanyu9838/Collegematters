import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { isPlaylistId } from "./site-content";
import { loadEpisodes, loadSiteContent } from "./site-content.server";

export const getSiteContent = createServerFn({ method: "GET" }).handler(async () =>
  loadSiteContent(),
);

export const getEpisodes = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ playlistId: z.string().max(64) }).parse(data))
  .handler(async ({ data }) =>
    isPlaylistId(data.playlistId) ? loadEpisodes(data.playlistId) : [],
  );

export const siteContentQuery = queryOptions({
  queryKey: ["site-content"],
  queryFn: () => getSiteContent(),
  staleTime: 60_000,
});
