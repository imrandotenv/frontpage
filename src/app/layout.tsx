import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://frontpage.ceimran.in";
const ogImageUrl = `${siteUrl}/og-preview.png`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "FrontPage — Assignment & Lab Cover Generator",
    template: "%s | FrontPage",
  },
  description:
    "Create print-ready A4 assignment cover pages and engineering lab reports in seconds. 6 university formats with live preview and instant PDF download.",
  keywords: [
    "Assignment Cover Page Generator",
    "Front Page Maker",
    "Lab Report Cover Sheet",
    "A4 Assignment PDF",
    "Engineering Lab Record Front Page",
    "College Assignment Cover Maker",
    "MAKAUT Assignment Front Page",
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
    title: "FrontPage — Assignment & Lab Cover Generator",
    description:
      "Print-ready A4 assignment and lab cover pages with 6 academic formats, live preview, and instant PDF download.",
    url: siteUrl,
    siteName: "FrontPage",
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: "FrontPage — A4 Assignment Cover Generator",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FrontPage — Assignment & Lab Cover Generator",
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
  themeColor: "#f6f7f9",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased bg-[#f6f7f9]">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#f6f7f9] text-slate-800">
        {children}
      </body>
    </html>
  );
}
