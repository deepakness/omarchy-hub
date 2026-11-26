import type { Metadata } from "next";
import setupsData from "../../data/setups.json";
import { CollectionPageJsonLd } from "../../components/JsonLd";

const setupCount = setupsData.length;
const pageTitle = `${setupCount} Omarchy Workstation Setups`;
const pageDescription = `Browse ${setupCount} beautiful Omarchy workstation setups. Get inspired for your own Linux desktop configuration.`;

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: "/setups",
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: "/setups",
    images: [
      {
        url: "/omarchy-setups.png",
        width: 1200,
        height: 630,
        alt: pageTitle,
      },
    ],
    type: "website",
    siteName: "Omarchy Hub",
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
    images: ["/omarchy-setups.png"],
  },
};

export default function SetupsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <CollectionPageJsonLd
        name={pageTitle}
        description={pageDescription}
        url="https://omarchy.deepakness.com/setups"
        numberOfItems={setupCount}
      />
      {children}
    </>
  );
}
