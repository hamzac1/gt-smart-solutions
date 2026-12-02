import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GT Smart Solutions | Sécurité intelligente",
  description: "Caméras de surveillance, alarmes et solutions de pointage.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
