import type { MetadataRoute } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://qevyra.example";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/web",
    "/track",
    "/book",
    "/menu",
    "/how-it-works",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
  ];
  return routes.map((route) => ({
    url: `${BASE_URL}${route}`,
    changeFrequency: "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}
