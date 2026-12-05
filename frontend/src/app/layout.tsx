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
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('khlyro-theme')==='dark'){document.documentElement.classList.add('dark');}}catch(e){}`,
          }}
        />
      </head>
      <body className="antialiased zynovate-bg-mesh min-h-screen text-slate-800 dark:text-slate-100 selection:bg-purple-500/20 selection:text-purple-900 dark:selection:text-purple-200 font-sans">
        {children}
      </body>
    </html>
  );
}
