import { siteConfig } from "@/config/site";

/** Footer with the running version (useful for showing which deploy is live). */
export function SiteFooter() {
  const version = process.env.APP_VERSION ?? "0.0.0-local";
  return (
    <footer className="mt-auto border-t-4 border-black bg-ink/80 px-4 py-4 pb-24 text-center text-[10px] tracking-wide text-stone-light sm:pb-4">
      <p>
        {siteConfig.name} v{version}
      </p>
      <p className="mt-1">{siteConfig.disclaimer}</p>
    </footer>
  );
}
