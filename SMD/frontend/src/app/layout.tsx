import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SMD — Social Media Dashboard & Analytics",
  description: "AI-powered trend discovery, n8n workflow orchestration, and video production command center.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased bg-[#06060a] text-zinc-100">
        {children}
      </body>
    </html>
  );
}
