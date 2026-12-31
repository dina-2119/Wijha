import type { ReactNode } from "react";
import { BrandGeometry } from "../brand/WijhaLogo";

export function AuthLayout({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className="relative min-h-screen overflow-clip bg-ivory">
      <BrandGeometry className="absolute -start-20 -top-20 h-72 w-72" />
      <BrandGeometry className="absolute -bottom-24 -end-20 h-80 w-80 rotate-180" />
      <div className={`relative mx-auto flex min-h-screen w-full flex-col justify-center px-5 py-10 sm:px-8 ${wide ? "max-w-4xl" : "max-w-md"}`}>{children}</div>
    </div>
  );
}
