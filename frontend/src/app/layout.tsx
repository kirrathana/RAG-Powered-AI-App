import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Khlyro – Intelligence, Connected.",
  description: "Khlyro is an AI-Powered Knowledge Intelligence Platform engineered for document-grounded reasoning, enterprise vector retrieval, and automated intelligence.",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    title: "Khlyro – Intelligence, Connected.",
    description: "AI-Powered Knowledge Intelligence Platform",
    siteName: "Khlyro",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased zynovate-bg-mesh min-h-screen text-slate-800 selection:bg-purple-500/20 selection:text-purple-900 font-sans">
        {children}
      </body>
    </html>
  );
}
