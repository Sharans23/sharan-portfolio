import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sharan Shetty | Software Engineer",
  description: "Terminal-based portfolio of Sharan Shetty",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${jetbrainsMono.variable} font-mono antialiased bg-background text-foreground min-h-screen relative overflow-hidden`}
      >
        <div className="fixed inset-0 grid-background pointer-events-none" />
        <div className="fixed inset-0 scanlines pointer-events-none" />
        <main className="relative z-10 w-full h-full overflow-auto">
          {children}
        </main>
      </body>
    </html>
  );
}
