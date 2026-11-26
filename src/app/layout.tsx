
import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ui/theme-provider"

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono"
});

export const metadata: Metadata = {
  title: "Renderex",
  description: "A Markdown notes editor with live preview, AI help and PDF export.",
  metadataBase: new URL("https://renderex.vercel.app"),
  openGraph: {
    title: "Renderex: Markdown notes with AI",
    description: "A Markdown notes editor with live preview, AI help and PDF export.",
    url: "https://renderex.vercel.app",
    images: [{ url: "https://renderex.vercel.app/og.jpg", width: 1200, height: 630 }],
  },
  icons: {}
};

/**
 * Root layout wrapper for the entire application.
 *
 * @param children React child nodes that are rendered inside the root layout.
 */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${jetbrainsMono.variable}`}
    suppressHydrationWarning>
      <body className="font-(family-name:--font-jetbrains-mono)">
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
