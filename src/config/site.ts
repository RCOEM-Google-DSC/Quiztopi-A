import { routes } from "./routes";

export const siteConfig = {
  name: "Quiztopia",
  tagline: "Mine your knowledge. Climb the leaderboard.",
  description:
    "A blocky quiz adventure: hundreds of questions, Normal and Hard modes, and leaderboards that update live.",
  disclaimer: "Fan-made quiz game. Not affiliated with Mojang or Microsoft.",
} as const;

export interface NavItem {
  href: string;
  label: string;
  icon: "quizzes" | "leaderboard" | "builder" | "profile" | "admin";
  adminOnly?: boolean;
}

/** Hotbar slots, in order. */
export const navItems: NavItem[] = [
  { href: routes.quizzes, label: "Quizzes", icon: "quizzes" },
  { href: routes.leaderboard, label: "Leaders", icon: "leaderboard" },
  { href: routes.builder, label: "Build", icon: "builder" },
  { href: routes.profile, label: "Profile", icon: "profile" },
  { href: routes.admin, label: "Admin", icon: "admin", adminOnly: true },
];
