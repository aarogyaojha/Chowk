import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Devanagari, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { Providers } from "../lib/providers";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-body",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-devanagari",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://qevyra.example"),
  title: {
    default: "Qevyra — Digitalization, made simple",
    template: "%s | Qevyra",
  },
  description:
    "Qevyra builds websites and simple tools for order tracking, bookings and QR dine-in menus for service and hospitality businesses in Nepal.",
  openGraph: {
    type: "website",
    siteName: "Qevyra",
    images: [
      {
        url: "/og-placeholder.webp",
        width: 1200,
        height: 630,
        alt: "Qevyra — Digitalization, made simple",
      },
    ],
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} ${notoDevanagari.variable}`}
      suppressHydrationWarning
    >
      <body className="safe-page">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
