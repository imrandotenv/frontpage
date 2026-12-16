import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "@/constants/site";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || SITE_URL;
const ogImageUrl = `${siteUrl}/og-covercraft.png`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE_NAME} — Assignment & Lab Cover Generator`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Create print-ready A4 assignment cover pages and engineering lab reports in seconds. 6 university formats with live preview and instant PDF download.",
  applicationName: SITE_NAME,
  keywords: [
    "CoverCraft",
    "Assignment Cover Page Generator",
    "College Cover Page Maker",
    "Lab Report Cover Sheet",
    "A4 Assignment PDF",
    "Engineering Lab Record Cover Page",
    "MAKAUT Assignment Cover Page",
    "Sanaka Assignment Cover",
  ],
  authors: [{ name: "MD Imran Ahmad", url: "https://github.com/imrandotenv" }],
  creator: "MD Imran Ahmad",
  publisher: "MD Imran Ahmad",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    title: `${SITE_NAME} — Assignment & Lab Cover Generator`,
    description:
      "Print-ready A4 assignment and lab cover pages with 6 academic formats, live preview, and instant PDF download.",
    url: siteUrl,
    siteName: SITE_NAME,
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} — A4 Assignment Cover Generator`,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Assignment & Lab Cover Generator`,
    description:
      "Print-ready A4 assignment and lab cover pages with 6 academic formats and instant PDF export.",
    images: [ogImageUrl],
    creator: "@imrandotenv",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#FFFDF7",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased bg-[#FFFDF7]">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#FFFDF7] text-[#111827]">
        {children}
      </body>
    </html>
  );
}
