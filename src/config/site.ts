export const siteConfig = {
  name: "UniKit",
  wordmark: "UNIKIT",
  domain: "UniKit.site",
  tagline: "the local toolbox",
  description:
    "Tools for files, images, documents, data and code. Nothing leaves your device.",
  copyright: "© 2026 UniKit · All Rights Reserved",
  baseUrl: "https://unikit.site",
  contactEmail: "rohitttworkinfo@gmail.com",
  issuesUrl: "https://github.com/rohitt08/website-reverse-engineer-skill/issues",
  verification: {
    google: "_ngi0HtzhodHMSgzesG2aOErWwS2cLXpm5LHp6eQ4XY",
    bing: (process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ?? "") as string,
  },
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
      light: "#F5F2EB",
      dark: "#171412",
    },
  },
} as const;
