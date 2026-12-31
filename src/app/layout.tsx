import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { ThemeProvider } from "@/components/theme-provider";
import { env } from "@/lib/env";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description =
  "Record or upload a meeting and get a speaker-labelled transcript, a summary, decisions and action items.";

export const metadata: Metadata = {
  // Turns relative URLs (the Open Graph image, canonical links) into
  // absolute ones. BETTER_AUTH_URL is the app's own base URL.
  metadataBase: new URL(env.BETTER_AUTH_URL),
  title: {
    default: "Memento · AI meeting notes",
    // Pages set only their own name, e.g. "Meetings" → "Meetings · Memento".
    template: "%s · Memento",
  },
  description,
  applicationName: "Memento",
  openGraph: {
    type: "website",
    siteName: "Memento",
    title: "Memento · AI meeting notes",
    description,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
};

// Matches the light and dark theme backgrounds (browser UI on mobile).
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // next-themes sets the theme class on <html> before React hydrates.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
