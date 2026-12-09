import type { Metadata } from "next";
import { FavoritesClient } from "@/components/pages/FavoritesClient";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: `Favorites — ${siteConfig.name}`,
  description: "Your locally pinned tools stored privately in your browser.",
  path: "/favorites/",
  noIndex: true,
});

export default function FavoritesPage() {
  return <FavoritesClient />;
}
