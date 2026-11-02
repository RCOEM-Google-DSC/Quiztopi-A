import Link from "next/link";
import { SkinAvatar } from "@/components/skin/SkinAvatar";
import { routes } from "@/config/routes";
import { signOut } from "@/features/auth/actions";
import type { Profile } from "@/types/domain";

/** Player chip with a dropdown. Uses <details> so it works without JavaScript. */
export function UserMenu({ profile }: { profile: Profile }) {
  return (
    <details className="group relative">
      <summary className="flex cursor-pointer list-none items-center gap-2 bg-ink/70 px-2 py-1.5 outline outline-2 outline-black hover:bg-ink [&::-webkit-details-marker]:hidden">
        <SkinAvatar seed={profile.skinSeed} skinId={profile.skinId} size={28} />
        <span className="hidden flex-col leading-tight sm:flex">
          <span className="max-w-32 truncate text-xs">{profile.displayName}</span>
          <span className="text-[10px] text-gold">{profile.gameId}</span>
        </span>
        <span className="sr-only">Open player menu</span>
      </summary>
      <div className="absolute right-0 z-50 mt-2 flex w-52 flex-col bg-panel p-1 text-ink shadow-pixel pixel-bevel pixel-outline">
        <p className="px-3 py-2 text-[10px] text-stone-dark sm:hidden">
          {profile.displayName} · {profile.gameId}
        </p>
        <Link href={routes.profile} className="px-3 py-2 text-xs uppercase hover:bg-panel-light">
          Profile
        </Link>
        <Link href={routes.builder} className="px-3 py-2 text-xs uppercase hover:bg-panel-light">
          My quizzes
        </Link>
        {profile.role === "admin" ? (
          <Link href={routes.admin} className="px-3 py-2 text-xs uppercase hover:bg-panel-light">
            Admin
          </Link>
        ) : null}
        <form action={signOut}>
          <button
            type="submit"
            className="w-full px-3 py-2 text-left text-xs text-redstone-dark uppercase hover:bg-panel-light"
          >
            Log out
          </button>
        </form>
      </div>
    </details>
  );
}
