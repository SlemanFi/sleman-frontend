import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navigation } from "@/components/Navigation";
import { CursorWrapper } from "@/components/CursorWrapper";
import { BackgroundWrapper } from "@/components/BackgroundWrapper";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sleman Lending Protocol",
  description: "Decentralized lending protocol on Arbitrum Sepolia",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <Providers>
          <BackgroundWrapper />
          <CursorWrapper />
          <Navigation />
          <main className="relative z-10">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
