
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

export const metadata: Metadata = {
  title: "Fahad Siam — Software & Manufacturing",
  description:
    "The personal portfolio of Fahad Siam. Exploring the intersection of software development, precision manufacturing, cabinetry and technology.",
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
