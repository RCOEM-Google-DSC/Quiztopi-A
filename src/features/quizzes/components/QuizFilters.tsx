"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { PixelSelect } from "@/components/ui/PixelSelect";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/domain";

/** Category, difficulty, search and tab live in the URL, so filtered views can be shared. */
export function QuizFilters({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const tab = searchParams.get("tab") === "community" ? "community" : "library";

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("page");
    startTransition(() => router.replace(`${pathname}?${params.toString()}`, { scroll: false }));
  }

  return (
    <div className={cn("flex flex-col gap-4", pending && "opacity-70")} aria-busy={pending}>
      <div role="tablist" aria-label="Quiz source" className="flex gap-2">
        {(["library", "community"] as const).map((value) => (
          <button
            key={value}
            role="tab"
            type="button"
            aria-selected={tab === value}
            onClick={() => update("tab", value === "library" ? "" : value)}
            className={cn(
              "px-4 py-2 text-xs uppercase outline outline-3 outline-black",
              tab === value ? "bg-gold text-ink" : "bg-stone-dark hover:bg-stone",
            )}
          >
            {value === "library" ? "Library" : "Community"}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <PixelSelect
          id="category"
          label="Category"
          value={searchParams.get("category") ?? ""}
          onChange={(event) => update("category", event.target.value)}
          options={[
            { value: "", label: "All categories" },
            ...categories.map((category) => ({ value: category.id, label: category.name })),
          ]}
        />
        <PixelSelect
          id="difficulty"
          label="Difficulty"
          value={searchParams.get("difficulty") ?? ""}
          onChange={(event) => update("difficulty", event.target.value)}
          options={[
            { value: "", label: "Any difficulty" },
            { value: "easy", label: "Easy" },
            { value: "medium", label: "Medium" },
            { value: "hard", label: "Hard" },
          ]}
        />
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            const value = new FormData(event.currentTarget).get("q");
            update("q", typeof value === "string" ? value.trim() : "");
          }}
          className="flex flex-col gap-1.5"
        >
          <label htmlFor="q" className="text-xs tracking-wide uppercase">
            Search
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={searchParams.get("q") ?? ""}
            placeholder="Quiz title…"
            className="w-full bg-ink px-3 py-2.5 font-body text-base text-white pixel-bevel-pressed placeholder:text-stone-light"
          />
        </form>
      </div>
    </div>
  );
}
