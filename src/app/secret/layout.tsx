import type { Metadata } from "next";
export const metadata: Metadata = { title: "Private administration", robots: { index: false, follow: false }, alternates: { canonical: null } };
export default function SecretLayout({ children }: { children: React.ReactNode }) { return children; }
