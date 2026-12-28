import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { SITE_URL } from "@/lib/config";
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
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Smart Kitchen Appliances",
    template: "%s | Smart Kitchen Appliances",
  },
  description:
    "Discover, compare and choose kitchen appliances for your home.",
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full min-w-0  flex flex-col">
        <Suspense fallback={<header className="h-20 border-b border-border bg-background" />}>
          <Header />
        </Suspense>
        <div className="min-w-0  flex-1">{children}</div>
        <Suspense fallback={<footer className="h-64 bg-foreground" />}>
          <Footer />
        </Suspense>
      </body>
    </html>
  );
}
