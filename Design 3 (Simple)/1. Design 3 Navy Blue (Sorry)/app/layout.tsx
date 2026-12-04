import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "For Naya · From Ken",
  description: "A navy blue apology letter for Naya, from Ken.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
