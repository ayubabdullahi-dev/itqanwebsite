import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";

import "./globals.css";
import ThemeScript from "@/components/theme/ThemeScript";
import { cn } from "@/lib/utils";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Itqaan | Technology Solutions",
  description:
    "ITQAAN Technology Solutions designs, develops and supports software, websites, ICT and cloud services for organizations in Somalia and the region.",
};

/**
 * Root layout shared by the public website (app/(site)) and the admin
 * dashboard (app/admin): document shell, fonts and the theme script only.
 * Each area adds its own chrome in its own layout.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", inter.variable, poppins.variable, "font-sans")}
      // The theme script sets the dark class and colour scheme before hydration.
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
