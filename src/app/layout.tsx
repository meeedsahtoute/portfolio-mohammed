import type { Metadata } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import "./globals.css";
import CyberGravityBackground from "@/components/CyberGravityBackground";
import DarkSilkFluid from "@/components/DarkSilkFluid";
import KineticScrollProvider from "@/components/KineticScrollProvider";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Mohammed Assahtout | Full-Stack Web Developer & Digital Solutions",
  description:
    "Portfolio of Mohammed Assahtout — Full-Stack Web Developer engineering custom web applications, scalable platforms, and high-converting business websites for agencies and companies worldwide.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className={`${spaceGrotesk.variable} ${inter.variable} antialiased bg-[#05050a] text-white min-h-screen selection:bg-purple-500/30 selection:text-white`}>
        <KineticScrollProvider>
          <CyberGravityBackground />
          <DarkSilkFluid />
          <main className="relative z-10 w-full flex flex-col items-center">
            {children}
          </main>
        </KineticScrollProvider>
      </body>
    </html>
  );
}
