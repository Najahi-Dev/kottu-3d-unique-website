import type { Metadata, Viewport } from "next";
import { Bungee, Figtree } from "next/font/google";
import type { ReactNode } from "react";
import { brand, chromeTone } from "@/config/site";
import { toneStyle } from "@/lib/toneStyle";
import "lenis/dist/lenis.css";
import "./globals.css";

const display = Bungee({ weight: "400", subsets: ["latin"], variable: "--font-bungee" });
const text = Figtree({ weight: ["500", "800"], subsets: ["latin"], variable: "--font-figtree" });

export const metadata: Metadata = { title: brand.title, description: brand.description };

export const viewport: Viewport = { themeColor: chromeTone.wall, viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={brand.language} className={`${display.variable} ${text.variable}`}>
      <body className="bg-wall font-sans font-medium text-ink antialiased" style={toneStyle(chromeTone)}>
        {children}
      </body>
    </html>
  );
}
