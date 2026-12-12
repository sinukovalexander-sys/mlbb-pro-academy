import type { Metadata, Viewport } from "next";
import { Manrope, Unbounded } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

const display = Unbounded({
  variable: "--font-display",
  subsets: ["latin", "cyrillic"],
  weight: ["500", "700"],
});

const body = Manrope({
  variable: "--font-body",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "АКАДЕМИЯ ДИКОГО ГУСЯ · Pro MLBB",
  description:
    "Тактический планшет Mobile Legends: роли, карта, предметы, драфт, 1v1 против бота. Жёсткий коуч без воды.",
  applicationName: "АКАДЕМИЯ ДИКОГО ГУСЯ",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "АКАДЕМИЯ ДИКОГО ГУСЯ",
  },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/icons/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#090D16",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      className={`${display.variable} ${body.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col text-slate-100">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
