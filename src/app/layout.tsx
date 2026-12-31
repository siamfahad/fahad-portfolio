
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import SmoothScroll from "@/components/animations/SmoothScroll";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://fahadsiam.vercel.app";
const description = "Fahad Siam — software developer and industrial manufacturing professional in Canada. Explore web applications, CAD/CAM, CNC workflows, cabinet design and professional experience.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Fahad Siam — Software & Manufacturing",
  description,
  authors: [{ name: "Fahad Siam", url: siteUrl }],
  alternates: { canonical: "/" },
  openGraph: { title: "Fahad Siam — Software & Manufacturing", description, url: siteUrl, type: "website", siteName: "Fahad Siam", images: [{ url: "/hero-cover.webp", alt: "Software development and precision woodworking" }] },
  twitter: { card: "summary_large_image", title: "Fahad Siam — Software & Manufacturing", description, images: ["/hero-cover.webp"] },
  robots: process.env.VERCEL_ENV === "preview" ? { index: false, follow: false } : { index: true, follow: true },
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <SmoothScroll>
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
