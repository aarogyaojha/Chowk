import type { HTMLAttributes } from "react";
import { Container } from "./container";
export function Section({ className = "", children, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <section className={`py-8 sm:py-10 md:py-12 ${className}`} {...props}>
      <Container>{children}</Container>
    </section>
  );
}
