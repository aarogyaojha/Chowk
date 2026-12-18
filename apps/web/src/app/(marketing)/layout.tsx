import type { ReactNode } from "react";
import { Footer } from "../../components/marketing/footer";
import { Navbar } from "../../components/marketing/navbar";

export default function MarketingLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <Navbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
