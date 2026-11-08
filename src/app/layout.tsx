import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quiztopi",
  description: "A real-time quiz application",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

