import type { Metadata } from "next";
import themesData from "../../data/themes.json";
import { CollectionPageJsonLd } from "../../components/JsonLd";

const themeCount = themesData.length;
const pageTitle = `${themeCount} Omarchy Themes`;
const pageDescription = `Discover ${themeCount} beautiful color schemes and themes for Omarchy Linux. Customize your desktop with community-shared visual styles.`;

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: "/themes",
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: "/themes",
    type: "website",
    siteName: "Omarchy Hub",
    images: [
      {
        url: "/omarchy-setups.png",
        width: 1200,
        height: 630,
        alt: `${themeCount} Omarchy themes`,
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

export default function ThemesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <CollectionPageJsonLd
        name={pageTitle}
        description={`Discover ${themeCount} beautiful color schemes and themes for Omarchy Linux.`}
        url="https://omarchy.deepakness.com/themes"
        numberOfItems={themeCount}
      />
      {children}
    </>
  );
}
