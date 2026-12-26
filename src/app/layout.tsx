import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Newsreader } from "next/font/google";
import "./globals.css";
import StoreProvider from "@/store/StoreProvider";
import ServiceWorkerRegistration from "@/components/ServiceWorkerRegistration";
import { pwaColors } from "@/libs/pwaColors";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-newsreader",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Baby due date calculator",
  description: "Estimate your due date and see how far along you are.",
  icons: { apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: pwaColors.theme },
    { media: "(prefers-color-scheme: dark)", color: pwaColors.darkTheme },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en-GB"
      className={`${bricolage.variable} ${newsreader.variable}`}
      suppressHydrationWarning
    >
      <body className="font-serif">
        <ServiceWorkerRegistration />
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
