import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "StockPilot — Inventory Management",
  description:
    "StockPilot is a modern inventory management system for tracking products, stock, orders, suppliers and warehouses in real time.",
  keywords: [
    "StockPilot",
    "Inventory Management",
    "Stock Control",
    "Warehouse",
    "Next.js",
    "TypeScript",
  ],
  authors: [{ name: "StockPilot Team" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "StockPilot — Inventory Management",
    description: "Modern inventory management with real-time stock tracking.",
    siteName: "StockPilot",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "StockPilot — Inventory Management",
    description: "Modern inventory management with real-time stock tracking.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
          <SonnerToaster position="top-right" richColors closeButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
