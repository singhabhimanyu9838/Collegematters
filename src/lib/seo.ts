export const SITE_TITLE = "College Matters | A Podcast by College Fixers";
export const SITE_DESCRIPTION =
  "College Matters brings together entrepreneurs, industry professionals, educators and inspiring individuals to help students make informed decisions about colleges, branches, careers and opportunities.";

export function pageMeta(title: string, description: string) {
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}
