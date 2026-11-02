import { Press_Start_2P, Silkscreen } from "next/font/google";

// Downloaded and self-hosted at build time; nothing is requested from Google at runtime.
export const pressStart = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-press-start",
});

export const silkscreen = Silkscreen({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-silkscreen",
});
