import { siteConfig } from "@backend/config/site";
import { CAREER_PROMO, CATEGORIES, categoryHref } from "@backend/catalog/categories";
import type { CategoryId, CategoryMetadata, ToolMetadata } from "@backend/catalog/types";

const ORG_ID = `${siteConfig.baseUrl}/#organization`;
const WEBSITE_ID = `${siteConfig.baseUrl}/#website`;

const SCHEMA_APP_CATEGORY: Record<CategoryId, string> = {
  images: "DesignApplication",
  pdf: "UtilitiesApplication",
  data: "DeveloperApplication",
  developer: "DeveloperApplication",
  text: "UtilitiesApplication",
  design: "DesignApplication",
  files: "UtilitiesApplication",
  utilities: "UtilitiesApplication",
  business: "BusinessApplication",
  social: "SocialNetworkingApplication",
  security: "SecurityApplication",
  media: "MultimediaApplication",
};

function buildOrganizationNode() {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: siteConfig.name,
    url: `${siteConfig.baseUrl}/`,
    logo: {
      "@type": "ImageObject",
      url: `${siteConfig.baseUrl}/icon-512.png`,
      width: 512,
      height: 512,
    },
    email: siteConfig.contactEmail,
    contactPoint: {
      "@type": "ContactPoint",
      email: siteConfig.contactEmail,
      contactType: "customer support",
    },
    ...(siteConfig.issuesUrl
      ? { sameAs: [siteConfig.issuesUrl.replace(/\/issues\/?$/, "")] }
      : {}),
  };
}

export function buildHomeJsonLd(toolCount: number) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: siteConfig.name,
        url: `${siteConfig.baseUrl}/`,
        inLanguage: "en-US",
        description: `${siteConfig.description} ${toolCount} client-side browser tools across ${CATEGORIES.length} categories.`,
        publisher: {
          "@id": ORG_ID,
        },
      },
      buildOrganizationNode(),
      {
        "@type": "ItemList",
        name: `${siteConfig.name} Tool Categories`,
        numberOfItems: CATEGORIES.length + 1,
        itemListElement: [
          ...CATEGORIES.map((cat, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: cat.title,
            url: `${siteConfig.baseUrl}${categoryHref(cat.id)}`,
          })),
          {
            "@type": "ListItem",
            position: CATEGORIES.length + 1,
            name: `${CAREER_PROMO.name} & Resume Toolkit`,
            url: `${siteConfig.baseUrl}${CAREER_PROMO.href}`,
          },
        ],
      },
    ],
  };
}

export function buildCategoryJsonLd(
  category: CategoryMetadata,
  tools: readonly ToolMetadata[]
) {
  const catUrl = `${siteConfig.baseUrl}/${category.id}/`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: category.title,
        description: category.description,
        url: catUrl,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: {
          "@type": "ItemList",
          name: category.title,
          numberOfItems: tools.length,
          itemListElement: tools.slice(0, 30).map((tool, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: tool.name,
            url: `${siteConfig.baseUrl}/tools/${tool.id}/`,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${siteConfig.baseUrl}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: category.name,
            item: catUrl,
          },
        ],
      },
    ],
  };
}

export function buildToolJsonLd(tool: ToolMetadata, category: CategoryMetadata) {
  const toolUrl = `${siteConfig.baseUrl}/tools/${tool.id}/`;
  const catUrl = `${siteConfig.baseUrl}${categoryHref(tool.category)}`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: tool.name,
        description: tool.description,
        url: toolUrl,
        inLanguage: "en-US",
        applicationCategory: SCHEMA_APP_CATEGORY[tool.category] ?? "UtilitiesApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript. Works offline in modern browsers.",
        isAccessibleForFree: true,
        keywords: tool.keywords?.join(", "),
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        publisher: {
          "@type": "Organization",
          "@id": ORG_ID,
          name: siteConfig.name,
          url: `${siteConfig.baseUrl}/`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${siteConfig.baseUrl}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: category.name,
            item: catUrl,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: tool.name,
            item: toolUrl,
          },
        ],
      },
    ],
  };
}

export function buildUtilityPageJsonLd(input: {
  pageType: "WebPage" | "AboutPage" | "ContactPage" | "WebApplication";
  name: string;
  description: string;
  path: string;
  breadcrumbName: string;
}) {
  const url = `${siteConfig.baseUrl}${input.path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": input.pageType,
        name: input.name,
        description: input.description,
        url,
        inLanguage: "en-US",
        isPartOf: { "@id": WEBSITE_ID },
        ...(input.pageType === "WebApplication"
          ? {
              applicationCategory: "BusinessApplication",
              operatingSystem: "Any",
              isAccessibleForFree: true,
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
              },
              publisher: { "@id": ORG_ID },
            }
          : {}),
        ...(input.pageType === "ContactPage" || input.pageType === "AboutPage"
          ? { mainEntity: buildOrganizationNode() }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${siteConfig.baseUrl}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: input.breadcrumbName,
            item: url,
          },
        ],
      },
    ],
  };
}
