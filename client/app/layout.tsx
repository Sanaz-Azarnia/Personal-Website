import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/navigation/Header";
import Footer from "@/components/footer/Footer";
import AuthSessionProvider from "@/components/providers/SessionProvider";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { Hanken_Grotesk, Inter, Vazirmatn } from "next/font/google";
import ChatWidget from "@/components/chat/ChatWidget";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/*const inter = Inter({
  subsets: ["latin"],
  variable: "--font-en",
  display: "swap",
});*/

const inter = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-en",
  display: "swap",
});

const vazir = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-fa",
  display: "swap",
});


export const metadata: Metadata = {
  title: "Sanaz Azarnia",
  description: "Full-Stack Developer crafting fast, scalable, and beautiful digital experiences",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} 
      ${vazir.variable}
      h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-black text-zinc-100"
      suppressHydrationWarning>
        <LanguageProvider>
        <AuthSessionProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <ChatWidget />
          <Footer />
        </AuthSessionProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}