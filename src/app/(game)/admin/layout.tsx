import Link from "next/link";
import { routes } from "@/config/routes";
import { requireAdmin } from "@/lib/auth/guards";

/** Admins only. Everyone else gets a 404, so the admin area's existence isn't revealed. */
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin();
  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Admin" className="flex gap-2">
        <Link
          href={routes.admin}
          className="bg-redstone-dark px-3 py-2 text-xs uppercase outline outline-2 outline-black"
        >
          Overview
        </Link>
        <Link
          href={routes.adminQuizzes}
          className="bg-redstone-dark px-3 py-2 text-xs uppercase outline outline-2 outline-black"
        >
          Quizzes
        </Link>
      </nav>
      {children}
    </div>
  );
}
