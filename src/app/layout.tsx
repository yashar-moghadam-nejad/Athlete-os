import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { PwaProvider } from "../components/pwa";
import "./globals.css";

export const metadata: Metadata = {
  title: "Athlete OS",
  description: "فضای شخصی تمرین، سلامت و پیشرفت",
  robots: { index: false, follow: false },
  manifest: "/manifest.webmanifest",
  icons: { apple: "/pwa/apple-touch-icon.png", icon: "/pwa/icon-192.png" },
  appleWebApp: { capable: true, title: "Athlete OS", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = { themeColor: "#101319", viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="fa" dir="rtl"><body><PwaProvider>{children}</PwaProvider></body></html>;
}
