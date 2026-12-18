export const siteConfig = {
  name: "GetThisShitDone",
  wordmark: "GetThisShitDone",
  domain: "getthisshitdone.com",
  tagline: "the local toolbox",
  description:
    "Tools for files, images, documents, data and code. Nothing leaves your device.",
  copyright: "© 2026 GetThisShitDone · All Rights Reserved",
  baseUrl: "https://getthisshitdone.com",
  contactEmail: "hello@getthisshitdone.com",
  issuesUrl: (process.env.NEXT_PUBLIC_ISSUES_URL ?? "") as string,
  verification: {
    google: (process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? "") as string,
    bing: (process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ?? "") as string,
  },
  routes: {
    home: "/",
    developer: "/developer/",
    recent: "/recent/",
    favorites: "/favorites/",
    settings: "/settings/",
    about: "/about/",
    privacy: "/privacy/",
    terms: "/terms/",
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
