export const siteConfig = {
  name: "UnitKit",
  wordmark: "UNITKIT",
  domain: "UnitKit.site",
  tagline: "the local toolbox",
  description:
    "Tools for files, images, documents, data and code. Nothing leaves your device.",
  copyright: "© 2026 UnitKit · UnitKit.site",
  baseUrl: "https://unitkit.site",
  coffeeUrl: "https://buymeacoffee.com/unitkit",
  totalPlatformTools: 548,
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
