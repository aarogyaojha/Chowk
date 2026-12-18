import { CtaBand } from "../../components/marketing/cta-band";
import { FaqSection } from "../../components/marketing/faq-section";
import { HeroSection } from "../../components/marketing/hero-section";
import { HowItWorksSection } from "../../components/marketing/how-it-works-section";
import { ProblemSection } from "../../components/marketing/problem-section";
import { ProductsSection } from "../../components/marketing/products-section";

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
