export const siteConfig = {
  name: "UniKit",
  wordmark: "UNIKIT",
  domain: "UniKit.site",
  tagline: "the local toolbox",
  description:
    "Tools for files, images, documents, data and code. Nothing leaves your device.",
  copyright: "© 2026 UniKit · UniKit.site",
  baseUrl: "https://unikit.site",
  coffeeUrl: "https://buymeacoffee.com/unikit",
  contactEmail: "rohitttworkinfo@gmail.com",
  issuesUrl: "https://github.com/rohitt08/website-reverse-engineer-skill/issues",
  routes: {
    home: "/",
    developer: "/developer/",
    recent: "/recent/",
    favorites: "/favorites/",
    settings: "/settings/",
    privacy: "/privacy/",
    contact: "/contact/",
    career: "/career/",
  },
  theme: {
    storageKey: "everything-theme",
    eventName: "everything-theme",
    metaColors: {
      light: "#f4f0e8",
      dark: "#101010",
    },
  },
} as const;
