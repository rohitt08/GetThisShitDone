import { siteConfig } from "@backend/config/site";
import { CAREER_PROMO, CATEGORIES, categoryHref } from "@backend/catalog/categories";
import type { CategoryId, CategoryMetadata, ToolMetadata } from "@backend/catalog/types";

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
    name: siteConfig.name,
    url: `${siteConfig.baseUrl}/`,
    logo: {
      "@type": "ImageObject",
      url: `${siteConfig.baseUrl}/icon-512.png`,
      width: 512,
      height: 512,
    },
    email: siteConfig.contactEmail,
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
        name: siteConfig.name,
        url: `${siteConfig.baseUrl}/`,
        description: `${siteConfig.description} ${toolCount} client-side browser tools across ${CATEGORIES.length} categories.`,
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
        mainEntity: {
          "@type": "ItemList",
          name: category.title,
          numberOfItems: tools.length,
          itemListElement: tools.map((tool, index) => ({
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
        inLanguage: "en",
        applicationCategory: SCHEMA_APP_CATEGORY[tool.category] ?? "UtilitiesApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript. Works offline in modern browsers.",
        isAccessibleForFree: true,
        keywords: tool.keywords?.join(", "),
        featureList: [
          "Runs 100% locally in your browser with zero uploads",
          "Works offline after first load",
          ...(tool.multiple ? ["Supports processing multiple files together"] : []),
          ...(tool.hint ? [tool.hint] : []),
        ],
        isPartOf: {
          "@type": "CollectionPage",
          name: category.title,
          url: catUrl,
        },
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        publisher: {
          "@type": "Organization",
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
  pageType: "WebPage" | "ContactPage" | "WebApplication";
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
            }
          : {}),
        ...(input.pageType === "ContactPage"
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
