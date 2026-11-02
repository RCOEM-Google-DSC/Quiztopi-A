import type { Metadata, Viewport } from "next";
import { pressStart, silkscreen } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Quiztopia",
    template: "%s | Quiztopia",
  },
  description: "A blocky quiz adventure with Normal and Hard modes and live leaderboards.",
};

export const viewport: Viewport = {
  themeColor: "#5c3d26",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${pressStart.variable} ${silkscreen.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
