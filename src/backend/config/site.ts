export const siteConfig = {
  name: "GetThisShitDone",
  wordmark: "GetThisShitDone",
  domain: "getthisshitdone.com",
  tagline: "the local toolbox",
  description:
    "Tools for files, images, documents, data and code. Nothing leaves your device.",
  copyright: "© 2026 GetThisShitDone · All Rights Reserved",
  baseUrl: "https://www.getthisshitdone.com",
  contactEmail: "rohitttworkinfo@gmail.com",
  issuesUrl: (process.env.NEXT_PUBLIC_ISSUES_URL ?? "") as string,
  verification: {
    google:
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
      "7ylPS0AT_VhpMa9jTB3nU9VPDZfybRjcw87meuFQEo4",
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
    storageKey: "getthisshitdone-theme",
    eventName: "getthisshitdone-theme",
    metaColors: {
      light: "#F5F2EB",
      dark: "#171412",
    },
  },
} as const;
