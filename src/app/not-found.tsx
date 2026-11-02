import { PixelButton } from "@/components/ui/PixelButton";
import { routes } from "@/config/routes";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="flex max-w-md flex-col items-center gap-4 bg-obsidian/90 p-8 text-center pixel-bevel pixel-outline">
        <p className="font-pixel text-3xl text-gold text-shadow-pixel">404</p>
        <p className="font-pixel text-xs leading-relaxed">This chunk hasn&apos;t loaded</p>
        <p className="font-body text-sm opacity-80">
          The page you were looking for doesn&apos;t exist, or you don&apos;t have access to it.
        </p>
        <PixelButton href={routes.home} variant="grass">
          Go home
        </PixelButton>
      </div>
    </main>
  );
}
