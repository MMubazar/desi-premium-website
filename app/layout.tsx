import type { Metadata } from "next";
import { Anton, Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import Shell from "@/components/Shell";

const anton = Anton({ variable: "--font-display", subsets: ["latin"], weight: "400" });
const serif = Playfair_Display({ variable: "--font-serif", subsets: ["latin"], style: ["normal", "italic"] });
const inter = Inter({ variable: "--font-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Oasis Pizza — Handcrafted Wood-Fired Kitchen",
  description:
    "48-hour cold-fermented Neapolitan sourdough blistered over a seasoned oak fire in 90 seconds. 100% pure veg wood-fired pizza in Attur.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${anton.variable} ${serif.variable} ${inter.variable}`}>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
