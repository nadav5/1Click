import type { Metadata } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "DropLaunch — From Supplier to Storefront in Minutes",
  description:
    "Transform any supplier link into a premium product page and ready-to-launch ad campaigns. Built for serious dropshippers.",
  keywords: ["dropshipping", "shopify", "product automation", "meta ads"],
  openGraph: {
    title: "DropLaunch",
    description: "From supplier link to live campaign in minutes.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable}`}
    >
      <body className="bg-background text-text-primary antialiased">
        {children}
      </body>
    </html>
  );
}
