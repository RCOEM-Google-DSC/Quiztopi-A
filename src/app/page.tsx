import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PixelButton } from "@/components/ui/PixelButton";
import { PixelPanel } from "@/components/ui/PixelPanel";
import { GAME_CONFIG } from "@/config/game";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { LiveLeaderboard } from "@/features/leaderboard/components/LiveLeaderboard";
import { getGlobalLeaderboard } from "@/features/leaderboard/queries";
import { getMyProfile } from "@/features/profile/queries";
import { QuizGrid } from "@/features/quizzes/components/QuizGrid";
import { getFeaturedQuizzes } from "@/features/quizzes/queries";
import { getOptionalUser } from "@/lib/auth/guards";
import { listModes } from "@/lib/game/modes";

const steps = [
  { title: "Spawn", text: "Sign up and get your own Game ID and pixel skin." },
  { title: "Pick a quiz", text: "Mobs, biomes, redstone and more, from easy to hard." },
  { title: "Survive", text: "Play Normal for points, or Hard with 3 hearts and double XP." },
  { title: "Climb", text: "Your best scores hit the leaderboards live." },
];

/** Public landing page. Works logged out: it only reads public quizzes and leaderboards. */
export default async function HomePage() {
  const user = await getOptionalUser();
  const [profile, featured, topPlayers] = await Promise.all([
    user ? getMyProfile() : Promise.resolve(null),
    getFeaturedQuizzes(3),
    getGlobalLeaderboard(GAME_CONFIG.leaderboard.landingTopN),
  ]);
  const playHref = user ? routes.quizzes : routes.signup;

  return (
    <>
      <SiteHeader profile={profile} />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-4 py-10">
        <section className="flex flex-col items-center gap-6 py-6 text-center">
          <h1 className="font-pixel text-2xl leading-relaxed text-gold text-shadow-pixel sm:text-4xl">
            {siteConfig.name}
          </h1>
          <p className="max-w-xl font-pixel text-xs leading-loose text-shadow-pixel sm:text-sm">
            {siteConfig.tagline}
          </p>
          <p className="max-w-2xl font-body opacity-90">{siteConfig.description}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <PixelButton href={playHref} variant="grass" size="lg">
              {user ? "Play now" : "Start playing"}
            </PixelButton>
            <PixelButton href={user ? routes.leaderboard : routes.login} size="lg">
              {user ? "Leaderboard" : "Log in"}
            </PixelButton>
          </div>
        </section>

        <section aria-labelledby="how-title" className="flex flex-col gap-5">
          <h2 id="how-title" className="font-pixel text-sm text-shadow-pixel">
            How to play
          </h2>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step.title}>
                <PixelPanel as="div" variant="planks" className="h-full">
                  <p className="font-pixel text-xs">
                    {index + 1}. {step.title}
                  </p>
                  <p className="mt-2 font-body text-sm">{step.text}</p>
                </PixelPanel>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="modes-title" className="flex flex-col gap-5">
          <h2 id="modes-title" className="font-pixel text-sm text-shadow-pixel">
            Game modes
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {listModes().map((mode) => (
              <PixelPanel
                key={mode.id}
                as="div"
                variant={mode.rules.lives ? "dark" : "stone"}
                title={mode.label}
              >
                <p className="font-body">{mode.description}</p>
              </PixelPanel>
            ))}
          </div>
        </section>

        <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
          <section aria-labelledby="featured-title" className="flex flex-col gap-5">
            <h2 id="featured-title" className="font-pixel text-sm text-shadow-pixel">
              Featured quizzes
            </h2>
            <QuizGrid quizzes={featured} />
          </section>
          <LiveLeaderboard
            scope={{ kind: "global" }}
            initialRows={topPlayers}
            topN={GAME_CONFIG.leaderboard.landingTopN}
            title="Top players"
            currentUserId={user?.id}
            linkPlayers={false}
            compact
          />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
