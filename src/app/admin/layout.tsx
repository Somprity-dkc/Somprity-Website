import type { Metadata } from "next";
import { Anek_Bangla } from "next/font/google";
import "../globals.css";

const anek = Anek_Bangla({ subsets: ["bengali", "latin"], variable: "--font-anek", axes: ["wdth"], display: "swap" });

export const metadata: Metadata = {
  title: "সম্প্রীতি অ্যাডমিন",
  robots: { index: false, follow: false },
};

// The admin is its own root layout: it is not localized and carries none of the
// public site's chrome, texture or scroll choreography.
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={anek.variable} suppressHydrationWarning>
      <body className="min-h-dvh bg-sheet-2 font-sans text-navy antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
