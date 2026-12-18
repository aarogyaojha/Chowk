import type { Metadata } from "next";
import { CtaBand } from "../../components/marketing/cta-band";
import { FaqSection } from "../../components/marketing/faq-section";
import { HeroSection } from "../../components/marketing/hero-section";
import { HowItWorksSection } from "../../components/marketing/how-it-works-section";
import { ProblemSection } from "../../components/marketing/problem-section";
import { ProductsSection } from "../../components/marketing/products-section";

export const metadata: Metadata = {
  title: "Qevyra — Digitalization, made simple",
  description:
    "We build your website, then add simple tools for tracking, booking and QR menus. Built for service and hospitality businesses in Nepal.",
  openGraph: {
    title: "Qevyra — Digitalization, made simple",
    description: "We build your website, then add simple tools for tracking, booking and QR menus.",
    images: [{ url: "/og-placeholder.webp", width: 1200, height: 630, alt: "Qevyra" }],
  },
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ProblemSection />
      <ProductsSection />
      <HowItWorksSection />
      <FaqSection />
      <CtaBand />
    </>
  );
}
