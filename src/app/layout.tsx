import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CursorWell } from "@/components/hero/CursorWell";
import { SoundWaveToggle } from "@/components/SoundWaveToggle";
import "./globals.css";
import "./intro.css";

export const metadata: Metadata = {
  title: "QuizCraft — Developer Quizzes into Polished Mastery",
  description: "Test your depth in Java, C++, DSA, and Systems with interactive tactile motion.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var p=window.location.pathname;var s=window.location.search;var h=window.location.hash;var f=s.indexOf('intro=1')!==-1;var seen=sessionStorage.getItem('qc_intro')==='1';var red=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if((p==='/'||p==='')&&(!seen||f)&&!h&&!red){document.documentElement.classList.add('intro');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="relative min-h-screen bg-[var(--bg)] text-[var(--fg)] antialiased transition-colors duration-500">
        {children}
        <CursorWell />
        <SoundWaveToggle />
      </body>
    </html>
  );
}
