import type { Metadata, Viewport } from "next";
import { Manrope, Unbounded } from "next/font/google";
import { Nav } from "@/components/Nav";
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
  title: "Академия MLBB Pro",
  description:
    "Тактическая академия Mobile Legends: карта, макро, предметы, драфт. Жёсткий коуч без воды.",
  applicationName: "Академия MLBB Pro",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Академия MLBB",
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
      <body className="min-h-full flex flex-col text-slate-100">
        <div className="flex-1">{children}</div>
        <Nav />
      </body>
    </html>
  );
}
