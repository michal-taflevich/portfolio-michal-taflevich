import type { Metadata } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { themeInitScript } from "@/lib/theme";

// Headings: an elegant serif, with italic for the rose accent words.
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
});

// Everything else: a light, clean sans-serif.
const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Michal Taflevich | Portfolio",
  description: "Michal Taflevich - Computer Science Student",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the script below may add the "dark" class before
    // React loads. This tells React that this difference on <html> is expected.
    <html
      lang="en"
      className={`${cormorant.variable} ${jost.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-page font-sans text-ink">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
