import type { Metadata } from "next";
import { FavoritesClient } from "@/components/pages/FavoritesClient";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Favorites — ${siteConfig.name}`,
  description: "Your locally pinned tools stored privately in your browser.",
  alternates: {
    canonical: `${siteConfig.baseUrl}/favorites/`,
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function FavoritesPage() {
  return <FavoritesClient />;
}
