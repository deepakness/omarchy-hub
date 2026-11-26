import type { Metadata } from "next";
import pluginsData from "../../data/plugins.json";
import { CollectionPageJsonLd } from "../../components/JsonLd";

const pluginCount = pluginsData.length;
const pageTitle = `${pluginCount} Omarchy Plugins`;
const pageDescription = `Discover ${pluginCount} hand-picked shell plugins for Omarchy 4 (Quattro). Bar widgets, panels and overlays, each one installable with a single command.`;

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: "/plugins",
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: "/plugins",
    type: "website",
    siteName: "Omarchy Hub",
    images: [
      {
        url: "/omarchy-setups.png",
        width: 1200,
        height: 630,
        alt: `${pluginCount} Omarchy plugins`,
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

export default function PluginsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <CollectionPageJsonLd
        name={pageTitle}
        description={`Discover ${pluginCount} hand-picked shell plugins for Omarchy 4 (Quattro).`}
        url="https://omarchy.deepakness.com/plugins"
        numberOfItems={pluginCount}
      />
      {children}
    </>
  );
}
