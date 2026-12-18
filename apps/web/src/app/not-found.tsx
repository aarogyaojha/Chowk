import Link from "next/link";
import { Footer } from "../components/marketing/footer";
import { Navbar } from "../components/marketing/navbar";
import { Card } from "../components/ui/card";
import { Container } from "../components/ui/container";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <Navbar />
      <main id="main-content" className="flex flex-1 items-center py-16 md:py-24">
        <Container>
          <Card className="mx-auto max-w-md space-y-4 p-8 text-center">
            <p className="text-sm font-medium tracking-[0.02em] text-primary-text">404</p>
            <h1 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[36px]">
              Page not found
            </h1>
            <p className="text-base leading-[1.6] text-muted-foreground">
              The shop or page you are looking for could not be found.
            </p>
            <div className="pt-2">
              <Link
                href="/"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 text-base font-medium text-primary-foreground transition-transform duration-150 hover:bg-primary-hover active:scale-[0.98]"
              >
                Go home
              </Link>
            </div>
          </Card>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
