import type { Metadata, Viewport } from "next";
import { Anton, Bitter, Instrument_Sans, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import "@/components/chatbot.css";
import Shell from "@/components/Shell";

const anton = Anton({ variable: "--font-anton", subsets: ["latin"], weight: "400" });
const bitter = Bitter({ variable: "--font-bitter", subsets: ["latin"], weight: ["500", "700", "900"], style: ["normal", "italic"] });
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], weight: ["600", "700", "800", "900"], style: ["normal", "italic"] });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "Oasis Pizza — Artisanal Wood-Fired Pizzeria",
  description:
    "48-hour cold-fermented Neapolitan sourdough blistered over a seasoned oak fire in 90 seconds. 100% pure veg wood-fired pizza in Attur.",
};

export const viewport: Viewport = { themeColor: "#0B0A0C" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${anton.variable} ${bitter.variable} ${instrument.variable} ${playfair.variable} ${jakarta.variable}`}>
      <body className="bg-pearl text-obsidian font-body antialiased selection:bg-crimson selection:text-pearl min-h-screen">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
