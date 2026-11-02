import Link from "next/link";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import type { Profile } from "@/types/domain";
import { UserMenu } from "./UserMenu";

export function SiteHeader({ profile }: { profile: Profile | null }) {
  return (
    <header className="border-b-4 border-black texture-grass">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 bg-black/25 px-4 py-3">
        <Link
          href={profile ? routes.quizzes : routes.home}
          className="font-pixel text-sm tracking-tight text-white text-shadow-pixel sm:text-lg"
        >
          {siteConfig.name}
        </Link>
        {profile ? (
          <UserMenu profile={profile} />
        ) : (
          <nav className="flex gap-2">
            <Link href={routes.login} className="px-3 py-2 text-xs uppercase hover:underline">
              Log in
            </Link>
            <Link
              href={routes.signup}
              className="bg-grass px-3 py-2 text-xs uppercase outline outline-2 outline-black"
            >
              Sign up
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
