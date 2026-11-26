import type { Metadata } from "next";
import resourcesData from "../../data/resources.json";
import { CollectionPageJsonLd } from "../../components/JsonLd";

const resourceCount = resourcesData.length;
const pageTitle = `${resourceCount} Omarchy Resources - Guides, Documentation, and More`;
const pageDescription = `Find ${resourceCount} helpful guides, tutorials, and documentation for Omarchy Linux. Community-curated learning resources, tools, and more.`;

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: "/resources",
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: "/resources",
    type: "website",
    siteName: "Omarchy Hub",
    images: [
      {
        url: "/omarchy-setups.png",
        width: 1200,
        height: 630,
        alt: `${resourceCount} Omarchy resources`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
    images: ["/omarchy-setups.png"],
  },
};

export default function ResourcesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <CollectionPageJsonLd
        name={`${resourceCount} Omarchy Resources`}
        description={`Find ${resourceCount} helpful guides, tutorials, and documentation for Omarchy Linux.`}
        url="https://omarchy.deepakness.com/resources"
        numberOfItems={resourceCount}
      />
      {children}
    </>
  );
}
