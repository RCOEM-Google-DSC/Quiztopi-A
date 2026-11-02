import Link from "next/link";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-10">
      <Link
        href={routes.home}
        className="font-pixel text-xl text-white text-shadow-pixel sm:text-2xl"
      >
        {siteConfig.name}
      </Link>
      <div className="w-full max-w-md">{children}</div>
    </main>
  );
}
