import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "I'm Sorry, Love...",
  description: "A navy blue apology space to clear the air and share my heart.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
