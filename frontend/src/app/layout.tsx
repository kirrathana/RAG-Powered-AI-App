import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nexus AI – Intelligent Knowledge Assistant",
  description: "Enterprise document-grounded RAG knowledge assistant powered by Groq, Sentence Transformers, and Vector Search.",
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
