import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Área do administrador",
  alternates: { canonical: "/torre/login" },
  robots: { index: false, follow: false },
};

export default function TorreLayout({ children }: { children: React.ReactNode }) {
  return children;
}
